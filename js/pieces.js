// Code-drawn paper pieces for 《1st Anniversary》: every prop is one drawing that is cut and printed (drawnPiece),
// buildings are box folds with printed facades. Units: the people are ~4 tall. Drawings: y up, base on y = 0.
import * as P2 from '../papercraft/lib/paperkit-2d.js';
import { boxFold } from '../papercraft/lib/paperkit-3d.js';

export const FONT = "'LXGW WenKai','Songti SC','STSong','Noto Serif SC','Noto Serif CJK SC','Source Han Serif SC','SimSun',serif";
const sh = P2.shade;
const INK = '#3a2412';

// ---- drawing helpers (units, y up) ----
const R = (g, x, y, w, h) => g.fillRect(x, y, w, h);
const C = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
const E = (g, x, y, rx, ry, a = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, Math.PI * 2); g.fill(); };
const PL = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
const RR = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
export const draw = { R, C, E, PL, RR };

/** piece(draw, w, h, { glow, text }) -> [pts, paint]: one drawing cut and printed; glow(g) paints lit parts white. */
export function piece(fn, w, h, { glow = null, text = null, name = '', layered = true } = {}) {
  const [pts, paint0] = P2.drawnPiece(fn, { w, h, res: Math.min(80, 900 / Math.max(w, h)), name, layered });
  const paint = (P) => {
    paint0(P);
    if (text) text(P);
    if (glow) P.glow((g) => glow(g));
  };
  return [pts, paint];
}

export const plain = (c, felt = 0.5) => (P) => { P.gradient(sh(c, 0.07), sh(c, -0.07)); P.felt(felt); P.innerShade(sh(c, -0.6), { alpha: 0.22, blurPx: 8 }); };

// ======================================================================================================================
// buildings: box folds with printed facades
// ======================================================================================================================
/** A facade painter for a w x h wall. */
export function facade({ w, h, wall, trim = '#f6ecd8', win = '#ffd98a', dark = '#3e4a66', rows = 2, cols = 3, lit = 0.75, door = '#6b4a34', arch = false,
  sign = null, signColor = '#b8332c', signText = '#fff4dc', awning = null, lanterns = false, lights = false, hole = null, balcony = false, seed = 1, tiles = null, wreath = false, top = 0.9 }) {
  return (P) => {
    plain(wall)(P);
    const r = P2.rng(seed);
    if (tiles) P.marks('brick', { color: tiles, alpha: 0.35, size: 0.07 });
    const x0 = -w / 2 + w * 0.1, x1 = w / 2 - w * 0.1, yb = door ? h * 0.38 : h * 0.12, yt = h * (sign ? 0.7 : top);
    const cw = (x1 - x0) / cols, chh = (yt - yb) / rows, ww = cw * 0.56, wh = chh * 0.62;
    const wins = [];
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const cx = x0 + cw * (i + 0.5), cy = yb + chh * (j + 0.5);
      if (door && j === 0 && Math.abs(cx) < cw * 0.5 && cols % 2 === 1) continue;
      const isHole = hole && hole[0] === i && hole[1] === j;
      wins.push({ cx, cy, on: !isHole && r() < lit, isHole });
    }
    const shapeOf = (g, cx, cy, ex = 0) => { if (arch) { g.beginPath(); g.moveTo(cx - ww / 2 - ex, cy - wh / 2 - ex); g.lineTo(cx - ww / 2 - ex, cy + wh / 2 - ww / 2); g.arc(cx, cy + wh / 2 - ww / 2, ww / 2 + ex, Math.PI, 0, true); g.lineTo(cx + ww / 2 + ex, cy - wh / 2 - ex); g.closePath(); g.fill(); } else g.fillRect(cx - ww / 2 - ex, cy - wh / 2 - ex, ww + 2 * ex, wh + 2 * ex); };
    P.layer((g) => { for (const o of wins) if (!o.isHole) shapeOf(g, o.cx, o.cy, ww * 0.12); }, trim, { lip: 0.8, depth: 0.6 });
    P.layer((g) => { for (const o of wins) if (!o.isHole) { g.fillStyle = o.on ? win : dark; shapeOf(g, o.cx, o.cy); } }, win, { lip: 0.3, shadow: 0.4, depth: 0.5 });
    if (balcony) P.layer((g) => { for (const o of wins) if (!o.isHole && o.cy > yb + chh * 0.6) g.fillRect(o.cx - ww * 0.75, o.cy - wh * 0.62, ww * 1.5, wh * 0.18); }, sh(wall, -0.35), { depth: 0.6 });
    if (door) {
      const dw = Math.min(w * 0.2, 1.3), dh = Math.min(h * 0.32, 2.2);
      P.layer((g) => { g.fillStyle = trim; g.fillRect(-dw / 2 - 0.12, 0, dw + 0.24, dh + 0.12); g.fillStyle = door; g.fillRect(-dw / 2, 0, dw, dh); }, door, { depth: 0.7 });
      if (wreath) P.layer((g) => { C(g, 0, dh * 0.72, dw * 0.28); g.fillStyle = '#b8332c'; C(g, 0, dh * 0.72 - dw * 0.26, dw * 0.08); }, '#3f6b3a', { depth: 0.5 });
      if (lanterns) P.layer((g) => { for (const s of [-1, 1]) { E(g, s * (dw / 2 + 0.45), dh * 0.85, 0.28, 0.34); } }, '#c8302a', { depth: 0.6 });
    }
    if (awning) P.layer((g) => { const y = h * 0.36, n = 8; for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? awning : '#f6ecd8'; g.fillRect(-w * 0.4 + (w * 0.8 / n) * i, y, w * 0.8 / n, 0.6); } }, awning, { depth: 0.7 });
    if (sign) {
      P.layer((g) => g.fillRect(-w * 0.36, h * 0.76, w * 0.72, h * 0.15), signColor, { depth: 0.7, rim: 0.4 });
      P.text(sign, 0, h * 0.835, { size: h * 0.09, font: FONT, color: signText, weight: 700, maxWidth: w * 0.66 });
    }
    if (lights) P.layer((g) => { const n = Math.round(w * 2.2); for (let i = 0; i < n; i++) { g.fillStyle = ['#ffd45a', '#e8584a', '#7fc4a8', '#f6efe0'][i % 4]; C(g, -w / 2 + (i + 0.5) * w / n, h - 0.25 - Math.sin(i * 0.9) * 0.08, 0.09); } }, '#ffd45a', { depth: 0.3 });
    P.glow((g) => {
      for (const o of wins) if (o.on) { g.globalAlpha = 0.9; shapeOf(g, o.cx, o.cy); }
      if (lights) { const n = Math.round(w * 2.2); for (let i = 0; i < n; i++) C(g, -w / 2 + (i + 0.5) * w / n, h - 0.25 - Math.sin(i * 0.9) * 0.08, 0.12); }
      if (sign) { g.globalAlpha = 0.35; g.fillRect(-w * 0.36, h * 0.76, w * 0.72, h * 0.15); }
    });
  };
}
const gablePaint = (wall, win = '#ffd98a', lit = true) => (P) => {
  plain(wall)(P);
  const b = P.box, cx = (b.x0 + b.x1) / 2, ww = b.w * 0.22, y = b.h * 0.42;
  P.layer((g) => g.fillRect(cx - ww / 2 - 0.1, y - 0.1, ww + 0.2, ww * 1.2 + 0.2), '#f6ecd8', { depth: 0.6 });
  P.layer((g) => g.fillRect(cx - ww / 2, y, ww, ww * 1.2), lit ? win : '#3e4a66', { depth: 0.5 });
  if (lit) P.glow((g) => g.fillRect(cx - ww / 2, y, ww, ww * 1.2));
};
const roofPaint = (c) => (P) => {
  plain(c)(P);
  const b = P.box, n = Math.max(3, Math.round(b.h / 0.45));
  P.layer((g) => { for (let i = 0; i < n; i++) { const y = b.y0 + b.h * i / n; g.fillStyle = i % 2 ? sh(c, -0.08) : sh(c, 0.05); g.fillRect(b.x0 - 1, y, b.w + 2, b.h / n * 0.8); } }, c, { lip: 0.7, depth: 0.7, rim: 0.4 });
};
/** house(H, x, z, opts) -> hinge: a folded box building with a printed facade. */
export function house(H, x, z, { w = 5, d = 3.4, wallH = 4, roofH = 1.6, wall = '#efe4cf', roof = '#4e5560', yaw = null, seed = 1, lit = true, ...f } = {}) {
  const node = boxFold({ w, d, wallH, roofH, overhang: 0.25, paper: H.paper, seed, print: { pxPerUnit: 40, effects: 1 },
    paints: { front: facade({ w, h: wallH, wall, seed, lit: lit ? (f.lit ?? 0.75) : 0, ...f }), gable: gablePaint(wall, f.win, lit), roof: roofPaint(roof) } });
  const h = H.popup(null, null, { node, height: wallH + roofH, x, z, ...(yaw === null ? {} : { yaw }) });
  H.glowing(h.group);
  return h;
}

// ======================================================================================================================
// props
// ======================================================================================================================
export const lamp = (h = 5, head = '#ffd98a', post = '#3a4458') => piece((g, ink) => {
  g.fillStyle = ink(post); R(g, -0.16, 0, 0.32, h - 0.6); R(g, -0.45, 0, 0.9, 0.35);
  g.fillStyle = ink(post); PL(g, [[-0.55, h - 0.7], [0.55, h - 0.7], [0.35, h - 0.2], [-0.35, h - 0.2]]);
  g.fillStyle = ink(head); E(g, 0, h - 0.95, 0.42, 0.34);
  g.fillStyle = ink(post); PL(g, [[-0.5, h - 0.2], [0.5, h - 0.2], [0, h + 0.15]]);
}, 1.3, h + 0.25, { glow: (g) => E(g, 0, h - 0.95, 0.42, 0.34) });

export const railing = (w = 8, h = 1.5, c = '#eef0ec') => piece((g, ink) => {
  g.fillStyle = ink(c); R(g, -w / 2, h - 0.25, w, 0.25); R(g, -w / 2, h * 0.45, w, 0.18);
  const n = Math.round(w / 1.1); for (let i = 0; i <= n; i++) R(g, -w / 2 + i * (w / n) - 0.1, 0, 0.2, h);
}, w + 0.3, h + 0.05);

export const bench = (w = 3, c = '#a8683a') => piece((g, ink) => {
  g.fillStyle = ink('#4a3a30'); R(g, -w / 2 + 0.3, 0, 0.2, 1.1); R(g, w / 2 - 0.5, 0, 0.2, 1.1);
  g.fillStyle = ink(c); R(g, -w / 2, 0.75, w, 0.25); R(g, -w / 2, 1.2, w, 0.22); R(g, -w / 2, 1.55, w, 0.22);
}, w + 0.2, 1.9);

export const onStick = (r, stick, colors, { glow = false } = {}) => piece((g, ink) => {
  g.fillStyle = ink('#8a6a4a'); R(g, -0.12, 0, 0.24, stick);
  colors.forEach((c, i) => { g.fillStyle = ink(c); C(g, 0, stick + r, r * (1 - i * 0.22)); });
}, r * 2 + 0.2, stick + r * 2 + 0.1, { glow: glow ? (g) => C(g, 0, stick + r, r) : null });

export const crescent = (r = 1.2, stick = 8) => piece((g, ink) => {
  g.fillStyle = ink('#8a6a4a'); R(g, -0.12, 0, 0.24, stick + 0.4);
  g.fillStyle = ink('#f8edc8'); g.beginPath(); g.arc(0, stick + r, r, 0, Math.PI * 2); g.arc(r * 0.45, stick + r * 1.15, r * 0.85, 0, Math.PI * 2, true); g.fill('evenodd');
}, r * 2.2, stick + r * 2.1, { glow: (g) => { g.beginPath(); g.arc(0, stick + r, r, 0, Math.PI * 2); g.arc(r * 0.45, stick + r * 1.15, r * 0.85, 0, Math.PI * 2, true); g.fill('evenodd'); } });

export function skyline(w, h, c, seed = 1, winC = '#ffd98a') {
  const r = P2.rng(seed), blocks = []; let x = -w / 2;
  while (x < w / 2) { const bw = 1.2 + r() * 2.2, bh = h * (0.45 + r() * 0.55); blocks.push([x, Math.min(bw, w / 2 - x), bh]); x += bw; }
  return piece((g, ink) => { g.fillStyle = ink(c); for (const [bx, bw, bh] of blocks) R(g, bx, 0, bw + 0.02, bh); g.fillStyle = ink(winC, 'print');
    for (const [bx, bw, bh] of blocks) for (let yy = 0.6; yy < bh - 0.5; yy += 0.7) for (let xx = bx + 0.3; xx < bx + bw - 0.3; xx += 0.55) if (r() < 0.45) R(g, xx, yy, 0.22, 0.3); },
  w, h + 0.05, { glow: (g) => { const r2 = P2.rng(seed + 9); for (const [bx, bw, bh] of blocks) for (let yy = 0.6; yy < bh - 0.5; yy += 0.7) for (let xx = bx + 0.3; xx < bx + bw - 0.3; xx += 0.55) if (r2() < 0.3) R(g, xx, yy, 0.22, 0.3); } });
}

export function ridge(w, h, c, { seed = 1, snow = null, peaks = 4, soft = false } = {}) {
  const r = P2.rng(seed), pts = [[-w / 2, 0]];
  for (let i = 0; i <= peaks * 2; i++) { const x = -w / 2 + w * i / (peaks * 2); pts.push([x, i % 2 ? h * (0.7 + r() * 0.3) : h * (0.25 + r() * 0.25)]); }
  pts.push([w / 2, 0]);
  return piece((g, ink) => {
    g.fillStyle = ink(c);
    if (soft) { g.beginPath(); g.moveTo(-w / 2, 0); for (let i = 1; i < pts.length - 1; i++) { const [x, y] = pts[i], [nx, ny] = pts[i + 1]; g.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2); } g.lineTo(w / 2, 0); g.closePath(); g.fill(); }
    else PL(g, pts);
    if (snow) { g.fillStyle = ink(snow); for (let i = 1; i < pts.length - 1; i++) if (i % 2 === 0) { const [x, y] = pts[i]; PL(g, [[x - h * 0.22, y - h * 0.22], [x, y], [x + h * 0.22, y - h * 0.22], [x + h * 0.08, y - h * 0.16], [x - h * 0.06, y - h * 0.2]]); } }
  }, w, h + 0.05);
}

export const stage = (w = 10, h = 6, c = '#2e3346', screen = '#5aa8c8') => piece((g, ink) => {
  g.fillStyle = ink(c); R(g, -w / 2, 0, w, 1.2);
  g.fillStyle = ink('#9aa0aa'); R(g, -w / 2, 0, 0.4, h); R(g, w / 2 - 0.4, 0, 0.4, h); R(g, -w / 2, h - 0.4, w, 0.4);
  g.fillStyle = ink(c); R(g, -w * 0.36, 1.6, w * 0.72, h * 0.55);
  g.fillStyle = ink(screen); R(g, -w * 0.33, 1.8, w * 0.66, h * 0.55 - 0.4);
  ['#ffd45a', '#e8584a', '#7fc4a8', '#f6efe0', '#ffd45a', '#e8584a'].forEach((cc, i) => { g.fillStyle = ink(cc); C(g, -w / 2 + 1 + i * (w - 2) / 5, h - 0.2, 0.32); });
}, w + 0.1, h + 0.6, { glow: (g) => { g.globalAlpha = 0.6; R(g, -w * 0.33, 1.8, w * 0.66, h * 0.55 - 0.4); g.globalAlpha = 1; for (let i = 0; i < 6; i++) C(g, -w / 2 + 1 + i * (w - 2) / 5, h - 0.2, 0.32); } });

export const neonRing = (r = 4, c = '#f05aa0', c2 = '#5ad0f0') => piece((g, ink) => {
  g.fillStyle = ink('#2e3346'); R(g, -0.25, 0, 0.5, r * 0.8); R(g, -r * 0.7, 0, r * 1.4, 0.6);
  g.fillStyle = ink(c); g.beginPath(); g.arc(0, r * 0.8 + r, r, 0, Math.PI * 2); g.arc(0, r * 0.8 + r, r * 0.8, 0, Math.PI * 2, true); g.fill('evenodd');
  g.fillStyle = ink(c2); g.beginPath(); g.arc(0, r * 0.8 + r, r * 0.74, 0, Math.PI * 2); g.arc(0, r * 0.8 + r, r * 0.66, 0, Math.PI * 2, true); g.fill('evenodd');
}, r * 2.1, r * 2.85, { glow: (g) => { g.beginPath(); g.arc(0, r * 1.8, r, 0, Math.PI * 2); g.arc(0, r * 1.8, r * 0.66, 0, Math.PI * 2, true); g.fill('evenodd'); } });

/** The station sign: a red board on two legs, printed with the place and the date. */
export function signBoard(place, date, { c = '#4b6457' } = {}) {
  const w = Math.max(5.2, Math.min(9, place.length * 0.62 + 1.4)), h = 2.95;
  return piece((g, ink) => {
    g.fillStyle = ink('#6b4a34'); R(g, -w / 2 + 0.6, 0, 0.32, h - 0.4); R(g, w / 2 - 0.92, 0, 0.32, h - 0.4);
    g.fillStyle = ink(c); RR(g, -w / 2, h - 2.3, w, 2.1, 0.3);
    g.fillStyle = ink('#f6ecd8'); RR(g, -w / 2 + 0.2, h - 2.1, w - 0.4, 1.7, 0.2);
    g.fillStyle = ink(c); RR(g, -w / 2 + 0.32, h - 1.98, w - 0.64, 1.46, 0.16);
  }, w + 0.1, h, { text: (P) => {
    P.text(place, 0, h - 0.95, { size: 0.62, font: FONT, color: '#fff4dc', weight: 700, maxWidth: w - 1 });
    P.text(date, 0, h - 1.62, { size: 0.36, font: FONT, color: '#ffe3b0', weight: 600, maxWidth: w - 1 });
  } });
}

export const cake = (candles = 5, { label = null, lit = true } = {}) => piece((g, ink) => {
  g.fillStyle = ink('#f6efe3'); RR(g, -1.4, 0, 2.8, 0.25, 0.1);
  g.fillStyle = ink('#f3d6c8'); RR(g, -1.2, 0.2, 2.4, 0.9, 0.15);
  g.fillStyle = ink('#fbf3e6'); RR(g, -0.85, 1.05, 1.7, 0.7, 0.12);
  g.fillStyle = ink('#d84a4a'); for (let i = 0; i < 6; i++) C(g, -1 + i * 0.4, 1.05, 0.12);
  if (label) return;
  g.fillStyle = ink('#7fb4d8'); for (let i = 0; i < candles; i++) R(g, -0.6 + i * (1.2 / Math.max(1, candles - 1)) - 0.05, 1.7, 0.1, 0.5);
  if (lit) { g.fillStyle = ink('#ffc04a'); for (let i = 0; i < candles; i++) E(g, -0.6 + i * (1.2 / Math.max(1, candles - 1)), 2.35, 0.09, 0.16); }
}, 3, 2.6, { glow: lit ? (g) => { for (let i = 0; i < candles; i++) E(g, -0.6 + i * (1.2 / Math.max(1, candles - 1)), 2.35, 0.12, 0.2); } : null,
  text: label ? (P) => P.text(label, 0, 2.1, { size: 0.7, font: FONT, color: '#e07a5a', weight: 800 }) : null });

export const balloons = (colors = ['#7b4fa8', '#2a2430', '#9a6ac8'], n = 5, h = 6) => {
  const r = P2.rng(n * 7), pos = Array.from({ length: n }, (_, i) => [(i - (n - 1) / 2) * 0.9 + (r() - 0.5) * 0.4, h - 1 - r() * 1.6]);
  return piece((g, ink) => {
    g.fillStyle = ink('#8a7a6a'); pos.forEach(([x, y]) => PL(g, [[-0.06, 0], [0.06, 0], [x + 0.04, y - 0.6], [x - 0.04, y - 0.6]]));
    g.fillStyle = ink('#6b4a34'); R(g, -0.4, 0, 0.8, 0.3);
    pos.forEach(([x, y], i) => { g.fillStyle = ink(colors[i % colors.length]); E(g, x, y, 0.62, 0.76); });
  }, n * 0.9 + 1.6, h + 0.2);
};

export const bow = (c = '#8a4fc0') => piece((g, ink) => {
  g.fillStyle = ink(sh(c, -0.2)); PL(g, [[-0.3, 1.2], [-1.4, 0], [-0.9, 0], [0, 1.1], [0.9, 0], [1.4, 0], [0.3, 1.2]]);
  g.fillStyle = ink(c); E(g, -1, 1.7, 1, 0.65, 0.3); E(g, 1, 1.7, 1, 0.65, -0.3);
  g.fillStyle = ink(sh(c, 0.15)); C(g, 0, 1.6, 0.42);
}, 4.2, 2.6);

/** The black car, side view facing right, no logo; the plate is printed. */
export const car = (c = '#22252c', dir = 1) => piece((g, ink) => {
  g.scale(dir, 1);
  g.fillStyle = ink(c);
  g.beginPath(); g.moveTo(-3.3, 0.55); g.lineTo(-3.4, 1.25); g.quadraticCurveTo(-3.2, 1.55, -2.4, 1.6); g.quadraticCurveTo(-1.3, 2.45, 0.2, 2.45);
  g.quadraticCurveTo(1.6, 2.4, 2.4, 1.6); g.quadraticCurveTo(3.4, 1.45, 3.45, 1.0); g.lineTo(3.35, 0.55); g.closePath(); g.fill();
  g.fillStyle = ink('#5d6b80'); g.beginPath(); g.moveTo(-2.1, 1.65); g.quadraticCurveTo(-1.1, 2.3, 0.1, 2.3); g.lineTo(0.1, 1.65); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(0.35, 1.65); g.lineTo(0.35, 2.28); g.quadraticCurveTo(1.4, 2.25, 2.05, 1.65); g.closePath(); g.fill();
  g.fillStyle = ink('#c8302a', 'print'); R(g, -3.42, 1.05, 0.2, 0.2);
  g.fillStyle = ink('#f6efe0', 'print'); R(g, 3.22, 1.12, 0.22, 0.14);
  g.fillStyle = ink('#3a3d44', 'print'); R(g, -1.2, 1.1, 0.5, 0.06); R(g, 0.6, 1.1, 0.5, 0.06);
  for (const x of [-2.1, 2.05]) { g.fillStyle = ink('#15171b'); C(g, x, 0.55, 0.58); g.fillStyle = ink('#b9bec6'); C(g, x, 0.55, 0.32); }
}, 7.1, 2.55);

export const box = (w = 1.6, h = 1.2, c = '#c99a62') => piece((g, ink) => {
  g.fillStyle = ink(c); R(g, -w / 2, 0, w, h);
  g.fillStyle = ink(sh(c, -0.12)); R(g, -w / 2, h - 0.25, w, 0.25);
  g.fillStyle = ink('#e8d6a8', 'print'); R(g, -0.15, 0, 0.3, h);
}, w + 0.05, h + 0.05);

export const giftBox = (w = 2.4, h = 2) => piece((g, ink) => {
  g.fillStyle = ink('#c8302a'); R(g, -w / 2, 0, w, h);
  g.fillStyle = ink('#a82420'); R(g, -w / 2 - 0.15, h - 0.45, w + 0.3, 0.5);
  g.fillStyle = ink('#e8b84a'); R(g, -0.2, 0, 0.4, h + 0.05); R(g, -w / 2 - 0.15, h - 0.3, w + 0.3, 0.2);
  g.fillStyle = ink('#e8b84a'); E(g, -0.55, h + 0.35, 0.55, 0.32, 0.4); E(g, 0.55, h + 0.35, 0.55, 0.32, -0.4); C(g, 0, h + 0.25, 0.2);
}, w + 0.5, h + 0.8);

export const qmark = (c = '#9aa0b0') => piece((g, ink) => {
  g.fillStyle = ink(c); g.font = '900 2.2px Georgia, serif'; g.save(); g.scale(1, -1); g.textAlign = 'center'; g.fillText('?', 0, -0.25); g.restore();
  R(g, -0.25, 0, 0.5, 0.3);
}, 1.8, 2.1, { layered: false });

export const star = (r = 0.9, c = '#ffd45a', stick = 0) => piece((g, ink) => {
  if (stick) { g.fillStyle = ink('#8a6a4a'); R(g, -0.09, 0, 0.18, stick + r * 0.75); }
  g.fillStyle = ink(c); const pts = []; for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; pts.push([Math.cos(a) * rr, stick + r + Math.sin(a) * rr]); } PL(g, pts);
}, r * 2.4, stick + r * 2.25, { glow: (g) => C(g, 0, stick + r, r * 0.5) });

export const heart = (r = 0.6, c = '#d8404a', stick = 0) => piece((g, ink) => {
  if (stick) { g.fillStyle = ink('#8a6a4a'); R(g, -0.07, 0, 0.14, stick); }
  g.fillStyle = ink(c); const y = stick; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(-r * 1.6, y + r * 0.9, -r * 0.8, y + r * 2.1, 0, y + r * 1.4); g.bezierCurveTo(r * 0.8, y + r * 2.1, r * 1.6, y + r * 0.9, 0, y); g.fill();
}, r * 2.6, stick + r * 1.9);

export const punchBag = () => piece((g, ink) => {
  g.fillStyle = ink('#5a5a60'); R(g, -1.4, 0, 0.3, 5.6); R(g, -1.4, 5.4, 1.6, 0.25); R(g, -1.9, 0, 1.3, 0.25);
  g.fillStyle = ink('#7a7a80'); R(g, 0.02, 4.4, 0.06, 1.1);
  g.fillStyle = ink('#c8302a'); RR(g, -0.55, 1.6, 1.1, 2.9, 0.45);
  g.fillStyle = ink('#2a2430', 'print'); R(g, -0.55, 2.2, 1.1, 0.12); R(g, -0.55, 3.8, 1.1, 0.12);
}, 4, 5.8);

export const deskLamp = () => piece((g, ink) => {
  g.fillStyle = ink('#3e5a6e'); E(g, 0, 0.1, 0.6, 0.15); R(g, -0.08, 0, 0.16, 1.4); PL(g, [[-0.05, 1.35], [0.1, 1.45], [0.75, 2.1], [0.6, 2.2]]);
  g.fillStyle = ink('#e8b84a'); PL(g, [[0.3, 2.1], [1.3, 2.4], [1.1, 1.6]]);
}, 2.8, 2.6, { glow: (g) => PL(g, [[0.3, 2.1], [1.3, 2.4], [1.1, 1.6]]) });

export const bookStack = (n = 5) => piece((g, ink) => {
  const cs = ['#3e5a8a', '#d8a03a', '#b8533a', '#7a9a6a', '#efe4cf', '#8a4f7a'];
  for (let i = 0; i < n; i++) { g.fillStyle = ink(cs[i % cs.length]); RR(g, -0.9 + (i % 2) * 0.12, i * 0.32, 1.8 - (i % 3) * 0.15, 0.3, 0.05); }
}, 2.2, n * 0.32 + 0.05);

export const lighthouse = () => piece((g, ink) => {
  g.fillStyle = ink('#f3efe6'); PL(g, [[-1.1, 0], [1.1, 0], [0.65, 6], [-0.65, 6]]);
  g.fillStyle = ink('#c8402e'); PL(g, [[-0.95, 1.6], [0.95, 1.6], [0.86, 2.4], [-0.86, 2.4]]); PL(g, [[-0.78, 3.8], [0.78, 3.8], [0.7, 4.6], [-0.7, 4.6]]);
  g.fillStyle = ink('#3a4458'); R(g, -0.85, 6, 1.7, 0.25);
  g.fillStyle = ink('#ffd98a'); R(g, -0.5, 6.25, 1, 0.8);
  g.fillStyle = ink('#c8402e'); PL(g, [[-0.75, 7.05], [0.75, 7.05], [0, 7.8]]);
}, 2.4, 7.9, { glow: (g) => R(g, -0.5, 6.25, 1, 0.8) });

export const drumTower = () => piece((g, ink) => {
  g.fillStyle = ink('#b8433a'); R(g, -3.6, 0, 7.2, 3.2);
  g.fillStyle = ink('#3a2418'); for (const x of [-2.2, 0, 2.2]) { g.beginPath(); g.moveTo(x - 0.6, 0); g.lineTo(x - 0.6, 1.6); g.arc(x, 1.6, 0.6, Math.PI, 0, true); g.lineTo(x + 0.6, 0); g.closePath(); g.fill(); }
  g.fillStyle = ink('#3e4a4e'); PL(g, [[-4.6, 3.1], [4.6, 3.1], [3.6, 4], [-3.6, 4]]);
  g.fillStyle = ink('#c8483a'); R(g, -2.8, 4, 5.6, 1.4);
  g.fillStyle = ink('#ffd98a'); for (let i = 0; i < 4; i++) R(g, -2.3 + i * 1.3, 4.3, 0.7, 0.8);
  g.fillStyle = ink('#3e4a4e'); PL(g, [[-4.2, 5.3], [4.2, 5.3], [2.6, 6.6], [-2.6, 6.6]]); PL(g, [[-3, 6.5], [3, 6.5], [1.6, 7.4], [-1.6, 7.4]]);
}, 9.4, 7.5, { glow: (g) => { for (let i = 0; i < 4; i++) R(g, -2.3 + i * 1.3, 4.3, 0.7, 0.8); } });

export const pavilion = (c = '#c8783a') => piece((g, ink) => {
  g.fillStyle = ink('#b8a898'); R(g, -3.5, 0, 7, 1.2);
  for (let k = 0; k < 3; k++) { const y = 1.2 + k * 1.9, w = 2.8 - k * 0.6; g.fillStyle = ink(c); R(g, -w, y, w * 2, 1.3); g.fillStyle = ink('#3e4a4e'); PL(g, [[-w - 1.1, y + 1.2], [w + 1.1, y + 1.2], [w + 0.3, y + 1.9], [-w - 0.3, y + 1.9]]); }
  g.fillStyle = ink('#3e4a4e'); PL(g, [[-1.2, 6.9], [1.2, 6.9], [0, 7.8]]);
}, 9, 7.9);

export const castle = () => piece((g, ink) => {
  const stone = '#a9a6b2', roof = '#4a5a8a';
  g.fillStyle = ink('#8a8478'); PL(g, [[-6, 0], [6, 0], [4.5, 2.2], [-4.8, 2.4]]);
  g.fillStyle = ink(stone); R(g, -3.6, 2, 7.2, 3.4);
  const towers = [[-4, 1.1, 6.5], [-1.6, 0.9, 8.8], [0.9, 1.2, 10], [3.6, 1, 7.4], [-2.8, 0.7, 5.8], [2.4, 0.7, 6.4]];
  for (const [x, w, h] of towers) { g.fillStyle = ink(stone); R(g, x - w / 2, 2, w, h - 2); g.fillStyle = ink(roof); PL(g, [[x - w / 2 - 0.2, h], [x + w / 2 + 0.2, h], [x, h + w * 1.8]]); }
  g.fillStyle = ink('#ffd98a', 'print'); for (const [x, w, h] of towers) for (let y = 3; y < h - 0.6; y += 1.2) R(g, x - 0.12, y, 0.24, 0.45);
}, 12.2, 12.2, { glow: (g) => { for (const [x, w, h] of [[-4, 1.1, 6.5], [-1.6, 0.9, 8.8], [0.9, 1.2, 10], [3.6, 1, 7.4], [-2.8, 0.7, 5.8], [2.4, 0.7, 6.4]]) for (let y = 3; y < h - 0.6; y += 1.2) R(g, x - 0.12, y, 0.24, 0.45); } });

export const archBridge = (w = 9, h = 2.6, c = '#b9b2a4') => {
  const [pts, paint] = piece((g, ink) => { g.fillStyle = ink(c); g.beginPath(); g.moveTo(-w / 2, 0); g.quadraticCurveTo(-w * 0.3, h * 0.95, 0, h); g.quadraticCurveTo(w * 0.3, h * 0.95, w / 2, 0); g.closePath(); g.fill();
    g.fillStyle = ink(sh(c, -0.15), 'print'); for (let i = 0; i < 9; i++) R(g, -w * 0.4 + i * w * 0.1, 0.2, 0.05, h * 0.6); }, w + 0.1, h + 0.1);
  const hole = []; for (let i = 0; i <= 20; i++) { const a = Math.PI * i / 20; hole.push([Math.cos(a) * w * 0.2, Math.sin(a) * h * 0.55 + 0.001]); }
  return [pts, paint, [hole]];
};

export const boat = () => piece((g, ink) => {
  g.fillStyle = ink('#5a3a28'); g.beginPath(); g.moveTo(-3, 0.9); g.quadraticCurveTo(0, -0.1, 3, 0.9); g.lineTo(2.4, 0.4); g.lineTo(-2.4, 0.4); g.closePath(); g.fill(); R(g, -2.4, 0, 4.8, 0.5);
  g.fillStyle = ink('#2a2a2e'); g.beginPath(); g.moveTo(-1.4, 0.6); g.quadraticCurveTo(-0.2, 2.1, 1.2, 0.6); g.closePath(); g.fill();
}, 6.2, 2.1);

export const swan = () => piece((g, ink) => {
  g.fillStyle = ink('#f6f2ea'); E(g, 0, 0.45, 1, 0.45); PL(g, [[0.5, 0.5], [0.85, 0.6], [0.95, 1.6], [0.75, 1.65]]); C(g, 0.92, 1.65, 0.2); PL(g, [[-1.1, 0.45], [-0.6, 0.9], [-0.3, 0.5]]);
  g.fillStyle = ink('#e8783a'); PL(g, [[1.05, 1.7], [1.4, 1.58], [1.05, 1.55]]);
}, 3, 2);

export const horse = (c = '#8a5a3a', graze = true) => piece((g, ink) => {
  g.fillStyle = ink(c); E(g, 0, 1.6, 1.3, 0.6);
  for (const x of [-0.9, -0.6, 0.7, 1]) R(g, x - 0.12, 0, 0.24, 1.4);
  if (graze) { PL(g, [[0.9, 1.9], [1.4, 1.6], [1.9, 0.4], [1.6, 0.3], [1.0, 1.3]]); E(g, 1.8, 0.4, 0.3, 0.2, -0.5); } else { PL(g, [[0.9, 1.8], [1.3, 2.9], [1.6, 2.8], [1.4, 1.6]]); E(g, 1.6, 2.8, 0.35, 0.22, 0.3); }
  g.fillStyle = ink('#3a2418'); PL(g, [[-1.25, 1.9], [-1.7, 0.9], [-1.4, 0.9], [-1.1, 1.6]]);
}, 4.4, 3.2);

export const stands = (w = 14, h = 4, c = '#8a8a96', dots = ['#f6efe0', '#ffd45a', '#8fd0f0']) => {
  const r = P2.rng(w * 3);
  return piece((g, ink) => { for (let k = 0; k < 4; k++) { g.fillStyle = ink(sh(c, -k * 0.08)); R(g, -w / 2, k * h / 4, w, h / 4 + 0.02); }
    for (let k = 0; k < 4; k++) for (let x = -w / 2 + 0.3; x < w / 2 - 0.2; x += 0.45) { g.fillStyle = ink(dots[Math.floor(r() * dots.length)], 'print'); C(g, x + r() * 0.15, k * h / 4 + h / 8, 0.11); } },
  w, h + 0.05, { glow: (g) => { const r2 = P2.rng(w); for (let k = 0; k < 4; k++) for (let x = -w / 2 + 0.3; x < w / 2 - 0.2; x += 0.45) if (r2() < 0.5) C(g, x, k * h / 4 + h / 8, 0.12); } });
};

export const redWall = (w = 10, h = 3, gate = false) => {
  const [pts, paint] = piece((g, ink) => { g.fillStyle = ink('#b8433a'); R(g, -w / 2, 0, w, h); g.fillStyle = ink('#3e4a4e'); PL(g, [[-w / 2 - 0.3, h], [w / 2 + 0.3, h], [w / 2, h + 0.7], [-w / 2, h + 0.7]]);
    g.fillStyle = ink('#c8584a', 'print'); for (let y = 0.4; y < h - 0.2; y += 0.6) for (let x = -w / 2 + ((y * 10) % 2 ? 0.3 : 0.6); x < w / 2 - 0.3; x += 1.2) R(g, x, y, 0.8, 0.06); }, w + 0.7, h + 0.75);
  const holes = gate ? [Array.from({ length: 28 }, (_, i) => { const a = i / 28 * Math.PI * 2; return [Math.cos(a) * h * 0.38, h * 0.46 + Math.sin(a) * h * 0.38]; })] : null;
  return [pts, paint, holes];
};

export const tree = (c = '#d8a03a', h = 5) => piece((g, ink) => {
  g.fillStyle = ink('#6b4a34'); R(g, -0.25, 0, 0.5, h * 0.5);
  g.fillStyle = ink(c); C(g, 0, h * 0.62, h * 0.3); C(g, -h * 0.2, h * 0.5, h * 0.2); C(g, h * 0.2, h * 0.52, h * 0.21); C(g, 0, h * 0.8, h * 0.2);
}, h * 0.9, h);

export const cloud = (c = '#9aa0b0') => piece((g, ink) => { g.fillStyle = ink('#8a6a4a'); R(g, -0.08, 0, 0.16, 2.5); g.fillStyle = ink(c); C(g, 0, 3.2, 0.9); C(g, -0.9, 2.9, 0.65); C(g, 0.95, 2.9, 0.7); R(g, -1.5, 2.4, 3, 0.6); }, 3.4, 4.2);

export const plane = () => piece((g, ink) => { g.fillStyle = ink('#f6f2ea'); PL(g, [[-1, 0.3], [1, 0.8], [-0.6, 1.2]]); g.fillStyle = ink('#d8d2c4'); PL(g, [[-1, 0.3], [1, 0.8], [-0.4, 0]]); }, 2.2, 1.3);

export const clock = () => piece((g, ink) => { g.fillStyle = ink('#6b4a34'); R(g, -0.08, 0, 0.16, 1.2); g.fillStyle = ink('#f6efe0'); C(g, 0, 1.9, 0.75); g.fillStyle = ink('#3a2412', 'print'); R(g, -0.04, 1.9, 0.08, 0.55); R(g, 0, 1.86, 0.4, 0.08); }, 1.7, 2.7);

export const table = (w = 6, c = '#f6efe3') => piece((g, ink) => { g.fillStyle = ink('#6b4a34'); R(g, -w / 2 + 0.3, 0, 0.25, 1.5); R(g, w / 2 - 0.55, 0, 0.25, 1.5); g.fillStyle = ink(c); R(g, -w / 2, 1.3, w, 0.7); g.fillStyle = ink(sh(c, -0.1), 'print'); R(g, -w / 2, 1.3, w, 0.1); }, w + 0.1, 2.05);

export const painting = (w = 5, h = 3.4) => piece((g, ink) => {
  g.fillStyle = ink('#8a5a34'); R(g, -0.1, 0, 0.2, 3); R(g, -w / 2, 3, w, h);
  g.fillStyle = ink('#bfe0ea'); R(g, -w / 2 + 0.3, 3.3, w - 0.6, h - 0.6);
  g.fillStyle = ink('#5a7aa8'); PL(g, [[-w / 2 + 0.3, 3.3], [w / 2 - 0.3, 3.3], [w / 2 - 0.3, 3.9], [0.4, 5.6], [-0.4, 5.6], [-w / 2 + 0.3, 3.9]]);
  g.fillStyle = ink('#f6f2ea'); PL(g, [[0.4, 5.6], [-0.4, 5.6], [-0.85, 5.05], [-0.3, 5.2], [0, 4.9], [0.3, 5.2], [0.85, 5.05]]);
  g.fillStyle = ink('#f2a8b8'); C(g, -1.5, 4.1, 0.6); C(g, -1.0, 4.5, 0.5); C(g, -1.9, 4.6, 0.45);
}, w + 0.1, 3 + h + 0.05);

export const polaroid = (label = '18') => piece((g, ink) => { g.fillStyle = ink('#fbf6ec'); R(g, -1.2, 0, 2.4, 2.9); g.fillStyle = ink('#f2b8c0'); R(g, -1, 0.7, 2, 2); },
  2.5, 3, { text: (P) => P.text(label, 0, 1.7, { size: 1.2, font: FONT, color: '#c8304a', weight: 800 }) });

export const wall = (w, h, c, { window = false, door = false, screen = false, seed = 1 } = {}) => [P2.shape.rect(w, h), (P) => {
  plain(c)(P);
  P.layer((g) => g.fillRect(-w / 2, 0, w, 0.35), sh(c, -0.25), { depth: 0.5 });
  if (window) { P.layer((g) => g.fillRect(-w * 0.32, h * 0.35, w * 0.3, h * 0.42), '#f6ecd8', { depth: 0.6 }); P.layer((g) => g.fillRect(-w * 0.3, h * 0.37, w * 0.26, h * 0.38), '#9cc8e0', { depth: 0.5 }); }
  if (door) { P.layer((g) => g.fillRect(w * 0.12, 0, w * 0.22, h * 0.66), '#8a5a34', { depth: 0.6 }); P.text('3219', w * 0.23, h * 0.58, { size: 0.32, color: '#f6ecd8', font: FONT }); }
  if (screen) { P.layer((g) => g.fillRect(-w * 0.3, h * 0.3, w * 0.6, h * 0.5), '#f6f2ea', { depth: 0.6 }); }
}];

export const podium = () => piece((g, ink) => { g.fillStyle = ink('#8a5a34'); PL(g, [[-0.9, 0], [0.9, 0], [0.7, 2.2], [-0.7, 2.2]]); g.fillStyle = ink('#6b4a34'); R(g, -1.05, 2.1, 2.1, 0.3); }, 2.2, 2.45);

export const block = (w, h, c, { stripe = null } = {}) => piece((g, ink) => { g.fillStyle = ink(c); R(g, -w / 2, 0, w, h); if (stripe) { g.fillStyle = ink(stripe, 'print'); R(g, -w / 2, h * 0.6, w, h * 0.12); } }, w + 0.05, h + 0.05);

export const van = () => piece((g, ink) => {
  g.fillStyle = ink('#f2f2ee'); RR(g, -3, 0.5, 6, 2.6, 0.3); PL(g, [[1.6, 3.1], [3, 3.1], [3, 2.2]]);
  g.fillStyle = ink('#3a6ab0'); R(g, -3, 1.3, 6, 0.4);
  g.fillStyle = ink('#9cc0d8'); R(g, 1.8, 2.2, 1, 0.75);
  for (const x of [-1.9, 1.9]) { g.fillStyle = ink('#15171b'); C(g, x, 0.5, 0.5); g.fillStyle = ink('#b9bec6'); C(g, x, 0.5, 0.26); }
}, 6.2, 3.25);

export const dogCard = () => piece((g, ink) => { g.fillStyle = ink('#3a6ab0'); RR(g, -1, 0, 2, 1.3, 0.12); g.fillStyle = ink('#f6efe0'); RR(g, -0.85, 0.15, 0.6, 0.8, 0.06); },
  2.1, 1.35, { text: (P) => { P.text('狗证', 0.3, 0.85, { size: 0.36, font: FONT, color: '#fff4dc', weight: 700 }); P.text('借来的', 0.3, 0.38, { size: 0.24, font: FONT, color: '#dce8f6' }); } });

export const gate = (w = 9) => piece((g, ink) => {
  g.fillStyle = ink('#8a8a90'); R(g, -w / 2, 0, 0.6, 4); R(g, w / 2 - 0.6, 0, 0.6, 4); R(g, -w / 2, 3.6, w, 0.7);
  g.fillStyle = ink('#e8b84a'); R(g, -w / 2 + 0.8, 1.1, w - 1.6, 0.2);
  g.fillStyle = ink('#c8302a', 'print'); for (let x = -w / 2 + 1; x < w / 2 - 1; x += 0.8) R(g, x, 1.1, 0.4, 0.2);
}, w + 0.1, 4.35, { text: (P) => P.text('小区', 0, 3.95, { size: 0.42, font: FONT, color: '#fff4dc', weight: 700 }) });

export const map = () => piece((g, ink) => {
  g.fillStyle = ink('#f3e6c6'); R(g, -5, 0, 10, 6.5);
  g.fillStyle = ink('#9cc8d8'); PL(g, [[2, 0], [5, 0], [5, 6.5], [4.2, 6.5], [3.6, 5], [3.9, 3.8], [2.8, 2.6], [2.6, 1.2]]);
  g.fillStyle = ink('#b8c890', 'print'); for (const [x, y] of [[-3, 2], [-1, 4.5], [0.5, 1.5], [-2.2, 5.2]]) C(g, x, y, 0.55);
  g.fillStyle = ink('#c8302a', 'print'); C(g, -1.6, 1.2, 0.25); C(g, 2.6, 5.2, 0.25);
  g.fillStyle = ink('#6b4a34', 'print'); for (let i = 0; i < 12; i++) { const t = i / 11; C(g, -1.6 + (4.2) * t, 1.2 + 4 * t + Math.sin(t * Math.PI) * 0.8, 0.07); }
}, 10.1, 6.55, { text: (P) => { P.text('广州', -1.6, 0.7, { size: 0.45, font: FONT, color: '#6b4a34' }); P.text('杭州', 2.0, 5.75, { size: 0.45, font: FONT, color: '#6b4a34' }); } });

export const flowerArch = (w = 6, h = 5) => {
  const r = P2.rng(5);
  const [pts, paint] = piece((g, ink) => { g.fillStyle = ink('#6a8a4a'); g.beginPath(); g.moveTo(-w / 2, 0); g.lineTo(-w / 2, h - w / 2); g.arc(0, h - w / 2, w / 2, Math.PI, 0, true); g.lineTo(w / 2, 0); g.closePath(); g.fill();
    for (let i = 0; i < 90; i++) { const a = r() * Math.PI, rr = w / 2 - r() * 1; const x = Math.cos(a) * rr, y = h - w / 2 + Math.sin(a) * rr; g.fillStyle = ink(['#f2a8b8', '#f6efe0', '#e8584a', '#ffd45a'][i % 4], 'print'); C(g, x, y, 0.22); }
    for (let i = 0; i < 40; i++) { const s = i % 2 ? 1 : -1; g.fillStyle = ink(['#f2a8b8', '#f6efe0', '#ffd45a'][i % 3], 'print'); C(g, s * (w / 2 - 0.5 - r() * 0.4), r() * (h - w / 2), 0.2); } }, w + 0.1, h + 0.05);
  const hole = []; const iw = w / 2 - 1; for (let i = 0; i <= 20; i++) { const a = Math.PI * i / 20; hole.push([Math.cos(a) * iw, h - w / 2 + Math.sin(a) * iw]); } hole.push([-iw, 0.001], [iw, 0.001]);
  hole.splice(21, 0); const hp = [[iw, 0.001], ...hole.slice(0, 21), [-iw, 0.001]];
  return [pts, paint, [hp]];
};

export const stall = () => piece((g, ink) => {
  g.fillStyle = ink('#8a5a34'); R(g, -2, 0, 4, 1.6); R(g, -1.9, 1.6, 0.2, 1.8); R(g, 1.7, 1.6, 0.2, 1.8);
  for (let i = 0; i < 6; i++) { g.fillStyle = ink(i % 2 ? '#e8584a' : '#f6efe0'); PL(g, [[-2.2 + i * 0.73, 3.2], [-2.2 + (i + 1) * 0.73, 3.2], [-2.2 + (i + 1) * 0.73, 3.9], [-2.2 + i * 0.73, 3.9]]); }
  g.fillStyle = ink('#ffd45a', 'print'); for (let i = 0; i < 5; i++) C(g, -1.4 + i * 0.7, 1.85, 0.2);
}, 4.6, 4);

/** Night-fair balloon-popping stall (扎气球摊位) for Station 3 前山街道. */
export const balloonStall = () => piece((g, ink) => {
  g.fillStyle = ink('#7c4e2c'); R(g, -2.5, 0, 5.0, 1.45); R(g, -2.35, 1.45, 0.22, 2.35); R(g, 2.13, 1.45, 0.22, 2.35);
  // Corkboard backdrop packed with colorful glossy paper balloons!
  g.fillStyle = ink('#e5cda2'); R(g, -2.15, 1.45, 4.3, 2.15);
  const cols = ['#e8584a', '#ffd45a', '#6ec4a8', '#70b4e8', '#f29cb8', '#b48ce0'];
  for (let row = 0; row < 3; row++) for (let col = 0; col < 6; col++) {
    g.fillStyle = ink(cols[(row * 3 + col) % cols.length]);
    E(g, -1.65 + col * 0.66, 1.88 + row * 0.62, 0.25, 0.29);
    g.fillStyle = ink('#fffaf0', 'print'); C(g, -1.73 + col * 0.66, 1.98 + row * 0.62, 0.06);
  }
  // Striped red-cream carnival awning + glowing warm bulbs
  for (let i = 0; i < 8; i++) {
    g.fillStyle = ink(i % 2 ? '#d6453a' : '#fbf3e2');
    PL(g, [[-2.75 + i * 0.69, 3.62], [-2.75 + (i + 1) * 0.69, 3.62], [-2.55 + (i + 1) * 0.64, 4.45], [-2.55 + i * 0.64, 4.45]]);
  }
  g.fillStyle = ink('#a82e26'); RR(g, -1.35, 4.42, 2.7, 0.65, 0.14);
  g.fillStyle = ink('#ffe484');
  for (let i = 0; i < 7; i++) C(g, -2.1 + i * 0.7, 3.58, 0.11);
  // Dart cup on counter
  g.fillStyle = ink('#3e5a7a'); R(g, 1.25, 1.45, 0.45, 0.42);
  g.fillStyle = ink('#ffd45a'); R(g, 1.38, 1.85, 0.07, 0.34); R(g, 1.54, 1.85, 0.07, 0.3);
}, 5.8, 5.2, {
  glow: (g) => { for (let i = 0; i < 7; i++) C(g, -2.1 + i * 0.7, 3.58, 0.15); },
  text: (P) => P.text('扎气球', 0, 4.74, { size: 0.42, font: FONT, color: '#fff4dc', weight: 700 }),
});

/** Night-fair toy-gun shooting gallery (射击打枪摊位) for Station 3 前山街道. */
export const shootStall = () => piece((g, ink) => {
  g.fillStyle = ink('#6d4428'); R(g, -2.6, 0, 5.2, 1.45); R(g, -2.45, 1.45, 0.22, 2.35); R(g, 2.23, 1.45, 0.22, 2.35);
  // Deep navy target gallery back wall + 2 wooden prize shelves
  g.fillStyle = ink('#2c3954'); R(g, -2.25, 1.45, 4.5, 2.18);
  g.fillStyle = ink('#9e6b42'); R(g, -2.1, 2.05, 4.2, 0.12); R(g, -2.1, 2.82, 4.2, 0.12);
  // Lower shelf: classic bullseye targets; Upper shelf: cute paper plushie prizes!
  for (let i = 0; i < 5; i++) {
    const tx = -1.55 + i * 0.78;
    g.fillStyle = ink('#fbf3e2'); C(g, tx, 2.42, 0.24);
    g.fillStyle = ink('#d6453a'); C(g, tx, 2.42, 0.15);
    g.fillStyle = ink('#ffd45a'); C(g, tx, 2.42, 0.06);
  }
  const prizes = ['#f4c694', '#f4a8b8', '#a8d8e8', '#e6c068', '#d4b4e8'];
  for (let i = 0; i < 5; i++) {
    const px = -1.55 + i * 0.78;
    g.fillStyle = ink(prizes[i]); C(g, px, 3.16, 0.22); C(g, px - 0.14, 3.36, 0.09); C(g, px + 0.14, 3.36, 0.09);
  }
  // Toy cork-rifle resting on front counter
  g.fillStyle = ink('#9e5a2c'); R(g, -1.1, 1.5, 0.9, 0.16);
  g.fillStyle = ink('#444a56'); R(g, -0.25, 1.54, 1.25, 0.1);
  // Striped amber-navy carnival awning + warm glowing bulbs
  for (let i = 0; i < 8; i++) {
    g.fillStyle = ink(i % 2 ? '#365884' : '#f8e6b8');
    PL(g, [[-2.85 + i * 0.71, 3.62], [-2.85 + (i + 1) * 0.71, 3.62], [-2.65 + (i + 1) * 0.66, 4.45], [-2.65 + i * 0.66, 4.45]]);
  }
  g.fillStyle = ink('#2c476e'); RR(g, -1.45, 4.42, 2.9, 0.65, 0.14);
  g.fillStyle = ink('#ffe484');
  for (let i = 0; i < 7; i++) C(g, -2.15 + i * 0.72, 3.58, 0.11);
}, 6.0, 5.2, {
  glow: (g) => { for (let i = 0; i < 7; i++) C(g, -2.15 + i * 0.72, 3.58, 0.15); },
  text: (P) => P.text('射击打枪', 0, 4.74, { size: 0.4, font: FONT, color: '#fff4dc', weight: 700 }),
});

/** Clinking frothy amber beer mugs (啤酒碰杯) for Station 3 前山街道. */
export const beerCheers = () => piece((g, ink) => {
  // Warm wooden tray base connecting both mugs cleanly at y = 0
  g.fillStyle = ink('#7c4e2c'); RR(g, -0.95, 0, 1.9, 0.2, 0.08);
  const drawMug = (cx, cy, ang) => {
    g.save(); g.translate(cx, cy); g.rotate(ang);
    // Glass handle
    g.fillStyle = ink('#e6d4b2'); RR(g, -0.52, 0.18, 0.24, 0.56, 0.1);
    // Amber beer body
    g.fillStyle = ink('#e49a2c'); RR(g, -0.34, 0, 0.68, 0.96, 0.1);
    g.fillStyle = ink('#f6c44e', 'print'); R(g, -0.22, 0.1, 0.14, 0.72);
    // Frothy white foam crown
    g.fillStyle = ink('#fffaf0'); C(g, -0.2, 0.96, 0.22); C(g, 0.04, 1.04, 0.25); C(g, 0.24, 0.95, 0.2);
    g.restore();
  };
  drawMug(-0.42, 0.14, -0.22);
  g.save(); g.scale(-1, 1); drawMug(-0.42, 0.14, -0.22); g.restore();
  // Clink sparkle star connected to foam crowns
  g.fillStyle = ink('#fff2a6'); C(g, 0, 1.24, 0.18);
  PL(g, [[0, 1.62], [0.07, 1.34], [0.3, 1.24], [0.07, 1.16], [0, 0.92], [-0.07, 1.16], [-0.3, 1.24], [-0.07, 1.34]]);
}, 2.4, 1.8, { glow: (g) => { C(g, 0, 1.24, 0.22); } });

/** Live street-music acoustic corner (吉他 + 话筒 + 音箱) for Station 3 前山街道. */
export const musicStage = () => piece((g, ink) => {
  // Wooden busker platform & fairy-light arch posts connecting everything into one crisp cutout
  g.fillStyle = ink('#6b4428'); RR(g, -1.75, 0, 3.5, 0.2, 0.06);
  g.fillStyle = ink('#4a382c'); R(g, -1.55, 0.15, 0.12, 2.85); R(g, 1.43, 0.15, 0.12, 2.85);
  R(g, -1.55, 2.9, 3.1, 0.1);
  // Warm retro wooden amp / speaker
  g.fillStyle = ink('#4c382c'); RR(g, -1.55, 0.16, 1.25, 1.45, 0.1);
  g.fillStyle = ink('#d8c49e'); RR(g, -1.42, 0.3, 0.98, 1.15, 0.08);
  g.fillStyle = ink('#3c2c22', 'print'); C(g, -0.93, 0.72, 0.32); C(g, -0.93, 1.2, 0.15);
  // Mic stand in center
  g.fillStyle = ink('#3c404a'); R(g, -0.35, 0.16, 0.7, 0.1); R(g, -0.05, 0.16, 0.1, 2.4);
  g.fillStyle = ink('#d8dce2'); E(g, 0, 2.64, 0.14, 0.2);
  // Acoustic guitar leaning on right stand
  g.fillStyle = ink('#c87634'); C(g, 0.96, 0.74, 0.54); C(g, 0.96, 1.36, 0.38);
  g.fillStyle = ink('#4a2c18'); C(g, 0.96, 1.02, 0.16); R(g, 0.88, 1.68, 0.16, 1.15);
  g.fillStyle = ink('#6d4224'); R(g, 0.83, 2.74, 0.26, 0.32);
  // Warm glowing fairy bulbs along arch bar
  g.fillStyle = ink('#ffe484');
  for (let i = 0; i < 5; i++) C(g, -1.2 + i * 0.6, 2.88, 0.13);
}, 3.7, 3.3, { glow: (g) => { for (let i = 0; i < 5; i++) C(g, -1.2 + i * 0.6, 2.88, 0.16); } });

/** Full front-facing cheering swimming-pool spectator bleachers (满座朝向泳池的欢呼观众席) for Station 27. */
export const bleacherCrowd = (w = 18.5, h = 5.0) => {
  const r = P2.rng(2707);
  const shirts = ['#e8685a', '#4e8ec8', '#f2b84a', '#68b498', '#f6efe0', '#b87cd6', '#f290a8', '#52a8c4'];
  const hairs = ['#2d2420', '#483428', '#3a2b22', '#563e2c'];
  return piece((g, ink) => {
    // 4 stepped concrete-and-blue stadium tiers
    for (let k = 0; k < 4; k++) {
      g.fillStyle = ink(sh('#8ea2b8', -k * 0.08));
      R(g, -w / 2, k * (h / 4), w, h / 4 + 0.04);
      g.fillStyle = ink('#dce8f4', 'print');
      R(g, -w / 2, k * (h / 4) + h / 4 - 0.08, w, 0.08);
    }
    // Packed rows of front-facing seated/cheering spectators (facing directly toward the pool!)
    for (let row = 0; row < 3; row++) {
      const yBase = 0.25 + row * (h / 4) + 0.18;
      const count = 16;
      for (let i = 0; i < count; i++) {
        const x = -w / 2 + 0.95 + i * ((w - 1.9) / (count - 1)) + (r() - 0.5) * 0.18;
        const shirt = shirts[Math.floor(r() * shirts.length)];
        const hair = hairs[Math.floor(r() * hairs.length)];
        const cheer = r() > 0.38;
        // Front-facing torso
        g.fillStyle = ink(shirt);
        RR(g, x - 0.34, yBase, 0.68, 0.72, 0.2);
        // Raised cheering arms
        if (cheer) {
          R(g, x - 0.46, yBase + 0.44, 0.16, 0.56);
          R(g, x + 0.3, yBase + 0.44, 0.16, 0.56);
          // Colorful cheer foam sticks / mini flags
          g.fillStyle = ink(i % 2 ? '#ffd45a' : '#ff7280');
          R(g, x - 0.48, yBase + 0.92, 0.12, 0.34);
          R(g, x + 0.36, yBase + 0.92, 0.12, 0.34);
        }
        // Front-facing head + hair + smiling eyes facing directly forward toward the pool!
        g.fillStyle = ink('#f6d4b8');
        C(g, x, yBase + 0.92, 0.24);
        g.fillStyle = ink(hair);
        g.beginPath(); g.arc(x, yBase + 0.98, 0.25, Math.PI * 0.95, Math.PI * 2.05); g.fill();
        g.fillStyle = ink('#2d2018', 'print');
        C(g, x - 0.08, yBase + 0.91, 0.032); C(g, x + 0.08, yBase + 0.91, 0.032);
      }
    }
    // White safety rail along the bottom edge of the stands
    g.fillStyle = ink('#f6f3ec'); R(g, -w / 2, 0.28, w, 0.12);
    for (let x = -w / 2 + 0.6; x <= w / 2 - 0.6; x += 2.2) R(g, x - 0.06, 0, 0.12, 0.36);
  }, w + 0.2, h + 0.35);
};
