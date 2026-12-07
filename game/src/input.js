// Keyboard and mouse input, translated into one plain input object per frame.
import { armAudio } from './audio.js';

export function createInput(canvas, hooks) {
  const keys = new Set();
  const input = {
    thrustX: 0, thrustY: 0,
    aimAngle: null,
    holding: false,
    mouseX: 480, mouseY: 300,
  };
  let holdSource = null;

  const toGame = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  window.addEventListener('keydown', (event) => {
    armAudio();
    const k = event.key.toLowerCase();
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) event.preventDefault();
    if (event.repeat) return;
    keys.add(k);
    if (k === 'enter') hooks.onStart();
    if (k === 'r') hooks.onRestart();
    if (k === 'p') hooks.onPause();
    if (k === 'e') hooks.onScan();
    if (k === 'f') hooks.onRefuel();
    if (k === '1') hooks.onRefit(0);
    if (k === '2') hooks.onRefit(1);
    if (k === '3') hooks.onRefit(2);
    if (k === ' ') { holdSource = 'key'; input.holding = true; hooks.onHoldStart(); }
  });

  window.addEventListener('keyup', (event) => {
    const k = event.key.toLowerCase();
    keys.delete(k);
    if (k === ' ' && holdSource === 'key') { holdSource = null; input.holding = false; hooks.onHoldEnd(); }
  });

  canvas.addEventListener('mousemove', (event) => {
    const p = toGame(event);
    input.mouseX = p.x; input.mouseY = p.y;
  });

  canvas.addEventListener('mousedown', (event) => {
    armAudio();
    const p = toGame(event);
    input.mouseX = p.x; input.mouseY = p.y;
    holdSource = 'mouse';
    input.holding = true;
    hooks.onHoldStart();
  });

  window.addEventListener('mouseup', () => {
    if (holdSource === 'mouse') { holdSource = null; input.holding = false; hooks.onHoldEnd(); }
  });

  input.poll = (state) => {
    let tx = 0; let ty = 0;
    if (keys.has('a') || keys.has('arrowleft')) tx -= 1;
    if (keys.has('d') || keys.has('arrowright')) tx += 1;
    if (keys.has('w') || keys.has('arrowup')) ty -= 1;
    if (keys.has('s') || keys.has('arrowdown')) ty += 1;
    input.thrustX = tx;
    input.thrustY = ty;
    input.aimAngle = Math.atan2(input.mouseY - state.tug.y, input.mouseX - state.tug.x);
    return input;
  };

  return input;
}
