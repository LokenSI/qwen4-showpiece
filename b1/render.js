// render.js — all drawing for PULSAR. Canvas 2D, additive glow sprites,
// pre-rendered background and vignette. Unit-disk world coords -> pixels here.

import { CFG, clamp } from './world.js';

const TAU = Math.PI * 2;

// pre-rendered radial-gradient glow sprites, one per colour
function glowSprite(core, mid, size = 128) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gr.addColorStop(0, core);
  gr.addColorStop(0.22, mid);
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, size, size);
  // dither the alpha channel: 8-bit gradients band badly under additive
  // blending (visible contour rings around the star). ±1 noise breaks them up.
  const im = g.getImageData(0, 0, size, size);
  const d = im.data;
  for (let i = 3; i < d.length; i += 4) {
    if (d[i] > 0) d[i] = clamp(d[i] + ((Math.random() * 3) | 0) - 1, 0, 255);
  }
  g.putImageData(im, 0, 0);
  return c;
}

const SPRITES = {
  white:  glowSprite('rgba(255,255,255,0.95)', 'rgba(210,235,255,0.55)'),
  cyan:   glowSprite('rgba(235,253,255,0.95)', 'rgba(60,205,255,0.6)'),
  mint:   glowSprite('rgba(240,255,248,0.95)', 'rgba(90,255,195,0.6)'),
  amber:  glowSprite('rgba(255,246,224,0.98)', 'rgba(255,150,60,0.65)'),
  gold:   glowSprite('rgba(255,250,230,0.98)', 'rgba(255,201,77,0.65)'),
  danger: glowSprite('rgba(255,235,240,0.95)', 'rgba(255,60,110,0.6)'),
  dim:    glowSprite('rgba(200,215,255,0.7)', 'rgba(120,140,200,0.35)'),
};

const RING_COLORS = {
  amber: 'rgba(255,179,92,', gold: 'rgba(255,201,77,',
  mint: 'rgba(109,255,201,', cyan: 'rgba(89,232,255,',
  danger: 'rgba(255,77,126,',
  // the star's beat breath: cyan-white light. Warm white at low alpha over navy
  // desaturated to grey and read as a drawn rim — the one off-family note in the
  // system (art direction 07, top-3 #1).
  breath: 'rgba(206,236,255,',
};

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d', { alpha: false });
  let cssW = 0, cssH = 0, dpr = 1;
  let cx = 0, cy = 0, arenaR = 300;
  let space = null;          // pre-rendered background (square, covers diagonal)
  let spaceSize = 0;
  let vign = null;           // pre-rendered vignette
  let vignRed = null;        // pre-rendered red edge pulse (hit feedback only)
  let bgAngle = 0;

  function buildSpace() {
    spaceSize = Math.ceil(Math.hypot(cssW, cssH)) + 4;
    space = document.createElement('canvas');
    space.width = space.height = spaceSize;
    const g = space.getContext('2d');
    const h = spaceSize / 2;
    // base: deep indigo void, slightly lighter at centre
    const bg = g.createRadialGradient(h, h, 0, h, h, h);
    bg.addColorStop(0, '#0b1030');
    bg.addColorStop(0.55, '#070a1e');
    bg.addColorStop(1, '#04050e');
    g.fillStyle = bg;
    g.fillRect(0, 0, spaceSize, spaceSize);
    // nebula blobs
    const blobs = [
      { x: 0.28, y: 0.3, r: 0.5, c: 'rgba(64,42,140,0.13)' },
      { x: 0.74, y: 0.62, r: 0.55, c: 'rgba(20,84,110,0.12)' },
      { x: 0.55, y: 0.16, r: 0.4, c: 'rgba(120,40,110,0.08)' },
    ];
    for (const b of blobs) {
      const gr = g.createRadialGradient(b.x * spaceSize, b.y * spaceSize, 0, b.x * spaceSize, b.y * spaceSize, b.r * spaceSize);
      gr.addColorStop(0, b.c);
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, spaceSize, spaceSize);
    }
    // faint stars
    for (let i = 0; i < 260; i++) {
      const x = Math.random() * spaceSize, y = Math.random() * spaceSize;
      const s = Math.random();
      g.fillStyle = s > 0.92 ? 'rgba(200,225,255,0.7)' : s > 0.6 ? 'rgba(170,190,235,0.4)' : 'rgba(140,160,210,0.22)';
      const r = s > 0.92 ? 1.4 : 0.9;
      g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    }
  }

  function buildVignette() {
    vign = document.createElement('canvas');
    vign.width = Math.max(2, Math.ceil(cssW / 4));
    vign.height = Math.max(2, Math.ceil(cssH / 4));
    const g = vign.getContext('2d');
    const gr = g.createRadialGradient(
      vign.width / 2, vign.height / 2, Math.min(vign.width, vign.height) * 0.34,
      vign.width / 2, vign.height / 2, Math.hypot(vign.width, vign.height) * 0.62
    );
    gr.addColorStop(0, 'rgba(2,3,10,0)');
    gr.addColorStop(1, 'rgba(2,3,10,0.62)');
    g.fillStyle = gr;
    g.fillRect(0, 0, vign.width, vign.height);
    // red edge pulse, same geometry: drawn only on hits, never a full-frame film
    vignRed = document.createElement('canvas');
    vignRed.width = vign.width; vignRed.height = vign.height;
    const g2 = vignRed.getContext('2d');
    const gr2 = g2.createRadialGradient(
      vign.width / 2, vign.height / 2, Math.min(vign.width, vign.height) * 0.34,
      vign.width / 2, vign.height / 2, Math.hypot(vign.width, vign.height) * 0.62
    );
    gr2.addColorStop(0, 'rgba(255,45,85,0)');
    gr2.addColorStop(1, 'rgba(255,45,85,0.55)');
    g2.fillStyle = gr2;
    g2.fillRect(0, 0, vignRed.width, vignRed.height);
  }

  const R = {
    resize(w, h, d) {
      cssW = w; cssH = h; dpr = d;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx = w / 2; cy = h / 2;
      arenaR = h > w ? w * 0.47 : Math.min(w, h) * 0.45;   // portrait phones: use the width
      buildSpace();
      buildVignette();
    },
    get arenaR() { return arenaR; },
  };

  const X = (ux) => cx + ux * arenaR;
  const Y = (uy) => cy + uy * arenaR;

  function drawSprite(img, x, y, size, alpha) {
    ctx.globalAlpha = alpha;
    ctx.drawImage(img, x - size / 2, y - size / 2, size, size);
  }

  // ---------- pieces ----------

  function drawStar(W) {
    // Pulse amplitude is generous (art direction 07, top-3 #2): the namesake beat
    // must read at a glance on the attract poster within the first seconds —
    // corona radius AND sprite alpha AND the halo bloom all swing together, so a
    // scroller sees the star beating, not just a player watching the corona.
    const pulse = W.reduced ? 0.5 : 0.5 + 0.5 * Math.sin((W.t / W.beatPeriod) * TAU - Math.PI / 2);
    const coreR = arenaR * 0.1 * (1 + 0.1 * pulse);
    const corona = arenaR * (0.5 + 0.08 * pulse) * (W.od > 0 ? 1.15 : 1);
    ctx.globalCompositeOperation = 'lighter';
    // wide, faint halo first, then a tighter denser corona so the star reads
    // as a bright body rather than a diffuse smudge
    drawSprite(W.od > 0 ? SPRITES.gold : SPRITES.amber, cx, cy, corona * 2, 0.38 + 0.18 * pulse);
    drawSprite(W.od > 0 ? SPRITES.gold : SPRITES.amber, cx, cy, corona * 1.05, 0.46 + 0.26 * pulse);
    drawSprite(SPRITES.white, cx, cy, coreR * 3.4, 0.95);
    if (W.mode !== 'playing') {
      // overlays sit over the star: the plate's veil dims it, so warm the corona
      // back up. No extra white sprite — stacked white under the veil saturated
      // into a flat grey disc behind the type (art direction 04, finding 3).
      drawSprite(W.od > 0 ? SPRITES.gold : SPRITES.amber, cx, cy, corona * 1.4, 0.34);
    }
    // beat halo: a soft band of light around the core, breathing with the pulse —
    // light, not a drawn circle (art direction 04, finding 1). Radius swings wide
    // (2.25→2.9 coreR) and the gradient alpha doubles its swing (0.04→0.14).
    const haloR = coreR * (2.25 + 0.65 * pulse);
    const hg = ctx.createRadialGradient(cx, cy, haloR * 0.45, cx, cy, haloR * 1.45);
    hg.addColorStop(0, 'rgba(255,206,150,0)');
    hg.addColorStop(0.55, `rgba(255,206,150,${(0.04 + 0.1 * pulse).toFixed(3)})`);
    hg.addColorStop(1, 'rgba(255,206,150,0)');
    ctx.fillStyle = hg;
    ctx.beginPath(); ctx.arc(cx, cy, haloR * 1.45, 0, TAU); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    // solid core with soft edge
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR);
    g.addColorStop(0, '#fffef8');
    g.addColorStop(0.62, W.od > 0 ? '#ffedb8' : '#fff0d2');
    g.addColorStop(1, 'rgba(255,180,100,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, coreR, 0, TAU); ctx.fill();
  }

  function drawRings(W) {
    ctx.globalCompositeOperation = 'lighter';
    for (const r of W.rings) {
      const k = 1 - r.rn / r.maxRn;
      const col = RING_COLORS[r.color] || RING_COLORS.cyan;
      if (r.soft) {
        // a band of light, not a line: radial gradient, alpha and width falling
        // as the ripple expands — the star breathing outward (art direction 04).
        // Inside the corona plateau (≈0.5–0.59 arenaR) the additive band stacked
        // with the corona gradient into a tan bubble / concentric tree-rings on
        // the hero star (art direction 06, top-3 #1). Round 07: the narrow warm
        // band still resolved into a grey rim with a dark moat, so the band is
        // ~2× wider, fades in later (rn 0.62→0.80, well outside the plateau),
        // tints cyan-white, and peaks ~40% lower with a gentler k^1.5 falloff —
        // a wash of light leaving the star, never geometry drawn on it.
        const rr = r.rn * arenaR;
        const band = arenaR * (0.06 + 0.09 * k);
        const f = (r.rn - 0.62) / 0.18;
        const fade = f <= 0 ? 0 : f >= 1 ? 1 : f * f * (3 - 2 * f);
        const a = r.alpha * k * Math.sqrt(k) * fade;
        if (a < 0.005 || rr <= band) continue;
        const g = ctx.createRadialGradient(cx, cy, rr - band, cx, cy, rr + band);
        g.addColorStop(0, col + '0)');
        g.addColorStop(0.5, col + a.toFixed(3) + ')');
        g.addColorStop(1, col + '0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(cx, cy, rr + band, 0, TAU); ctx.fill();
        continue;
      }
      ctx.strokeStyle = col + (r.alpha * k).toFixed(3) + ')';
      ctx.lineWidth = r.w * (0.6 + 0.4 * k);
      ctx.beginPath();
      ctx.arc(cx, cy, r.rn * arenaR, 0, TAU);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  function drawShards(W) {
    for (const h of W.shards) {
      const x = X(Math.cos(h.a) * h.rn), y = Y(Math.sin(h.a) * h.rn);
      const s = h.size * arenaR;
      ctx.globalCompositeOperation = 'lighter';
      drawSprite(SPRITES.danger, x, y, s * 5.2, 0.34);
      ctx.globalCompositeOperation = 'source-over';
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(h.spin);
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.lineTo(s * 0.62, 0);
      ctx.lineTo(0, s);
      ctx.lineTo(-s * 0.62, 0);
      ctx.closePath();
      ctx.fillStyle = '#160a14';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,77,126,0.9)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      // inner facet glint
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.45);
      ctx.lineTo(s * 0.2, 0);
      ctx.lineTo(0, s * 0.45);
      ctx.closePath();
      ctx.fillStyle = 'rgba(255,120,160,0.22)';
      ctx.fill();
      ctx.restore();
    }
  }

  function drawSparks(W) {
    ctx.globalCompositeOperation = 'lighter';
    for (const s of W.sparks) {
      if (!s.alive) continue;
      const x = X(Math.cos(s.a) * s.rn), y = Y(Math.sin(s.a) * s.rn);
      // fade in at birth, fade out in the last 2 s of life
      const age = s.maxLife - s.life;
      const fade = clamp(Math.min(age / 0.35, s.life / 2), 0, 1);
      const tw = W.reduced ? 1 : 0.85 + 0.15 * Math.sin(W.t * 3.1 + s.phase);
      const sz = arenaR * 0.14 * tw * (0.7 + 0.3 * fade);
      drawSprite(SPRITES.mint, x, y, sz * 2.6, 0.75 * fade);
      ctx.globalAlpha = fade;
      ctx.fillStyle = '#eafff6';
      ctx.beginPath(); ctx.arc(x, y, 2.6 * tw, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  function drawTrail(W) {
    const n = W.trail.length;
    if (n < 2) return;
    ctx.globalCompositeOperation = 'lighter';
    const head = W.od > 0 ? SPRITES.gold : SPRITES.cyan;
    for (let i = 0; i < n; i++) {
      const p = W.trail[i];
      const k = i / (n - 1);              // 0 = oldest, 1 = newest
      const a = Math.pow(k, 1.7) * 0.5 * W.trailFade;   // fades out after death
      if (a < 0.01) continue;
      const sz = arenaR * (0.012 + 0.05 * Math.pow(k, 1.4));
      drawSprite(head, X(p.x), Y(p.y), sz * 2.2, a);
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  function drawPlayer(W) {
    if (W.mode === 'over') return;
    const x = X(W.px), y = Y(W.py);
    let alpha = 1;
    if (W.invuln > 0 && !W.reduced) alpha = 0.45 + 0.55 * Math.abs(Math.sin(W.t * 14));
    ctx.globalCompositeOperation = 'lighter';
    const speedGlow = 1 + Math.min(Math.abs(W.pvr), 1) * 0.5;
    drawSprite(W.od > 0 ? SPRITES.gold : SPRITES.cyan, x, y, arenaR * 0.17 * speedGlow, 0.9 * alpha);
    drawSprite(SPRITES.white, x, y, arenaR * 0.075 * speedGlow, alpha);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(x, y, Math.max(3.1, arenaR * 0.023), 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;
  }

  function drawParticles(W) {
    ctx.globalCompositeOperation = 'lighter';
    for (const p of W.parts) {
      const k = p.life / p.max;
      const img = SPRITES[p.c] || SPRITES.white;
      drawSprite(img, X(p.x), Y(p.y), (4 + p.s * 3.4) * k * (arenaR / 420 + 0.55), k * 0.9);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  function drawDust(W) {
    ctx.globalCompositeOperation = 'lighter';
    for (const d of W.dust) {
      const tw = W.reduced ? 1 : 0.7 + 0.3 * Math.sin(W.t * 0.8 + d.tw);
      drawSprite(SPRITES.dim, X(d.x), Y(d.y), d.s * 5, d.al * tw);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  function drawBoundary(W) {
    // outer limit as a dust band of short arcs, not a compass circle: it reads
    // as light at the edge of the playfield and breathes with the star beat.
    // The inner limit ring is gone — the corona itself marks the dive zone.
    const pulse = W.reduced ? 0.5
      : 0.5 + 0.5 * Math.sin((W.t / W.beatPeriod) * TAU - Math.PI / 2);
    const rot = W.reduced ? 0 : W.t * 0.05;
    const r = CFG.R_OUT * arenaR + 8;
    const seg = 12, gap = 0.34, step = TAU / seg;
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = W.od > 0
      ? `rgba(255,201,77,${(0.05 + 0.04 * pulse).toFixed(3)})`
      : `rgba(140,170,230,${(0.045 + 0.035 * pulse).toFixed(3)})`;
    ctx.lineWidth = 1.2;
    for (let i = 0; i < seg; i++) {
      const a0 = rot + i * step;
      ctx.beginPath();
      ctx.arc(cx, cy, r, a0, a0 + step - gap);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  // ---------- frame ----------

  R.draw = function (W, dt) {
    // shake offset (decays in world; here we just apply it)
    let sx = 0, sy = 0;
    if (W.shake > 0.01 && !W.reduced) {
      const m = W.shake * arenaR * 0.022;
      sx = (Math.random() * 2 - 1) * m;
      sy = (Math.random() * 2 - 1) * m;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // background (slow rotation for ambient life)
    if (!W.reduced) bgAngle += dt * 0.0035;
    ctx.save();
    ctx.translate(cx + sx, cy + sy);
    ctx.rotate(bgAngle);
    ctx.drawImage(space, -spaceSize / 2, -spaceSize / 2);
    ctx.restore();

    ctx.save();
    ctx.translate(sx, sy);
    drawDust(W);
    drawBoundary(W);
    drawRings(W);
    drawStar(W);
    drawTrail(W);
    drawSparks(W);
    drawShards(W);
    drawPlayer(W);
    drawParticles(W);
    ctx.restore();

    // hit: impact at the player, not a film over the frame — localised glow,
    // one fast shock ring from the hit point, red vignette pulse at the edges
    if (W.flash > 0.01) {
      const px = X(W.px), py = Y(W.py);
      const k = W.reduced ? 0.4 : 1 - W.flash;   // 0 at the hit, grows as it decays
      ctx.globalCompositeOperation = 'lighter';
      drawSprite(SPRITES.danger, px, py, arenaR * (0.45 + 0.85 * k), W.flash * 0.5);
      ctx.strokeStyle = `rgba(255,77,126,${(W.flash * 0.55).toFixed(3)})`;
      ctx.lineWidth = 1.5 + 3.5 * (1 - k);
      ctx.beginPath(); ctx.arc(px, py, arenaR * (0.06 + 0.62 * k), 0, TAU); ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = W.flash * 0.17;          // edges only: ~40% of the old full-frame alpha
      ctx.drawImage(vignRed, 0, 0, cssW, cssH);
      ctx.globalAlpha = 1;
    }
    // vignette
    ctx.drawImage(vign, 0, 0, cssW, cssH);
    ctx.globalAlpha = 1;
  };

  return R;
}