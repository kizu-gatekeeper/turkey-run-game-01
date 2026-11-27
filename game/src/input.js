// Keyboard and mouse input for Gobble Escape!: one small state object the
// update loop reads, plus clickable buttons the renderer hit-tests.

export const KEYS = {
  jump: ['Space', 'ArrowUp', 'KeyW'],
  slide: ['ArrowDown', 'KeyS'],
  faster: ['ArrowRight', 'KeyD'],
  slower: ['ArrowLeft', 'KeyA'],
  pause: ['KeyP', 'Escape'],
  mute: ['KeyM'],
  restart: ['KeyR', 'Enter'],
};

/** Fresh input state; keys are held flags, pressed is edge-triggered per frame. */
export function createInput() {
  return {
    held: new Set(),
    pressed: new Set(),
    // Mouse position in canvas pixels, updated on every move.
    mouseX: -1,
    mouseY: -1,
    mouseClicked: false,
    mouseDown: false,
  };
}

/** True while any of `codes` is held down. */
export function isHeld(input, codes) {
  return codes.some((c) => input.held.has(c));
}

/** True only on the frame the key went down (cleared by endFrame). */
export function wasPressed(input, codes) {
  return codes.some((c) => input.pressed.has(c));
}

/** Wire the listeners onto the canvas element. */
export function attachInput(input, canvas) {
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    input.held.add(event.code);
    input.pressed.add(event.code);
    // The game owns Space and the arrows: never scroll the page mid-run.
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) {
      event.preventDefault();
    }
  });
  window.addEventListener('keyup', (event) => {
    input.held.delete(event.code);
  });
  window.addEventListener('blur', () => {
    input.held.clear();
  });
  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = ((event.clientX - rect.left) / rect.width) * canvas.width;
    input.mouseY = ((event.clientY - rect.top) / rect.height) * canvas.height;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = ((event.clientX - rect.left) / rect.width) * canvas.width;
    input.mouseY = ((event.clientY - rect.top) / rect.height) * canvas.height;
    input.mouseDown = true;
    input.mouseClicked = true;
    event.preventDefault();
  });
  window.addEventListener('pointerup', () => {
    input.mouseDown = false;
  });
}

/** Clear the per-frame edge triggers; call at the end of every update. */
export function endFrame(input) {
  input.pressed.clear();
  input.mouseClicked = false;
}

/** A rectangular button: hit-test plus hover state for the renderer. */
export function makeButton(x, y, w, h, label) {
  return { x, y, w, h, label, hover: false };
}

export function buttonHit(button, input) {
  button.hover =
    input.mouseX >= button.x &&
    input.mouseX <= button.x + button.w &&
    input.mouseY >= button.y &&
    input.mouseY <= button.y + button.h;
  return button.hover && input.mouseClicked;
}
