// PERIHELION — world simulation. Pure logic, no DOM, no rendering.
// A probe is launched from a fixed station and flies through a small solar
// system: the sun and planets pull on it (G = 1, masses tuned for feel).
// Flybys through a planet's scoring shell build a chain multiplier.

export const W = 1000;                    // world square is W x W
export const SUN = { x: 500, y: 430, r: 52, mass: 15000000 };
export const LAUNCHER = { x: 150, y: 850 };
export const BOUNDS = 260;                // lost beyond the square + margin
export const STEP = 1 / 120;              // fixed simulation step
export const SUB = 2;                     // substeps per STEP  ->  h = 1/240
export const MAX_SPEED = 460;
export const SPEED_MIN = 100;             // launch speed at power 0
export const SPEED_MAX = 260;             // launch speed at power 1
export const MAX_FLIGHT = 30;             // s before a probe is "lost to space"

const PLANET_DEFS = [
  { orbitR: 150, r: 16, mass: 140000, w: 0.30,  phase: 0.6, color: '#4dd6c1' },
  { orbitR: 118, r: 13, mass: 104000, w: -0.33, phase: 3.7, color: '#6ec6ff' },
  { orbitR: 228, r: 22, mass: 220000, w: -0.17, phase: 2.3, color: '#ff7e67' },
  { orbitR: 305, r: 19, mass: 180000, w: 0.12,  phase: 4.1, color: '#b48cff' },
  { orbitR: 378, r: 26, mass: 280000, w: 0.085, phase: 1.1, color: '#ffd166' },
];

const EXTRA_COLORS = ['#7CFC9B', '#ff9de2', '#9ad3ff', '#ffb35c'];

export function createRun({ demo = false } = {}) {
  const run = {
    demo,
    t: 0,
    planets: PLANET_DEFS.map((d, i) => ({
      id: i, ...d, a: d.phase, x: 0, y: 0, pulse: 0,
    })),
    probe: {
      state: 'ready',            // ready | flying | dead | gone
      x: LAUNCHER.x, y: LAUNCHER.y, vx: 0, vy: 0,
      trail: new Float32Array(240), trailHead: 0, trailCount: 0,
      flightT: 0, scored: [], close: [],
    },
    score: 0, chain: 0, mult: 1,
    lives: demo ? Infinity : 3,
    reloadT: 0,
    speedScale: 1,
    sunPulse: 0,
    events: [],
  };
  updatePlanets(run, 0);
  return run;
}

function updatePlanets(run, dt) {
  const ps = run.planets;
  for (let i = 0; i < ps.length; i++) {
    const p = ps[i];
    p.a += p.w * run.speedScale * dt;
    p.x = SUN.x + Math.cos(p.a) * p.orbitR;
    p.y = SUN.y + Math.sin(p.a) * p.orbitR;
    if (p.pulse > 0) p.pulse = Math.max(0, p.pulse - dt * 2.6);
  }
}

const ACC = { x: 0, y: 0 };

export function accel(run, x, y, out) {
  let dx = SUN.x - x, dy = SUN.y - y;
  let d2 = dx * dx + dy * dy;
  if (d2 < 900) d2 = 900;
  let d = Math.sqrt(d2);
  let a = SUN.mass / d2;
  out.x = a * dx / d;
  out.y = a * dy / d;
  const ps = run.planets;
  for (let i = 0; i < ps.length; i++) {
    const p = ps[i];
    dx = p.x - x; dy = p.y - y;
    d2 = dx * dx + dy * dy;
    if (d2 < 160) d2 = 160;
    d = Math.sqrt(d2);
    a = p.mass / d2;
    out.x += a * dx / d;
    out.y += a * dy / d;
  }
}

// QA08: the aim preview is a promise; make the release keep it. Every preview
// draw snapshots the planet angles (and the aim that produced the curve);
// onUp restores them before launching, so the flight starts at the drawn world.
export function snapPlanetAngles(run, out) {
  const ps = run.planets;
  const arr = out && out.length === ps.length ? out : new Float32Array(ps.length);
  for (let i = 0; i < ps.length; i++) arr[i] = ps[i].a;
  return arr;
}

export function restorePlanetAngles(run, arr) {
  const ps = run.planets;
  const n = Math.min(ps.length, arr.length);
  for (let i = 0; i < n; i++) {
    const p = ps[i];
    p.a = arr[i];
    p.x = SUN.x + Math.cos(p.a) * p.orbitR;
    p.y = SUN.y + Math.sin(p.a) * p.orbitR;
  }
}

export function launchProbe(run, angle, power) {
  const pr = run.probe;
  if (pr.state !== 'ready') return false;
  const sp = SPEED_MIN + (SPEED_MAX - SPEED_MIN) * Math.min(1, Math.max(0, power));
  pr.x = LAUNCHER.x; pr.y = LAUNCHER.y;
  pr.vx = Math.cos(angle) * sp;
  pr.vy = Math.sin(angle) * sp;
  pr.state = 'flying';
  pr.flightT = 0;
  pr.trailHead = 0; pr.trailCount = 0;
  pr.scored.length = 0;
  pr.close.length = 0;
  run.events.push({ type: 'launch', x: pr.x, y: pr.y, angle, power });
  return true;
}

export function pushTrail(pr) {
  const i = pr.trailHead * 2;
  pr.trail[i] = pr.x;
  pr.trail[i + 1] = pr.y;
  pr.trailHead = (pr.trailHead + 1) % 120;
  if (pr.trailCount < 120) pr.trailCount++;
}

function killProbe(run, kind, cause, j) {
  const pr = run.probe;
  pr.state = 'dead';
  pr.deadMult = run.mult;   // keep the trail's colour while it fades
  run.reloadT = run.demo ? 1.3 : 1.1;
  if (!run.demo) run.lives--;
  run.mult = 1;
  run.chain = 0;
  let x = pr.x, y = pr.y;
  if (kind === 'lost') {
    x = Math.min(W + BOUNDS * 0.4, Math.max(-BOUNDS * 0.4, x));
    y = Math.min(W + BOUNDS * 0.4, Math.max(-BOUNDS * 0.4, y));
  }
  run.events.push({ type: kind, x, y, cause, j: j === undefined ? -1 : j });
}

function checkBodies(run) {
  const pr = run.probe;
  // sun
  let dx = pr.x - SUN.x, dy = pr.y - SUN.y;
  const sunHit = SUN.r + 5;
  if (dx * dx + dy * dy < sunHit * sunHit) { killProbe(run, 'crash', 'sun'); return; }
  const ps = run.planets;
  for (let i = 0; i < ps.length; i++) {
    const p = ps[i];
    dx = pr.x - p.x; dy = pr.y - p.y;
    const d2 = dx * dx + dy * dy;
    const hitR = p.r + 5;
    if (d2 < hitR * hitR) { killProbe(run, 'crash', 'planet', i); return; }
    if (!pr.scored[i]) {
      const scoreR = p.r * 2.6;
      if (d2 < scoreR * scoreR) {
        pr.scored[i] = 1;
        run.chain++;
        const pts = 100 * run.mult;
        run.score += pts;
        p.pulse = 1;
        run.events.push({
          type: 'score', x: p.x, y: p.y, pts, mult: run.mult,
          chain: run.chain, planet: i, color: p.color,
        });
        run.mult = Math.min(run.mult + 1, 9);
        if (run.chain % 6 === 0 && !run.demo) escalate(run);
      }
    } else if (!pr.close[i]) {
      const closeR = p.r * 1.6;
      if (d2 < closeR * closeR) {
        pr.close[i] = 1;
        const bonus = 100 * run.mult;
        run.score += bonus;
        run.events.push({
          type: 'close', x: p.x, y: p.y, pts: bonus, planet: i, color: p.color,
        });
      }
    }
  }
}

// M3: every 6 chained planets the system grows.
function escalate(run) {
  if (run.planets.length >= 9) {
    run.speedScale = Math.min(1.5, run.speedScale * 1.05);
    run.sunPulse = 1;
    run.events.push({ type: 'escalate', kind: 'speed' });
    return;
  }
  const id = run.planets.length;
  const color = EXTRA_COLORS[id % EXTRA_COLORS.length];
  let orbitR = 0, tries = 0;
  while (tries++ < 24) {
    orbitR = 110 + Math.random() * 300;
    let ok = true;
    for (const p of run.planets) {
      if (Math.abs(p.orbitR - orbitR) < 46) { ok = false; break; }
    }
    if (ok) break;
  }
  if (orbitR <= 0) return;
  const r = 12 + Math.random() * 12;
  run.planets.push({
    id, orbitR, r,
    mass: r * r * 340,
    w: (Math.random() < 0.5 ? -1 : 1) * (0.07 + Math.random() * 0.22),
    phase: Math.random() * Math.PI * 2,
    color, a: 0, x: 0, y: 0, pulse: 0,
  });
  run.sunPulse = 1;
  run.events.push({ type: 'escalate', kind: 'planet', x: SUN.x, y: SUN.y });
}

export function stepRun(run, dt) {
  run.t += dt;
  const pr = run.probe;
  // QA08: while a probe flies, planet angles advance one substep at a time,
  // interleaved with the probe exactly like simulatePath does — preview and
  // flight integrate the same world, so the drawn promise is the flight.
  // Off-flight the whole frame's step lands at once, as before.
  if (pr.state === 'flying') {
    const ps0 = run.planets;
    for (let i = 0; i < ps0.length; i++) {
      const p = ps0[i];
      if (p.pulse > 0) p.pulse = Math.max(0, p.pulse - dt * 2.6);
    }
  } else {
    updatePlanets(run, dt);
  }
  if (run.sunPulse > 0) run.sunPulse = Math.max(0, run.sunPulse - dt * 1.4);
  if (pr.state === 'dead') {
    run.reloadT -= dt;
    if (run.reloadT <= 0) {
      if (run.lives > 0) {
        pr.state = 'ready';
        pr.x = LAUNCHER.x; pr.y = LAUNCHER.y;
        pr.vx = pr.vy = 0;
        pr.trailHead = 0; pr.trailCount = 0;
        run.events.push({ type: 'reload' });
      } else {
        pr.state = 'gone';
        run.events.push({ type: 'gameover' });
      }
    }
    return;
  }
  if (pr.state !== 'flying') return;

  pr.flightT += dt;
  const h = dt / SUB;
  const ps = run.planets;
  for (let s = 0; s < SUB; s++) {
    // advance planet angles one substep, before the probe feels them (same
    // interleaving as simulatePath — see QA08 note above)
    for (let i = 0; i < ps.length; i++) {
      const p = ps[i];
      p.a += p.w * run.speedScale * h;
      p.x = SUN.x + Math.cos(p.a) * p.orbitR;
      p.y = SUN.y + Math.sin(p.a) * p.orbitR;
    }
    accel(run, pr.x, pr.y, ACC);
    pr.vx += ACC.x * h;
    pr.vy += ACC.y * h;
    const sp = Math.hypot(pr.vx, pr.vy);
    if (sp > MAX_SPEED) {
      pr.vx *= MAX_SPEED / sp;
      pr.vy *= MAX_SPEED / sp;
    }
    pr.x += pr.vx * h;
    pr.y += pr.vy * h;
    checkBodies(run);
    if (pr.state !== 'flying') break;
  }
  if (pr.state === 'flying') {
    pushTrail(pr);
    if (
      pr.x < -BOUNDS || pr.x > W + BOUNDS ||
      pr.y < -BOUNDS || pr.y > W + BOUNDS ||
      pr.flightT > MAX_FLIGHT
    ) {
      killProbe(run, 'lost');
    }
  }
}

// Simulate a future path with planets at their PREDICTED positions (QA05):
// planets orbit at arcade speed, so a preview that freezes them promises a
// graze window the probe never actually meets. Angles are rotated
// incrementally (cos/sin kept up to date, no trig per step).
// Writes points into `out` (Float32Array, x,y pairs), returns the count.
// Fills `stats` when given: { minD: Float32Array(per planet), bestStep:
// Int32Array(per planet, step of closest approach), crashed: 0|1|2|3
// (none/sun/planet/bounds), hitJ: planet the path dies on or -1,
// crashStep: step the path died at (-1 if it survived), endX, endY }.
export function simulatePath(run, x, y, vx, vy, out, maxSteps, stats) {
  const h = 1 / 240;
  const ps = run.planets;
  const np = ps.length;
  if (stats) {
    if (stats.minD.length < np) stats.minD = new Float32Array(np);
    stats.crashed = 0;
    stats.hitJ = -1;
    stats.crashStep = -1;
  }
  const ca = new Float32Array(np), sa = new Float32Array(np);
  const por = new Float32Array(np), pm = new Float32Array(np);
  const prr = new Float32Array(np), dw = new Float32Array(np);
  for (let j = 0; j < np; j++) {
    const p = ps[j];
    ca[j] = Math.cos(p.a); sa[j] = Math.sin(p.a);
    por[j] = p.orbitR; pm[j] = p.mass; prr[j] = p.r;
    dw[j] = p.w * run.speedScale * h;
  }
  let n = 0;
  let gx = 0, gy = 0;
  for (let i = 0; i < maxSteps; i++) {
    // advance the predicted planet angles one substep
    for (let j = 0; j < np; j++) {
      const c = ca[j], s = sa[j], da = dw[j];
      ca[j] = c - s * da;
      sa[j] = s + c * da;
    }
    // gravity: sun + planets at their predicted positions
    let dx = SUN.x - x, dy = SUN.y - y;
    let d2 = dx * dx + dy * dy;
    if (d2 < 900) d2 = 900;
    let d = Math.sqrt(d2);
    let a = SUN.mass / d2;
    gx = a * dx / d; gy = a * dy / d;
    for (let j = 0; j < np; j++) {
      dx = SUN.x + ca[j] * por[j] - x;
      dy = SUN.y + sa[j] * por[j] - y;
      d2 = dx * dx + dy * dy;
      if (d2 < 160) d2 = 160;
      d = Math.sqrt(d2);
      a = pm[j] / d2;
      gx += a * dx / d; gy += a * dy / d;
    }
    vx += gx * h; vy += gy * h;
    const sp = Math.hypot(vx, vy);
    if (sp > MAX_SPEED) { vx *= MAX_SPEED / sp; vy *= MAX_SPEED / sp; }
    x += vx * h; y += vy * h;
    out[n++] = x; out[n++] = y;
    // collisions & stats
    dx = x - SUN.x; dy = y - SUN.y;
    const sunHit = SUN.r + 5;
    if (dx * dx + dy * dy < sunHit * sunHit) {
      if (stats) { stats.crashed = 1; stats.crashStep = i; stats.endX = x; stats.endY = y; }
      break;
    }
    let dead = false;
    for (let j = 0; j < np; j++) {
      dx = x - (SUN.x + ca[j] * por[j]);
      dy = y - (SUN.y + sa[j] * por[j]);
      const d2 = dx * dx + dy * dy;
      if (stats && d2 < stats.minD[j] * stats.minD[j]) {
        stats.minD[j] = Math.sqrt(d2);
        if (stats.bestStep) stats.bestStep[j] = i;
      }
      const hitR = prr[j] + 5;
      if (d2 < hitR * hitR) {
        if (stats) { stats.crashed = 2; stats.hitJ = j; stats.crashStep = i; stats.endX = x; stats.endY = y; }
        dead = true;
        break;
      }
    }
    if (dead) break;
    if (x < -BOUNDS || x > W + BOUNDS || y < -BOUNDS || y > W + BOUNDS) {
      if (stats) { stats.crashed = 3; stats.crashStep = i; stats.endX = x; stats.endY = y; }
      break;
    }
  }
  return n;
}