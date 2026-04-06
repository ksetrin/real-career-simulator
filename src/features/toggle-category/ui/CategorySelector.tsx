import React, { useMemo } from 'react';
import type { Question } from '../../../shared/types';
import allQuestionsData from '../../../data/questions/index';
import { useToggleCategory } from '../model/useToggleCategory';
import { useGameStore } from '../../../shared/store/useGameStore';
import { TIER_UNLOCK_EVERY_N_LEVELS } from '../../../shared/constants/economy';

const allQuestions = allQuestionsData as Question[];

const CATEGORY_NAMES: Record<string, string> = {
  javascript: 'JavaScript',
  typescript: 'TypeScript',
  react: 'React Core',
  react_native: 'React Native',
  css: 'CSS & Styling',
  web_basics: 'Web Basics',
  architecture: 'Architecture',
  performance: 'Performance',
  testing: 'Testing & QA',
  soft_skills: 'Soft Skills',
  system_design: 'System Design',
  ai: 'AI & LLMs',
  node: 'Node.js',
  databases: 'Databases',
  algorithms: 'Algorithms',
  devops: 'DevOps',
  vue: 'Vue.js',
  next: 'Next.js',
  security: 'Web Security',
};

export const CategorySelector: React.FC = () => {
  const { selectedCategories, selectedTiers, toggleCategory, toggleTier } = useToggleCategory();
  const level = useGameStore(s => s.level);
  const setSelectedCategories = useGameStore(s => s.actions.setSelectedCategories);
  
  const categories = useMemo(() => {
    const cats = allQuestions.map(q => q.category || String(q.id).split('-')[0]);
    return Array.from(new Set(cats)).sort() as string[];
  }, []);

  const allowedTier = Math.floor((level - 1) / TIER_UNLOCK_EVERY_N_LEVELS) + 1;
  const tiers = [1, 2, 3, 4, 5];

  const handleToggleAll = () => {
    if (selectedCategories.length === categories.length) {
      setSelectedCategories([]);
    } else {
      setSelectedCategories(categories);
    }
  };

  return (
    <>
      <div className="rail-card">
        <div className="rt">
          <span>CATEGORIES</span>
          <span className="grow"></span>
          <button 
            className="btn btn-ghost" 
            onClick={handleToggleAll} 
            style={{ fontSize: 11, padding: '2px 6px', minWidth: 'auto', height: 20 }}
          >
            {selectedCategories.length === categories.length ? 'None' : 'All'}
          </button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3, maxHeight: 200, overflowY: 'auto', marginTop: 6 }}>
          {categories.map((cat: string) => {
            const isActive = selectedCategories.includes(cat);
            const displayName = CATEGORY_NAMES[cat] || cat;
            return (
              <label key={cat} className="cat-lbl">
                <input 
                  type="checkbox" 
                  checked={isActive} 
                  onChange={() => toggleCategory(cat)} 
                  style={{ accentColor: 'var(--amber)' }} 
                />
                {' '}{displayName}
              </label>
            );
          })}
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-05)', marginTop: 6, letterSpacing: '0.06em' }}>
          {selectedCategories.length} categories selected
        </div>
      </div>

      <div className="rail-card">
        <div className="rt">
          <span>DIFFICULTY TIERS</span>
          <span className="grow"></span>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
          {tiers.map((tier) => {
            const isLocked = tier > allowedTier;
            const isActive = selectedTiers.includes(tier);

            return (
              <button
                key={`tier-${tier}`}
                onClick={() => { if (!isLocked) toggleTier(tier); }}
                className={`btn btn-sm ${isActive ? 'btn-amber' : 'btn-ghost'}`}
                style={{ 
                  flex: 1,
                  justifyContent: 'center',
                  opacity: isLocked ? 0.4 : 1,
                  cursor: isLocked ? 'not-allowed' : 'pointer',
                  filter: isLocked ? 'grayscale(1)' : 'none'
                }}
                disabled={isLocked}
                title={isLocked ? `Unlocks at level ${(tier - 1) * TIER_UNLOCK_EVERY_N_LEVELS + 1}` : `Filter by Tier ${tier}`}
              >
                T{tier}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
};
