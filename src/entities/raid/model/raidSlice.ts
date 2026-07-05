import type { StateCreator } from 'zustand';
import type { Question, Offer, OfferRarity } from '../../../shared/types';
import type { BaseGameState, RaidSlice, RejectedInterview } from '../../../shared/store/types';
import { COMPANIES } from '../../../shared/constants';
import { RAID_WIN_SCORE_THRESHOLD } from '../../../shared/constants/economy';
import { ROLES } from '../../../shared/constants/roles';
import questionsData from '../../../data/questions/index';

const allQuestions = questionsData as Question[];

const STARTUP_NAMES = ['CodeCrafters', 'ByteSize', 'PulseAI', 'SaaSify', 'DevFlow', 'NeuronDev'];
const FINTECH_NAMES = ['Apex Finance', 'WealthWave', 'CryptoVault', 'GoldmanSachs-tier', 'SafeLedger', 'QuantumCapital'];
const BIGTECH_NAMES = ['GigaCorp', 'OmniSystems', 'NebulaCloud', 'CoreTech', 'TitanSystems', 'NovaSolutions'];

export const generateOffer = (
  difficulty: 'junior' | 'senior' | 'architect',
  companyId: string | null,
  rarityBoost = 0.0
): Offer => {
  // 1. Roll rarity
  const rand = (Math.random() * 100) * Math.max(0.1, 1 - rarityBoost);
  let rarity: OfferRarity;
  
  if (difficulty === 'junior') {
    if (rand < 5) rarity = 'Epic';
    else if (rand < 30) rarity = 'Rare';
    else rarity = 'Common';
  } else if (difficulty === 'senior') {
    if (rand < 5) rarity = 'Legendary';
    else if (rand < 25) rarity = 'Epic';
    else if (rand < 75) rarity = 'Rare';
    else rarity = 'Common';
  } else { // architect
    if (rand < 20) rarity = 'Legendary';
    else if (rand < 70) rarity = 'Epic';
    else rarity = 'Rare';
  }

  // 2. Determine company name
  let companyName: string;
  if (companyId) {
    const compObj = COMPANIES.find(c => c.id === companyId);
    companyName = compObj ? compObj.name : 'Unknown Enterprise';
  } else {
    // Standard Boss Raid drops a random name
    const list =
      difficulty === 'junior'
        ? STARTUP_NAMES
        : difficulty === 'senior'
        ? FINTECH_NAMES
        : BIGTECH_NAMES;
    companyName = list[Math.floor(Math.random() * list.length)];
  }

  // 3. Set ranges based on rarity
  let expMult: number;
  let cryMult: number;
  let penalty: number;

  if (rarity === 'Common') {
    // 1.1x to 1.3x
    expMult = parseFloat((1.1 + Math.random() * 0.2).toFixed(2));
    cryMult = parseFloat((1.1 + Math.random() * 0.2).toFixed(2));
    penalty = 0;
  } else if (rarity === 'Rare') {
    // 1.3x to 1.6x
    expMult = parseFloat((1.3 + Math.random() * 0.3).toFixed(2));
    cryMult = parseFloat((1.3 + Math.random() * 0.3).toFixed(2));
    penalty = 1;
  } else if (rarity === 'Epic') {
    // 1.6x to 2.2x
    expMult = parseFloat((1.6 + Math.random() * 0.6).toFixed(2));
    cryMult = parseFloat((1.6 + Math.random() * 0.6).toFixed(2));
    penalty = Math.floor(2 + Math.random() * 2); // 2 or 3
  } else { // Legendary
    // 2.2x to 3.5x
    expMult = parseFloat((2.2 + Math.random() * 1.3).toFixed(2));
    cryMult = parseFloat((2.2 + Math.random() * 1.3).toFixed(2));
    penalty = Math.floor(4 + Math.random() * 3); // 4, 5, or 6
  }

  return {
    id: crypto.randomUUID(),
    companyName,
    rarity,
    multipliers: {
      exp: expMult,
      gold: cryMult,
    },
    techDebtPenalty: penalty,
  };
};

export const createRaidSlice: StateCreator<BaseGameState, [], [], RaidSlice> = (set, get) => ({
  raidState: 'inactive',
  raidQuestions: [],
  raidAnswers: [],
  raidCurrentIdx: 0,
  raidUserAnswer: '',
  targetCompanyId: null,
  rolledOffer: null,
  rejectedInterviews: [] as RejectedInterview[],
  raidRerolled: false,

  setRaidState: (state) => set({ raidState: state }),

  setRaidUserAnswer: (val) =>
    set((state: BaseGameState) => ({
      raidUserAnswer: typeof val === 'function' ? val(state.raidUserAnswer) : val,
    })),

  startRaid: () =>
    set((state: BaseGameState) => {
      if (state.raidTickets <= 0) return {};
      const roleCategories = ROLES.find(r => r.id === state.targetRole)?.categories;
      let pool = allQuestions.filter(q => q.minLevel >= 2);
      if (roleCategories) {
        const onTrack = pool.filter(q => roleCategories.includes(q.category));
        if (onTrack.length >= 3) pool = onTrack;
      }
      const hardQs = pool
        .sort(() => 0.5 - Math.random())
        .slice(0, 3);
      return {
        raidQuestions: hardQs,
        raidAnswers: [],
        raidCurrentIdx: 0,
        raidUserAnswer: '',
        targetCompanyId: null,
        raidState: 'active',
        raidTickets: state.raidTickets - 1,
        rolledOffer: null,
        raidRerolled: false,
      };
    }),

  startCompanyRaid: (companyId, overrideCost) =>
    set((state: BaseGameState) => {
      const company = COMPANIES.find(c => c.id === companyId);
      if (!company) return {};
      const entryCost = overrideCost ?? company.cost;
      if (state.gold < entryCost) return {};
      const roleCategories = ROLES.find(r => r.id === state.targetRole)?.categories;
      let tierPool = allQuestions.filter(q => q.minLevel >= company.difficulty - 1 && q.minLevel <= company.difficulty + 1);
      if (roleCategories) {
        const onTrack = tierPool.filter(q => roleCategories.includes(q.category));
        if (onTrack.length >= company.questionsCount) tierPool = onTrack;
      }
      const companyQs = tierPool
        .sort(() => 0.5 - Math.random())
        .slice(0, company.questionsCount);
      return {
        raidQuestions: companyQs.length > 0 ? companyQs : allQuestions.slice(0, company.questionsCount),
        raidAnswers: [],
        raidCurrentIdx: 0,
        raidUserAnswer: '',
        targetCompanyId: companyId,
        raidState: 'active',
        gold: state.gold - entryCost,
        rolledOffer: null,
        raidRerolled: false,
      };
    }),

  advanceRaid: (newAnswers) =>
    set((state: BaseGameState) => ({
      raidAnswers: newAnswers,
      raidUserAnswer: '',
      raidCurrentIdx: state.raidCurrentIdx + 1,
    })),

  beginRaidEvaluation: (newAnswers) =>
    set({ raidAnswers: newAnswers, raidUserAnswer: '', raidState: 'evaluating' }),

  applyRaidResult: (payload) => {
    // Capture state before set() call
    const companyId = get().targetCompanyId;
    const raidQs    = get().raidQuestions;

    set((state: BaseGameState) => {
      const cleanEntry = {
        ...payload.entry,
        details: {
          ...payload.entry.details,
          feedback: undefined,
          mentorExplanation: undefined,
        }
      };
      
      return {
        raidState: 'result',
        raidAnswers: payload.raidAnswers,
        archiveLogs: [cleanEntry, ...state.archiveLogs],
        exp: payload.exp,
        level: payload.level,
        gold: payload.gold,
        offers: payload.offers,
        rolledOffer: payload.rolledOffer,
      };
    });

    // Certify grade when a company interview passes the score threshold
    if (companyId && payload.result.score >= RAID_WIN_SCORE_THRESHOLD) {
      get().certifyGrade(companyId);
      return;
    }

    // Recovery Mode: record rejection for targeted practice
    if (companyId && payload.result.score < RAID_WIN_SCORE_THRESHOLD) {
      const company = COMPANIES.find(c => c.id === companyId);
      const alreadyPending = get().rejectedInterviews.some(
        r => r.companyId === companyId && !r.refundClaimed,
      );

      if (company && !alreadyPending) {
        // Find most-common category in raid questions → weakest area
        const catCounts: Record<string, number> = {};
        for (const q of raidQs) {
          const cat = q.category ?? 'algorithms';
          catCounts[cat] = (catCounts[cat] ?? 0) + 1;
        }
        const weakestCat = Object.entries(catCounts)
          .sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'algorithms';

        // Pick 3 recovery questions from that category
        const recoveryPool = allQuestions
          .filter(q => q.category === weakestCat)
          .sort(() => 0.5 - Math.random())
          .slice(0, 3);

        const recoveryQIds = recoveryPool.length >= 3
          ? recoveryPool.map(q => String(q.id))
          : allQuestions.sort(() => 0.5 - Math.random()).slice(0, 3).map(q => String(q.id));

        set((s: BaseGameState) => ({
          rejectedInterviews: [
            ...(s.rejectedInterviews as RejectedInterview[]),
            {
              companyId,
              companyName: company.name,
              score: payload.result.score,
              weakestCategory: weakestCat,
              entryCost: company.cost,
              recoveryQuestionIds: recoveryQIds,
              refundClaimed: false,
              rejectedAt: Date.now(),
            } satisfies RejectedInterview,
          ],
        }));
      }
    }
  },

  claimRecoveryRefund: (companyId: string) =>
    set((state: BaseGameState) => {
      const rejected = (state.rejectedInterviews as RejectedInterview[]).find(
        r => r.companyId === companyId && !r.refundClaimed,
      );
      if (!rejected) return {};

      // Check all 3 recovery questions passed with score ≥ 75 in archiveLogs
      const passedAll = rejected.recoveryQuestionIds.every(qId =>
        state.archiveLogs.some(
          log => String(log.questionId) === qId && log.score >= 75,
        ),
      );
      if (!passedAll) return {};

      const refundAmount = Math.floor(rejected.entryCost * 0.5);
      return {
        rejectedInterviews: (state.rejectedInterviews as RejectedInterview[]).map(r =>
          r.companyId === companyId && !r.refundClaimed
            ? { ...r, refundClaimed: true }
            : r,
        ),
        gold: state.gold + refundAmount,
      };
    }),

  rerollRaid: () =>
    set((state: BaseGameState) => {
      const REROLL_COST = 250;
      if (state.raidRerolled || state.raidState !== 'active' || state.gold < REROLL_COST) return {};
      const companyId = state.targetCompanyId;
      const company = companyId ? COMPANIES.find(c => c.id === companyId) : null;
      const roleCategories = ROLES.find(r => r.id === state.targetRole)?.categories;
      let newQs: (typeof allQuestions)[number][];
      if (company) {
        let tierPool = allQuestions.filter(q => q.minLevel >= company.difficulty - 1 && q.minLevel <= company.difficulty + 1);
        if (roleCategories) {
          const onTrack = tierPool.filter(q => roleCategories.includes(q.category));
          if (onTrack.length >= company.questionsCount) tierPool = onTrack;
        }
        newQs = tierPool
          .sort(() => 0.5 - Math.random())
          .slice(0, company.questionsCount);
        if (newQs.length === 0) newQs = allQuestions.slice(0, company.questionsCount);
      } else {
        let pool = allQuestions.filter(q => q.minLevel >= 2);
        if (roleCategories) {
          const onTrack = pool.filter(q => roleCategories.includes(q.category));
          if (onTrack.length >= state.raidQuestions.length) pool = onTrack;
        }
        newQs = pool
          .sort(() => 0.5 - Math.random())
          .slice(0, state.raidQuestions.length);
      }
      return {
        raidQuestions: newQs,
        raidCurrentIdx: 0,
        raidAnswers: [],
        raidUserAnswer: '',
        raidRerolled: true,
        gold: state.gold - REROLL_COST,
      };
    }),
});
export type { RaidSlice };

