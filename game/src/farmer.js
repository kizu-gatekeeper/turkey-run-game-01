// Jed the farmer: he never stops coming. He runs behind the turkey at the
// left edge, pitchfork in hand, and every stumble lets him close the gap.
// His art is drawn, never borrowed: straw hat, overalls, red shirt, moustache.

import { FIELD, FARMER } from './config.js';

export function createFarmer() {
  return {
    // Pixels behind the turkey's x. Shrinks on every stumble, recovers slowly.
    gap: FARMER.startGap,
    runPhase: 0,
    // Seconds since the last stumble, for the "he's catching up!" shout.
    sinceStumble: 99,
  };
}

export function farmerX(farmer, turkeyX) {
  return turkeyX - farmer.gap - 46;
}

export function updateFarmer(farmer, dt, stumbling) {
  farmer.runPhase += dt * 12;
  farmer.sinceStumble += dt;
  if (stumbling) {
    farmer.gap = Math.max(FARMER.catchGap, farmer.gap - FARMER.stumbleGain);
    farmer.sinceStumble = 0;
  } else if (farmer.gap < FARMER.startGap) {
    farmer.gap = Math.min(FARMER.startGap, farmer.gap + FARMER.recoverPerSecond * dt);
  }
}

export function farmerCaught(farmer) {
  return farmer.gap <= FARMER.catchGap + 0.5;
}

/** Draw Jed mid-stride, chasing from the left. */
export function drawFarmer(ctx, farmer, turkeyX, time) {
  const x = farmerX(farmer, turkeyX);
  const feetY = FIELD.groundY;
  const swing = Math.sin(farmer.runPhase) * 12;
  const bob = Math.abs(Math.sin(farmer.runPhase)) * -4;

  ctx.save();
  ctx.translate(x + 23, feetY + bob);

  // Legs in blue overalls, scissoring.
  ctx.strokeStyle = '#2f4d8f';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -34);
  ctx.lineTo(-6 + swing, 0);
  ctx.moveTo(6, -34);
  ctx.lineTo(6 - swing, 0);
  ctx.stroke();

  // Red shirt torso.
  ctx.fillStyle = '#c23b2e';
  ctx.beginPath();
  ctx.roundRect(-16, -66, 32, 36, 8);
  ctx.fill();
  // Overalls straps and pocket.
  ctx.fillStyle = '#2f4d8f';
  ctx.fillRect(-12, -66, 5, 20);
  ctx.fillRect(7, -66, 5, 20);
  ctx.fillRect(-9, -46, 18, 12);

  // Arms pumping; the right one grips the pitchfork.
  ctx.strokeStyle = '#c23b2e';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-14, -60);
  ctx.lineTo(-26, -44 + swing * 0.5);
  ctx.moveTo(14, -60);
  ctx.lineTo(26, -52 - swing * 0.5);
  ctx.stroke();

  // Pitchfork held high behind him.
  ctx.save();
  ctx.translate(30, -58);
  ctx.rotate(0.5 + Math.sin(farmer.runPhase) * 0.08);
  ctx.strokeStyle = '#8a6a3b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 34);
  ctx.lineTo(0, -30);
  ctx.stroke();
  ctx.strokeStyle = '#d8d8d8';
  ctx.lineWidth = 3;
  for (const dx of [-8, 0, 8]) {
    ctx.beginPath();
    ctx.moveTo(dx, -30);
    ctx.lineTo(dx, -44);
    ctx.stroke();
  }
  ctx.restore();

  // Head with moustache and angry brows.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -78, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a3a1a';
  ctx.beginPath();
  ctx.ellipse(0, -72, 8, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3a2410';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-8, -82);
  ctx.lineTo(-2, -79);
  ctx.moveTo(8, -82);
  ctx.lineTo(2, -79);
  ctx.stroke();
  ctx.fillStyle = '#1d1208';
  ctx.beginPath();
  ctx.arc(-5, -79, 1.6, 0, Math.PI * 2);
  ctx.arc(5, -79, 1.6, 0, Math.PI * 2);
  ctx.fill();

  // Straw hat.
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath();
  ctx.ellipse(0, -88, 20, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -92, 12, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a4a1f';
  ctx.fillRect(-12, -90, 24, 3);

  ctx.restore();
}
