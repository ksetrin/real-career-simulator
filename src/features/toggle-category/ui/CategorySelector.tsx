import React from 'react';
import type { Question } from '../../../shared/types';
import allQuestionsData from '../../../data/questions';
import { useToggleCategory } from '../model/useToggleCategory';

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
  const { selectedCategories, toggleCategory } = useToggleCategory();

  // Extract unique categories dynamically
  const categories = React.useMemo(() => {
    const cats = allQuestions.map(q => q.category || String(q.id).split('-')[0]);
    return Array.from(new Set(cats)).sort() as string[];
  }, []);

  return (
    <div className="w-full">
      <div className="flex flex-wrap gap-2">
        {categories.map((cat: string) => {
          const isActive = selectedCategories.includes(cat);
          const displayName = CATEGORY_NAMES[cat] || cat;

          return (
            <button
              key={cat}
              onClick={() => toggleCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold tracking-wide border transition-all cursor-pointer select-none ${
                isActive
                  ? 'bg-blue-600 text-white border-blue-700 shadow-sm hover:bg-blue-700'
                  : 'bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200'
              }`}
            >
              {displayName}
            </button>
          );
        })}
      </div>
    </div>
  );
};
