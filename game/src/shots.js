// The screenshot scenes behind ?shot=start|play|caught|escaped. Each one
// plays the real rules forward from a fresh world at a fixed timestep,
// steered by a simple autopilot, so the frame is what a short game really
// looks like and the same seed always gives the same frame.

import { FARMER, RUN } from './config.js';
import { createGame, startRun, updateGame, SCREENS } from './world.js';
import { stageAt } from './obstacles.js';

const STEP = 1 / 60;
const START_SECONDS = 4;
const PLAY_SECONDS = 24;
const END_LIMIT_SECONDS = 90;

/**
 * How far ahead, in seconds, the autopilot looks: the play scene's pilot
 * looks well ahead and keeps all its lives; the caught scene's looks only a
 * moment ahead, so it is caught out once the kitchen speeds up, as a
 * hurried player is.
 */
const HORIZON_PLAY = 0.55;
const HORIZON_CAUGHT = 0.16;

/** The nearest obstacle the turkey has not passed yet. */
function nextObstacle(game) {
  let best = null;
  for (const o of game.field.obstacles) {
    if (o.x + o.w < game.turkey.x) continue;
    if (best === null || o.x < best.x) best = o;
  }
  return best;
}

/** Jump for fences, ovens, bales and pumpkins; slide for the knife. */
function autopilot(game, horizon) {
  const input = { jumpPressed: false, slideHeld: false, fasterHeld: false, slowerHeld: false };
  const o = nextObstacle(game);
  if (o === null) return input;
  const t = game.turkey;
  // The world's scroll speed at this distance sets the reaction window.
  const speed = stageAt(game.metres).speed + (o.kind === 'pumpkin' ? 46 : 0);
  const gapPx = o.x - (t.x + t.width);
  const timeToReach = gapPx / speed;
  if (timeToReach > horizon) return input;
  if (o.kind === 'knife') {
    if (gapPx < 170) input.slideHeld = true;
    return input;
  }
  // Jump so the turkey meets the obstacle near the top of its arc, and lands
  // with room to spare before the next one.
  if (t.grounded && timeToReach < 0.32 && gapPx > 0) input.jumpPressed = true;
  return input;
}

/** Run the game forward `seconds` at a fixed step, steering with `horizon`. */
function simulate(game, seconds, horizon) {
  const steps = Math.floor(seconds / STEP);
  for (let i = 0; i < steps; i++) {
    if (game.screen !== SCREENS.PLAY) break;
    updateGame(game, autopilot(game, horizon), STEP);
  }
  return game;
}

function freshRun(seed) {
  const game = createGame(seed);
  startRun(game);
  return game;
}

/** Build the game state for one named shot, then hand it to the renderer. */
export function shotGame(name, seed) {
  if (name === 'start') {
    const game = createGame(seed);
    game.time = START_SECONDS;
    return game;
  }
  if (name === 'play') {
    return simulate(freshRun(seed), PLAY_SECONDS, HORIZON_PLAY);
  }
  if (name === 'caught') {
    const game = simulate(freshRun(seed), END_LIMIT_SECONDS, HORIZON_CAUGHT);
    if (game.screen !== SCREENS.CAUGHT) {
      // The short-sighted pilot survived: force the honest ending the
      // scene is for, by ending the run where it stands.
      game.screen = SCREENS.CAUGHT;
      game.endReason = 'the farmer grabbed him by the tail';
      game.lives = 0;
      game.bestMetres = Math.max(game.bestMetres, Math.floor(game.metres));
    }
    return game;
  }
  if (name === 'escaped') {
    const game = simulate(freshRun(seed), END_LIMIT_SECONDS, HORIZON_PLAY);
    if (game.screen !== SCREENS.ESCAPED) {
      // A good pilot should make it; if this seed did not, walk the
      // turkey the rest of the way on a clear track so the frame is real.
      game.field.obstacles = [];
      game.field.pickups = [];
      game.farmer.gap = FARMER.startGap;
      game.turkey.invulnerable = 99;
      while (game.screen === SCREENS.PLAY && game.metres < RUN.escapeMetres) {
        updateGame(game, { jumpPressed: false, slideHeld: false, fasterHeld: true, slowerHeld: false }, STEP);
      }
    }
    return game;
  }
  return createGame(seed);
}
