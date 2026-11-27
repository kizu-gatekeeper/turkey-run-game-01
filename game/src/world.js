// The game itself: state, the run's update, collisions, scoring, stages
// and the end of the escape. Pure logic — render.js does all the drawing.

import { FIELD, FARMER, LIVES, RUN, SCORE, STAGES } from './config.js';
import { mulberry32 } from './random.js';
import { createTurkey, turkeyHitbox, turkeyJump, turkeySlide, updateTurkey } from './turkey.js';
import { createFarmer, farmerCaught, updateFarmer } from './farmer.js';
import {
  createField,
  obstacleHitbox,
  overlaps,
  scrollField,
  stageAt,
  updateField,
} from './obstacles.js';
import {
  playCaught,
  playEscape,
  playFeather,
  playJump,
  playPickup,
  playStumble,
} from './audio.js';

export const SCREENS = {
  TITLE: 'title',
  PLAY: 'play',
  PAUSED: 'paused',
  CAUGHT: 'caught',
  ESCAPED: 'escaped',
};

export function createGame(seed) {
  return {
    screen: SCREENS.TITLE,
    seed,
    rng: mulberry32(seed),
    turkey: createTurkey(),
    farmer: createFarmer(),
    field: createField(),
    time: 0,
    distancePx: 0,
    metres: 0,
    score: 0,
    lives: LIVES,
    corn: 0,
    feathers: 0,
    // The stage banner currently showing, with its remaining seconds.
    banner: null,
    bannerTimer: 0,
    stageName: STAGES[0].name,
    // Screen shake after a stumble.
    shake: 0,
    // A stumble this frame, for the farmer to react to.
    stumbled: false,
    // Best distance this session, for the end screens.
    bestMetres: 0,
    // Why the run ended, for the end screen's line.
    endReason: '',
    // Speed multiplier from holding the arrow keys.
    speedFactor: 1,
  };
}

export function startRun(game) {
  const seed = game.seed;
  const best = game.bestMetres;
  const fresh = createGame(seed);
  fresh.bestMetres = best;
  Object.assign(game, fresh);
  game.screen = SCREENS.PLAY;
  game.banner = STAGES[0].banner;
  game.bannerTimer = 2.4;
}

function currentSpeed(game) {
  const stage = stageAt(game.metres);
  let speed = stage.speed;
  if (game.speedFactor > 1) speed += RUN.speedUpBonus;
  if (game.speedFactor < 1) speed -= RUN.slowDownPenalty;
  return Math.min(RUN.maxSpeed, Math.max(140, speed));
}

function onStumble(game, reason) {
  if (game.turkey.invulnerable > 0) return;
  game.lives -= 1;
  game.turkey.invulnerable = 1.4;
  game.shake = 0.35;
  game.stumbled = true;
  playStumble();
  if (game.lives <= 0 || farmerCaught(game.farmer)) {
    endCaught(game, reason);
  }
}

function endCaught(game, reason) {
  game.screen = SCREENS.CAUGHT;
  game.endReason = reason;
  game.bestMetres = Math.max(game.bestMetres, Math.floor(game.metres));
  playCaught();
}

function endEscaped(game) {
  game.screen = SCREENS.ESCAPED;
  game.score += SCORE.escapeBonus;
  game.bestMetres = Math.max(game.bestMetres, Math.floor(game.metres));
  playEscape();
}

/** One fixed step of the run. `input` is the frame's input state. */
export function updateGame(game, input, dt) {
  if (game.screen !== SCREENS.PLAY) return;
  game.time += dt;
  const t = game.turkey;

  // Jump / slide from the keyboard or a canvas tap.
  if (input.jumpPressed) {
    if (turkeyJump(t)) playJump();
  }
  if (input.slideHeld) turkeySlide(t);
  game.speedFactor = input.fasterHeld ? 1.25 : input.slowerHeld ? 0.8 : 1;

  const speed = currentSpeed(game);
  const dx = speed * dt;
  game.distancePx += dx;
  game.metres = game.distancePx / RUN.pxPerMetre;
  game.score += (speed * dt * SCORE.perMetre) / RUN.pxPerMetre;

  updateTurkey(t, dt, input.slideHeld);
  updateField(game.field, game.rng, dt, speed, game.metres, game.time);
  scrollField(game.field, dx);

  // Stage changes bring a banner.
  const stage = stageAt(game.metres);
  if (stage.name !== game.stageName) {
    game.stageName = stage.name;
    game.banner = stage.banner;
    game.bannerTimer = 2.4;
  }
  if (game.bannerTimer > 0) game.bannerTimer -= dt;

  // Pickups.
  const hit = turkeyHitbox(t);
  for (const p of game.field.pickups) {
    if (p.taken) continue;
    if (overlaps(hit, { x: p.x, y: p.y, w: p.w, h: p.h })) {
      p.taken = true;
      if (p.kind === 'corn') {
        game.score += SCORE.corn;
        game.corn += 1;
        playPickup();
      } else if (p.kind === 'feather') {
        game.score += SCORE.feather;
        game.feathers += 1;
        playFeather();
      } else {
        game.lives = Math.min(LIVES, game.lives + 1);
        playFeather();
      }
    }
  }

  // Obstacles: a hit costs a life and lets the farmer close in.
  game.stumbled = false;
  if (t.invulnerable <= 0) {
    for (const o of game.field.obstacles) {
      if (overlaps(hit, obstacleHitbox(o))) {
        const reason =
          o.kind === 'oven'
            ? 'the oven nearly had him'
            : o.kind === 'knife'
              ? 'the carving knife caught his tail'
              : o.kind === 'pumpkin'
                ? 'a pumpkin bowled him over'
                : o.kind === 'haybale'
                  ? 'he tripped over a hay bale'
                  : 'he crashed into a fence';
        onStumble(game, reason);
        break;
      }
      if (!o.passed && o.x + o.w < t.x) {
        o.passed = true;
        game.score += 25;
      }
    }
  }

  updateFarmer(game.farmer, dt, game.stumbled);
  if (farmerCaught(game.farmer) && game.screen === SCREENS.PLAY) {
    endCaught(game, 'the farmer grabbed him by the tail');
  }
  if (game.shake > 0) game.shake -= dt;

  // Freedom: past the escape distance the turkey is out.
  if (game.metres >= RUN.escapeMetres && game.screen === SCREENS.PLAY) {
    endEscaped(game);
  }
}
