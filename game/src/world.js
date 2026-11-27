// The simulation: one turkey, one farmer, and everything the farm throws at
// them. Pure state and fixed-step updates — no drawing, no sound, no DOM —
// so screenshots and tests can run the same rules forward from a seed.

import { FIELD, STEP, TURKEY, LIVES, FARMER, SPEED, STAGES, OBSTACLES, CORN, FEATHER, SPAWN, POOL_SIZE, ESCAPE_DISTANCE, PX_PER_METRE } from './config.js';
import { makeRandom } from './random.js';

export const EVENT_STUMBLE = 1;
export const EVENT_PICKUP = 2;
export const EVENT_OVER = 4;
export const EVENT_ESCAPED = 8;
export const EVENT_DODGE = 16;
export const EVENT_FEATHER = 32;
export const EVENT_JUMP = 64;

/** Which stage the turkey is running through at this distance (in metres). */
export function stageAt(distanceMetres) {
  for (let i = STAGES.length - 1; i >= 0; i -= 1) {
    if (distanceMetres >= STAGES[i].from) return STAGES[i];
  }
  return STAGES[0];
}

function makeObstacle() {
  return { active: false, kind: 'fence', x: 0, y: 0, vy: 0, width: 0, height: 0, passed: false, delay: 0 };
}
function makePickup() {
  return { active: false, kind: 'corn', x: 0, y: 0, size: 0, bob: 0 };
}

export function createWorld(seed) {
  const state = {
    seed,
    time: 0,
    distancePx: 0,
    distance: 0,
    score: 0,
    lives: LIVES,
    gap: FARMER.gapStart,
    sinceStumble: 99,
    speed: SPEED.start,
    groundOffset: 0,
    turkey: {
      x: TURKEY.startX, y: FIELD.groundY - TURKEY.height, vy: 0,
      jumps: 0, sliding: 0, invulnerable: 0, runPhase: 0, stumbleFlash: 0,
    },
    obstacles: Array.from({ length: POOL_SIZE }, makeObstacle),
    pickups: Array.from({ length: POOL_SIZE }, makePickup),
    spawnTimer: 0.9,
    cornTimer: 1.6,
    featherAt: FEATHER.everyMetres,
    over: false,
    escaped: false,
    escapedAt: 0,
    stumbles: 0,
    dodges: 0,
    cornEaten: 0,
    feathers: 0,
  };
  let rng = makeRandom(seed);

  function reset(nextSeed) {
    const keep = state;
    const fresh = createWorld(nextSeed === undefined ? seed : nextSeed);
    Object.keys(fresh.state).forEach((key) => { keep[key] = fresh.state[key]; });
    rng = makeRandom(keep.seed);
  }

  function stageIndex() {
    return STAGES.indexOf(stageAt(state.distance));
  }

  function spawnObstacle() {
    const stage = stageIndex();
    const kinds = ['fence', 'haybale', 'branch'];
    if (stage >= 1) kinds.push('branch', 'fence');
    if (stage >= 2) kinds.push('oven', 'knife', 'knife');
    const kind = rng.pick(kinds);
    const def = OBSTACLES[kind];
    const slot = state.obstacles.find((o) => !o.active);
    if (!slot) return;
    slot.active = true;
    slot.kind = kind;
    slot.passed = false;
    slot.delay = 0;
    slot.width = def.width;
    slot.height = def.height;
    slot.x = FIELD.width + 40;
    if (kind === 'branch') {
      slot.y = FIELD.groundY - def.hangY - def.height;
    } else if (kind === 'knife') {
      // A carving knife drops from above onto a spot ahead of the turkey.
      slot.x = Math.min(FIELD.width - 60, Math.max(state.turkey.x + 140, state.turkey.x + rng.range(160, 420)));
      slot.y = -def.height - 10;
      slot.vy = 0;
      slot.delay = 0.35;
    } else {
      slot.y = FIELD.groundY - def.height;
    }
  }

  function spawnCornArc(overX) {
    // Three cobs in an arc, usually just past an obstacle, so a jump pays.
    for (let i = 0; i < 3; i += 1) {
      const slot = state.pickups.find((p) => !p.active);
      if (!slot) return;
      slot.active = true;
      slot.kind = 'corn';
      slot.size = CORN.size;
      slot.x = overX + i * 52;
      slot.y = FIELD.groundY - 96 - Math.sin((i / 2) * Math.PI) * 56;
      slot.bob = rng.range(0, Math.PI * 2);
    }
  }

  function spawnFeather() {
    const slot = state.pickups.find((p) => !p.active);
    if (!slot) return;
    slot.active = true;
    slot.kind = 'feather';
    slot.size = FEATHER.size;
    slot.x = FIELD.width + 60;
    slot.y = FIELD.groundY - 150;
    slot.bob = 0;
  }

  function turkeyBox() {
    const t = state.turkey;
    // Sliding tucks the turkey low; otherwise the box follows its real height.
    if (t.sliding > 0) {
      return { x: t.x, y: FIELD.groundY - TURKEY.slideHeight, width: TURKEY.width, height: TURKEY.slideHeight };
    }
    return { x: t.x, y: t.y, width: TURKEY.width, height: TURKEY.height };
  }

  function overlaps(a, b) {
    return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
  }

  function stumble() {
    const t = state.turkey;
    if (t.invulnerable > 0 || state.over) return 0;
    state.lives -= 1;
    state.stumbles += 1;
    state.gap = Math.max(0, state.gap - FARMER.gapPerStumble);
    state.sinceStumble = 0;
    t.invulnerable = TURKEY.invulnerableSeconds;
    t.stumbleFlash = 0.4;
    t.x = Math.max(TURKEY.minX, t.x - 70);
    if (state.lives <= 0 || state.gap <= 0) {
      state.over = true;
      return EVENT_STUMBLE | EVENT_OVER;
    }
    return EVENT_STUMBLE;
  }

  /**
   * One fixed step. `move` is -1, 0 or 1; `jump` and `slide` are fresh presses.
   * Returns a bitmask of EVENT_* for sounds and screens.
   */
  function step(dt, move, jump, slide) {
    if (state.over || state.escaped) return 0;
    let events = 0;
    const t = state.turkey;
    state.time += dt;
    state.sinceStumble += dt;

    // The farmer slowly closes in when the turkey dawdles, and falls back
    // when the turkey runs clean for a while.
    if (state.sinceStumble > FARMER.regenDelaySeconds && state.gap < FARMER.gapStart) {
      state.gap = Math.min(FARMER.gapStart, state.gap + FARMER.gapRegenPerSecond * dt);
    }

    // Horizontal run: the turkey can drift left and right inside the field.
    t.x += move * TURKEY.moveSpeed * dt;
    t.x = Math.min(TURKEY.maxX, Math.max(TURKEY.minX, t.x));
    t.runPhase += dt * (SPEED.start / 40);

    // Jump (and one double jump) / slide.
    const onGround = t.y >= FIELD.groundY - TURKEY.height;
    if (jump) {
      if (onGround) {
        t.vy = TURKEY.jumpVelocity;
        t.jumps = 1;
        t.sliding = 0;
        events |= EVENT_JUMP;
      } else if (t.jumps < 2) {
        t.vy = TURKEY.doubleJumpVelocity;
        t.jumps = 2;
        events |= EVENT_JUMP;
      }
    }
    if (slide && onGround && t.sliding <= 0) t.sliding = TURKEY.slideSeconds;
    if (t.sliding > 0) t.sliding -= dt;

    t.vy += TURKEY.gravity * dt;
    t.y += t.vy * dt;
    if (t.y >= FIELD.groundY - TURKEY.height) {
      t.y = FIELD.groundY - TURKEY.height;
      t.vy = 0;
      t.jumps = 0;
    }
    if (t.invulnerable > 0) t.invulnerable -= dt;
    if (t.stumbleFlash > 0) t.stumbleFlash -= dt;

    // The world scrolls; speed grows with the stage.
    const stage = stageIndex();
    const speed = Math.min(SPEED.max, SPEED.start + stage * SPEED.perStage);
    state.speed = speed;
    state.distancePx += speed * dt;
    state.groundOffset += speed * dt;
    const metres = state.distancePx / PX_PER_METRE;
    const wholeMetres = Math.floor(metres);
    if (wholeMetres > Math.floor(state.distance)) {
      state.score += wholeMetres - Math.floor(state.distance);
    }
    state.distance = metres;

    if (state.distance >= ESCAPE_DISTANCE) {
      state.escaped = true;
      state.escapedAt = state.time;
      state.score += state.lives * 100;
      return events | EVENT_ESCAPED;
    }

    // Spawning.
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      spawnObstacle();
      if (rng.next() < 0.55) spawnCornArc(FIELD.width + 140);
      const interval = Math.max(SPAWN.minInterval, SPAWN.interval * Math.pow(SPAWN.intervalScale, stage) * SPAWN.perStage ** stage);
      state.spawnTimer = interval * rng.range(0.8, 1.25);
    }
    state.cornTimer -= dt;
    if (state.cornTimer <= 0) {
      spawnCornArc(FIELD.width + 80);
      state.cornTimer = rng.range(2.2, 3.6);
    }
    if (state.distance >= state.featherAt) {
      spawnFeather();
      state.featherAt += FEATHER.everyMetres;
    }

    // Move and resolve obstacles.
    const box = turkeyBox();
    for (const o of state.obstacles) {
      if (!o.active) continue;
      if (o.kind === 'knife') {
        if (o.delay > 0) {
          o.delay -= dt;
        } else {
          o.vy += 1800 * dt;
          o.y += o.vy * dt;
          if (o.y > FIELD.groundY - o.height) {
            o.y = FIELD.groundY - o.height;
            o.vy = 0;
          }
        }
      } else {
        o.x -= speed * dt;
      }
      if (o.x + o.width < -80) {
        o.active = false;
        continue;
      }
      if (!o.passed && o.x + o.width < t.x) {
        o.passed = true;
        state.dodges += 1;
        state.score += OBSTACLES[o.kind].points;
        events |= EVENT_DODGE;
      }
      if (t.invulnerable <= 0 && overlaps(box, o)) {
        events |= stumble();
        o.active = false;
        if (state.over) return events;
      }
    }

    // Pickups drift left with the world; the turkey gathers them.
    for (const p of state.pickups) {
      if (!p.active) continue;
      p.x -= speed * dt;
      p.bob += dt * 3;
      if (p.x < -60) {
        p.active = false;
        continue;
      }
      const pbox = { x: p.x, y: p.y + Math.sin(p.bob) * 4, width: p.size, height: p.size };
      if (overlaps(box, pbox)) {
        p.active = false;
        if (p.kind === 'feather') {
          state.feathers += 1;
          state.score += FEATHER.points;
          events |= EVENT_FEATHER;
        } else {
          state.cornEaten += 1;
          state.score += CORN.points;
          state.gap = Math.min(FARMER.gapStart, state.gap + CORN.gapBack);
          events |= EVENT_PICKUP;
        }
      }
    }
    return events;
  }

  return { state, step, reset, stageAt: () => stageAt(state.distance), turkeyBox };
}

// Re-exported so other modules can ask the world its stage without importing config.
export { STAGES };
