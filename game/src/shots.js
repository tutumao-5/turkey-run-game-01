// The screenshot scenes behind ?shot=title|play|kitchen|escaped. Each one plays
// the real rules forward from a fresh world for a fixed time, steered by a
// simple autopilot (jump what must be jumped, slide under branches, jump over
// falling knives, chase the nearest corn), so every frame is what a short
// game really looks like — and the same seed always gives the same frame.
// Every staging loop is bounded in steps and restarts, so a pilot that keeps
// getting caught can never hang the page.

import { FIELD, STEP, TURKEY } from './config.js';
import { EVENT_OVER, EVENT_ESCAPED } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';
export const SCREEN_ESCAPED = 'escaped';

const SAMPLE = STEP;
const HORIZON = 0.9;

/** Is the turkey about to hit this obstacle if it keeps running? */
function threatAt(world, obstacle, seconds) {
  const t = world.state.turkey;
  const speed = world.state.speed;
  const x = obstacle.x - speed * seconds;
  return x < t.x + TURKEY.width + 30 && x + obstacle.width > t.x - 10;
}

/** The autopilot's input for this step: move, jump, slide. */
export function autopilot(world) {
  const state = world.state;
  const t = state.turkey;
  const onGround = t.y >= FIELD.groundY - TURKEY.height;
  let move = 0;
  let jump = false;
  let slide = false;

  // Nearest corn ahead: drift toward it only when nothing threatens.
  // (Chasing corn behind, or into an obstacle, is how turkeys get caught.)
  let corn = null;
  let nearestThreat = Infinity;
  for (const o of state.obstacles) {
    if (!o.active || o.kind === 'knife') continue;
    const ahead = o.x - (t.x + TURKEY.width);
    if (ahead > -20 && ahead < nearestThreat) nearestThreat = ahead;
  }
  if (nearestThreat > 350) {
    for (const p of state.pickups) {
      if (p.active && p.x > t.x + 20 && p.x < t.x + 420 && (corn === null || p.x < corn.x)) corn = p;
    }
  }

  // Falling knives: they drop onto a fixed spot ahead, then stick in the
  // ground like any other obstacle. While one is still falling, back off
  // (move left) so it lands ahead of the turkey; once it has landed, the
  // normal loop below clears it with a jump, like a fence.
  for (const o of state.obstacles) {
    if (!o.active || o.kind !== 'knife') continue;
    const landed = o.y >= FIELD.groundY - o.height - 1;
    const ahead = o.x - (t.x + TURKEY.width);
    if (!landed && ahead > -60 && ahead < 280) move = -1;
  }

  // A branch overhead is harmless while the turkey stays grounded — but
  // jumping into it is fatal. So while any branch is inside the jump arc
  // (the ground the turkey would cover in the next 0.7 s of airtime), the
  // turkey slides instead of jumping, whatever else is coming.
  let branchInArc = false;
  for (const o of state.obstacles) {
    if (!o.active || o.kind !== 'branch') continue;
    const closing = (o.x - (t.x + TURKEY.width)) / state.speed;
    // Only a branch arriving in the next 0.2 s is a reason not to jump:
    // one further out arrives while the turkey is near its jump apex,
    // above the branch entirely.
    if (closing > -0.1 && closing < 0.2) branchInArc = true;
  }

  for (const o of state.obstacles) {
    if (!o.active) continue;
    // A stuck knife is a ground obstacle; a falling one is handled above.
    if (o.kind === 'knife' && o.y < FIELD.groundY - o.height - 1) continue;
    const closing = (o.x - (t.x + TURKEY.width)) / state.speed;
    if (closing < 0 || closing > HORIZON) continue;
    if (!threatAt(world, o, closing)) continue;
    if (branchInArc) {
      if (o.kind === 'branch' && onGround) slide = true;
      continue;
    }
    if (o.kind === 'branch') {
      // A branch hangs at 136 px up: a jump's apex (149 px) only just
      // clears it, so slide under it instead — the turkey can still jump
      // out of a slide for the next obstacle behind it.
      if (onGround && closing < 0.45) slide = true;
    } else if (onGround && closing < 0.5) {
      jump = true;
    } else if (!onGround && t.jumps < 2 && closing < 0.28) {
      jump = true; // double jump to clear a tall oven or a tight pair
    }
  }

  if (move === 0 && onGround && !jump && !slide) {
    const centre = t.x + TURKEY.width / 2;
    if (corn) {
      if (corn.x + 13 > centre + 26) move = 1;
      else if (corn.x + 13 < centre - 26) move = -1;
    } else if (t.x < 240) {
      // Drift back toward the middle of the field: the further left the
      // turkey stands, the less time it has to react to what comes next.
      move = 1;
    }
  }
  return { move, jump, slide };
}

function runFor(world, seconds, pilot) {
  for (let i = 0; i < seconds / STEP; i += 1) {
    const input = pilot ? autopilot(world) : { move: 0, jump: false, slide: false };
    const events = world.step(STEP, input.move, input.jump, input.slide);
    if (events & (EVENT_OVER | EVENT_ESCAPED)) break;
  }
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * Any other name stages the title scene.
 */
export function stageShot(name, world) {
  world.reset();
  if (name === 'play') {
    runFor(world, 24, true);
    if (world.state.over) {
      // The pilot got caught: replay once from a luckier seed so the shot
      // shows a run in play, not a caught turkey.
      world.reset(world.state.seed + 3);
      runFor(world, 24, true);
    }
    return { screen: SCREEN_PLAY, best: world.state.score };
  }
  if (name === 'kitchen') {
    // Start the turkey at the kitchen door with full lives, then run it
    // forward into the kitchen with the autopilot: a real run of the real
    // rules, staged where the kitchen is (like the escaped scene below).
    // Bounded: at most 3 restarts and 12,000 steps in total.
    world.state.distancePx = 1000 * 50;
    world.state.distance = 1000;
    world.state.spawnTimer = 2.5;
    let attempts = 0;
    let steps = 0;
    while (world.state.distance < 1060 && steps < 12000 && attempts < 3) {
      const input = autopilot(world);
      const events = world.step(STEP, input.move, input.jump, input.slide);
      steps += 1;
      if (events & EVENT_OVER) {
        world.reset(world.state.seed + 7 + attempts);
        attempts += 1;
        world.state.distancePx = 1000 * 50;
        world.state.distance = 1000;
        world.state.spawnTimer = 2.5;
      }
    }
    runFor(world, 4, true);
    return { screen: SCREEN_PLAY, best: world.state.score };
  }
  if (name === 'escaped') {
    // Start the turkey 40 m from the gate with a full gap and full lives.
    // Bounded: at most 3 restarts and 12,000 steps in total.
    world.state.distancePx = 1460 * 50;
    world.state.distance = 1460;
    world.state.gap = 100;
    world.state.lives = 3;
    world.state.spawnTimer = 3;
    let attempts = 0;
    let steps = 0;
    while (!world.state.escaped && steps < 12000 && attempts < 3) {
      const input = autopilot(world);
      const events = world.step(STEP, input.move, input.jump, input.slide);
      steps += 1;
      if (events & EVENT_OVER) {
        world.reset(world.state.seed + 11 + attempts);
        attempts += 1;
        world.state.distancePx = 1460 * 50;
        world.state.distance = 1460;
        world.state.gap = 100;
        world.state.lives = 3;
      }
    }
    return { screen: SCREEN_ESCAPED, best: world.state.score };
  }
  // Title: let the world idle behind the panel for a few seconds.
  runFor(world, 5, false);
  return { screen: SCREEN_TITLE, best: 0 };
}
