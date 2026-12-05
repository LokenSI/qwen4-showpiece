// world.js — PULSAR game state and rules.
// Everything lives in "unit disk" coordinates: the arena is a circle of radius 1
// centred on the origin. The renderer scales it to pixels, so resize never breaks
// the simulation and collisions are resolution-independent.

const TAU = Math.PI * 2;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const rand = (a, b) => a + Math.random() * (b - a);
export const pick = (arr) => arr[(Math.random() * arr.length) | 0];
// shortest signed angle difference
export const norm = (a) => {
  a = (a + Math.PI) % TAU;
  if (a < 0) a += TAU;
  return a - Math.PI;
};

export const CFG = {
  R_IN: 0.17,          // inner bound of the playable band
  R_OUT: 0.94,         // outer bound
  ACC: 3.1,            // radial acceleration while holding (inward) / releasing (outward)
  DRAG: 2.5,           // radial drag
  VMAX: 1.35,          // radial speed cap (units/s)
  OM_BASE: 1.35,       // angular speed rad/s at level 1
  OM_PER_LVL: 0.085,
  OM_MAX: 2.6,
  COLLECT: 0.078,      // spark collect radius (unit disk)
  PLAYER_R: 0.03,      // player visual/collision radius
  SPARKS_BASE: 3,
  SPARKS_MAX: 7,
  SPARK_LIFE: [9, 14], // seconds before an un-collected spark fades (breaks the chain)
  SHARDS_BASE: 3,
  SHARDS_MAX: 15,
  LEVEL_SPARKS: 12,    // sparks collected per level
  COMBO_OD: 15,        // combo that triggers OVERDRIVE
  OD_TIME: 8,          // seconds
  INVULN: 1.6,
  LIVES: 3,
  TRAIL_HZ: 60,        // trail sample rate
  TRAIL_N: 105,        // trail samples kept
  RIM: 0.11,           // soft-rim width: bleed radial speed near a bound
  RIM_K: 26,           // soft-rim damping strength
  BEAT: [1.15, 2.3],   // star pulse period range (min, start)
};

const BEST_KEY = 'pulsar.best';

function loadBest() {
  try { return parseInt(localStorage.getItem(BEST_KEY), 10) || 0; } catch { return 0; }
}
function saveBest(v) {
  try { localStorage.setItem(BEST_KEY, String(v)); } catch { /* private mode etc. */ }
}

export function createWorld(hooks = {}) {
  const W = {
    mode: 'attract',            // attract | playing | over
    t: 0,
    // --- player ---
    px: 0, py: 0,               // unit-disk position (derived from a/rn each step)
    pa: -Math.PI / 2,           // angle
    prn: 0.55,                  // normalised radius
    pvr: 0,                     // radial velocity
    hold: false,
    invuln: 0,
    ghost: true,                // attract-mode AI controls the player
    // --- progression ---
    score: 0, best: loadBest(), combo: 0, mult: 1, lives: CFG.LIVES, level: 1,
    od: 0,                      // overdrive seconds remaining
    collected: 0,               // sparks collected this run
    // --- field ---
    sparks: [], shards: [], parts: [], rings: [], dust: [], trail: [],
    // --- feel ---
    hitstop: 0, shake: 0, flash: 0,
    beatT: 0, beatPeriod: CFG.BEAT[1],
    trailT: 0, spawnT: 0, aiT: 0, overT: 0,
    trailFade: 1,             // 1 -> 0 after death so the ribbon fades off-screen
    budget: 1,                  // particle budget 0..1 (performance scaling)
    reduced: false,             // prefers-reduced-motion
  };

  // ---------- seeding ----------

  function seedDust() {
    W.dust.length = 0;
    for (let i = 0; i < 46; i++) {
      const a = rand(0, TAU), r = rand(0.15, 1.35);
      W.dust.push({
        x: Math.cos(a) * r, y: Math.sin(a) * r,
        vx: rand(-0.012, 0.012), vy: rand(-0.012, 0.012),
        s: rand(0.6, 2.1), al: rand(0.04, 0.14), tw: rand(0, TAU),
      });
    }
  }

  function spawnSpark() {
    // prefer positions ahead of the player so sparks feel like a route
    let a = 0, tries = 0;
    do {
      a = W.pa + (Math.random() < 0.85 ? 1 : -1) * rand(0.8, 2.6);
      tries++;
    } while (tries < 8 && W.sparks.some((s) => s.alive &&
      Math.abs(norm(s.a - a)) < 0.45 && Math.abs(s.rn - W.prn) < 0.12));
    W.sparks.push({
      a, rn: rand(0.22, 0.9),
      life: rand(...CFG.SPARK_LIFE), maxLife: 0,
      phase: rand(0, TAU), alive: true, respawn: 0,
    });
    const s = W.sparks[W.sparks.length - 1];
    s.maxLife = s.life;
  }

  function spawnShard() {
    let a = rand(0, TAU);
    if (Math.abs(norm(a - W.pa)) < 0.9) a += 1.6;   // never right on top of the player
    W.shards.push({
      a, baseRn: rand(0.24, 0.92), rn: 0,
      om: (Math.random() < 0.5 ? -1 : 1) * rand(0.22, 0.75),
      drift: rand(0.015, 0.035),   // slow outward crawl: no radius stays safe forever
      size: rand(0.034, 0.055),
      spin: rand(0, TAU), spinV: rand(-2.2, 2.2),
      bAmp: rand(0, 0.028), bW: rand(0.3, 0.8), bPh: rand(0, TAU),
    });
  }

  function maintainSparks() {
    const alive = W.sparks.filter((s) => s.alive).length;
    const target = Math.min(
      CFG.SPARKS_BASE + Math.floor(W.level / 2) + (W.od > 0 ? 2 : 0),
      CFG.SPARKS_MAX + (W.od > 0 ? 2 : 0)
    );
    for (let i = alive; i < target; i++) spawnSpark();
  }

  W.reset = function (playing) {
    W.mode = playing ? 'playing' : 'attract';
    W.t = 0;
    W.pa = -Math.PI / 2; W.prn = 0.55; W.pvr = 0; W.hold = false;
    W.invuln = playing ? 1.4 : 0;     // a little more room to learn the orbit
    W.ghost = !playing;
    W.score = 0; W.combo = 0; W.mult = 1; W.lives = CFG.LIVES; W.level = 1;
    W.od = 0; W.collected = 0;
    W.sparks.length = 0; W.shards.length = 0; W.parts.length = 0;
    W.rings.length = 0; W.trail.length = 0;
    W.hitstop = 0; W.shake = 0; W.flash = 0;
    W.beatT = 0; W.trailT = 0; W.spawnT = 0; W.aiT = 0; W.overT = 0;
    W.trailFade = 1;
    W.beatPeriod = CFG.BEAT[1];
    for (let i = 0; i < CFG.SHARDS_BASE; i++) spawnShard();
    maintainSparks();
    if (!W.dust.length) seedDust();
    syncPlayerPos();
  };

  function syncPlayerPos() {
    W.px = Math.cos(W.pa) * W.prn;
    W.py = Math.sin(W.pa) * W.prn;
  }

  // ---------- effects ----------

  function burst(x, y, n, speed, color, life = [0.35, 0.8]) {
    n = Math.max(3, Math.round(n * W.budget));
    for (let i = 0; i < n; i++) {
      if (W.parts.length > 620) break;
      const a = rand(0, TAU), v = rand(speed * 0.3, speed);
      const l = rand(...life);
      W.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: l, max: l, s: rand(1.6, 4.4), c: color });
    }
  }

  function ring(rn, v, maxRn, color, w, alpha = 0.8, soft = false) {
    if (W.rings.length > 14) W.rings.shift();
    W.rings.push({ rn, v, maxRn, color, w, alpha, soft, t: 0 });
  }

  W.burst = burst;   // exposed for main.js (ignition)
  W.ring = ring;

  // ---------- progression ----------

  function levelUp() {
    W.level++;
    if (W.mode !== 'playing') W.level = Math.min(W.level, 4); // attract stays calm
    const extra = 1 + (W.level % 2);
    for (let i = 0; i < extra && W.shards.length < CFG.SHARDS_MAX; i++) spawnShard();
    // The level ring is punctuation for a real run only: in attract the ghost
    // levels up every ~12 sparks and the crisp gold circle cut a perfect ring
    // through the wordmark (art direction 05, top-3 #1). The toast hook is
    // playing-only for the same reason.
    if (W.mode === 'playing') {
      ring(0.08, 0.5, 1.05, 'gold', 3, 0.9);
      hooks.onLevel?.(W.level);
    }
  }

  function startOD() {
    W.od = CFG.OD_TIME;
    hooks.onOdStart?.();
  }

  function collect(s) {
    s.alive = false;
    s.respawn = rand(0.5, 1.3);
    W.combo++;
    W.collected++;
    W.mult = Math.min(1 + Math.floor(W.combo / 5), 8);
    const pts = 10 * W.mult * (W.od > 0 ? 2 : 1);
    W.score += pts;
    const x = Math.cos(s.a) * s.rn, y = Math.sin(s.a) * s.rn;
    burst(x, y, 16, 0.42, 'mint');
    ring(s.rn, 0.55, s.rn + 0.16, 'mint', 2, 0.7);
    // OD only in a real run: the attract ghost must not fire the gameplay
    // banner / gold corona over the title (QA-03 major 1). Level toast is
    // gated the same way in levelUp().
    if (W.mode === 'playing' && W.combo >= CFG.COMBO_OD && W.od <= 0) startOD();
    if (W.mode === 'playing') hooks.onCollect?.(W.combo, pts);
    if (W.collected % CFG.LEVEL_SPARKS === 0) levelUp();
  }

  function breakChain() {
    if (W.combo > 0 && W.mode === 'playing') {
      W.combo = 0; W.mult = 1;
      hooks.onComboLost?.();
    }
  }

  function hitPlayer() {
    if (W.invuln > 0 || W.mode !== 'playing') return;
    W.lives--;
    W.combo = 0; W.mult = 1; W.od = 0;
    W.hitstop = 0.07;
    W.shake = W.reduced ? 0.25 : 1;
    W.flash = 1;
    W.invuln = CFG.INVULN;
    burst(W.px, W.py, 26, 0.55, 'danger');
    hooks.onHit?.(W.lives);
    if (W.lives <= 0) die();
  }

  function die() {
    W.mode = 'over';
    W.overT = 0;
    burst(W.px, W.py, 46, 0.7, 'cyan', [0.5, 1.2]);
    burst(W.px, W.py, 18, 0.35, 'white', [0.4, 0.9]);
    ring(W.prn, 0.7, W.prn + 0.5, 'cyan', 3, 0.9);
    W.shake = W.reduced ? 0.3 : 1.2;
    const newBest = W.score > W.best && W.score > 0;   // capture BEFORE best is updated
    if (W.score > W.best) { W.best = W.score; saveBest(W.best); }
    hooks.onGameOver?.(W.score, W.best, newBest);
  }

  // ---------- per-step updates ----------

  function updatePlayer(dt) {
    const acc = W.hold ? -CFG.ACC : CFG.ACC;   // hold = dive inward, release = rise outward
    W.pvr += acc * dt;
    W.pvr *= Math.exp(-CFG.DRAG * dt);
    // Soft rim: bleed radial speed as the mote nears a bound so it eases into
    // orbit at the rim instead of slamming it — a hard stop folds the trail into
    // a sharp corner (QA-03 major 2). The clamp below still catches overshoot.
    if (W.pvr > 0 && W.prn > CFG.R_OUT - CFG.RIM) {
      const d = (W.prn - (CFG.R_OUT - CFG.RIM)) / CFG.RIM;
      W.pvr *= Math.exp(-d * CFG.RIM_K * dt);
    } else if (W.pvr < 0 && W.prn < CFG.R_IN + CFG.RIM) {
      const d = ((CFG.R_IN + CFG.RIM) - W.prn) / CFG.RIM;
      W.pvr *= Math.exp(-d * CFG.RIM_K * dt);
    }
    W.pvr = clamp(W.pvr, -CFG.VMAX, CFG.VMAX);
    W.prn += W.pvr * dt;
    if (W.prn < CFG.R_IN) { W.prn = CFG.R_IN; W.pvr = Math.abs(W.pvr) * 0.22; }
    if (W.prn > CFG.R_OUT) { W.prn = CFG.R_OUT; W.pvr = -Math.abs(W.pvr) * 0.22; }
    const om = Math.min(CFG.OM_BASE + CFG.OM_PER_LVL * (W.level - 1), CFG.OM_MAX);
    W.pa += om * dt;
    syncPlayerPos();
    // trail sampling
    W.trailT += dt;
    const step = 1 / CFG.TRAIL_HZ;
    while (W.trailT >= step) {
      W.trailT -= step;
      W.trail.push({ x: W.px, y: W.py });
      if (W.trail.length > CFG.TRAIL_N) W.trail.shift();
    }
  }

  function updateSparks(dt) {
    for (const s of W.sparks) {
      if (!s.alive) {
        s.respawn -= dt;
        if (s.respawn <= 0) {
          // reuse the slot
          s.a = W.pa + (Math.random() < 0.85 ? 1 : -1) * rand(0.8, 2.6);
          s.rn = rand(0.22, 0.9);
          s.life = s.maxLife = rand(...CFG.SPARK_LIFE);
          s.phase = rand(0, TAU);
          s.alive = true;
        }
        continue;
      }
      s.life -= dt;
      if (s.life <= 0) {
        s.alive = false;
        s.respawn = rand(0.6, 1.4);
        const x = Math.cos(s.a) * s.rn, y = Math.sin(s.a) * s.rn;
        burst(x, y, 6, 0.18, 'dim', [0.3, 0.6]);
        breakChain();
      }
    }
    W.spawnT -= dt;
    if (W.spawnT <= 0) { W.spawnT = rand(0.4, 0.9); maintainSparks(); }
  }

  function updateShards(dt) {
    for (const h of W.shards) {
      h.a += h.om * dt;
      h.baseRn += h.drift * dt;                 // crawl outward through every orbit
      if (h.baseRn > 0.95) {                    // recycle at the rim, never on top of the player
        h.baseRn = rand(0.2, 0.45);
        h.a = rand(0, TAU);
        if (Math.abs(norm(h.a - W.pa)) < 1.3) h.a = norm(h.a + 2.2);
        h.drift = rand(0.015, 0.035);
      }
      h.rn = h.baseRn + Math.sin(W.t * h.bW + h.bPh) * h.bAmp;
      h.spin += h.spinV * dt;
    }
  }

  function updateParticles(dt) {
    const drag = Math.exp(-2.2 * dt);
    for (let i = W.parts.length - 1; i >= 0; i--) {
      const p = W.parts[i];
      p.life -= dt;
      if (p.life <= 0) { W.parts[i] = W.parts[W.parts.length - 1]; W.parts.pop(); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.vx *= drag; p.vy *= drag;
    }
    for (const d of W.dust) {
      d.x += d.vx * dt; d.y += d.vy * dt;
      const r2 = d.x * d.x + d.y * d.y;
      if (r2 > 1.9) { // wrap far dust back in
        const a = rand(0, TAU), r = rand(0.1, 0.5);
        d.x = Math.cos(a) * r; d.y = Math.sin(a) * r;
      }
    }
  }

  function updateRings(dt) {
    for (let i = W.rings.length - 1; i >= 0; i--) {
      const r = W.rings[i];
      r.rn += r.v * dt;
      r.t += dt;
      if (r.rn > r.maxRn) { W.rings.splice(i, 1); }
    }
  }

  function checkCollisions() {
    const p2 = { x: W.px, y: W.py };
    // sparks
    for (const s of W.sparks) {
      if (!s.alive) continue;
      const dx = Math.cos(s.a) * s.rn - p2.x, dy = Math.sin(s.a) * s.rn - p2.y;
      if (dx * dx + dy * dy < CFG.COLLECT * CFG.COLLECT) collect(s);
    }
    // shards
    if (W.mode === 'playing' && !W.ghost && W.invuln <= 0) {
      for (const h of W.shards) {
        const dx = Math.cos(h.a) * h.rn - p2.x, dy = Math.sin(h.a) * h.rn - p2.y;
        const rr = h.size + CFG.PLAYER_R;
        if (dx * dx + dy * dy < rr * rr) { hitPlayer(); break; }
      }
    }
  }

  // ---------- attract-mode AI ----------

  function aiThink(dt) {
    W.aiT -= dt;
    if (W.aiT > 0) return;
    W.aiT = 0.11;
    let target = 0.55;
    // seek the most reachable spark ahead
    let bestScore = 1e9, bs = null;
    for (const s of W.sparks) {
      if (!s.alive) continue;
      const da = norm(s.a - W.pa);           // positive = ahead (orbit is counter-clockwise)
      if (da < -0.15 || da > 1.6) continue;
      const cost = da * 1.6 + Math.abs(s.rn - W.prn) * 2.2 - s.life * 0.02;
      if (cost < bestScore) { bestScore = cost; bs = s; }
    }
    if (bs) target = bs.rn;
    // dodge shards that sit on the route
    for (const h of W.shards) {
      const da = norm(h.a - W.pa);
      if (da > -0.15 && da < 0.9 && Math.abs(h.rn - target) < h.size + 0.14) {
        target = h.rn > 0.55 ? h.rn - 0.4 : h.rn + 0.4;
      }
    }
    target = clamp(target, CFG.R_IN + 0.02, CFG.R_OUT - 0.02);
    if (W.prn > target + 0.02) W.hold = true;
    else if (W.prn < target - 0.02) W.hold = false;
  }

  // ---------- main update ----------

  W.update = function (dt) {
    W.t += dt;

    if (W.mode === 'over') {
      // the void keeps breathing behind the result screen
      W.overT += dt;
      W.trailFade = Math.max(0, W.trailFade - dt * 0.9);   // ribbon fades out, never freezes
      updateShards(dt); updateParticles(dt); updateRings(dt);
      W.shake *= Math.exp(-5 * dt);
      W.flash *= Math.exp(-3 * dt);
      return;
    }

    // star beat + shockwave rings
    W.beatPeriod = Math.max(CFG.BEAT[0], CFG.BEAT[1] - (W.level - 1) * 0.09);
    W.beatT += dt;
    if (W.beatT >= W.beatPeriod) {
      W.beatT -= W.beatPeriod;
      // The per-beat ripple is a band of light, not a drawn circle (soft ring),
      // and only in a real run: in attract it swept through the wordmark and
      // the type stack (art direction 04, finding 1). The star's own pulse
      // (corona + halo bloom) still breathes in every mode.
      // Not in OD: the gold corona already carries the beat there, and the soft
      // gold band stacked on it read as a muddy tan bubble (art direction 05).
      // One breath live at a time (art direction 06, top-3 #1): the ripple's
      // ~2.4 s life outlasts the beat period, so beats used to stack into
      // concentric rings on the corona. Round 07 (top-3 #1): peak alpha cut
      // 1.4 → 0.85 — with the wider, later, cyan-white band in render.js the
      // breath reads as light leaving the star, never a rim.
      if (W.mode === 'playing' && W.od <= 0 && !W.rings.some(r => r.soft)) {
        ring(0.1, 0.4, 1.06, 'breath', 2.4, 0.85, true);
      }
    }

    if (W.ghost) aiThink(dt);
    updatePlayer(dt);
    if (W.invuln > 0) W.invuln -= dt;
    if (W.od > 0) {
      W.od -= dt;
      if (W.od <= 0) { W.od = 0; hooks.onOdEnd?.(); }
    }

    updateSparks(dt);
    updateShards(dt);
    checkCollisions();
    updateParticles(dt);
    updateRings(dt);

    W.shake *= Math.exp(-6 * dt);
    W.flash *= Math.exp(-4 * dt);
  };

  W.reset(false);
  return W;
}