# Snake Spell — eat the letters in order

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/fazri141114/snake-spell-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/fazri141114/snake-spell-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A word game for [make.fun's "Build a Word Game People Want to Play"](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) bounty.

**The twist:** a snake that spells. Each round hides one word and scatters its
letters across the arena as amber tiles. Steer the snake to eat them **in
order** — the next letter pulses so you always know where to go. Grey tiles
are traps: eat one (or a letter out of order) and you lose a life. Spell the
whole word before the timer runs out, then the next word is longer and the
snake is faster. 3 lives, levels, streaks, and a game-over screen with your
stats.

## Play it

Serve `game/` with any static server and open `index.html` — no install, no
network:

```sh
node serve.ts
# open http://localhost:8080
```

## Controls

- **Arrow keys / WASD** — steer the snake (or use the on-screen pad)
- **P** — pause · **R** — restart · **M** — sound on/off
- **Click** — Start, Play again, pause, and the direction pad

## Scoring

- Letter eaten: **+10** × level
- Word spelled: **+25** per letter, plus **+2** per second left on the clock, plus **+5** per clean word in a row
- Wrong bite: **−15** points and a life

## Layout

- `game/` — the game itself: `index.html`, `style.css`, `src/` (config, words,
  world, input, audio, render, shots, main)
- `screenshots/` — 3–4 staged screenshots taken from the game
- `main.ts` — the make.fun hand-in: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json`
- `vendor/makefun-game.ts` — the dossier library, unchanged from the kit

## License

MIT — see [LICENSE](LICENSE).
