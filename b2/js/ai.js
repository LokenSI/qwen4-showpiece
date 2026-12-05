// Attract-mode AI: samples launch angles/powers, simulates each shot with the
// real physics, and picks the one that dives closest to planets without dying.
// Runs once per demo launch, so a few ms of work is fine.

import { LAUNCHER, SPEED_MIN, SPEED_MAX, simulatePath } from './world.js';

const ANGLES = 40;
const POWERS = [0.5, 0.8, 1.0];
const STEPS = 560;                 // 560 * 1/240 s ≈ 2.3 s of flight

const pathBuf = new Float32Array(STEPS * 2);
const stats = { minD: new Float32Array(16), crashed: 0, endX: 0, endY: 0 };

export function planShot(run) {
  let bestVal = -Infinity;
  let bestAngle = -1.0, bestPower = 0.8;
  const np = run.planets.length;

  for (let ai = 0; ai < ANGLES; ai++) {
    // sweep from up-left to right, avoiding straight-down shots
    const angle = -Math.PI * 0.98 + (ai / (ANGLES - 1)) * Math.PI * 0.92;
    for (let pi = 0; pi < POWERS.length; pi++) {
      const power = POWERS[pi];
      const sp = SPEED_MIN + (SPEED_MAX - SPEED_MIN) * power;
      stats.minD.fill(1e9, 0, np);
      const n = simulatePath(
        run, LAUNCHER.x, LAUNCHER.y,
        Math.cos(angle) * sp, Math.sin(angle) * sp,
        pathBuf, STEPS, stats
      );
      let val = (n / STEPS) * 2.5;               // reward surviving flight time
      if (stats.crashed === 1) val -= 7;         // sun
      else if (stats.crashed === 2) val -= 4;    // planet surface
      else if (stats.crashed === 3) val -= 1.5;  // out of bounds (ok-ish)
      for (let j = 0; j < np; j++) {
        const p = run.planets[j];
        const d = stats.minD[j];
        if (d < p.r * 1.7) val += 3.4;           // deep dive
        else if (d < p.r * 2.6) val += 2.2;      // through the scoring shell
        else if (d < p.r * 5) val += 0.8;        // near miss
      }
      val += Math.random() * 0.9;                // variety between launches
      if (val > bestVal) {
        bestVal = val;
        bestAngle = angle;
        bestPower = power;
      }
    }
  }
  return { angle: bestAngle, power: bestPower };
}

// QA12 top 2: schedule the attract payoff, don't hope for it. planShot values
// grazes but can still pick a shot that misses everything, so a scroller can
// watch orbits for 30 s and never see the chain fantasy. The FIRST demo shot of
// every attract session must pass through a scoring shell without dying, so a
// graze ring + score popup land inside the first few seconds of every load.
// Returns null when no candidate in the sweep qualifies (caller falls back).
export function planGraze(run) {
  let bestVal = -Infinity;
  let bestAngle = -1.0, bestPower = 0.8;
  const np = run.planets.length;

  for (let ai = 0; ai < ANGLES; ai++) {
    const angle = -Math.PI * 0.98 + (ai / (ANGLES - 1)) * Math.PI * 0.92;
    for (let pi = 0; pi < POWERS.length; pi++) {
      const power = POWERS[pi];
      const sp = SPEED_MIN + (SPEED_MAX - SPEED_MIN) * power;
      stats.minD.fill(1e9, 0, np);
      const n = simulatePath(
        run, LAUNCHER.x, LAUNCHER.y,
        Math.cos(angle) * sp, Math.sin(angle) * sp,
        pathBuf, STEPS, stats
      );
      // a paid demo shot must survive and thread a shell — deep inside the
      // shell (not hugging either edge) so 0.55 s of orbit drift before the
      // release can't turn the promise into a miss
      if (stats.crashed === 1 || stats.crashed === 2) continue;
      let grazed = false;
      for (let j = 0; j < np; j++) {
        const d = stats.minD[j];
        if (d < run.planets[j].r * 2.2) { grazed = true; break; }
      }
      if (!grazed) continue;
      let val = (n / STEPS) * 2.5;
      for (let j = 0; j < np; j++) {
        const d = stats.minD[j];
        if (d < run.planets[j].r * 1.7) val += 3.4;
        else if (d < run.planets[j].r * 2.6) val += 2.2;
      }
      val += Math.random() * 0.9;
      if (val > bestVal) {
        bestVal = val;
        bestAngle = angle;
        bestPower = power;
      }
    }
  }
  if (bestVal === -Infinity) return null;
  return { angle: bestAngle, power: bestPower };
}