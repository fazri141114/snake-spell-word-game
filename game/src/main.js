// Snake Spell — the game loop: screens, timer, loop, and the ?shot= scenes.
import { speedMs } from './config.js';
import { createWorld, step, steer, finalStats, EVENT_LETTER, EVENT_WRONG, EVENT_WORD, EVENT_TIMEOUT, EVENT_OVER } from './world.js';
import { draw, syncHud, showToast, announce } from './render.js';
import { bindInput } from './input.js';
import { sounds, toggleMuted } from './audio.js';
import { stageShot } from './shots.js';

const titleScreen = document.getElementById('title-screen');
const overScreen = document.getElementById('over-screen');
const finalStatsBox = document.getElementById('final-stats');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') ?? '7') || 7;

let world = createWorld(seed);
let screen = 'title';
let paused = false;
let lastTick = 0;
let accumulator = 0;

function showScreen(name) {
  screen = name;
  titleScreen.classList.toggle('hidden', name !== 'title');
  overScreen.classList.toggle('hidden', name !== 'over');
  if (name === 'over') {
    const stats = finalStats(world);
    finalStatsBox.innerHTML = `Final score <b>${stats.score}</b><br>`
      + `Words spelled <b>${stats.words}</b> · Longest word <b>${stats.longest || '—'}</b><br>`
      + `Reached level <b>${stats.level}</b> · Best streak <b>${stats.bestStreak}</b>`;
    announce(`Game over. Final score ${stats.score}, ${stats.words} words spelled.`);
  }
}

function startGame() {
  world = createWorld((Math.random() * 1e9) | 0);
  paused = false;
  lastTick = performance.now();
  accumulator = 0;
  sounds.click();
  showScreen('play');
  announce(`New game. Spell ${world.word}.`);
  syncHud(world);
}

function restart() {
  if (screen === 'title') return;
  startGame();
}

function togglePause() {
  if (screen !== 'play') return;
  paused = !paused;
  showToast(paused ? 'Paused — press P to resume' : 'Resumed');
  sounds.click();
}

bindInput(
  {
    steer: (dir) => steer(world, dir),
    pause: togglePause,
    restart,
    toggleSound: () => {
      const muted = toggleMuted();
      showToast(muted ? 'Sound off' : 'Sound on');
    },
  },
  () => screen === 'play' && !paused,
);
document.getElementById('btn-start').addEventListener('click', startGame);
document.getElementById('btn-again').addEventListener('click', startGame);

/** React to one tick's events with sound, toast and screen changes. */
function handleEvents(events) {
  if (events & EVENT_LETTER) sounds.letter();
  if (events & EVENT_WORD) sounds.word();
  // No toast for a spelled word: the arena banner already announces it.
  if (events & EVENT_WRONG) {
    sounds.wrong();
    showToast(world.message);
  }
  if (events & EVENT_TIMEOUT) {
    sounds.wrong();
    showToast(world.message);
  }
  if (events & EVENT_OVER) {
    sounds.over();
    showScreen('over');
  }
}

function frame(now) {
  requestAnimationFrame(frame);
  if (screen === 'play' && !paused) {
    if (lastTick === 0) lastTick = now;
    accumulator += now - lastTick;
    lastTick = now;
    const interval = speedMs(world.level);
    let guard = 0;
    while (accumulator >= interval && guard < 8) {
      accumulator -= interval;
      guard += 1;
      handleEvents(step(world, interval / 1000));
      if (screen !== 'play') break;
    }
    syncHud(world);
  } else {
    lastTick = now;
    accumulator = 0;
  }
  draw(world, now);
}

// A staged screenshot (?shot=start|play|complete|end) plays the real game
// forward once, then freezes on that frame for the camera.
if (shotName) {
  const staged = stageShot(shotName, world);
  showScreen(staged.screen);
  syncHud(world);
  if (staged.screen === 'over') {
    const stats = finalStats(world);
    finalStatsBox.innerHTML = `Final score <b>${stats.score}</b><br>`
      + `Words spelled <b>${stats.words}</b> · Longest word <b>${stats.longest || '—'}</b><br>`
      + `Reached level <b>${stats.level}</b> · Best streak <b>${stats.bestStreak}</b>`;
  }
  draw(world, 1000);
} else {
  showScreen('title');
  syncHud(world);
  requestAnimationFrame(frame);
}
