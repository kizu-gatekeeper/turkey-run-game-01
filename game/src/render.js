// Every pixel of Gobble Escape!: the farmyard, cornfield and kitchen
// backdrops, the HUD, and the title, pause and end screens. The game logic
// lives in world.js; this file only draws what the state says.

import { COLORS, FIELD, FARMER, LIVES, RUN } from './config.js';
import { drawTurkey } from './turkey.js';
import { drawFarmer, farmerX } from './farmer.js';
import { drawObstacle, drawPickup } from './obstacles.js';
import { SCREENS } from './world.js';
import { isMuted } from './audio.js';

/** The buttons the current screen shows, for main.js to hit-test. */
export function screenButtons(game) {
  const cx = FIELD.width / 2;
  if (game.screen === SCREENS.TITLE) {
    return [{ id: 'start', x: cx - 130, y: 398, w: 260, h: 62, label: 'START THE ESCAPE' }];
  }
  if (game.screen === SCREENS.CAUGHT || game.screen === SCREENS.ESCAPED) {
    return [{ id: 'restart', x: cx - 130, y: 420, w: 260, h: 62, label: 'RUN AGAIN' }];
  }
  return [];
}

function drawSky(ctx, game) {
  const g = ctx.createLinearGradient(0, 0, 0, FIELD.groundY);
  if (game.stageName === 'THE KITCHEN') {
    // Inside the kitchen: warm wall, tiles and a window onto the farm.
    g.addColorStop(0, '#f7d9a0');
    g.addColorStop(1, '#e8b06a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, FIELD.width, FIELD.groundY);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    for (let x = 0; x < FIELD.width; x += 64) {
      ctx.fillRect(x, 0, 2, FIELD.groundY);
    }
    // Window: the free fields outside.
    ctx.fillStyle = '#8ec9ee';
    ctx.fillRect(56, 60, 200, 130);
    ctx.fillStyle = '#7ab648';
    ctx.fillRect(56, 150, 200, 40);
    ctx.strokeStyle = '#7a4a1f';
    ctx.lineWidth = 6;
    ctx.strokeRect(56, 60, 200, 130);
    ctx.beginPath();
    ctx.moveTo(156, 60);
    ctx.lineTo(156, 190);
    ctx.moveTo(56, 125);
    ctx.lineTo(256, 125);
    ctx.stroke();
    return;
  }
  g.addColorStop(0, COLORS.skyTop);
  g.addColorStop(0.55, COLORS.skyMid);
  g.addColorStop(1, COLORS.skyBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.width, FIELD.groundY);

  // Low autumn sun and drifting clouds.
  const sunX = 780;
  const sunY = 92;
  const sun = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 70);
  sun.addColorStop(0, 'rgba(255, 246, 200, 0.95)');
  sun.addColorStop(1, 'rgba(255, 246, 200, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(sunX - 70, sunY - 70, 140, 140);
  ctx.fillStyle = '#fff2c0';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 250, 235, 0.85)';
  for (const [cx, cy, s] of [[150, 80, 1], [430, 60, 0.7], [620, 130, 0.55]]) {
    const drift = (game.distancePx * 0.08 + cx * 3) % (FIELD.width + 200) - 100;
    ctx.beginPath();
    ctx.ellipse(drift, cy, 52 * s, 16 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(drift + 30 * s, cy + 6, 36 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHills(ctx, game) {
  if (game.stageName === 'THE KITCHEN') return;
  const far = (game.distancePx * 0.12) % 320;
  ctx.fillStyle = COLORS.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, FIELD.groundY);
  for (let x = -320; x <= FIELD.width + 320; x += 320) {
    ctx.quadraticCurveTo(x + 80 - far, FIELD.groundY - 110, x + 160 - far, FIELD.groundY);
    ctx.quadraticCurveTo(x + 240 - far, FIELD.groundY - 70, x + 320 - far, FIELD.groundY);
  }
  ctx.lineTo(FIELD.width, FIELD.groundY);
  ctx.closePath();
  ctx.fill();
  // The barn, far off in the farmyard.
  if (game.stageName === 'THE FARMYARD') {
    const bx = 700 - ((game.distancePx * 0.25) % 1200);
    ctx.fillStyle = '#a83c2a';
    ctx.fillRect(bx, FIELD.groundY - 130, 130, 130);
    ctx.fillStyle = '#7a2a1e';
    ctx.beginPath();
    ctx.moveTo(bx - 10, FIELD.groundY - 130);
    ctx.lineTo(bx + 65, FIELD.groundY - 175);
    ctx.lineTo(bx + 140, FIELD.groundY - 130);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.fillRect(bx + 50, FIELD.groundY - 60, 30, 60);
  }
  // Corn stalks crowd the near hill in the cornfield.
  if (game.stageName === 'THE CORNFIELD') {
    ctx.strokeStyle = '#5d8a2a';
    ctx.lineWidth = 4;
    for (let i = 0; i < 14; i++) {
      const x = ((i * 97 - game.distancePx * 0.3) % (FIELD.width + 120) + FIELD.width + 120) % (FIELD.width + 120) - 60;
      const h = 70 + (i % 3) * 18;
      ctx.beginPath();
      ctx.moveTo(x, FIELD.groundY);
      ctx.lineTo(x + 6, FIELD.groundY - h);
      ctx.stroke();
      ctx.fillStyle = '#e8c85a';
      ctx.beginPath();
      ctx.ellipse(x + 6, FIELD.groundY - h + 12, 7, 14, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawGround(ctx, game) {
  const gy = FIELD.groundY;
  ctx.fillStyle = game.stageName === 'THE KITCHEN' ? '#c9a06a' : COLORS.ground;
  ctx.fillRect(0, gy, FIELD.width, FIELD.height - gy);
  ctx.fillStyle = game.stageName === 'THE KITCHEN' ? '#e0bc85' : COLORS.groundTop;
  ctx.fillRect(0, gy, FIELD.width, 10);
  if (game.stageName === 'THE KITCHEN') {
    ctx.strokeStyle = 'rgba(122, 74, 31, 0.5)';
    ctx.lineWidth = 2;
    for (let x = 0; x < FIELD.width; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, gy + 10);
      ctx.lineTo(x, FIELD.height);
      ctx.stroke();
    }
    return;
  }
  // Fence posts scrolling past.
  ctx.fillStyle = '#6a4a2a';
  const off = game.distancePx % 120;
  for (let x = -off; x < FIELD.width; x += 120) {
    ctx.fillRect(x, gy - 46, 8, 46);
  }
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(0, gy - 34, FIELD.width, 6);
  // Tufts of grass.
  ctx.strokeStyle = '#5d8a2a';
  ctx.lineWidth = 2;
  for (let i = 0; i < 20; i++) {
    const x = ((i * 173 - game.distancePx) % (FIELD.width + 40) + FIELD.width + 40) % (FIELD.width + 40) - 20;
    ctx.beginPath();
    ctx.moveTo(x, gy + 26);
    ctx.lineTo(x + 4, gy + 14);
    ctx.moveTo(x + 8, gy + 26);
    ctx.lineTo(x + 10, gy + 16);
    ctx.stroke();
  }
}

function drawHud(ctx, game) {
  ctx.fillStyle = COLORS.hudBg;
  ctx.fillRect(0, 0, FIELD.width, FIELD.hudHeight);
  ctx.fillStyle = COLORS.hudText;
  ctx.textAlign = 'left';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`SCORE ${Math.floor(game.score)}`, 16, 32);
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(`DISTANCE ${Math.floor(game.metres)} m / ${RUN.escapeMetres} m`, 220, 30);
  ctx.fillText(game.stageName, 560, 30);
  // Lives as hearts.
  for (let i = 0; i < LIVES; i++) {
    const x = 830 + i * 34;
    const y = 26;
    ctx.fillStyle = i < game.lives ? '#ff5a6e' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(x, y + 8);
    ctx.bezierCurveTo(x - 11, y - 4, x - 5, y - 12, x, y - 5);
    ctx.bezierCurveTo(x + 5, y - 12, x + 11, y - 4, x, y + 8);
    ctx.fill();
  }
  // The farmer's gap: a shrinking bar that says how close Jed is.
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(16, 42, 180, 6);
  ctx.fillStyle = game.farmer.gap < 60 ? COLORS.danger : COLORS.accent;
  ctx.fillRect(16, 42, 180 * (game.farmer.gap / FARMER.startGap), 6);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = 'bold 11px sans-serif';
  ctx.fillText(game.farmer.gap < 60 ? 'JED IS RIGHT BEHIND YOU!' : 'FARMER GAP', 204, 48);
  // Mute state, bottom-right corner of the bar.
  ctx.textAlign = 'right';
  ctx.fillText(isMuted() ? 'MUTED (M)' : 'SOUND ON (M)', FIELD.width - 16, 48);
  ctx.textAlign = 'left';
}

function drawBanner(ctx, game) {
  if (!game.banner || game.bannerTimer <= 0) return;
  const alpha = Math.min(1, game.bannerTimer);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(60, 28, 8, 0.75)';
  ctx.fillRect(0, 150, FIELD.width, 64);
  ctx.fillStyle = COLORS.accent;
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(game.banner, FIELD.width / 2, 192);
  ctx.restore();
  ctx.textAlign = 'left';
}

function drawButton(ctx, button, hover) {
  ctx.save();
  ctx.fillStyle = hover ? '#ff8a3c' : '#e8722a';
  ctx.beginPath();
  ctx.roundRect(button.x, button.y, button.w, button.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#fff3d6';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(button.label, button.x + button.w / 2, button.y + button.h / 2 + 8);
  ctx.restore();
}

function drawTitle(ctx, game, buttons, input) {
  drawSky(ctx, game);
  drawHills(ctx, game);
  drawGround(ctx, game);
  // Tom, front and centre, with Jed sneaking in at the edge.
  const idle = { ...game.turkey, x: 300, y: FIELD.groundY - 54 };
  drawTurkey(ctx, idle, game.time);
  drawFarmer(ctx, { ...game.farmer, gap: 120, runPhase: game.time * 6 }, 300, game.time);

  ctx.fillStyle = 'rgba(60, 28, 8, 0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffcf3f';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText('GOBBLE ESCAPE!', FIELD.width / 2, 108);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('Tom the turkey is on the menu tonight — run for your life!', FIELD.width / 2, 148);
  ctx.font = '18px sans-serif';
  ctx.fillText('Jump the fences, slide under the carving knife, dodge the oven,', FIELD.width / 2, 186);
  ctx.fillText('grab the corn — and stay ahead of Farmer Jed all the way to freedom.', FIELD.width / 2, 212);
  ctx.font = 'bold 17px sans-serif';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText('SPACE / ↑ / CLICK — jump      ↓ — slide      ← → — pace      P — pause      M — mute', FIELD.width / 2, 258);
  ctx.fillText('Reach 1200 m to escape. Three stumbles and Jed catches you.', FIELD.width / 2, 286);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '15px sans-serif';
  ctx.fillText('An original Thanksgiving chase — no turkeys were harmed in the making.', FIELD.width / 2, 330);
  for (const b of buttons) {
    const hover =
      input.mouseX >= b.x && input.mouseX <= b.x + b.w && input.mouseY >= b.y && input.mouseY <= b.y + b.h;
    drawButton(ctx, b, hover);
  }
  ctx.fillStyle = '#ffe9b0';
  ctx.font = '16px sans-serif';
  ctx.fillText('or press SPACE', FIELD.width / 2, 492);
  ctx.textAlign = 'left';
}

function drawEnd(ctx, game, buttons, input, escaped) {
  drawSky(ctx, game);
  drawHills(ctx, game);
  drawGround(ctx, game);
  ctx.fillStyle = escaped ? 'rgba(46, 90, 30, 0.55)' : 'rgba(60, 20, 8, 0.6)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.textAlign = 'center';
  if (escaped) {
    // Confetti and a free turkey.
    for (let i = 0; i < 40; i++) {
      const x = (i * 97 + game.time * 30) % FIELD.width;
      const y = (i * 53 + game.time * 60) % 300;
      ctx.fillStyle = ['#ffcf3f', '#ff5a3c', '#7ab648', '#8ec9ee'][i % 4];
      ctx.fillRect(x, y, 8, 5);
    }
    drawTurkey(ctx, { ...game.turkey, x: FIELD.width / 2 - 31, y: FIELD.groundY - 90 }, game.time);
    ctx.fillStyle = '#ffcf3f';
    ctx.font = 'bold 60px sans-serif';
    ctx.fillText('ESCAPED!', FIELD.width / 2, 120);
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('Tom made it 1200 m — no Thanksgiving dinner tonight!', FIELD.width / 2, 160);
  } else {
    drawFarmer(ctx, { ...game.farmer, gap: 0, runPhase: 0 }, game.turkey.x + 46, game.time);
    drawTurkey(ctx, { ...game.turkey, x: game.turkey.x, y: FIELD.groundY - 54, squash: 0.1 }, game.time);
    ctx.fillStyle = '#ff5a3c';
    ctx.font = 'bold 60px sans-serif';
    ctx.fillText('CAUGHT!', FIELD.width / 2, 120);
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(`Jed got him — ${game.endReason}.`, FIELD.width / 2, 160);
  }
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(
    `SCORE ${Math.floor(game.score)}    •    DISTANCE ${Math.floor(game.metres)} m    •    CORN ${game.corn}    •    BEST ${game.bestMetres} m`,
    FIELD.width / 2,
    240,
  );
  ctx.font = '18px sans-serif';
  ctx.fillStyle = '#fff3d6';
  ctx.fillText(
    escaped ? 'Play again and beat your score — the kitchen only gets hotter.' : 'Tip: slide under the carving knife, jump everything else.',
    FIELD.width / 2,
    280,
  );
  for (const b of buttons) {
    const hover =
      input.mouseX >= b.x && input.mouseX <= b.x + b.w && input.mouseY >= b.y && input.mouseY <= b.y + b.h;
    drawButton(ctx, b, hover);
  }
  ctx.fillStyle = '#ffe9b0';
  ctx.font = '16px sans-serif';
  ctx.fillText('or press R to run again', FIELD.width / 2, 508);
  ctx.textAlign = 'left';
}

function drawPaused(ctx, game) {
  ctx.fillStyle = 'rgba(40, 20, 8, 0.6)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 48px sans-serif';
  ctx.fillText('PAUSED', FIELD.width / 2, 240);
  ctx.font = '20px sans-serif';
  ctx.fillText('Press P or click to keep running.', FIELD.width / 2, 280);
  ctx.textAlign = 'left';
}

/** Draw the whole game for the current screen. */
export function render(ctx, game, buttons, input) {
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  const shakeX = game.shake > 0 ? (Math.random() - 0.5) * game.shake * 30 : 0;
  const shakeY = game.shake > 0 ? (Math.random() - 0.5) * game.shake * 20 : 0;
  ctx.save();
  ctx.translate(shakeX, shakeY);

  if (game.screen === SCREENS.TITLE) {
    drawTitle(ctx, game, buttons, input);
    ctx.restore();
    return;
  }
  if (game.screen === SCREENS.CAUGHT) {
    drawEnd(ctx, game, buttons, input, false);
    ctx.restore();
    return;
  }
  if (game.screen === SCREENS.ESCAPED) {
    drawEnd(ctx, game, buttons, input, true);
    ctx.restore();
    return;
  }

  drawSky(ctx, game);
  drawHills(ctx, game);
  drawGround(ctx, game);
  for (const p of game.field.pickups) drawPickup(ctx, p, game.time);
  for (const o of game.field.obstacles) drawObstacle(ctx, o, game.time);
  drawFarmer(ctx, game.farmer, game.turkey.x, game.time);
  drawTurkey(ctx, game.turkey, game.time);
  drawHud(ctx, game);
  drawBanner(ctx, game);
  if (game.screen === SCREENS.PAUSED) drawPaused(ctx, game);
  ctx.restore();
}
