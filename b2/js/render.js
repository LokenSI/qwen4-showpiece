// PERIHELION — renderer. Canvas 2D, additive glow via pre-rendered sprites.
// Screen space = CSS pixels; ctx is pre-scaled by DPR.

import { W, SUN, LAUNCHER, SPEED_MIN, SPEED_MAX, simulatePath, snapPlanetAngles } from './world.js';
import { glowSprite, planetSprite, nebulaSprite, hexA, mixHex } from './sprites.js';

const TRAIL_A = '#6ff3ff';   // cyan at low chain
const TRAIL_B = '#ffd76a';   // gold at high chain

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let cw = 0, ch = 0, dpr = 1;
  const view = { s: 1, ox: 0, oy: 0 };

  // background layers
  let bgCanvas = null, vigCanvas = null, bandCanvas = null;
  let stars = [];           // {x,y,r,base,sp,ph}
  const NEB = [
    { color: '#3a2a6e', fx: 0.2, fy: 0.28, fs: 0.62, drift: 0.05 },
    { color: '#14465a', fx: 0.82, fy: 0.62, fs: 0.55, drift: 0.037 },
    { color: '#5a2440', fx: 0.55, fy: 0.12, fs: 0.45, drift: 0.065 },
  ];

  // aim preview buffer: up to 1080 path points (2 floats each) + slack
  const previewBuf = new Float32Array(2400);
  const aimStats = { minD: new Float32Array(16), bestStep: new Int32Array(16), crashed: 0, hitJ: -1, crashStep: -1, endX: 0, endY: 0 };
  const PREVIEW_STEPS = 1080;   // 1080 * (1/240) = 4.5 s of flight previewed

  // dust motes (procedural, no state)
  const dust = [];
  for (let i = 0; i < 34; i++) {
    dust.push({
      x: Math.random() * 1200 - 100, y: Math.random() * 1200 - 100,
      sp: 3 + Math.random() * 7, sz: 0.6 + Math.random() * 1.4,
      a: 0.05 + Math.random() * 0.12, ph: Math.random() * 7,
    });
  }

  function resize(w, h, newDpr) {
    cw = w; ch = h; dpr = newDpr;
    view.ch = ch;   // QA12: fx popups fade in the lockup band too (fx.js)
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';

    // portrait phones: compose, don't letterbox (QA04). Scale the system up so
    // it fills the tall frame, anchor the launcher in the lower-left thumb zone
    // above the hint row, and let the widest orbits bleed off the right edge
    // instead of leaving dead bands above and below the world.
    const portrait = h > w * 1.15;
    if (portrait) {
      // QA10: widen the content window (760 vs 640 world units) so the sun sits
      // near the optical centre instead of two-thirds across, with the launcher
      // held at a 40px thumb margin and the widest orbits still bleeding off the
      // right edge. (QA06 had nudged the anchor 58→44; the remaining right-heaviness
      // needed a wider window, not another anchor nudge.)
      view.s = Math.min(w / 760, h / 1010);
      view.ox = Math.max(40 - LAUNCHER.x * view.s, w - 900 * view.s);
      view.oy = h - 180 - LAUNCHER.y * view.s;
    } else {
      view.s = Math.min(w / W, h / W);
      view.ox = (w - W * view.s) / 2;
      view.oy = (h - W * view.s) / 2;
    }

    // starfield in screen space
    const n = Math.max(90, Math.min(260, Math.round((w * h) / 8200)));
    stars = [];
    for (let i = 0; i < n; i++) {
      const layer = Math.random() < 0.62 ? 0 : 1;
      stars.push({
        x: Math.random() * w, y: Math.random() * h,
        r: layer === 0 ? 0.5 + Math.random() * 0.8 : 1 + Math.random() * 1.1,
        base: layer === 0 ? 0.18 + Math.random() * 0.3 : 0.35 + Math.random() * 0.45,
        sp: 0.4 + Math.random() * 1.6,
        ph: Math.random() * Math.PI * 2,
        layer,
      });
    }

    // cached background gradient
    bgCanvas = document.createElement('canvas');
    bgCanvas.width = Math.max(2, Math.round(w));
    bgCanvas.height = Math.max(2, Math.round(h));
    const bctx = bgCanvas.getContext('2d');
    const g = bctx.createLinearGradient(0, 0, w * 0.3, h);
    g.addColorStop(0, '#0a0f24');
    g.addColorStop(0.55, '#0b1026');
    g.addColorStop(1, '#070a1a');
    bctx.fillStyle = g;
    bctx.fillRect(0, 0, w, h);

    // vignette
    vigCanvas = document.createElement('canvas');
    vigCanvas.width = Math.max(2, Math.round(w));
    vigCanvas.height = Math.max(2, Math.round(h));
    const vctx = vigCanvas.getContext('2d');
    const vr = Math.hypot(w, h) / 2;
    const vg = vctx.createRadialGradient(w / 2, h / 2, vr * 0.42, w / 2, h / 2, vr);
    vg.addColorStop(0, 'rgba(3,5,14,0)');
    vg.addColorStop(1, 'rgba(3,5,14,0.55)');
    vctx.fillStyle = vg;
    vctx.fillRect(0, 0, w, h);

    // faint milky-way band with a dust of stars, pre-rendered once per resize
    bandCanvas = document.createElement('canvas');
    bandCanvas.width = Math.max(2, Math.round(w));
    bandCanvas.height = Math.max(2, Math.round(h));
    const kctx = bandCanvas.getContext('2d');
    kctx.translate(w / 2, h / 2);
    kctx.rotate(-0.42);
    const bandH = Math.max(150, h * 0.52);
    const bg2 = kctx.createLinearGradient(0, -bandH / 2, 0, bandH / 2);
    bg2.addColorStop(0, 'rgba(96,116,196,0)');
    bg2.addColorStop(0.35, 'rgba(96,116,196,0.05)');
    bg2.addColorStop(0.5, 'rgba(150,140,220,0.08)');
    bg2.addColorStop(0.65, 'rgba(96,116,196,0.05)');
    bg2.addColorStop(1, 'rgba(96,116,196,0)');
    kctx.fillStyle = bg2;
    kctx.fillRect(-w, -bandH / 2, w * 2, bandH);
    for (let i = 0; i < 110; i++) {
      kctx.globalAlpha = 0.04 + Math.random() * 0.09;
      kctx.fillStyle = '#ffffff';
      kctx.fillRect((Math.random() * 2 - 1) * w, (Math.random() * 2 - 1) * bandH * 0.42, 1, 1);
    }
    kctx.globalAlpha = 1;
  }

  function worldToScreen(x, y) {
    return [view.ox + x * view.s, view.oy + y * view.s];
  }

  // QA12 top 1: thin world lines — preview dots, graze ring, crash ×, trail
  // ribbon, probe head — fade out as they climb into the top of the viewport,
  // so nothing draws through the wordmark band. A trail or × crossing the type
  // is the one thing that makes a pristine poster look like a bug (QA12 r12).
  // Zero above 18% of viewport height, full strength below 34%.
  function lockFade(sy) {
    const f = (sy / ch - 0.18) / 0.16;
    return f <= 0 ? 0 : f >= 1 ? 1 : f;
  }

  function drawBackground(t, reduced, px, py) {
    ctx.drawImage(bgCanvas, 0, 0, cw, ch);
    // milky band, parallaxed half as much as the nebulae
    if (bandCanvas) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(bandCanvas, reduced ? 0 : px * 4, reduced ? 0 : py * 3, cw, ch);
      ctx.restore();
    }
    // nebulae, slow drift + parallax
    const m = Math.max(cw, ch);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < NEB.length; i++) {
      const nb = NEB[i];
      const dx = (reduced ? 0 : Math.sin(t * nb.drift + i * 2.1) * 14) + (reduced ? 0 : px * 9);
      const dy = (reduced ? 0 : Math.cos(t * nb.drift * 0.8 + i * 1.7) * 10) + (reduced ? 0 : py * 7);
      const size = m * nb.fs;
      ctx.globalAlpha = 0.5 + (reduced ? 0 : Math.sin(t * 0.11 + i) * 0.08);
      ctx.drawImage(nebulaSprite(nb.color), nb.fx * cw - size / 2 + dx, nb.fy * ch - size / 2 + dy, size, size);
    }
    ctx.restore();
    // stars, two parallax layers
    ctx.save();
    for (let i = 0; i < stars.length; i++) {
      const st = stars[i];
      const a = reduced ? st.base : st.base * (0.68 + 0.32 * Math.sin(t * st.sp + st.ph));
      ctx.globalAlpha = a;
      ctx.fillStyle = st.layer === 0 ? '#cdd6ff' : '#ffffff';
      const r = st.r;
      const ox = reduced ? 0 : px * (st.layer === 0 ? 4 : 9);
      const oy = reduced ? 0 : py * (st.layer === 0 ? 3 : 7);
      ctx.fillRect(st.x - r / 2 + ox, st.y - r / 2 + oy, r, r);
    }
    ctx.restore();
  }

  function drawDust(t, reduced) {
    ctx.save();
    ctx.fillStyle = '#9fb4ff';
    for (let i = 0; i < dust.length; i++) {
      const d = dust[i];
      const x = reduced ? d.x : ((d.x + t * d.sp) % 1300) - 150;
      const y = d.y + (reduced ? 0 : Math.sin(t * 0.3 + d.ph) * 8);
      const [sx, sy] = worldToScreen(x, y);
      if (sx < -10 || sx > cw + 10 || sy < -10 || sy > ch + 10) continue;
      ctx.globalAlpha = d.a;
      ctx.fillRect(sx, sy, d.sz * view.s * 2, d.sz * view.s * 2);
    }
    ctx.restore();
  }

  function drawSun(t, run, reduced) {
    const [sx, sy] = worldToScreen(SUN.x, SUN.y);
    const s = view.s;
    const pulse = reduced ? 0 : Math.sin(t * 1.2) * 0.05;   // slow ~5 s breath
    const esc = run.sunPulse * 0.35;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    // wide outer bloom: reads as a light source, not a smudge
    const gR0 = SUN.r * (7.4 + pulse * 2 + esc * 3) * s;
    ctx.globalAlpha = 0.2 + pulse * 0.5 + esc * 0.25;
    ctx.drawImage(glowSprite('#ff8c42'), sx - gR0, sy - gR0, gR0 * 2, gR0 * 2);
    // mid corona: tight and hot, not a screen-wide wash
    const gR = SUN.r * (4.6 + pulse * 2 + esc * 3) * s;
    ctx.globalAlpha = 0.5 + pulse + esc * 0.35;
    ctx.drawImage(glowSprite('#ffb347'), sx - gR, sy - gR, gR * 2, gR * 2);
    const gR2 = SUN.r * (2.5 + pulse + esc * 2) * s;
    ctx.globalAlpha = 0.8;
    ctx.drawImage(glowSprite('#fff3d6'), sx - gR2, sy - gR2, gR2 * 2, gR2 * 2);
    // anamorphic streak: a thin horizontal flare sells "light"
    ctx.save();
    ctx.translate(sx, sy);
    ctx.scale(1, 0.05);
    const gR3 = SUN.r * 8.5 * s;
    ctx.globalAlpha = 0.28 + pulse + esc * 0.3;
    ctx.drawImage(glowSprite('#ffd9a0'), -gR3, -gR3, gR3 * 2, gR3 * 2);
    ctx.restore();
    ctx.restore();
    // core disc
    const r = SUN.r * s;
    const g = ctx.createRadialGradient(sx - r * 0.2, sy - r * 0.2, r * 0.1, sx, sy, r);
    g.addColorStop(0, '#fffdf2');
    g.addColorStop(0.55, '#ffe9a8');
    g.addColorStop(1, '#ff9d3c');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawPlanets(t, run) {
    const s = view.s;
    const ps = run.planets;
    // orbit rings
    ctx.save();
    ctx.strokeStyle = 'rgba(160,180,255,0.09)';
    ctx.lineWidth = 1;
    for (let i = 0; i < ps.length; i++) {
      const p = ps[i];
      const [cx, cy] = worldToScreen(SUN.x, SUN.y);
      ctx.beginPath();
      ctx.arc(cx, cy, p.orbitR * s, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    // bodies
    for (let i = 0; i < ps.length; i++) {
      const p = ps[i];
      const [px, py] = worldToScreen(p.x, p.y);
      const r = p.r * s;
      // halo
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const halo = glowSprite(p.color);
      const hr = r * (3.1 + p.pulse * 2.2);
      ctx.globalAlpha = 0.22 + p.pulse * 0.6;
      ctx.drawImage(halo, px - hr, py - hr, hr * 2, hr * 2);
      ctx.restore();
      // disc, rotated so the shaded limb faces away from the sun
      const spr = planetSprite(p.color);
      const dr = r * (1 + p.pulse * 0.22);
      // sprite light comes from upper-left (-2.356 rad); aim it at the sun
      const rot = Math.atan2(SUN.y - p.y, SUN.x - p.x) + 2.356;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rot);
      ctx.drawImage(spr, -dr, -dr, dr * 2, dr * 2);
      ctx.restore();
      // faint gravity-well ring: shows the score band around the planet
      ctx.save();
      ctx.strokeStyle = hexA(p.color, 0.14);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(px, py, r * 2.6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      // score pulse ring
      if (p.pulse > 0.02) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = hexA(p.color, p.pulse * 0.85);
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(px, py, r * (1.4 + (1 - p.pulse) * 3.2), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  function drawLauncher(t, run, reduced) {
    const [lx, ly] = worldToScreen(LAUNCHER.x, LAUNCHER.y);
    const ready = run.probe.state === 'ready';
    const s = view.s;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    // pad glow — a slow idle breath when the probe is not ready, so the launcher
    // never reads as a faint smudge between shots (QA04)
    const breath = reduced ? 0 : Math.sin(t * 1.6);
    const g = glowSprite('#6ff3ff');
    const gr = 26 * s * (ready ? 1 + (reduced ? 0 : Math.sin(t * 3) * 0.12) : 0.6 + breath * 0.06);
    ctx.globalAlpha = ready ? 0.5 : 0.2 + breath * 0.07;
    ctx.drawImage(g, lx - gr, ly - gr, gr * 2, gr * 2);
    ctx.restore();
    // rings
    ctx.save();
    ctx.strokeStyle = 'rgba(111,243,255,' + (ready ? 0.85 : 0.3 + breath * 0.12).toFixed(3) + ')';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(lx, ly, 13 * s, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = ready ? 0.5 : 0.3 + breath * 0.12;
    ctx.beginPath();
    ctx.arc(lx, ly, 19 * s, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawAim(run, aim, t) {
    if (!aim || !aim.active) { window.__preview = null; return; }
    if (run.probe.state !== 'ready') { window.__preview = null; return; }
    const s = view.s;
    const [lx, ly] = worldToScreen(LAUNCHER.x, LAUNCHER.y);
    const { angle, power } = aim;

    // trajectory preview: the real integrator, so the curve IS the physics
    const np = run.planets.length;
    aimStats.minD.fill(1e9, 0, np);
    const sp = SPEED_MIN + (SPEED_MAX - SPEED_MIN) * power;
    const n = simulatePath(
      run, LAUNCHER.x, LAUNCHER.y,
      Math.cos(angle) * sp, Math.sin(angle) * sp,
      previewBuf, PREVIEW_STEPS, aimStats
    );
    // QA08: remember the world + aim this drawn curve promises, so onUp can
    // restore the world to this exact draw and fly the promise it shows.
    run.aimSnap = snapPlanetAngles(run, run.aimSnap);
    if (!run.aimSnapAim) run.aimSnapAim = { angle: 0, power: 0 };
    run.aimSnapAim.angle = angle;
    run.aimSnapAim.power = power;
    const pts = n >> 1;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = '#6ff3ff';
    const step = 6;
    for (let i = 2; i < pts; i += step) {
      const k = i / pts;
      // QA04: keep the line alive to its end marker — flat brightness for the
      // whole path, fading only the last few dots.
      // QA06: raise the floor (0.34→0.42) and stop the far-half dots shrinking
      // away, so the curve stays readable all the way to its payoff markers.
      const fade = k > 0.86 ? (1 - k) / 0.14 : 1;
      const py = view.oy + previewBuf[i * 2 + 1] * s;
      const lf = lockFade(py);
      if (lf <= 0.02) continue;
      ctx.globalAlpha = (0.42 + 0.24 * (1 - k) * (1 - k)) * fade * lf;
      const r = Math.max(1.15, (2.8 - k * 1.1) * s);
      ctx.beginPath();
      ctx.arc(view.ox + previewBuf[i * 2] * s, py, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // first planet the path would graze: ghost ring + what it pays.
    // QA05: never promise a payout on a planet the path dies on, and draw the
    // ring where the planet WILL BE at closest approach — planets orbit at
    // arcade speed, so a ring at their current position decays out of the
    // graze window before the probe arrives.
    // QA07: the ring is a payout promise — only ring a planet whose closest
    // approach happens BEFORE the path dies, or the player is promised a graze
    // the flight can never collect (ring beyond the crash point).
    const endStep = aimStats.crashed ? aimStats.crashStep : PREVIEW_STEPS;
    let gi = -1;
    for (let j = 0; j < np; j++) {
      if (j === aimStats.hitJ) continue;
      if (aimStats.bestStep[j] >= endStep) continue;
      if (aimStats.minD[j] < run.planets[j].r * 2.6) { gi = j; break; }
    }
    // debug hook for QA: what the preview promises (crashed 0-3, hitJ, gi).
    // QA08: mutated in place every aim frame, so __lastPromise always holds
    // exactly what the player was last shown when they let go.
    const lp = window.__lastPromise ||
      (window.__lastPromise = { crashed: 0, hitJ: -1, gi: -1, crashStep: -1, giStep: -1 });
    lp.crashed = aimStats.crashed; lp.hitJ = aimStats.hitJ; lp.gi = gi;
    lp.crashStep = aimStats.crashStep; lp.giStep = gi >= 0 ? aimStats.bestStep[gi] : -1;
    window.__preview = lp;
    if (gi >= 0) {
      const gp = run.planets[gi];
      const gt = (aimStats.bestStep[gi] + 1) / 240;   // sim time of closest approach
      const ga = gp.a + gp.w * run.speedScale * gt;
      const gpx = SUN.x + Math.cos(ga) * gp.orbitR;
      const gpy = SUN.y + Math.sin(ga) * gp.orbitR;
      const [gcx, gcy] = worldToScreen(gpx, gpy);
      const lf = lockFade(gcy);   // QA12: promise markers stay out of the lockup
      ctx.globalAlpha = (0.68 + 0.22 * Math.sin(t * 5)) * lf;
      ctx.strokeStyle = gp.color;
      ctx.lineWidth = Math.max(1.4, 2.2 * s);
      ctx.beginPath();
      ctx.arc(gcx, gcy, gp.r * 2.6 * s, 0, Math.PI * 2);
      ctx.stroke();
      // anchor the payout label to the top of the ghost ring: never collides
      // with the crash ×, which always sits inside the body (QA03). Larger and
      // warm-glowing so the promise reads at a glance (QA04).
      ctx.globalAlpha = lf;
      ctx.fillStyle = gp.color;
      ctx.font = '700 ' + Math.max(12, 15 * s) + 'px ui-sans-serif, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.shadowColor = 'rgba(255, 215, 106, 0.75)';
      ctx.shadowBlur = 10 * s;
      ctx.fillText('+' + (100 * run.mult), gcx, gcy - gp.r * 2.6 * s - 9 * s);
      ctx.shadowBlur = 0;
    }

    // crash marker: where the path dies — glow + larger, brighter × (QA04).
    // QA06: arms ×1.5, heavier stroke, brighter and wider glow so the death
    // point reads as loudly as the graze ring already does.
    if (aimStats.crashed === 1 || aimStats.crashed === 2) {
      const [ex, ey] = worldToScreen(aimStats.endX, aimStats.endY);
      const lf = lockFade(ey);   // QA12: the death × must not sit on the tagline
      if (lf > 0.02) {
        ctx.save();
        ctx.globalAlpha = 0.72 * lf;
        const cg = glowSprite('#ff7e67');
        const cr = 25 * s;
        ctx.drawImage(cg, ex - cr, ey - cr, cr * 2, cr * 2);
        ctx.restore();
        ctx.globalAlpha = lf;
        ctx.strokeStyle = '#ffa58f';
        ctx.lineWidth = Math.max(2.2, 3.4 * s);
        const q = 11 * s;
        ctx.beginPath();
        ctx.moveTo(ex - q, ey - q); ctx.lineTo(ex + q, ey + q);
        ctx.moveTo(ex + q, ey - q); ctx.lineTo(ex - q, ey + q);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }
    ctx.restore();

    // direction arrow
    const alen = (26 + power * 46) * s;
    const ax = lx + Math.cos(angle) * alen;
    const ay = ly + Math.sin(angle) * alen;
    ctx.save();
    ctx.strokeStyle = 'rgba(111,243,255,0.9)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(lx + Math.cos(angle) * 20 * s, ly + Math.sin(angle) * 20 * s);
    ctx.lineTo(ax, ay);
    ctx.stroke();
    // head
    const ha = 0.42;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(ax - Math.cos(angle - ha) * 9 * s, ay - Math.sin(angle - ha) * 9 * s);
    ctx.moveTo(ax, ay);
    ctx.lineTo(ax - Math.cos(angle + ha) * 9 * s, ay - Math.sin(angle + ha) * 9 * s);
    ctx.stroke();
    ctx.restore();

    // charge ring: turns gold once the shot can escape the sun
    const dSun = Math.hypot(LAUNCHER.x - SUN.x, LAUNCHER.y - SUN.y);
    const pEsc = (Math.sqrt((2 * SUN.mass) / dSun) - SPEED_MIN) / (SPEED_MAX - SPEED_MIN);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = power >= pEsc ? '#ffd76a' : '#6ff3ff';
    ctx.lineWidth = Math.max(1.6, 2.2 * s);
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.arc(lx, ly, 24 * s, -Math.PI / 2, -Math.PI / 2 + Math.max(0.02, power) * Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawProbe(run, t, reduced) {
    const pr = run.probe;
    const s = view.s;
    if (pr.state === 'ready') {
      const [px, py] = worldToScreen(pr.x, pr.y);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = glowSprite('#bff8ff');
      const r = 9 * s * (reduced ? 1 : 1 + Math.sin(t * 5) * 0.15);
      ctx.globalAlpha = 0.95;
      ctx.drawImage(g, px - r, py - r, r * 2, r * 2);
      ctx.restore();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(px, py, Math.max(1.6, 3 * s), 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    if (pr.state === 'gone') return;

    // trail ribbon: persists (fading) for ~0.9 s after the probe resolves
    const fadeK = pr.state === 'dead' ? Math.min(1, run.reloadT / 0.9) : 1;
    const multK = pr.state === 'dead' ? (pr.deadMult || 1) : run.mult;
    const trailK = Math.min(1, (multK - 1) / 8);
    const trailCol = mixHex(TRAIL_A, TRAIL_B, trailK);
    const count = pr.trailCount;
    if (count > 1 && fadeK > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      ctx.strokeStyle = trailCol;
      let prevX = 0, prevY = 0;
      const start = (pr.trailHead - count + 120) % 120;
      for (let i = 0; i < count; i++) {
        const idx = (start + i) % 120;
        const x = view.ox + pr.trail[idx * 2] * s;
        const y = view.oy + pr.trail[idx * 2 + 1] * s;
        if (i > 0) {
          const k = i / count;
          const lf = lockFade(y);   // QA12: trail fades before the wordmark band
          ctx.globalAlpha = (0.55 * k * k + 0.05) * fadeK * lf;
          if (lf > 0.02) {
            ctx.lineWidth = Math.max(0.8, (1 + k * 4.6) * s);
            ctx.beginPath();
            ctx.moveTo(prevX, prevY);
            ctx.lineTo(x, y);
            ctx.stroke();
          }
        }
        prevX = x; prevY = y;
      }
      ctx.restore();
    }
    // head: bloomed, only while flying
    if (pr.state === 'flying') {
      const [px, py] = worldToScreen(pr.x, pr.y);
      const lf = lockFade(py);   // QA12: head glow fades with the trail
      if (lf > 0.02) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const g = glowSprite(trailK > 0.66 ? TRAIL_B : TRAIL_A);
        const r = 16 * s;
        ctx.globalAlpha = 0.9 * lf;
        ctx.drawImage(g, px - r, py - r, r * 2, r * 2);
        ctx.restore();
        ctx.globalAlpha = lf;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(px, py, Math.max(2, 3.6 * s), 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
  }

  function draw(run, fx, opts) {
    const { t, aim, reduced, par } = opts;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawBackground(t, reduced, par ? par.x : 0, par ? par.y : 0);
    drawDust(t, reduced);

    // world layer with shake
    ctx.save();
    ctx.translate(fx.shakeX, fx.shakeY);
    drawSun(t, run, reduced);
    drawPlanets(t, run);
    if (opts.state !== 'gameover') drawLauncher(t, run, reduced);
    drawAim(run, aim, t);
    drawProbe(run, t, reduced);
    fx.draw(ctx, view);
    ctx.restore();

    // eclipse scrim: dims the star and its corona so pause / game-over text
    // stays legible no matter where the sun sits on screen
    if (opts.state === 'gameover' || opts.paused) {
      const sx = view.ox + SUN.x * view.s;
      const sy = view.oy + SUN.y * view.s;
      const R = Math.max(240, Math.min(cw, ch) * 0.44);
      const eg = ctx.createRadialGradient(sx, sy, 0, sx, sy, R);
      // game-over reads as aftermath, not a blank wall (QA04): the system stays
      // visible through a lighter scrim; pause keeps the heavy eclipse
      const go = opts.state === 'gameover';
      eg.addColorStop(0, go ? 'rgba(7, 10, 26, 0.6)' : 'rgba(7, 10, 26, 0.9)');
      eg.addColorStop(0.55, go ? 'rgba(7, 10, 26, 0.4)' : 'rgba(7, 10, 26, 0.74)');
      eg.addColorStop(1, 'rgba(7, 10, 26, 0)');
      ctx.fillStyle = eg;
      ctx.fillRect(0, 0, cw, ch);
    }

    // attract: shade the top band so orbiting planets never cross the wordmark
    // looking accidental (QA03). This canvas band is the only title scrim — the
    // DOM veil was removed in QA04 because it desaturated the sun at 50%/50%.
    if (opts.state === 'attract') {
      const bh = ch * 0.4;
      const tg = ctx.createLinearGradient(0, 0, 0, bh);
      tg.addColorStop(0, 'rgba(7, 10, 26, 0.74)');
      tg.addColorStop(0.55, 'rgba(7, 10, 26, 0.42)');
      tg.addColorStop(1, 'rgba(7, 10, 26, 0)');
      ctx.fillStyle = tg;
      ctx.fillRect(0, 0, cw, bh);
    }

    // flash
    if (fx.flashA > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = fx.flashA;
      ctx.fillStyle = fx.flashCol;
      ctx.fillRect(0, 0, cw, ch);
      ctx.restore();
    }
    // vignette
    ctx.drawImage(vigCanvas, 0, 0, cw, ch);
  }

  return { resize, draw, view, worldToScreen };
}