// Gobble Escape! — configuration: field, physics, stages, scoring.
// One place for every number the game tunes by, so balancing never hunts
// through the update code.

export const FIELD = {
  width: 960,
  height: 540,
  groundY: 462,
  hudHeight: 52,
};

export const TURKEY = {
  x: 180,
  width: 62,
  height: 54,
  slideHeight: 30,
  jumpVelocity: -900,
  gravity: 2300,
  // Hitbox forgiveness: the drawn turkey is fluffier than its hitbox.
  hitShrinkX: 10,
  hitShrinkY: 8,
};

export const RUN = {
  baseSpeed: 265,
  maxSpeed: 430,
  speedUpBonus: 70,
  slowDownPenalty: 70,
  // px scrolled per metre of escape.
  pxPerMetre: 50,
  // Reaching this distance means the turkey is free.
  escapeMetres: 1200,
};

export const LIVES = 3;

export const FARMER = {
  startGap: 115,
  stumbleGain: 45,
  recoverPerSecond: 14,
  // How close the farmer may come before the turkey is caught.
  catchGap: 6,
};

// Stages the run passes through as the distance grows. Each stage lists
// which obstacles may spawn and how tight the spacing gets.
export const STAGES = [
  {
    name: 'THE FARMYARD',
    banner: 'THE FARMYARD — run, Tom, run!',
    fromMetres: 0,
    obstacles: ['fence', 'haybale'],
    spawnMin: 380,
    spawnMax: 640,
    speed: 265,
  },
  {
    name: 'THE CORNFIELD',
    banner: 'THE CORNFIELD — pumpkins roll here!',
    fromMetres: 400,
    obstacles: ['fence', 'haybale', 'pumpkin'],
    spawnMin: 360,
    spawnMax: 580,
    speed: 330,
  },
  {
    name: 'THE KITCHEN',
    banner: 'THE KITCHEN — dodge the oven and the knife!',
    fromMetres: 900,
    obstacles: ['fence', 'oven', 'knife', 'pumpkin'],
    spawnMin: 340,
    spawnMax: 540,
    speed: 395,
  },
];

export const SCORE = {
  perMetre: 10,
  corn: 50,
  feather: 150,
  escapeBonus: 1000,
};

export const COLORS = {
  skyTop: '#ffd98a',
  skyMid: '#ffb347',
  skyBottom: '#ff9a5c',
  hillFar: '#c98a4b',
  hillNear: '#a86532',
  ground: '#8a5a2b',
  groundTop: '#b5773a',
  hudBg: 'rgba(60, 28, 8, 0.82)',
  hudText: '#ffe9b0',
  accent: '#ffcf3f',
  danger: '#ff5a3c',
  panel: '#fff3d6',
  panelEdge: '#7a4a1f',
};

// The four screenshot scenes the game can stage for its maker.
export const SHOT_NAMES = ['start', 'play', 'caught', 'escaped'];
