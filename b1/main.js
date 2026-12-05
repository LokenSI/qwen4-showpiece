// main.js — boot, state machine, fixed-step loop, resize, debug surface.

import { createWorld } from './world.js';
import { createRenderer } from './render.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { createUI } from './ui.js';

const canvas = document.getElementById('c');
const renderer = createRenderer(canvas);
const audio = createAudio();
const ui = createUI();

const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');

const world = createWorld({
  onCollect(combo, pts) {
    audio.collect(combo);
  },
  onComboLost() {
    audio.comboLost();
  },
  onHit() {
    audio.hit();
  },
  onLevel(level) {
    ui.toast('LEVEL ' + level);
    audio.levelUp();
  },
  onOdStart() {
    audio.odStart();
  },
  onOdEnd() {
    audio.odEnd();
  },
  onGameOver(score, best) {
    audio.gameOver();
    setTimeout(() => {
      if (world.mode === 'over') ui.showOver(score, best, score >= best && score > 0);
    }, 700);
  },
});
world.reduced = mqReduce.matches;
mqReduce.addEventListener?.('change', (e) => { world.reduced = e.matches; });

// ---------- state machine ----------

const S = { mode: 'attract', paused: false, overLock: 0 };

function setMode(mode) {
  S.mode = mode;
  ui.setState(mode);
}

function startGame() {
  world.reset(true);
  world.hold = input.isDown();        // if the finger is already down, keep diving
  world.reduced = mqReduce.matches;
  world.burst(world.px, world.py, 34, 0.6, 'cyan', [0.4, 0.9]);
  world.ring(world.prn, 0.8, world.prn + 0.55, 'cyan', 3, 0.9);
  audio.ignite();
  ui.resetHUD();
  setMode('playing');
}

function toAttract() {
  world.reset(false);
  setMode('attract');
}

function press() {
  audio.unlock();                    // first gesture: audio may start now
  if (S.paused) { setPaused(false); return; }
  if (S.mode === 'attract') { startGame(); return; }
  if (S.mode === 'over') {
    if (S.overLock >= 0.8) startGame();   // small lockout so the death tap doesn't restart instantly
    return;
  }
  world.hold = true;
}

function release() {
  world.hold = false;
}

function setPaused(p) {
  if (S.mode !== 'playing' && !S.paused) return;
  S.paused = p;
  ui.setState(p ? 'paused' : 'playing');
  if (p) world.hold = false;
}

function togglePause() {
  if (S.mode === 'playing' || S.paused) setPaused(!S.paused);
}

function toggleMute() {
  audio.unlock();
  audio.setMuted(!audio.muted);
  ui.setMuted(audio.muted);
}

const input = createInput({ press, release, pause: togglePause, mute: toggleMute });
document.getElementById('mute').addEventListener('click', (e) => {
  e.stopPropagation();
  toggleMute();
  e.currentTarget.blur();
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden && S.mode === 'playing') setPaused(true);
});

// ---------- resize ----------

let resizeT = 0;
function doResize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.resize(window.innerWidth, window.innerHeight, dpr);
}
window.addEventListener('resize', () => {
  doResize();
  clearTimeout(resizeT);
  resizeT = setTimeout(doResize, 120);   // settle pass after drag-resize
});
doResize();

// ---------- loop ----------

const STEP = 1 / 120;
let acc = 0;
let last = performance.now();
let fpsEMA = 60, frameEMA = 8;

function frame(now) {
  let dt = (now - last) / 1000;
  last = now;
  if (dt > 0.1) dt = 0.1;              // background tab must not explode the sim

  frameEMA += (dt * 1000 - frameEMA) * 0.05;
  fpsEMA += (1 / Math.max(dt, 1e-4) - fpsEMA) * 0.05;

  if (!S.paused && !document.hidden) {
    if (world.hitstop > 0) {
      world.hitstop -= dt;             // freeze the sim, keep rendering: impact sells weight
    } else {
      acc += dt;
      let guard = 0;
      while (acc >= STEP && guard < 20) { world.update(STEP); acc -= STEP; guard++; }
      if (guard >= 20) acc = 0;
    }
    if (world.mode === 'over' && S.mode !== 'over') {
      setMode('over');
      S.overLock = 0;
    }
    if (S.mode === 'over') S.overLock += dt;
  }

  renderer.draw(world, dt);
  ui.sync(world, dt);

  window.__debug = {
    mode: S.mode, paused: S.paused, worldMode: world.mode,
    score: world.score, best: world.best, combo: world.combo, mult: world.mult,
    lives: world.lives, level: world.level, od: +world.od.toFixed(2),
    sparks: world.sparks.filter((s) => s.alive).length,
    shards: world.shards.length, parts: world.parts.length,
    fps: Math.round(fpsEMA), frameMs: +frameEMA.toFixed(2),
    hold: world.hold, ghost: world.ghost,
  };

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// expose for QA/debug
window.__pulsar = { world, S, startGame, toAttract };