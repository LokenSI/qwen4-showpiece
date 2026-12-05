// Web Audio — synthesized SFX. Silent until the first user gesture calls init().
// (Full implementation lands in M3; this stub keeps main.js wiring stable.)

let ctx = null;
let master = null;
let muted = false;

export function init() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
  } catch (e) {
    ctx = null;
  }
}

export function setMuted(m) {
  muted = m;
  if (master) master.gain.value = m ? 0 : 0.5;
}

export function isMuted() { return muted; }

export function launch() {}
export function pass() {}
export function closeSfx() {}
export function crash() {}
export function lost() {}
export function gameover() {}
export function escalate() {}
export function uiStart() {}