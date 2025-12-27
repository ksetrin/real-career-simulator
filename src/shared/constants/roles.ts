export interface RoleConfig {
  id: string;
  label: string;
  categories: string[];
}

export const ROLES: RoleConfig[] = [
  {
    id: 'frontend',
    label: 'Frontend Developer',
    categories: ['javascript', 'typescript', 'react', 'css', 'web_basics', 'performance'],
  },
  {
    id: 'backend',
    label: 'Backend Developer',
    categories: ['node', 'databases', 'algorithms', 'architecture', 'security', 'devops'],
  },
  {
    id: 'fullstack',
    label: 'Fullstack Developer',
    categories: ['javascript', 'typescript', 'react', 'node', 'databases', 'architecture'],
  },
  {
    id: 'devops',
    label: 'DevOps Engineer',
    categories: ['devops', 'security', 'databases', 'algorithms', 'architecture'],
  },
  {
    id: 'mobile',
    label: 'Mobile Developer',
    categories: ['react_native', 'javascript', 'typescript', 'performance'],
  },
  {
    id: 'system_design',
    label: 'Staff / Architect',
    categories: ['system_design', 'architecture', 'algorithms', 'databases', 'devops'],
  },
];
