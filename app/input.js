// input.js — pointer + keyboard, one code path. The first press must feel
// instant: handlers fire on the same event, no polling.

export function createInput(handlers) {
  // handlers: { press(), release(), pause(), mute() }
  let pointerDown = false;

  function isUI(el) {
    return el && el.closest && el.closest('button');
  }

  window.addEventListener('pointerdown', (e) => {
    if (isUI(e.target)) return;              // let the mute button be a button
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    pointerDown = true;
    handlers.press();
  }, { passive: true });

  const up = () => {
    if (!pointerDown) return;
    pointerDown = false;
    handlers.release();
  };
  window.addEventListener('pointerup', up, { passive: true });
  window.addEventListener('pointercancel', up, { passive: true });
  window.addEventListener('blur', up);

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyW' || e.code === 'ArrowUp') {
      e.preventDefault();                    // no page scroll, no button re-trigger
      if (!e.repeat) handlers.press();
    } else if (e.code === 'Escape' || e.code === 'KeyP') {
      handlers.pause();
    } else if (e.code === 'KeyM') {
      handlers.mute();
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyW' || e.code === 'ArrowUp') {
      handlers.release();
    }
  });

  return { isDown: () => pointerDown };
}