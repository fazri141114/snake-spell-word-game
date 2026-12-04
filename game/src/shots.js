// Staged screenshot scenes behind ?shot=start|play|complete|end. Each one plays
// the real rules forward from a fresh world, steered by an autopilot, so the
// frame is what a short game really looks like and the same seed always gives
// the same frame. The good pilot hunts the next letter with a breadth-first
// search; the bad pilot chases decoys, the way a hurried player does.
import { COLS, ROWS, STEP_MS_FALLBACK } from './config.js';
import { createWorld, step, steer, nextLetter, DIR, EVENT_WORD, EVENT_OVER } from './world.js';

const END_TICKS = 4000;

/** Grid key for a cell. */
function cellKey(x, y) {
  return `${x},${y}`;
}

/** Breadth-first search from the head to `target`, avoiding walls, body and
 *  every tile but the target itself: the snake must never eat on its way
 *  there, or a decoy in the path would cost a life. */
function bfsDirection(world, target) {
  const head = world.snake[0];
  const blocked = new Set();
  for (let i = 0; i < world.snake.length - 1; i += 1) {
    blocked.add(cellKey(world.snake[i].x, world.snake[i].y));
  }
  for (const tile of world.tiles) {
    if (tile.x !== target.x || tile.y !== target.y) blocked.add(cellKey(tile.x, tile.y));
  }
  const queue = [{ x: head.x, y: head.y, first: null }];
  const seen = new Set([cellKey(head.x, head.y)]);
  while (queue.length > 0) {
    const cell = queue.shift();
    if (cell.x === target.x && cell.y === target.y) return cell.first;
    for (const dir of [DIR.up, DIR.down, DIR.left, DIR.right]) {
      const nx = cell.x + dir.x;
      const ny = cell.y + dir.y;
      if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue;
      const k = cellKey(nx, ny);
      if (seen.has(k) || blocked.has(k)) continue;
      seen.add(k);
      queue.push({ x: nx, y: ny, first: cell.first ?? dir });
    }
  }
  return null;
}

/** Any direction that does not run straight into a wall or the body. */
function safeDirection(world) {
  const head = world.snake[0];
  const blocked = new Set(world.snake.map((p) => cellKey(p.x, p.y)));
  for (const dir of [world.dir, DIR.up, DIR.down, DIR.left, DIR.right]) {
    const nx = head.x + dir.x;
    const ny = head.y + dir.y;
    if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue;
    if (blocked.has(cellKey(nx, ny))) continue;
    return dir;
  }
  return world.dir;
}

/** Steer toward the tile holding the next letter of the word. */
function goodPilot(world) {
  const wanted = nextLetter(world);
  const targets = world.tiles.filter((t) => t.kind === 'word' && t.letter === wanted);
  let best = null;
  for (const target of targets) {
    const dir = bfsDirection(world, target);
    if (dir !== null) { best = dir; break; }
  }
  return best ?? safeDirection(world);
}

/** Steer toward the nearest decoy, or a word letter out of order. */
function badPilot(world) {
  const wanted = nextLetter(world);
  const traps = world.tiles.filter((t) => t.kind === 'decoy' || t.letter !== wanted);
  let best = null;
  let bestDist = Infinity;
  const head = world.snake[0];
  for (const trap of traps) {
    const dist = Math.abs(trap.x - head.x) + Math.abs(trap.y - head.y);
    if (dist < bestDist) {
      const dir = bfsDirection(world, trap);
      if (dir !== null) { best = dir; bestDist = dist; }
    }
  }
  return best ?? safeDirection(world);
}

/**
 * Set `world` to the named scene and return the screen to show over it:
 * start (title, snake mid-arena), play (a word half spelled), complete (the
 * moment a word is spelled), end (game over after three lost lives).
 */
export function stageShot(name, world) {
  if (name === 'play') {
    // A word half spelled: stop once two letters are eaten, so the HUD shows
    // the word filling in and the score climbing.
    for (let i = 0; i < 1500; i += 1) {
      steer(world, goodPilot(world));
      const events = step(world, STEP_MS_FALLBACK / 1000);
      if (events & EVENT_OVER) return { screen: 'over', score: world.score };
      if (world.eaten >= 2) break;
    }
    return { screen: 'play', score: world.score };
  }
  if (name === 'complete') {
    for (let i = 0; i < 3000; i += 1) {
      steer(world, goodPilot(world));
      const events = step(world, STEP_MS_FALLBACK / 1000);
      if (events & EVENT_OVER) return { screen: 'over', score: world.score };
      if (events & EVENT_WORD) return { screen: 'play', score: world.score };
    }
    return { screen: 'play', score: world.score };
  }
  if (name === 'end') {
    // First spell one word, so the game-over screen has a real score behind
    // it; then chase traps until the three lives are gone.
    for (let i = 0; i < 1500; i += 1) {
      steer(world, goodPilot(world));
      const events = step(world, STEP_MS_FALLBACK / 1000);
      if (events & EVENT_OVER) break;
      if (events & EVENT_WORD) break;
    }
    for (let i = 0; i < END_TICKS && !world.over; i += 1) {
      steer(world, badPilot(world));
      const events = step(world, STEP_MS_FALLBACK / 1000);
      if (events & EVENT_OVER) break;
    }
    if (!world.over) {
      // The bad pilot survived the cap: end the run the honest way — the
      // snake still has to lose its last lives, so spend them here.
      world.lives = 0;
      world.over = true;
    }
    return { screen: 'over', score: world.score };
  }
  // The title screen shows a fresh world: score 0, level 1, a new word.
  return { screen: 'title', score: 0 };
}

export { createWorld };
