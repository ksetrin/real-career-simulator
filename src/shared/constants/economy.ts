// ─── Score thresholds ────────────────────────────────────────────────────────
export const SCORE_PERFECT_THRESHOLD = 90;
export const SCORE_ACCEPTABLE_THRESHOLD = 75;

// ─── EXP diminishing-return multipliers ──────────────────────────────────────
// Applied in evaluate-answer/handleClaim based on question history and tier gap
export const EXP_MULTIPLIER_FIRST_ANSWER = 1.0;   // First time answering this question
export const EXP_MULTIPLIER_REPEATED     = 0.20;  // Question already exists in archiveLogs
export const EXP_MULTIPLIER_REFACTOR     = 0.40;  // Refactoring a previous answer

// Applied based on question tier vs player grade tier
export const EXP_MULTIPLIER_BELOW_GRADE  = 0.25;  // Question tier < player grade tier
export const EXP_MULTIPLIER_AT_GRADE     = 1.0;   // Question tier matches player grade tier
export const EXP_MULTIPLIER_ABOVE_GRADE  = 1.5;   // Question tier > player grade tier

// ─── EXP / Level system ──────────────────────────────────────────────────────
export const EXP_PER_LEVEL = 100;
export const SKILL_EXP_PER_LEVEL = 40;
export const EXP_FROM_SCORE_DIVISOR = 5;          // baseExp = score / divisor
export const TIER_UNLOCK_EVERY_N_LEVELS = 5;      // tier = floor((level-1) / N) + 1
export const TRAINING_EXP_REWARD = 5;
export const PRESTIGE_EXP_BONUS_PER_LEVEL = 0.1;  // +10% EXP per prestige level

// ─── Focus ───────────────────────────────────────────────────────────────────
export const MAX_FOCUS_CAPACITY = 40;
export const FOCUS_WINDOW_MS = 4 * 60 * 60 * 1000;
export const FOCUS_RESET_COST = 15;
export const FOCUS_RESET_COUNT = 10;

// ─── Tech Debt ───────────────────────────────────────────────────────────────
export const TECH_DEBT_THRESHOLD = 20;
export const TECH_DEBT_FORGIVENESS_COST = 500;
export const TECH_DEBT_FORGIVENESS_COUNT = 10;

// ─── Raids ───────────────────────────────────────────────────────────────────
export const RAID_WIN_SCORE_THRESHOLD = 80;
export const RAID_WIN_EXP_REWARD = 100;
export const RAID_LOSS_EXP_REWARD = 10;
export const RAID_WIN_GOLD_REWARD = 5;

// ─── GOLD (hard currency — strategic, earned from achievements) ──────────────
export const GOLD_REWARD_PERFECT = 5;
export const GOLD_REWARD_ACCEPTABLE = 0;
export const GOLD_REWARD_FAILURE = 0;
export const FIRST_CLEAR_GOLD_BONUS = 50;
export const REFACTOR_GOLD_REWARD = 10;
export const DAILY_CHALLENGE_BONUS_GOLD = 10;
export const DAILY_CHALLENGE_STANDARD_GOLD = 5;

// ─── Junior (passive gold production) ────────────────────────────────────────
export const JUNIOR_BASE_PRODUCTION_RATE = 2.0;   // Gold per hour per junior level
export const JUNIOR_MAX_BUFFER_MS = 12 * 60 * 60 * 1000;
export const JUNIOR_UPGRADE_BASE_COST = 50;
export const JUNIOR_UPGRADE_COST_MULTIPLIER = 1.5;
export const INFLATION_BASE_RATE = 1.15;

// ─── CRYPTO (soft currency — abundant, earned from every action) ──────────────
export const CRYPTO_REWARD_FAILURE = 15;
export const CRYPTO_REWARD_ACCEPTABLE = 30;
export const CRYPTO_REWARD_PERFECT = 60;
export const CRYPTO_REWARD_LEVEL_UP = 400;         // shower on level up
export const CRYPTO_REWARD_DAILY_LOGIN = 100;
export const CRYPTO_STREAK_3_BONUS = 200;
export const CRYPTO_STREAK_7_BONUS = 600;
export const CRYPTO_DAILY_CHALLENGE_REWARD = 150;
export const CRYPTO_BOOTCAMP_MULTIPLIER = 3;       // multiplier for first N answers
export const CRYPTO_BOOTCAMP_THRESHOLD = 10;       // how many answers count as bootcamp

// Crypto spending
export const CRYPTO_HINT_COST = 25;
export const CRYPTO_SKIP_COST = 20;
export const CRYPTO_FOCUS_RESTORE_ONE = 50;
export const CRYPTO_FOCUS_RESTORE_ALL = 200;
