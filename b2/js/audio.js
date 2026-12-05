// PERIHELION — audio. Everything synthesized with Web Audio, no assets.
// The context is created on the first user gesture (init); before that every
// sfx is a silent no-op. Mute toggles the master gain.

let ctx = null;
let master = null;
let padGain = null;
let muted = false;

export function init() {
  if (ctx) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  try {
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.9;
    master.connect(ctx.destination);
    startPad();
  } catch (e) {
    ctx = null;
  }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
}

export function setMuted(m) {
  muted = m;
  if (master) master.gain.value = m ? 0 : 0.9;
}

export function isMuted() { return muted; }

// ---------- voices ----------

function env(node, t0, a, peak, d) {
  // attack/decay envelope on a gain node
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t0 + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + a + d);
  node.connect(g);
  g.connect(master);
  return g;
}

function osc(type, freq, t0, dur, peak, dest) {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  const g = env(o, t0, 0.008, peak, dur);
  if (dest) g.connect(dest);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
  return o;
}

function noise(t0, dur, peak, filterType, f0, f1) {
  const n = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = filterType;
  f.frequency.setValueAtTime(f0, t0);
  f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t0 + dur);
  src.connect(f);
  const g = env(f, t0, 0.005, peak, dur);
  src.start(t0);
  src.stop(t0 + dur + 0.05);
  return g;
}

// slow ambient pad: a low open fifth, barely there, two detuned layers
function startPad() {
  padGain = ctx.createGain();
  padGain.gain.value = 0.0;
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 420;
  padGain.connect(lp);
  lp.connect(master);
  const freqs = [55, 82.5, 110, 164.8];
  for (let i = 0; i < freqs.length; i++) {
    const o = ctx.createOscillator();
    o.type = i < 2 ? 'sine' : 'triangle';
    o.frequency.value = freqs[i] * (1 + (i % 2 ? 0.0015 : -0.0015));
    const g = ctx.createGain();
    g.gain.value = i < 2 ? 0.5 : 0.22;
    o.connect(g);
    g.connect(padGain);
    o.start();
    // slow breathing per voice
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.05 + i * 0.017;
    const lg = ctx.createGain();
    lg.gain.value = 0.12;
    lfo.connect(lg);
    lg.connect(g.gain);
    lfo.start();
  }
  padGain.gain.linearRampToValueAtTime(0.16, ctx.currentTime + 4);
}

// pentatonic ladder for chain blips: climbs as the chain grows
const STEPS = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22];

// ---------- sfx ----------

export function launch(power) {
  if (!ctx) return;
  const t0 = ctx.currentTime;
  const p = 0.25 + power * 0.75;
  const o = ctx.createOscillator();
  o.type = 'sine';
  o.frequency.setValueAtTime(150, t0);
  o.frequency.exponentialRampToValueAtTime(420 + power * 260, t0 + 0.22);
  env(o, t0, 0.01, 0.16 * p, 0.26);
  o.start(t0);
  o.stop(t0 + 0.35);
  noise(t0, 0.18, 0.05 * p, 'highpass', 900, 2400);
}

export function pass(mult) {
  if (!ctx) return;
  const t0 = ctx.currentTime;
  const semi = STEPS[Math.min(mult - 1, STEPS.length - 1)];
  const f = 392 * Math.pow(2, semi / 12);
  osc('triangle', f, t0, 0.22, 0.14);
  osc('sine', f * 2, t0 + 0.01, 0.14, 0.05);
}

export function closeSfx() {
  if (!ctx) return;
  const t0 = ctx.currentTime;
  osc('sine', 1174, t0, 0.12, 0.07);
  osc('sine', 1760, t0 + 0.05, 0.16, 0.055);
}

export function crash() {
  if (!ctx) return;
  const t0 = ctx.currentTime;
  noise(t0, 0.5, 0.3, 'lowpass', 900, 90);
  const o = ctx.createOscillator();
  o.type = 'sine';
  o.frequency.setValueAtTime(190, t0);
  o.frequency.exponentialRampToValueAtTime(38, t0 + 0.45);
  env(o, t0, 0.005, 0.3, 0.5);
  o.start(t0);
  o.stop(t0 + 0.6);
}

export function lost() {
  if (!ctx) return;
  const t0 = ctx.currentTime;
  const o = ctx.createOscillator();
  o.type = 'sine';
  o.frequency.setValueAtTime(620, t0);
  o.frequency.exponentialRampToValueAtTime(160, t0 + 0.55);
  env(o, t0, 0.02, 0.09, 0.6);
  o.start(t0);
  o.stop(t0 + 0.7);
}

export function escalate() {
  if (!ctx) return;
  const t0 = ctx.currentTime;
  for (let i = 0; i < 3; i++) {
    osc('triangle', 523 * Math.pow(2, (STEPS[4 + i]) / 12), t0 + i * 0.09, 0.2, 0.09);
  }
  noise(t0, 0.4, 0.04, 'highpass', 1400, 3200);
}

export function gameover() {
  if (!ctx) return;
  const t0 = ctx.currentTime;
  osc('triangle', 330, t0, 0.5, 0.1);
  osc('triangle', 262, t0 + 0.22, 0.7, 0.1);
  osc('sine', 165, t0 + 0.4, 1.1, 0.09);
}

export function uiStart() {
  if (!ctx) return;
  const t0 = ctx.currentTime;
  osc('triangle', 880, t0, 0.09, 0.06);
  osc('sine', 1320, t0 + 0.04, 0.12, 0.04);
}