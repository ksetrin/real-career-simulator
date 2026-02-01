import React from 'react';
import type { Question } from '../../../shared/types';
import allQuestionsData from '../../../data/questions';
import { useToggleCategory } from '../model/useToggleCategory';
import { useGameStore } from '../../../shared/store/useGameStore';
import { TIER_UNLOCK_EVERY_N_LEVELS } from '../../../shared/constants/economy';

const allQuestions = allQuestionsData as Question[];

const CATEGORY_NAMES: Record<string, string> = {
  javascript: 'JavaScript',
  typescript: 'TypeScript',
  react: 'React',
  react_native: 'React Native',
  css: 'CSS',
  web_basics: 'Web Basics',
  architecture: 'Architecture',
  performance: 'Performance',
  testing: 'Testing',
  soft_skills: 'Soft Skills',
  system_design: 'System Design',
  ai: 'AI',
  node: 'Node.js',
  databases: 'Databases',
  algorithms: 'Algorithms',
  devops: 'DevOps',
  vue: 'Vue',
  next: 'Next.js',
  security: 'Security',
};

export const CategorySelector: React.FC = () => {
  const { selectedCategories, selectedTiers, toggleCategory, toggleTier } = useToggleCategory();
  const level = useGameStore(s => s.level);
  
  // Extract unique categories dynamically
  const categories = React.useMemo(() => {
    const cats = allQuestions.map(q => q.category || String(q.id).split('-')[0]);
    return Array.from(new Set(cats)).sort() as string[];
  }, []);

  const allowedTier = Math.floor((level - 1) / TIER_UNLOCK_EVERY_N_LEVELS) + 1;
  const tiers = [1, 2, 3, 4, 5];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Disciplines Section */}
      <div className="v-panel" style={{ padding: 16, borderRadius: 'var(--r-md)' }}>
        <h3 className="lbl" style={{ fontSize: '10px', marginBottom: 12 }}>▸ FILTER · DISCIPLINES (Leave empty for all)</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {categories.map((cat: string) => {
            const isActive = selectedCategories.includes(cat);
            const displayName = CATEGORY_NAMES[cat] || cat;

            return (
              <button
                key={cat}
                onClick={() => toggleCategory(cat)}
                className={`btn ${isActive ? 'btn-teal' : 'btn-ghost'}`}
                style={{ minWidth: 'auto', padding: '4px 12px', height: '28px', fontSize: '11px', textTransform: 'none' }}
              >
                {displayName}
              </button>
            );
          })}
        </div>
      </div>

      {/* Difficulty Section */}
      <div className="v-panel" style={{ padding: 16, borderRadius: 'var(--r-md)' }}>
        <h3 className="lbl" style={{ fontSize: '10px', marginBottom: 12 }}>▸ FILTER · DIFFICULTY (Tier unlocks every 5 levels)</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          {tiers.map((tier) => {
            const isLocked = tier > allowedTier;
            const isActive = selectedTiers.includes(tier);

            return (
              <button
                key={`tier-${tier}`}
                onClick={() => { if (!isLocked) toggleTier(tier); }}
                className={`btn ${isActive ? 'btn-amber' : 'btn-ghost'}`}
                style={{ 
                  minWidth: 'auto', 
                  padding: '4px 16px', 
                  height: '32px', 
                  fontSize: '12px',
                  opacity: isLocked ? 0.4 : 1,
                  cursor: isLocked ? 'not-allowed' : 'pointer',
                  filter: isLocked ? 'grayscale(1)' : 'none'
                }}
                disabled={isLocked}
                title={isLocked ? `Unlocks at level ${(tier - 1) * TIER_UNLOCK_EVERY_N_LEVELS + 1}` : `Filter by Tier ${tier}`}
              >
                <span style={{ opacity: 0.6, marginRight: 4 }}>T</span>{tier}
                {isLocked && <span style={{ marginLeft: 6, fontSize: '10px', color: 'var(--rust)', fontFamily: 'var(--font-mono)' }}>⊘</span>}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
