// Effects: pooled particles, floating score popups, screen shake, hit-stop, flash.
// Everything is world-space except the flash; the renderer draws via fx.draw(ctx, view).

import { glowSprite } from './sprites.js';

const P_MAX = 600;
const T_MAX = 24;

export function createFx(reduced) {
  const fx = {
    reduced,
    // particles
    px: new Float32Array(P_MAX), py: new Float32Array(P_MAX),
    pvx: new Float32Array(P_MAX), pvy: new Float32Array(P_MAX),
    pt: new Float32Array(P_MAX), pttl: new Float32Array(P_MAX),
    psize: new Float32Array(P_MAX), pdrag: new Float32Array(P_MAX),
    pgrav: new Float32Array(P_MAX),
    pcol: new Array(P_MAX).fill('#fff'),
    pCount: 0,
    // popups
    tx: new Float32Array(T_MAX), ty: new Float32Array(T_MAX),
    tt: new Float32Array(T_MAX), ttl: new Float32Array(T_MAX),
    ttext: new Array(T_MAX).fill(''), tcol: new Array(T_MAX).fill('#fff'),
    tsize: new Float32Array(T_MAX),
    tCount: 0,
    // shake / hitstop / flash
    shakeAmp: 0, shakeX: 0, shakeY: 0,
    hitstopT: 0,
    flashA: 0, flashCol: '#ffffff',
    time: 0,
  };

  const countMul = reduced ? 0.4 : 1;

  fx.burst = function (x, y, opt) {
    const n = Math.round((opt.count || 12) * countMul);
    for (let i = 0; i < n; i++) {
      if (fx.pCount >= P_MAX) break;
      const k = fx.pCount++;
      const a = opt.angle !== undefined
        ? opt.angle + (Math.random() - 0.5) * (opt.spread || Math.PI * 2)
        : Math.random() * Math.PI * 2;
      const sp = (opt.speed || 90) * (0.35 + Math.random() * 0.9);
      fx.px[k] = x + (Math.random() - 0.5) * (opt.jitter || 4);
      fx.py[k] = y + (Math.random() - 0.5) * (opt.jitter || 4);
      fx.pvx[k] = Math.cos(a) * sp;
      fx.pvy[k] = Math.sin(a) * sp;
      fx.pt[k] = 0;
      fx.pttl[k] = (opt.ttl || 0.7) * (0.6 + Math.random() * 0.7);
      fx.psize[k] = (opt.size || 10) * (0.6 + Math.random() * 0.8);
      fx.pdrag[k] = opt.drag !== undefined ? opt.drag : 2.2;
      fx.pgrav[k] = opt.grav || 0;
      fx.pcol[k] = opt.colors ? opt.colors[(Math.random() * opt.colors.length) | 0] : (opt.color || '#6ff3ff');
    }
  };

  fx.ring = function (x, y, color, radius, count = 16) {
    const n = Math.round(count * countMul);
    for (let i = 0; i < n; i++) {
      if (fx.pCount >= P_MAX) break;
      const k = fx.pCount++;
      const a = (i / n) * Math.PI * 2;
      const sp = radius * (2.2 + Math.random() * 0.6);
      fx.px[k] = x + Math.cos(a) * radius * 0.4;
      fx.py[k] = y + Math.sin(a) * radius * 0.4;
      fx.pvx[k] = Math.cos(a) * sp;
      fx.pvy[k] = Math.sin(a) * sp;
      fx.pt[k] = 0;
      fx.pttl[k] = 0.55 + Math.random() * 0.3;
      fx.psize[k] = 7 + Math.random() * 5;
      fx.pdrag[k] = 3.2;
      fx.pgrav[k] = 0;
      fx.pcol[k] = color;
    }
  };

  fx.popText = function (x, y, text, color, size = 20) {
    if (fx.reduced && fx.tCount > 6) return;
    let k;
    if (fx.tCount < T_MAX) k = fx.tCount++;
    else k = (Math.random() * T_MAX) | 0;   // recycle oldest-ish
    fx.tx[k] = x; fx.ty[k] = y;
    fx.tt[k] = 0; fx.ttl[k] = 1.0;
    fx.ttext[k] = text; fx.tcol[k] = color; fx.tsize[k] = size;
  };

  fx.shake = function (amount) {
    if (fx.reduced) return;
    fx.shakeAmp = Math.min(22, fx.shakeAmp + amount);
  };

  fx.hitstop = function (sec) {
    if (fx.reduced) return;
    fx.hitstopT = Math.max(fx.hitstopT, sec);
  };

  fx.flash = function (alpha, color) {
    if (fx.reduced) return;
    fx.flashA = Math.max(fx.flashA, alpha);
    fx.flashCol = color || '#ffffff';
  };

  // QA06: expanding shockwave ring + brief radial pulse at one world point.
  // Localizes the crash blowout at the impact instead of washing the whole
  // frame grey (the old full-screen flash lifted the navy everywhere).
  const S_MAX = 8;
  const shocks = [];
  fx.shock = function (x, y, color, radius) {
    if (shocks.length >= S_MAX) shocks.shift();
    shocks.push({ x, y, color, r: radius, t: 0, ttl: 0.75 });
  };

  fx.clear = function () {
    fx.pCount = 0; fx.tCount = 0;
    fx.shakeAmp = 0; fx.hitstopT = 0; fx.flashA = 0;
    shocks.length = 0;
  };

  fx.update = function (dt) {
    fx.time += dt;
    // particles
    let i = 0;
    while (i < fx.pCount) {
      fx.pt[i] += dt;
      if (fx.pt[i] >= fx.pttl[i]) {
        // swap-remove
        const j = --fx.pCount;
        fx.px[i] = fx.px[j]; fx.py[i] = fx.py[j];
        fx.pvx[i] = fx.pvx[j]; fx.pvy[i] = fx.pvy[j];
        fx.pt[i] = fx.pt[j]; fx.pttl[i] = fx.pttl[j];
        fx.psize[i] = fx.psize[j]; fx.pdrag[i] = fx.pdrag[j];
        fx.pgrav[i] = fx.pgrav[j]; fx.pcol[i] = fx.pcol[j];
        continue;
      }
      const drag = Math.exp(-fx.pdrag[i] * dt);
      fx.pvx[i] *= drag;
      fx.pvy[i] = fx.pvy[i] * drag + fx.pgrav[i] * dt;
      fx.px[i] += fx.pvx[i] * dt;
      fx.py[i] += fx.pvy[i] * dt;
      i++;
    }
    // popups
    i = 0;
    while (i < fx.tCount) {
      fx.tt[i] += dt;
      if (fx.tt[i] >= fx.ttl[i]) {
        const j = --fx.tCount;
        if (j !== i) {
          fx.tx[i] = fx.tx[j]; fx.ty[i] = fx.ty[j];
          fx.tt[i] = fx.tt[j]; fx.ttl[i] = fx.ttl[j];
          fx.ttext[i] = fx.ttext[j]; fx.tcol[i] = fx.tcol[j];
          fx.tsize[i] = fx.tsize[j];
        }
        continue;
      }
      i++;
    }
    // shake decay
    fx.shakeAmp *= Math.exp(-6.5 * dt);
    if (fx.shakeAmp < 0.15) fx.shakeAmp = 0;
    if (fx.shakeAmp > 0) {
      const a = Math.random() * Math.PI * 2;
      fx.shakeX = Math.cos(a) * fx.shakeAmp;
      fx.shakeY = Math.sin(a) * fx.shakeAmp;
    } else { fx.shakeX = fx.shakeY = 0; }
    // flash decay
    fx.flashA *= Math.exp(-9 * dt);
    if (fx.flashA < 0.01) fx.flashA = 0;
    // shockwave decay
    for (let i = shocks.length - 1; i >= 0; i--) {
      shocks[i].t += dt;
      if (shocks[i].t >= shocks[i].ttl) shocks.splice(i, 1);
    }
  };

  // Draw particles + popups. ctx is already in screen space (DPR-scaled).
  fx.draw = function (ctx, view) {
    const s = view.s, ox = view.ox, oy = view.oy;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    // shockwave rings + core pulses (QA06)
    for (let i = 0; i < shocks.length; i++) {
      const k = shocks[i].t / shocks[i].ttl;
      const ease = 1 - (1 - k) * (1 - k);
      const sx = ox + shocks[i].x * s, sy = oy + shocks[i].y * s;
      const rad = (10 + shocks[i].r * ease) * s;
      ctx.globalAlpha = (1 - k) * 0.85;
      ctx.strokeStyle = shocks[i].color;
      ctx.lineWidth = Math.max(1.5, 5 * (1 - k) * s);
      ctx.beginPath();
      ctx.arc(sx, sy, rad, 0, Math.PI * 2);
      ctx.stroke();
      const ps = (16 + shocks[i].r * 0.5 * (1 - k)) * s;
      ctx.globalAlpha = (1 - k) * (1 - k) * 0.9;
      ctx.drawImage(glowSprite(shocks[i].color), sx - ps, sy - ps, ps * 2, ps * 2);
    }
    for (let i = 0; i < fx.pCount; i++) {
      const lifeK = 1 - fx.pt[i] / fx.pttl[i];
      const alpha = lifeK * lifeK;
      if (alpha < 0.02) continue;
      const size = fx.psize[i] * (0.5 + lifeK * 0.7) * s;
      const spr = glowSprite(fx.pcol[i], 64);
      ctx.globalAlpha = alpha * 0.9;
      const sx = ox + fx.px[i] * s, sy = oy + fx.py[i] * s;
      ctx.drawImage(spr, sx - size, sy - size, size * 2, size * 2);
    }
    ctx.restore();
    // popups (screen-space text, world-anchored)
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < fx.tCount; i++) {
      const k = fx.tt[i] / fx.ttl[i];
      const alpha = k < 0.15 ? k / 0.15 : 1 - Math.max(0, (k - 0.55) / 0.45);
      const rise = 34 * (1 - Math.pow(1 - k, 2.4));
      const size = Math.max(13, fx.tsize[i] * view.s) * (1 + (k < 0.2 ? (0.2 - k) * 1.6 : 0));
      const py = oy + fx.ty[i] * s - rise * view.s - 14;
      // QA12 top 1: popups fade out in the lockup band like every other world
      // line, so a "+100" can never scratch the wordmark.
      const lf = view.ch ? Math.min(1, Math.max(0, (py / view.ch - 0.18) / 0.16)) : 1;
      ctx.globalAlpha = Math.max(0, alpha) * lf;
      if (lf > 0.02) {
        ctx.font = `600 ${size}px ui-sans-serif, system-ui, "Segoe UI", Roboto, Arial, sans-serif`;
        ctx.fillStyle = fx.tcol[i];
        ctx.shadowColor = 'rgba(0,0,0,0.6)';
        ctx.shadowBlur = 6;
        ctx.fillText(fx.ttext[i], ox + fx.tx[i] * s, py);
      }
    }
    ctx.restore();
  };

  return fx;
}