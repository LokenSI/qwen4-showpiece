// input.js — pointer + keyboard, one code path. The first press must feel
// instant: handlers fire on the same event, no polling. Holds are tracked per
// source, so a stray keyup can't cancel a held mouse button (or vice versa).

export function createInput(handlers) {
  // handlers: { press(), release(), pause(), mute() }
  const down = new Set();

  function isUI(el) {
    return el && el.closest && el.closest('button');
  }

  function addSource(s) {
    down.add(s);
    if (down.size === 1) handlers.press();
  }
  function delSource(s) {
    if (down.delete(s) && down.size === 0) handlers.release();
  }
  function clearSources() {
    if (down.size) { down.clear(); handlers.release(); }
  }

  window.addEventListener('pointerdown', (e) => {
    if (isUI(e.target)) return;              // let the mute button be a button
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    addSource('p' + e.pointerId);
  }, { passive: true });

  window.addEventListener('pointerup', (e) => delSource('p' + e.pointerId), { passive: true });
  window.addEventListener('pointercancel', (e) => delSource('p' + e.pointerId), { passive: true });
  window.addEventListener('blur', clearSources);

  // no browser context menu mid-game (the mute button keeps its own)
  window.addEventListener('contextmenu', (e) => {
    if (!isUI(e.target)) e.preventDefault();
  });

  const HOLD_KEYS = new Set(['Space', 'Enter', 'KeyW', 'ArrowUp']);
  window.addEventListener('keydown', (e) => {
    if (HOLD_KEYS.has(e.code)) {
      e.preventDefault();                    // no page scroll, no button re-trigger
      addSource('key');
    } else if (e.code === 'Escape' || e.code === 'KeyP') {
      handlers.pause();
    } else if (e.code === 'KeyM') {
      handlers.mute();
    }
  });

  window.addEventListener('keyup', (e) => {
    if (HOLD_KEYS.has(e.code)) delSource('key');
  });

  return { isDown: () => down.size > 0 };
}