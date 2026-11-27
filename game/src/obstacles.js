// Obstacles and pickups for Gobble Escape!: fences to jump, hay bales,
// rolling pumpkins, the kitchen's oven and the swinging carving knife —
// plus corn, feathers and gravy to grab on the way out.

import { FIELD, STAGES } from './config.js';
import { pick, rangeFloat, rangeInt } from './random.js';

// Every obstacle kind: its size, whether it is jumped or slid under, and
// how the spawner weights it inside its stage.
export const KINDS = {
  fence: { w: 26, h: 72, action: 'jump', weight: 3 },
  haybale: { w: 58, h: 54, action: 'jump', weight: 3 },
  pumpkin: { w: 44, h: 44, action: 'jump', weight: 2, rolls: true },
  oven: { w: 74, h: 92, action: 'jump', weight: 3 },
  knife: { w: 34, h: 160, action: 'slide', weight: 3, hangs: true },
};

export const PICKUPS = {
  corn: { w: 26, h: 30, points: 50 },
  feather: { w: 30, h: 26, points: 150 },
  gravy: { w: 30, h: 28, points: 0, heals: true },
};

export function createField() {
  return {
    obstacles: [],
    pickups: [],
    // Distance in px to the next spawn.
    nextSpawnIn: 420,
  };
}

/** The stage the run is in at this distance in metres. */
export function stageAt(metres) {
  let stage = STAGES[0];
  for (const s of STAGES) if (metres >= s.fromMetres) stage = s;
  return stage;
}

function weightedKind(rng, stage) {
  const bag = [];
  for (const name of stage.obstacles) {
    for (let i = 0; i < KINDS[name].weight; i++) bag.push(name);
  }
  return pick(rng, bag);
}

function spawnObstacle(field, rng, stage, x) {
  const kind = weightedKind(rng, stage);
  const def = KINDS[kind];
  const obstacle = {
    kind,
    x,
    // Hanging knives dangle from the top; the rest stand on the ground.
    y: def.hangs ? FIELD.groundY - 190 : FIELD.groundY - def.h,
    w: def.w,
    h: def.h,
    // Knives swing; pumpkins roll toward the turkey.
    swingPhase: rng() * Math.PI * 2,
    rollPhase: rng() * Math.PI * 2,
    passed: false,
  };
  field.obstacles.push(obstacle);
  return obstacle;
}

function spawnPickupRow(field, rng, x) {
  const roll = rng();
  const kind = roll < 0.62 ? 'corn' : roll < 0.85 ? 'corn' : roll < 0.94 ? 'feather' : 'gravy';
  const def = PICKUPS[kind];
  const count = kind === 'corn' ? rangeInt(rng, 2, 3) : 1;
  const arc = rng() < 0.5;
  for (let i = 0; i < count; i++) {
    field.pickups.push({
      kind,
      x: x + i * 44,
      y: arc ? FIELD.groundY - 150 - Math.sin((i / Math.max(1, count - 1)) * Math.PI) * 46 : FIELD.groundY - 66,
      w: def.w,
      h: def.h,
      bobPhase: rng() * Math.PI * 2,
      taken: false,
    });
  }
}

/** Advance spawns as the world scrolls; `speed` is px/s, `dt` seconds. */
export function updateField(field, rng, dt, speed, metres, time) {
  field.nextSpawnIn -= speed * dt;
  if (field.nextSpawnIn <= 0) {
    const stage = stageAt(metres);
    const x = FIELD.width + rangeInt(rng, 40, 180);
    spawnObstacle(field, rng, stage, x);
    // A pickup trail often follows an easy obstacle.
    if (rng() < 0.55) spawnPickupRow(field, rng, x + 130);
    field.nextSpawnIn = rangeFloat(rng, stage.spawnMin, stage.spawnMax);
  }
  for (const o of field.obstacles) {
    if (o.kind === 'pumpkin') o.x -= 46 * dt;
    if (o.kind === 'knife') o.swingPhase += dt * 2.4;
  }
  // Drop anything long gone behind the farmer.
  field.obstacles = field.obstacles.filter((o) => o.x + o.w > -160);
  field.pickups = field.pickups.filter((p) => !p.taken && p.x + p.w > -80);
}

/** Move the world's contents left as the turkey runs; called with the scroll. */
export function scrollField(field, dx) {
  for (const o of field.obstacles) o.x -= dx;
  for (const p of field.pickups) p.x -= dx;
}

/** AABB overlap, with a little forgiveness on both sides. */
export function overlaps(a, b) {
  return a.x < b.x + b.w - 4 && a.x + a.w > b.x + 4 && a.y < b.y + b.h - 4 && a.y + a.h > b.y + 4;
}

export function obstacleHitbox(o) {
  if (o.kind === 'knife') {
    // The blade swings: its danger zone follows the swing.
    const swing = Math.sin(o.swingPhase) * 26;
    return { x: o.x + swing - 6, y: o.y + 34, w: o.w + 12, h: o.h - 34 };
  }
  return { x: o.x + 3, y: o.y + 4, w: o.w - 6, h: o.h - 4 };
}

// ---------------------------------------------------------------- drawing

export function drawObstacle(ctx, o, time) {
  if (o.kind === 'fence') {
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(o.x, o.y, 6, o.h);
    ctx.fillRect(o.x + o.w - 6, o.y, 6, o.h);
    ctx.fillStyle = '#a86532';
    ctx.fillRect(o.x - 4, o.y + 12, o.w + 8, 10);
    ctx.fillRect(o.x - 4, o.y + 38, o.w + 8, 10);
    ctx.fillStyle = '#e8c85a';
    ctx.fillRect(o.x - 2, o.y - 6, o.w + 4, 6);
  } else if (o.kind === 'haybale') {
    ctx.fillStyle = '#d8a93c';
    ctx.beginPath();
    ctx.roundRect(o.x, o.y, o.w, o.h, 10);
    ctx.fill();
    ctx.strokeStyle = '#a8761e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(o.x + o.w / 2, o.y + o.h / 2, o.w / 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(o.x + 6, o.y + 10);
    ctx.lineTo(o.x + o.w - 6, o.y + 10);
    ctx.moveTo(o.x + 6, o.y + o.h - 10);
    ctx.lineTo(o.x + o.w - 6, o.y + o.h - 10);
    ctx.stroke();
  } else if (o.kind === 'pumpkin') {
    const squash = 1 + Math.sin(o.rollPhase + time * 8) * 0.03;
    ctx.save();
    ctx.translate(o.x + o.w / 2, o.y + o.h);
    ctx.scale(squash, 1 / squash);
    ctx.fillStyle = '#e8722a';
    ctx.beginPath();
    ctx.ellipse(0, -o.h / 2, o.w / 2, o.h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c25a1a';
    ctx.lineWidth = 2;
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.ellipse(dx, -o.h / 2, 5, o.h / 2 - 4, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#3f7a2a';
    ctx.fillRect(-3, -o.h - 4, 6, 10);
    ctx.restore();
  } else if (o.kind === 'oven') {
    ctx.fillStyle = '#5a5a66';
    ctx.beginPath();
    ctx.roundRect(o.x, o.y, o.w, o.h, 6);
    ctx.fill();
    ctx.fillStyle = '#2e2e38';
    ctx.fillRect(o.x + 8, o.y + 10, o.w - 16, o.h - 52);
    // The oven's glow: the dinner Tom is escaping.
    const flicker = 0.55 + Math.sin(time * 9 + o.x) * 0.25;
    ctx.fillStyle = `rgba(255, ${Math.floor(120 + flicker * 80)}, 30, ${0.5 + flicker * 0.4})`;
    ctx.fillRect(o.x + 14, o.y + 18, o.w - 28, o.h - 66);
    ctx.fillStyle = '#c8c8d0';
    ctx.fillRect(o.x + 8, o.y + o.h - 34, o.w - 16, 4);
    ctx.fillStyle = '#ff5a3c';
    ctx.beginPath();
    ctx.arc(o.x + 16, o.y + o.h - 20, 5, 0, Math.PI * 2);
    ctx.arc(o.x + 30, o.y + o.h - 20, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe9b0';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HOT!', o.x + o.w / 2, o.y + o.h - 6);
  } else if (o.kind === 'knife') {
    const swing = Math.sin(o.swingPhase) * 26;
    // Rope from the ceiling.
    ctx.strokeStyle = '#6a4a2a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(o.x + o.w / 2 + swing * 0.4, 0);
    ctx.lineTo(o.x + o.w / 2 + swing, o.y + 6);
    ctx.stroke();
    // The carving knife: handle, then a long gleaming blade.
    ctx.save();
    ctx.translate(o.x + o.w / 2 + swing, o.y + 6);
    ctx.rotate(Math.sin(o.swingPhase) * 0.22);
    ctx.fillStyle = '#3a2410';
    ctx.beginPath();
    ctx.roundRect(-7, 0, 14, 26, 5);
    ctx.fill();
    ctx.fillStyle = '#dfe6ee';
    ctx.beginPath();
    ctx.moveTo(-8, 26);
    ctx.lineTo(8, 26);
    ctx.lineTo(4, o.h - 8);
    ctx.lineTo(0, o.h);
    ctx.lineTo(-4, o.h - 8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-4, 32);
    ctx.lineTo(0, o.h - 12);
    ctx.stroke();
    ctx.restore();
  }
}

export function drawPickup(ctx, p, time) {
  const bob = Math.sin(time * 4 + p.bobPhase) * 4;
  const y = p.y + bob;
  if (p.kind === 'corn') {
    ctx.fillStyle = '#f7c948';
    ctx.beginPath();
    ctx.ellipse(p.x + p.w / 2, y + p.h / 2, 11, 14, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8a13c';
    for (let i = 0; i < 3; i++) {
      ctx.fillRect(p.x + 4 + i * 6, y + 4, 2, 20);
    }
    ctx.fillStyle = '#3f7a2a';
    ctx.beginPath();
    ctx.ellipse(p.x + p.w / 2, y + p.h - 2, 10, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.kind === 'feather') {
    ctx.fillStyle = '#e8a13c';
    ctx.beginPath();
    ctx.ellipse(p.x + p.w / 2, y + p.h / 2, 8, 14, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.beginPath();
    ctx.ellipse(p.x + p.w / 2, y + p.h / 2, 3, 9, 0.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Gravy boat: a little white boat that gives a life back.
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(p.x + p.w / 2, y + 16, 14, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(p.x + p.w - 4, y + 10);
    ctx.quadraticCurveTo(p.x + p.w + 8, y + 6, p.x + p.w + 2, y + 16);
    ctx.stroke();
    ctx.fillStyle = '#c98a4b';
    ctx.beginPath();
    ctx.ellipse(p.x + p.w / 2, y + 12, 10, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2e7d32';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('+1', p.x + p.w / 2, y - 4);
  }
}
