import { useState, useCallback } from 'react';
import { useGameStore } from '../../../shared/store/useGameStore';
import { extractJSONFromLLMResponse } from '../../../shared/api/parser';
import type { LLMProvider } from '../../../shared/types';

interface PRSnippet {
  id: string;
  title: string;
  language: string;
  code: string;
  knownIssues: string[];
}

const PR_SNIPPETS: PRSnippet[] = [
  {
    id: 'pr-1',
    title: 'User search endpoint',
    language: 'javascript',
    code: `// GET /api/users/search?q=<query>
app.get('/api/users/search', async (req, res) => {
  const query = req.query.q;
  // Search users by name or email
  const users = await db.query(
    \`SELECT * FROM users WHERE name LIKE '%\${query}%' OR email LIKE '%\${query}%'\`
  );
  res.send('<h1>Results</h1>' + users.map(u => '<div>' + u.name + '</div>').join(''));
});`,
    knownIssues: ['SQL Injection via string interpolation', 'XSS via unsanitized HTML output', 'No input validation', 'No pagination — O(n) response'],
  },
  {
    id: 'pr-2',
    title: 'Image processing worker',
    language: 'javascript',
    code: `class ImageProcessor {
  constructor() {
    this.cache = {};
    this.eventEmitter = new EventEmitter();
  }

  async processAll(imageUrls) {
    const results = [];
    for (let i = 0; i < imageUrls.length; i++) {
      for (let j = 0; j < imageUrls.length; j++) {
        if (i !== j) {
          const similarity = await this.compare(imageUrls[i], imageUrls[j]);
          results.push(similarity);
        }
      }
      // Keep reference to processed image
      this.cache[imageUrls[i]] = await this.loadImage(imageUrls[i]);
    }
    this.eventEmitter.on('done', () => console.log('finished'));
    return results;
  }

  async loadImage(url) {
    const response = await fetch(url);
    return response.arrayBuffer();
  }

  async compare(a, b) {
    // Naive simulated byte difference
    const diff = Math.abs(a.length - b.length);
    return Math.max(0, 1 - (diff / 100));
  }
}`,
    knownIssues: ['O(n²) nested loop for comparisons', 'Memory leak: cache grows unbounded', 'Memory leak: EventEmitter listener added on every call', 'No error handling for fetch failures', 'TODO stub in production code'],
  },
  {
    id: 'pr-3',
    title: 'Async data fetcher with retry',
    language: 'typescript',
    code: `async function fetchUserData(userId: string) {
  let data;
  try {
    const res = await fetch(\`/api/users/\${userId}\`);
    data = await res.json();
  } catch (e) {}

  if (data.premium) {
    const orders = await fetch(\`/api/orders/\${userId}\`);
    const payments = await fetch(\`/api/payments/\${userId}\`);
    data.orders = await orders.json();
    data.payments = await payments.json();
  }

  return data;
}

// Usage in component
useEffect(() => {
  fetchUserData(user.id).then(d => setUserData(d));
}, []);`,
    knownIssues: ['Silent catch swallows all errors — data may be undefined', 'No null check before data.premium access', 'Sequential awaits for orders+payments — should be Promise.all', 'Race condition: no cleanup on useEffect unmount', 'Missing dependency array items in useEffect'],
  },
];

const SYSTEM_PROMPT = `Ты — Senior Tech Lead. Оцени code review кандидата от 0 до 100.
Покажи какие проблемы он нашёл и пропустил. Оцени конструктивность.
Верни JSON: {"score": number, "feedback": "разбор", "foundIssues": ["..."], "missedIssues": ["..."]}`;

interface ReviewResult {
  score: number;
  feedback: string;
  foundIssues: string[];
  missedIssues: string[];
}

async function callOracle(
  pr: PRSnippet,
  userReview: string,
  activeProviders: string[],
  providerKeys: Record<string, string>,
  providers: LLMProvider[],
): Promise<ReviewResult> {
  const userContent = `PR Title: ${pr.title}\n\nCode:\n\`\`\`${pr.language}\n${pr.code}\n\`\`\`\n\nКандидат написал следующий code review:\n${userReview}`;

  for (const providerId of activeProviders) {
    const provider = providers.find(p => p.id === providerId);
    if (!provider) continue;
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (provider.requiresKey && providerKeys[provider.id]) {
        headers['Authorization'] = `Bearer ${providerKeys[provider.id]}`;
      }
      const response = await fetch(provider.baseUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: provider.defaultModel,
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: userContent },
          ],
          temperature: 0.3,
        }),
      });
      if (!response.ok) continue;
      const data = await response.json() as { choices: Array<{ message: { content: string } }> };
      const content = data.choices[0].message.content;
      const json = extractJSONFromLLMResponse(content) as unknown as ReviewResult;
      return {
        score: json.score ?? 0,
        feedback: json.feedback ?? '',
        foundIssues: Array.isArray(json.foundIssues) ? json.foundIssues : [],
        missedIssues: Array.isArray(json.missedIssues) ? json.missedIssues : [],
      };
    } catch {
      // try next provider
    }
  }
  throw new Error('All Oracle connections failed.');
}

type Phase = 'reviewing' | 'evaluating' | 'result';

export const useCodeReview = () => {
  const [currentPRIdx, setCurrentPRIdx] = useState(() => Math.floor(Math.random() * PR_SNIPPETS.length));
  const [userReview, setUserReview] = useState('');
  const [phase, setPhase] = useState<Phase>('reviewing');
  const [result, setResult] = useState<ReviewResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const activeProviders = useGameStore(s => s.activeProviders);
  const providerKeys = useGameStore(s => s.providerKeys);
  const providers = useGameStore(s => s.providers);
  const addGold = useGameStore(s => s.actions.addGold);
  const unlockSkill = useGameStore(s => s.actions.unlockSkill);
  const addArchiveEntry = useGameStore(s => s.actions.addArchiveEntry);

  const currentPR = PR_SNIPPETS[currentPRIdx];

  const nextPR = useCallback(() => {
    const next = (currentPRIdx + 1) % PR_SNIPPETS.length;
    setCurrentPRIdx(next);
    setUserReview('');
    setResult(null);
    setError(null);
    setPhase('reviewing');
  }, [currentPRIdx]);

  const submit = useCallback(async () => {
    if (!userReview.trim()) return;
    setPhase('evaluating');
    setError(null);
    try {
      const res = await callOracle(currentPR, userReview, activeProviders, providerKeys, providers);
      setResult(res);
      addArchiveEntry({
        id: `codereview-${Date.now()}`,
        date: new Date().toISOString(),
        type: 'code-review',
        title: currentPR.title,
        category: 'Code Review',
        score: res.score,
        details: {
          question: currentPR.title,
          userAnswer: userReview,
          feedback: res.feedback,
        },
      });
      if (res.score >= 85) {
        addGold(10);
        unlockSkill('code_reviewer');
      } else if (res.score >= 70) {
        addGold(10);
      }
      setPhase('result');
    } catch {
      setError('Oracle connection failed.');
      setPhase('reviewing');
    }
  }, [currentPR, userReview, activeProviders, providerKeys, providers, addGold, unlockSkill, addArchiveEntry]);

  const reset = useCallback(() => {
    setUserReview('');
    setResult(null);
    setError(null);
    setPhase('reviewing');
  }, []);

  return {
    currentPR,
    userReview,
    setUserReview,
    phase,
    result,
    error,
    nextPR,
    submit,
    reset,
    prCount: PR_SNIPPETS.length,
    prIndex: currentPRIdx,
  };
};
