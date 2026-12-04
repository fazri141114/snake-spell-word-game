// Keyboard and on-screen pad input. One job: turn keys and taps into turns.
import { DIR } from './world.js';

const KEYS = {
  ArrowUp: DIR.up, KeyW: DIR.up,
  ArrowDown: DIR.down, KeyS: DIR.down,
  ArrowLeft: DIR.left, KeyA: DIR.left,
  ArrowRight: DIR.right, KeyD: DIR.right,
};

/**
 * Wire the keyboard and the D-pad. `actions` is { steer(dir), pause(),
 * restart(), toggleSound() }; `isPlaying()` tells whether steering applies.
 */
export function bindInput(actions, isPlaying) {
  window.addEventListener('keydown', (event) => {
    if (event.code === 'KeyP') { actions.pause(); return; }
    if (event.code === 'KeyR') { actions.restart(); return; }
    if (event.code === 'KeyM') { actions.toggleSound(); return; }
    const dir = KEYS[event.code];
    if (dir) {
      event.preventDefault();
      if (isPlaying()) actions.steer(dir);
    }
  });
  for (const button of document.querySelectorAll('#pad [data-dir]')) {
    button.addEventListener('click', () => {
      if (isPlaying()) actions.steer(DIR[button.dataset.dir]);
    });
  }
  document.getElementById('btn-pause').addEventListener('click', () => actions.pause());
}
