// Universal secondary categories shared across ALL specialisations
const UNIVERSAL_SECONDARY = ['soft_skills', 'ai'];

export interface RoleConfig {
  id: string;
  label: string;
  /** Union of coreCategories + secondaryCategories — kept for backward compatibility */
  categories: string[];
  /** Primary categories — strict coverage requirements at each grade gate */
  coreCategories: string[];
  /** Supporting categories — softer coverage requirements */
  secondaryCategories: string[];
}

const makeRole = (
  id: string,
  label: string,
  core: string[],
  secondary: string[],
): RoleConfig => ({
  id,
  label,
  coreCategories: core,
  secondaryCategories: [...secondary, ...UNIVERSAL_SECONDARY],
  categories: [...core, ...secondary, ...UNIVERSAL_SECONDARY],
});

export const ROLES: RoleConfig[] = [
  makeRole(
    'frontend',
    'Frontend Developer',
    ['javascript', 'typescript', 'react', 'css', 'web_basics', 'performance'],
    ['testing', 'node', 'security', 'vue', 'next'],
  ),
  makeRole(
    'backend',
    'Backend Developer',
    ['node', 'databases', 'algorithms', 'architecture', 'security'],
    ['devops', 'testing', 'system_design', 'performance'],
  ),
  makeRole(
    'fullstack',
    'Fullstack Developer',
    ['javascript', 'typescript', 'react', 'node', 'databases', 'architecture'],
    ['css', 'devops', 'security', 'testing'],
  ),
  makeRole(
    'devops',
    'DevOps Engineer',
    ['devops', 'security', 'databases', 'algorithms', 'architecture'],
    ['node', 'system_design', 'testing'],
  ),
  makeRole(
    'mobile',
    'Mobile Developer',
    ['react_native', 'javascript', 'typescript', 'performance'],
    ['css', 'testing', 'architecture'],
  ),
  makeRole(
    'system_design',
    'Staff / Architect',
    ['system_design', 'architecture', 'algorithms', 'databases', 'devops'],
    ['security', 'node', 'performance'],
  ),
];
