// Gobble Escape — the game loop, the screens, and the wiring between the
// world, the renderer, the input and the sound. Played with keyboard and
// mouse; ?shot=title|play|kitchen|escaped stages one screenshot scene,
// ?seed=N fixes the run's random seed.

import { FIELD, STEP, BEST_KEY, ESCAPE_DISTANCE } from './config.js';
import { createWorld, EVENT_STUMBLE, EVENT_PICKUP, EVENT_OVER, EVENT_ESCAPED, EVENT_DODGE, EVENT_FEATHER, EVENT_JUMP } from './world.js';
import { renderWorld, renderTitle, renderPaused, renderCaught, renderEscaped } from './render.js';
import { stageShot, autopilot, SCREEN_TITLE, SCREEN_PLAY, SCREEN_PAUSED, SCREEN_OVER, SCREEN_ESCAPED } from './shots.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '20261127');
const shotName = params.get('shot');
const shotMode = shotName !== null;

const audio = createAudio();
const input = createInput(canvas);
const world = createWorld(seed);
const state = world.state;

let screen = SCREEN_TITLE;
let best = 0;
try {
  best = Number(window.localStorage.getItem(BEST_KEY) || '0') || 0;
} catch {
  best = 0;
}
state.best = best;

function saveBest() {
  if (state.score > best) {
    best = state.score;
    state.best = best;
    try {
      window.localStorage.setItem(BEST_KEY, String(best));
    } catch {
      // Private mode: the best score just does not persist.
    }
  }
}

function setStatus(text) {
  if (statusEl) statusEl.textContent = text;
}

function startRun() {
  world.reset(seed);
  state.best = best;
  screen = SCREEN_PLAY;
  input.clear();
  audio.unlock();
  audio.startMusic();
  setStatus('Running! Jump the fences, slide under branches, dodge the knives.');
}

function handleEvents(events) {
  if (events & EVENT_JUMP) audio.jump();
  if (events & EVENT_DODGE) audio.dodge();
  if (events & EVENT_PICKUP) audio.pickup();
  if (events & EVENT_FEATHER) audio.feather();
  if (events & EVENT_STUMBLE) {
    audio.stumble();
    audio.shout();
    if (state.lives === 1) audio.gobble();
    setStatus('Stumble! The farmer is ' + Math.round(state.gap) + '% behind you.');
  }
  if (events & EVENT_OVER) {
    audio.stopMusic();
    audio.caught();
    saveBest();
    screen = SCREEN_OVER;
    setStatus('Caught at ' + Math.floor(state.distance) + ' metres. Press R to try again.');
  }
  if (events & EVENT_ESCAPED) {
    audio.stopMusic();
    audio.escaped();
    saveBest();
    screen = SCREEN_ESCAPED;
    setStatus('Escaped! Score ' + state.score + '. Press R to run again.');
  }
}

function draw() {
  ctx.setTransform(canvas.width / FIELD.width, 0, 0, canvas.height / FIELD.height, 0, 0);
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  if (screen === SCREEN_TITLE) renderTitle(ctx, state, best);
  else if (screen === SCREEN_PAUSED) {
    renderWorld(ctx, world, audio.muted);
    renderPaused(ctx, state);
  } else if (screen === SCREEN_OVER) {
    renderWorld(ctx, world, audio.muted);
    renderCaught(ctx, state);
  } else if (screen === SCREEN_ESCAPED) {
    renderWorld(ctx, world, audio.muted);
    renderEscaped(ctx, state);
  } else {
    renderWorld(ctx, world, audio.muted);
  }
}

function resize() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.width = Math.round(FIELD.width * scale);
  canvas.height = Math.round(FIELD.height * scale);
  canvas.style.width = canvas.width + 'px';
  canvas.style.height = canvas.height + 'px';
  draw();
}
window.addEventListener('resize', resize);

let last = 0;
let accumulator = 0;

function frame(now) {
  if (input.take('KeyM')) {
    audio.setMuted(!audio.muted);
    if (!audio.muted && screen === SCREEN_PLAY) audio.startMusic();
  }
  if (input.take('KeyR') && screen !== SCREEN_TITLE) startRun();
  if (screen !== SCREEN_PLAY && screen !== SCREEN_TITLE) {
    // Paused / over / escaped: still redraw so the panel stays crisp.
    if (input.takeJump() || input.take('Enter')) {
      if (screen === SCREEN_PAUSED) {
        screen = SCREEN_PLAY;
        audio.unlock();
        audio.startMusic();
      } else {
        startRun();
      }
    }
    draw();
    requestAnimationFrame(frame);
    return;
  }
  if (!last) last = now;
  let elapsed = Math.min(0.1, (now - last) / 1000);
  last = now;
  accumulator += elapsed;
  while (accumulator >= STEP) {
    accumulator -= STEP;
    if (screen === SCREEN_TITLE) {
      // Idle the world behind the title panel.
      world.step(STEP, 0, false, false);
      if (state.over || state.escaped) world.reset(seed);
      if (input.takeJump() || input.take('Enter')) startRun();
    } else {
      const move = (input.moveRight ? 1 : 0) - (input.moveLeft ? 1 : 0);
      const jump = input.takeJump();
      const slide = input.takeSlide() || input.slideHeld;
      handleEvents(world.step(STEP, move, jump, slide));
      if (input.take('KeyP') || input.take('Escape')) {
        screen = SCREEN_PAUSED;
        audio.stopMusic();
        setStatus('Paused. Press P to keep running.');
      }
    }
  }
  if (input.take('KeyM')) {
    audio.setMuted(!audio.muted);
    if (!audio.muted && screen === SCREEN_PLAY) audio.startMusic();
  }
  draw();
  requestAnimationFrame(frame);
}

// A small hook for the maker's own play-tests (headless Chrome): it reads the
// live state and drives the same code paths a player uses. Not a cheat —
// it cannot change the score except through the real rules.
window.__turkey = {
  get screen() {
    return screen;
  },
  get state() {
    return state;
  },
  start() {
    startRun();
  },
  jump() {
    return world.step(STEP, 0, true, false);
  },
  /** The screenshot autopilot's input for the current step, for play-tests. */
  auto() {
    return autopilot(world);
  },
  forceHit() {
    // Drive one real stumble through the collision path: drop an oven on the turkey.
    const slot = state.obstacles.find((o) => !o.active);
    if (!slot) return 0;
    slot.active = true;
    slot.kind = 'oven';
    slot.width = 96;
    slot.height = 96;
    slot.x = state.turkey.x + 10;
    slot.y = FIELD.groundY - 96;
    slot.passed = true;
    state.turkey.invulnerable = 0;
    return world.step(STEP, 0, false, false);
  },
};

if (shotMode) {
  // Screenshot mode: stage one scene, draw one frame, stop. No loop, no sound.
  const staged = stageShot(shotName, world);
  screen = staged.screen;
  if (world.state.over) screen = SCREEN_OVER;
  else if (world.state.escaped) screen = SCREEN_ESCAPED;
  state.best = staged.best;
  resize();
  draw();
  document.title = 'Gobble Escape — ' + shotName;
} else {
  resize();
  setStatus('Gobble Escape. Press Space or click to start running.');
  requestAnimationFrame(frame);
}
