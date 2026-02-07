/** Category bias multipliers applied to Arena question selection when a learning path is active.
 *  Keys are category IDs; value > 1.0 means higher probability. */
export const PATH_POOL_BIASES: Record<string, Record<string, number>> = {
  'junior-frontend': {
    css: 1.8, javascript: 1.8, react: 1.8,
    typescript: 1.6, testing: 1.4, performance: 1.4,
  },
  'system-design-master': {
    architecture: 1.8, databases: 1.8, algorithms: 1.6,
    system_design: 1.6,
  },
  'devops-engineer': {
    devops: 1.8, databases: 1.4, algorithms: 1.3, architecture: 1.4,
  },
};
