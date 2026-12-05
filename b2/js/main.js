// PERIHELION — main: boot, loop, state machine, HUD, debug.

import { STEP, LAUNCHER, createRun, launchProbe, stepRun, restorePlanetAngles } from './world.js';
import { createRenderer } from './render.js';
import { createFx } from './fx.js';
import { bindInput } from './input.js';
import { planShot } from './ai.js';
import * as audio from './audio.js';

// ---------- DOM ----------
const canvas = document.getElementById('scene');
const titleEl = document.getElementById('title');
const hudEl = document.getElementById('hud');
const gameoverEl = document.getElementById('gameover');
const pausedEl = document.getElementById('paused');
const scoreEl = document.getElementById('score');
const multEl = document.getElementById('mult');
const bestEl = document.getElementById('best');
const finalScoreEl = document.getElementById('finalscore');
const finalBestEl = document.getElementById('finalbest');
const hintEl = document.getElementById('hint');
const probesEl = document.getElementById('probes');
const muteBtn = document.getElementById('mute');

// ---------- settings ----------
const reducedMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
let reduced = reducedMQ.matches;

// ---------- core objects ----------
const renderer = createRenderer(canvas);
const fx = createFx(reduced);
let run = createRun({ demo: true });

// ---------- state ----------
let state = 'attract';          // attract | playing | gameover
let paused = false;
let aiT = 0.6;
let demoAim = null;   // held aim the attract AI shows before firing (QA10)
// ui generation: deferred hints (crash/lost lessons) must not survive a state
// change — a 'lost' timer set during attract used to fire after startGame and
// overwrite the opening "drag to aim" hint (found in QA10 self-test shots)
let uiGen = 0;
let gameoverT = 0;
let best = 0;
try { best = parseInt(localStorage.getItem('perihelion.best'), 10) || 0; } catch (e) { /* private mode */ }

// pointer parallax for background depth (background layers only; world stays put)
const par = { x: 0, y: 0, tx: 0, ty: 0 };
window.addEventListener('pointermove', (e) => {
  par.tx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
  par.ty = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
});

const aim = { active: false, angle: -1.0, power: 0.7 };
const kbAim = { active: false, angle: -1.0, power: 0.75 };
let kbTouched = false;
let kbHinted = false;

// ---------- helpers ----------
function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.resize(w, h, dpr);
}

function toWorld(cx, cy) {
  const rect = canvas.getBoundingClientRect();
  const v = renderer.view;
  return [(cx - rect.left - v.ox) / v.s, (cy - rect.top - v.oy) / v.s];
}

let hintTimer = 0;
function showHint(text, ms) {
  hintEl.textContent = text;
  hintEl.classList.add('show');
  clearTimeout(hintTimer);
  hintTimer = setTimeout(() => hintEl.classList.remove('show'), ms);
}

function syncUI() {
  titleEl.hidden = state !== 'attract';
  hudEl.hidden = state !== 'playing';
  gameoverEl.hidden = state !== 'gameover';
  pausedEl.hidden = true;
}

function startGame() {
  state = 'playing';
  uiGen++;
  run = createRun({ demo: false });
  fx.clear();
  paused = false;
  aim.active = false;
  demoAim = null;
  kbTouched = false;
  kbAim.angle = -1.0; kbAim.power = 0.75;
  syncUI();
  showHint('drag to aim · release to fly', 5200);
  audio.uiStart();
  lastHud.score = lastHud.mult = lastHud.lives = -1;
}

function toAttract() {
  state = 'attract';
  uiGen++;
  run = createRun({ demo: true });
  fx.clear();
  aiT = 0.7;
  demoAim = null;
  syncUI();
}

function enterGameover() {
  state = 'gameover';
  gameoverT = 15;
  if (run.score > best) {
    best = run.score;
    try { localStorage.setItem('perihelion.best', String(best)); } catch (e) { /* ignore */ }
  }
  // QA07 minor 1: the in-play HUD's BEST follows the live best the moment the
  // run ends — it used to stay stale until a page reload.
  bestEl.textContent = String(best);
  finalScoreEl.textContent = String(run.score);
  finalBestEl.textContent = 'BEST ' + best;
  syncUI();
  audio.gameover();
}

function togglePause(force) {
  if (state !== 'playing') return;
  paused = force !== undefined ? force : !paused;
  pausedEl.hidden = !paused;
  // the world holds its breath: dim the HUD with the eclipse scrim (QA04)
  hudEl.classList.toggle('dimmed', paused);
  if (paused) {
    // a lingering hint must not sit on top of the pause overlay (QA03)
    clearTimeout(hintTimer);
    hintEl.classList.remove('show');
  }
}

function currentAim() {
  if (aim.active && state === 'playing') return aim;
  if (state === 'playing' && kbTouched && run.probe.state === 'ready' && !paused) {
    return { active: true, angle: kbAim.angle, power: kbAim.power };
  }
  // QA10 top 1+3: in attract the AI holds its aim for a beat before firing, so
  // the dotted promise and ghost graze ring — the fantasy — are part of the loop
  if (state === 'attract' && demoAim && run.probe.state === 'ready') return demoAim;
  return null;
}

function updateAimFrom(wx, wy) {
  const dx = wx - LAUNCHER.x, dy = wy - LAUNCHER.y;
  const dist = Math.hypot(dx, dy);
  aim.angle = Math.atan2(dy, dx);
  aim.power = Math.min(1, Math.max(0, (dist - 18) / 400));
  aim.tooShort = dist < 26;
}

// ---------- events from the world ----------
function handleEvent(e) {
  switch (e.type) {
    case 'launch':
      fx.burst(e.x, e.y, {
        angle: e.angle + Math.PI, spread: 1.1, count: 14,
        speed: 130, color: '#6ff3ff', ttl: 0.45, size: 8, jitter: 3,
      });
      fx.shake(2);
      audio.launch(e.power);
      window.__lastDeath = null;
      break;
    case 'score':
      fx.ring(e.x, e.y, e.color, 18, 14);
      // QA10 top 1: attract shows the payoff too, muted so a scroller sees the
      // score/multiplier fantasy without it competing with the wordmark
      if (state !== 'attract') {
        fx.popText(e.x, e.y - 34, '+' + e.pts, e.mult > 1 ? '#ffd76a' : '#dff6ff', 20);
      } else {
        fx.popText(e.x, e.y - 30, '+' + e.pts + (e.mult > 1 ? ' ×' + e.mult : ''),
          e.mult > 1 ? 'rgba(255,215,106,0.72)' : 'rgba(223,246,255,0.62)', 15);
        if (e.mult > 1) fx.shock(e.x, e.y, '#ffcf6e', 52);
      }
      fx.shake(2.5);
      if (e.mult >= 3) fx.hitstop(0.03); // brief time-dilation on a hot chain
      audio.pass(e.mult);
      break;
    case 'close':
      fx.burst(e.x, e.y, { count: 10, speed: 160, color: '#ffd76a', ttl: 0.5, size: 7 });
      if (state !== 'attract') {
        fx.popText(e.x, e.y - 62, 'CLOSE +' + e.pts, '#ffd76a', 15);
      } else {
        fx.popText(e.x, e.y - 52, 'CLOSE +' + e.pts, 'rgba(255,215,106,0.55)', 12);
      }
      fx.shake(1.5);
      audio.closeSfx();
      break;
    case 'crash':
      window.__lastDeath = { type: e.type, cause: e.cause, j: e.j };
      fx.burst(e.x, e.y, {
        count: 56, speed: 260, colors: ['#ffcf6e', '#ff7e67', '#ffffff'],
        ttl: 1.0, size: 12, jitter: 6,
      });
      // heavier failure moment: double particle shockwave ring + an expanding
      // shockwave and core pulse AT THE IMPACT (QA06). The QA04 full-frame flash
      // lifted the whole navy to grey for a beat; the blowout now lives at the
      // crash site and the frame around it stays intact.
      fx.ring(e.x, e.y, '#ff9d5c', 34, 26);
      fx.ring(e.x, e.y, '#fff3d6', 15, 12);
      fx.shock(e.x, e.y, '#ffcf6e', 120);
      fx.shake(15);
      fx.hitstop(0.07);
      // QA05: the hint names what actually killed the probe — sun crashes were
      // being told the planet lesson.
      // QA07 minor 3: the impact and any score pop read first; the lesson
      // lands half a second later, and only if the run is still going.
      const deathHint = e.cause === 'sun'
        ? 'burned · bend the arc around the flame'
        : 'crashed · pass beside a planet, not through';
      const gen = uiGen;
      setTimeout(() => {
        if (gen === uiGen && state === 'playing' && !paused) showHint(deathHint, 2600);
      }, 520);
      kbTouched = false;   // no ghost keyboard preview after respawn (QA05)
      audio.crash();
      break;
    case 'lost':
      window.__lastDeath = { type: e.type, cause: 'lost', j: e.j };
      fx.burst(e.x, e.y, { count: 22, speed: 110, color: '#8fb7ff', ttl: 0.9, size: 9 });
      fx.ring(e.x, e.y, '#8fb7ff', 16, 14);
      fx.shake(3);
      fx.flash(0.05, '#8fb7ff');
      // QA07 minor 3: staggered like the crash hint — the loss reads first.
      const genLost = uiGen;
      setTimeout(() => {
        if (genLost === uiGen && state === 'playing' && !paused) showHint('lost to space · stay in the system', 2600);
      }, 520);
      kbTouched = false;
      audio.lost();
      break;
    case 'gameover':
      enterGameover();
      break;
    case 'escalate':
      fx.ring(500, 430, '#ffcf6e', 55, 22);
      fx.shock(500, 430, '#ffcf6e', 90);
      fx.flash(0.04, '#ffe9a8');   // whisper only — the ring carries the moment (QA06)
      audio.escalate();
      break;
  }
}

// ---------- simulation ----------
let prevProbeState = 'ready';

function updateSim(dt) {
  stepRun(run, dt);

  // attract AI: fire a demo probe whenever one is ready
  if (state === 'attract') {
    if (run.probe.state === 'ready' && prevProbeState !== 'ready') {
      aiT = 0.8 + Math.random() * 0.7;
    }
    if (run.probe.state === 'ready') {
      aiT -= dt;
      // QA10: plan 0.55s early and hold the aim visible during the last of the
      // wait — the promise ring and arc read as a player about to shoot
      if (aiT <= 0.55 && !demoAim) {
        const s = planShot(run);
        demoAim = { active: true, angle: s.angle, power: s.power, tooShort: false };
      }
      if (aiT <= 0) {
        const shot = demoAim || planShot(run);
        launchProbe(run, shot.angle, shot.power);
        demoAim = null;
        aiT = 999;
      }
    }
  }

  if (state === 'gameover') {
    gameoverT -= dt;
    if (gameoverT <= 0) toAttract();
  }

  // drain events — a throwing handler must never wedge the loop: the frame
  // used to die before evs.length = 0, re-processing the same event forever
  // with a frozen canvas. Drop the event, keep flying (QA06 hardening).
  const evs = run.events;
  for (let i = 0; i < evs.length; i++) {
    try {
      handleEvent(evs[i]);
    } catch (err) {
      console.warn('[peri] event handler failed, event dropped', err);
    }
  }
  evs.length = 0;

  prevProbeState = run.probe.state;
}

// ---------- HUD ----------
const lastHud = { score: -1, mult: -1, lives: -1 };

function updateHUD() {
  if (state !== 'playing') return;
  if (run.score !== lastHud.score) {
    scoreEl.textContent = String(run.score);
    lastHud.score = run.score;
  }
  if (run.mult !== lastHud.mult) {
    multEl.textContent = '×' + run.mult;
    multEl.classList.toggle('hot', run.mult >= 4);
    if (lastHud.mult >= 0) {
      multEl.classList.remove('bump');
      void multEl.offsetWidth;
      multEl.classList.add('bump');
    }
    lastHud.mult = run.mult;
  }
  if (run.lives !== lastHud.lives) {
    const kids = probesEl.children;
    for (let i = 0; i < kids.length; i++) {
      kids[i].classList.toggle('spent', i >= run.lives);
    }
    lastHud.lives = run.lives;
  }
}

// ---------- debug ----------
const dbg = window.__debug = {
  state: 'attract', score: 0, best: 0, chain: 0, mult: 1, lives: 0,
  planets: 0, probe: null, aim: null, fps: 0, frameMs: 0,
  muted: false, reduced: false, paused: false,
};

let fpsEMA = 60;
function updateDebug(now, t0) {
  const frameMs = performance.now() - t0;
  fpsEMA += (1000 / Math.max(1, now - (updateDebug.last || now - 16)) - fpsEMA) * 0.05;
  updateDebug.last = now;
  dbg.state = state;
  dbg.score = run.score;
  dbg.best = best;
  dbg.chain = run.chain;
  dbg.mult = run.mult;
  dbg.lives = run.lives;
  dbg.planets = run.planets.length;
  const pr = run.probe;
  dbg.probe = {
    state: pr.state,
    x: Math.round(pr.x), y: Math.round(pr.y),
    speed: Math.round(Math.hypot(pr.vx, pr.vy)),
  };
  const a = currentAim();
  dbg.aim = a ? { angle: +a.angle.toFixed(2), power: +a.power.toFixed(2) } : null;
  dbg.pops = fx.tCount;   // live popup count — QA polls this for the attract payoff
  dbg.fps = Math.round(fpsEMA);
  dbg.frameMs = +frameMs.toFixed(1);
  dbg.muted = audio.isMuted();
  dbg.reduced = reduced;
  dbg.paused = paused;
}

// ---------- loop ----------
let last = performance.now();
let acc = 0;

function frame(now) {
  requestAnimationFrame(frame);
  let dt = (now - last) / 1000;
  last = now;
  if (window.__slow) dt *= window.__slow;   // debug slow-mo for visual QA
  if (dt > 0.1) dt = 0.1;
  if (dt <= 0) dt = 0.0001;

  const t0 = performance.now();

  if (!paused) {
    if (fx.hitstopT > 0) {
      fx.hitstopT -= dt;
    } else {
      acc += dt;
      let n = 0;
      while (acc >= STEP && n < 10) {
        updateSim(STEP);
        acc -= STEP;
        n++;
      }
      if (acc > STEP * 10) acc = 0;
      fx.update(dt);
    }
  }

  const pk = reduced ? 0 : Math.min(1, dt * 2.2);
  par.x += (par.tx - par.x) * pk;
  par.y += (par.ty - par.y) * pk;
  renderer.draw(run, fx, { t: now / 1000, aim: currentAim(), reduced, state, par, paused });
  updateHUD();
  updateDebug(now, t0);
}

// ---------- input ----------
bindInput(canvas, {
  toWorld,
  onGesture() {
    audio.init();
  },
  onDown(wx, wy) {
    if (state === 'attract' || state === 'gameover') {
      startGame();
      return;
    }
    if (state === 'playing' && !paused && run.probe.state === 'ready') {
      aim.active = true;
      updateAimFrom(wx, wy);
    } else if (state === 'playing' && !paused) {
      // QA08: a tap that can't aim still gets an answer, not silence.
      showHint('wait for the next probe', 1200);
    }
  },
  onMove(wx, wy) {
    if (aim.active) updateAimFrom(wx, wy);
  },
  onUp(wx, wy, moved) {
    if (!aim.active) return;
    aim.active = false;
    if (state !== 'playing' || paused) return;
    if (moved < 14) {
      // a bare click must not spend a probe
      showHint('press, drag, then release', 1800);
      return;
    }
    if (run.probe.state === 'ready' && !aim.tooShort && aim.power > 0.07) {
      // QA08: fly the drawn promise. If the aim hasn't moved since the last
      // preview draw, restore the world to that draw and launch from it, so
      // release time can never disagree with what the player was looking at.
      const sa = run.aimSnapAim;
      if (run.aimSnap && sa &&
          Math.abs(sa.angle - aim.angle) < 0.01 && Math.abs(sa.power - aim.power) < 0.01) {
        restorePlanetAngles(run, run.aimSnap);
        launchProbe(run, sa.angle, sa.power);
      } else {
        launchProbe(run, aim.angle, aim.power);
      }
    } else {
      showHint('drag further, then release', 1800);
    }
  },
  onKey(key, repeat) {
    audio.init(); // a key press is a user gesture too
    if (key === 'm' || key === 'M') {
      audio.setMuted(!audio.isMuted());
      muteBtn.classList.toggle('muted', audio.isMuted());
      muteBtn.setAttribute('aria-pressed', String(audio.isMuted()));
      return;
    }
    if (state === 'attract' || state === 'gameover') {
      if (key === ' ' || key === 'Enter') startGame();
      return;
    }
    if (state !== 'playing') return;
    if (key === 'p' || key === 'P' || key === 'Escape') {
      togglePause();
      return;
    }
    if (paused) return;
    if (key === ' ' || key === 'Enter') {
      // QA09 minor 3: a reflex Space mid-run must not cost a life at the
      // default aim. Once the player has aimed by keyboard, Space fires as
      // expected; before that it teaches the controls instead of shooting.
      if (run.probe.state === 'ready') {
        if (kbTouched) launchProbe(run, kbAim.angle, kbAim.power);
        else showHint('arrows aim · space fires', 2200);
      }
      return;
    }
    if (repeat) return;
    if (!kbHinted && (key === 'ArrowLeft' || key === 'ArrowRight' || key === 'ArrowUp' || key === 'ArrowDown')) {
      kbHinted = true;
      showHint('arrows aim · space fires', 2600);
    }
    const k = 0.05;
    if (key === 'ArrowLeft') { kbAim.angle -= k; kbTouched = true; }
    else if (key === 'ArrowRight') { kbAim.angle += k; kbTouched = true; }
    else if (key === 'ArrowUp') { kbAim.power = Math.min(1, kbAim.power + 0.06); kbTouched = true; }
    else if (key === 'ArrowDown') { kbAim.power = Math.max(0.08, kbAim.power - 0.06); kbTouched = true; }
    // wrap instead of clamp: keyboard aim reaches every direction mouse can (QA03)
    if (kbAim.angle > Math.PI) kbAim.angle -= Math.PI * 2;
    else if (kbAim.angle < -Math.PI) kbAim.angle += Math.PI * 2;
  },
});

muteBtn.addEventListener('click', () => {
  audio.init();
  audio.setMuted(!audio.isMuted());
  muteBtn.classList.toggle('muted', audio.isMuted());
  muteBtn.setAttribute('aria-pressed', String(audio.isMuted()));
  muteBtn.blur(); // no lingering focus ring after a mouse click (QA03)
});

// ---------- lifecycle ----------
reducedMQ.addEventListener('change', (e) => {
  reduced = e.matches;
  fx.reduced = reduced;
});

window.addEventListener('resize', resize);
window.addEventListener('orientationchange', resize);
document.addEventListener('visibilitychange', () => {
  if (document.hidden && state === 'playing') togglePause(true);
});

// CTA copy follows the input the player actually has: coarse pointer, any
// touch capability, or a phone-width viewport all get tap copy; the first real
// touch event flips it even on hybrid devices (QA03)
const touchMQ = window.matchMedia('(pointer: coarse)');
const narrowMQ = window.matchMedia('(max-width: 480px)');
let touchSeen = navigator.maxTouchPoints > 0;
function applyCtaCopy() {
  const tap = touchSeen || touchMQ.matches || narrowMQ.matches;
  document.getElementById('cta-title').textContent = tap ? 'tap to begin' : 'click or press space';
  document.getElementById('cta-over').textContent = tap ? 'tap — fly again' : 'click or press space — fly again';
}
touchMQ.addEventListener('change', applyCtaCopy);
narrowMQ.addEventListener('change', applyCtaCopy);
window.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'touch' && !touchSeen) { touchSeen = true; applyCtaCopy(); }
}, { passive: true });
applyCtaCopy();

resize();
syncUI();
bestEl.textContent = String(best);
requestAnimationFrame(frame);