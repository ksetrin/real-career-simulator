export type SkillEffectType =
  | 'EXP_BOOST'
  | 'CRYSTAL_BOOST'
  | 'OFFER_RARITY_BOOST'
  | 'TECH_DEBT_REDUCTION'
  | 'LLM_LENIENCY_BOOST';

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
  cost: { crystals: number; exp: number };
  dependencies: string[];
  effect: SkillEffect;
  requiredCategory: string;
  requiredCategoryLevel: number;
  curriculum: SkillCurriculum;
}

export const SKILLS_CONFIG: SkillNode[] = [
  // --- RESUME / HR BRANCH ---
  {
    id: 'ats_optimization',
    name: 'ATS Optimization',
    description: 'Fine-tune your CV keywords to bypass automated corporate filters. Artificially bumps offer drop rarity probability index by +10%.',
    branch: 'resume',
    tier: 1,
    cost: { crystals: 200, exp: 500 },
    dependencies: [],
    effect: { type: 'OFFER_RARITY_BOOST', value: 0.10 },
    requiredCategory: 'frontend',
    requiredCategoryLevel: 2,
    curriculum: {
      summary: 'Applicant Tracking Systems (ATS) analyze CV text using keyword matching, noun-phrase extraction, and boolean query filters. To score highly, candidates must align the terminology in their accomplishments with the specific phrases in the job description.',
      links: [
        {
          title: 'Understanding ATS Parsing Technology',
          url: 'https://www.jobscan.co/blog/ats-resume/',
          description: 'A deep-dive analysis of how parsing algorithms read resumes, and why PDF vs. DOCX tables confuse indexers.'
        },
        {
          title: 'Resume Bullet Points Grader',
          url: 'https://resumeworded.com/',
          description: 'A professional platform to test bullet-point formatting and action-verb distribution for ATS compatibility.'
        }
      ],
      challengeQuestion: 'Rewrite this weak resume bullet point to make it strong, quantified, and highly optimized for an ATS parser looking for Frontend Engineers with React and performance tuning experience: "I worked on the main app and made the pages load faster."'
    }
  },
  {
    id: 'headhunter_magnet',
    name: 'Headhunter Magnet',
    description: 'Establish premium LinkedIn standing. Bumps offer drop rarity probability index by an additional +25%.',
    branch: 'resume',
    tier: 2,
    cost: { crystals: 500, exp: 1200 },
    dependencies: ['ats_optimization'],
    effect: { type: 'OFFER_RARITY_BOOST', value: 0.25 },
    requiredCategory: 'frontend',
    requiredCategoryLevel: 4,
    curriculum: {
      summary: 'Recruiter search algorithms rely on search index optimization (SEO), the Social Selling Index (SSI), and profile completeness to rank candidates. Active posts, recommendation letters, and structured certifications exponentially boost profile visibility.',
      links: [
        {
          title: 'LinkedIn SSI (Social Selling Index) Checker',
          url: 'https://www.linkedin.com/sales/ssi',
          description: 'Access your official professional score evaluating your branding power, engagement stats, and relationships.'
        },
        {
          title: 'Tech Profile SEO Optimization Guide',
          url: 'https://trio.dev/blog/linkedin-for-developers',
          description: 'A guide on keyword density inside summaries, header tags, and portfolio link layouts for software developers.'
        }
      ],
      challengeQuestion: 'Describe a structured strategy to optimize your LinkedIn profile header, summary, and experience sections to rank on page 1 when top-tier tech company recruiters search for senior React/TypeScript specialists.'
    }
  },

  // --- SOFT SKILLS BRANCH ---
  {
    id: 'small_talk',
    name: 'Small Talk',
    description: 'Charm the interviewers and break the ice. Instructs LLM Oracle to be more lenient on technical formatting or overall scoring.',
    branch: 'soft',
    tier: 1,
    cost: { crystals: 150, exp: 400 },
    dependencies: [],
    effect: { type: 'LLM_LENIENCY_BOOST', value: 0.05 },
    requiredCategory: 'system_design',
    requiredCategoryLevel: 2,
    curriculum: {
      summary: 'Active listening, behavioral empathy, and structured conversational frameworks (such as the STAR method) build initial rapport. Establishing chemistry in the first 5 minutes significantly boosts the evaluator’s overall bias in subsequent technical rounds.',
      links: [
        {
          title: 'The STAR Method for Behavioral Interviews',
          url: 'https://www.indeed.com/career-advice/interviewing/star-method-interview',
          description: 'Comprehensive guide to structuring behavioral answers using Situation, Task, Action, and Result.'
        },
        {
          title: 'Building Empathy and Chemistry in Interviews',
          url: 'https://hbr.org/2019/08/how-to-build-rapport-in-an-interview',
          description: 'Harvard Business Review research on building conversational bridges and aligning body language during tech screens.'
        }
      ],
      challengeQuestion: 'An interviewer starts the session by asking: "Can you tell me about a time you had a major disagreement with a tech lead or senior developer over an implementation detail, and how you resolved it?" Formulate a structured response using the STAR method.'
    }
  },
  {
    id: 'stress_tolerance',
    name: 'Stress Tolerance',
    description: 'Keep your composure under intense cross-examination. Reduces all dynamic Tech Debt penalties from logs by a flat 5.',
    branch: 'soft',
    tier: 2,
    cost: { crystals: 400, exp: 1000 },
    dependencies: ['small_talk'],
    effect: { type: 'TECH_DEBT_REDUCTION', value: 5 },
    requiredCategory: 'system_design',
    requiredCategoryLevel: 4,
    curriculum: {
      summary: 'Stress tolerance in engineering involves managing cognitive overload during live coding, whiteboard design sessions, or high-pressure stress-testing screens. Successful candidates think out loud, write structured pseudocode, and validate assumptions continuously.',
      links: [
        {
          title: 'Thinking Out Loud Under Pressure',
          url: 'https://www.freecodecamp.org/news/how-to-talk-through-coding-interviews/',
          description: 'Strategies for verbalizing your cognitive processes during complex algorithms and live database design.'
        },
        {
          title: 'Handling Tough Whiteboard Situations',
          url: 'https://leetcode.com/discuss/general-discussion/649724/how-to-handle-pressure-in-tech-interviews',
          description: 'A compilation of advice on what to do when you get stuck, how to ask clarifying questions, and managing panic.'
        }
      ],
      challengeQuestion: 'You are on a live high-pressure panel design screen. The interviewer asks you to scale a database schema to support 10 million daily active writes, but suddenly points out that your initial database model has a major concurrency bottleneck. Explain, step-by-step, how you will react, think out loud, and ask clarifying questions to collaboratively resolve this stuck situation.'
    }
  },

  // --- HARD SKILLS BRANCH ---
  {
    id: 'clean_architecture',
    name: 'Clean Architecture',
    description: 'Decouple codebase layers properly. Permanent passive multiplier to all manual and automatic EXP payouts of +15%.',
    branch: 'hard',
    tier: 1,
    cost: { crystals: 300, exp: 800 },
    dependencies: [],
    effect: { type: 'EXP_BOOST', value: 0.15 },
    requiredCategory: 'backend',
    requiredCategoryLevel: 3,
    curriculum: {
      summary: 'Clean Architecture isolates the core business logic (entities, use cases) from external mechanisms (database, frameworks, UI, external APIs). Utilizing ports, adapters, dependency injection, and clean layers ensures codebases remain testable and maintainable.',
      links: [
        {
          title: 'Uncle Bob\'s Clean Architecture Guide',
          url: 'https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html',
          description: 'The seminal article explaining concentric circles of dependency flow and dependency inversion principles.'
        },
        {
          title: 'Implementing Domain-Driven Design and Architecture',
          url: 'https://martinfowler.com/tags/domain%20driven%20design.html',
          description: 'Martin Fowler\'s aggregate index of patterns, repositories, and entity boundaries in enterprise systems.'
        }
      ],
      challengeQuestion: 'Explain the Dependency Inversion Principle (DIP) in the context of Clean Architecture. How do you ensure that your core business logic (Use Cases/Interactors) never directly depends on or imports a database ORM client (e.g. Prisma, Mongoose, or TypeORM)?'
    }
  },
  {
    id: 'system_design_mastery',
    name: 'System Design Mastery',
    description: 'Design highly available distributed matrix architectures. Boosts all passive junior crystal production yields by +20%.',
    branch: 'hard',
    tier: 2,
    cost: { crystals: 600, exp: 1500 },
    dependencies: ['clean_architecture'],
    effect: { type: 'CRYSTAL_BOOST', value: 0.20 },
    requiredCategory: 'backend',
    requiredCategoryLevel: 5,
    curriculum: {
      summary: 'High availability system design requires coordinating load balancers, rate limiters, caching tiers, message queues, and partition strategies. Engineers must evaluate tradeoffs (CAP theorem, latency vs throughput) to design robust scalable architectures.',
      links: [
        {
          title: 'Designing Data-Intensive Applications (DDIA)',
          url: 'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/',
          description: 'The absolute industry bible regarding data storage engine internals, distributed transactions, consensus, and queues.'
        },
        {
          title: 'High Scalability Distributed Architectures',
          url: 'http://highscalability.com/',
          description: 'Case studies on how platforms like Netflix, Twitter, and Slack design and operate their distributed systems.'
        }
      ],
      challengeQuestion: 'Design an end-to-end, highly scalable notification system that can handle sending 100 million push notifications daily with low latency (<2 seconds) and guaranteed at-least-once delivery. Briefly describe the necessary caching, queuing, and consumer components.'
    }
  }
];
