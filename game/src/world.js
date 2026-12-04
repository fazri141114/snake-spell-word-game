// Snake Spell — the world: snake, tiles, timer, scoring. No drawing here;
// render.js paints this state, main.js drives it.
import {
  COLS, ROWS, START_LIVES, LETTER_POINTS, WORD_BONUS_PER_LETTER,
  TIME_BONUS_PER_SECOND, STREAK_BONUS, WRONG_PENALTY,
  wordSeconds, decoyCount, wordLengthFor,
} from './config.js';
import { makeRng, randInt, shuffled } from './random.js';
import { LETTERS, pickWord } from './words.js';

export const EVENT_NONE = 0;
export const EVENT_LETTER = 1;
export const EVENT_WRONG = 2;
export const EVENT_WORD = 4;
export const EVENT_TIMEOUT = 8;
export const EVENT_OVER = 16;

export const DIR = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const key = (x, y) => `${x},${y}`;

/** A fresh world for `seed`. The snake starts in the middle, heading right. */
export function createWorld(seed) {
  const world = {
    rng: makeRng(seed),
    seed,
    snake: [],
    dir: DIR.right,
    pendingDir: DIR.right,
    tiles: [],
    word: '',
    eaten: 0,
    level: 1,
    score: 0,
    lives: START_LIVES,
    timeLeft: 0,
    wordsDone: 0,
    longestWord: 0,
    streak: 0,
    bestStreak: 0,
    over: false,
    flash: 0,
    message: '',
    messageTimer: 0,
  };
  resetSnake(world);
  dealWord(world, '');
  return world;
}

function resetSnake(world) {
  const cy = Math.floor(ROWS / 2);
  const cx = Math.floor(COLS / 2) - 2;
  world.snake = [
    { x: cx + 2, y: cy },
    { x: cx + 1, y: cy },
    { x: cx, y: cy },
  ];
  world.dir = DIR.right;
  world.pendingDir = DIR.right;
}

/** Is `cell` free of the snake and of every tile? */
function cellFree(world, x, y) {
  for (const part of world.snake) if (part.x === x && part.y === y) return false;
  for (const tile of world.tiles) if (tile.x === x && tile.y === y) return false;
  return true;
}

/** A random empty cell, or null when the arena is full. */
function freeCell(world) {
  const cells = [];
  for (let y = 0; y < ROWS; y += 1) {
    for (let x = 0; x < COLS; x += 1) {
      if (cellFree(world, x, y)) cells.push({ x, y });
    }
  }
  if (cells.length === 0) return null;
  return cells[Math.floor(world.rng() * cells.length)];
}

function placeTile(world, letter, kind) {
  const cell = freeCell(world);
  if (cell === null) return false;
  world.tiles.push({ x: cell.x, y: cell.y, letter, kind });
  return true;
}

/** Deal a new target word for the current level and scatter its letters. */
function dealWord(world, avoid) {
  const [minLen, maxLen] = wordLengthFor(world.level);
  world.word = pickWord(world.rng, minLen, maxLen, avoid);
  world.eaten = 0;
  world.timeLeft = wordSeconds(world.level);
  world.tiles = [];
  // One tile per letter of the word, then decoys: random letters as traps.
  for (const letter of world.word) placeTile(world, letter, 'word');
  const decoys = shuffled(world.rng, LETTERS.split('')).slice(0, decoyCount(world.level));
  for (const letter of decoys) placeTile(world, letter, 'decoy');
}

/** The letter the snake must eat next. */
export function nextLetter(world) {
  return world.word[world.eaten] ?? '';
}

/** Queue a turn; reversing straight into the neck is ignored. */
export function steer(world, dir) {
  if (world.over) return;
  const head = world.snake[0];
  const neck = world.snake[1];
  if (neck && head.x + dir.x === neck.x && head.y + dir.y === neck.y) return;
  if (world.dir.x + dir.x === 0 && world.dir.y + dir.y === 0) return;
  world.pendingDir = dir;
}

function loseLife(world, reason) {
  world.lives -= 1;
  world.streak = 0;
  world.flash = 10;
  world.message = reason;
  world.messageTimer = 90;
  if (world.lives <= 0) {
    world.over = true;
    return EVENT_OVER;
  }
  return EVENT_WRONG;
}

/** Advance the world one tick (one snake step). `dt` is seconds for the timer. */
export function step(world, dt) {
  if (world.over) return EVENT_NONE;
  let events = EVENT_NONE;
  world.timeLeft -= dt;
  if (world.messageTimer > 0) world.messageTimer -= 1;
  if (world.flash > 0) world.flash -= 1;
  if (world.timeLeft <= 0) {
    world.timeLeft = wordSeconds(world.level);
    const lost = loseLife(world, "Time's up — the word got away!");
    events |= lost === EVENT_OVER ? EVENT_OVER : EVENT_TIMEOUT;
    if (world.over) return events;
    dealWord(world, world.word);
    return events;
  }

  world.dir = world.pendingDir;
  const head = world.snake[0];
  const nx = head.x + world.dir.x;
  const ny = head.y + world.dir.y;

  // What sits on the next cell decides whether the tail moves: a correct
  // letter grows the snake, so the tail stays and counts as body.
  const tileIndex = world.tiles.findIndex((t) => t.x === nx && t.y === ny);
  const growing = tileIndex >= 0 && world.tiles[tileIndex].kind === 'word'
    && world.tiles[tileIndex].letter === nextLetter(world);

  // Walls and the snake's own body cost a life; the snake restarts mid-arena.
  const hitWall = nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS;
  const hitSelf = world.snake.some((p, i) => (growing || i < world.snake.length - 1) && p.x === nx && p.y === ny);
  if (hitWall || hitSelf) {
    const lost = loseLife(world, hitWall ? 'Ouch — the wall!' : 'Ouch — you bit yourself!');
    events |= lost === EVENT_OVER ? EVENT_OVER : EVENT_WRONG;
    if (world.over) return events;
    resetSnake(world);
    return events;
  }

  world.snake.unshift({ x: nx, y: ny });
  if (!growing) world.snake.pop();

  if (tileIndex >= 0) {
    const tile = world.tiles[tileIndex];
    world.tiles.splice(tileIndex, 1);
    if (growing) {
      world.eaten += 1;
      world.score += LETTER_POINTS * world.level;
      events |= EVENT_LETTER;
      if (world.eaten >= world.word.length) {
        const timeBonus = Math.max(0, Math.floor(world.timeLeft)) * TIME_BONUS_PER_SECOND;
        const streakBonus = world.streak * STREAK_BONUS;
        world.score += world.word.length * WORD_BONUS_PER_LETTER + timeBonus + streakBonus;
        world.wordsDone += 1;
        world.longestWord = Math.max(world.longestWord, world.word.length);
        world.streak += 1;
        world.bestStreak = Math.max(world.bestStreak, world.streak);
        world.message = `${world.word} spelled! +${world.word.length * WORD_BONUS_PER_LETTER + timeBonus + streakBonus}`;
        world.messageTimer = 110;
        events |= EVENT_WORD;
        const done = world.word;
        world.level += 1;
        dealWord(world, done);
      } else {
        // The next letter of the word keeps the hunt going: scatter a fresh
        // tile for it only if its tile was already eaten out of order... it
        // was not: every word letter stays on the field until eaten in turn.
      }
    } else {
      // A decoy, or a word letter eaten out of order: a trap either way.
      world.score = Math.max(0, world.score - WRONG_PENALTY);
      const lost = loseLife(world, tile.kind === 'word'
        ? `Wrong order — ${tile.letter} comes later!`
        : `Trap! ${tile.letter} is not in the word.`);
      events |= lost === EVENT_OVER ? EVENT_OVER : EVENT_WRONG;
      if (world.over) return events;
      placeTile(world, tile.letter, tile.kind);
    }
  }
  return events;
}

/** A one-line summary of the run for the game-over screen. */
export function finalStats(world) {
  return {
    score: world.score,
    words: world.wordsDone,
    longest: world.longestWord,
    level: world.level,
    bestStreak: world.bestStreak,
  };
}
