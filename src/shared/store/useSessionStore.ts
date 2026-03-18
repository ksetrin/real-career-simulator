import { create } from 'zustand';
import type { Evaluation } from '../../shared/types';

interface SessionState {
  // Concept Lab (Tree)
  conceptExplanations: Record<string, string>;
  setConceptExplanation: (conceptId: string, explanation: string) => void;

  // Arena & General Mentor
  mentorExplanation: string | null;
  setMentorExplanation: (explanation: string | null) => void;

  // Archive "Deep Dive"
  archiveExplanations: Record<string, string>;
  setArchiveExplanation: (logId: string, explanation: string) => void;

  // Simulator Lab
  problemEvaluations: Record<string, Evaluation | null>;
  setProblemEvaluation: (problemId: string, evaluation: Evaluation | null) => void;

  // Raid Result Cache
  raidResult: Evaluation | null;
  setRaidResult: (result: Evaluation | null) => void;
}

/**
 * Ephemeral store for heavy, dynamic LLM responses.
 * By keeping this separate from useGameStore (which is persisted),
 * we avoid ballooning the localStorage size and keep the Source of Truth clean.
 */
export const useSessionStore = create<SessionState>((set) => ({
  conceptExplanations: {},
  setConceptExplanation: (conceptId, explanation) =>
    set((state) => ({
      conceptExplanations: { ...state.conceptExplanations, [conceptId]: explanation },
    })),

  mentorExplanation: null,
  setMentorExplanation: (explanation) => set({ mentorExplanation: explanation }),

  archiveExplanations: {},
  setArchiveExplanation: (logId, explanation) =>
    set((state) => ({
      archiveExplanations: { ...state.archiveExplanations, [logId]: explanation },
    })),

  problemEvaluations: {},
  setProblemEvaluation: (problemId, evaluation) =>
    set((state) => ({
      problemEvaluations: { ...state.problemEvaluations, [problemId]: evaluation },
    })),

  raidResult: null,
  setRaidResult: (result) => set({ raidResult: result }),
}));
