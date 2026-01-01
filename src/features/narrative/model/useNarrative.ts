import { useState, useEffect, useCallback } from 'react';
import { useGameStore } from '../../../shared/store/useGameStore';
import { NARRATIVE_SCENES } from '../data/scenes';
import type { NarrativeScene } from '../../../shared/types';

export const useNarrative = (level: number, crystals: number, streak: number) => {
  const seenNarrativeScenes = useGameStore(s => s.seenNarrativeScenes);
  const markNarrativeSeen = useGameStore(s => s.actions.markNarrativeSeen);

  const [pendingScene, setPendingScene] = useState<NarrativeScene | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [currentMsgIndex, setCurrentMsgIndex] = useState(0);

  useEffect(() => {
    const scene = NARRATIVE_SCENES.find(
      s => s.level === level && !seenNarrativeScenes.includes(s.id),
    );
    if (scene) {
      setPendingScene(scene);
      setCurrentMsgIndex(0);
      setIsOpen(true);
    }
  // We intentionally only re-run when level changes to avoid re-opening on every render
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level]);

  const advance = useCallback(() => {
    if (!pendingScene) return;
    if (currentMsgIndex < pendingScene.messages.length - 1) {
      setCurrentMsgIndex(i => i + 1);
    } else {
      // Last message — mark seen and close
      markNarrativeSeen(pendingScene.id);
      setIsOpen(false);
      setPendingScene(null);
    }
  }, [pendingScene, currentMsgIndex, markNarrativeSeen]);

  const close = useCallback(() => {
    if (pendingScene) {
      markNarrativeSeen(pendingScene.id);
    }
    setIsOpen(false);
    setPendingScene(null);
  }, [pendingScene, markNarrativeSeen]);

  const interpolate = useCallback((text: string): string => {
    return text
      .replace(/\{level\}/g, String(level))
      .replace(/\{crystals\}/g, String(crystals))
      .replace(/\{streak\}/g, String(streak));
  }, [level, crystals, streak]);

  return {
    pendingScene,
    isOpen,
    currentMsgIndex,
    advance,
    close,
    interpolate,
  };
};
