// The 32 stations of 《1st Anniversary》. Zero duplicate characters/pets on any page, generous click zones on the
// curated interactive stops, spinning wheels on moving vehicles, and full 24h sunrise/moonrise cloud flight.
import * as PC from './pieces.js';

const o = (sheet, n) => `${sheet}_${String(n).padStart(2, '0')}`;
const g5 = (i) => `g5_piece_${String(1 + (i % 10)).padStart(2, '0')}`;
const crowd = (k, xs, z0, { h = 3.3, seed = 0 } = {}) =>
  xs.map((x, i) => k.card(g5(i + seed), x, z0 - (i % 3) * 1.1, h * (0.92 + ((i * 37) % 10) / 60)));
const CALM = ['g5_piece_03', 'g5_piece_07', 'g5_piece_10', 'g5_piece_09'];
const walkers = (k, n, z, x0, x1, { seed = 0, h = 3.2, speed = 0.9 } = {}) => {
  for (let i = 0; i < n; i++) {
    const dir = i % 2 ? -1 : 1, x = x0 + ((i * 7.3 + seed * 3) % (x1 - x0));
    k.walk(k.card(CALM[(i + seed) % CALM.length], x, z - (i % 3) * 0.9, h * (0.9 + (i % 4) * 0.05), { flipX: dir < 0 }), x0, x1, dir * speed * (0.8 + (i % 3) * 0.15));
  }
};

const { R: dR, C: dC, PL: dPL } = PC.draw;
const bird = (c = '#3e3a46') => PC.piece((g, ink) => { g.fillStyle = ink(c); dPL(g, [[-0.62, 0.5], [-0.28, 0.24], [0, 0.32], [0.28, 0.24], [0.62, 0.5], [0.32, 0.06], [0, 0.14], [-0.32, 0.06]]); }, 1.35, 0.6);
const coasterCar = () => PC.piece((g, ink) => {
  g.fillStyle = ink('#3a3440'); dC(g, -0.34, 0.12, 0.13); dC(g, 0.34, 0.12, 0.13);
  g.fillStyle = ink('#6a4030'); dC(g, -0.24, 0.78, 0.2); dC(g, 0.22, 0.8, 0.2);
  g.fillStyle = ink('#f4c9a0'); dC(g, -0.24, 0.74, 0.14); dC(g, 0.22, 0.76, 0.14);
  g.fillStyle = ink('#e0483c'); dPL(g, [[-0.6, 0.12], [0.52, 0.12], [0.68, 0.6], [0.4, 0.66], [-0.6, 0.66]]);
  g.fillStyle = ink('#ffd86a', 'print'); dR(g, -0.55, 0.36, 1.08, 0.1); dC(g, 0.5, 0.48, 0.07);
}, 1.45, 1.05);
const dentalChair = () => PC.piece((g, ink) => {
  g.fillStyle = ink('#c8ccd0'); dR(g, -0.35, 0, 0.7, 0.75); dR(g, -0.9, 0, 1.8, 0.14);
  g.fillStyle = ink('#4a9a88'); dPL(g, [[-1.95, 0.25], [-1.95, 0.5], [-1.2, 1.05], [-1.2, 0.75]]);
  g.fillStyle = ink('#7cc4b0'); dR(g, -1.3, 0.75, 2.3, 0.42); dPL(g, [[0.7, 0.8], [1.15, 0.8], [1.8, 2.45], [1.35, 2.6]]); dC(g, 1.6, 2.65, 0.26);
  g.fillStyle = ink('#4a9a88', 'print'); dR(g, -1.2, 0.75, 2.1, 0.07);
}, 4.2, 3.0);
const dentalLamp = () => PC.piece((g, ink) => {
  g.fillStyle = ink('#c8ccd0'); dR(g, -0.6, 0, 1.2, 0.14); dR(g, -0.07, 0, 0.14, 3.6); dPL(g, [[0, 3.5], [-1.4, 3.85], [-1.4, 3.7], [0, 3.35]]);
  g.fillStyle = ink('#f6e7a8'); dC(g, -1.5, 3.6, 0.32); g.fillStyle = ink('#8a9098'); dR(g, -1.85, 3.75, 0.7, 0.12);
}, 3.5, 4.1);
const tooth = () => PC.piece((g, ink) => {
  g.fillStyle = ink('#8a6a4a'); dR(g, -0.03, 0, 0.06, 1.6);
  g.fillStyle = ink('#fbf6ec'); dC(g, -0.38, 2.75, 0.46); dC(g, 0.38, 2.75, 0.46);
  dPL(g, [[-0.84, 2.7], [0.84, 2.7], [0.6, 1.8], [0.3, 1.55], [0.1, 2.05], [-0.1, 2.05], [-0.3, 1.55], [-0.6, 1.8]]);
  g.fillStyle = ink('#3a2412', 'print'); dC(g, -0.28, 2.55, 0.07); dC(g, 0.28, 2.55, 0.07);
  g.fillStyle = ink('#f2a0a8', 'print'); dC(g, -0.5, 2.4, 0.1); dC(g, 0.5, 2.4, 0.1);
}, 1.9, 3.3);
const sweatDrop = () => PC.piece((g, ink) => {
  g.fillStyle = ink('#8fd2f4');
  g.beginPath(); g.moveTo(0, 0.72); g.quadraticCurveTo(0.28, 0.28, 0.22, 0.18); g.arc(0, 0.22, 0.22, 0, Math.PI, true); g.quadraticCurveTo(-0.28, 0.28, 0, 0.72); g.fill();
}, 0.9, 0.95);
const lights = (k, name, x, z, y, h, period = 1.4) => k.blink(k.card(name, x, z, h, { y, glow: 1 }), period, 0.5, 1.6);

const christmasBase = (k, mode = 'prologue') => {
  k.card(o('o00b', 1), 2.2, -12, 10.5, { glow: 1.15 });
  k.card('winter_house', 9.3, -8, 5.0, { glow: 0.4 });
  const mainTree = k.card('g3_piece_07', -6.8, -4.8, 6.8, { yaw: 0.15 });
  k.tree('g3_piece_05', -13, -8, 6.5); k.tree('g3_piece_06', 15, -6, 5.8); k.tree('g3_piece_05', -16, -14, 7);
  lights(k, o('o00a', 6), 3, -10.3, 0.4, 1.0, 1.0);
  k.card('wreath_lamp', -3.8, -3.8, 4.6, { glow: 0.48 });
  const snowman = k.card(o('o00a', 7), 7.2, -1.8, 2.3);
  k.rock(snowman, 0.03, 3.2);
  k.click(snowman, () => { k.hop(snowman, 0.55); k.fx.snow(snowman); });
  k.blink(k.card(o('o01', 1), 10.5, -3.5, 5.4, { glow: 1.1 }), 3.0, 0.9, 1.5);
  const xmas = k.tree('g3_piece_06', -11, -2.5, 5.2);
  k.click(xmas, () => { k.swing(xmas); k.fx.snow(xmas); });
  k.click(mainTree, () => { k.swing(mainTree); k.fx.snow(mainTree); k.fx.sparkle(mainTree); });
  k.beam(-6.5, -4.5, { color: '#ffe6a8', h: 12, w: 4.5, sweep: 0.06, period: 7, opacity: 0.16 });
  k.loop(4.6, () => k.fx.snow([-6.5 + Math.random() * 13, 6.5, -6]));
  const duo = mode === 'epilogue' ? null : k.card('s00_duo', 0.8, 0.4, 3.6);
  const dog = k.card('xiaohei_piece_06', 4.8, 1.3, 1.75);
  k.rock(dog, 0.045, 1.3);
  k.click(dog, () => { k.hop(dog); k.fx.hearts(dog); });
  if (duo) k.click(duo, () => { k.hop(duo, 0.5); k.fx.hearts(duo, 2); });
  k.weather('snow');
  return { duo, dog };
};

function apartment3219(k) {
  k.ground('floor');
  k.card('room_study', 0, -9.4, 7.5);
  k.card(o('o12', 1), 0.7, -9.1, 4.6, { y: 1.45, glow: 0.65 });
  k.card(o('o03', 5), -4.5, -2.1, 1.7);
  k.card(o('o12', 7), 5.4, -7.6, 2.4, { y: 2.6 });
  k.card(o('o12', 5), -5.6, -2.0, 1.05);
  k.beam(-4.2, -2, { color: '#ffe6a8', h: 5, w: 3, opacity: 0.1 });
  return k.card(o('o12', 3), -4.45, -2.0, 1.55, { y: 1.6, glow: 0.85 });
}

export const BUILD = [
  // 0 · prologue: Christmas 2026 at 中杭府 (inside opening snow globe)
  (k) => {
    christmasBase(k, 'prologue');
    const gift = k.bob(k.card(o('o00b', 6), -3, 1.6, 1.35), 0.04, 2.2);
    k.click(gift, () => { k.hop(gift, 0.5); k.fx.sparkle(gift); });
  },

  // 1 · 2025.11.01 Zhuhai sea wind [INTERACTIVE: click sea]
  (k) => {
    k.ground('sea', { z0: -6, z1: -24 });
    k.card(o('o01', 3), -6.5, -3, 1.6); k.card(o('o01', 4), 6.5, -3, 1.6); k.card(o('o01', 3), 16, -3.2, 1.6);
    const duo = k.card('s01_duo', 0, -0.8, 4.4);
    k.rock(duo, 0.018, 3.2);
    [[-10, 1], [10, 2], [18, 1]].forEach(([x, n]) => {
      k.blink(k.card(o('o01', n), x, -3.6, 5.6, { glow: 1.1 }), 2.6 + n, 0.9, 1.5);
      k.beam(x, -3.6, { color: '#ffdfa0', h: 7, w: 3.6, y: 0.4, sweep: 0.03, period: 8, opacity: 0.14 });
    });
    k.card(o('o01', 5), -14, -1.2, 1.9);
    k.tree('g1_piece_01', 13.5, -0.5, 7); k.tree('g1_piece_02', -17, -6, 6.6);
    k.card(o('o01', 6), 0, -13, 5, { glow: 1 }); k.card(o('o01', 7), 2, -16, 5.6, { glow: 0.8 }); k.card(o('o01', 8), -1, -19, 6.4, { glow: 0.6 });
    k.bob(k.p(PC.crescent(1.3, 10), 9, -18, { yaw: 0 }), 0.12, 5.2);
    const heart = k.bob(k.manual(k.p(PC.heart(0.55, '#d8404a', 4.8), 1.6, -1.2, { yaw: 0 })), 0.1, 1.8);
    const gust = () => { k.fx.wind(); k.at(1.2, () => { k.fx.hearts(duo, 2); k.fx.sparkle(duo); }); };
    k.loop(2.6, () => k.fx.ripple([(Math.random() - 0.5) * 24, 0.15, -7.2 - Math.random() * 4]));
    k.on('arrive', () => { k.at(0.9, gust); k.at(3.2, () => k.raise(heart)); k.every(9, gust, 20); });
    k.click(duo, gust);
    k.area(-22, -26, 22, -2, gust);
  },

  // 2 · 2025.11.08 Macau water festival [INTERACTIVE: click cannons / stage]
  (k) => {
    k.card('macau_ruins', -10.4, -15, 6.1);
    k.card('macau_tower', 10.8, -18, 9.0);
    k.card(o('o09',9), -8.6,-2.6,3.6); k.tree('g1_piece_01',12,-5.8,7);
    k.card(o('o02',7),-7.4,-1.3,1.2);
    k.loop(3.2, () => k.fx.bigBubbles([-7,2,-2],6));
    const stg = k.card(o('o02', 1), 1, -11, 8.6, { glow: 0.95 });
    k.card(o('o02', 3), -9.5, -9.5, 5); k.card(o('o02', 4), 11.5, -9.5, 5);
    k.bob(k.card(o('o02', 8), 1, -7.5, 1.0, { y: 5.6 }), 0.14, 2.8);
    const canL = k.card(o('o02', 5), -14, -4.5, 2.2), canR = k.card(o('o02', 5), 15, -4.5, 2.2, { flipX: true });
    k.card(o('o02', 7), 12, 1.8, 1.5); k.card(o('o02', 6), -6.5, 1.8, 1.0);
    const fans = crowd(k, [-12, -9.5, -7, 6.5, 9, 11.5, -4.2, 3.8], -5, { seed: 0 });
    const duo = k.card('s02_duo', -0.5, 0.2, 4.3);
    const sprayL = k.manual(k.card(o('o02', 9), -9.5, -3.5, 2.6)), sprayR = k.manual(k.card(o('o02', 9), 10.5, -3.5, 2.6, { flipX: true }));
    ['#ff6ab0', '#6ad0ff', '#ffe066', '#a07aff'].forEach((c, i) => k.beam(-6 + i * 4.2, -12, { color: c, h: 14, sweep: 0.42, period: 2.8 + i * 0.6 }));
    const blast = () => {
      k.fx.stream([-13, 2.2, -4.5], [-3, 3.2, -3], 1.1, 3.1);
      k.fx.stream([14, 2.2, -4.5], [4, 3.2, -3], 1.1, 3.1);
      k.raise(sprayL); k.raise(sprayR); k.at(1.6, () => { k.lower(sprayL); k.lower(sprayR); });
      k.at(1.0, () => {
        k.fx.water([-2, 4, -2]); k.fx.water([3, 4, -2]);
        fans.forEach((f, idx) => k.at(idx * 0.06, () => k.hop(f, 0.45)));
      });
    };
    k.loop(4.2, blast);
    k.loop(2.0, () => k.fx.notes([(Math.random() - 0.5) * 14, 6.5, -10]));
    k.click(duo, () => { k.hop(duo); k.fx.water(duo); k.fx.hearts(duo, 2); blast(); });
    k.click(stg, blast); k.click(canL, blast); k.click(canR, blast);
    k.area(-20, -20, 20, 2, blast);
  },

  // 3 · 2025.12.03 前山街道 — bustling moonlight night fair / 园游会: clinking beers, live music, balloon-popping & shooting gallery! [INTERACTIVE]
  (k) => {
    const moon = k.bob(k.card(o('o03', 1), 6.2, -13.5, 4.1, { y: 3.6, glow: 1.35 }), 0.16, 4.8);
    k.beam(6.2, -12.5, { color: '#fff0c0', h: 12, w: 6.5, y: 0, sweep: 0.04, period: 8, opacity: 0.15 });
    k.card('night_apartments', 0, -14, 6.4, { glow: 0.65 });
    k.card('play_fence', -12, -1, 1.2);
    // Overhead warm carnival fairy-light garlands (cleanly below the moon silhouette!) + warm streetlamps
    lights(k, o('o03', 7), -5.0, -7.2, 3.3, 1.05, 1.5);
    lights(k, o('o03', 7), 3.6, -7.2, 3.1, 1.05, 1.85);
    lights(k, o('o05', 9), -1.8, -9.8, 3.9, 0.9, 1.3);
    k.blink(k.card(o('o01', 1), -15.5, -6.8, 5.8, { glow: 1.15 }), 2.8, 0.9, 1.5);
    k.blink(k.card(o('o01', 2), 15.8, -6.8, 5.8, { glow: 1.15 }), 3.2, 0.9, 1.5);

    // Night-fair carnival stalls (hand-painted gouache cutouts!): Balloon-Popping (left) + Live Street Music Corner (center-back) + Shooting Gallery (right)!
    const bStall = k.card('o03b_01', -10.5, -5.8, 4.9, {
      yaw: 0.16, glow: 0.55,
      label: { text: '扎气球', x: 0.5, y: 0.145, size: 0.082, color: '#fff4dc', spacing: 4 },
    });
    const mCorner = k.card('o03b_04', -2.6, -7.6, 3.6, { yaw: 0.04, glow: 0.65 });
    const busker = k.card(o('o13', 8), 0.2, -7.3, 3.4);
    k.rock(busker, 0.035, 1.15);
    const sStall = k.card('o03b_02', 10.6, -5.8, 4.9, {
      yaw: -0.16, glow: 0.55,
      label: { text: '射击打枪', x: 0.502, y: 0.140, size: 0.075, color: '#fff4dc', spacing: 3 },
    });
    // Strolling night-fair visitors in midground
    walkers(k, 4, -4.0, -14, 14, { seed: 9, h: 2.8, speed: 0.55 });

    // Foreground: rocking chair, spring-rider girl, laughing boy, pizza table + hand-painted animated clinking beer mugs!
    const chair = k.card(o('o03', 6), -8.2, -0.6, 2.7);
    k.rock(chair, 0.07, 2.2);
    k.card(o('o03', 5), 6.6, -1.2, 2.0);
    k.card(o('o03', 2), 6.0, -1.08, 0.78, { y: 1.85 });
    k.card('pizza_box', 8.3, -1, 0.68);
    const beers = k.card('o03b_03', 7.2, -1.05, 1.65, { y: 1.85, yaw: -0.08, glow: 0.55 });
    k.rock(beers, 0.09, 1.4);
    const rider = k.card('s03_her_rider', -2.4, 0.2, 3.7), him = k.card('s03_him_laugh', 2.2, 0.4, 4.4);
    k.rock(rider, 0.09, 1.6);

    // Rich carnival atmosphere loops: music notes, golden beer fizz, starry sparkles
    k.loop(1.4, () => k.fx.notes([-1.5, 3.6, -7.4]));
    k.loop(0.35, () => k.fx.fizz([6.7 + (Math.random() - 0.5) * 1.2, 3.4, -1.0]));
    k.loop(2.0, () => k.fx.sparkle([(Math.random() - 0.5) * 24, 7 + Math.random() * 3, -11]));

    // Interactive carnival games & cheers!
    const popBalloon = () => {
      k.hop(bStall, 0.35);
      k.fx.confetti([-10.5, 3.2, -5.4], 32);
      k.fx.sparkle([-10.5, 3.4, -5.2]);
      k.ui.toast('啪！扎中气球啦！🎈');
    };
    const shootTarget = () => {
      k.hop(sStall, 0.35);
      k.fx.gold([10.6, 3.0, -5.4], 24);
      k.fx.sparkle([10.6, 3.2, -5.2]);
      k.ui.toast('砰！命中靶心，赢个小玩偶！🎯');
    };
    const cheers = () => {
      k.hop(beers, 0.5);
      k.fx.gold([6.7, 3.6, -1.0], 20);
      k.fx.hearts(him, 2);
      k.ui.toast('干杯！微醺的前山街道 🍺');
    };
    k.click(bStall, popBalloon);
    k.area(-14, -8.5, -7, -2.5, popBalloon);
    k.click(sStall, shootTarget);
    k.area(7, -8.5, 14, -2.5, shootTarget);
    k.click(beers, cheers);
    k.area(4.2, -3.0, 9.2, 1.2, cheers);
    k.click(mCorner, () => { k.fx.notes([-1.5, 4.0, -7.4]); k.fx.hearts(busker, 1); });
    k.click(moon, () => { k.mood(0.45); k.fx.hearts(him, 2); });
    k.click(rider, () => { k.hop(rider, 0.45); k.fx.hearts(him, 2); });
  },

  // 4 · 2025.12.05 her new car ET5 (festive delivery celebration with showroom facades, banner, balloons & palms!)
  (k) => {
    k.carPark(3, -2.8);
    k.card(o('o05', 1), -11.5, -11.5, 6.8, { glow: 0.35 });
    k.card(o('o05', 3), 11.5, -11.5, 6.8, { glow: 0.35 });
    k.card(o('o06', 5), 0, -9.2, 1.8, { y: 5.2, glow: 0.4, label: { text: '提车大吉 · 奔赴远方', y: 0.46, size: 0.28, color: '#8a2a22' } });
    k.tree('g1_piece_01', -15, -5.5, 6.4); k.tree('g1_piece_02', 15.5, -6, 6.6);
    k.bob(k.card(o('o04', 5), -7, -5, 5.6), 0.28, 2.6, 0);
    k.bob(k.card(o('o04', 6), -10, -6.5, 5.2), 0.32, 3.1, 1);
    k.bob(k.card(o('o04', 7), 12, -6, 5.4), 0.28, 2.8, 2);
    k.bob(k.card(o('o04', 6), 15, -8, 5), 0.32, 3.4, 3);
    k.bob(k.card(o('o04', 8), 9.5, -0.6, 1.8), 0.08, 2.4);
    const duo = k.card(o('s04v3', 1), -3.5, 1.0, 4.4);
    k.card(o('o01', 8), 0, -18, 5, { glow: 0.3 });
    k.on('arrive', () => k.at(0.6, () => { k.hop(duo, 0.6); k.fx.streamers(3); k.fx.gold([3, 2.5, -2.8], 24); }));
    k.click(duo, () => { k.hop(duo, 0.6); k.fx.hearts(duo, 2); k.fx.streamers(2); });
  },

  // 5 · 2025.12.24 Christmas Eve at 富华里
  (k) => {
    k.card(o('o05', 1), -10.5, -10, 7.2, { glow: 1.05 });
    k.card(o('o05', 2), -2, -11.5, 7.6, { glow: 1.05 });
    k.card(o('o05', 3), 6.5, -10.5, 7.2, { glow: 1.05 });
    k.bob(k.card(o('o03', 1), 9.5, -7.4, 6.4, { y: 0.4, glow: 1.5 }), 0.12, 7);
    k.card(o('o05', 8), 13.5, -8, 5.4, { glow: 1.25 });
    k.card(o('o05', 4), -13.5, -3, 3.3, { glow: 0.95 });
    k.card(o('o05', 5), -7.5, -4.8, 3.2, { glow: 0.95 });
    k.card(o('o05', 6), 8, -4.6, 3.2, { glow: 0.95 });
    k.card(o('o05', 7), 14, -2.4, 3.2, { glow: 0.95 });
    lights(k, o('o05', 9), -2, -6.5, 4.6, 0.9, 1.15);
    walkers(k, 6, -2.4, -18, 18, { seed: 2, h: 3.1, speed: 0.7 });
    const duo = k.card('s05_duo', 0, 0.4, 4.4);
    k.loop(1.4, () => { k.fx.breath([-13.5, 3.2, -3]); k.fx.breath([14, 3.1, -2.4]); });
    k.loop(1.8, () => k.fx.sparkle([13.5, 5.2, -8]));
    k.weather('snow');
    k.click(duo, () => { k.hop(duo); k.fx.hearts(duo, 2); k.fx.snow(duo); });
  },

  // 6 · 2025.12.31 New Year's Eve [INTERACTIVE: click night sky for fireworks]
  (k) => {
    k.card(o('o06', 1), 1, -12, 8.6, { glow: 1.25 });
    k.blink(k.card(o('o06', 3), -11, -9, 6.4, { glow: 1.1 }), 0.9, 0.6, 1.8);
    k.blink(k.card(o('o06', 4), 13, -9, 6.4, { glow: 1.1 }), 1.1, 0.6, 1.8);
    ['#a07aff', '#6ad0ff', '#ff6ab0', '#a07aff', '#6ad0ff'].forEach((c, i) => k.beam(-8 + i * 4.5, -11, { color: c, h: 15, sweep: 0.45, period: 2.3 + i * 0.45 }));
    k.card(o('o06', 7), -0.5, -6.2, 2.8); k.card(o('o06', 7), 12, -6.6, 2.6, { flipX: true }); k.card(o('o06', 7), -13, -6.8, 2.6);
    const fans = crowd(k, [-13, -10, -7.5, -4.8, 5.5, 8, 10.6, 13.4], -4.2, { seed: 3 });
    crowd(k, [-15, -11.5, 11.5, 15.5], 1.2, { seed: 6, h: 3.4 });
    k.bob(k.card(o('o06', 6), 7, -3, 2.4, { y: 2.6 }), 0.3, 2.6);
    const herSolo = k.card('s06b_01', -3.6, -0.2, 3.9);
    const himSolo = k.card('s06b_02', 3.6, -0.2, 4.3);
    const duo = k.manual(k.card('s06_duo', 0, -0.2, 4.0));
    const banner = k.manual(k.card(o('o06', 5), 0, -2.6, 1.6, { y: 4.5, glow: 0.5, label: { text: '2026.01.01 · 在一起', y: 0.46, size: 0.3, color: '#8a2a22' } }));
    k.loop(2.2, () => k.fx.notes([(Math.random() - 0.5) * 14, 7.2, -11]));
    k.on('arrive', () => {
      for (let s = 1; s <= 9; s++) {
        k.at(s, () => {
          const xPrev = 3.6 * (1 - (s - 1) / 11), xNext = 3.6 * (1 - s / 11);
          k.slide(herSolo, [-xPrev, 0, -0.2], [-xNext, 0, -0.2], 0.75);
          k.slide(himSolo, [xPrev, 0, -0.2], [xNext, 0, -0.2], 0.75);
          if (s % 2 === 0) k.fx.breath([0, 4.4, -0.4]);
        });
      }
      k.ui.countdown(10, () => {
        k.lower(herSolo); k.lower(himSolo);
        k.raise(duo, 0.72); // wait for solo cards to fold completely so never 4 people!
        for (let j=0; j<28; j++) k.at(0.5+j*0.045, () => {
          const a = Math.PI*2*j/27;
          k.fx.gold([4*Math.sin(a)**3, 6.2+(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*0.22,-3], 4);
        });
        k.at(2.2, () => { k.fx.hearts(duo, 5); k.fx.fireworks(7); });
        k.raise(banner, 0.8);
        k.at(1.0, () => { k.hop(duo, 0.55); k.fx.hearts(duo, 3); k.fx.streamers(4); });
        fans.forEach((f, idx) => k.at(0.2 + idx * 0.05, () => k.hop(f, 0.5)));
      });
    });
    k.click(duo, () => { k.hop(duo, 0.5); k.fx.hearts(duo, 2); k.fx.firework(); });
    k.area(-22, -30, 22, 0, () => k.fx.firework());
  },

  // 7 · 2026.01 boxing classes begin [INTERACTIVE: click punching bag]
  (k) => {
    k.card('room_gym', -1, -13, 6.6);
    k.card(o('o07', 1), -4.5, -7.8, 5.4, { label: { text: '华发奥特美 · 拳击', x: 0.55, y: 0.16, size: 0.09, color: '#f6efe0', spacing: 4 } });
    k.card(o('o07', 7), 12, -13, 10.8, { glow: 0.5 });
    k.card(o('o07', 3), -8, -3.6, 3.5);
    k.card(o('o07', 5), -5.6, -6.7, 1.65, { y: 2.4 });
    k.card('water_bottle', -5.2, 0.3, 0.9);
    const bag = k.card(o('o07', 4), 1.5, -3.6, 4.6);
    const him = k.card('s07_him_gloves', -0.4, -2.5, 4.6), her = k.card('s07_her_gloves', 3.4, -2.2, 4.1);
    k.card(o('o07', 6), 14, -3, 2.4);
    const hitBag = () => { k.hop(him, 0.35); k.swing(bag); k.fx.sparkle([1.5, 2.4, -3.6]); k.ui.ruler('+'); k.ui.toast('圆润度 +0.5kg'); };
    k.on('arrive', () => { k.ui.ruler(1); k.every(2.5, () => { k.hop(him, 0.35); k.at(0.18, () => { k.swing(bag); k.fx.sparkle([1.5, 2.4, -3.6]); }); }, 8); });
    k.click(bag, hitBag); k.click(him, hitBag);
    k.area(-5, -6, 5, 2, hitBag);
  },

  // 8 · 2026.02.16 New Year apart [INTERACTIVE: click either house/person to fly paper plane]
  (k) => {
    k.card('lighthouse', 0.6, -13, 5.2);
    const h1 = k.card(o('o08', 1), -8.5, -8, 6.2, { glow: 1.05 }); k.card(o('o08', 5), -11, -14, 4.6, { glow: 0.65 });
    k.card(o('o08', 7), -15, -4, 3.2);
    const h2 = k.card(o('o08', 3), 8.5, -8, 6.2, { glow: 1.05 }); k.card(o('o08', 6), 11, -14, 2.6);
    k.tree('g3_piece_05', -17, -6, 6); k.tree('g2_piece_01', 17, -5, 6.5);
    const him = k.card(o('s08v3', 2), -5.5, -1, 4.4, { flipX: true }), her = k.card(o('s08v3', 1), 5.5, -1, 4.0, { flipX: true });
    k.card(o('o08', 9), -2.6, 1.6, 0.9);
    const pl = k.manual(k.p(PC.plane(), -6, -3, { yaw: 0 }));
    let inFlight = false;
    k.on('leave', () => { inFlight = false; });
    const fly = () => {
      if (inFlight) return;
      inFlight = true;
      const leg = (dir, recipient) => {
        pl.group.scale.x = dir;
        pl.group.position.set(k.cx - dir*5, 3, k.cz - 1);
        k.raise(pl);
        k.fly(pl, [-dir*5,3,-1], [dir*5,3,-1], 2.1);
        k.at(2.15, () => { k.lower(pl); k.fx.hearts(recipient, 2); });
      };
      leg(1, her);
      k.at(3.1, () => leg(-1, him));
      k.at(6.0, () => { inFlight = false; });
    };
    k.on('arrive', () => { k.at(0.8, fly); k.every(9, fly, 6); });
    k.weather('snow');
    k.click(him, fly); k.click(her, fly); k.click(h1, fly); k.click(h2, fly);
    k.area(-14, -12, 14, 3, fly);
  },

  // 9 · 2026.02.23 orange sea birthday [INTERACTIVE: click cake to blow candles]
  (k) => {
    k.ground('sea', { z0: -6, z1: -24, color: '#d8905a' });
    k.card(o('o09', 1), 0, -17, 6.6, { glow: 1.25 });
    k.beam(0, -16, { color: '#ffb870', h: 12, w: 12, sweep: 0.03, period: 9, opacity: 0.14 });
    const b1 = k.card(o('o09', 2), -9, -3.6, 4.3), b2 = k.card(o('o09', 3), 9.5, -3.2, 4.1);
    k.rock(b1, 0.05, 2.4); k.rock(b2, 0.05, 2.9);
    k.card(o('o09', 4), -4.6, 1.6, 1.3); k.card(o('o09', 5), 6.2, 1.8, 1.1); k.card(o('o09', 9), 14, -6, 3.8);
    k.tree('g1_piece_01', -14, -6, 7); k.tree('g1_piece_02', 16, -9, 7.2);
    const blindfold = k.card('s09b_01', -0.5, -0.5, 4.3);
    const duo = k.manual(k.card('s09_duo', -0.5, -0.48, 4.1));
    const cake = k.card(o('o09', 7), 3.4, 1.4, 1.45), cakeOut = k.manual(k.card(o('o09', 8), 3.4, 1.42, 1.45));
    k.weather('bubbles');
    k.loop(1.4, () => { k.fx.bigBubbles([-7.2, 4.2, -3.8], 3); k.fx.bigBubbles([7.5, 4.2, -3.5], 3); k.fx.bigBubbles([-4.6, 2.4, 1.4], 2); });
    k.loop(2.4, () => k.fx.notes([6.2, 2.4, 1.8]));
    let revealed = false;
    const reveal = () => {
      if (revealed) return; revealed = true;
      k.swap(blindfold, duo);
      k.at(0.85, () => { k.hop(duo, 0.55); k.fx.hearts(duo, 3); k.fx.bigBubbles([0, 3.8, -1], 10); k.fx.sparkle(cake); });
    };
    k.on('arrive', () => k.at(2.8, reveal));
    k.click(blindfold, reveal);
    let out = false;
    k.on('leave', () => { out = false; revealed = false; });
    const blow = () => {
      if (out) { k.fx.bigBubbles([0, 3.2, 0], 12); return; }
      out = true;
      reveal();
      k.swap(cake, cakeOut);
      k.fx.sparkle(cakeOut);
      k.fx.bigBubbles([0, 3.2, 0], 16);
      k.fx.hearts(duo, 3);
      k.ui.toast('生日快乐！许个愿吧 ✦');
    };
    k.click(cake, blow);
    k.area(1.5, -0.5, 6.5, 3.8, blow);
  },

  // 10 · 2026.03.22 薛之谦 concert
  (k) => {
    k.card(o('o10', 1), -8.5, -12, 4.2, { glow: 1.35 }); k.card(o('o10', 2), 8.5, -12, 4.2, { glow: 1.35 });
    k.card(o('o10', 3), 0, -16, 4.6, { glow: 1.45 });
    k.card(o('o10', 4), -14, -7.5, 6.4, { glow: 1 }); k.card(o('o10', 4), 14, -7.5, 6.4, { glow: 1 });
    ['#ffffff', '#ffe066', '#9ad4ff', '#ffffff'].forEach((c, i) => k.beam(-9 + i * 6, -14, { color: c, h: 16, sweep: 0.5, period: 3.0 + i * 0.55, opacity: 0.24 }));
    k.beam(0, -1, { color: '#fff4d8', h: 12, w: 4.8, sweep: 0.02, period: 9, opacity: 0.18 });
    const c1 = k.blink(k.card(o('o10', 8), 0, -6.4, 2.1, { glow: 1.1 }), 0.8, 0.6, 1.6);
    const c2 = k.blink(k.card(o('o10', 8), 0, -4.4, 1.9, { glow: 1.1, flipX: true }), 1.0, 0.6, 1.6);
    k.bob(c1, 0.08, 1.2); k.bob(c2, 0.08, 1.2, 0.6);
    k.bob(k.card(o('o10', 6), -8.5, -2.5, 3.2, { y: 4.5 }), 0.35, 2.8, 0);
    k.bob(k.card(o('o10', 7), 8.5, -2.5, 3.2, { y: 4.8 }), 0.35, 3.2, 1.4);
    [-10,-5,5,10].forEach((x,j) => {
      k.beam(x,-9,{color:j%2?'#e8b7d2':'#a6d9ed',h:12,w:2.1,sweep:0.58,phase:j*1.4,period:4.8,opacity:0.27});
      k.bob(k.card(o('o10',6+j%2),x,-6.5,1.7,{y:4.4+j%2}),0.52,3+j*0.3,j);
    });
    const sparks = [-6, 6].map((x) => k.manual(k.card(o('o10', 5), x, -9, 2.5, { glow: 1.65 })));
    const duo = k.card('s10_duo', 0, 0.2, 4.3);
    k.loop(1.8, () => k.fx.notes([(Math.random() - 0.5) * 14, 7.5, -13]));
    k.on('arrive', () => {
      k.fx.streamers(4);
      k.at(1.8, () => sparks.forEach((s) => k.raise(s)));
      k.at(7.5, () => sparks.forEach((s) => k.lower(s)));
      k.every(4.8, () => k.fx.streamers(2), 12);
    });
    k.weather('confetti');
    k.click(duo, () => { k.hop(duo); k.fx.hearts(duo, 2); k.fx.streamers(2); });
  },

  // 11 · 2026.04.30 西西's new home 「废柴喵」 [INTERACTIVE: pet Xixi]
  (k) => {
    k.card(o('o11', 1), -1, -8.4, 6.4, { glow: 0.7, label: { text: '废柴喵', x: 0.5, y: 0.145, size: 0.085, color: '#fff3dc', spacing: 6 } });
    k.card(o('o11', 2), 8, -10, 6.6);
    k.card(o('o11', 3), -10.5, -6, 4.6); k.card(o('o11', 4), 12, -6.5, 4.2);
    const cats = [
      k.card(o('o11', 5), -6.5, -2.2, 1.9),
      k.card(o('o11', 6), 7, -2.6, 2.4),
      k.card(o('o11', 7), 10, 0.4, 1.8),
      k.card(o('o11', 8), -9.5, 0.6, 2.1),
    ];
    cats.forEach((c, i) => k.bob(c, 0.04, 2.4 + i * 0.5, i));
    k.card('paw_mat', 1.8, -5.6, 0.42);
    k.card('stone', -7.4, -2.4, 0.8);
    k.card(o('o11', 10), 4.4, 1.6, 1.2); k.card(o('o11', 9), 0.2, 2.6, 0.5);
    k.card(o('s11v3', 1), -2.8, 0.6, 3.5);
    const xixi = k.card('xixi_piece_04', 1.6, 1.8, 1.1), proud = k.manual(k.card('xixi_piece_05', 1.6, 1.82, 1.3));
    k.rock(xixi, 0.06, 1.1);
    let brave = false;
    k.on('leave', () => { brave = false; });
    const petXixi = () => {
      if (brave) { k.hop(proud, 0.5); k.fx.hearts(proud, 2); return; }
      brave = true;
      k.swap(xixi, proud);
      k.at(0.85, () => { k.hop(proud, 0.7); k.fx.hearts(proud, 3); k.fx.sparkle(proud); k.ui.toast('喵～ 西西在新家勇敢起来啦！'); });
    };
    k.click(xixi, petXixi); k.click(proud, petXixi);
    k.area(-0.5, -0.5, 4.5, 4.0, petXixi);
    cats.forEach((c) => k.click(c, () => { k.hop(c, 0.5); k.fx.hearts(c); }));
  },

  // 12 · 2026.04 studying at 时代保利 3219 — FIXED: HER alone (s12v3_01) + HIM bringing tea (s12v3_02), ZERO duplicate boy!
  (k) => {
    k.noFill();
    const lamp = apartment3219(k);
    k.card(o('o07', 6), 6.4, -5, 2.4);
    const herDesk = k.card(o('s12v3', 1), -1.0, -1.2, 3.8);
    const himMug = k.manual(k.card(o('s12v3', 2), 3.2, -0.8, 3.8));
    k.loop(1.8, () => k.fx.breath([2.4, 2.6, -0.8]));
    k.on('arrive', () => k.at(2.0, () => { k.raise(himMug); k.at(0.6, () => k.fx.hearts(herDesk, 2)); }));
    k.click(lamp, () => { k.fx.sparkle(lamp); k.mood(0.25); });
  },

  // 13 · 2026.05.12 Beijing Houhai — starts at basketball game high-five -> auto-transitions smoothly to lakeside couple! [INTERACTIVE]
  (k) => {
    k.ground('lake', { x: 3, z: -8, rx: 15, rz: 4.4 });
    k.card(o('o13', 1), -8, -15, 8, { glow: 1.05 });
    k.card(o('o13', 3), 9, -13, 4.6, { glow: 1.15 }); k.card(o('o13', 4), 16, -11, 4.6, { glow: 1.15 });
    lights(k, o('o13', 7), 2, -12, 3.4, 1.0, 1.5);
    const boat = k.card(o('o13', 5), -6, -8.5, 1.6), boat2 = k.card(o('o13', 5), 8, -7, 1.5, { flipX: true });
    k.walk(boat, -10, 15, 0.5, true); k.walk(boat2, -10, 15, -0.4, true); k.bob(boat, 0.05, 2.2); k.bob(boat2, 0.05, 2.6, 1);
    const busker = k.card(o('o13', 8), 14, -3, 3.8); k.rock(busker, 0.03, 1.2);
    k.card(o('o13', 6), 11.4, -2.5, 1.7);
    k.tree('g2_piece_01', -15, -5, 7); k.tree('g2_piece_02', 13, -16, 6);

    const stands = k.card('arena_stands', -12, -5.8, 3.4);
    const score = k.card('arena_score', -12, -6.2, 2.0, { y: 2.9 });
    const ball = k.card('basketball', -8.6, -3.7, 0.95);
    // Start at the basketball court high-five, then automatically transition to the Houhai lakeside couple!
    const cheer = k.card('s13_highfive', -7.3, -1.8, 4.5);
    const her = k.manual(k.card(o('s13v3', 1), -2.4, 0.2, 4.0));
    const him = k.manual(k.card(o('s13v3', 2), 2.4, 0.4, 4.4));
    k.rock(him, 0.025, 0.85);
    const row = k.manual(k.card(o('s13v3', 3), 2, -7.6, 2.6));
    k.loop(1.5, () => k.fx.notes(him));
    k.loop(2.6, () => k.fx.notes(busker));
    k.loop(2.2, () => k.fx.ripple([3 + (Math.random() - 0.5) * 16, 0.1, -8 + (Math.random() - 0.5) * 3]));

    let mode = 'court'; // 'court' | 'lake' | 'row'
    k.on('leave', () => { mode = 'court'; });
    const toLake = () => {
      if (mode === 'lake') return;
      mode = 'lake';
      k.lower(cheer); k.lower(row);
      k.raise(her, 0.72); k.raise(him, 0.78);
      k.at(1.05, () => { k.fx.notes(him); k.fx.hearts(her, 2); });
    };
    const cheerTeam = () => {
      mode = 'court';
      k.lower(her); k.lower(him); k.lower(row);
      k.raise(cheer, 0.72);
      k.hop(ball, 1.15);
      k.at(0.75, () => { k.hop(cheer, 0.45); k.fx.confetti(cheer, 24); k.fx.gold(cheer, 16); });
    };
    const goRow = () => {
      if (mode === 'row') return;
      mode = 'row';
      k.lower(cheer); k.lower(her); k.lower(him);
      k.raise(row, 0.72);
      k.at(0.9, () => { k.walk(row, -10, 15, 0.65, true); k.fx.hearts(row, 2); });
    };
    k.on('arrive', () => {
      mode = 'court';
      k.at(0.55, () => { k.hop(ball, 1.1); k.hop(cheer, 0.4); k.fx.confetti(cheer, 22); k.fx.gold(cheer, 14); });
      // Smooth automatic transition from watching basketball -> strolling by Houhai Lake!
      k.at(3.1, () => { if (mode === 'court') toLake(); });
    });
    k.click(stands, cheerTeam); k.click(score, cheerTeam); k.click(ball, cheerTeam);
    k.area(-16.5, -9.5, -5.0, 1.5, cheerTeam); // generous basketball-court tap zone!
    k.click(cheer, toLake);
    k.click(her, goRow);
    k.click(him, () => { k.hop(him); k.fx.notes(him); k.fx.hearts(her, 2); });
    k.area(-4.5, -10.5, 9.0, -4.5, goRow); // tap the lake to row out!
  },

  // 14 · 2026.05.18 Zhejiang University — clean, heartfelt midnight-to-dawn encouragement (NO weird question marks, NO stick piercing the gate!) [INTERACTIVE]
  (k) => {
    k.card(o('o14', 1), -9, -10, 7.2, { glow: 1.05 });
    const zjuGate = k.card(o('o14', 3), 8, -13, 5.2, { glow: 0.75 });
    k.card(o('o14', 4), 15, -16, 3.6, { glow: 0.5 });
    k.blink(k.card(o('o01', 1), -14, -6.5, 5.6, { glow: 1.15 }), 3.1, 0.9, 1.5);
    k.beam(-14, -6.5, { color: '#ffdfa0', h: 8, w: 3.8, y: 0.3, sweep: 0.02, period: 8, opacity: 0.14 });
    k.blink(k.card(o('o01', 2), 14, -7.2, 5.6, { glow: 1.15 }), 3.5, 0.9, 1.5);
    k.beam(8, -13, { color: '#ffe8a8', h: 11, w: 5.2, sweep: 0.03, period: 9, opacity: 0.14 });
    k.tree('g2_piece_01', -15.5, -11, 6.4); k.tree('g2_piece_02', 16, -11, 6.2);
    const desk = k.card('s14_desk', 0, 0, 3.2);
    const bed = k.manual(k.card('s14_bed_worried', 0, 0.02, 3.15));
    const up = k.manual(k.card('s14_bed_lookup', 0, 0.04, 3.15));
    k.card(o('o14', 5), 4.6, -0.4, 1.0, { y: 2.2 });

    let litFuture = false;
    k.on('leave', () => { litFuture = false; });
    const lightFuture = () => {
      if (litFuture) {
        k.fx.gold([8, 6.2, -13], 22);
        k.fx.hearts(up, 2);
        return;
      }
      litFuture = true;
      k.glow(zjuGate, 1.75);
      k.mood(0.45);
      // Warm golden starlight & blossoms rise freely in the sky ABOVE Zhejiang University gate (no stick piercing the archway!)
      k.fx.gold([8, 6.2, -13], 36);
      k.fx.flowers([8, 6.6, -13], 18);
      k.fx.sparkle([8, 5.8, -13]);
      k.at(0.35, () => { k.lower(desk); k.lower(bed); k.raise(up, 0.72); });
      k.at(1.25, () => { k.hop(up, 0.35); k.fx.hearts(up, 3); k.fx.gold(up, 20); k.ui.after(); });
    };
    k.on('arrive', () => {
      k.at(1.8, () => { if (!litFuture) k.swap(desk, bed); });
      // Gently blooms automatically if not tapped earlier, or tap gate / her anytime!
      k.at(6.2, () => { if (!litFuture) lightFuture(); });
    });
    k.click(zjuGate, lightFuture);
    k.click(bed, lightFuture); k.click(desk, lightFuture); k.click(up, lightFuture);
    k.area(2, -16, 14, -8, lightFuture);
    k.area(-5, -3, 5, 3, lightFuture);
  },

  // 15 · 2026.05.19 乌镇 — FIXED: removed duplicate qipao girl! Single couple under umbrella in misty rain.
  (k) => {
    k.ground('river', { z: -6 });
    k.card(o('o15', 1), 0, -11, 4.6); k.card(o('o15', 2), 3, -14, 4.4);
    k.card(o('o15', 3), -12, -3.4, 5.4); k.card(o('o15', 4), 13, -3.6, 4.8);
    k.card(o('o15', 5), 7, -6.6, 3);
    const boat = k.move(o('o15', 6), -8, -5.8, 1.7); k.walk(boat, -16, 16, 0.48, true); k.bob(boat, 0.04, 2.4);
    k.bob(k.card(o('o15', 8), -6.5, -2.8, 1.3, { y: 3.4, glow: 0.9 }), 0.08, 2.6);
    k.tree('g2_piece_01', 16, -9, 6.4); k.tree('g2_piece_02', -16, -10, 6);
    const duo = k.card(o('s15v3', 1), 0, 0.4, 4.6);
    k.loop(1.8, () => k.fx.ripple([(Math.random() - 0.5) * 24, 0.1, -6 + (Math.random() - 0.5) * 1.4]));
    k.weather('rain');
    k.click(duo, () => { k.hop(duo, 0.45); k.fx.water(duo); k.fx.hearts(duo, 2); });
  },

  // 16 · 2026.05.30 长沙 五一广场 — REDESIGNED: poetic 「慢一点」 slow-motion world, NO real photo popup, unified ink!
  (k) => {
    k.card(o('o16', 1), 0, -12, 8, { glow: 1.25 }); k.card(o('o16', 2), 4, -15, 8.6, { glow: 0.95 }); k.card(o('o16', 3), -3, -18, 9, { glow: 0.65 });
    k.card(o('o16', 4), -11, -6.4, 4.6, { glow: 1.25 }); k.card(o('o16', 5), 11, -6.8, 4.6, { glow: 1.25 });
    const fountain = k.card(o('o16', 7), 0, -7.4, 3.6, { glow: 0.85 });
    k.card(o('o16', 6), 15, -1.6, 3.2, { glow: 0.7 });
    k.card(o('o16', 9), 12.6, -1.2, 1.3);
    k.card(o('o16', 8), -1, -4.8, 2.2); k.card(o('o16', 8), 8, -5.4, 2.1, { flipX: true });
    walkers(k, 10, -2.2, -19, 19, { seed: 4, h: 3.1, speed: 1.15 });
    k.card('floral_arch', -8.4, -3.8, 4.6);
    k.card('rain_cloud', 6.5, -12, 1.4, { y: 6.2 });
    ['#ff6ab0', '#6ad0ff', '#ffe066'].forEach((c, i) => k.beam(-12 + i * 12, -16, { color: c, h: 18, sweep: 0.3, period: 5 + i, opacity: 0.2 }));
    const snacks = k.card('s16_snacks', 0, 0.4, 4.5);
    const her = k.manual(k.card('s16_her_upset', -1.6, 0.4, 4.0));
    const him = k.manual(k.card('s16_him_upset', 1.8, 0.4, 4.4));
    const duo = k.manual(k.card('s16_duo', 0, 0.4, 4.5));
    k.loop(0.9, () => k.fx.water(fountain));
    k.loop(1.8, () => k.fx.breath([15, 3.0, -1.6]));
    let slowed = false;
    const slowDown = () => {
      if (slowed) return; slowed = true;
      k.lower(snacks); k.lower(her); k.lower(him); k.raise(duo);
      k.speed(0.72); // the entire bustling night street gently slows into a dreamy tempo!
      k.mood(0.3);
      k.fx.gold(duo, 24);
      k.fx.hearts(duo, 3);
      k.ui.after();
    };
    k.on('arrive', () => {
      slowed = false;
      k.at(3.6, () => { k.lower(snacks); k.raise(her); k.raise(him); });
      k.at(7.6, slowDown);
    });
  },

  // 17 · 2026.06.20 her birthday [INTERACTIVE: click Mount Fuji painting to freeze cherry petals]
  (k) => {
    k.noFill();
    k.ground('floor');
    k.card('room_dining', 0, -9.2, 7);
    const fuji = k.card(o('o17', 5), 0, -8.8, 2.6, { y: 2.6 });
    k.card('g4_piece_01', -4.2, -8.6, 2.2, { y: 3.4 });
    k.card('g4_piece_02', 4.2, -8.6, 2.2, { y: 3.4 });
    k.card(o('o17', 4), 0, -4.8, 2.0);
    k.card('g4_piece_04', -6.8, -4.6, 2.2);
    const friends = ['g6_piece_07', 'g6_piece_08', 'g6_piece_09', 'g6_piece_10'].map((n, i) => k.card(n, -6 + i * 4, -6.2, 2.8));
    const duo = k.card('s17_duo', -0.6, 0, 4.2);
    const cake = k.card(o('o17', 6), 4.2, 0.9, 1.4, { label: { text: '26', x: 0.475, y: 0.27, size: 0.15, color: '#b8322e' } });
    k.card(o('o17', 8), -4.4, 1.0, 1.3, { label: { text: '26', y: 0.44, size: 0.34, color: '#b8322e' } });
    const wish = k.manual(k.card('cake18', 4.2, 0.9, 1.65));
    const pol = k.manual(k.p(PC.polaroid('18'), 5.8, -2.4, { yaw: -0.2 }));
    k.weather('petals');
    k.loop(1.9, () => k.fx.sparkle([4.2, 2.2, 0.9]));
    let frozen = false;
    k.on('leave', () => { frozen = false; k.freeze('petals', false); });
    const freezeTime = () => {
      frozen = !frozen;
      k.freeze('petals', frozen);
      if (frozen) {
        k.swap(cake, wish); k.raise(pol); k.fx.gold(pol, 24); k.fx.petals(fuji, 20);
        friends.forEach((f, idx) => k.at(idx * 0.08, () => k.hop(f, 0.4)));
        k.ui.toast('时间静止了——留住我宝永远的 18 岁 ✦');
      } else {
        k.swap(wish, cake); k.lower(pol); k.ui.toast('樱花继续飘落');
      }
    };
    k.click(fuji, freezeTime);
    k.area(-5, -11, 5, -6, freezeTime);
    k.click(duo, () => { k.hop(duo); k.fx.hearts(duo, 2); k.fx.petals(duo, 20); });
  },

  // 18 · 2026.07 Fuzhou yacht leap into sunset sea
  (k) => {
    k.ground('sea', { z0: 2, z1: -24, color: '#d8986a' });
    k.card(o('o18b', 2), 0, -17, 6.6, { glow: 1.35 }); k.card(o('o18b', 8), 0, -14, 2.4);
    const yacht = k.card(o('o18b', 1), -3, -3.4, 4.4); k.bob(yacht, 0.12, 3.2);
    [3, 4, 7].forEach((n, i) => {
      const g = k.move(o('o18b', n), -14 + i * 9, -9, 1.1, { y: 6 + i, faces: -1 });
      k.walk(g, -20, 20, -(0.9 + i * 0.2), true); k.bob(g, 0.4, 2 + i * 0.4);
    });
    k.card(o('o18b', 5), 9, 1, 1.4);
    const jump = k.card(o('s18v3', 1), -3.6, -3.0, 3.6, { y: 1.5 });
    const splash = k.manual(k.card(o('o18b', 6), 5, -1.5, 3.2));
    const board = k.bob(k.manual(k.card(o('s18v3', 2), 6, 0.2, 2.6)), 0.1, 2.6);
    k.loop(2.0, () => k.fx.ripple([(Math.random() - 0.5) * 20, 0.1, -6 - Math.random() * 6]));
    let jumping = false;
    k.on('leave', () => { jumping = false; });
    const leap = () => {
      if (jumping) return; jumping = true;
      k.lower(board);
      jump.group.position.set(k.cx - 3.6, 1.5, k.cz - 3.0);
      k.raise(jump);
      k.at(0.25, () => k.fly(jump, [-3.6, 1.5, -3.0], [5, -0.4, -1.5], 1.35));
      k.at(1.5, () => { k.lower(jump); k.raise(splash); k.fx.water([5, 0.5, -1.5]); k.fx.water([4, 0.5, -1]); });
      k.at(2.5, () => { k.lower(splash); k.raise(board); k.fx.hearts(board, 2); k.fx.sparkle(board); jumping = false; });
    };
    k.on('arrive', () => k.at(1.6, leap));
    k.click(yacht, leap);
  },

  // 19 · 2026.07.11 braces
  (k) => {
    k.noFill(); k.ground('tile');
    k.card('room_clinic', 0, -9.3, 7.1);
    k.beam(-2.6, -8, { color: '#fff4d8', h: 7, w: 5, sweep: 0.03, period: 7, tilt: -0.5, opacity: 0.14 });
    k.p(dentalChair(), 5.2, -4.4, { yaw: 0 }); k.p(dentalLamp(), 7.6, -5.2, { yaw: 0 });
    k.card(o('o14', 5), -5.6, -8.4, 1.1, { y: 4.2 }); k.card(o('o07', 6), -7.4, -5.4, 2.4); k.card('g1_piece_06', 7.6, -1.6, 1.4);
    k.card(o('o17', 8), -5.2, -1.6, 2.6, { label: { text: '牙套\n第一天', y: 0.43, size: 0.15, color: '#2f6a5a', weight: 700 } });
    [[-2.6, -5.6, 0], [2.4, -5.8, 1], [3.6, -6.2, 2]].forEach(([x, z, i]) => k.bob(k.p(tooth(), x, z, { yaw: 0, y: 1.8 + i * 0.4, scale: 0.85 }), 0.22, 2.4 + i * 0.5, i));
    const shy = k.card(o('s19v3', 1), -1.2, 0.2, 4.4), grin = k.manual(k.card(o('s19v3', 2), -1.2, 0.22, 4.4));
    const her = k.card('her_base_front', 1.6, 0.5, 4.0);
    const smile = () => { k.swap(shy, grin); k.at(0.9, () => { k.fx.gold([-1.1, 3.7, 0.4], 18); k.hop(grin, 0.4); k.fx.hearts(her, 2); }); };
    k.on('arrive', () => { k.at(2.0, smile); k.every(2.4, () => k.fx.sparkle([-1.1, 3.8, 0.4]), 10); });
    k.click(grin, () => { k.fx.gold([-1.1, 3.7, 0.4], 18); k.hop(grin, 0.4); });
  },

  // 20 · 2026.07 巴音布鲁克: SUV with spinning wheels drives in, couple steps out, birds & creek
  (k) => {
    k.ground('meadow'); k.ground('creek', { z: -4.2, a: 1.2, f: 0.22 });
    k.card(o('o20a', 1), 0, -13, 5); k.card(o('o20a', 2), 3, -16, 5.4); k.card(o('o20a', 3), -2, -19, 6); k.card(o('o20a', 4), 2, -21, 6.4);
    k.card(o('o20a', 5), -11, -8, 2.8); k.card(o('o20a', 6), -6.5, -9, 2.6);
    k.bob(k.card(o('o20a', 7), 4, -11.2, 1.0), 0.04, 2.6); k.bob(k.card(o('o20a', 8), 7, -11.6, 1.2), 0.04, 3, 1);
    const h1 = k.card(o('o20b', 3), 10, -7, 2.4), h2 = k.card(o('o20b', 4), 14, -6.4, 2.3, { flipX: true }); k.rock(h1, 0.03, 3); k.rock(h2, 0.03, 3.6);
    k.walk(k.card(o('o20b', 5), -14, -2.4, 2.4), -20, 20, 2.2, true);
    k.card(o('o20b', 6), 9, 1.8, 1.6);
    k.card('open_booklet', 6.2, 1.4, 1.1); k.card('water_bottle', 7.5, 1.3, 1.0);
    const eagle = k.bob(k.card(o('o20b', 7), 0, -8, 1.4, { y: 7 }), 0.6, 4); k.walk(eagle, -20, 20, 1.6, true);
    for (let i = 0; i < 7; i++) {
      const b = k.bob(k.p(bird(), -16 + i * 4.6, -9 - (i % 3) * 2, { yaw: 0, y: 5.5 + (i % 4) * 0.8, scale: 0.6 + (i % 3) * 0.15 }), 0.35, 1.6 + (i % 3) * 0.3, i);
      k.rock(b, 0.14, 0.45 + (i % 3) * 0.08); k.walk(b, -20, 20, 1.2 + (i % 4) * 0.25, true);
    }
    const creekZ = (x) => -4.2 + 1.2 * Math.sin(x * 0.22) + 0.5 * Math.sin(x * 0.6);
    k.loop(0.5, () => { const x = (Math.random() - 0.5) * 30; k.fx.ripple([x, 0.1, creekZ(x)]); });
    const suv = k.manual(k.wheels(k.move(o('o20b', 1), -22, 0.4, 2.9), { w: 2.9 * 1.754, h: 2.9, xs: [-0.30, 0.28], y: 0.24, r: 0.20, flip: false }));
    const duo = k.manual(k.card(o('s20v3', 1), 2.4, 1.4, 3.9)), shade = k.manual(k.card(o('s20v3', 3), 2.4, 1.42, 3.9));
    k.on('arrive', () => {
      k.raise(suv);
      k.at(0.3, () => k.slide(suv, [-22, 0, 0.4], [-3.5, 0, 0.4], 3.1));
      k.at(3.5, () => { k.raise(duo); k.fx.hearts(duo, 2); });
      k.at(10.5, () => k.swap(duo, shade));
    });
    k.area(-20, -24, 20, -10, () => { k.fx.meteor(); k.at(0.4, () => k.fx.meteor()); });
  },

  // 21 · 2026.08 Universal Studios
  (k) => {
    k.card(o('o21', 1), -6, -15, 9.6, { glow: 1.15 });
    const LH = 5.4, LW = LH * 420 / 335, LX = 8.5;
    k.card(o('o21b', 1), LX, -7.6, LH, { yaw: 0 });
    const lp = (t) => [0.503 + 0.226 * Math.sin(t), 0.345 - 0.282 * Math.cos(t)];
    const pts = [[0.02, 0.872], [0.18, 0.815], [0.36, 0.75], [0.52, 0.69], [0.58, 0.655], [0.615, 0.61]];
    for (let j = 0; j <= 40; j++) pts.push(lp(0.72 * Math.PI - j * 1.44 * Math.PI / 40));
    pts.push([0.39, 0.61], [0.45, 0.655], [0.52, 0.69], [0.68, 0.75], [0.84, 0.815], [0.98, 0.872]);
    const W = pts.map(([u, v]) => [LX + (u - 0.5) * LW, (1 - v) * LH]), L = [0];
    for (let j = 1; j < W.length; j++) L.push(L[j - 1] + Math.hypot(W[j][0] - W[j - 1][0], W[j][1] - W[j - 1][1]));
    const at = (s) => { let j = 1; while (j < L.length - 1 && L[j] < s) j++; const u = (s - L[j - 1]) / (L[j] - L[j - 1]), a = W[j - 1], b = W[j]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, Math.atan2(b[1] - a[1], b[0] - a[0])]; };
    const cars = [0, 1].map(() => k.p(coasterCar(), LX, -7.4, { yaw: 0, scale: 0.85 }));
    k.tick((tl) => {
      const T = L[L.length - 1], ph = (tl % 6.2) / 5.4;
      cars.forEach((c, i) => {
        const s = (ph * T) - i * 1.2; const on = ph <= 1 && s >= 0 && s <= T; c.group.visible = on; if (!on) return;
        const [x, y, ang] = at(s); c.group.position.set(k.cx + x, y, k.cz - 7.4); c.pivot.rotation.z = ang;
      });
    });
    // Only wizard-on-broomstick (o21b_03) & Hogwarts owls fly in the sky — removed empty riderless broom (o21b_04)!
    const broom = k.bob(k.card(o('o21b', 3), -10, -6, 1.8, { y: 6 }), 0.8, 3); k.walk(broom, -20, 20, 2.4, true);
    [5, 6, 7].forEach((n, i) => { const ow = k.bob(k.card(o('o21', n), -16 + i * 10, -8, 0.9, { y: 6.5 + i * 0.8 }), 0.4, 1.4 + i * 0.3); k.walk(ow, -20, 20, -1 - i * 0.3, true); });
    k.card(o('o21', 3), -8.5, -2.6, 4.6, { glow: 1.1 }); k.card(o('o21', 4), 5, -2.4, 4.4, { glow: 1.1 });
    k.card(o('o21b', 6), -13, -4, 3.4, { glow: 0.85 });
    k.card(o('o21b', 5), 0, -5.6, 2.3); k.card(o('o21b', 5), -9, -6.4, 2.2, { flipX: true });
    [-15, 15].forEach((x, i) => { k.card(o('o21b', 7), x, -1, 2.2, { glow: 1 }); k.beam(x, -1.4, { color: i ? '#9ad4ff' : '#ffe8a0', h: 18, sweep: 0.6, period: 4 + i, opacity: 0.25 }); });
    const duo = k.card(o('s21v3', 1), 0, 0.4, 4.3), sleep = k.manual(k.card(o('s21v3', 3), 0, 0.42, 3.2));
    k.on('arrive', () => { k.at(2.8, () => k.fx.fireworks(8)); k.at(14, () => k.swap(duo, sleep)); });
    k.click(duo, () => { k.fx.gold([-1.2, 4.6, 0.4], 24); k.glowAll(1.8); k.fx.fireworks(3); });
  },

  // Packing up the same apartment, with the desk lamp still lit.
  (k) => {
    k.noFill();
    apartment3219(k);
    k.card(o('o12', 8), -7.2, -4.1, 2.5);
    k.card(o('o12', 6), -3.9, -2.0, 0.65, { y: 1.6 });
    k.card(o('o22', 10), 5.3, -7.4, 1.0, { y: 3.0 });
    k.card(o('o22', 5), 7.4, -3.6, 1.9);
    k.card(o('o22', 6), 7.3, -3.6, 1.4, { y: 1.8 });
    k.card(o('o22', 7), 4.5, -1.7, 1.55);
    const books = k.card(o('o12', 5), 3.1, -2.4, 1.15);
    const duo = k.card('s22v3_02', 0, 0.4, 4.4);
    const him = k.manual(k.card('s22v3_01', 0.4, 0.42, 4.4));
    k.on('arrive', () => {
      k.at(4, () => k.fly(books, [3.1,0,-2.4], [4.5,0.35,-1.85], 1.4));
      k.at(5.45, () => k.lower(books));
      k.at(8, () => k.swap(duo, him));
      k.at(9.2, () => k.fx.tear([0.9,3.7,0.5]));
    });
  },

  // 23 · 2026.09.13 opening ceremony at Zhejiang University
  (k) => {
    k.card('auditorium', -3, -16, 7.3); k.card('campus_flags', 9.8, -12, 6.4);
    k.card(o('o23', 1), 0, -10, 1.4);
    k.card(o('o23', 2), 0, -14, 4.2, { label: { text: '开学典礼', y: 0.19, size: 0.13, color: '#fbefd6', spacing: 10 } });
    const flag = k.card(o('o23', 3), -12, -8.5, 8); k.rock(flag, 0.025, 2.4);
    k.card(o('o23', 4), 12.5, -9, 2.6); k.card(o('o23', 5), 13, -14, 3.2);
    k.card(o('o23', 6), -6.5, -4.4, 2.8); k.card(o('o23', 6), 6.5, -4.6, 2.8, { flipX: true });
    k.bob(k.card(o('o23', 7), 0, -6.6, 4.6), 0.07, 3);
    const her = k.card(o('s23v3', 1), -1.6, 0.3, 4.1), him = k.card(o('s23v3', 2), 3, 0.6, 4.4);
    const balloons = [0, 1, 2, 3].map((i) => k.manual(k.card(o('o04', 5 + (i % 3)), -5 + i * 3.4, -5, 3)));
    k.on('arrive', () => {
      k.at(1.0, () => {
        k.fx.streamers(3); k.fx.sparkle(her);
        balloons.forEach((b, i) => {
          b.group.position.set(k.cx - 5 + i * 3.4, 0, k.cz - 5);
          k.raise(b);
          k.at(0.5 + i * 0.25, () => k.fly(b, [-5 + i * 3.4, 0, -5], [-8 + i * 5.5, 14, -9], 4.8));
        });
      });
    });
  },

  // 24 · 2026.09.25 Hangzhou ⇄ Guangzhou 24h — EARLY MORNING departure from Hangzhou (left) -> Guangzhou (right) -> night return to Hangzhou to reunite!
  (k) => {
    k.ground('flight', { x0: -11, x1: 11, z: -2.4, bend: -3.5 });
    // Panoramic airport terminal backdrop + Hangzhou West Lake (LEFT, home/departure) & Guangzhou Canton Tower (RIGHT, destination)!
    k.card('o24b_01', 0, -14.2, 6.8, { yaw: 0, glow: 0.32 });
    k.card('o24c_06', -9.8, -8.8, 4.6, { yaw: 0.1, glow: 0.75 });
    k.card(o('o26', 7), -14.2, -11.6, 3.9, { glow: 0.9 });
    k.tree('g2_piece_01', -16.4, -4.4, 6.2);
    k.card(o('o24', 2), 11.4, -10.5, 9.4, { glow: 0.72 });
    k.tree('g1_piece_01', 16.4, -4.4, 6.2);
    // Midground China paper map + airport waiting bench + vintage departure board + him with suitcase
    k.card(o('o24', 1), -1.0, -7.2, 4.5);
    k.card('o29_03', -0.4, -1.8, 1.85, { yaw: 0 });
    const depBoard = k.card('o24c_03', 6.4, -1.2, 4.2, {
      yaw: -0.14, glow: 0.55,
      label: { text: '杭州 ⇄ 广州\n24 小时往返', x: 0.5, y: 0.468, size: 0.082, color: '#ffe69a', weight: 700 },
    });
    const him = k.card(o('s24v3', 1), -5.0, 0.2, 4.4);
    k.rock(him, 0.015, 3.8);
    // Warm guiding airport beams (Hangzhou left, Guangzhou right)
    k.beam(-11.4, -9.2, { color: '#9cd2ff', h: 12, w: 3.6, sweep: 0.14, period: 7, opacity: 0.14 });
    k.beam(11.4, -10.0, { color: '#ffd898', h: 12, w: 3.6, sweep: 0.14, period: 6, opacity: 0.14 });

    // 6 hand-painted gouache layered cloud-sea banks drifting serenely across 3 depth layers!
    const cloudDefs = [
      ['o24c_04', -8.0, -5.0, 2.5, 2.3, 0.52],
      ['o24c_05', -1.8, -6.4, 3.2, 2.5, 0.42],
      ['o24c_04', 4.8, -5.4, 2.7, 2.4, 0.58],
      ['o24c_05', 10.2, -6.8, 3.5, 2.3, 0.38],
      ['o24c_04', -5.6, -8.6, 4.3, 2.6, 0.34],
      ['o24c_05', 5.4, -8.8, 4.5, 2.5, 0.45],
    ];
    cloudDefs.forEach(([name, x, z, y, h, sp], idx) => {
      const cl = k.bob(k.card(name, x, z, h, { y, yaw: 0 }), 0.2, 3.6 + idx * 0.35, idx);
      k.walk(cl, -16, 16, (idx % 2 ? 1 : -1) * sp, true);
    });

    // Unmistakable hand-painted RADIANT GOLDEN SUN & LUMINOUS CRESCENT MOON with stars arcing cleanly across visible sky!
    const sun = k.card('o24c_01', -10, -10.4, 3.6, { y: 3.5, glow: 1.75 });
    const moon = k.card('o24c_02', -10, -10.4, 3.4, { y: 3.5, glow: 1.85 });
    // Soaring 3D commercial airliner weaving dynamically through the cloud sea!
    const plane = k.move(o('o24', 3), -11.5, -4.6, 2.35, { y: 4.0, faces: -1 });

    // Continuous 16-second 24-hour cycle (05:30 pre-dawn Hangzhou takeoff -> daytime Guangzhou -> moonlit return to Hangzhou to reunite!)
    let lastTrailT = -1, lastStarT = -1, lastMin = -1;
    k.on('arrive', () => { lastTrailT = -1; lastStarT = -1; lastMin = -1; });
    k.on('leave', () => { k.ui.flightStatus(false); k.setMoodPos(0); });
    k.tick((tl) => {
      const p = (tl % 16) / 16;
      const sunOn = p < 0.52;
      sun.group.visible = sunOn;
      if (sunOn) {
        const th = (p / 0.52) * Math.PI;
        sun.group.position.set(k.cx + 0.8 - 11.2 * Math.cos(th), 2.8 + 4.4 * Math.sin(th), k.cz - 10.2);
      }
      const moonOn = p >= 0.48;
      moon.group.visible = moonOn;
      if (moonOn) {
        const th = ((p - 0.48) / 0.52) * Math.PI;
        moon.group.position.set(k.cx + 0.8 - 11.2 * Math.cos(th), 2.8 + 4.3 * Math.sin(th), k.cz - 10.2);
      }
      let mp = 0;
      if (p < 0.09) mp = 1.4 * (1 - p / 0.09);          // early pre-dawn -> crisp morning
      else if (p < 0.35) mp = 0;                         // bright daylight
      else if (p < 0.52) mp = ((p - 0.35) / 0.17) * 3.0; // golden sunset -> dusk -> night
      else if (p < 0.88) mp = 3.0;                       // deep luminous starry night
      else mp = 3.0 - ((p - 0.88) / 0.12) * 1.6;         // late-night warm glow back in Hangzhou
      k.setMoodPos(mp);

      // Live 24-hour boarding-pass clock & flight direction (Hangzhou -> Guangzhou -> back to Hangzhou!)
      const totalMins = Math.floor((5 * 60 + 30 + p * 24 * 60)) % 1440;
      const qMin = Math.floor(totalMins / 10) * 10;
      if (qMin !== lastMin) {
        lastMin = qMin;
        const hh = String(Math.floor(qMin / 60)).padStart(2, '0');
        const mm = String(qMin % 60).padStart(2, '0');
        const isNight = mp > 1.7;
        const phase = p < 0.06 ? '🌅 清晨出发 · 杭州机场准备起飞'
          : p < 0.34 ? '☀ 杭州起飞 · 迎着晨光 → 广州'
          : p < 0.52 ? '☀ 抵达广州 · 匆忙奔波，心里念着你'
          : p < 0.62 ? '🌇 落日余晖 · 广州登机准备返航'
          : p < 0.92 ? '🌙 星夜返航 · 飞回杭州与你相见'
          : '✨ 回到杭州 · 24 小时跨越山海见你';
        k.ui.flightStatus(true, `${hh}:${mm}`, phase, isNight);
      }

      // Continuous zero-teleport flight path: Hangzhou(-11.5) -> Guangzhou(+11.5) -> rest at +11.5 -> return to Hangzhou(-11.5) -> rest at -11.5!
      let px = -11.5, py = 4.0, pz = -4.6, bank = 0, flying = false;
      if (p < 0.04) {
        px = -11.5; py = 4.0 + Math.sin(tl * 2.2) * 0.12;
      } else if (p <= 0.44) {
        const u = (p - 0.04) / 0.40, e = u * u * (3 - 2 * u);
        px = -11.5 + 23 * e; py = 4.0 + Math.sin(Math.PI * e) * 3.4; pz = -4.6 - Math.sin(Math.PI * e) * 2.4;
        bank = Math.cos(Math.PI * e) * 0.24; flying = true;
      } else if (p < 0.54) {
        px = 11.5; py = 4.0 + Math.sin(tl * 2.2) * 0.12;
      } else if (p <= 0.94) {
        const u = (p - 0.54) / 0.40, e = u * u * (3 - 2 * u);
        px = 11.5 - 23 * e; py = 4.2 + Math.sin(Math.PI * e) * 3.3; pz = -4.6 - Math.sin(Math.PI * e) * 2.4;
        bank = -Math.cos(Math.PI * e) * 0.24; flying = true;
      } else {
        px = -11.5; py = 4.0 + Math.sin(tl * 2.2) * 0.12;
      }
      plane.group.position.set(k.cx + px, py, k.cz + pz);
      plane.group.rotation.z = bank;
      if (flying && (lastTrailT < 0 || tl - lastTrailT > 0.16)) {
        lastTrailT = tl;
        k.fx.breath([px, py + 0.3, pz]);
        if (mp > 1.6) k.fx.sparkle([px, py + 0.3, pz]);
      }
      if (mp > 2.1 && (lastStarT < 0 || tl - lastStarT > 0.32)) {
        lastStarT = tl;
        k.fx.sparkle([(Math.random() - 0.5) * 24, 5.8 + Math.random() * 3.2, -10.8]);
      }
    });
    k.click(depBoard, () => { k.hop(depBoard, 0.3); k.fx.gold(depBoard, 18); k.fx.hearts(him, 2); });
    k.click(him, () => { k.hop(him, 0.45); k.fx.hearts(him, 2); });
  },

  // 25 · 2026.10.03 the last boxing class
  (k) => {
    k.card('room_gym', 0, -11, 7);
    k.card(o('o07', 3), -3.6, -5.2, 4.4);
    k.card(o('o22', 7), 8, -2.3, 1.6);
    k.card(o('o07', 5), 8, -2.2, 1.5, { y: 1.2 });
    k.card(o('o17', 8), 5.6, -4.6, 2.6, { label: { text: '最后一课', x: 0.5, y: 0.43, size: 0.155, color: '#7a221c', weight: 700, spacing: 1 } });
    const bag = k.card(o('o07', 4), 1.5, -3.6, 4.6);
    const him = k.card('s07_him_gloves', -3.8, 0.3, 4.6), her = k.card('s07_her_gloves', 4.4, 0.4, 4.1);
    const memory = k.manual(k.card(o('o06', 5), 0, -6, 1.65, { y: 4.5, glow: 0.45, label: { text: '结课啦', y: 0.46, size: 0.32, color: '#8a2a22', weight: 700 } }));
    k.on('arrive', () => k.at(3.5, () => { k.raise(memory); k.fx.gold(memory, 16); }));
    k.tree('g3_piece_01', 13, -5, 6);
    k.on('arrive', () => {
      k.at(1.1, () => { k.hop(him, 0.45); k.swing(bag); k.fx.sparkle([1.5, 2.5, -3.6]); });
      k.at(1.6, () => k.ui.ruler(5, true));
      k.at(2.2, () => { k.fx.streamers(3); k.fx.gold(him, 20); });
    });
    k.click(bag, () => { k.swing(bag); k.fx.sparkle([1.5, 2.5, -3.6]); k.ui.ruler(5, true); });
  },

  // 26 · 2026.10.04 driving north — hides persistent road ET5 so ONLY 1 cruising ET5 + 1 couple on screen!
  (k) => {
    k.hideRoadCar();
    k.card(o('o26', 1), -8, -13, 7.4, { glow: 0.45 });
    k.card(o('o26', 4), 0, -10, 2.6); k.card(o('o26', 5), 3, -13, 2.8); k.card(o('o26', 6), -2, -16, 3);
    k.card(o('o26', 7), 11, -15, 3.6, { glow: 0.85 });
    k.card(o('o26', 2), -7, -4.6, 1.5); k.card(o('o26', 3), 8, -5, 1.5);
    k.card(o('o26', 8), 9, -1.4, 3.4, { label: { text: '杭州 →', y: 0.34, size: 0.15, color: '#fbefd6', spacing: 6 } });
    const cruise = k.wheels(k.move('o04_01', -4, -2.4, 2.35, { faces: -1 }), { w: 2.35 * 689 / 238, h: 2.35, xs: [-0.332, 0.293], y: 0.275, r: 0.24, flip: false });
    cruise.dir = 1;
    k.on('arrive', () => k.slide(cruise, [-4, 0, -2.4], [6.8, 0, -2.4], 3.4));
    const boxes = k.card('s26_duo_boxes', 0, 1.0, 4.3);
    const key = k.manual(k.card('s26_duo_key', 0, 1.02, 4.3));
    k.weather('leaves');
    k.on('arrive', () => k.at(3.6, () => { k.swap(boxes, key); k.at(0.9, () => k.fx.gold([0.8, 3.4, 1], 24)); }));
    k.click(key, () => { k.hop(key); k.fx.hearts(key, 2); k.fx.gold(key, 20); });
  },

  // 27 · 2026.10.11 swimming race + CHAMPION PODIUM — HAND-PAINTED full-house cheering bleachers (35 front-facing fans!),
  // overhead bunting & spotlight truss, 3 distinct rival swimmers, 26.7s record, fierce splash sprint & clean podium reveal!
  (k) => {
    k.ground('pool');
    // TWO seamless hand-painted gouache 3-tier front-facing cheering bleachers side-by-side (35 joyful spectators!)
    const bleachersL = k.card('o27c_01', -4.2, -14.8, 4.9, { yaw: 0 });
    const bleachersR = k.card('o27c_02', 6.8, -14.8, 4.9, { yaw: 0 });
    // Hand-painted natatorium overhead pennant bunting & glowing arena spotlight truss!
    k.card('o27c_03', 1.2, -11.6, 2.15, { y: 6.4, yaw: 0, glow: 0.95 });
    const blankBoard = k.card(o('o27', 4), 11.4, -12.8, 4.1);
    const board = k.manual(k.card(o('o27', 4), 11.4, -12.8, 4.1, { glow: 0.85, label: { text: '第一名  26.7s', y: 0.33, size: 0.14, color: '#ffd45a' } }));
    // Sweeping arena spotlights over the swimming lanes
    k.beam(-8, -12.5, { color: '#cceeff', h: 14, w: 4.2, sweep: 0.25, period: 3.2, opacity: 0.16 });
    k.beam(8, -12.5, { color: '#fff2cc', h: 14, w: 4.2, sweep: 0.25, period: 3.6, opacity: 0.16 });

    const lanes = [-3, -5, -7, -9];
    lanes.forEach((z) => k.card(o('o27', 1), -11, z + 0.3, 1.2, { flipX: true }));
    k.card(o('o27', 5), -14, -1.2, 3.6); k.card(o('o27', 7), 17, -5, 3.8);
    const stand = k.card(o('s27v3', 1), -11.6, -2.4, 3.6, { y: 0.9 });
    // Cleanly segmented hand-painted rival swimmers (blue cap, red cap, green cap) in dive, swim, and podium stand poses!
    const dives = lanes.map((z, i) => k.manual(k.card(i ? `s27c_0${i}` : o('s27v3', 3), -11, z, 1.55, { y: 1.2 })));
    const swims = lanes.map((z, i) => k.manual(k.card(i ? `s27c_0${i + 3}` : o('s27v3', 2), -7, z, 1.35, { flipX: !i })));
    const her = k.card(o('s27v3', 4), 5.6, 1.1, 4.0);
    const herCheer = k.manual(k.card('s27b_02', 5.4, 1.12, 4.0));

    const PX = 0.2, PZ = 0.7, PH = 2.45;
    const podium = k.manual(k.card('o27b_01', PX, PZ, PH, { yaw: 0 }));
    const champHim = k.manual(k.card('s27b_01', PX + 0.04, PZ - 0.08, 4.1, { y: PH * 0.89, yaw: 0 }));
    const runner2 = k.manual(k.card('s27c_07', PX - 1.52, PZ - 0.08, 2.95, { y: PH * 0.62, yaw: 0 }));
    const runner3 = k.manual(k.card('s27c_08', PX + 1.54, PZ - 0.08, 2.85, { y: PH * 0.51, yaw: 0 }));
    const champBanner = k.manual(k.card('o27b_04', PX, PZ - 0.16, 2.15, {
      y: PH + 4.15, yaw: 0, glow: 0.22,
      label: { text: '第一名 · 26.7s', x: 0.5, y: 0.39, size: 0.145, color: '#fff8de', spacing: 3 },
    }));
    const medalIcon = k.bob(k.manual(k.card('o27b_03', PX - 3.3, PZ + 0.1, 1.35, { y: 1.6, glow: 0.45 })), 0.12, 2.0);
    const trophyIcon = k.bob(k.manual(k.card('o27b_02', PX + 3.2, PZ + 0.1, 1.35, { y: 1.5, glow: 0.45 })), 0.12, 2.2, 1);

    let raced = false, awarded = false;
    k.on('leave', () => { raced = false; awarded = false; });
    const celebratePodium = () => {
      k.hop(champHim, 0.55);
      k.hop(herCheer, 0.55);
      k.hop(bleachersL, 0.22);
      k.at(0.1, () => k.hop(bleachersR, 0.22));
      k.fx.gold([PX - 3.2, PH + 4.2, PZ], 16);
      k.fx.gold([PX + 3.2, PH + 4.2, PZ], 16);
      k.fx.streamers(3);
      k.fx.fireworks(4);
      k.fx.hearts(herCheer, 2);
    };
    const race = () => {
      if (raced) return; raced = true;
      k.lower(stand);
      k.fx.sparkle([-11, 2.8, -3]);
      dives.forEach((d, i) => { k.raise(d); k.fly(d, [-11, 1.2, lanes[i]], [-6.2 - i * 0.25, 0.1, lanes[i]], 0.65); });
      k.at(0.65, () => lanes.forEach((z, i) => {
        k.lower(dives[i]);
        k.fx.water([-6.2, 0.5, z]); k.fx.water([-5.8, 0.8, z]);
        k.raise(swims[i]);
      }));
      k.at(0.75, () => swims.forEach((w, i) => {
        k.slide(w, [-6.2, 0, lanes[i]], [i === 0 ? 15.7 : 13.4 - i * 1.1, 0, lanes[i]], i === 0 ? 3.05 : 3.45 + i * 0.15);
        k.bob(w, 0.11, 0.28, i * 0.7);
      }));
      for (let j = 0; j < 13; j++) {
        const dtS = 0.82 + j * 0.23;
        k.at(dtS, () => {
          const u = j / 12;
          const xHero = -6.0 + u * 20.6;
          k.fx.water([xHero - 0.8, 0.45, lanes[0]]);
          k.fx.water([xHero + 0.3, 0.65, lanes[0]]);
          for (let r = 1; r < 4; r++) {
            if ((j + r) % 2 === 0) k.fx.water([-6.2 + u * (18.4 - r * 1.0), 0.4, lanes[r]]);
          }
          // Cheering stadium bleachers bounce with excitement during the sprint!
          if (j % 3 === 0) { k.hop(bleachersL, 0.14); k.at(0.08, () => k.hop(bleachersR, 0.14)); }
        });
      }
      k.at(3.9, () => {
        k.fx.water([15.0, 0.8, lanes[0]]); k.fx.gold([15.0, 2.2, lanes[0]], 20);
        swims.forEach((w) => k.lower(w));
        k.swap(blankBoard, board); k.glow(board, 1.9);
        k.fx.sparkle(board);
      });
      k.at(4.65, () => {
        if (awarded) return; awarded = true;
        k.swap(her, herCheer);
        k.raise(podium, 0.04);
        k.raise(runner2, 0.32);
        k.raise(runner3, 0.42);
        k.raise(champHim, 0.56);
        k.raise(champBanner, 0.82);
        k.raise(medalIcon, 0.94);
        k.raise(trophyIcon, 1.02);
        k.at(0.85, () => {
          k.ui.champion('🏆 游泳比赛 · 冠军！', '1ST PLACE  ·  26.7s');
          k.ui.after();
          celebratePodium();
        });
      });
    };
    k.on('arrive', () => k.at(0.45, () => k.ui.countdown(3, race, 0.65)));
    k.click(champHim, celebratePodium);
    k.click(podium, celebratePodium);
  },

  // 28 · 2026.11.01 小黑 comes home — URBAN TWILIGHT DUSK RESCUE (100% distinct from S30 sunlit garden picnic!)
  (k) => {
    k.card(o('o00b', 3), 0, -8.6, 5.6, { glow: 0.85, label: { text: '中杭府', y: 0.27, size: 0.06, color: '#5a3a22', spacing: 8 } });
    k.card(o('o00b', 4), 8.5, -8.5, 2.8, { glow: 1.1 }); k.card(o('o00b', 1), -9, -15, 13, { glow: 0.95 });
    // Glowing twilight neighborhood streetlamps + warm beam at gate
    k.blink(k.card(o('o01', 1), -12.5, -5.8, 5.6, { glow: 1.25 }), 3.0, 0.95, 1.5);
    k.beam(-12.5, -5.8, { color: '#ffdfa0', h: 8, w: 4, y: 0.3, sweep: 0.02, period: 8, opacity: 0.16 });
    k.blink(k.card(o('o01', 2), 13.5, -6.2, 5.6, { glow: 1.25 }), 3.4, 0.95, 1.5);
    k.card(o('o28', 2), -9, -4, 1.5); k.card(o('o28', 3), 10, -4, 1.5);
    const pot = k.card(o('o28', 4), -5.5, -3.2, 1.3), potFall = k.manual(k.card(o('o28', 5), -5.5, -3.18, 1.1));
    k.card(o('o28', 7), 6.2, 1.2, 1.3);
    const dogAtGate = k.card('xiaohei_piece_01', 1, -6.5, 1.7);
    const van = k.manual(k.wheels(k.move(o('o00b', 5), -24, -5, 2.4), { w: 2.4 * 2.031, h: 2.4, xs: [-0.28, 0.27], y: 0.24, r: 0.20, flip: false }));
    const lic = k.manual(k.p(PC.dogCard(), 6.2, -1.2, { yaw: -0.15 }));
    const dog = k.manual(k.card('xiaohei_piece_02', 3.4, 1.5, 1.75)), spin = k.manual(k.card('xiaohei_piece_05', 3.4, 1.52, 1.75));
    // Standing couple welcoming strictly 1 Xiaohei home (no baked-in dog!)
    k.card('s28_welcome', -1.5, 0.6, 4.2);
    k.on('arrive', () => {
      k.raise(van);
      k.at(0.4, () => k.slide(van, [-24, 0, -5], [1, 0, -5], 2.2));
      k.at(2.8, () => k.lower(dogAtGate));
      k.at(3.4, () => k.slide(van, [1, 0, -5], [26, 0, -5], 2.2));
      k.at(4.6, () => { k.raise(lic); k.fx.gold(lic, 18); });
      k.at(5.9, () => k.slide(van, [-24, 0, -5], [6, 0, -5], 1.9));
      k.at(8.0, () => { k.ui.nextNote(); k.raise(dog); k.fly(dog, [6, 0.6, -4], [3.4, 0, 1.5], 1.05); k.fx.hearts(dog, 2); k.swap(pot, potFall); });
      k.at(9.0, () => k.slide(van, [6, 0, -5], [26, 0, -5], 2.2));
      k.at(11.6, () => { k.ui.nextNote(); k.fx.wind(); });
    });
    let sp = false;
    k.on('leave', () => { sp = false; });
    const chaseTail = () => {
      if (sp || !k.isUp(dog)) return; sp = true;
      k.swap(dog, spin);
      k.at(0.75, () => { k.spin(spin, 3, 1.8); k.fx.hearts(spin, 2); });
      k.at(2.8, () => { k.swap(spin, dog); sp = false; });
    };
    k.click(dog, chaseTail);
    k.area(1.0, -0.5, 6.2, 3.8, chaseTail);
  },

  // 29 · 2026.11.05 her first presentation (clean single presenter, single clapping boyfriend, crisp focus)
  (k) => {
    k.noFill();
    k.focusZ(-2.5);
    k.ground('floor');
    k.card('room_lecture', 0, -10, 7.2);
    const slide = k.card(o('o29', 4), 0.2, -9.8, 2.6, { y: 2.2, glow: 0.7 });
    k.card(o('o29', 3), -4.2, -1.8, 1.75); k.card(o('o29', 5), 2.8, -1.8, 1.75);
    k.card(o('o29', 2), -3.8, -5.4, 2.8);
    k.beam(-0.8, -5.0, { color: '#fff3d4', h: 11, w: 4.8, sweep: 0.02, period: 9, opacity: 0.18 });
    const talk = k.card(o('s29v3', 1), -0.8, -5.2, 4.1);
    const shy = k.manual(k.card(o('s29v3', 2), -0.8, -5.18, 4.1));
    const sw1 = k.bob(k.p(sweatDrop(), -2.1, -5.0, { y: 3.3, yaw: 0 }), 0.12, 1.1);
    const sw2 = k.bob(k.p(sweatDrop(), 0.4, -5.0, { y: 3.5, yaw: 0 }), 0.12, 1.3, 0.5);

    const G = (n) => `g6_piece_0${n}`, aud = [];
    [
      [-6.8, -1.6, 1], [-4.0, -1.6, 2], [-1.2, -1.6, 3], [1.4, -1.6, 4],
      [-6.2, 0.7, 6], [-3.6, 0.7, 3], [-1.0, 0.7, 5], [1.4, 0.7, 1],
    ].forEach(([x, z, n]) => aud.push(k.card(G(n), x, z, 2.2)));

    const himWatch = k.card('him_base_back', 4.0, 0.8, 3.9);
    const himClap = k.manual(k.card(o('s29v3', 3), 4.0, 0.82, 4.1, { flipX: true }));

    let clapped = false;
    k.on('leave', () => { clapped = false; });
    const applause = () => {
      if (!clapped) {
        clapped = true;
        k.lower(sw1); k.lower(sw2);
        k.swap(talk, shy);
        k.swap(himWatch, himClap);
        k.ui.after();
      }
      k.at(0.8, () => {
        k.hop(himClap, 0.45);
        for (let j = 0; j < 6; j++) k.at(j * 0.45, () => k.hop(himClap, 0.22));
        aud.forEach((h, i) => k.at(i * 0.06, () => k.every(0.45, () => k.hop(h, 0.16), 5)));
        k.fx.hearts([-2.2, 4.6, -5.2], 1);
        k.fx.hearts([0.8, 4.6, -5.2], 1);
        k.fx.gold([-0.8, 4.8, -5.2], 24);
        k.fx.streamers(2);
      });
    };
    k.on('arrive', () => {
      k.every(1.2, () => k.fx.sparkle(slide), 4);
      k.at(4.5, applause);
    });
    k.click(himClap, () => { k.hop(himClap, 0.45); k.fx.hearts([-0.8, 4.6, -5.2], 2); k.fx.gold([-0.8, 4.8, -5.2], 18); });
  },

  // 30 · 2026.12.06 end of autumn — SUNLIT RED-WALL BOTANICAL GARDEN PICNIC (100% distinct from S28 urban dusk rescue!)
  (k) => {
    k.ground('lawn');
    k.card(o('o30', 1), -10, -10.5, 4.8); k.card(o('o30', 2), 10, -10.5, 4.8); k.card(o('o30', 3), 0, -11.2, 5.8);
    k.p(PC.flowerArch(6.8, 5.0), -11.5, -5.2, { yaw: 0.22 });
    k.p(PC.bench(3.4, '#b87442'), 10.2, -5.6, { yaw: -0.22 });
    k.beam(-4, -10, { color: '#ffd88a', h: 13, w: 7, sweep: 0.03, period: 9, opacity: 0.18 });
    k.beam(5, -10, { color: '#ffcf78', h: 13, w: 6, sweep: 0.03, period: 10, opacity: 0.16 });
    k.tree('g3_piece_01', -15, -6, 7.2); k.tree('g3_piece_03', 15, -5, 6.8); k.tree('g3_piece_01', 6, -14, 6.4);
    k.card(o('o30', 6), -6.2, -3.2, 2.0); k.card(o('o30', 4), 5.2, 1.4, 1.3); k.card(o('o30', 5), 6.8, 1.8, 1.15);
    // Gentle autumn songbirds gliding across the golden sunlit garden sky
    for (let i = 0; i < 4; i++) {
      const b = k.bob(k.p(bird('#7a583a'), -14 + i * 8, -8 - (i % 2) * 2.5, { yaw: 0, y: 5.5 + i * 0.6, scale: 0.65 }), 0.3, 1.9 + i * 0.3, i);
      k.walk(b, -18, 18, 1.1 + i * 0.2, true);
    }
    // Single intimate white-shirt couple & Xiaohei: strolling -> cozy sunlit picnic on the lawn (ZERO extra clone dogs!)
    const walk = k.card('s30_duo_walk_dog', -2.6, 0.5, 4.3), pic = k.manual(k.card('s30_duo_picnic', 1.4, 0.7, 3.7));
    k.weather('leaves');
    k.loop(2.6, () => k.fx.petals([0, 4.5, -2], 8));
    k.on('arrive', () => k.at(3.4, () => { k.swap(walk, pic); k.at(0.9, () => { k.fx.hearts(pic, 2); k.fx.sparkle(pic); }); }));
    k.click(pic, () => { k.hop(pic, 0.45); k.fx.hearts(pic, 2); k.fx.flowers(pic, 14); });
  },

  // 31 · epilogue: back at 中杭府 directly after time-warp [INTERACTIVE: click glowing gift box]
  (k) => {
    christmasBase(k, 'epilogue');
    const himGive = k.card('s00b_02', -0.4, 0.45, 4.2);
    const herJoy = k.card('s00b_03', 2.4, 0.45, 3.85);
    const gift = k.bob(k.card(o('o00b', 6), -3.2, 1.6, 1.55, { glow: 1.3 }), 0.08, 1.5);
    k.beam(-3.2, 1.6, { color: '#ffd978', h: 6.5, w: 3.4, y: 0.1, sweep: 0.03, period: 5, opacity: 0.28 });
    const lid = k.manual(k.card(o('o00b', 7), -3.2, 1.62, 0.9, { y: 1.5 }));
    const envClosed = k.manual(k.card(o('o00b', 8), -3.2, 1.65, 1.2, { y: 2.0, glow: 0.6 }));
    const envOpen = k.manual(k.card(o('o00b', 9), -3.2, 1.68, 1.5, { y: 2.3, glow: 0.8 }));
    const bloom = [[-10, -14, 9], [-4, -18, 11], [3, -20, 12.5], [9, -17, 10], [14, -14, 8.5]]
      .map(([x, z, s]) => k.bob(k.manual(k.p(PC.star(0.65, '#ffe7a0', s), x, z, { yaw: 0 })), 0.14, 2.2));
    k.on('arrive', () => {
      k.ui.hint('点一下发光的圣诞礼物盒');
      k.every(1.8, () => k.fx.sparkle([-3.2, 2.0, 1.6]), 20);
    });
    let opened = false;
    k.on('leave', () => { opened = false; });
    const openGift = () => {
      if (opened) return; opened = true;
      k.hop(gift, 0.6);
      k.raise(lid);
      k.fly(lid, [-3.2, 1.5, 1.62], [-5.2, 0.1, 2.1], 0.85);
      k.raise(envClosed, 0.2);
      k.fx.gold(gift, 36);
      k.at(0.65, () => { k.swap(envClosed, envOpen); k.fx.sparkle(envOpen); });
      k.at(1.25, () => {
        k.ui.letter(() => {
          bloom.forEach((b, i) => k.at(i * 0.3, () => { k.raise(b); k.fx.flowers(b, 14); k.fx.gold(b, 12); }));
          k.fx.fireworks(6);
          k.fx.hearts(herJoy, 3);
        });
      });
    };
    k.click(gift, openGift);
    k.click(himGive, openGift);
    k.area(-6.0, -1.0, 1.5, 4.2, openGift); // generous click zone around gift box & him handing it over!
  },
];
