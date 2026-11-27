// Gobble Escape — every tuning number and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to
// the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 620 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Distance, in metres, the turkey must cover to reach the forest gate and escape. */
export const ESCAPE_DISTANCE = 1500;
/** Pixels of world scrolled per metre. */
export const PX_PER_METRE = 50;

export const TURKEY = {
  width: 64,
  height: 58,
  slideHeight: 34,
  minX: 70,
  maxX: 920,
  startX: 260,
  moveSpeed: 430,
  jumpVelocity: -880,
  doubleJumpVelocity: -780,
  gravity: 2600,
  slideSeconds: 0.55,
  invulnerableSeconds: 1.6,
};

export const LIVES = 3;
/** The farmer's gap starts here (0..100); a stumble costs this much gap, 0 means caught. */
export const FARMER = {
  gapStart: 100,
  gapPerStumble: 26,
  gapRegenPerSecond: 2.5,
  regenDelaySeconds: 4,
  /** Pixels behind the turkey the farmer is drawn at, by gap (100 = far, 0 = on top). */
  drawBehind: 190,
};

/** Scroll speed in px/s at the start, and how much faster each stage gets. */
export const SPEED = { start: 380, perStage: 55, max: 640 };

/** Stages of the escape, by metres: farmyard, barn, kitchen, forest gate. */
export const STAGES = [
  { name: 'Farmyard', from: 0, to: 500 },
  { name: 'Barn', from: 500, to: 1000 },
  { name: 'Kitchen', from: 1000, to: 1400 },
  { name: 'Forest Gate', from: 1400, to: 1500 },
];

/** Obstacle kinds: what they are, how big, and how the turkey beats them. */
export const OBSTACLES = {
  fence: { width: 46, height: 62, beat: 'jump', points: 5 },
  haybale: { width: 74, height: 56, beat: 'jump', points: 5 },
  branch: { width: 90, height: 40, hangY: 96, beat: 'slide', points: 5 },
  oven: { width: 96, height: 96, beat: 'jump', points: 10 },
  knife: { width: 30, height: 78, beat: 'dodge', points: 10 },
};

export const CORN = { size: 26, points: 10, gapBack: 1.5 };
export const FEATHER = { size: 30, points: 50, everyMetres: 220 };

/** Spawn pacing, in seconds between spawns; tightens as the run goes on. */
export const SPAWN = { interval: 1.05, intervalScale: 0.94, minInterval: 0.5, perStage: 0.9 };

/** How many world objects can exist at once; pools are allocated once, at boot. */
export const POOL_SIZE = 96;

export const PALETTE = {
  skyTop: '#2e1a4e',
  skyMid: '#c65d3b',
  skyLow: '#f2a65a',
  sun: '#ffd97a',
  cloud: '#f7d9b0',
  hillFar: '#7a4a6e',
  hillNear: '#5d3a52',
  ground: '#8a5a2e',
  groundTop: '#b5773a',
  grass: '#c98f3f',
  barnRed: '#a63a2e',
  barnRoof: '#6e2a22',
  kitchenWall: '#e8d5b0',
  kitchenTile: '#c65d3b',
  turkeyBody: '#8a5230',
  turkeyBelly: '#c98a4b',
  tail: ['#a0522d', '#d2691e', '#e8a33c', '#7a3b1e'],
  head: '#d8c9a3',
  beak: '#e8a33c',
  wattle: '#e5534b',
  leg: '#e8a33c',
  farmerHat: '#6e4a22',
  farmerShirt: '#4a6fa5',
  farmerOveralls: '#3a5a8a',
  farmerSkin: '#e8b88a',
  fence: '#7a4a26',
  hay: '#e8c33c',
  branch: '#4a6b2a',
  oven: '#3a3a42',
  ovenFire: '#ff7a2a',
  knifeBlade: '#d7dde6',
  knifeHandle: '#7a4a26',
  corn: '#f2c94c',
  feather: '#ffd97a',
  panel: '#241a2e',
  panelEdge: '#f2a65a',
  text: '#fff3e0',
  muted: '#d8b48a',
  danger: '#ff5a4b',
  good: '#7ae08a',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'gobble-escape.best';
