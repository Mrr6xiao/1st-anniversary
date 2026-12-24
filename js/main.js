// 《1st Anniversary》 the world: one long printed page, a road that winds through 32 stations in four rows, the camera
// gliding from station to station; each station's cards fold up on their hinges as the camera arrives.
import * as THREE from 'three';
import * as P2 from '../papercraft/lib/paperkit-2d.js';
import { imageCard } from '../papercraft/lib/paperkit-3d.js';
import { createLife } from '../papercraft/lib/paper-life.js';
import { createHarness } from './harness.js';
import * as PC from './pieces.js';
import { STATIONS } from './data.js';
import { gatherLeaf } from './ginkgo.js';
import { BUILD } from './stations.js';
import { CUTS } from './manifest.js';
import * as UI from './ui.js';

const Q = new URLSearchParams(location.search);
const N = STATIONS.length, PER = 8, SP = 46, ROWZ = 58, DEG = Math.PI / 180;
// Keep room for each spread, but let the itinerary wander between cities.
const offsetsX = [0, -3, 4, 1, 5, 0, -4, 2];
const offsetsZ = [0, -6, 7, 1, -8, 5, 9, -3];
const centre = i => {
  const row = Math.floor(i / PER), col = i % PER, dir = row % 2 ? -1 : 1;
  return [(dir > 0 ? col : 7 - col) * SP + offsetsX[(col + row) % 8],
    -row * ROWZ + offsetsZ[(col + row * 3) % 8]];
};
const ROADZ = 7;
const smoother = u => { u = Math.max(0, Math.min(1, u)); return u*u*u*(10+u*(6*u-15)); };
const stops = STATIONS.map((_, i) => { const [x,z] = centre(i); return new THREE.Vector3(x, 0, z + ROADZ); });
const knots = [stops[0].clone().add(new THREE.Vector3(-26,0,2))];
const cityLegs = new Set([2,3,8,9,13,14,15,16,18,20,21,23,24,26,27,28]);
for (let i=0; i<N; i++) {
  const a=stops[i]; knots.push(a);
  if (i === N-1) break;
  const b=stops[i+1], bend=a.clone().lerp(b,0.52);
  if (i%PER === PER-1) bend.x += (Math.floor(i/PER)%2 ? -1 : 1)*24;
  else bend.z += cityLegs.has(i+1) ? 11 + 3*Math.sin(i) : 2.5*Math.cos(i);
  knots.push(bend);
}
knots.push(stops[N-1].clone().add(new THREE.Vector3(-24,0,1)));
const road = new THREE.CatmullRomCurve3(knots).getPoints(knots.length*14).map(p => [p.x,p.z]);
const RS = [0];
for (let j = 1; j < road.length; j++) RS.push(RS[j - 1] + Math.hypot(road[j][0] - road[j - 1][0], road[j][1] - road[j - 1][1]));
const roadIdx = (s) => { let lo = 0, hi = RS.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (RS[m] <= s) lo = m; else hi = m; } return lo; };
const roadAt = (s) => {
  s = Math.max(0, Math.min(RS[RS.length - 1], s));
  const j = roadIdx(s), k = Math.min(road.length - 1, j + 1), u = (s - RS[j]) / ((RS[k] - RS[j]) || 1);
  return [road[j][0] + (road[k][0] - road[j][0]) * u, road[j][1] + (road[k][1] - road[j][1]) * u, Math.sign(road[k][0] - road[j][0]) || 1];
};
const roadTangent = (s) => {
  const a = roadAt(s - 1.5), b = roadAt(s + 1.5);
  const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
  return [dx / l, dz / l];
};
const SI = STATIONS.map((_, i) => {
  const [cx, cz] = centre(i); let best = 0, bd = 1e9;
  road.forEach(([x, z], j) => { const d = (x - cx) ** 2 + (z - cz - ROADZ) ** 2; if (d < bd) { bd = d; best = j; } });
  return RS[best];
});

// ---- palettes by chapter -------------------------------------------------------------------------------------------
const GROUND = ['#e6eaf0', '#dbd0b6', '#e9d8be', '#d6d6ce', '#d5deb2', '#dfc99e', '#e6d1a4', '#e6eaf0'];
const GROUND_B = ['#f3f6fa', '#cbbda0', '#e8c6ae', '#c8ced0', '#c2d2a2', '#cab988', '#dab97a', '#f3f6fa'];

// ---- images ----------------------------------------------------------------------------------------------------------
const IMG = {};
async function loadImages(onProgress) {
  let done = 0;
  await Promise.all(CUTS.map((n) => new Promise((res) => {
    const im = new Image(); im.decoding = 'async'; im.src = `img/cut/${n}.webp`;
    im.onload = () => { IMG[n] = im; onProgress(++done / CUTS.length); res(); };
    im.onerror = () => { console.warn('missing', n); onProgress(++done / CUTS.length); res(); };
  })));
}
function tinted(name, tint) {
  const im = IMG[name], c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
  const g = c.getContext('2d'); g.drawImage(im, 0, 0);
  g.globalCompositeOperation = 'color'; g.fillStyle = tint; g.fillRect(0, 0, c.width, c.height);
  if (P2.toRGB(tint).reduce((a, b) => a + b, 0) > 600) { g.globalCompositeOperation = 'screen'; g.fillStyle = 'rgba(150,140,130,0.55)'; g.fillRect(0, 0, c.width, c.height); }
  g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0);
  return c;
}

// An illustration can contain several actors. Reserve every role printed on it together.
const CAST = new Map();
for (const [roles, names] of [
  [['her'], 's03_her_rider s06b_01 s07_her_gloves s08v3_01 s12v3_01 s13v3_01 s14_desk s14_bed_worried s14_bed_lookup s16_her_upset her_base_front s23v3_01 s27v3_04 s27b_02 s29v3_01 s29v3_02 s00b_03'],
  [['him'], 's03_him_laugh s06b_02 s07_him_gloves s08v3_02 s12v3_02 s13v3_02 s16_him_upset s19v3_01 s19v3_02 s22v3_01 s23v3_02 s24v3_01 s27v3_01 s27v3_02 s27v3_03 s27b_01 him_base_back s29v3_03 s00b_02'],
  [['her', 'him'], 's00_duo s01_duo s02_duo s04v3_01 s05_duo s06_duo s09b_01 s09_duo s10_duo s11v3_01 s11v3_02 s13v3_03 s15v3_01 s16_duo s16_snacks s17_duo s18v3_01 s18v3_02 s20v3_01 s20v3_03 s21v3_01 s21v3_03 s22v3_02 s26_duo_boxes s26_duo_key s13_highfive s28_welcome'],
  [['her', 'him', 'dog'], 's28v3_01 s28v3_02 s30_duo_walk_dog s30_duo_picnic'],
]) for (const name of names.split(' ')) CAST.set(name, roles);
function castOf(name) {
  if (name.startsWith('xiaohei_')) return ['dog'];
  if (name.startsWith('xixi_')) return ['cat'];
  if (name.startsWith('rival_')) return [name.split('_')[1]];
  return CAST.get(name);
}

const smallDevice = matchMedia('(pointer: coarse)').matches;
const NODES = new Map();
function cardNode(name, h, { tint = null, flipX = false, cross = false, glow = 0, label = null } = {}) {
  const key = `${name}|${tint}|${flipX}|${cross}|${glow}|${label ? JSON.stringify(label) : ''}`;
  let base = NODES.get(key);
  if (!base) {
    let im = tint ? tinted(name, tint) : IMG[name];
    if (label) im = labelled(im, label);
    const o = { height: h, paper: H.paper, flipX, rim: 0, contact: 0.09, tooth: 0.22, maxPx: smallDevice && !name.startsWith('horizon_') ? 384 : 768, cross };
    if (glow) { o.glow = glowMask(im); o.glowIntensity = glow; }
    base = { node: imageCard(im, o), h, glow };
    NODES.set(key, base);
  }
  const g = new THREE.Group(), c = base.node.clone();
  c.scale.multiplyScalar(h / base.h); g.add(c);
  if (base.glow) H.glowing(g);
  return g;
}
function labelled(im, { text, x = 0.5, y = 0.5, size = 0.12, color = '#3a2412', font = PC.FONT, weight = 700, spacing = 0 }) {
  const c = document.createElement('canvas'); c.width = im.naturalWidth || im.width; c.height = im.naturalHeight || im.height;
  const g = c.getContext('2d'); g.drawImage(im, 0, 0);
  g.font = `${weight} ${Math.round(size * c.height)}px ${font}`; g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (spacing) g.letterSpacing = `${spacing}px`;
  const lines = String(text).split('\n'), lh = size * c.height * 1.25;
  lines.forEach((ln, j) => g.fillText(ln, x * c.width, y * c.height + (j - (lines.length - 1) / 2) * lh));
  return c;
}
function glowMask(im) {
  const w = im.naturalWidth || im.width, hh = im.naturalHeight || im.height, c = document.createElement('canvas'); c.width = w; c.height = hh;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
  const d = g.getImageData(0, 0, w, hh), p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    const r = p[i], gg = p[i + 1], b = p[i + 2], mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), sat = mx ? (mx - mn) / mx : 0;
    const warm = (r + gg + b) / 3 > 170 && r - b > 45 && gg > 140, neon = mx > 205 && sat > 0.5;
    const v = p[i + 3] > 100 && (warm || neon) ? Math.round(165 * Math.min(1, sat * 1.9)) : 0;
    p[i] = p[i + 1] = p[i + 2] = v; p[i + 3] = 255;
  }
  g.putImageData(d, 0, 0);
  return c;
}

// ---- spinning paper wheel helper (clips o04_04.webp cleanly to circular tire and mounts on vehicle axles!) --------
let _wheelMat = null;
function wheelMaterial() {
  if (_wheelMat) return _wheelMat;
  const im = IMG.o04_04, c = document.createElement('canvas'); c.width = 160; c.height = 160;
  const g = c.getContext('2d');
  g.save();
  g.beginPath(); g.arc(80, 80, 74, 0, Math.PI * 2); g.clip();
  if (im) g.drawImage(im, -12, -12, 184, 184); // zoom slightly past outer cream halo to keep crisp black tire + silver 5-spokes
  else { g.fillStyle = '#22242a'; g.fillRect(0, 0, 160, 160); g.fillStyle = '#d4d0c6'; g.beginPath(); g.arc(80, 80, 44, 0, Math.PI * 2); g.fill(); }
  g.restore();
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  _wheelMat = new THREE.MeshLambertMaterial({ map: tex, transparent: true, alphaTest: 0.2, side: THREE.DoubleSide });
  return _wheelMat;
}
function attachWheels(hinge, { w, h, xs = [-0.332, 0.293], y = 0.275, r = 0.24, flip = false } = {}) {
  const mat = wheelMaterial(), geo = new THREE.PlaneGeometry(h * r * 2, h * r * 2), list = [];
  for (const fx of xs) {
    const xPos = (flip ? -fx : fx) * w;
    for (const zOff of [0.055, -0.055]) {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(xPos, h * y, zOff);
      hinge.pivot.add(m);
      list.push(m);
    }
  }
  hinge.wheels = { list, r: h * r, angle: 0 };
  return list;
}

// ======================================================================================================================
export async function boot() {
  UI.init({
    go, next, prev, begin, overview, replay, openAerialMap, closeAerialMap,
    finale: (cb) => runFinale(cb), N, road, centres: STATIONS.map((_, i) => centre(i)),
    at: (sec, fn) => timers.push({ t: now() + sec, fn, s: cur }),
    celebrate: () => {
      const f = fxApi(st[N - 1]);
      f.fireworks(16);
      weather.confetti.l.group.visible = true;
      weather.confetti.l.reset(H.target);
    },
  });
  await Promise.all([
    loadImages((f) => UI.progress(f * 0.7)),
    document.fonts.load('400 24px "LXGW WenKai"').catch(() => 0),
    document.fonts.load('700 24px "LXGW WenKai"').catch(() => 0),
  ]);
  await new Promise((r) => setTimeout(r, 30));
  await build();
  UI.progress(1);
  UI.ready();
  if (Q.has('s')) { begin(+Q.get('s')); }
}

let H, cam, life, fx, weather = {}, car = null, ribbons = null, trail = null, goldTrail = null, footprintTrail = null, heartClimax = null, atlasFlags = null;
const beams = [], stationBeacons = [], shockwaves = [];
const st = [];
let cur = 0, arrived = false, speedK = 1, ambientFinale = false, lastFinaleBurst = 0, mapMode = false;
const timers = [], tweens = [];

async function build() {
  const [x0c, z0c] = centre(0);
  H = createHarness({
    ground: '#e2d8c4', stock: '#f7f0e2',
    bounds: { x0: -40, x1: (PER - 1) * SP + 40, z0: -3 * ROWZ - 42, z1: 24 },
    view: { pitch: 33, dist: 47, closer: 1.16, target: [x0c, 3.0, z0c - 5.2] },
    autoOpen: false, roam: true, mood: 'night',
    light: { shadowExtent: 52 }, lens: { maxBlur: 1.65, focusBand: 0.85, grain: 0.004, chroma: 0.1, taps: 20 },
  });
  // Extend far clip plane so high-altitude bird's-eye overview frames 100% of all 32 stations without far clipping!
  H.camera.far = 2600;
  H.camera.updateProjectionMatrix();
  // Seamless warm paper table apron extending far beyond the printed sheet so portrait/high-altitude bird's-eye NEVER shows blank void!
  const apron = new THREE.Mesh(
    new THREE.PlaneGeometry(3200, 3200),
    new THREE.MeshLambertMaterial({ color: '#ddd1ba' }),
  );
  apron.rotation.x = -Math.PI / 2;
  apron.position.set((PER - 1) * SP / 2, -0.08, -1.5 * ROWZ);
  apron.receiveShadow = true;
  H.scene.add(apron);

  const groundFx = [];

  for (let i = 0; i < N; i++) {
    const [cx, cz] = centre(i);
    const S = { i, cx, cz, ticks: [], cast: new Map(), t0: 0, hinges: [], manual: new Set(), raised: new Set(), on: { arrive: [], leave: [] }, clicks: [], areas: [], weather: null, mood: STATIONS[i].mood, moodK: 0 };
    st.push(S);
    const n0 = H.hinges.length;
    if (i % 3 === 2) { UI.progress(0.7 + 0.28 * i / N); await new Promise((r) => setTimeout(r, 0)); }
    const W = (x, z) => [cx + x, cz + (z < -10 ? -10 + (z + 10) * 0.36 : z)];
    const after = (h, y) => { if (y) h.group.position.y += y; return h; };
    const animate = (duration, fn) => tween(duration, fn, i);
    const k = {
      H, i, cx, cz, images: IMG,
      card(name, x, z, h, { tint = null, y = 0, flipX = false, yaw = null, glow = 0, label = null } = {}) {
        if (!IMG[name]) { console.warn('no image', name); return k.p(PC.block(1, h, '#ccc'), x, z); }
        // Long skyline strips belong to one spread, including during the all-pages finale.
        const aspect = IMG[name].naturalWidth / IMG[name].naturalHeight;
        if (aspect > 5) h = Math.min(h, Math.max(14, 43 - Math.abs(x) * 1.4) / aspect);
        const node = cardNode(name, h, { tint, flipX, glow, label });
        const [wx, wz] = W(x, z);
        const hinge = after(H.popup(null, null, { node, height: h, x: wx, z: wz, yaw: yaw ?? (((i * 13 + x * 7) % 10) - 5) * 0.012 }), y);
        hinge.asset = name;
        hinge.roles = castOf(name);
        return hinge;
      },
      tree(name, x, z, h) {
        const [wx, wz] = W(x, z);
        return H.popup(null, null, { node: cardNode(name, h, { cross: true }), height: h, x: wx, z: wz, sway: 0.32, yaw: (x > 0 ? -1 : 1) * 0.42 });
      },
      p([pts, paint, holes], x, z, { yaw = null, scale = 1, y = 0 } = {}) {
        const [wx, wz] = W(x, z);
        return after(H.popup(pts, paint, { x: wx, z: wz, scale, holes: holes || null, yaw: yaw ?? (((i * 17 + x * 5) % 10) - 5) * 0.02 }), y);
      },
      house(x, z, o = {}) { const [wx, wz] = W(x, z); return PC.house(H, wx, wz, { yaw: o.yaw ?? 0.02 * (x > 0 ? -1 : 1), ...o }); },
      move(name, x, z, h, o = {}) {
        const a = k.card(name, x, z, h, o), b = k.card(name, x, z, h, { ...o, flipX: !o.flipX });
        a.twin = b; a.faces = (o.faces ?? 1) * (o.flipX ? -1 : 1); a.dir = o.dir ?? a.faces; b.group.visible = false;
        return a;
      },
      wheels(h, o) {
        attachWheels(h, o);
        if (h.twin) attachWheels(h.twin, { ...o, flip: !o.flip });
        return h;
      },
      isUp: (h) => S.raised.has(h) && h.open && !h.pending && h.p > 0.6,
      manual(h) { S.manual.add(h); if (h.twin) S.manual.add(h.twin); return h; },
      raise: (h, d = 0) => { raiseCard(S, h, d); if (h.twin) raiseCard(S, h.twin, d); },
      lower: (h, d = 0) => { S.raised.delete(h); H.fold(h, false, d); if (h.twin) { S.raised.delete(h.twin); H.fold(h.twin, false, d); } },
      at: (sec, fn) => timers.push({ t: now() + sec / speedK, fn, s: i }),
      every: (sec, fn, n) => { for (let j = 1; j <= n; j++) k.at(sec * j, fn); },
      on: (ev, fn) => S.on[ev].push(fn),
      click: (h, fn) => S.clicks.push({ obj: h.group, hinge: h, fn }),
      area: (ax0, az0, ax1, az1, fn) => S.areas.push({ x0: cx + Math.min(ax0, ax1), x1: cx + Math.max(ax0, ax1), z0: cz + Math.min(az0, az1), z1: cz + Math.max(az0, az1), fn }),
      hop: (h, k2 = 1) => animate(0.5, (u) => { h.group.position.y = (h.y0 ??= h.group.position.y) + Math.sin(Math.PI * u) * 0.9 * k2; }),
      rock: (h, amp, period) => { h.rock = { amp, period }; },
      swing: (h) => animate(2.2, (u) => { h.pivot.rotation.z = Math.sin(u * Math.PI * 5) * 0.16 * (1 - u); }),
      spin: (h, turns, dur) => animate(dur, (u) => { h.pivot.rotation.y = (1 - Math.cos(Math.PI * u)) / 2 * turns * Math.PI * 2; }),
      fly: (h, a, b, dur) => animate(dur, (u) => {
        const e = (1 - Math.cos(Math.PI * u)) / 2;
        h.group.position.set(cx + a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e + Math.sin(Math.PI * e) * 1.6, cz + a[2] + (b[2] - a[2]) * e);
        h.group.rotation.z = Math.sin(Math.PI * 2 * e) * 0.15;
      }),
      slide: (h, a, b, dur) => animate(dur, (u) => {
        const e = smoother(u);
        h.group.position.set(cx + a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, cz + a[2] + (b[2] - a[2]) * e);
      }),
      glow: (h, v) => h.group.traverse((o) => o.userData.setGlow?.(v)),
      glowAll: (v) => S.hinges.forEach((h) => h.group.traverse((o) => o.userData.setGlow?.(v))),
      mood: (v) => { S.moodK = v; animate(1.6, (u) => applyMood(S.mood, S.mood, 0, v * u)); },
      setMoodPos: (p) => applyMoodPos(p),
      speed: (v) => { speedK = v; },
      weather: (kind) => { S.weather = kind; },
      freeze: (kind, on) => { if (weather[kind]) weather[kind].frozen = on; },
      ground: (kind, o) => groundFx.push({ kind, o, cx, cz }),
      carPark: (x, z) => { S.park = [cx + x, cz + z]; },
      bob: (h, amp = 0.3, period = 2.4, phase = 0) => { h.bob = { amp, period, phase }; return h; },
      blink: (h, period = 1.2, lo = 0.3, hi = 1.4) => { h.blink = { period, lo, hi, ph: Math.random() * 6 }; return h; },
      walk: (h, x0, x1, speed, flat = false) => { h.walker = { x0: cx + x0, x1: cx + x1, speed, flat }; return h; },
      swap: (a, b, d = 0) => { k.lower(a, d); k.raise(b, d + 0.72); },
      loop: (sec, fn) => k.on('arrive', () => { fn(); k.every(sec, fn, 60); }),
      beam: (x, z, o = {}) => beams.push(makeBeam(cx + x, cz + z, o)),
      noFill: () => { S.noFill = true; },
      hideRoadCar: () => { S.hideRoadCar = true; },
      focusZ: (dz) => { S.focusZ = dz; },
      tick: (fn) => S.ticks.push(fn),
      fx: null, ui: UI.stationApi(i),
    };
    k.fx = fxApi(S);
    BUILD[i](k);
    const d = STATIONS[i];
    if (i > 0 && i < N - 1) k.p(PC.signBoard(d.sign || d.place.split(' · ').pop().slice(0, 9), d.date), -7.4, 2.6, { yaw: 0.18, scale: 0.8 });
    if (!S.noFill) fill(k, d.ch, i);
    S.hinges = H.hinges.slice(n0);
    for (const h of S.hinges) h.initial = {
      position: h.group.position.clone(), rotation: h.group.rotation.clone(), pivot: h.pivot.rotation.clone(),
      visible: h.group.visible, walker: h.walker, bob: h.bob, dir: h.dir,
    };
  }

  // ---- grand finale per-station glowing beacons (warm halo + starlight pillar + expanding shockwave ring!) ----------
  const haloTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
    gr.addColorStop(0, 'rgba(255,252,226,1)'); gr.addColorStop(0.28, 'rgba(255,220,126,0.85)'); gr.addColorStop(0.65, 'rgba(255,176,82,0.28)'); gr.addColorStop(1, 'rgba(255,160,60,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const ringTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 34, 64, 64, 62);
    gr.addColorStop(0, 'rgba(255,232,140,0)'); gr.addColorStop(0.55, 'rgba(255,238,168,0.95)'); gr.addColorStop(0.82, 'rgba(255,196,90,0.45)'); gr.addColorStop(1, 'rgba(255,196,90,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const pillarTex = (() => {
    const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d');
    const gv = g.createLinearGradient(0, 0, 0, 256);
    gv.addColorStop(0, 'rgba(255,244,200,0)'); gv.addColorStop(0.55, 'rgba(255,226,138,0.55)'); gv.addColorStop(1, 'rgba(255,248,220,0.95)');
    g.fillStyle = gv; g.fillRect(0, 0, 64, 256);
    const gh = g.createLinearGradient(0, 0, 64, 0);
    gh.addColorStop(0, 'rgba(0,0,0,1)'); gh.addColorStop(0.5, 'rgba(0,0,0,0)'); gh.addColorStop(1, 'rgba(0,0,0,1)');
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = gh; g.fillRect(0, 0, 64, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();

  const haloGeo = new THREE.PlaneGeometry(24, 24);
  const pillarGeo = new THREE.PlaneGeometry(10.5, 48);
  const ringGeo = new THREE.PlaneGeometry(1, 1);
  for (let i = 0; i < N; i++) {
    const [cx, cz] = centre(i);
    const halo = new THREE.Mesh(haloGeo, new THREE.MeshBasicMaterial({ map: haloTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    halo.rotation.x = -Math.PI / 2; halo.position.set(cx, 0.26, cz + ROADZ - 1); halo.renderOrder = 3;
    const pillar = new THREE.Mesh(pillarGeo, new THREE.MeshBasicMaterial({ map: pillarTex, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false }));
    pillar.position.set(cx, 24, cz + ROADZ - 1); pillar.renderOrder = 4;
    const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ map: ringTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(cx, 0.3, cz + ROADZ - 1); ring.renderOrder = 4;
    H.scene.add(halo, pillar, ring);
    stationBeacons.push({ halo, pillar, ring, lit: 0, target: 0, ringT: -1 });
  }

  // ---- the ET5 car with spinning 5-spoke wheels & smooth curve-following steering ------------------------------------
  const p4 = st[4].park;
  const CAR_H = 2.35, CAR_W = CAR_H * 689 / 238;
  car = {
    R: H.popup(null, null, { node: cardNode('o04_01', CAR_H, { flipX: true }), height: CAR_H, x: p4[0], z: p4[1], yaw: 0 }),
    L: H.popup(null, null, { node: cardNode('o04_01', CAR_H), height: CAR_H, x: p4[0], z: p4[1], yaw: 0 }),
    lastS: SI[4], lastDir: 1, yawNow: 0,
  };
  attachWheels(car.L, { w: CAR_W, h: CAR_H, xs: [-0.332, 0.293], y: 0.275, r: 0.24, flip: false });
  attachWheels(car.R, { w: CAR_W, h: CAR_H, xs: [-0.332, 0.293], y: 0.275, r: 0.24, flip: true });
  car.L.group.visible = false;


  // ---- the printed page: continuous watercolor topographic atlas (coastal sea washes, winding rivers, hills,
  // mounted paper station scenes, red-dashed journey stitch line, crimson station pins & vintage compass rose!) -------
  H.printGround(({ g, ppu, X, Z, rnd, washes, torn, bandOf, line, water }) => {
    washes(['#e1d7c4', '#f1e8d4', '#d6cbb5']);
    // Subtle vintage atlas latitude/longitude hairline grid
    g.save();
    g.strokeStyle = 'rgba(138, 108, 76, 0.13)';
    g.lineWidth = Math.max(1, 0.08 * ppu);
    for (let gx = -30; gx <= 350; gx += 32) { g.beginPath(); g.moveTo(X(gx), Z(-215)); g.lineTo(X(gx), Z(22)); g.stroke(); }
    for (let gz = -210; gz <= 20; gz += 29) { g.beginPath(); g.moveTo(X(-35), Z(gz)); g.lineTo(X(355), Z(gz)); g.stroke(); }
    g.restore();

    // Watercolor coastal sea rim along the eastern margin (celadon-blue coastal wash!)
    const seaEast = [[326, 24], [358, 24], [358, -216], [316, -216]];
    for (let z = -210; z <= 20; z += 14) seaEast.push([324 + Math.sin(z * 0.055) * 14 + Math.cos(z * 0.13) * 6, z]);
    water(seaEast, { colors: ['#9ec0cb', '#7ea6b5'], rim: '#efe4cc', foam: 'rgba(250,245,232,0.72)', flow: 0.08 });

    // Winding watercolor rivers & sage topographic hills weaving between the 4 rows!
    for (let rv = 0; rv < 3; rv++) {
      const baseZ = -28 - rv * ROWZ;
      const rPts = [];
      for (let x = -38; x <= 352; x += 4) rPts.push([x, baseZ + Math.sin(x * 0.032 + rv * 1.9) * 8.5 + Math.cos(x * 0.075) * 3.5]);
      water(bandOf(rPts, 2.2), { colors: ['#98bcc9', '#82aab9'], rim: '#ebe0c8', flow: 0.12 });
    }
    const hillSpots = [[-16, -32, 18], [62, -26, 22], [150, -34, 24], [248, -28, 20], [32, -88, 22], [122, -84, 26], [218, -90, 22], [295, -86, 18], [78, -146, 24], [182, -142, 26], [278, -148, 20]];
    for (const [hx, hz, hr] of hillSpots) {
      const hPts = [];
      for (let a = 0; a < 20; a++) { const t = (a / 20) * Math.PI * 2, rr = hr * (0.82 + 0.18 * Math.sin(t * 3 + hx)); hPts.push([hx + Math.cos(t) * rr, hz + Math.sin(t) * rr * 0.56]); }
      torn(hPts, 'rgba(164, 178, 126, 0.34)');
      g.save();
      g.strokeStyle = 'rgba(136, 118, 86, 0.22)'; g.lineWidth = Math.max(1, 0.11 * ppu);
      g.beginPath();
      hPts.forEach(([px, pz], idx) => (idx ? g.lineTo(X(px), Z(pz)) : g.moveTo(X(px), Z(pz))));
      g.closePath(); g.stroke();
      g.restore();
    }

    for (let i = 0; i < N; i++) {
      const [cx, cz] = centre(i), ch = STATIONS[i].ch;
      const medPts = [];
      for (let a = 0; a < 26; a++) {
        const t = (a / 26) * Math.PI * 2;
        medPts.push([cx + Math.cos(t) * (22 + (rnd() - 0.5) * 1.4), cz - 7.5 + Math.sin(t) * (21.5 + (rnd() - 0.5) * 1.4)]);
      }
      torn(medPts, P2.rgba(GROUND[ch], 0.88));
      for (let b = 0; b < 4; b++) {
        const bx = cx + (rnd() - 0.5) * 32, bz = cz - 9 + (rnd() - 0.5) * 30, r = 3 + rnd() * 5, pts = [];
        for (let a = 0; a < 14; a++) { const t = a / 14 * Math.PI * 2, rr = r * (0.8 + rnd() * 0.35); pts.push([bx + Math.cos(t) * rr, bz + Math.sin(t) * rr * 0.6]); }
        torn(pts, P2.rgba(GROUND_B[ch], 0.27), 'rgba(255,248,230,0.12)');
      }
    }
    // Each scene has its own mounted piece of paper beneath the folded scenery.
    // Ground illustrations (sea, lawn, floorboards) are printed over this base.
    const stocks = {
      snow: ['#e8edf0', '#d5dfe2'], stone: ['#d0c8b9', '#b9ac99'],
      sand: ['#e4d2ad', '#d2bc94'], lawn: ['#c6c99c', '#afb48c'],
      warm: ['#d9c3a4', '#c7af8e'], slate: ['#b9b7b1', '#a6a39d'],
    };
    const surfaces = 'snow sand slate stone stone stone slate warm snow sand slate lawn warm stone stone stone slate warm sand warm lawn stone warm lawn lawn warm lawn stone stone warm lawn snow'.split(' ');
    for (const [i, kind] of surfaces.entries()) {
      const [cx, cz] = centre(i), [paper, ink] = stocks[kind];
      const shape = [[-19,-16],[-16,-19],[16,-19],[19,-16],[19,1.6],[16.8,4.4],[-16.8,4.4],[-19,1.6]];
      const outline = shape.map(([x,z]) => [cx+x,cz+z]);
      torn(outline.map(([x,z]) => [x,z+0.22]), ink, 'rgba(104,79,51,.18)');
      torn(outline, paper, 'rgba(255,247,223,.74)');
      if (['stone','slate'].includes(kind)) {
        for (let row = 0; row < 10; row++) {
          const z = cz - 16 + 2 * row;
          line([[cx-18,z],[cx+18,z]], 0.035, 'rgba(88,76,65,.19)');
          for (let x = cx-16 + row%2*2; x < cx+17; x += 4)
            line([[x,z],[x,z+2]], 0.035, 'rgba(88,76,65,.15)');
        }
      } else {
        for (let n = 0; n < 90; n++) {
          const x = cx + (rnd()-.5)*34, z = cz-6 + (rnd()-.5)*18;
          line([[x,z],[x+.12+rnd()*.25,z-.07]], 0.046, ink);
        }
      }
    }
    for (const { kind, o, cx, cz } of groundFx) {
      if (kind === 'sea') {
        const z0 = cz + o.z0, z1 = cz + o.z1, pts = [];
        for (let x = cx - 26; x <= cx + 26; x += 2) pts.push([x, z0 + Math.sin(x * 0.3) * 0.8]);
        pts.push([cx + 26, z1 - 12], [cx - 26, z1 - 12]);
        water(pts, { colors: [o.color || '#3e5e8e', P2.shade(o.color || '#3e5e8e', -0.25)], rim: '#efe2c4', foam: 'rgba(250,244,228,0.85)', flow: 0.1 });
      }
      if (kind === 'lake') {
        const pts = []; for (let a = 0; a < 40; a++) { const t = a / 40 * Math.PI * 2; pts.push([cx + o.x + Math.cos(t) * o.rx * (1 + 0.06 * Math.sin(t * 3)), cz + o.z + Math.sin(t) * o.rz]); }
        water(pts, { colors: ['#3e5070', '#2e3e5a'], rim: '#d8d4c8' });
      }
      if (kind === 'river') {
        const pts = []; for (let x = cx - 26; x <= cx + 26; x += 1) pts.push([x, cz + o.z + Math.sin(x * 0.15) * 0.8]);
        water(bandOf(pts, 2.2), { colors: ['#7a98a8', '#5a7888'], rim: '#e8e4da', flow: 0 });
      }
      if (kind === 'meadow') {
        const pts = []; for (let x = cx - 24; x <= cx + 24; x += 0.8) pts.push([x, cz - 12 + Math.sin(x * 0.35) * 3.2 + Math.sin(x * 0.11) * 2]);
        water(bandOf(pts, 0.9), { colors: ['#8ab0c8', '#e8a85a'], rim: '#c8d8a0' });
      }
      if (kind === 'tile') {
        for (let x = cx - 9; x < cx + 9; x += 1.2) for (let z = cz - 8.5; z < cz + 3; z += 1.2) {
          g.fillStyle = (Math.round((x - cx) / 1.2) + Math.round((z - cz) / 1.2)) % 2 ? '#d4e8e0' : '#eef5f1';
          g.fillRect(X(x), Z(z), 1.18 * ppu, 1.18 * ppu);
        }
      }
      if (kind === 'creek') {
        const pts = []; for (let x = cx - 26; x <= cx + 26; x += 0.8) pts.push([x, cz + o.z + o.a * Math.sin((x - cx) * o.f) + 0.5 * Math.sin((x - cx) * 0.6)]);
        water(bandOf(pts, 0.75), { colors: ['#9cc8dc', '#7aaccc'], rim: '#dfe8c8', flow: 0.2 });
      }
      if (kind === 'flight') {
        const pts = []; for (let u = 0; u <= 1.0001; u += 0.02) pts.push([cx + o.x0 + (o.x1 - o.x0) * u, cz + o.z + o.bend * Math.sin(Math.PI * u)]);
        g.setLineDash([0.45 * ppu, 0.35 * ppu]); line(pts, 0.16, '#c8402e'); g.setLineDash([]);
      }
      if (kind === 'pool') {
        const x0 = cx - 10, x1 = cx + 16, z0 = cz - 12, z1 = cz - 2;
        water([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], { colors: ['#5ab4d8', '#3a94c0'], rim: '#f2f2ee', edge: 'cut', marks: 'none' });
        for (let k2 = 1; k2 < 5; k2++) {
          const zz = z0 + (z1 - z0) * k2 / 5;
          g.setLineDash([0.5 * ppu, 0.3 * ppu]); line([[x0 + 0.4, zz], [x1 - 0.4, zz]], 0.18, k2 % 2 ? '#e8584a' : '#f6efe0'); g.setLineDash([]);
        }
      }
      if (kind === 'floor') {
        for (let x = cx - 12; x < cx + 12; x += 1.1) { g.fillStyle = (Math.round(x) % 2) ? '#c9a06e' : '#bb9262'; g.fillRect(X(x), Z(cz - 9.4), 1.08 * ppu, 13 * ppu); }
      }
      if (kind === 'lawn') {
        const pts = []; for (let a = 0; a < 36; a++) { const t = a / 36 * Math.PI * 2; pts.push([cx + Math.cos(t) * 19 * (1 + 0.05 * Math.sin(t * 4)), cz - 3.5 + Math.sin(t) * 10.5]); }
        torn(pts, 'rgba(136, 168, 98, 0.88)');
        const inner = []; for (let a = 0; a < 28; a++) { const t = a / 28 * Math.PI * 2; inner.push([cx + Math.cos(t) * 13.5, cz - 2.2 + Math.sin(t) * 7.2]); }
        torn(inner, 'rgba(168, 194, 118, 0.62)');
        // Checkered warm picnic cloth patch right in front of the red walls
        for (let ix = 0; ix < 6; ix++) for (let iz = 0; iz < 4; iz++) {
          g.fillStyle = (ix + iz) % 2 ? 'rgba(232, 118, 96, 0.72)' : 'rgba(252, 246, 232, 0.82)';
          g.fillRect(X(cx - 1.2 + ix * 0.85), Z(cz - 0.6 + iz * 0.85), 0.85 * ppu, 0.85 * ppu);
        }
      }
    }
    const R = road.map(([x, z]) => [x, z]);
    torn(bandOf(R, 2.7), '#f2e6cb');
    // Cartographic red-dashed journey stitch line + crimson route pins + vintage compass rose!
    g.save();
    g.setLineDash([1.15 * ppu, 0.75 * ppu]);
    line(R, 0.24, 'rgba(182, 52, 46, 0.68)');
    g.setLineDash([]);
    for (let i = 0; i < N; i++) {
      const [cx, cz] = centre(i);
      const px = X(cx), pz = Z(cz + ROADZ);
      g.fillStyle = '#c43b34';
      g.beginPath(); g.arc(px, pz, 1.3 * ppu, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#fbf3e2'; g.lineWidth = 0.28 * ppu; g.stroke();
      g.fillStyle = '#fff7e6';
      g.beginPath(); g.arc(px, pz, 0.45 * ppu, 0, Math.PI * 2); g.fill();
    }
    const cpx = X(-22), cpz = Z(8), cr = 5.5 * ppu;
    g.strokeStyle = 'rgba(128, 94, 64, 0.48)'; g.lineWidth = Math.max(1, 0.14 * ppu);
    g.beginPath(); g.arc(cpx, cpz, cr, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(cpx, cpz - cr * 1.25); g.lineTo(cpx, cpz + cr * 1.25); g.moveTo(cpx - cr * 1.25, cpz); g.lineTo(cpx + cr * 1.25, cpz); g.stroke();
    g.fillStyle = 'rgba(176, 52, 46, 0.68)';
    g.beginPath(); g.moveTo(cpx, cpz - cr * 1.25); g.lineTo(cpx + cr * 0.28, cpz); g.lineTo(cpx - cr * 0.28, cpz); g.closePath(); g.fill();
    g.restore();
  }, { ppu: smallDevice ? 6 : 11 });

  // ---- life & particle effects ---------------------------------------------------------------------------------------
  const L = (seed) => createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed, box: { w: 16, d: 14, h: 6 } });
  const mk = (name, f) => { const l = L(name.length * 31 + 7); f(l); l.group.visible = false; weather[name] = { l, frozen: false }; };
  mk('snow', (l) => {
    l.fallers({ count: 190, cut: 'flake', colors: ['#ffffff', '#f2f7ff'], size: [0.08, 0.14], fall: [0.28, 0.5], ground: 0.02 });
    l.fallers({ count: 48, cut: 'flake', colors: ['#ffffff', '#f5f9ff'], size: [0.16, 0.22], fall: [0.18, 0.28], sway: 0.85, ground: 0.02 });
    l.motes({ count: 38, cut: 'disc', colors: ['#fff8e4', '#eef5ff'], size: [0.045, 0.085], speed: [0.1, 0.24], height: [0.8, 3.8], glow: 1.25 });
  });
  mk('rain', (l) => l.fallers({ count: 220, cut: 'streak', streak: true, colors: ['#c8d4e0', '#dbe4ee'], size: [0.1, 0.16], fall: [3.2, 4.2] }));
  mk('petals', (l) => l.fallers({ count: 105, cut: 'petal', colors: ['#f6c0cc', '#f2a8b8', '#fbe0e6', '#ffdbe5'], size: [0.11, 0.19], fall: [0.24, 0.44] }));
  mk('leaves', (l) => l.fallers({ count: 90, cut: 'leaf', colors: ['#e8b040', '#d8783a', '#c8502a', '#f0c850'], size: [0.15, 0.24] }));
  mk('bubbles', (l) => l.motes({ count: 55, cut: 'disc', colors: ['#eef9ff', '#fdf2ff', '#fff8ec', '#ecfff8'], size: [0.055, 0.11], speed: [0.18, 0.38], height: [1.0, 4.8], rise: 0.34, glow: 0.92 }));
  mk('confetti', (l) => l.fallers({ count: 160, cut: 'confetti', colors: ['#f6efe0', '#ffd45a', '#e8584a', '#7fc4a8'], size: [0.12, 0.18], fall: [0.55, 0.95] }));
  mk('glow', (l) => l.motes({ count: 25, cut: 'disc', colors: ['#ffe7a0', '#fff3c8', '#ffd0a0'], size: [0.024, 0.05], speed: [0.1, 0.3], height: [0.6, 4.2], rise: 0.05, glow: 1.5 }));

  life = L(91);
  const heart = () => { const p = []; for (let i = 0; i < 24; i++) { const t = i / 24 * Math.PI * 2; p.push([16 * Math.sin(t) ** 3 / 34, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 34]); } return p; };
  const starCut = () => { const p = []; for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.22 : 0.5; p.push([Math.cos(a) * r, Math.sin(a) * r]); } return p; };
  const noteCut = () => [[-0.28, -0.34], [-0.08, -0.42], [0.08, -0.32], [0.08, 0.45], [0.42, 0.3], [0.42, 0.14], [0.16, 0.24], [0.16, -0.34], [-0.02, -0.46], [-0.26, -0.42]];
  const flowerCut = () => { const p = []; for (let i = 0; i < 25; i++) { const a = (i / 25) * Math.PI * 2, r = 0.24 + 0.24 * Math.abs(Math.cos(a * 2.5)); p.push([Math.cos(a) * r, Math.sin(a) * r]); } return p; };

  fx = {
    fire: life.bursts({ capacity: 2200, cut: 'confetti', colors: ['#ffd45a', '#ff5e78', '#7ad4ff', '#fff6dc', '#c68eff', '#ffaa4a'], size: [0.12, 0.24], gravity: 0.42, drag: 1.35, glow: 1.85 }),
    hearts: life.bursts({ capacity: 260, cut: heart, colors: ['#ff5a6e', '#ff8598', '#ff6e7f'], size: [0.11, 0.18], gravity: -0.16, drag: 2.2, glow: 0.95 }),
    water: life.bursts({ capacity: 360, cut: 'disc', colors: ['#bfe4f4', '#e8f6fb', '#8fcbe6'], size: [0.07, 0.12], gravity: 1.8, drag: 0.6, glow: 0.85 }),
    confetti: life.bursts({ capacity: 700, cut: 'confetti', colors: ['#f6efe0', '#ffd45a', '#e8584a', '#7fc4f0', '#f4a0c0'], size: [0.09, 0.14], gravity: 0.34, drag: 1.8 }),
    gold: life.bursts({ capacity: 700, cut: starCut, colors: ['#ffd45a', '#fff2b2', '#f2b840', '#ffffff'], size: [0.1, 0.2], gravity: 0.22, drag: 1.85, glow: 1.55 }),
    bubble: life.bursts({ capacity: 220, cut: 'disc', colors: ['#eaf8ff', '#fceeff', '#effef6', '#fff8e8'], size: [0.06, 0.13], gravity: -0.07, drag: 1.7, glow: 0.95 }),
    fizz: life.bursts({ capacity: 160, cut: 'disc', colors: ['#ffe9a8', '#fff6d8', '#f6d27a'], size: [0.035, 0.07], gravity: -0.5, drag: 1.2, glow: 1.2 }),
    breath: life.bursts({ capacity: 160, cut: 'disc', colors: ['#fffaf2', '#f2f7ff'], size: [0.04, 0.075], gravity: -0.22, drag: 2.7, glow: 0.95 }),
    snow: life.bursts({ capacity: 340, cut: 'flake', colors: ['#ffffff', '#f2f7ff', '#fcfdff'], size: [0.08, 0.15], gravity: 0.24, drag: 2.2, glow: 0.95 }),
    spark: life.bursts({ capacity: 600, cut: starCut, colors: ['#ffe28a', '#fff3c8', '#ffd45a'], size: [0.09, 0.18], gravity: -0.05, drag: 2.3, glow: 1.55 }),
    notes: life.bursts({ capacity: 160, cut: noteCut, colors: ['#ffe28a', '#f6a8b8', '#9ad4ff', '#fff4d8'], size: [0.12, 0.19], gravity: -0.18, drag: 2.1, glow: 1.2 }),
    petals: life.bursts({ capacity: 220, cut: 'petal', colors: ['#f8c6d2', '#f4a8b8', '#ffe6ec'], size: [0.11, 0.18], gravity: 0.12, drag: 2.2, glow: 0.85 }),
    flowers: life.bursts({ capacity: 300, cut: flowerCut, colors: ['#ffe89e', '#fff6d2', '#ffd0a8', '#f8c6d2'], size: [0.18, 0.3], gravity: -0.06, drag: 2.3, glow: 1.55 }),
  };
  ribbons = makeRibbons();
  trail = makeTrail();
  goldTrail = makeTrail({ w: 2.2, color: '#ffcf66', opacity: 0.85, add: true });
  footprintTrail = makeFootprintTrail();
  heartClimax = makeStarlightHeartClimax();
  atlasFlags = makeAtlasPins();

  // ---- the camera: pulled higher & farther for full backdrop visibility + full-world panoramic bird's-eye -----------
  const T = (i) => { const [cx, cz] = centre(i); return new THREE.Vector3(cx, 3.0, cz - 5.2); };
  const WORLD_MID = new THREE.Vector3((PER - 1) * SP / 2, 0, -1.5 * ROWZ - 6);
  let noteLiftCur = 0, lastViewKey = '';
  cam = {
    from: T(0), to: T(0), cur: T(0), t0: 0, dur: 0.01, i0: 0, i1: 0,
    yaw: 0, pitch: 0, high: 0, highTo: 0, highCrane: null,
    intro: 1, warpFlashFired: false,
  };

  H.setCameraController((t, dt, c) => {
    const u = Math.min(1, (t - cam.t0) / cam.dur), e = smoother(u);
    let swing = 0;
    if (cam.path) {
      const sNow = cam.s0 + (cam.s1 - cam.s0) * e, rp = roadAt(sNow), r0 = roadAt(cam.s0), r1 = roadAt(cam.s1);
      cam.sCur = sNow; cam.moving = u < 1;
      cam.cur.set(
        rp[0] + (cam.from.x - r0[0]) * (1 - e) + (cam.to.x - r1[0]) * e,
        3.0,
        rp[1] + (cam.from.z - r0[1]) * (1 - e) + (cam.to.z - r1[1]) * e,
      );
      const [tx,tz] = roadTangent(sNow);
      swing = (tx*5 - tz*12)*Math.sign(cam.s1-cam.s0)*Math.sin(Math.PI*e);
    } else {
      cam.cur.lerpVectors(cam.from, cam.to, e);
    }

    if (cam.highCrane) {
      const hu = Math.min(1, (t - cam.highCrane.t0) / cam.highCrane.dur);
      cam.high = cam.highCrane.from + (cam.highCrane.to - cam.highCrane.from) * smoother(hu);
      if (hu >= 1) cam.highCrane = null;
    } else {
      cam.high += (cam.highTo - cam.high) * (1 - Math.exp(-dt * 2.0));
    }

    let far = cam.direct ? 0 : Math.sin(Math.PI * e) * (cam.path ? 0.14 + (cityLegs.has(Math.max(cam.i0,cam.i1)) ? 0.24 : 0) + Math.min(0.65, cam.len / 310) : 0.1);
    if (cam.warp) {
      far += Math.pow(Math.sin(Math.PI * e), 1.4) * 1.45;
      swing += Math.sin(Math.PI * e) * Math.sin(Math.PI * e) * 16;
      if (u >= 0.90 && !cam.warpFlashFired) {
        cam.warpFlashFired = true;
        UI.flash();
      }
    }

    const aspect = c.frame.aspect;
    const tall = 1 + 0.51 * smoother((1.65 - aspect) / 1.18);
    const ie = smoother(cam.intro), he = smoother(cam.high);
    const normalDist = 50.8 * tall * (1 + far) * (1 + ie * 2);
    // On portrait mobile (aspect < 1), smoothly rotate aerial overview 90° so the wide 8-col map runs tall vertically down the iPhone screen — filling it richly with zero clipping!
    const portraitRotate = aspect < 1 ? 90 * he : 0;
    const overviewDist = aspect >= 1
      ? Math.max(560, 975 / Math.min(1.85, aspect))
      : Math.max(810, 440 / Math.max(0.42, aspect));
    const dist = normalDist + (overviewDist - normalDist) * he;
    const staticMobileMap = smallDevice && mapMode;
    const overviewSway = (mapMode || cam.direct) ? 0 : he * Math.sin(t * 0.22) * (aspect < 1 ? 2.2 : 4.2);
    // Dramatic oblique aerial-atlas pitch (~50° desktop, ~66° portrait mobile) preserves vertical 3D buildings & station keyword flags!
    const pitch = (33 + cam.pitch * (1 - he) + he * (aspect < 1 ? 33 : 18) + ie * 4 + far * 8) * DEG;
    const idleBreath = (cam.direct || staticMobileMap) ? 0 : Math.sin(t * 0.21) * 0.45 * (1 - he * 0.6);
    const yaw = (cam.yaw * (1 - he) + swing + portraitRotate + overviewSway + idleBreath) * DEG;
    UI.tiltShift(he > 0.35 && !staticMobileMap);
    if (atlasFlags) atlasFlags.update(he, t, dt, heartClimax ? heartClimax.darkness() : 0);

    c.target.copy(cam.cur);
    if (he > 0.001) c.target.lerp(WORLD_MID, he);
    c.camera.position.set(
      c.target.x + Math.sin(yaw) * Math.cos(pitch) * dist,
      c.target.y + Math.sin(pitch) * dist,
      c.target.z + Math.cos(yaw) * Math.cos(pitch) * dist,
    );
    c.camera.lookAt(c.target);
    // On portrait mobile (aspect < 1), smoothly lift the 3D scene into the upper half above the bottom story card!
    const noteEl = document.getElementById('note');
    const noteMin = !!noteEl?.classList.contains('min');
    const wantLift = (aspect < 1 && !staticMobileMap) ? (noteMin ? 0.035 : 0.148) * (1 - he) * (1 - ie) : 0;
    noteLiftCur += (wantLift - noteLiftCur) * (1 - Math.exp(-dt * 7.5));
    if (Math.abs(wantLift - noteLiftCur) < 0.003 || (staticMobileMap && he > 0.85)) noteLiftCur = wantLift;
    const shiftPx = aspect < 1 ? Math.round(c.frame.h * noteLiftCur) : 0;
    const viewKey = `${c.frame.w}x${c.frame.h}:${shiftPx}`;
    if (viewKey !== lastViewKey) {
      lastViewKey = viewKey;
      if (shiftPx > 0) c.camera.setViewOffset(c.frame.w, c.frame.h, 0, shiftPx, c.frame.w, c.frame.h);
      else c.camera.clearViewOffset();
    }
    const fz = st[cur]?.focusZ ?? 2.2;
    c.setFocus(c.target.x, 2, c.target.z + fz * (1 - he));

    if (he > 0.01) {
      if (mapMode) {
        // Clear, bright warm-daylight watercolor atlas for interactive 3D map picking (no Christmas tree, no night darkening!)
        H.mixMood('day', 'golden', 0.22 * he);
      } else if (cam.direct) {
        // Pure straight-line dive from aerial map: smoothly blend daylight atlas into target station mood without dusk flash!
        applyMood('day', STATIONS[cam.i1].mood, 1 - he, 0);
      } else {
        // Bright twilight while stations light sequentially -> deepens smoothly into rich velvety starry night when the Starlight Tree blooms!
        const climaxDark = heartClimax ? heartClimax.darkness() : 0;
        H.mixMood('dusk', 'night', Math.min(0.88, he * (0.16 + climaxDark * 0.68)));
      }
    } else if (cam.direct && arrived) {
      cam.direct = false;
    }

    const distScale = Math.max(1, dist / (51 * tall));
    const clearK = Math.max(he, ie * 0.85);
    const baseBlur = st[cur]?.focusZ != null ? 1.1 : 1.65;
    c.post.o.maxBlur = staticMobileMap ? 0 : baseBlur * (1 - he * 0.96) * (1 - ie * 0.65);
    c.post.o.grain = staticMobileMap ? 0 : (c.post._baseGrain ??= c.post.o.grain);
    c.post.o.edgeLine = staticMobileMap ? 0 : (c.post._baseEdge ??= c.post.o.edgeLine);
    if (c.post.grade.uniforms.uAo) c.post.grade.uniforms.uAo.value.x = staticMobileMap ? 0 : (c.post._baseAo ??= c.post.grade.uniforms.uAo.value.x);
    if (c.post.grade.uniforms.uVignette) c.post.grade.uniforms.uVignette.value = 0.05 * (1 - he * 0.92);
    const hp = c.post.grade.uniforms.uHazeP.value;
    hp.set(
      c.post.o.hazeStart * distScale,
      c.post.o.hazeEnd * distScale * (1 + he * 4.5),
      c.post.o.hazeAmount * (1 - clearK * 0.98),
    );

    UI.globe(cam.intro);
    if (c.target.distanceTo(c.shadowAt) > 3) { c.shadowAt.copy(c.target); c.fitShadow(c.lights, c.shadowAt); }
    // ONLY interpolate mood while traveling (u < 1) so per-station dynamic lighting (S24 sunrise/moonrise, S3/S14/S16 mood shifts) is NEVER overwritten!
    if (u < 1 && !cam.direct) { applyMood(STATIONS[cam.i0].mood, STATIONS[cam.i1].mood, e, 0); }
    if (!cam.direct && (cam.i0 !== cam.i1 || u < 1)) { driveCar(e); }
    if (u >= 0.35 && !cam.raisedNext) { cam.raisedNext = true; raiseStation(cam.i1); }
    if (u >= 1 && !arrived) {
      const wasDirect = !!cam.direct;
      arrived = true; cam.moving = false; cam.direct = false;
      applyMood(STATIONS[cam.i1].mood, STATIONS[cam.i1].mood, 1, 0);
      driveCar(1);
      if (wasDirect) {
        st.forEach((S, idx) => {
          if (idx !== cam.i1) for (const h of [...S.raised]) if (h !== car.L && h !== car.R) { H.fold(h, false, 0); S.raised.delete(h); }
        });
      }
      if (cam.warp) {
        // Time-warp ends directly into Station 31 (中杭府 Christmas night) — NO second snow globe!
        cam.warp = false; cam.warpFlashFired = false; UI.warp(false);
        for (const w in weather) weather[w].l.group.visible = w === 'snow';
        weather.snow.l.reset(H.target);
        arrive(cam.i1);
      } else {
        arrive(cam.i1);
      }
    }
  });

  // ---- the clock: timers, tweens, spinning wheels, beacons, life -----------------------------------------------------
  H.onStep((t, dt) => {
    const dts = dt * speedK;
    for (let j = timers.length - 1; j >= 0; j--) if (timers[j].t <= t) { const f = timers[j].fn; timers.splice(j, 1); f(); }
    for (let j = tweens.length - 1; j >= 0; j--) { const w = tweens[j]; w.u = Math.min(1, w.u + dts / w.dur); w.fn(w.u); if (w.u >= 1) tweens.splice(j, 1); }
    if (smallDevice && mapMode) return;
    for (const S of st) for (const h of S.hinges) if (h.rock) h.pivot.rotation.z = Math.sin(t * Math.PI * 2 / h.rock.period) * h.rock.amp;
    for (const h of H.hinges) h.pivot.visible = h.p > 0.045;
    for (const h of H.hinges) {
      if (h.bob) { h.y0 ??= h.group.position.y; h.group.position.y = h.y0 + Math.sin(t * Math.PI * 2 / h.bob.period + h.bob.phase) * h.bob.amp; }
      if (h.blink) { const v = h.blink.lo + (h.blink.hi - h.blink.lo) * (0.5 + 0.5 * Math.sin(t * Math.PI * 2 / h.blink.period + h.blink.ph)); h.group.traverse((o) => o.userData.setGlow?.(v)); }
      if (h.walker) {
        const w = h.walker, p = h.group.position; p.x += w.speed * dts;
        if (w.speed > 0 && p.x > w.x1) p.x = w.x0;
        if (w.speed < 0 && p.x < w.x0) p.x = w.x1;
        h.y0 ??= p.y; p.y = h.y0 + (w.flat ? 0 : Math.abs(Math.sin(p.x * 1.6)) * 0.1);
      }
      if (h.twin) {
        const p = h.group.position, tw = h.twin, dx = p.x - (h.lx ?? p.x); h.lx = p.x;
        if (Math.abs(dx) > 1e-4 && Math.abs(dx) < 10) h.dir = Math.sign(dx);
        const show = h.dir === h.faces; h.group.visible = show; tw.group.visible = !show;
        tw.group.position.copy(p); tw.group.rotation.copy(h.group.rotation); tw.pivot.rotation.z = h.pivot.rotation.z;
        // Spin attached wheels on moving station vehicles (SUV, van, cruising ET5) automatically from delta-X!
        if (Math.abs(dx) > 1e-4 && Math.abs(dx) < 10) {
          for (const tgt of [h, tw]) if (tgt.wheels) {
            tgt.wheels.angle -= dx / Math.max(0.2, tgt.wheels.r);
            for (const wm of tgt.wheels.list) wm.rotation.z = tgt.wheels.angle;
          }
        }
      }
    }

    // Update grand finale beacons (glowing halos + starlight pillars + expanding shockwaves)
    for (let j = 0; j < stationBeacons.length; j++) {
      const sb = stationBeacons[j];
      sb.lit += (sb.target - sb.lit) * (1 - Math.exp(-dt * 3.0));
      if (sb.lit > 0.005) {
        sb.halo.visible = sb.pillar.visible = true;
        const pulse = 0.78 + 0.22 * Math.sin(t * 2.8 + j * 0.6);
        sb.halo.material.opacity = sb.lit * pulse;
        sb.halo.scale.setScalar(0.9 + 0.18 * Math.sin(t * 2.1 + j));
        sb.pillar.material.opacity = sb.lit * 0.58 * pulse;
        sb.pillar.scale.y = 0.75 + 0.25 * sb.lit;
      } else {
        sb.halo.visible = sb.pillar.visible = false;
      }
      if (sb.ringT >= 0) {
        sb.ringT += dt;
        const ru = sb.ringT / 1.65;
        if (ru >= 1) { sb.ringT = -1; sb.ring.visible = false; }
        else {
          sb.ring.visible = true;
          const sc = 6 + ru * 44;
          sb.ring.scale.set(sc, sc, 1);
          sb.ring.material.opacity = (1 - ru) * (1 - ru);
        }
      } else {
        sb.ring.visible = false;
      }
    }

    if (cam.moving) travelStep(t);
    if (arrived) for (const f of st[cur].ticks) f(t - st[cur].t0, dts);
    if (finale) finale.step(t, dts);
    if (heartClimax) heartClimax.update(t, dt);
    if (ambientFinale && cam.high > 0.85 && t - lastFinaleBurst > 0.75) {
      lastFinaleBurst = t;
      for (let b = 0; b < 2; b++) {
        const ri = Math.floor(Math.random() * N), [cx, cz] = centre(ri);
        fx.fire.spawn([cx, 16 + Math.random() * 12, cz - 3], { count: 70, speed: [3.2, 5.2], upBoost: 0.75, life: [1.8, 2.8], scale: 1.8 });
        fx.gold.spawn([cx, 10, cz], { count: 24, speed: [1.4, 2.8], upBoost: 1.0, life: [2.0, 3.0], scale: 1.6 });
      }
    }
    for (const b of beams) b.update(t);
    const at = H.target;
    for (const k2 in weather) { const w = weather[k2]; if (w.l.group.visible && !w.frozen) w.l.update(dts, at); }
    life.update(dts, at);
    ribbons.update(dts);
  });

  // ---- responsive, effortless clicks & hover pointer ----------------------------------------------------------------
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), el = H.renderer.domElement;
  const hitMasks = new WeakMap();
  function hitsInk(hit) {
    const map = hit.object.material?.map?.image;
    if (!hit.uv || !map) return true;
    let alpha = hitMasks.get(map);
    if (!alpha) {
      const mask = document.createElement('canvas');
      mask.width = mask.height = 64;
      const ctx = mask.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(map, 0, 0, 64, 64);
      alpha = ctx.getImageData(0, 0, 64, 64).data;
      hitMasks.set(map, alpha);
    }
    const index = n => Math.min(63, Math.max(0, Math.floor(n * 64)));
    return alpha[4 * (index(1 - hit.uv.y) * 64 + index(hit.uv.x)) + 3] > 64;
  }
  const pickClick = (clientX, clientY) => {
    if (!arrived) return null;
    const r = el.getBoundingClientRect();
    ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, H.camera);
    const S = st[cur];
    const active = S.clicks.filter((c) => !c.hinge || (c.hinge.group.visible && c.hinge.pivot.visible && c.hinge.p > 0.25));
    const hits = ray.intersectObjects(active.map((c) => c.obj), true);
    const hit = hits.find(hitsInk);
    if (hit) {
      const o = hit.object;
      const c = active.find((cc) => { let q = o; while (q) { if (q === cc.obj) return true; q = q.parent; } return false; });
      if (c) return c.fn;
    }
    const p = new THREE.Vector3();
    if (ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), p)) {
      for (const a of S.areas) if (p.x >= a.x0 && p.x <= a.x1 && p.z >= a.z0 && p.z <= a.z1) return a.fn;
    }
    return null;
  };
  const pickAtlasStation = (clientX, clientY) => {
    if (!mapMode || !atlasFlags) return -1;
    const r = el.getBoundingClientRect();
    ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, H.camera);
    // 1. Direct raycast hit on any visible 3D station keyword flag (highest accuracy)
    const flagHits = ray.intersectObjects(atlasFlags.meshes, false);
    for (const h of flagHits) {
      if (h.object.visible && h.object.userData.stationIndex != null) return h.object.userData.stationIndex;
    }
    // 2. Fallback: ground-plane nearest station pad within 24 world units (effortless tapping on mobile & desktop!)
    const p = new THREE.Vector3();
    if (ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), p)) {
      let best = -1, bestD = 24;
      for (let idx = 0; idx < N; idx++) {
        const [cx, cz] = centre(idx);
        const d = Math.hypot(p.x - cx, p.z - (cz - 5));
        if (d < bestD) { bestD = d; best = idx; }
      }
      return best;
    }
    return -1;
  };
  let down = null;
  el.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, dragged: false }; });
  addEventListener('pointermove', (e) => {
    if (mapMode) {
      if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 16) down.dragged = true;
      if (e.pointerType === 'mouse' && !down) {
        const hitIdx = pickAtlasStation(e.clientX, e.clientY);
        atlasFlags?.setHover(hitIdx);
        el.style.cursor = hitIdx >= 0 ? 'pointer' : '';
        UI.aerialPreview(hitIdx);
      }
      return;
    }
    if (down) {
      const dist = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      if (dist > 14) {
        down.dragged = true;
        cam.yaw = THREE.MathUtils.clamp(cam.yaw - e.movementX * 0.12, -14, 14);
        cam.pitch = THREE.MathUtils.clamp(cam.pitch + e.movementY * 0.08, -6, 8);
      }
    } else if (e.pointerType === 'mouse' && arrived) {
      el.style.cursor = pickClick(e.clientX, e.clientY) ? 'pointer' : '';
    }
  });
  addEventListener('pointercancel', () => { down = null; });
  addEventListener('pointerup', (e) => {
    if (!down) return;
    const dragged = down.dragged || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 16;
    down = null;
    if (dragged || e.target !== el) return;
    if (mapMode) {
      const hitIdx = pickAtlasStation(e.clientX, e.clientY);
      if (hitIdx >= 0) closeAerialMap(hitIdx);
      return;
    }
    if (!arrived) return;
    const fn = pickClick(e.clientX, e.clientY);
    if (fn) fn();
  });
  addEventListener('keydown', (e) => {
    if (mapMode && e.key === 'Escape') { e.preventDefault(); closeAerialMap(cur); return; }
    if (mapMode || finale || !document.querySelector('#cover.gone') || document.querySelector('.modal.on, #globe.on') || e.target.closest('button')) return;
    if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); next(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
  });

  H.start();
  window.__book = { go, st, H, cam, fx, weather, runFinale, atlasFlags, openAerialMap, closeAerialMap, isMapMode: () => mapMode, curIndex: () => cur, showEnd: UI.showEnd };
}

// ---- greenery at the edges of every station ------------------------------------------------------------------------
const FLORA = {
  0: { trees: ['g3_piece_05', 'g3_piece_06', 'g3_piece_05'], low: [] },
  1: { trees: ['g1_piece_01', 'g1_piece_03', 'g1_piece_08'], low: ['g1_piece_05', 'g1_piece_06', 'g1_piece_09', 'g1_piece_10'] },
  2: { trees: ['g1_piece_08', 'g1_piece_02', 'g4_piece_03'], low: ['g1_piece_07', 'g1_piece_10', 'g4_piece_05', 'g1_piece_09'] },
  3: { trees: ['g2_piece_01', 'g2_piece_03', 'g4_piece_03'], low: ['g2_piece_09', 'g2_piece_10', 'g1_piece_06', 'g4_piece_05'] },
  4: { trees: ['g1_piece_01', 'g2_piece_03', 'g1_piece_04'], low: ['g2_piece_09', 'g1_piece_09', 'g1_piece_05', 'g2_piece_10'] },
  5: { trees: ['g1_piece_02', 'g2_piece_01', 'g3_piece_03'], low: ['g1_piece_07', 'g2_piece_10', 'g1_piece_06', 'g4_piece_05'] },
  6: { trees: ['g3_piece_01', 'g3_piece_03', 'g3_piece_01'], low: ['g1_piece_06', 'g2_piece_09', 'g1_piece_07', 'g2_piece_10'] },
  7: { trees: ['g3_piece_05', 'g3_piece_06', 'g3_piece_05'], low: [] },
};
function fill(k, ch, i) {
  const horizon = [
    'snow', 'city', 'sea', 'city', 'spring', 'snow', 'city', null,
    'snow', 'sunset', 'city', 'spring', null, 'city', 'city', 'spring',
    'city', null, 'sunset', null, null, 'city', null, 'spring',
    'sea', null, 'autumn', null, 'city', null, 'autumn', 'snow',
  ][i];
  if (horizon) k.card('horizon_' + horizon, 0, -39, 9.2, { yaw: 0 });
  const F = FLORA[ch], rnd = P2.rng(i * 101 + 7), pick = (a) => a[Math.floor(rnd() * a.length)];
  const spots = [[-18, -5], [18, -7], [-19, -15], [20, -17], [-15, -23], [14, -25]];
  for (const [x, z] of spots) {
    const jx = x + (rnd() - 0.5) * 3, jz = z + (rnd() - 0.5) * 3;
    if (!IMG[F.trees[0]]) break;
    k.tree(pick(F.trees), jx, jz, 5.5 + rnd() * 2.5);
    if (F.low.length) k.card(pick(F.low), jx + (rnd() < 0.5 ? -2 : 2), jz + 2.2, 1.3 + rnd() * 0.6);
  }
}

// ---- moods ------------------------------------------------------------------------------------------------------------
const MOODN = ['day', 'golden', 'dusk', 'night'], MOODP = { day: 0, golden: 0.6, dusk: 1.45, night: 3 };
function applyMoodPos(p) {
  p = Math.max(0, Math.min(3, p));
  const i = Math.min(2, Math.floor(p));
  H.mixMood(MOODN[i], MOODN[i + 1], p - i);
}
function applyMood(a, b, e, extra) {
  let p = MOODP[a] + (MOODP[b] - MOODP[a]) * e;
  if (extra > 0) p = Math.min(2.4, p + extra * 0.7);
  applyMoodPos(p);
}
const now = () => window.__papercraft ? window.__papercraft.time : 0;
function tween(dur, fn, station = null) { tweens.push({ u: 0, dur, fn, station }); }

// ---- ET5 car follows exact road curve + smooth yaw steering + spinning 5-spoke wheels ------------------------------
function driveCar(e) {
  const a = cam.i0, b = cam.i1;
  car.L.group.visible = car.R.group.visible = false;
  if (b < 4 || (st[b].hideRoadCar && e >= 0.18) || (e >= 1 && !st[b].park)) return;
  const sNow = cam.s0 + (cam.s1 - cam.s0) * e;
  if (a < 4 && sNow < (SI[3] + SI[4]) / 2 && e < 1) return;
  const point = roadAt(sNow), start = roadAt(cam.s0), end = roadAt(cam.s1);
  const A = cam.carStart || start, B = st[b].park || end;
  const x = point[0] + (A[0] - start[0])*(1-e) + (B[0] - end[0])*e;
  const z = point[1] + (A[1] - start[1])*(1-e) + (B[1] - end[1])*e;
  const dx = x - (car.x ?? x), dz = z - (car.z ?? z);
  car.x = x; car.z = z;
  const moving = Math.hypot(dx, dz) > 0.00001;
  const tx = moving ? dx / Math.hypot(dx,dz) : car.lastDir;
  const tz = moving ? dz / Math.hypot(dx,dz) : 0;
  if (moving && Math.abs(tx) > 0.18) car.lastDir = Math.sign(tx);
  const dir = car.lastDir;
  // Smooth curve-hugging steering yaw (clamped to ±38° so 2D papercraft car steers visibly into every bend & U-turn without going edge-on!)
  const wantYaw = e >= 0.92 ? 0 : THREE.MathUtils.clamp(Math.atan2(-tz, Math.abs(tx) + 0.35) * dir, -38 * DEG, 38 * DEG);
  car.yawNow += (wantYaw - car.yawNow) * 0.22;

  // Spin wheels smoothly by arc-length traveled!
  const ds = sNow - (car.lastS ?? sNow);
  car.lastS = sNow;
  const bounce = e < 0.98 ? Math.abs(Math.sin(sNow * 1.4)) * 0.05 : 0;

  const c = dir > 0 ? car.R : car.L;
  c.group.visible = true;
  c.group.position.set(x, bounce, z);
  c.group.rotation.y = car.yawNow;

  if (Math.abs(ds) < 20 && c.wheels) {
    // Rotate clockwise when moving right (+x), counter-clockwise when moving left (-x)
    c.wheels.angle -= (Math.abs(ds) * dir) / c.wheels.r;
    for (const wm of c.wheels.list) wm.rotation.z = c.wheels.angle;
  }
  if (!c.open) H.fold(c, true, 0);
}

// ---- stations: raise, arrive, leave ---------------------------------------------------------------------------------
function raiseCard(S, h, delay = 0) {
  S.raised.add(h);
  H.fold(h, true, delay);
  if (!h.roles) return;
  // A delayed spring may still be waiting when a visitor taps another pose.
  for (const role of h.roles) {
    const prev = S.cast.get(role);
    if (prev && prev !== h && prev.pending && prev.p < 0.045) {
      prev.reset(0);
      S.raised.delete(prev);
    }
    S.cast.set(role, h);
  }
  const startFold = h.onStart;
  h.onStart = () => {
    if (!h.roles.every(role => S.cast.get(role) === h)) {
      h.reset(0);
      S.raised.delete(h);
      return;
    }
    for (const prev of S.hinges) {
      if (prev === h || !prev.roles?.some(role => h.roles.includes(role))) continue;
      prev.reset(0);
      prev.pivot.visible = false;
      S.raised.delete(prev);
    }
    startFold(h);
  };
}

function resetStation(S) {
  S.raised.clear();
  S.cast.clear();
  S.moodK = 0;
  S.passUp = false;
  for (const h of S.hinges) {
    if (!h.initial) continue;
    h.group.position.copy(h.initial.position);
    h.group.rotation.copy(h.initial.rotation);
    h.group.visible = h.initial.visible;
    h.pivot.rotation.copy(h.initial.pivot);
    Object.assign(h, { walker: h.initial.walker, bob: h.initial.bob, dir: h.initial.dir, y0: undefined, lx: undefined });
    h.reset(0);
    h.pivot.visible = false;
  }
}
function raiseStation(i) {
  const S = st[i];
  const list = S.hinges.filter((h) => !S.manual.has(h) && !S.raised.has(h) && h !== car.L && h !== car.R).sort((a, b) => b.z - a.z);
  list.forEach((h, k) => raiseCard(S, h, 0.04 + 0.85 * k / list.length + (h.jit || 0)));
}
function arrive(i) {
  const S = st[i];
  const glow = !S.noFill && (S.mood === 'night' || S.mood === 'dusk') && S.weather !== 'rain' && S.weather !== 'snow';
  for (const w in weather) {
    const on = w === S.weather || (w === 'glow' && glow);
    if (on && !weather[w].l.group.visible) weather[w].l.reset(H.target);
    weather[w].l.group.visible = on;
  }
  S.t0 = now();
  UI.showStation(i);
  S.on.arrive.forEach((f) => f());
}
function leave(i, dest) {
  const S = st[i];
  for (let j = timers.length - 1; j >= 0; j--) if (timers[j].s === i) timers.splice(j, 1);
  for (let j = tweens.length - 1; j >= 0; j--) if (tweens[j].station === i) tweens.splice(j, 1);
  S.on.leave.forEach((f) => f());
  UI.leaveStation(i, dest);
  speedK = 1;
}
function go(i, { dur = null, skipWarp = false, direct = false } = {}) {
  i = Math.max(0, Math.min(N - 1, i));
  mapMode = false;
  setMapHideCur(false);
  UI.aerialBar(false);
  finale?.cancel?.(); finale = null;
  ambientFinale = false;
  UI.climaxTitle(false);
  heartClimax?.reset();
  atlasFlags?.reset();
  stationBeacons.forEach((sb) => { sb.target = 0; sb.ringT = -1; });
  if (cam.intro > 0 && i !== 0) { cam.skip = true; cam.intro = 0; UI.globe(0); }
  if (i === cur && arrived) return;
  life.reset(H.target);
  leave(cur, i);
  if (!direct) resetStation(st[i]);
  const T = (k) => { const [cx, cz] = centre(k); return new THREE.Vector3(cx, 3.0, cz - 5.2); };
  cam.t0 = now(); cam.i0 = cur; cam.i1 = i;
  cam.direct = !!direct;
  if (direct) {
    // Pure, zero-wobble straight dive from aerial overview directly into the target station!
    const dest = T(i);
    cam.from = dest.clone(); cam.to = dest.clone(); cam.cur.copy(dest);
    cam.s0 = SI[i]; cam.s1 = SI[i]; cam.sCur = SI[i]; cam.len = 0;
    cam.path = false; cam.moving = false; cam.warp = false; cam.warpFlashFired = false;
    cam.yaw = 0; cam.pitch = 0; cam.raisedNext = true;
    car.L.group.visible = car.R.group.visible = false;
    cam.dur = dur ?? 1.35;
    overview(false, cam.dur);
    arrived = false; cur = i;
    raiseStation(i);
    return;
  }
  cam.from = cam.cur.clone(); cam.to = T(i); cam.raisedNext = false;
  cam.s0 = cam.sCur ?? SI[cur]; cam.s1 = SI[i]; cam.len = Math.abs(cam.s1 - cam.s0); cam.path = cam.len > 1;
  const driving = [car.R,car.L].find(h => h.group.visible);
  cam.carStart = driving ? [driving.group.position.x, driving.group.position.z] : roadAt(cam.s0);
  [car.x, car.z] = cam.carStart;
  cam.warp = !skipWarp && i === N - 1 && cur !== N - 1 && cam.intro === 0;
  cam.warpFlashFired = false;
  const d = cam.from.distanceTo(cam.to);
  cam.dur = dur ?? (cam.warp ? 4.2 : cam.path ? Math.min(6.2, 1.5 + cam.len / 26) : d < 1 ? 0.6 : 2.8);
  if (cam.warp) { UI.setHud(false); UI.warp(true, cam.dur); }
  overview(false);
  arrived = false; cur = i;
  if (i === 0) raiseStation(0);
}
let lastSpark = 0;
function travelStep(t) {
  const s = cam.sCur; trail.reveal(s);
  if (t - lastSpark > 0.05) { lastSpark = t; const [x, z] = roadAt(s); fx.spark.spawn([x, 0.4, z], { count: 3, speed: [0.05, 0.25], upBoost: 0.5, life: [0.8, 1.5] }); }
  for (let j = 0; j < N; j++) {
    if (j === cam.i1) continue;
    const S = st[j], dd = Math.abs(SI[j] - s);
    if (dd < 24 && !S.passUp && !S.raised.size) { S.passUp = true; raiseStation(j); }
    else if (dd > 34 && S.raised.size) {
      for (const h of [...S.raised]) if (h !== car.L && h !== car.R) { H.fold(h, false, Math.random() * 0.3); S.raised.delete(h); }
      S.passUp = false;
    }
  }
}
function makeTrail({ w: W2 = 0.22, color = '#c8402e', opacity = 0.85, add = false } = {}) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 32; const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(22, 16, 13, 9, 0, 0, Math.PI * 2); g.fill();
  const tex = new THREE.CanvasTexture(c); tex.wrapS = THREE.RepeatWrapping; tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const pos = [], uv = [], idx = [], w = W2;
  for (let j = 0; j < road.length; j++) {
    const a = road[Math.max(0, j - 1)], b = road[Math.min(road.length - 1, j + 1)]; let tx = b[0] - a[0], tz = b[1] - a[1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
    const [x, z] = road[j]; pos.push(x - tz * w, add ? 0.14 : 0.05, z + tx * w, x + tz * w, add ? 0.14 : 0.05, z - tx * w); uv.push(RS[j] / (1.3 * W2 / 0.22), 0, RS[j] / (1.3 * W2 / 0.22), 1);
    if (j) { const q = (j - 1) * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
  geo.setDrawRange(0, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending }));
  m.renderOrder = 2; H.scene.add(m);
  let max = 0;
  return { reveal(s) { const j = roadIdx(s); if (j > max) { max = j; geo.setDrawRange(0, j * 6); } }, reset() { max = 0; geo.setDrawRange(0, 0); } };
}

// Glowing golden paired footprints along the entire 32-station road (lit up during high-altitude bird's-eye finale!)
function makeFootprintTrail() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 64; const g = c.getContext('2d');
  const drawPrint = (cx, cy, s) => {
    g.save(); g.translate(cx, cy);
    g.fillStyle = '#fff5cc';
    g.shadowColor = '#ffbe44'; g.shadowBlur = 8;
    // sole + heel + tiny toes
    g.beginPath(); g.ellipse(4, 0, 11 * s, 6.2 * s, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(-10, 0, 6.5 * s, 5 * s, 0, 0, Math.PI * 2); g.fill();
    g.restore();
  };
  drawPrint(34, 18, 0.95);
  drawPrint(92, 46, 0.95);
  const tex = new THREE.CanvasTexture(c); tex.wrapS = THREE.RepeatWrapping; tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const pos = [], uv = [], idx = [], w = 3.4;
  for (let j = 0; j < road.length; j++) {
    const a = road[Math.max(0, j - 1)], b = road[Math.min(road.length - 1, j + 1)]; let tx = b[0] - a[0], tz = b[1] - a[1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
    const [x, z] = road[j]; pos.push(x - tz * w, 0.2, z + tx * w, x + tz * w, 0.2, z - tx * w); uv.push(RS[j] / 9.5, 0, RS[j] / 9.5, 1);
    if (j) { const q = (j - 1) * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
  geo.setDrawRange(0, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, color: '#ffe58f', transparent: true, opacity: 0.96, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, blending: THREE.AdditiveBlending }));
  m.renderOrder = 3; H.scene.add(m);
  let max = 0;
  return { reveal(s) { const j = roadIdx(s); if (j > max) { max = j; geo.setDrawRange(0, j * 6); } }, reset() { max = 0; geo.setDrawRange(0, 0); } };
}

// ---- Upright paper Station Keyword Flags (ALL 32 stations ignite sequentially in finale & interactive 3D aerial map!) ----
const ATLAS_KEYWORDS = [
  '中杭府', '情侣路海风', '澳门水弹', '前山街道', '喜提新车', '富华里圣诞', '跨年夜', '拳击初体验',
  '双城过年', '橘子海', '演唱会', '废柴喵', '备考夜', '后海鼓楼', '浙大考核', '烟雨乌镇',
  '五一广场', '生日快乐', '落日跳海', '戴牙套', '巴音草原', '环球影城', '告别3219', '开学典礼',
  '杭广往返', '拳击结课', '驱车北上', '游泳比赛', '小黑历险记', '初次演讲', '秋末野餐', '拆开礼物',
];
function makeAtlasPins() {
  const grp = new THREE.Group();
  grp.visible = false;
  H.scene.add(grp);

  const WORLD_MID_X = (PER - 1) * SP / 2;
  const WORLD_MID_Z = -1.5 * ROWZ - 6;
  const flags = [];
  const meshes = [];
  const stats = [];
  let hoverIdx = -1, activeIdx = -1;

  for (let stIdx = 0; stIdx < N; stIdx++) {
    const name = ATLAS_KEYWORDS[stIdx] || STATIONS[stIdx].place.slice(0, 5);
    const [cx, cz] = centre(stIdx);
    const isHero = stIdx === 0 || stIdx === N - 1;
    const c = document.createElement('canvas'); c.width = 320; c.height = 160;
    const g = c.getContext('2d');

    // Pole + base pin
    g.fillStyle = '#5a3a24'; g.fillRect(156, 94, 8, 56);
    g.fillStyle = '#f8d27a'; g.beginPath(); g.arc(160, 150, 6, 0, Math.PI * 2); g.fill();

    // Flag pill badge (width 300px, generous padding so 3-5 char text NEVER clips!)
    const grad = g.createLinearGradient(0, 10, 0, 96);
    if (isHero) { grad.addColorStop(0, '#de9b2a'); grad.addColorStop(1, '#b66b14'); }
    else { grad.addColorStop(0, '#d54539'); grad.addColorStop(1, '#b42e27'); }
    g.fillStyle = grad;
    g.beginPath(); g.roundRect(10, 10, 300, 86, 18); g.fill();
    g.strokeStyle = '#fff3d6'; g.lineWidth = 5; g.stroke();

    // Auto-fit font size to guaranteed inner safe width (<= 266px inside 300px pill)
    let fontSize = 46;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    while (fontSize > 24) {
      g.font = `700 ${fontSize}px ${PC.FONT}`;
      if (g.measureText(name).width <= 266) break;
      fontSize -= 2;
    }
    const textWidth = g.measureText(name).width;
    stats.push({ index: stIdx, name, fontSize, textWidth: Math.round(textWidth), safeWidth: 266, overflow: textWidth > 266 });

    g.shadowColor = 'rgba(54, 14, 10, 0.55)'; g.shadowBlur = 4; g.shadowOffsetY = 2;
    g.fillStyle = '#fffbf0';
    g.fillText(name, 160, 54);
    g.shadowBlur = 0; g.shadowOffsetY = 0;

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, depthTest: false, side: THREE.DoubleSide, toneMapped: false });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(31, 15.5), mat);
    const baseY = 13.5 + (stIdx % 2) * 5.2;
    mesh.position.set(cx, baseY, cz - 5);
    mesh.visible = false;
    mesh.renderOrder = 6;
    mesh.userData.stationIndex = stIdx;
    grp.add(mesh);
    meshes.push(mesh);
    const inTreeZone = Math.abs(cx - WORLD_MID_X) < 64 && (cz - 5) <= -50;
    flags.push({ idx: stIdx, mesh, mat, baseY, ph: stIdx * 0.55, lit: false, anim: 0, delay: 0, inTreeZone });
  }

  const pinCanvas = document.createElement('canvas'); pinCanvas.width = 64; pinCanvas.height = 96;
  const pg = pinCanvas.getContext('2d');
  pg.fillStyle = '#6b4a34'; pg.fillRect(30, 34, 4, 58);
  pg.fillStyle = '#d4423a'; pg.beginPath(); pg.arc(32, 24, 15, 0, Math.PI * 2); pg.fill();
  pg.strokeStyle = '#fff5df'; pg.lineWidth = 3; pg.stroke();
  pg.fillStyle = '#fff5df'; pg.beginPath(); pg.arc(32, 24, 5, 0, Math.PI * 2); pg.fill();
  const pinTex = new THREE.CanvasTexture(pinCanvas); pinTex.colorSpace = THREE.SRGBColorSpace;
  const pinMat = new THREE.MeshBasicMaterial({ map: pinTex, transparent: true, opacity: 0, depthWrite: false, depthTest: false, side: THREE.DoubleSide, toneMapped: false });
  const pinGeo = new THREE.PlaneGeometry(5.5, 8.2);
  const pinCoords = [[-22, -26], [30, -30], [92, -26], [184, -30], [276, -26], [340, -32], [-20, -88], [68, -86], [160, -88], [250, -86], [338, -90], [-18, -148], [116, -146], [218, -148], [336, -146]];
  const pins = pinCoords.map(([px, pz], idx) => {
    const m = new THREE.Mesh(pinGeo, pinMat);
    m.position.set(px, 4.2, pz);
    m.renderOrder = 5;
    grp.add(m);
    return { m, ph: idx * 0.9 };
  });

  return {
    stats,
    meshes,
    litCount: () => flags.reduce((acc, f) => acc + (f.lit ? 1 : 0), 0),
    setHover(idx) { hoverIdx = idx; },
    ignite(i) {
      const f = flags[i];
      if (!f || f.lit) return;
      f.lit = true; f.anim = 0; f.delay = 0;
    },
    showAll(curStation = -1) {
      activeIdx = curStation;
      hoverIdx = -1;
      for (const f of flags) {
        f.lit = true;
        // On mobile aerial map, settle all 32 flags immediately into a crisp static layout (zero spring jitter!)
        f.anim = smallDevice ? 1 : 0;
        f.delay = smallDevice ? 0 : f.idx * 0.012;
      }
    },
    reset() {
      hoverIdx = -1; activeIdx = -1;
      for (const f of flags) { f.lit = false; f.anim = 0; f.delay = 0; f.mat.opacity = 0; f.mesh.visible = false; }
    },
    update(he, t, dt = 0.016, climaxDark = 0) {
      const k = Math.max(0, Math.min(1, (he - 0.22) / 0.52));
      grp.visible = k > 0.01;
      if (!grp.visible) return;
      pinMat.opacity = k * 0.85 * (1 - climaxDark * 0.45);
      const q = H.camera.quaternion;
      const isPort = H.camera.aspect < 1;
      const baseScale = isPort ? 1.16 : 1.0;
      const staticMobile = smallDevice && mapMode;
      for (const f of flags) {
        if (!f.lit) { f.mesh.visible = false; continue; }
        if (f.delay > 0) { f.delay = Math.max(0, f.delay - dt); f.mesh.visible = false; continue; }
        f.anim = Math.min(1, f.anim + dt / 0.36);
        // Smooth elastic spring pop-up (static 1.0 on mobile aerial map)
        const u = f.anim;
        const pop = staticMobile ? 1.0 : (u < 0.72
          ? 0.2 + 0.90 * smoother(u / 0.72)
          : 1.10 - 0.10 * smoother((u - 0.72) / 0.28));
        const isHover = mapMode && f.idx === hoverIdx;
        const isActive = mapMode && f.idx === activeIdx;
        const hoverBoost = isHover ? 1.16 : (isActive ? (staticMobile ? 1.12 : 1.05 + 0.05 * Math.sin(t * 4.2)) : 1.0);
        const liftY = isHover ? 2.6 : (isActive ? 1.2 : 0);
        // Cleanly fade out flags directly behind the 3D Christmas Tree body & spire so zero ghostly labels bleed through the tree
        const treeDim = (!mapMode && f.inTreeZone) ? Math.max(0, 1 - climaxDark * 2.1) : (1 - climaxDark * 0.14);
        const op = Math.min(1, u * 1.6) * k * (isHover ? 1.0 : 0.97) * treeDim;
        f.mesh.visible = op > 0.015;
        f.mat.opacity = op;
        f.mesh.renderOrder = isHover ? 12 : (isActive ? 8 : 6);
        f.mesh.scale.setScalar(baseScale * pop * hoverBoost);
        const bobY = staticMobile ? 0 : Math.sin(t * 2.1 + f.ph) * 0.45;
        f.mesh.position.y = (3 + (f.baseY - 3) * smoother(u)) * k + liftY + bobY;
        f.mesh.quaternion.copy(q);
      }
      for (const p of pins) p.m.quaternion.copy(q);
    },
  };
}

// ---- Grand Finale Climax: 32-station Starlight Convergence -> Sculpted 3D Emerald & Gold Starlight Christmas Tree! --
function makeStarlightHeartClimax() {
  const WORLD_CENTER = new THREE.Vector3((PER - 1) * SP / 2, 48, -1.5 * ROWZ - 6);
  const group = new THREE.Group();
  group.position.copy(WORLD_CENTER);
  group.visible = false;
  H.scene.add(group);

  // 1. Subtle soft emerald-gold halo behind the tree (low opacity so it never blows out the tree colors!)
  const auraCanvas = document.createElement('canvas');
  auraCanvas.width = auraCanvas.height = 256;
  const ag = auraCanvas.getContext('2d');
  const agr = ag.createRadialGradient(128, 128, 12, 128, 128, 124);
  agr.addColorStop(0, 'rgba(38, 152, 98, 0.36)');
  agr.addColorStop(0.45, 'rgba(255, 208, 118, 0.18)');
  agr.addColorStop(1, 'rgba(20, 60, 48, 0)');
  ag.fillStyle = agr; ag.fillRect(0, 0, 256, 256);
  const auraMat = new THREE.MeshBasicMaterial({
    map: new THREE.CanvasTexture(auraCanvas), transparent: true, opacity: 0,
    depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, side: THREE.DoubleSide,
  });
  const auraMesh = new THREE.Mesh(new THREE.PlaneGeometry(180, 195), auraMat);
  auraMesh.renderOrder = 7;
  group.add(auraMesh);

  // 2. Sharp sculpted 5-pointed GOLDEN CHRISTMAS STAR TOPPER (NormalBlending core + soft gold glow so all 5 points stay razor-sharp!)
  const topperCanvas = document.createElement('canvas');
  topperCanvas.width = topperCanvas.height = 192;
  const tg = topperCanvas.getContext('2d');
  const tgr = tg.createRadialGradient(96, 96, 10, 96, 96, 90);
  tgr.addColorStop(0, 'rgba(255, 224, 108, 0.85)');
  tgr.addColorStop(0.45, 'rgba(255, 190, 68, 0.38)');
  tgr.addColorStop(1, 'rgba(255, 170, 50, 0)');
  tg.fillStyle = tgr; tg.fillRect(0, 0, 192, 192);
  tg.fillStyle = '#ffd859';
  tg.strokeStyle = '#fff9de';
  tg.lineWidth = 4;
  tg.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? 52 : 20;
    const x = 96 + Math.cos(a) * r, y = 96 + Math.sin(a) * r;
    if (i === 0) tg.moveTo(x, y); else tg.lineTo(x, y);
  }
  tg.closePath(); tg.fill(); tg.stroke();
  const topperTex = new THREE.CanvasTexture(topperCanvas);
  topperTex.colorSpace = THREE.SRGBColorSpace;
  const topperMat = new THREE.MeshBasicMaterial({
    map: topperTex, transparent: true, opacity: 0,
    depthWrite: false, toneMapped: false, side: THREE.DoubleSide,
  });
  const TREE_BOT_Y = -56;
  const TREE_TOP_Y = 58;
  const TREE_H = TREE_TOP_Y - TREE_BOT_Y; // 114 units tall — 100% fits cleanly with headroom on 1280x720 AND 390x844!
  const topperMesh = new THREE.Mesh(new THREE.PlaneGeometry(36, 36), topperMat);
  topperMesh.position.set(0, TREE_TOP_Y + 6, 4);
  topperMesh.renderOrder = 11;
  group.add(topperMesh);

  // 3. Massive golden ring-wave sweeping outward across ALL 32 stations when the Christmas tree illuminates!
  const waveCanvas = document.createElement('canvas');
  waveCanvas.width = waveCanvas.height = 256;
  const wg = waveCanvas.getContext('2d');
  const wgr = wg.createRadialGradient(128, 128, 86, 128, 128, 126);
  wgr.addColorStop(0, 'rgba(255, 232, 150, 0)');
  wgr.addColorStop(0.55, 'rgba(255, 224, 132, 0.88)');
  wgr.addColorStop(0.82, 'rgba(92, 214, 148, 0.42)');
  wgr.addColorStop(1, 'rgba(92, 214, 148, 0)');
  wg.fillStyle = wgr; wg.fillRect(0, 0, 256, 256);
  const waveMat = new THREE.MeshBasicMaterial({
    map: new THREE.CanvasTexture(waveCanvas), transparent: true, opacity: 0,
    depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
  });
  const waveMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), waveMat);
  waveMesh.rotation.x = -Math.PI / 2;
  waveMesh.position.set(WORLD_CENTER.x, 1.5, WORLD_CENTER.z);
  waveMesh.visible = false;
  waveMesh.renderOrder = 6;
  H.scene.add(waveMesh);

  // 4A. Jewel-toned glossy disc texture (NormalBlending — ZERO white blowout! Rich emerald pine + vivid ruby/gold/sapphire ornaments!)
  const discCanvas = document.createElement('canvas');
  discCanvas.width = discCanvas.height = 64;
  const dg = discCanvas.getContext('2d');
  const dgr = dg.createRadialGradient(26, 24, 3, 32, 32, 28);
  dgr.addColorStop(0, 'rgba(255,255,255,0.98)');
  dgr.addColorStop(0.45, 'rgba(240,244,242,0.95)');
  dgr.addColorStop(0.82, 'rgba(200,210,206,0.85)');
  dgr.addColorStop(1, 'rgba(200,210,206,0)');
  dg.fillStyle = dgr; dg.fillRect(0, 0, 64, 64);
  const discTex = new THREE.CanvasTexture(discCanvas);
  discTex.colorSpace = THREE.SRGBColorSpace;

  // 4B. Delicate sharp 4-point star sparkle texture (AdditiveBlending ONLY for the golden spiral tinsel garland!)
  const sparkCanvas = document.createElement('canvas');
  sparkCanvas.width = sparkCanvas.height = 64;
  const sg = sparkCanvas.getContext('2d');
  const sgr = sg.createRadialGradient(32, 32, 1, 32, 32, 26);
  sgr.addColorStop(0, 'rgba(255,252,224,1)');
  sgr.addColorStop(0.32, 'rgba(255,216,112,0.8)');
  sgr.addColorStop(1, 'rgba(255,180,70,0)');
  sg.fillStyle = sgr; sg.fillRect(0, 0, 64, 64);
  sg.fillStyle = 'rgba(255,250,224,0.95)';
  sg.beginPath(); sg.ellipse(32, 32, 22, 2.6, 0, 0, Math.PI * 2); sg.fill();
  sg.beginPath(); sg.ellipse(32, 32, 2.6, 22, 0, 0, Math.PI * 2); sg.fill();
  const sparkTex = new THREE.CanvasTexture(sparkCanvas);
  sparkTex.colorSpace = THREE.SRGBColorSpace;

  // Classic 4-tier sculpted Christmas tree radius profile: u in [0 (base) .. 1 (tip)]
  const treeRadius = (u) => {
    const base = (1 - u) * 48;
    const tierFrac = (u * 4) % 1;
    const tierFlare = 1 + 0.32 * Math.pow(1 - tierFrac, 1.35) * (1 - u * 0.35);
    return Math.max(2.0, base * tierFlare);
  };

  // Layer A (NormalBlending): 224 rich emerald pine boughs + amber trunk + vivid ruby/gold/sapphire/rose ornaments!
  const BODY_COUNT = 224;
  const bodyPos = new Float32Array(BODY_COUNT * 3);
  const bodyCol = new Float32Array(BODY_COUNT * 3);
  const bodyStarts = [], bodyLocal = [], bodyPhases = [];
  const pinePalette = [new THREE.Color('#197a4b'), new THREE.Color('#259c62'), new THREE.Color('#2fb874'), new THREE.Color('#14623d')];
  const baublePalette = [new THREE.Color('#ff4757'), new THREE.Color('#ffc93c'), new THREE.Color('#38bdf8'), new THREE.Color('#ff7eb6')];
  const trunkCol = new THREE.Color('#b86b35');

  for (let i = 0; i < BODY_COUNT; i++) {
    const [cx, cz] = centre(i % N);
    bodyStarts.push(new THREE.Vector3(cx + (Math.random() - 0.5) * 6, 10 + Math.random() * 8, cz + (Math.random() - 0.5) * 6));
    bodyPhases.push(Math.random() * Math.PI * 2);
    let lx = 0, ly = 0, lz = 0, col;
    if (i < 16) {
      const ty = TREE_BOT_Y - 14 + (i / 15) * 14;
      const ang = (i / 16) * Math.PI * 4;
      lx = Math.cos(ang) * 7.2; ly = ty; lz = Math.sin(ang) * 4;
      col = trunkCol;
    } else if (i < 176) {
      // 160 sculpted emerald pine boughs filling the 4 cascading tiers crisply!
      const k = (i - 16) / 160;
      const u = Math.min(0.98, k * 0.98);
      const R = treeRadius(u);
      const isSilhouette = i % 3 !== 0;
      const ang = isSilhouette ? ((i % 2 ? 0 : Math.PI) + (Math.random() - 0.5) * 0.65) : (i * 2.39996);
      const rs = isSilhouette ? (0.86 + Math.random() * 0.14) : (0.22 + Math.random() * 0.66);
      lx = Math.cos(ang) * R * rs;
      ly = TREE_BOT_Y + u * TREE_H;
      lz = Math.sin(ang) * R * rs * 0.45;
      col = pinePalette[i % pinePalette.length];
    } else {
      // 48 vivid jewel-toned Christmas baubles popping right in front of the emerald pine!
      const u = 0.07 + ((i - 176) / 48) * 0.85;
      const R = treeRadius(u) * (0.68 + Math.random() * 0.30);
      const ang = (i - 176) * 2.39996;
      lx = Math.cos(ang) * R;
      ly = TREE_BOT_Y + u * TREE_H;
      lz = Math.abs(Math.sin(ang) * R * 0.45) + 4.5; // keep baubles crisp on the front-facing boughs!
      col = baublePalette[i % baublePalette.length];
    }
    bodyLocal.push(new THREE.Vector3(lx, ly, lz));
    bodyCol[i * 3] = col.r; bodyCol[i * 3 + 1] = col.g; bodyCol[i * 3 + 2] = col.b;
  }
  const bodyGeo = new THREE.BufferGeometry();
  bodyGeo.setAttribute('position', new THREE.BufferAttribute(bodyPos, 3));
  bodyGeo.setAttribute('color', new THREE.BufferAttribute(bodyCol, 3));
  const bodyMat = new THREE.PointsMaterial({
    size: 22, map: discTex, vertexColors: true, transparent: true, opacity: 0,
    depthWrite: false, blending: THREE.NormalBlending, toneMapped: false, sizeAttenuation: true,
  });
  const bodyPoints = new THREE.Points(bodyGeo, bodyMat);
  bodyPoints.visible = false;
  bodyPoints.renderOrder = 8;
  H.scene.add(bodyPoints);

  // Layer B (AdditiveBlending): 96 delicate golden spiral tinsel starlights wrapping 4.5 turns around the emerald tree!
  const SPARK_COUNT = 96;
  const sparkPos = new Float32Array(SPARK_COUNT * 3);
  const sparkCol = new Float32Array(SPARK_COUNT * 3);
  const sparkStarts = [], sparkLocal = [], sparkPhases = [];
  const goldPalette = [new THREE.Color('#fff5c0'), new THREE.Color('#ffd358'), new THREE.Color('#ffba42')];
  for (let i = 0; i < SPARK_COUNT; i++) {
    const [cx, cz] = centre(i % N);
    sparkStarts.push(new THREE.Vector3(cx + (Math.random() - 0.5) * 6, 12 + Math.random() * 8, cz + (Math.random() - 0.5) * 6));
    sparkPhases.push(Math.random() * Math.PI * 2);
    const u = i / (SPARK_COUNT - 1);
    const R = treeRadius(u) * 1.03;
    const ang = u * Math.PI * 2 * 4.5;
    sparkLocal.push(new THREE.Vector3(Math.cos(ang) * R, TREE_BOT_Y + u * TREE_H, Math.sin(ang) * R * 0.48 + 3));
    const col = goldPalette[i % goldPalette.length];
    sparkCol[i * 3] = col.r; sparkCol[i * 3 + 1] = col.g; sparkCol[i * 3 + 2] = col.b;
  }
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  sparkGeo.setAttribute('color', new THREE.BufferAttribute(sparkCol, 3));
  const sparkMat = new THREE.PointsMaterial({
    size: 20, map: sparkTex, vertexColors: true, transparent: true, opacity: 0,
    depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, sizeAttenuation: true,
  });
  const sparkPoints = new THREE.Points(sparkGeo, sparkMat);
  sparkPoints.visible = false;
  sparkPoints.renderOrder = 10;
  H.scene.add(sparkPoints);

  // Crisp golden spiral garland thread winding cleanly around the tree
  const spiralPts = [];
  for (let s = 0; s <= 180; s++) {
    const u = s / 180, R = treeRadius(u) * 1.03, ang = u * Math.PI * 2 * 4.5;
    spiralPts.push(new THREE.Vector3(Math.cos(ang) * R, TREE_BOT_Y + u * TREE_H, Math.sin(ang) * R * 0.48 + 2));
  }
  const spiralMat = new THREE.LineBasicMaterial({ color: '#ffd966', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const spiralLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(spiralPts), spiralMat);
  spiralLine.renderOrder = 9;
  group.add(spiralLine);

  let active = false, startT = 0, locked = false, darkK = 0;
  const tmpTarget = new THREE.Vector3(), tmpQ = new THREE.Quaternion(), rotY = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);

  return {
    darkness: () => darkK,
    launch(tNow) {
      active = true; locked = false; startT = tNow; darkK = 0;
      group.visible = true; bodyPoints.visible = true; sparkPoints.visible = true; waveMesh.visible = false;
      auraMat.opacity = 0; bodyMat.opacity = 0; sparkMat.opacity = 0; spiralMat.opacity = 0; topperMat.opacity = 0;
    },
    reset() {
      active = false; locked = false; darkK = 0;
      group.visible = false; bodyPoints.visible = false; sparkPoints.visible = false; waveMesh.visible = false;
      auraMat.opacity = 0; bodyMat.opacity = 0; sparkMat.opacity = 0; spiralMat.opacity = 0; topperMat.opacity = 0;
    },
    update(t, dt) {
      if (!active) return;
      const el = t - startT;
      tmpQ.copy(H.camera.quaternion);
      group.quaternion.copy(tmpQ);

      const flyDur = 1.75;
      const uFly = Math.min(1, el / flyDur);
      const eFly = smoother(uFly);
      darkK = smoother(Math.min(1, el / 2.0));
      const pulse = uFly >= 1 ? (1 + 0.03 * Math.sin((el - flyDur) * 3.2)) : 1;
      const spinAng = uFly >= 1 ? (el - flyDur) * 0.36 : 0;
      rotY.setFromAxisAngle(UP, spinAng);

      const isPort = H.camera.aspect < 1;
      bodyMat.opacity = Math.min(0.95, el / 0.45);
      bodyMat.size = (isPort ? 27 : 22) * (0.8 + 0.22 * eFly) * pulse;
      sparkMat.opacity = Math.min(0.82, el / 0.45);
      sparkMat.size = (isPort ? 26 : 20) * (0.78 + 0.26 * eFly) * pulse;

      const updateLayer = (geo, startsArr, localArr, phArr, count) => {
        const attr = geo.attributes.position;
        for (let i = 0; i < count; i++) {
          tmpTarget.copy(localArr[i]).applyQuaternion(rotY).multiplyScalar(pulse).applyQuaternion(tmpQ).add(WORLD_CENTER);
          if (uFly < 1) {
            const s = startsArr[i];
            const swirl = Math.sin(Math.PI * eFly) * 28;
            const ang = phArr[i] + eFly * 3.0;
            attr.setXYZ(
              i,
              s.x + (tmpTarget.x - s.x) * eFly + Math.cos(ang) * swirl,
              s.y + (tmpTarget.y - s.y) * eFly + Math.sin(Math.PI * eFly) * 38,
              s.z + (tmpTarget.z - s.z) * eFly + Math.sin(ang) * swirl,
            );
          } else {
            const tw = 0.85 * Math.sin(t * 2.4 + phArr[i]);
            attr.setXYZ(i, tmpTarget.x + tw * 0.35, tmpTarget.y + tw, tmpTarget.z);
          }
        }
        attr.needsUpdate = true;
      };
      updateLayer(bodyGeo, bodyStarts, bodyLocal, bodyPhases, BODY_COUNT);
      updateLayer(sparkGeo, sparkStarts, sparkLocal, sparkPhases, SPARK_COUNT);

      if (uFly >= 1) {
        if (!locked) {
          locked = true;
          waveMesh.visible = true;
          UI.climaxTitle(true);
          for (let k2 = 0; k2 < 10; k2++) {
            const ang = (k2 / 10) * Math.PI * 2;
            const fxX = WORLD_CENTER.x + Math.cos(ang) * 128;
            const fxZ = WORLD_CENTER.z + Math.sin(ang) * 78;
            timers.push({
              t: now() + k2 * 0.16, s: -1,
              fn: () => {
                fx.fire.spawn([fxX, 34 + Math.random() * 14, fxZ], { count: 90, speed: [4.2, 7.0], upBoost: 0.88, life: [2.2, 3.3], scale: 3.2 });
                fx.snow.spawn([fxX, 30, fxZ], { count: 24, speed: [1.4, 2.8], upBoost: 0.9, life: [2.6, 3.6], scale: 2.6 });
              },
            });
          }
        }
        const postT = el - flyDur;
        const fade = Math.min(1, postT / 0.7);
        auraMat.opacity = fade * 0.65 * (0.88 + 0.12 * Math.sin(postT * 3.4));
        auraMesh.scale.setScalar(pulse);
        topperMat.opacity = fade;
        topperMesh.scale.setScalar(1 + 0.08 * Math.sin(postT * 4.2));
        topperMesh.rotation.z = Math.sin(postT * 1.4) * 0.12;
        spiralMat.opacity = fade * 0.65;
        spiralLine.rotation.y = spinAng;
        spiralLine.scale.setScalar(pulse);
        const wu = postT / 2.2;
        if (wu < 1) {
          const sc = 36 + smoother(wu) * 420;
          waveMesh.scale.set(sc, sc, 1);
          waveMat.opacity = (1 - wu) * (1 - wu) * 0.92;
        } else {
          waveMesh.visible = false;
        }
      }
    },
  };
}

// ---- breathtaking sequential 32-station bird's-eye finale -> 32-starlight convergence -> Giant Heart Climax! ------
let finale = null;
function runFinale(done) {
  mapMode = false;
  setMapHideCur(false);
  UI.aerialBar(false);
  finale?.cancel?.();
  document.querySelector('#letter')?.classList.remove('on');
  document.querySelector('#end')?.classList.remove('on');
  UI.setHud(false);
  UI.climaxTitle(false);
  heartClimax?.reset();
  atlasFlags?.reset();
  // Fold non-current stations briefly so each station visibly pops up & ignites ONE BY ONE as footprints reach it!
  st.forEach((S, i) => {
    if (i !== cur) for (const h of [...S.raised]) if (h !== car.L && h !== car.R) { H.fold(h, false, 0); S.raised.delete(h); }
  });
  overview(true, 2.6, false);
  goldTrail.reset();
  footprintTrail.reset();
  stationBeacons.forEach((sb) => { sb.target = 0; sb.lit = 0; sb.ringT = -1; });

  const leadIn = 1.6, stepDur = 0.28, holdAllLit = 1.25, t0 = now();
  let lit = 0, allLitAt = -1, grandFired = false;
  finale = {
    cancel() { UI.climaxTitle(false); heartClimax?.reset(); atlasFlags?.reset(); },
    step(t) {
      const elapsed = t - t0 - leadIn;
      if (elapsed < 0) return;
      const prog = Math.min(N - 1, elapsed / stepDur);
      const idx0 = Math.floor(prog), frac = prog - idx0;
      const s = idx0 >= N - 1 ? SI[N - 1] : SI[idx0] + (SI[idx0 + 1] - SI[idx0]) * smoother(frac);
      goldTrail.reveal(s);
      footprintTrail.reveal(s);
      trail.reveal(s);
      if (lit < N) {
        const [x, z] = roadAt(s);
        fx.spark.spawn([x, 3.5, z], { count: 18, speed: [1.0, 2.6], upBoost: 1.5, life: [1.5, 2.5], scale: 2.1 });
      }
      while (lit < N && (prog >= lit || SI[lit] <= s + 0.5)) {
        const [cx, cz] = centre(lit);
        if (!smallDevice) {
          raiseStation(lit);
          st[lit].hinges.forEach((h) => h.group.traverse((o) => o.userData.setGlow?.(1.35)));
        }
        stationBeacons[lit].target = 1;
        stationBeacons[lit].ringT = 0;
        atlasFlags?.ignite(lit);
        fx.fire.spawn([cx, 16, cz - 3], { count: 55, speed: [3.2, 5.4], upBoost: 0.78, life: [1.8, 2.8], scale: 2.4 });
        fx.gold.spawn([cx, 10, cz], { count: 28, speed: [1.4, 3.0], upBoost: 1.2, life: [2.0, 3.0], scale: 2.0 });
        fx.hearts.spawn([cx, 7, cz], { count: 14, speed: [0.9, 2.0], upBoost: 1.5, life: [2.0, 3.0], scale: 1.8 });
        lit++;
      }
      if (lit >= N && allLitAt < 0) allLitAt = t;
      if (lit >= N && !grandFired && (t - allLitAt) >= holdAllLit) {
        grandFired = true;
        // Launch the 3D Starlight Christmas Tree climax after letting all 32 lit-up station flags shine together!
        heartClimax?.launch(t);
        ambientFinale = true;
        lastFinaleBurst = t + 1.4;
        finale = null;
        timers.push({ t: now() + 4.8, s: -1, fn: () => UI.climaxTitle(false) });
        timers.push({ t: now() + 5.4, s: -1, fn: () => done?.() });
      }
    },
  };
}

function next() { if (cur < N - 1) go(cur + 1); }
function prev() { if (cur > 0) go(cur - 1); }
function begin(i = 0) {
  cur = i; cam.cur.copy(cam.to);
  if (i !== 0) { cam.intro = 0; UI.globe(0); arrived = false; go(i, { dur: 1.2 }); raiseStation(i); return; }
  UI.setHud(false);
  raiseStation(0); weather.snow.l.group.visible = true; weather.snow.l.reset(H.target);
  UI.globe(1, '轻触水晶球');
  let dived = false;
  const dive = () => {
    if (dived) return; dived = true;
    tween(3.4, (u) => {
      if (cam.skip) return;
      cam.intro = 1 - u;
      if (u >= 1) UI.setHud(true);
    });
  };
  UI.onGlobeTap(dive);
  timers.push({ t: now() + 3.2, fn: dive, s: -1 });
}
let mapHidden = [];
function setMapHideCur(hide) {
  if (hide) {
    setMapHideCur(false);
    const list = [...st[cur].hinges, car?.L, car?.R].filter(Boolean);
    for (const h of list) {
      if (h.group.visible) { mapHidden.push(h); h.group.visible = false; }
    }
  } else if (mapHidden.length) {
    for (const h of mapHidden) h.group.visible = true;
    mapHidden = [];
  }
}
function openAerialMap() {
  if (mapMode) return;
  finale?.cancel?.(); finale = null;
  ambientFinale = false;
  mapMode = true;
  document.querySelector('#map')?.classList.remove('on');
  document.querySelector('#end')?.classList.remove('on');
  document.querySelector('#pano-back')?.classList.remove('on');
  UI.setHud(false);
  UI.climaxTitle(false);
  UI.aerialBar(true, cur);
  heartClimax?.reset();
  // On touch/mobile devices (iOS Safari), render a rock-solid static aerial map: no 522-texture GPU spike, no z-fighting 3D ribbons, no jittering particles!
  overview(true, smallDevice ? 0.95 : 1.35, !smallDevice);
  goldTrail.reset();
  if (smallDevice) {
    setMapHideCur(true);
    trail.reset();
    footprintTrail.reset();
    for (const w in weather) weather[w].l.group.visible = false;
    stationBeacons.forEach((sb) => { sb.target = 0; sb.lit = 0; sb.ringT = -1; sb.halo.visible = sb.pillar.visible = sb.ring.visible = false; });
  } else {
    trail.reveal(SI[N - 1]);
    footprintTrail.reveal(SI[N - 1]);
    stationBeacons.forEach((sb, idx) => { sb.target = idx === cur ? 0.85 : 0; sb.ringT = idx === cur ? 0 : -1; });
  }
  atlasFlags?.showAll(cur);
}
function closeAerialMap(targetIdx = cur) {
  if (!mapMode) return;
  mapMode = false;
  setMapHideCur(false);
  UI.aerialBar(false);
  atlasFlags?.setHover(-1);
  if (H?.renderer?.domElement) H.renderer.domElement.style.cursor = '';
  stationBeacons.forEach((sb) => { sb.target = 0; sb.ringT = -1; });
  atlasFlags?.reset();
  footprintTrail.reset();
  if (targetIdx === cur) {
    UI.setHud(true);
    const S = st[cur];
    const glow = !S.noFill && (S.mood === 'night' || S.mood === 'dusk') && S.weather !== 'rain' && S.weather !== 'snow';
    for (const w in weather) weather[w].l.group.visible = (w === S.weather || (w === 'glow' && glow));
    cam.direct = true; cam.i1 = cur; cam.yaw = 0; cam.pitch = 0;
    overview(false, 1.2);
  } else {
    go(targetIdx, { dur: 1.35, skipWarp: true, direct: true });
  }
}
function overview(on, dur = 2.8, raiseAll = true) {
  cam.highTo = on ? 1 : 0;
  cam.highCrane = { from: cam.high, to: cam.highTo, t0: now(), dur };
  if (on && raiseAll) st.forEach((S, i) => { if (i !== cur) raiseStation(i); });
}
function replay() {
  mapMode = false;
  setMapHideCur(false);
  UI.aerialBar(false);
  finale?.cancel?.(); finale = null;
  ambientFinale = false;
  UI.climaxTitle(false);
  heartClimax?.reset();
  atlasFlags?.reset();
  stationBeacons.forEach((sb) => { sb.target = 0; sb.ringT = -1; });
  for (const S of st) for (const h of S.hinges) { S.raised.delete(h); H.fold(h, false, Math.random() * 0.6); }
  overview(false, 1.6);
  setTimeout(() => go(0, { dur: 3.6 }), 800);
}

// ---- effects API -----------------------------------------------------------------------------------------------------
function fxApi(S) {
  const P = (t, dy = 3.5) => {
    if (Array.isArray(t)) return [S.cx + t[0], t[1], S.cz + t[2]];
    const v = new THREE.Vector3(); t.group.getWorldPosition(v); return [v.x, v.y + dy, v.z];
  };
  return {
    hearts: (t, n = 1) => { for (let j = 0; j < n; j++) fx.hearts.spawn(P(t, 4.4 + j * 0.45), { count: 7, speed: [0.22, 0.5], upBoost: 0.72, life: [1.5, 2.4] }); },
    water: (pos) => fx.water.spawn(P(pos), { count: 28, speed: [0.55, 1.25], upBoost: 1.4, life: [0.9, 1.45] }),
    sparkle: (t) => fx.spark.spawn(P(t, 2.2), { count: 14, speed: [0.25, 0.6], upBoost: 0.5, life: [1, 1.8] }),
    gold: (t, count = 36) => fx.gold.spawn(P(t, 3.4), { count, speed: [0.6, 1.5], upBoost: 1.15, life: [1.8, 2.8] }),
    confetti: (t, count = 32) => fx.confetti.spawn(P(t, 3.0), { count, speed: [0.55, 1.4], upBoost: 0.75, life: [1.8, 2.8] }),
    bubbles: () => { for (let j = 0; j < 6; j++) fx.water.spawn([S.cx + (Math.random() - 0.5) * 10, 2, S.cz - 2 + Math.random() * 3], { count: 6, speed: [0.1, 0.3], upBoost: 2, life: [1.5, 2.5] }); },
    firework: () => { const p = [S.cx + (Math.random() - 0.5) * 20, 6.2 + Math.random() * 3.0, S.cz - 3 - Math.random() * 4]; fx.fire.spawn(p, { count: 64, speed: [1.15, 1.8], upBoost: 0.55, life: [1.4, 2.3], spreadZ: 0.5 }); },
    fireworks: (sec) => { const n = Math.round(sec * 1.65); for (let j = 0; j < n; j++) timers.push({ t: now() + j * 0.6 + Math.random() * 0.28, s: S.i, fn: () => fxApi(S).firework() }); },
    wind: () => ribbons.play(S.cx, S.cz),
    ripple: (pos) => fx.water.spawn(P(pos), { count: 30, speed: [0.6, 0.9], upBoost: 0.15, life: [0.8, 1.2] }),
    meteor: () => { for (let j = 0; j < 16; j++) timers.push({ t: now() + j * 0.045, s: S.i, fn: () => fx.spark.spawn([S.cx - 15 + j * 2, 16.5 - j * 0.6, S.cz - 24], { count: 4, speed: [0.05, 0.12], upBoost: 0, life: [0.7, 1.0] }) }); },
    tear: (pos) => fx.water.spawn(P(pos), { count: 1, speed: [0.02, 0.05], upBoost: 0, life: [1.4, 1.6] }),
    streamers: (n = 3) => { for (let j = 0; j < n; j++) timers.push({ t: now() + j * 0.35, s: S.i, fn: () => fx.confetti.spawn([S.cx + (Math.random() - 0.5) * 18, 9 + Math.random() * 2, S.cz - 2 - Math.random() * 4], { count: 42, speed: [0.6, 1.4], upBoost: 0.4, life: [2.6, 3.6] }) }); },
    stream: (a, b, dur = 1.2, hgt = 3) => {
      const A = P(a), B = P(b);
      for (let j = 0; j <= 18; j++) timers.push({ t: now() + j * dur / 18, s: S.i, fn: () => {
        const u = j / 18;
        fx.water.spawn([A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u + Math.sin(Math.PI * u) * hgt, A[2] + (B[2] - A[2]) * u], { count: 5, speed: [0.1, 0.3], upBoost: 0.1, life: [0.5, 0.8] });
      } });
    },
    bigBubbles: (pos, n = 6) => fx.bubble.spawn(P(pos), { count: n, speed: [0.15, 0.4], upBoost: 0.5, life: [3, 4.5] }),
    fizz: (pos) => fx.fizz.spawn(P(pos), { count: 3, speed: [0.02, 0.08], upBoost: 0.6, life: [1.2, 1.8] }),
    breath: (pos) => fx.breath.spawn(P(pos, 4.2), { count: 2, speed: [0.05, 0.14], upBoost: 0.65, life: [1.1, 1.7] }),
    snow: (t) => fx.snow.spawn(P(t, 3.5), { count: 40, speed: [0.3, 0.9], upBoost: 0.8, life: [1.8, 2.8] }),
    notes: (t) => fx.notes.spawn(P(t, 4.0), { count: 4, speed: [0.22, 0.48], upBoost: 0.72, life: [1.5, 2.2] }),
    petals: (t, count = 26) => fx.petals.spawn(P(t, 3.6), { count, speed: [0.35, 0.85], upBoost: 0.55, life: [2.2, 3.4] }),
    flowers: (t, count = 18) => fx.flowers.spawn(P(t, 4.2), { count, speed: [0.3, 0.8], upBoost: 0.75, life: [2.2, 3.4] }),
  };
}

let beamTex = null;
function makeBeam(x, z, { color = '#ffe0a0', h = 14, w = 3.2, y = 0, sweep = 0.35, period = 4, phase = Math.random() * 6, tilt = 0, opacity = 0.32 } = {}) {
  if (!beamTex) {
    const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
    const gx = g.createLinearGradient(0, 0, 64, 0); gx.addColorStop(0, 'rgba(0,0,0,1)'); gx.addColorStop(0.5, 'rgba(0,0,0,0)'); gx.addColorStop(1, 'rgba(0,0,0,1)');
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = gx; g.fillRect(0, 0, 64, 256); beamTex = new THREE.CanvasTexture(c);
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute([-w / 2, h, 0, w / 2, h, 0, -0.15, 0, 0, 0.15, 0, 0], 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.45, 1, 0.55, 1], 2)); geo.setIndex([0, 2, 1, 1, 2, 3]);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: beamTex, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  const g = new THREE.Group(); g.position.set(x, y, z); g.add(m); H.scene.add(g); m.rotation.x = tilt;
  return { update(t) { g.rotation.z = Math.sin(t * Math.PI * 2 / period + phase) * sweep; g.visible = Math.abs(x - cam.cur.x) < 44 && Math.abs(z - cam.cur.z) < 44; } };
}
function makeRibbons() {
  const mat = new THREE.MeshLambertMaterial({ color: '#f6ecd8', side: THREE.DoubleSide });
  const R = Array.from({ length: 5 }, (_, j) => { const geo = new THREE.PlaneGeometry(1, 0.34, 48, 1), m = new THREE.Mesh(geo, mat); m.visible = false; m.castShadow = true; H.scene.add(m); return { m, geo, ph: j * 1.3, z: (j - 2) * 1.6, y: 0.6 + j * 0.35 }; });
  let t = -1, cx = 0, cz = 0;
  return {
    play(x, z) { t = 0; cx = x; cz = z; R.forEach((r) => (r.m.visible = true)); },
    update(dt) {
      if (t < 0) return; t += dt; const dur = 5;
      if (t > dur) { t = -1; R.forEach((r) => (r.m.visible = false)); return; }
      for (const r of R) {
        const pos = r.geo.attributes.position, head = (t / dur) * 60 - 10 + r.ph;
        for (let v = 0; v < pos.count; v++) {
          const col = v % 49, row = Math.floor(v / 49), s = head - col * 0.22;
          const x = cx - 26 + s, ang = s * 0.35 + r.ph, y = r.y + 0.8 * Math.sin(s * 0.5 + r.ph) + (row ? 0.17 : -0.17) * Math.cos(ang), z = cz + r.z + 1.8 * Math.sin(s * 0.18 + r.ph) + (row ? 0.17 : -0.17) * Math.sin(ang);
          pos.setXYZ(v, x, Math.max(0.1, y), z);
        }
        pos.needsUpdate = true; r.geo.computeVertexNormals();
      }
    },
  };
}

boot();
