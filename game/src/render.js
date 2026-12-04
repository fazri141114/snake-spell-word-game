// Snake Spell — paints the arena and keeps the HUD in sync with the world.
import { COLS, ROWS, CELL, COLORS, wordSeconds } from './config.js';
import { nextLetter } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const hudScore = document.getElementById('hud-score');
const hudLevel = document.getElementById('hud-level');
const hudLives = document.getElementById('hud-lives');
const hudWord = document.getElementById('hud-word');
const hudTime = document.getElementById('hud-time');
const timeFill = document.getElementById('timefill');
const toast = document.getElementById('toast');
const statusLine = document.getElementById('status');

/** The target word with eaten letters filled in and the rest as blanks. */
function wordProgress(world) {
  let out = '';
  for (let i = 0; i < world.word.length; i += 1) {
    out += i < world.eaten ? world.word[i] : '_';
    if (i < world.word.length - 1) out += ' ';
  }
  return out;
}

/** Sync every HUD element with the world; cheap enough to run each frame. */
export function syncHud(world) {
  hudScore.textContent = String(world.score);
  hudLevel.textContent = String(world.level);
  hudLives.textContent = '♥'.repeat(Math.max(0, world.lives)) + '♡'.repeat(Math.max(0, 3 - world.lives));
  hudWord.textContent = wordProgress(world);
  const seconds = Math.max(0, Math.ceil(world.timeLeft));
  hudTime.textContent = String(seconds);
  const total = wordSeconds(world.level);
  const frac = Math.max(0, Math.min(1, world.timeLeft / total));
  timeFill.style.width = `${Math.round(frac * 100)}%`;
  timeFill.classList.toggle('low', frac < 0.25);
}

/** A short floating message over the arena (word spelled, trap, timeout). */
export function showToast(text) {
  toast.textContent = text;
  toast.classList.remove('hidden');
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.add('hidden'), 1600);
}

function drawTile(x, y, letter, kind, isNext, now) {
  const px = x * CELL;
  const py = y * CELL;
  const pad = 4;
  ctx.fillStyle = kind === 'word' ? COLORS.wordTile : COLORS.decoyTile;
  const size = CELL - pad * 2;
  const radius = 8;
  ctx.beginPath();
  ctx.roundRect(px + pad, py + pad, size, size, radius);
  ctx.fill();
  if (isNext) {
    // The next letter pulses: a bright ring says "eat me next".
    const pulse = 0.6 + 0.4 * Math.sin(now / 180);
    ctx.strokeStyle = `rgba(253, 230, 138, ${pulse.toFixed(2)})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(px + 1, py + 1, CELL - 2, CELL - 2, 10);
    ctx.stroke();
  }
  ctx.fillStyle = kind === 'word' ? COLORS.wordTileText : COLORS.decoyText;
  ctx.font = 'bold 26px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter, px + CELL / 2, py + CELL / 2 + 1);
}

function drawSnake(world) {
  for (let i = world.snake.length - 1; i >= 0; i -= 1) {
    const part = world.snake[i];
    const isHead = i === 0;
    ctx.fillStyle = isHead ? COLORS.snakeHead : (i % 2 === 0 ? COLORS.snake : COLORS.snakeBelly);
    const pad = isHead ? 2 : 5;
    ctx.beginPath();
    ctx.roundRect(part.x * CELL + pad, part.y * CELL + pad, CELL - pad * 2, CELL - pad * 2, isHead ? 12 : 9);
    ctx.fill();
    if (isHead) {
      // Eyes look where the snake is heading.
      const cx = part.x * CELL + CELL / 2;
      const cy = part.y * CELL + CELL / 2;
      const ex = world.dir.x * 8;
      const ey = world.dir.y * 8;
      ctx.fillStyle = '#07130d';
      ctx.beginPath();
      ctx.arc(cx - 9 + ex, cy - 7 + ey, 3.5, 0, Math.PI * 2);
      ctx.arc(cx + 9 + ex, cy - 7 + ey, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** Paint one frame of the arena. `now` is a millisecond clock for pulses. */
export function draw(world, now) {
  ctx.fillStyle = COLORS.arena;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = COLORS.grid;
  ctx.lineWidth = 1;
  for (let x = 1; x < COLS; x += 1) {
    ctx.beginPath(); ctx.moveTo(x * CELL, 0); ctx.lineTo(x * CELL, canvas.height); ctx.stroke();
  }
  for (let y = 1; y < ROWS; y += 1) {
    ctx.beginPath(); ctx.moveTo(0, y * CELL); ctx.lineTo(canvas.width, y * CELL); ctx.stroke();
  }
  const wanted = nextLetter(world);
  for (const tile of world.tiles) {
    drawTile(tile.x, tile.y, tile.letter, tile.kind, tile.kind === 'word' && tile.letter === wanted, now);
  }
  drawSnake(world);
  if (world.flash > 0) {
    ctx.fillStyle = `rgba(248, 113, 113, ${(world.flash / 14).toFixed(2)})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  if (world.messageTimer > 0 && world.message) {
    ctx.fillStyle = 'rgba(7, 19, 13, 0.85)';
    ctx.font = 'bold 24px "Trebuchet MS", Verdana, sans-serif';
    const width = ctx.measureText(world.message).width + 36;
    ctx.beginPath();
    ctx.roundRect((canvas.width - width) / 2, 14, width, 44, 10);
    ctx.fill();
    ctx.fillStyle = '#fef9c3';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(world.message, canvas.width / 2, 37);
  }
}

/** Announce state changes for screen readers. */
export function announce(text) {
  statusLine.textContent = text;
}
