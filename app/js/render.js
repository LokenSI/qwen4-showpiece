// PERIHELION — renderer. Canvas 2D, additive glow via pre-rendered sprites.
// Screen space = CSS pixels; ctx is pre-scaled by DPR.

import { W, SUN, LAUNCHER, simulatePath } from './world.js';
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

  // aim preview buffer
  const previewBuf = new Float32Array(760 * 2);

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
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';

    // portrait phones: crop the world box horizontally so the system fills the screen
    const portrait = h > w * 1.15;
    const boxW = portrait ? 780 : W;
    view.s = Math.min(w / boxW, h / W);
    view.ox = (w - W * view.s) / 2 + (portrait ? 10 : 0);
    view.oy = portrait ? h * 0.46 - 470 * view.s : (h - W * view.s) / 2;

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
    const pulse = reduced ? 0 : Math.sin(t * 1.6) * 0.04;
    const esc = run.sunPulse * 0.35;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    // corona: tight and hot, not a screen-wide wash
    const gR = SUN.r * (4.6 + pulse * 2 + esc * 3) * s;
    ctx.globalAlpha = 0.6;
    ctx.drawImage(glowSprite('#ffb347'), sx - gR, sy - gR, gR * 2, gR * 2);
    const gR2 = SUN.r * (2.5 + pulse + esc * 2) * s;
    ctx.globalAlpha = 0.8;
    ctx.drawImage(glowSprite('#fff3d6'), sx - gR2, sy - gR2, gR2 * 2, gR2 * 2);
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
      const hr = r * (3.1 + p.pulse * 1.6);
      ctx.globalAlpha = 0.22 + p.pulse * 0.5;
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
        ctx.strokeStyle = hexA(p.color, p.pulse * 0.7);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(px, py, r * (1.5 + (1 - p.pulse) * 2.4), 0, Math.PI * 2);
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
    // pad glow
    const g = glowSprite('#6ff3ff');
    const gr = 26 * s * (ready ? 1 + (reduced ? 0 : Math.sin(t * 3) * 0.12) : 0.6);
    ctx.globalAlpha = ready ? 0.5 : 0.18;
    ctx.drawImage(g, lx - gr, ly - gr, gr * 2, gr * 2);
    ctx.restore();
    // rings
    ctx.save();
    ctx.strokeStyle = ready ? 'rgba(111,243,255,0.85)' : 'rgba(111,243,255,0.25)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(lx, ly, 13 * s, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.arc(lx, ly, 19 * s, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawAim(run, aim, t) {
    if (!aim || !aim.active) return;
    if (run.probe.state !== 'ready') return;
    const s = view.s;
    const [lx, ly] = worldToScreen(LAUNCHER.x, LAUNCHER.y);
    const { angle, power } = aim;

    // trajectory preview
    const sp = 130 + (300 - 130) * power;
    const n = simulatePath(
      run, LAUNCHER.x, LAUNCHER.y,
      Math.cos(angle) * sp, Math.sin(angle) * sp,
      previewBuf, 720, null
    );
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = '#6ff3ff';
    const step = 7;
    for (let i = 2; i < n; i += step) {
      const k = i / n;
      ctx.globalAlpha = 0.5 * (1 - k * 0.85);
      const r = Math.max(0.8, (2.4 - k * 1.4) * s);
      ctx.beginPath();
      ctx.arc(view.ox + previewBuf[i * 2] * s, view.oy + previewBuf[i * 2 + 1] * s, r, 0, Math.PI * 2);
      ctx.fill();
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
    if (pr.state !== 'flying') return;

    // trail ribbon
    const trailK = Math.min(1, (run.mult - 1) / 8);
    const trailCol = mixHex(TRAIL_A, TRAIL_B, trailK);
    const count = pr.trailCount;
    if (count > 1) {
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
          ctx.globalAlpha = 0.42 * k * k + 0.04;
          ctx.lineWidth = Math.max(0.7, (0.8 + k * 3.6) * s);
          ctx.beginPath();
          ctx.moveTo(prevX, prevY);
          ctx.lineTo(x, y);
          ctx.stroke();
        }
        prevX = x; prevY = y;
      }
      ctx.restore();
    }
    // head
    const [px, py] = worldToScreen(pr.x, pr.y);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = glowSprite(TRAIL_A);
    const r = 13 * s;
    ctx.globalAlpha = 0.9;
    ctx.drawImage(g, px - r, py - r, r * 2, r * 2);
    ctx.restore();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(px, py, Math.max(1.8, 3.4 * s), 0, Math.PI * 2);
    ctx.fill();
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