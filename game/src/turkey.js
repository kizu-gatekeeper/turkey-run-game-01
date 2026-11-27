// Tom the turkey: physics, sliding, invulnerability, and his own drawn
// art — a plump brown bird with a fanned tail, red wattle and worried eyes.

import { FIELD, TURKEY } from './config.js';

export function createTurkey() {
  return {
    x: TURKEY.x,
    // y is the turkey's TOP; standing, his feet rest on the ground.
    y: FIELD.groundY - TURKEY.height,
    vy: 0,
    width: TURKEY.width,
    height: TURKEY.height,
    grounded: true,
    sliding: false,
    slideTimer: 0,
    // Seconds of post-hit flashing during which nothing can hurt him.
    invulnerable: 0,
    // Run-cycle phase for the leg animation.
    runPhase: 0,
    // Squash-and-stretch on landing.
    squash: 0,
  };
}

/** The turkey's hitbox, shrunk a little from his drawn fluff. */
export function turkeyHitbox(t) {
  const h = t.sliding ? TURKEY.slideHeight : TURKEY.height;
  return {
    x: t.x + TURKEY.hitShrinkX,
    y: t.y + TURKEY.hitShrinkY + (t.sliding ? TURKEY.height - h : 0),
    w: t.width - TURKEY.hitShrinkX * 2,
    h: h - TURKEY.hitShrinkY,
  };
}

export function turkeyJump(t) {
  if (!t.grounded) return false;
  t.vy = TURKEY.jumpVelocity;
  t.grounded = false;
  t.sliding = false;
  t.slideTimer = 0;
  return true;
}

export function turkeySlide(t) {
  if (!t.grounded || t.sliding) return;
  t.sliding = true;
  t.slideTimer = 0.55;
}

export function updateTurkey(t, dt, slidingHeld) {
  t.vy += TURKEY.gravity * dt;
  t.y += t.vy * dt;
  if (t.y >= FIELD.groundY - TURKEY.height) {
    if (!t.grounded && t.vy > 500) t.squash = 0.12;
    t.y = FIELD.groundY - TURKEY.height;
    t.vy = 0;
    t.grounded = true;
  }
  if (t.slideTimer > 0) {
    t.slideTimer -= dt;
    if (t.slideTimer <= 0) t.sliding = false;
  } else if (slidingHeld && t.grounded) {
    t.sliding = true;
    t.slideTimer = 0.12;
  }
  if (t.invulnerable > 0) t.invulnerable -= dt;
  if (t.squash > 0) t.squash -= dt;
  t.runPhase += dt * (t.grounded ? 11 : 4);
}

/** Draw Tom at his current pose. `time` drives the idle bob and blinking. */
export function drawTurkey(ctx, t, time) {
  const flash = t.invulnerable > 0 && Math.floor(time * 14) % 2 === 0;
  if (flash) ctx.globalAlpha = 0.35;
  const squashK = t.squash > 0 ? 1 + t.squash * 1.6 : 1;
  const stretchK = t.squash > 0 ? 1 - t.squash : 1;
  const cx = t.x + t.width / 2;
  const feetY = FIELD.groundY;
  const bodyY = t.y + t.height * 0.62;
  const sliding = t.sliding;

  ctx.save();
  ctx.translate(cx, bodyY);
  ctx.scale(squashK, stretchK);

  // Fanned tail feathers behind the body.
  ctx.save();
  ctx.translate(-26, -6);
  for (let i = -2; i <= 2; i++) {
    const ang = -Math.PI / 2 + i * 0.42;
    ctx.save();
    ctx.rotate(ang + Math.PI / 2);
    ctx.fillStyle = i % 2 === 0 ? '#8a4b1f' : '#a8642a';
    ctx.beginPath();
    ctx.ellipse(0, -26, 9, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8a13c';
    ctx.beginPath();
    ctx.ellipse(0, -34, 4, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Legs: two orange sticks that scissor while running, and tuck up
  // mid-jump instead of stretching to the ground.
  const legSwing = t.grounded && !sliding ? Math.sin(t.runPhase) * 10 : 0;
  const legLen = t.grounded ? feetY - bodyY - 12 : 14;
  ctx.strokeStyle = '#e07b28';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, 12);
  ctx.lineTo(-6 + legSwing, 12 + legLen);
  ctx.moveTo(6, 12);
  ctx.lineTo(6 - legSwing, 12 + legLen);
  ctx.stroke();

  // Body: a plump brown ellipse.
  ctx.fillStyle = '#7a4423';
  ctx.beginPath();
  ctx.ellipse(0, 0, 30, sliding ? 17 : 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#96603a';
  ctx.beginPath();
  ctx.ellipse(2, -4, 22, 17, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wing.
  ctx.fillStyle = '#5f3418';
  ctx.beginPath();
  ctx.ellipse(-4, -2, 16, 10, -0.35, 0, Math.PI * 2);
  ctx.fill();

  // Neck and head.
  const headX = 24;
  const headY = sliding ? -14 : -30;
  ctx.strokeStyle = '#7a4423';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(14, -12);
  ctx.lineTo(headX, headY + 6);
  ctx.stroke();
  ctx.fillStyle = '#c98a4b';
  ctx.beginPath();
  ctx.arc(headX, headY, 10, 0, Math.PI * 2);
  ctx.fill();
  // Beak.
  ctx.fillStyle = '#e8a13c';
  ctx.beginPath();
  ctx.moveTo(headX + 6, headY - 2);
  ctx.lineTo(headX + 18, headY + 2);
  ctx.lineTo(headX + 6, headY + 5);
  ctx.closePath();
  ctx.fill();
  // Wattle.
  ctx.fillStyle = '#d9382b';
  ctx.beginPath();
  ctx.ellipse(headX + 8, headY + 8, 3.5, 6, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Eye: white with a worried black pupil, blinking now and then.
  const blink = Math.floor(time * 0.7) % 4 === 0;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(headX + 2, headY - 3, blink ? 1 : 3.4, 0, Math.PI * 2);
  ctx.fill();
  if (!blink) {
    ctx.fillStyle = '#1d1208';
    ctx.beginPath();
    ctx.arc(headX + 3.5, headY - 3, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}
