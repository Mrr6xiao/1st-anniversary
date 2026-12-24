// 《1st Anniversary》 the paper UI over the world: the cover, the note card, the ticket clip, the ruler, the letter,
// the countdown and the end card. Every element is paper: cream stock, a thin ink edge, a short warm shadow.
import { TITLE, CHAPTERS, TICKET_NAMES, STATIONS, LETTER, LETTER_SIGN, END_CARD, ANNIVERSARY } from './data.js';

let api, $ = (s) => document.querySelector(s), music, step = {}, tickets = new Set(), lastCh = -1, curI = 0;
const el = (tag, cls, html = '') => { const e = document.createElement(tag); if (cls) e.className = cls; e.innerHTML = html; return e; };
const pad = (n) => String(n).padStart(2, '0');

export function init(a) {
  api = a;
  const snowDots = Array.from({ length: 24 }, (_, j) =>
    `<i style="left:${(j * 4.3 + (j % 3) * 1.7) % 100}%;animation-delay:${-(j * 0.48).toFixed(2)}s"></i>`).join('');
  document.body.insertAdjacentHTML('beforeend', `
  <div id="cover">
    <div class="cover-snow">${snowDots}</div>
    <div class="book">
      <div class="lid">
        <div class="lid-front">
          <div class="frame">
            <img class="cover-art" src="img/paper/cover-garden.webp" alt="">
            <h1>${TITLE.main}</h1>
            <div class="rule"></div>
            <p class="sub">${TITLE.sub.split('，').map(t => `<span>${t}</span>`).join('，<br>')}</p>
            <p class="coord"><span class="nowrap">N 22°16′  E 113°35′</span><span class="coord-dot"> · </span><span class="nowrap">珠海 · 2025.11.01</span></p>
          </div>
          <div class="ribbon"></div>
          <div class="tag"><span>${TITLE.tag}</span></div>
          <div class="load"><i></i></div>
          <p class="tap">正在折纸……</p>
        </div>
        <div class="lid-back"></div>
      </div>
    </div>
  </div>
  <div id="globe">
    <div class="hole"></div>
    <div class="glass"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
    <img class="base" src="img/cut/o00a_base.webp" alt="">
    <p class="gtip">轻触水晶球</p>
  </div>
  <div id="hud" class="off">
    <div id="note" class="paper">
      <div class="nhead"><span class="no"></span><span class="date"></span><button class="note-toggle" type="button" aria-label="展开或收起便签">收起 ▾</button></div>
      <div class="place-row">
        <div class="place"></div>
        <button class="photo-btn" type="button">✦ 看回忆照片</button>
      </div>
      <div class="notes"></div>
      <div class="after"></div>
    </div>
    <div id="chapter"></div>
    <div id="champion"><div class="ctitle"></div><div class="csub"></div></div>
    <div id="flight24"><span class="f-time">05:30</span><span class="f-sep"></span><span class="f-phase">☀ 杭州起飞 → 飞往广州</span></div>
    <div id="nav">
      <button class="prev" aria-label="上一站">‹</button>
      <div class="dots"></div><button class="page-index" title="从地图选择一站" aria-label="从地图选择一站"></button>
      <button class="next" aria-label="下一站">›</button>
    </div>
    <div id="tools">
      <button id="clip" class="paper" title="票根夹"><b>0</b><small>票根</small></button>
      <button id="mapbtn" class="paper" title="我们的地图">地图</button>
      <button id="mute" class="paper" title="音乐">♪</button>
    </div>
    <div id="ruler" class="paper"><img alt=""><div class="lv"></div></div>
    <div id="hint"></div>
    <div id="toast"></div>
    <button id="slow" class="paper">慢一点</button>
    <div id="count"></div>
    <div id="stamp"><div class="d"></div><div class="t"></div></div>
    <div id="calendar"><div class="y"></div><div class="m"></div></div>
  </div>
  <div id="photo" class="modal"><figure class="polaroid"><img alt=""><figcaption></figcaption></figure></div>
  <div id="map" class="modal"><div class="sheet"><h2>我们的地图</h2><p class="mapsub">2025.11.01 → 2026.12.25 · 从珠海到杭州</p><div class="svgwrap"></div><p class="maptip">点一个地方，回到那一天</p></div></div>
  <div id="tix" class="modal"><div class="fan"></div><p>收集到的票根 · 我们一起看过的</p></div>
  <div id="letter" class="modal"><div class="sheet"><div class="wax-seal">亲启</div><div class="body"></div><div class="sign"></div><button class="close">把信折好</button></div></div>
  <div id="end" class="modal"><div class="card paper"><div class="lines"></div><div class="cd"></div>
    <div class="btns"><button class="pano">欣赏全景</button><button class="again">再走一遍</button><button class="map">我们的地图</button></div></div></div>
  <button id="pano-back" class="paper">✦ 回到一周年倒计时</button>
  <div id="aerial-bar" class="paper">
    <div class="ab-info"><span class="ab-title">全览地图</span><span class="ab-sub">点击任意一站直达</span></div>
    <button class="ab-close" type="button">返回当前站</button>
  </div>
  <div id="flash"></div>
  <div id="snap"><figure class="polaroid"><img alt=""><figcaption></figcaption></figure></div>
  <div id="warp"><div class="rays"></div><div class="glow"></div><div class="dt"></div><p>时光正在折回现在</p></div>
  <div id="climax-title"><div class="ct-main">三十二站回忆，点亮属于我们的星光</div><div class="ct-sub">2025.11.01  ✦  2026.12.25</div></div>
  <div id="tiltshift" aria-hidden="true"></div>
  <audio id="bgm" src="audio/bgm.mp3" preload="none"></audio>`);

  music = $('#bgm'); music.volume = 0.75;
  const LIST = ['audio/bgm.mp3', 'audio/bgm2.mp3']; let track = 0;
  music.addEventListener('ended', () => { track = (track + 1) % LIST.length; music.src = LIST[track]; music.play().catch(() => {}); });

  $('#nav .next').onclick = () => api.next();
  $('#nav .prev').onclick = () => api.prev();
  addEventListener('resize', () => { if ($('#map').classList.contains('on')) openMap(); });
  const dots = $('#nav .dots');
  for (let i = 0; i < api.N; i++) {
    const d = el('i');
    d.title = `${STATIONS[i].date} · ${STATIONS[i].place}`;
    d.onclick = () => api.go(i);
    dots.appendChild(d);
  }
  $('#note .photo-btn').onclick = (e) => { e.stopPropagation(); openPhoto(curI); };
  const toggleNote = () => {
    if (innerWidth > innerHeight) return;
    const n = $('#note'), min = n.classList.toggle('min');
    n.querySelector('.note-toggle').textContent = min ? '展开 ▴' : '收起 ▾';
  };
  $('#note .note-toggle').onclick = (e) => { e.stopPropagation(); toggleNote(); };
  $('#note .nhead').onclick = toggleNote;
  $('#note .place').onclick = toggleNote;
  // touch swipe left/right on note or nav bar to turn pages cleanly on iPhone
  for (const area of [$('#note'), $('#nav')]) {
    let sx = 0, sy = 0;
    area.addEventListener('touchstart', (e) => { if (e.touches.length === 1) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; } }, { passive: true });
    area.addEventListener('touchend', (e) => {
      if (!e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.6) { if (dx < 0) api.next(); else api.prev(); }
    }, { passive: true });
  }

  for (const m of document.querySelectorAll('.modal')) {
    m.addEventListener('click', (e) => { if (e.target === m && m.id !== 'letter' && m.id !== 'end') m.classList.remove('on'); });
  }
  $('#clip').onclick = openTickets;
  $('#mapbtn').onclick = () => api.openAerialMap ? api.openAerialMap() : openMap();
  $('.page-index').onclick = () => api.openAerialMap ? api.openAerialMap() : openMap();
  $('#aerial-bar .ab-close').onclick = () => api.closeAerialMap?.();
  $('#mute').onclick = () => { music.muted = !music.muted; $('#mute').classList.toggle('off', music.muted); };
  $('#end .again').onclick = () => { clearInterval(endTimer); $('#end').classList.remove('on'); $('#pano-back').classList.remove('on'); $('#hud').classList.remove('off'); tickets.clear(); $('#clip b').textContent = '0'; api.replay(); };
  $('#end .map').onclick = () => { clearInterval(endTimer); $('#end').classList.remove('on'); $('#pano-back').classList.remove('on'); if (api.openAerialMap) api.openAerialMap(); else { $('#hud').classList.remove('off'); openMap(); } };
  $('#end .pano').onclick = () => { $('#end').classList.remove('on'); $('#pano-back').classList.add('on'); };
  $('#pano-back').onclick = () => { $('#pano-back').classList.remove('on'); $('#end').classList.add('on'); };
  $('#letter .close').onclick = closeLetter;
  $('#globe').onclick = () => globeTap?.();
}

export function progress(f) { $('#cover .load i').style.width = `${Math.round(f * 100)}%`; }
export function setHud(on) { $('#hud')?.classList.toggle('off', !on); }

export function ready() {
  const c = $('#cover');
  const book = c.querySelector('.book');
  book.tabIndex = 0; book.setAttribute('role', 'button'); book.setAttribute('aria-label', '翻开一周年立体书');
  book.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); c.click(); } };
  c.classList.add('ready'); $('#cover .tap').textContent = '轻触封面，翻开礼物';
  c.onclick = () => {
    if (c.classList.contains('open')) return;
    book.tabIndex = -1;
    c.classList.add('open');
    music.play().catch(() => {});
    $('#globe').classList.add('on');
    setTimeout(() => { c.classList.add('gone'); }, 1450);
    setTimeout(() => api.begin(0), 680);
  };
}

// ---- stations -----------------------------------------------------------------------------------------------------
export function showStation(i) {
  curI = i;
  setHud(true);
  const d = STATIONS[i], n = $('#note');
  n.classList.remove('in', 'min'); void n.offsetWidth;
  n.querySelector('.note-toggle').textContent = '收起 ▾';
  n.querySelector('.no').textContent = CHAPTERS[d.ch].split(' · ')[0];
  $('.page-index').textContent = `${pad(i + 1)} / ${api.N}`;
  n.querySelector('.date').textContent = d.date;
  n.querySelector('.place').textContent = d.place;
  step[i] = 1;
  n.querySelector('.notes').innerHTML = (d.steps ? d.notes.slice(0, 1) : d.notes).map((t) => `<p>${t}</p>`).join('');
  n.querySelector('.after').textContent = ''; n.querySelector('.after').classList.remove('on');
  n.querySelector('.photo-btn').style.display = d.photo ? '' : 'none';
  n.classList.add('in');
  document.querySelectorAll('#nav .dots i').forEach((e, k) => { e.classList.toggle('on', k === i); e.classList.toggle('ch', k > 0 && STATIONS[k].ch !== STATIONS[k - 1].ch); });
  $('#nav .prev').disabled = i === 0; $('#nav .next').disabled = i === api.N - 1;
  if (d.ch !== lastCh) { lastCh = d.ch; if (i > 0) { const c = $('#chapter'); c.textContent = CHAPTERS[d.ch]; c.classList.remove('on'); void c.offsetWidth; c.classList.add('on'); } }
  if (d.ticket && !tickets.has(d.ticket)) api.at(1.6, () => flyTicket(d.ticket));
  if (d.egg && i !== api.N - 1) api.at(2.4, () => hint(d.egg));
  if (d.duck) fadeMusic(0.35);
}
export function leaveStation(i, dest) {
  for (const s of ['#hint', '#toast', '#slow', '#count', '#ruler', '#stamp', '#champion', '#flight24']) $(s).classList.remove('on');
  $('#chapter').classList.remove('on');
  document.querySelectorAll('.flyticket').forEach(t => t.remove());
  fadeMusic(0.75);
  clearCalendar();
  if (i === 0 && dest === 1) calendar();
}

function fadeMusic(v) {
  const v0 = music.volume, t0 = performance.now();
  const f = () => { const u = Math.min(1, (performance.now() - t0) / 1200); music.volume = v0 + (v - v0) * u; if (u < 1) requestAnimationFrame(f); };
  f();
}
function hint(t) { const h = $('#hint'); h.textContent = `✦ ${t}`; h.classList.add('on'); }
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
function champion(title, sub = '') {
  $('#chapter')?.classList.remove('on');
  const e = $('#champion');
  e.querySelector('.ctitle').textContent = title;
  e.querySelector('.csub').textContent = sub;
  e.classList.remove('on'); void e.offsetWidth; e.classList.add('on');
}

let calendarTimers = [];
function clearCalendar() {
  calendarTimers.forEach(clearTimeout);
  calendarTimers = [];
  $('#calendar').classList.remove('on');
}
function calendar() {
  const c = $('#calendar'), months = [];
  for (let y = 2026, m = 12; y > 2025 || m >= 11; m--) { if (m === 0) { m = 12; y--; } months.push([y, m]); if (y === 2025 && m === 11) break; }
  c.classList.add('on');
  months.forEach(([y, m], k) => calendarTimers.push(setTimeout(() => {
    c.querySelector('.y').textContent = y; c.querySelector('.m').textContent = pad(m);
    c.classList.remove('flip'); void c.offsetWidth; c.classList.add('flip');
  }, k * 145)));
  calendarTimers.push(setTimeout(clearCalendar, months.length * 145 + 880));
}

function openPhoto(i) {
  const d = STATIONS[i]; if (!d.photo) return;
  const m = $('#photo'); m.querySelector('img').src = `img/photo/${d.photo}.jpg`;
  m.querySelector('figcaption').textContent = `${d.date} · ${d.place}`; m.classList.add('on');
}
function flyTicket(n) {
  tickets.add(n);
  const t = el('img', 'flyticket'); t.src = `img/cut/g7_piece_0${n}.webp`; document.body.appendChild(t);
  setTimeout(() => t.classList.add('go'), 30);
  setTimeout(() => { t.remove(); $('#clip b').textContent = tickets.size; $('#clip').classList.remove('bump'); void $('#clip').offsetWidth; $('#clip').classList.add('bump'); }, 1500);
}
function openTickets() {
  const f = $('#tix .fan'); f.innerHTML = '';
  const list = [...tickets].sort();
  if (!list.length) f.innerHTML = '<span class="empty">一路走下去，票根会夹在这里</span>';
  list.forEach((n, k) => {
    const card = el('div', 'tcard');
    card.style.setProperty('--r', `${(k - (list.length - 1) / 2) * 6.5}deg`);
    card.innerHTML = `<img src="img/cut/g7_piece_0${n}.webp" alt=""><span>${TICKET_NAMES[n] || ''}</span>`;
    f.appendChild(card);
  });
  $('#tix').classList.add('on');
}

// ---- the per-station API used by stations.js -----------------------------------------------------------------------
export function stationApi(i) {
  let level = 1;
  return {
    hint, toast, champion,
    countdown(n, cb, beat = 1) {
      const c = $('#count'); c.classList.add('on');
      for (let k = 0; k <= n; k++) api.at(k * beat, () => {
        c.textContent = k === n ? 'GO!' : (n - k);
        c.classList.remove('tick'); void c.offsetWidth; c.classList.add('tick');
        if (k === n) { api.at(0.42 * beat, () => c.classList.remove('on')); cb?.(); }
      });
    },
    stamp(date, text) { const s = $('#stamp'); s.querySelector('.d').textContent = date; s.querySelector('.t').textContent = text; s.classList.remove('on'); void s.offsetWidth; s.classList.add('on'); },
    ruler(v, big = false) {
      level = v === '+' ? Math.min(5, level + 1) : v;
      const r = $('#ruler'), idx = big ? 6 : level;
      r.querySelector('img').src = `img/cut/chubby_piece_0${idx}.webp`;
      r.querySelector('.lv').innerHTML = `圆润度 <b>${'●'.repeat(level)}${'○'.repeat(5 - level)}</b>${big ? '<em>满分。都是你养的。</em>' : ''}`;
      r.classList.add('on'); r.classList.toggle('big', big);
      r.classList.remove('bump'); void r.offsetWidth; r.classList.add('bump');
    },
    after() { const a = $('#note .after'); if (!STATIONS[i].after) return; $('#hint')?.classList.remove('on'); a.textContent = STATIONS[i].after; a.classList.add('on'); },
    slowButton(fn, label = '慢一点') { const b = $('#slow'); if (!fn) { b.classList.remove('on'); return; } b.textContent = label; b.onclick = () => { b.classList.remove('on'); fn(); }; b.classList.add('on'); },
    nextNote() {
      const d = STATIONS[i]; if (step[i] >= d.notes.length) return;
      const p = el('p', 'new', d.notes[step[i]++]); $('#note .notes').appendChild(p);
    },
    letter(cb) { openLetter(cb); },
    flightStatus(on, timeStr = '', phase = '', night = false) {
      const f = $('#flight24'); if (!f) return;
      if (on) $('#chapter')?.classList.remove('on');
      f.classList.toggle('on', !!on);
      if (!on) return;
      f.classList.toggle('night', !!night);
      f.querySelector('.f-time').textContent = timeStr;
      f.querySelector('.f-phase').textContent = phase;
    },
    flash, snap: () => snap(i),
  };
}

// ---- the letter: silky paper unfold + animated fountain-pen nib writing with ink-bloom + strict explicit close ------
let letterCb = null, letterTimers = [], letterRaf = 0, letterReadyToClose = false;
const PEN_SVG = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M20.7 3.3a2.4 2.4 0 0 0-3.4 0L6.8 13.8l-2.5 5.9 5.9-2.5L20.7 6.7a2.4 2.4 0 0 0 0-3.4Z" fill="#6b3e26" stroke="#362216" stroke-width="1.2"/><path d="M6.8 13.8l3.4 3.4-5.9 2.5 2.5-5.9Z" fill="#e6b85c" stroke="#362216" stroke-width="1"/><circle cx="8.2" cy="15.8" r="0.9" fill="#362216"/></svg>`;
function openLetter(cb) {
  letterCb = cb; letterReadyToClose = false; fadeMusic(0.45);
  const m = $('#letter'), sh = m.querySelector('.sheet'), b = m.querySelector('.body'), sign = m.querySelector('.sign'), close = m.querySelector('.close');
  b.innerHTML = LETTER.map(() => '<p></p>').join('');
  sign.innerHTML = LETTER_SIGN.map((t) => `<span>${t}</span>`).join('');
  sign.classList.remove('in'); close.classList.remove('in'); close.disabled = true;
  m.classList.remove('folding'); m.classList.add('on'); sh.scrollTop = 0;
  const ps = [...b.querySelectorAll('p')];
  const pen = el('span', 'pen-nib', PEN_SVG);
  let pi = 0, ci = 0, done = false, want = 0, userScroll = false;
  const stopAuto = () => { userScroll = true; cancelAnimationFrame(letterRaf); letterRaf = 0; };
  sh.onwheel = stopAuto;
  let tapY = 0, moved = false;
  sh.ontouchstart = (e) => { if (e.touches.length) { tapY = e.touches[0].clientY; moved = false; } };
  sh.ontouchmove = (e) => { if (e.touches.length && Math.abs(e.touches[0].clientY - tapY) > 8) { moved = true; stopAuto(); } };
  const revealClose = (delayMs) => {
    letterTimers.push(setTimeout(() => {
      close.disabled = false;
      close.classList.add('in');
      letterReadyToClose = true;
    }, delayMs));
  };
  const end = (fromClickSkip = false) => {
    done = true; pen.remove();
    sign.classList.add('in');
    if (fromClickSkip) {
      // User clicked mid-letter to show the complete letter: STOP auto-scroll so they stay right where they are and read at their own pace!
      stopAuto();
      revealClose(350);
    } else {
      revealClose(750);
      if (!userScroll) {
        want = sh.scrollHeight;
        letterTimers.push(setTimeout(() => { cancelAnimationFrame(letterRaf); letterRaf = 0; }, 1150));
      } else {
        cancelAnimationFrame(letterRaf); letterRaf = 0;
      }
    }
  };
  const type = () => {
    if (done) return;
    if (pi >= ps.length) { end(false); return; }
    const p = ps[pi], t = LETTER[pi]; p.classList.add('in');
    const ch = t[ci++];
    pen.remove();
    const s = document.createElement('span');
    s.className = 'ink-fresh';
    s.textContent = ch;
    p.appendChild(s);
    p.appendChild(pen);
    if (!userScroll) want = Math.max(want, p.offsetTop + p.offsetHeight - sh.clientHeight * 0.62);
    let d = 76;
    if ('，、；：'.includes(ch)) d = 240; else if ('。！？…'.includes(ch)) d = 460;
    if (ci >= t.length) { pi++; ci = 0; d = 760; }
    letterTimers.push(setTimeout(type, d));
  };
  const glide = () => {
    if (userScroll) return;
    sh.scrollTop += (want - sh.scrollTop) * 0.065;
    letterRaf = requestAnimationFrame(glide);
  };
  cancelAnimationFrame(letterRaf); glide();
  letterTimers.push(setTimeout(type, 820));
  sh.onclick = (e) => {
    if (moved || e.target.closest('.close') || done) return;
    letterTimers.forEach(clearTimeout); letterTimers = [];
    ps.forEach((p, k) => { p.textContent = LETTER[k]; p.classList.add('in'); });
    end(true);
  };
}
function closeLetter() {
  // Strictly require the complete letter to be shown AND the visible「把信折好」button to be enabled & explicitly clicked!
  if (!letterReadyToClose) return;
  letterReadyToClose = false;
  letterTimers.forEach(clearTimeout); letterTimers = []; cancelAnimationFrame(letterRaf);
  const letter = $('#letter');
  if (!letter.classList.contains('on') || letter.classList.contains('folding')) return;
  letter.classList.add('folding');
  setTimeout(() => letter.classList.remove('on', 'folding'), 780);
  fadeMusic(0.75);
  letterCb?.(); letterCb = null;
  setTimeout(() => {
    setHud(false);
    if (api.finale) api.finale(showEnd);
    else showEnd();
  }, 2200);
}

// ---- small effects: camera flash, polaroid snap, warp ---------------------------------------------------------------
function flash() { const f = $('#flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
function snap(i) {
  const d = STATIONS[i], m = $('#snap'); if (!d.photo) return;
  m.querySelector('img').src = `img/photo/${d.photo}.jpg`; m.querySelector('figcaption').textContent = `${d.date} · ${d.place.split(' · ').pop()}`;
  m.classList.remove('on'); void m.offsetWidth; m.classList.add('on');
  clearTimeout(snap.t); snap.t = setTimeout(() => m.classList.remove('on'), 5200);
}
let warpTimer = null;
export function warp(on, dur = 4) {
  const w = $('#warp'); clearInterval(warpTimer);
  if (!on) { w.classList.remove('on'); return; }
  const dates = STATIONS.map((d) => d.date).filter((d, k, a) => a.indexOf(d) === k && d >= '2025'); dates.sort();
  let k = 0; const dt = w.querySelector('.dt'); dt.textContent = dates[0];
  w.classList.add('on');
  warpTimer = setInterval(() => {
    k++;
    if (k >= dates.length) { clearInterval(warpTimer); dt.textContent = '2026.12.25'; return; }
    dt.textContent = dates[k];
  }, (dur * 1000 * 0.82) / dates.length);
}
export { flash, showEnd };
export function climaxTitle(on) { $('#climax-title')?.classList.toggle('on', !!on); }
export function tiltShift(on) { $('#tiltshift')?.classList.toggle('on', !!on); }
export function aerialBar(on, curIdx = -1) {
  const b = $('#aerial-bar');
  if (!b) return;
  b.classList.toggle('on', !!on);
  if (on) {
    const sub = b.querySelector('.ab-sub');
    const shortPlace = curIdx >= 0 && STATIONS[curIdx] ? STATIONS[curIdx].place.split(' · ').pop() : '';
    if (sub) sub.textContent = shortPlace ? `点任一站直达 · 当前：${shortPlace}` : '点击任意一站直达';
  }
}
export function aerialPreview(idx) {
  const sub = $('#aerial-bar .ab-sub');
  if (!sub) return;
  if (idx >= 0 && STATIONS[idx]) {
    sub.textContent = `${String(idx + 1).padStart(2, '0')} · ${STATIONS[idx].date} · ${STATIONS[idx].place}`;
  } else {
    sub.textContent = '点击任意一站直达';
  }
}

let endTimer = null, celebrated = false;
function showEnd() {
  const m = $('#end');
  m.querySelector('.lines').innerHTML = END_CARD.map((t, k) => `<p style="animation-delay:${0.2 + k * 0.65}s">${t}</p>`).join('');
  m.querySelector('.cd').style.animationDelay = `${0.35 + END_CARD.length * 0.65}s`;
  m.querySelector('.btns').style.animationDelay = `${0.75 + END_CARD.length * 0.65}s`;
  m.classList.remove('on'); void m.offsetWidth; m.classList.add('on');
  clearInterval(endTimer);
  const tick = () => {
    const left = ANNIVERSARY - Date.now(), cd = m.querySelector('.cd');
    if (left > 0) {
      const s = Math.floor(left / 1000), D = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24, mi = Math.floor(s / 60) % 60, se = s % 60;
      cd.innerHTML = `<span class="cd-label">距离我们的一周年</span><div class="cd-grid">
        <span class="cd-unit"><span class="cd-box">${D}</span>天</span>
        <span class="cd-unit"><span class="cd-box">${pad(h)}</span>时</span>
        <span class="cd-unit"><span class="cd-box">${pad(mi)}</span>分</span>
        <span class="cd-unit"><span class="cd-box">${pad(se)}</span>秒</span>
      </div>`;
      if (s < 10) { const c = $('#count'); c.textContent = s + 1; c.classList.add('on'); }
    } else {
      cd.innerHTML = '2027.01.01 · 在一起 · 第 366 天<br><b class="big">一周年快乐</b>';
      $('#count').classList.remove('on');
      if (!celebrated) { celebrated = true; api.celebrate(); }
    }
  };
  tick(); endTimer = setInterval(tick, 1000);
}

// ---- our map --------------------------------------------------------------------------------------------------------
const CHC = ['#3a5a8a', '#2f6f8f', '#c2603a', '#4a7a4a', '#d08a2a', '#8a5a3a', '#b8402e', '#3a5a8a'];
function openMap() {
  const w = $('#map .svgwrap');
  const cols = innerWidth < 580 ? 3 : innerWidth < 1000 ? 4 : 8;
  if (w.dataset.columns !== String(cols)) {
    w.dataset.columns = cols;
    const rows = Math.ceil(STATIONS.length / cols);
    const positions = STATIONS.map((_, i) => {
      const row = Math.floor(i / cols);
      return [row % 2 ? cols - 1 - i % cols : i % cols, row];
    });
    let route = '';
    positions.forEach(([x, y], i) => {
      const X = x + 0.5, Y = y + 0.5;
      if (!i) { route = `M ${X} ${Y}`; return; }
      const [px, py] = positions[i - 1];
      const bend = (i % 3 - 1) * 0.24;
      route += py === y ? ` Q ${(px+x+1)/2} ${Y+bend} ${X} ${Y}`
        : ` Q ${X+(x ? .66 : -.66)} ${Y-.5} ${X} ${Y}`;
    });
    w.innerHTML = `<div class="map-grid" style="--cols:${cols}"><svg aria-hidden="true" viewBox="0 0 ${cols} ${rows}" preserveAspectRatio="none"><path d="${route}" /></svg></div>`;
    const grid = w.firstElementChild;
    STATIONS.forEach((d, i) => {
      const button = el('button', 'map-stop');
      const [x, y] = positions[i];
      button.style.gridArea = `${y + 1} / ${x + 1}`;
      button.style.setProperty('--chapter', CHC[d.ch]);
      const shortDate = d.date.replace(/^20/, '');
      const cleanPlace = d.place.replace(/presentation/i, '演讲');
      let arrowHtml = '';
      if (i < STATIONS.length - 1) {
        const [nx, ny] = positions[i + 1];
        const cls = ny > y ? 'dir-d' : nx > x ? 'dir-r' : 'dir-l';
        const sym = ny > y ? '↓' : nx > x ? '→' : '←';
        arrowHtml = `<span class="map-arrow ${cls}" aria-hidden="true">${sym}</span>`;
      }
      button.innerHTML = `<span class="ms-top"><span class="ms-no">${String(i + 1).padStart(2, '0')}</span><span>${shortDate}</span></span><strong>${cleanPlace}</strong>${arrowHtml}`;
      button.onclick = () => { $('#map').classList.remove('on'); api.go(i); };
      grid.appendChild(button);
    });
  }
  const buttons = w.querySelectorAll('.map-stop');
  buttons.forEach((button, i) => button.setAttribute('aria-current', i === curI ? 'step' : 'false'));
  $('#map').classList.add('on');
  buttons[curI]?.scrollIntoView({ block: 'nearest' });
}

// ---- the snow globe portal: fixed base proportion, smooth slide-out & crystal dive ----------------------------------
let globeTap = null, globeK = -1;
export function onGlobeTap(fn) { globeTap = fn; }
export function globe(k, tip = null) {
  const g = $('#globe'); if (!g) return;
  if (tip !== null) g.querySelector('.gtip').textContent = tip;
  if (k === globeK && tip === null) return;
  globeK = k;
  if (k > 0) { g.classList.add('on'); g.classList.remove('gone'); }
  const W = innerWidth, Hh = innerHeight, e = Math.max(0, Math.min(1, 1 - k));
  const ee = e * e * e * (e * (e * 6 - 15) + 10); // C2 smootherstep for silky glass zoom
  const r0 = Math.min(W, Hh) * (W < Hh ? 0.39 : 0.30);
  const r = r0 + (Math.hypot(W, Hh) * 0.78 - r0) * ee;
  // Base gracefully slides down & fades out during the first 45% of the dive instead of ballooning!
  const baseP = Math.max(0, Math.min(1, (k - 0.52) / 0.48));
  const baseEase = baseP * baseP * (3 - 2 * baseP);
  const drop = (1 - baseEase) * r0 * 0.65;
  g.style.setProperty('--r0', `${r0.toFixed(1)}px`);
  g.style.setProperty('--r', `${r.toFixed(1)}px`);
  g.style.setProperty('--base-drop', `${drop.toFixed(1)}px`);
  g.style.setProperty('--base-alpha', baseEase.toFixed(3));
  g.style.opacity = k > 0.16 ? 1 : Math.max(0, k / 0.16);
  g.classList.toggle('gone', k <= 0.001);
}
