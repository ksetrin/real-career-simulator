import { useState, useCallback } from 'react';
import { useGameStore } from '../../../shared/store/useGameStore';
import { NARRATIVE_SCENES } from '../data/scenes';
import type { NarrativeScene } from '../../../shared/types';

export const useNarrative = (level: number, gold: number, streak: number) => {
  const seenNarrativeScenes = useGameStore(s => s.seenNarrativeScenes);
  const markNarrativeSeen = useGameStore(s => s.actions.markNarrativeSeen);

  const [pendingScene, setPendingScene] = useState<NarrativeScene | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [currentMsgIndex, setCurrentMsgIndex] = useState(0);

  const [prevLevel, setPrevLevel] = useState<number | null>(null);

  if (level !== prevLevel) {
    setPrevLevel(level);
    const scene = NARRATIVE_SCENES.find(
      s => s.level === level && !seenNarrativeScenes.includes(s.id),
    );
    if (scene) {
      setPendingScene(scene);
      setCurrentMsgIndex(0);
      setIsOpen(true);
    }
  }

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
      .replace(/\{gold\}/g, String(gold))
      .replace(/\{streak\}/g, String(streak));
  }, [level, gold, streak]);

  return {
    pendingScene,
    isOpen,
    currentMsgIndex,
    advance,
    close,
    interpolate,
  };
};
