// Pointer + keyboard input. One code path for mouse/touch/pen via Pointer Events.

export function bindInput(canvas, handlers) {
  // handlers: onGesture(), onDown(wx, wy), onMove(wx, wy), onUp(wx, wy),
  //           onKey(key, repeat), toWorld(cx, cy)

  let down = false;
  let downId = -1;
  let downSX = 0, downSY = 0;

  canvas.addEventListener('pointerdown', (e) => {
    if (down) return;
    down = true;
    downId = e.pointerId;
    downSX = e.clientX; downSY = e.clientY;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* stale or synthetic pointer id */ }
    handlers.onGesture();
    const [wx, wy] = handlers.toWorld(e.clientX, e.clientY);
    handlers.onDown(wx, wy);
    e.preventDefault();
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!down || e.pointerId !== downId) return;
    const [wx, wy] = handlers.toWorld(e.clientX, e.clientY);
    handlers.onMove(wx, wy);
  });

  const up = (e) => {
    if (!down || e.pointerId !== downId) return;
    down = false;
    downId = -1;
    const moved = Math.hypot(e.clientX - downSX, e.clientY - downSY);
    const [wx, wy] = handlers.toWorld(e.clientX, e.clientY);
    handlers.onUp(wx, wy, moved);
  };
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);

  window.addEventListener('keydown', (e) => {
    if (e.repeat && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); return; }
    const k = e.key;
    if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(k)) e.preventDefault();
    handlers.onKey(k, e.repeat);
  });

  return { isDown: () => down };
}