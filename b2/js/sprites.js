// Pre-rendered glow/sprite canvases. Created once, reused everywhere.
// Additive drawing of these is much faster than shadowBlur or per-frame gradients.

const cache = new Map();

function makeCanvas(size) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  return c;
}

// Soft radial glow dot in a color. size = pixel size of the canvas.
export function glowSprite(color, size = 128) {
  const key = 'g' + color + size;
  let c = cache.get(key);
  if (c) return c;
  c = makeCanvas(size);
  const ctx = c.getContext('2d');
  const h = size / 2;
  const g = ctx.createRadialGradient(h, h, 0, h, h, h);
  g.addColorStop(0, color);
  g.addColorStop(0.25, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  // fade the color to transparent: rebuild with alpha ramp
  const g2 = ctx.createRadialGradient(h, h, 0, h, h, h);
  g2.addColorStop(0, color);
  g2.addColorStop(0.2, hexA(color, 0.55));
  g2.addColorStop(0.55, hexA(color, 0.16));
  g2.addColorStop(1, hexA(color, 0));
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, size, size);
  cache.set(key, c);
  return c;
}

// Sphere-shaded planet disc: light from upper-left, rim glow in own color.
export function planetSprite(color, size = 128) {
  const key = 'p' + color + size;
  let c = cache.get(key);
  if (c) return c;
  c = makeCanvas(size);
  const ctx = c.getContext('2d');
  const h = size / 2;
  // body
  const g = ctx.createRadialGradient(h * 0.62, h * 0.62, size * 0.05, h, h, h * 0.92);
  g.addColorStop(0, lighten(color, 0.55));
  g.addColorStop(0.45, color);
  g.addColorStop(0.85, darken(color, 0.45));
  g.addColorStop(1, darken(color, 0.7));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(h, h, h * 0.92, 0, Math.PI * 2);
  ctx.fill();
  // subtle rim light
  ctx.strokeStyle = hexA(lighten(color, 0.6), 0.5);
  ctx.lineWidth = size * 0.02;
  ctx.beginPath();
  ctx.arc(h, h, h * 0.9, Math.PI * 0.9, Math.PI * 1.9);
  ctx.stroke();
  cache.set(key, c);
  return c;
}

// Nebula blob: very soft irregular cloud.
export function nebulaSprite(color, size = 512) {
  const key = 'n' + color + size;
  let c = cache.get(key);
  if (c) return c;
  c = makeCanvas(size);
  const ctx = c.getContext('2d');
  const h = size / 2;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.7;
    const rr = h * (0.18 + (i % 3) * 0.1);
    const x = h + Math.cos(a) * h * 0.22;
    const y = h + Math.sin(a) * h * 0.22;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rr);
    g.addColorStop(0, hexA(color, 0.16));
    g.addColorStop(0.6, hexA(color, 0.05));
    g.addColorStop(1, hexA(color, 0));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  cache.set(key, c);
  return c;
}

// ---------- color helpers ----------

function parseHex(hex) {
  hex = hex.replace('#', '');
  if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
  const n = parseInt(hex, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function hexA(hex, a) {
  const [r, g, b] = parseHex(hex);
  return `rgba(${r},${g},${b},${a})`;
}

export function lighten(hex, k) {
  const [r, g, b] = parseHex(hex);
  const f = (v) => Math.round(v + (255 - v) * k);
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}

export function darken(hex, k) {
  const [r, g, b] = parseHex(hex);
  const f = (v) => Math.round(v * (1 - k));
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}

export function mixHex(hexA, hexB, k) {
  const a = parseHex(hexA), b = parseHex(hexB);
  const f = (i) => Math.round(a[i] + (b[i] - a[i]) * k);
  return `rgb(${f(0)},${f(1)},${f(2)})`;
}