// Keyboard, mouse and touch input, read once per fixed step.
// Held keys stay true while down; pressed keys fire once until consumed.

const JUMP_KEYS = new Set(['Space', 'ArrowUp', 'KeyW']);
const SLIDE_KEYS = new Set(['ArrowDown', 'KeyS']);
const LEFT_KEYS = new Set(['ArrowLeft', 'KeyA']);
const RIGHT_KEYS = new Set(['ArrowRight', 'KeyD']);

export function createInput(canvas) {
  const held = new Set();
  const pressed = new Set();
  let pointerJump = false;

  function onKeyDown(event) {
    if (event.repeat) return;
    held.add(event.code);
    pressed.add(event.code);
    if (JUMP_KEYS.has(event.code) || event.code === 'Enter') event.preventDefault();
  }
  function onKeyUp(event) {
    held.delete(event.code);
  }
  function onPointerDown(event) {
    event.preventDefault();
    pointerJump = true;
    canvas.focus();
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);

  return {
    /** True while any jump key (or a click/tap) is held. */
    get jumpHeld() {
      return [...JUMP_KEYS].some((code) => held.has(code));
    },
    get moveLeft() {
      return [...LEFT_KEYS].some((code) => held.has(code));
    },
    get moveRight() {
      return [...RIGHT_KEYS].some((code) => held.has(code));
    },
    get slideHeld() {
      return [...SLIDE_KEYS].some((code) => held.has(code));
    },
    /** Consume one fresh jump press (keyboard or pointer). */
    takeJump() {
      if (pointerJump) {
        pointerJump = false;
        return true;
      }
      for (const code of JUMP_KEYS) {
        if (pressed.has(code)) {
          pressed.delete(code);
          return true;
        }
      }
      return false;
    },
    /** Consume one fresh press of a key code. */
    take(code) {
      if (pressed.has(code)) {
        pressed.delete(code);
        return true;
      }
      return false;
    },
    /** Consume one fresh slide press. */
    takeSlide() {
      for (const code of SLIDE_KEYS) {
        if (pressed.has(code)) {
          pressed.delete(code);
          return true;
        }
      }
      return false;
    },
    /** Drop all pending presses (used when the screen changes). */
    clear() {
      pressed.clear();
      pointerJump = false;
    },
  };
}
