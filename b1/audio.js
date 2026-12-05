// audio.js — Web Audio synthesis only. Nothing starts before the first user
// gesture; everything routes through one master gain with a mute toggle.

export function createAudio() {
  let ctx = null, master = null, padFilter = null, noiseBuf = null;
  let muted = false, unlocked = false;

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return true;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.5;
      master.connect(ctx.destination);
      // one shared noise buffer for impacts/whooshes
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      startPad();
      return true;
    } catch {
      ctx = null;
      return false;
    }
  }

  function startPad() {
    // soft ambient drone: two detuned low oscillators through a slowly-wobbling low-pass
    const g = ctx.createGain();
    g.gain.value = 0.05;
    padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.value = 240;
    padFilter.Q.value = 0.7;
    const lfo = ctx.createOscillator();
    const lfoG = ctx.createGain();
    lfo.frequency.value = 0.06;
    lfoG.gain.value = 55;
    lfo.connect(lfoG).connect(padFilter.frequency);
    lfo.start();
    for (const [f, type, det] of [[55, 'sine', 0], [82.4, 'sine', 4], [110, 'triangle', -6]]) {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.value = f;
      o.detune.value = det;
      const og = ctx.createGain();
      og.gain.value = f === 110 ? 0.35 : 1;
      o.connect(og).connect(padFilter);
      o.start();
    }
    padFilter.connect(g).connect(master);
  }

  function env(node, t0, peak, attack, decay) {
    node.gain.setValueAtTime(0.0001, t0);
    node.gain.exponentialRampToValueAtTime(peak, t0 + attack);
    node.gain.exponentialRampToValueAtTime(0.0001, t0 + attack + decay);
  }

  function tone(freq, type, peak, attack, decay, when = 0, detune = 0) {
    if (!ctx || muted) return;
    const t0 = ctx.currentTime + when;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = freq;
    o.detune.value = detune;
    const g = ctx.createGain();
    env(g, t0, peak, attack, decay);
    o.connect(g).connect(master);
    o.start(t0);
    o.stop(t0 + attack + decay + 0.05);
  }

  function noise(peak, decay, filterFreq, when = 0) {
    if (!ctx || muted) return;
    const t0 = ctx.currentTime + when;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = filterFreq;
    const g = ctx.createGain();
    env(g, t0, peak, 0.005, decay);
    src.connect(f).connect(g).connect(master);
    src.start(t0);
    src.stop(t0 + decay + 0.1);
  }

  // pentatonic ladder so repeated collects never grate
  const PENTA = [0, 2, 4, 7, 9];

  const A = {
    unlock() { unlocked = true; ensure(); },
    get enabled() { return !!ctx && !muted; },

    setMuted(m) {
      muted = m;
      if (master) master.gain.setTargetAtTime(m ? 0 : 0.5, ctx.currentTime, 0.03);
      if (!m) ensure();
    },
    get muted() { return muted; },

    collect(combo) {
      if (!unlocked) return;
      ensure();
      const semi = PENTA[combo % 5] + 12 * Math.min(Math.floor(combo / 5), 2);
      const f = 329.6 * Math.pow(2, semi / 12);   // E4 ladder
      tone(f, 'sine', 0.22, 0.005, 0.3);
      tone(f * 2, 'triangle', 0.07, 0.005, 0.18, 0.01);
    },

    comboLost() {
      if (!unlocked) return;
      ensure();
      tone(196, 'sine', 0.1, 0.01, 0.25);
      tone(185, 'sine', 0.08, 0.01, 0.3, 0.06);
    },

    hit() {
      if (!unlocked) return;
      ensure();
      noise(0.4, 0.22, 500);
      tone(90, 'sine', 0.4, 0.005, 0.28);
      tone(55, 'sine', 0.35, 0.005, 0.35, 0.02);
    },

    ignite() {
      if (!unlocked) return;
      ensure();
      if (!ctx || muted) return;
      const t0 = ctx.currentTime;
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(180, t0);
      o.frequency.exponentialRampToValueAtTime(760, t0 + 0.22);
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.setValueAtTime(400, t0);
      f.frequency.exponentialRampToValueAtTime(3200, t0 + 0.22);
      const g = ctx.createGain();
      env(g, t0, 0.18, 0.02, 0.3);
      o.connect(f).connect(g).connect(master);
      o.start(t0);
      o.stop(t0 + 0.4);
      noise(0.12, 0.25, 2400);
    },

    levelUp() {
      if (!unlocked) return;
      ensure();
      tone(329.6, 'sine', 0.16, 0.005, 0.22, 0);
      tone(415.3, 'sine', 0.16, 0.005, 0.22, 0.09);
      tone(493.9, 'sine', 0.18, 0.005, 0.3, 0.18);
    },

    odStart() {
      if (!unlocked) return;
      ensure();
      tone(659.3, 'sine', 0.14, 0.01, 0.5, 0);
      tone(830.6, 'sine', 0.12, 0.01, 0.5, 0.05);
      tone(987.8, 'sine', 0.12, 0.01, 0.6, 0.1);
      if (padFilter) padFilter.frequency.setTargetAtTime(520, ctx.currentTime, 0.4);
    },

    odEnd() {
      if (!ctx || !padFilter) return;
      padFilter.frequency.setTargetAtTime(240, ctx.currentTime, 0.6);
    },

    gameOver() {
      if (!unlocked) return;
      ensure();
      noise(0.3, 0.5, 320);
      tone(220, 'sine', 0.2, 0.01, 0.5);
      tone(164.8, 'sine', 0.2, 0.01, 0.6, 0.12);
      tone(110, 'sine', 0.22, 0.01, 0.9, 0.24);
    },
  };

  return A;
}