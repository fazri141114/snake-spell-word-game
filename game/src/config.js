// Snake Spell — every number that tunes the game lives here.
export const COLS = 20;
export const ROWS = 14;
export const CELL = 44;
export const START_LIVES = 3;
export const START_SPEED_MS = 175;
export const MIN_SPEED_MS = 88;
export const SPEED_STEP_MS = 9;
/** Tick length in ms the staged screenshots simulate with. */
export const STEP_MS_FALLBACK = 150;
export const LETTER_POINTS = 10;
export const WORD_BONUS_PER_LETTER = 25;
export const TIME_BONUS_PER_SECOND = 2;
export const STREAK_BONUS = 5;
export const WRONG_PENALTY = 15;
export const HINT_COST = 0;

/** Seconds on the clock for a word at `level` (1-based). */
export function wordSeconds(level) {
  return Math.max(30, 62 - level * 2);
}

/** How many decoy (trap) tiles sit on the field at `level`. */
export function decoyCount(level) {
  return Math.min(8, 2 + level);
}

/** Step interval in ms at `level`: the snake gets faster as words get longer. */
export function speedMs(level) {
  return Math.max(MIN_SPEED_MS, START_SPEED_MS - (level - 1) * SPEED_STEP_MS);
}

/** Word length band for `level`: words grow as the player climbs. */
export function wordLengthFor(level) {
  if (level <= 1) return [3, 4];
  if (level === 2) return [4, 4];
  if (level === 3) return [5, 5];
  if (level === 4) return [5, 6];
  if (level === 5) return [6, 6];
  if (level === 6) return [6, 7];
  return [7, 8];
}

export const COLORS = {
  arena: '#0a1f16',
  grid: '#12291d',
  snake: '#a3e635',
  snakeHead: '#d9f99d',
  snakeBelly: '#65a30d',
  wordTile: '#fbbf24',
  wordTileText: '#451a03',
  nextTile: '#fde68a',
  decoyTile: '#475569',
  decoyText: '#f87171',
  text: '#ecfccb',
};
