// Gobble Escape! — bootstrap and game loop. Wires the canvas, the input,
// the screens and the fixed-step update together; the rules live in world.js
// and every pixel in render.js.

import { FIELD } from './config.js';
import { createGame, startRun, updateGame, SCREENS } from './world.js';
import { render, screenButtons } from './render.js';
import {
  KEYS,
  attachInput,
  buttonHit,
  createInput,
  endFrame,
  isHeld,
  wasPressed,
} from './input.js';
import { playClick, playGobble, toggleMute, unlockAudio } from './audio.js';
import { shotGame } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = FIELD.width;
canvas.height = FIELD.height;

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number.parseInt(params.get('seed') ?? '7', 10) || 7;

const input = createInput();
attachInput(input, canvas);

/** The frame's input, translated into what the update loop reads. */
function frameInput() {
  return {
    jumpPressed: wasPressed(input, KEYS.jump) || input.mouseClicked,
    slideHeld: isHeld(input, KEYS.slide),
    fasterHeld: isHeld(input, KEYS.faster),
    slowerHeld: isHeld(input, KEYS.slower),
  };
}

if (shotName) {
  // Screenshot mode: stage one deterministic scene and draw it once.
  // No loop, no audio, no clock — the same seed always paints the same frame.
  const game = shotGame(shotName, seed);
  render(ctx, game, screenButtons(game), input);
} else {
  const game = createGame(seed);
  let last = performance.now();

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const buttons = screenButtons(game);

    // Global keys, whatever the screen.
    if (wasPressed(input, KEYS.mute)) toggleMute();
    if (wasPressed(input, KEYS.pause) && game.screen === SCREENS.PLAY) {
      game.screen = SCREENS.PAUSED;
    } else if (wasPressed(input, KEYS.pause) && game.screen === SCREENS.PAUSED) {
      game.screen = SCREENS.PLAY;
    }

    if (game.screen === SCREENS.TITLE) {
      game.time += dt;
      const start = buttons.find((b) => b.id === 'start');
      if ((start && buttonHit(start, input)) || wasPressed(input, KEYS.jump) || wasPressed(input, KEYS.restart)) {
        unlockAudio();
        playClick();
        startRun(game);
      }
    } else if (game.screen === SCREENS.PLAY || game.screen === SCREENS.PAUSED) {
      if (game.screen === SCREENS.PLAY) updateGame(game, frameInput(), dt);
      if (game.screen === SCREENS.PAUSED && input.mouseClicked) game.screen = SCREENS.PLAY;
    } else {
      // Caught or escaped: restart from the button, R, Enter or Space.
      game.time += dt;
      const restart = buttons.find((b) => b.id === 'restart');
      if ((restart && buttonHit(restart, input)) || wasPressed(input, KEYS.restart) || wasPressed(input, KEYS.jump)) {
        unlockAudio();
        playClick();
        startRun(game);
      }
    }

    render(ctx, game, buttons, input);
    endFrame(input);
    requestAnimationFrame(frame);
  }

  // A gobble on first interaction, so the title screen is alive.
  window.addEventListener('pointerdown', () => playGobble(), { once: true });
  requestAnimationFrame(frame);
}
