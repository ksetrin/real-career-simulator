export type SkillEffectType =
  | 'EXP_BOOST'
  | 'CRYPTO_BOOST'
  | 'OFFER_RARITY_BOOST'
  | 'TECH_DEBT_REDUCTION'
  | 'LLM_LENIENCY_BOOST'
  | 'GOLD_BOOST';

export interface SkillEffect {
  type: SkillEffectType;
  value: number;
}

export interface CurriculumLink {
  title: string;
  url: string;
  description: string;
}

export interface SkillCurriculum {
  summary: string;
  links: CurriculumLink[];
  challengeQuestion: string;
}

export interface SkillNode {
  id: string;
  name: string;
  description: string;
  branch: 'resume' | 'soft' | 'hard';
  tier: number;
  cost: { gold: number; exp: number };
  dependencies: string[];
  effect: SkillEffect;
  requiredCategory: string;
  requiredCategoryLevel: number;
  curriculum: SkillCurriculum;
}

export const SKILLS_CONFIG: SkillNode[] = [
  // ─── RESUME / HR ──────────────────────────────────────────────────────────
  {
    id: 'ats_optimization',
    name: 'ATS Optimization',
    description: 'Fine-tune your CV keywords to bypass automated corporate filters. Artificially bumps offer drop rarity probability index by +10%.',
    branch: 'resume',
    tier: 1,
    cost: { gold: 200, exp: 500 },
    dependencies: [],
    effect: { type: 'OFFER_RARITY_BOOST', value: 0.10 },
    requiredCategory: 'javascript',
    requiredCategoryLevel: 2,
    curriculum: {
      summary: 'Applicant Tracking Systems (ATS) analyze CV text using keyword matching, noun-phrase extraction, and boolean query filters. To score highly, candidates must align the terminology in their accomplishments with the specific phrases in the job description.',
      links: [
        { title: 'Understanding ATS Parsing Technology', url: 'https://www.jobscan.co/blog/ats-resume/', description: 'A deep-dive analysis of how parsing algorithms read resumes, and why PDF vs. DOCX tables confuse indexers.' },
        { title: 'Resume Bullet Points Grader', url: 'https://resumeworded.com/', description: 'A professional platform to test bullet-point formatting and action-verb distribution for ATS compatibility.' },
      ],
      challengeQuestion: 'Rewrite this weak resume bullet point to make it strong, quantified, and highly optimized for an ATS parser looking for Frontend Engineers with React and performance tuning experience: "I worked on the main app and made the pages load faster."',
    },
  },
  {
    id: 'headhunter_magnet',
    name: 'Headhunter Magnet',
    description: 'Establish premium LinkedIn standing. Bumps offer drop rarity probability index by an additional +25%.',
    branch: 'resume',
    tier: 2,
    cost: { gold: 500, exp: 1200 },
    dependencies: ['ats_optimization'],
    effect: { type: 'OFFER_RARITY_BOOST', value: 0.25 },
    requiredCategory: 'javascript',
    requiredCategoryLevel: 4,
    curriculum: {
      summary: 'Recruiter search algorithms rely on search index optimization (SEO), the Social Selling Index (SSI), and profile completeness to rank candidates. Active posts, recommendation letters, and structured certifications exponentially boost profile visibility.',
      links: [
        { title: 'LinkedIn SSI (Social Selling Index) Checker', url: 'https://www.linkedin.com/sales/ssi', description: 'Access your official professional score evaluating your branding power, engagement stats, and relationships.' },
        { title: 'Tech Profile SEO Optimization Guide', url: 'https://trio.dev/blog/linkedin-for-developers', description: 'A guide on keyword density inside summaries, header tags, and portfolio link layouts for software developers.' },
      ],
      challengeQuestion: 'Describe a structured strategy to optimize your LinkedIn profile header, summary, and experience sections to rank on page 1 when top-tier tech company recruiters search for senior React/TypeScript specialists.',
    },
  },
  {
    id: 'portfolio_architecture',
    name: 'Portfolio Architecture',
    description: 'Case studies, impact metrics, and technical narrative structure. Passive gold production boosted by +15%.',
    branch: 'resume',
    tier: 3,
    cost: { gold: 750, exp: 2200 },
    dependencies: ['headhunter_magnet'],
    effect: { type: 'CRYPTO_BOOST', value: 0.15 },
    requiredCategory: 'javascript',
    requiredCategoryLevel: 5,
    curriculum: {
      summary: 'A compelling engineering portfolio is not a list of technologies — it is a narrative of impact. Each case study should follow a Problem → Constraints → Decision → Result structure, with quantified outcomes (latency reduced by 40%, deployment frequency increased 3×). Portfolio architecture means deliberately choosing which projects to feature, how to frame your role, and how to make both technical managers and executive reviewers immediately understand the scope and impact of your work.',
      links: [
        { title: 'GitHub Profile Optimization Guide', url: 'https://dev.to/github/how-to-create-a-github-profile-readme-repository-2kt2', description: 'Structure pinned repos and README to signal engineering depth and consistency to recruiters doing technical verification.' },
        { title: 'Tech Interview Handbook — Resume', url: 'https://www.techinterviewhandbook.org/software-engineer-resume/', description: 'Evidence-based resume and portfolio structure optimized for FAANG and top-tier engineering org hiring processes.' },
      ],
      challengeQuestion: 'Design a portfolio case study for a senior engineer who led a migration from a monolith to microservices over 18 months. What sections would you include, what metrics would you surface, how would you frame your personal contribution vs the team\'s work, and how would you make this compelling to both a technical VP and an executive hiring manager who doesn\'t read code?',
    },
  },
  {
    id: 'thought_leadership',
    name: 'Thought Leadership',
    description: 'Conference talks, open source authority, and technical writing. Offer rarity at peak — legendary offers become reachable.',
    branch: 'resume',
    tier: 4,
    cost: { gold: 1400, exp: 4500 },
    dependencies: ['portfolio_architecture'],
    effect: { type: 'OFFER_RARITY_BOOST', value: 0.40 },
    requiredCategory: 'javascript',
    requiredCategoryLevel: 7,
    curriculum: {
      summary: 'Thought leadership establishes domain authority through public knowledge sharing: technical blog posts that rank on engineering searches, conference talk abstracts that position you as a practitioner with deep production experience, open source contributions with real-world adoption. This level of visibility transforms the job search from outbound (you apply) to inbound (companies approach you).',
      links: [
        { title: 'React Summit — Call For Papers', url: 'https://reactsummit.com/', description: 'Major frontend conferences with open CFP — submitting talks builds domain authority and recruiter visibility.' },
        { title: 'Writing for Developers — swyx', url: 'https://www.swyx.io/writing-for-developers', description: 'The definitive guide to building a writing habit, finding your technical voice, and distributing content to developer audiences.' },
      ],
      challengeQuestion: 'You\'re preparing to submit a talk to a major engineering conference (React Summit, NodeConf, or similar). The topic is a production problem you\'ve solved — e.g. "How We Reduced Build Time from 45 to 3 Minutes." Write a conference abstract (200 words max), the three core claims you\'ll substantiate, and how you\'d position your expertise in the speaker bio to get selected over 200 other submissions.',
    },
  },

  // ─── SOFT SKILLS ─────────────────────────────────────────────────────────
  {
    id: 'small_talk',
    name: 'Small Talk',
    description: 'Charm the interviewers and break the ice. Instructs LLM Oracle to be more lenient on technical formatting or overall scoring.',
    branch: 'soft',
    tier: 1,
    cost: { gold: 150, exp: 400 },
    dependencies: [],
    effect: { type: 'LLM_LENIENCY_BOOST', value: 0.05 },
    requiredCategory: 'react',
    requiredCategoryLevel: 2,
    curriculum: {
      summary: 'Active listening, behavioral empathy, and structured conversational frameworks (such as the STAR method) build initial rapport. Establishing chemistry in the first 5 minutes significantly boosts the evaluator\'s overall bias in subsequent technical rounds.',
      links: [
        { title: 'The STAR Method for Behavioral Interviews', url: 'https://www.indeed.com/career-advice/interviewing/star-method-interview', description: 'Comprehensive guide to structuring behavioral answers using Situation, Task, Action, and Result.' },
        { title: 'Building Rapport in Interviews — HBR', url: 'https://hbr.org/2019/08/how-to-build-rapport-in-an-interview', description: 'Harvard Business Review research on building conversational bridges and aligning body language during tech screens.' },
      ],
      challengeQuestion: 'An interviewer starts the session by asking: "Can you tell me about a time you had a major disagreement with a tech lead or senior developer over an implementation detail, and how you resolved it?" Formulate a structured response using the STAR method.',
    },
  },
  {
    id: 'stress_tolerance',
    name: 'Stress Tolerance',
    description: 'Keep your composure under intense cross-examination. Reduces all dynamic Tech Debt penalties from logs by a flat 5.',
    branch: 'soft',
    tier: 2,
    cost: { gold: 400, exp: 1000 },
    dependencies: ['small_talk'],
    effect: { type: 'TECH_DEBT_REDUCTION', value: 5 },
    requiredCategory: 'react',
    requiredCategoryLevel: 4,
    curriculum: {
      summary: 'Stress tolerance in engineering involves managing cognitive overload during live coding, whiteboard design sessions, or high-pressure stress-testing screens. Successful candidates think out loud, write structured pseudocode, and validate assumptions continuously.',
      links: [
        { title: 'Thinking Out Loud Under Pressure', url: 'https://www.freecodecamp.org/news/how-to-talk-through-coding-interviews/', description: 'Strategies for verbalizing your cognitive processes during complex algorithms and live database design.' },
        { title: 'Handling Tough Whiteboard Situations', url: 'https://leetcode.com/discuss/general-discussion/649724/how-to-handle-pressure-in-tech-interviews', description: 'A compilation of advice on what to do when you get stuck, how to ask clarifying questions, and managing panic.' },
      ],
      challengeQuestion: 'You are on a live high-pressure panel design screen. The interviewer asks you to scale a database schema to support 10 million daily active writes, but suddenly points out that your initial model has a major concurrency bottleneck. Explain, step-by-step, how you will react, think out loud, and ask clarifying questions to collaboratively resolve this stuck situation.',
    },
  },
  {
    id: 'salary_negotiation',
    name: 'Salary Negotiation',
    description: 'Anchoring, BATNA frameworks, and compensation psychology. All Arena gold rewards boosted by +25%.',
    branch: 'soft',
    tier: 3,
    cost: { gold: 700, exp: 2000 },
    dependencies: ['stress_tolerance'],
    effect: { type: 'GOLD_BOOST', value: 0.25 },
    requiredCategory: 'react',
    requiredCategoryLevel: 5,
    curriculum: {
      summary: 'Salary negotiation is a structured game with proven mechanics: anchoring (stating a number first shifts the frame), BATNA (knowing your walk-away alternative removes fear), and the compensation package breakdown (base, equity vesting schedule, bonus structure, signing bonus). For engineering roles, equity valuation and refresher grant schedules are frequently underweighted by candidates and systematically exploited by employers.',
      links: [
        { title: 'Levels.fyi — Market Compensation Data', url: 'https://www.levels.fyi/', description: 'Crowdsourced total compensation breakdowns by company, level, and location — the essential reference before any negotiation.' },
        { title: 'Ten Rules for Negotiating a Job Offer', url: 'https://haseebq.com/my-ten-rules-for-negotiating-a-job-offer/', description: 'The definitive engineering negotiation playbook — anchoring, multiple offers, and managing the offer timeline.' },
      ],
      challengeQuestion: 'A recruiter calls and offers you $140k base. Your research shows market rate for your skills is $165k at this company. You have one competing offer at $150k but prefer this company. Walk through your negotiation strategy step by step — what you say, when you counter, how you handle the silence, and how you use the competing offer without burning the relationship.',
    },
  },
  {
    id: 'executive_presence',
    name: 'Executive Presence',
    description: 'Project authority in leadership and system design rounds. Oracle grades arena answers with +10% additional leniency.',
    branch: 'soft',
    tier: 4,
    cost: { gold: 1200, exp: 4000 },
    dependencies: ['salary_negotiation'],
    effect: { type: 'LLM_LENIENCY_BOOST', value: 0.10 },
    requiredCategory: 'react',
    requiredCategoryLevel: 7,
    curriculum: {
      summary: 'Executive presence in engineering interviews is the ability to communicate technical decisions with the confidence and clarity expected of a principal or staff engineer. It combines structured thinking (framing problems before diving into solutions), confident uncertainty management (stating what you know, what you\'re assuming, and what you\'d validate), and stakeholder empathy (translating technical tradeoffs into business impact without dumbing them down).',
      links: [
        { title: 'The Staff Eng Archetypes — staffeng.com', url: 'https://staffeng.com/guides/staff-archetypes', description: 'How Tech Lead, Architect, Solver, and Right Hand archetypes communicate and drive decisions differently.' },
        { title: 'Thinking in Systems — Donella Meadows', url: 'https://www.chelseagreen.com/product/thinking-in-systems/', description: 'Essential vocabulary for systems-level reasoning — the language that distinguishes senior from staff-level engineering communication.' },
      ],
      challengeQuestion: 'You\'re presenting a major architectural change — migrating from REST to GraphQL — to a VP of Engineering, two senior engineers, and the Head of Product. The change has real benefits but significant short-term migration costs. Structure your 10-minute presentation: how do you frame the problem, present tradeoffs honestly, address expected objections, and close with a clear recommendation?',
    },
  },

  // ─── HARD ENGINEERING ────────────────────────────────────────────────────
  {
    id: 'clean_architecture',
    name: 'Clean Architecture',
    description: 'Decouple codebase layers properly. Permanent passive multiplier to all manual and automatic EXP payouts of +15%.',
    branch: 'hard',
    tier: 1,
    cost: { gold: 300, exp: 800 },
    dependencies: [],
    effect: { type: 'EXP_BOOST', value: 0.15 },
    requiredCategory: 'architecture',
    requiredCategoryLevel: 3,
    curriculum: {
      summary: 'Clean Architecture isolates the core business logic (entities, use cases) from external mechanisms (database, frameworks, UI, external APIs). Utilizing ports, adapters, dependency injection, and clean layers ensures codebases remain testable and maintainable.',
      links: [
        { title: 'Uncle Bob\'s Clean Architecture', url: 'https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html', description: 'The seminal article explaining concentric circles of dependency flow and dependency inversion principles.' },
        { title: 'Domain-Driven Design — Martin Fowler', url: 'https://martinfowler.com/tags/domain%20driven%20design.html', description: 'Martin Fowler\'s aggregate index of patterns, repositories, and entity boundaries in enterprise systems.' },
      ],
      challengeQuestion: 'Explain the Dependency Inversion Principle (DIP) in the context of Clean Architecture. How do you ensure that your core business logic (Use Cases/Interactors) never directly depends on or imports a database ORM client (e.g. Prisma, Mongoose, or TypeORM)?',
    },
  },
  {
    id: 'system_design_mastery',
    name: 'System Design Mastery',
    description: 'Design highly available distributed architectures. Boosts all passive gold production yields by +20%.',
    branch: 'hard',
    tier: 2,
    cost: { gold: 600, exp: 1500 },
    dependencies: ['clean_architecture'],
    effect: { type: 'CRYPTO_BOOST', value: 0.20 },
    requiredCategory: 'architecture',
    requiredCategoryLevel: 5,
    curriculum: {
      summary: 'High availability system design requires coordinating load balancers, rate limiters, caching tiers, message queues, and partition strategies. Engineers must evaluate tradeoffs (CAP theorem, latency vs throughput) to design robust scalable architectures.',
      links: [
        { title: 'Designing Data-Intensive Applications (DDIA)', url: 'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/', description: 'The absolute industry bible regarding data storage engine internals, distributed transactions, consensus, and queues.' },
        { title: 'High Scalability — Case Studies', url: 'http://highscalability.com/', description: 'How platforms like Netflix, Twitter, and Slack design and operate their distributed systems.' },
      ],
      challengeQuestion: 'Design an end-to-end, highly scalable notification system that can handle sending 100 million push notifications daily with low latency (<2 seconds) and guaranteed at-least-once delivery. Briefly describe the necessary caching, queuing, and consumer components.',
    },
  },
  {
    id: 'performance_engineering',
    name: 'Performance Engineering',
    description: 'CPU profiling, render timelines, and Core Web Vitals budgeting. Grants an additional +20% EXP on all arena evaluations.',
    branch: 'hard',
    tier: 3,
    cost: { gold: 800, exp: 2500 },
    dependencies: ['system_design_mastery'],
    effect: { type: 'EXP_BOOST', value: 0.20 },
    requiredCategory: 'architecture',
    requiredCategoryLevel: 6,
    curriculum: {
      summary: 'Performance engineering establishes measurable targets (performance budgets, Core Web Vitals), systematic profiling (CPU flamegraphs, layout thrashing detection, memory leak tracing), and proven fix patterns (virtualization, code splitting, memoization). Engineers must understand the browser rendering pipeline, JavaScript engine internals (V8 JIT, garbage collection pauses), and network protocol overhead to diagnose and eliminate bottlenecks systematically rather than speculatively.',
      links: [
        { title: 'Chrome DevTools Performance Panel', url: 'https://developer.chrome.com/docs/devtools/performance/', description: 'Master the timeline, flamegraph, and memory panels to diagnose CPU and rendering bottlenecks.' },
        { title: 'Core Web Vitals — web.dev', url: 'https://web.dev/vitals/', description: 'Google\'s field-aligned metrics (LCP, INP, CLS) and measurement tools for production performance monitoring.' },
      ],
      challengeQuestion: 'A React app renders 2000 user records causing 400ms frame drops during scroll. Walk through your complete performance debugging methodology — profiling first, then identifying whether the bottleneck is layout thrashing, unnecessary re-renders, or JS blocking the main thread — and explain which fix you apply and why.',
    },
  },
  {
    id: 'engineering_excellence',
    name: 'Engineering Excellence',
    description: 'ADRs, systematic code review, and tech debt governance at scale. Final +30% EXP multiplier stacked permanently.',
    branch: 'hard',
    tier: 4,
    cost: { gold: 1500, exp: 5000 },
    dependencies: ['performance_engineering'],
    effect: { type: 'EXP_BOOST', value: 0.30 },
    requiredCategory: 'architecture',
    requiredCategoryLevel: 8,
    curriculum: {
      summary: 'Engineering excellence is not individual brilliance — it\'s creating conditions where an entire team consistently produces maintainable, scalable, measurable systems. Key practices: Architectural Decision Records (ADRs) for asynchronous alignment, structured code review checklists tied to architectural constraints, technical debt quantification strategies, and the ability to communicate engineering tradeoffs in terms of business risk and delivery velocity.',
      links: [
        { title: 'Architecture Decision Records (ADR)', url: 'https://adr.github.io/', description: 'The canonical reference for lightweight ADR templates and tooling used at Google, Spotify, and GitHub.' },
        { title: 'Staff Engineer: Leadership Beyond Management', url: 'https://staffeng.com/book', description: 'Will Larson\'s framework for technical leadership archetypes, influence without authority, and driving org-wide quality.' },
      ],
      challengeQuestion: 'Your team\'s monolith has 500k lines of code, 4-hour CI builds, 200ms average API response times, and 3 production incidents per week. You have 6 months to improve the situation without a full rewrite. Design a prioritized improvement plan — what do you measure first, what do you fix first, and how do you prevent making things worse during the process?',
    },
  },
];
