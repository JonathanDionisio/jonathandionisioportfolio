import '@fontsource-variable/inter/wght.css';
import './os.css';
import { me, projects, skills, jobs, certs } from './data.js';
import { glyph } from './icons.js';
import { buildApps, icons, links, launch } from './apps.js';
import * as wm from './wm.js';
import { createCursor } from './cursor.js';
import { createBackdrop } from './backdrop.js';
import { playIntro, progress } from './intro.js';
import { hoverSound, unlock } from './sound.js';
import bgmusic from '../assets/audio/bgmusic.mp3';
import tapSound from '../assets/audio/monitorpressed.mp3';

const $ = (q, r = document) => r.querySelector(q);
const root = document.documentElement;
let room = null;
const cursor = createCursor(), backdrop = createBackdrop($('#dots'));

// ---------- system: theme, music, sounds ----------
const saved = (k, d) => { try { return localStorage.getItem(k) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, v); } catch { /* storage is off */ } };
const music = new Audio();
music.preload = 'none'; music.loop = true; music.src = bgmusic;
music.volume = Math.min(1, Math.max(0, +saved('volume', 0.3) || 0));
const tap = new Audio(tapSound); tap.volume = 0.2;
const sys = {
  sounds: saved('sounds', 'on') === 'on',
  setTheme(t, instant) { root.dataset.theme = t; save('theme', t); room?.setTheme(t, instant); backdrop.redraw(); sync(); },
  toggleTheme() { sys.setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'); },
  toggleMusic() { if (music.paused) music.play().catch(() => {}); else music.pause(); },
  toggleSounds() { sys.sounds = !sys.sounds; save('sounds', sys.sounds ? 'on' : 'off'); sync(); },
  cat: async () => room?.toggleCat(),
};
const click = () => { if (sys.sounds) { tap.currentTime = 0; tap.play().catch(() => {}); } };
['play', 'pause'].forEach((e) => music.addEventListener(e, () => { room?.setSpeaker(!music.paused); sync(); }));

// ---------- hover sound ----------
for (const t of ['pointerdown', 'keydown']) addEventListener(t, unlock, true);
let hovered = null;
document.addEventListener('pointerover', (e) => {
  if (e.pointerType !== 'mouse') return;
  const t = e.target.closest?.('button, a, [role="option"][data-i]') || null;
  if (t === hovered) return;
  hovered = t;
  if (!t || !sys.sounds) return;
  const i = t.closest('#dock') ? [...t.parentElement.querySelectorAll('.di')].indexOf(t) : -1;
  hoverSound(i < 0 ? 1 : 0.85 + i * 0.06); // the dock steps up in pitch from left to right
});

function sync() {
  const on = { theme: root.dataset.theme === 'dark', music: !music.paused, sounds: sys.sounds };
  document.querySelectorAll('[data-toggle]').forEach((b) => b.setAttribute('aria-pressed', on[b.dataset.toggle]));
}

// ---------- launcher ----------
wm.register(buildApps(sys));
const go = (id, arg, from) => {
  closePanels();
  if (id === 'games') { wm.open('projects', 'games', from); return; }
  wm.open(id, arg, from);
};
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-app]');
  if (b) {
    if (b.closest('#dock') && wm.active() === b.dataset.app) return wm.minimize(b.dataset.app);
    if (b.closest('#dock')) bounce(b);
    return go(b.dataset.app);
  }
  const t = e.target.closest('[data-toggle]');
  if (t) return ({ theme: sys.toggleTheme, music: sys.toggleMusic, sounds: sys.toggleSounds })[t.dataset.toggle]();
});
const bounce = (b) => { if (!wm.isOpen(b.dataset.app)) b.querySelector('.tile').animate([{ transform: 'none' }, { transform: 'translateY(-14px)' }, { transform: 'none' }], { duration: 380, easing: 'ease-out' }); };

// ---------- dock and home screen ----------
const item = (id) => `<button class="di" data-app="${id}">${icons[id][1]}<span class="lb">${icons[id][0]}</span></button>`;
const link = (id) => `<a class="di" href="${links[id][2]}" target="_blank" rel="noopener noreferrer">${links[id][1]}<span class="lb">${links[id][0]}</span></a>`;
$('#dock').innerHTML = `${['about', 'projects', 'experience', 'skills', 'photos', 'terminal', 'resume', 'mail'].map(item).join('')}<i class="sep"></i>${link('github')}${link('linkedin')}`;
$('#home').innerHTML = `${['experience', 'skills', 'photos', 'terminal'].map(item).join('')}${link('github')}${link('linkedin')}
  <button class="di" data-panel="spot"><span class="tile" style="--tile:#7b8794">${glyph.search}</span><span class="lb">Search</span></button>
  <button class="di" data-panel="cc"><span class="tile" style="--tile:#59636e">${glyph.sliders}</span><span class="lb">Controls</span></button>`;
$('#phonedock').innerHTML = ['about', 'projects', 'resume', 'mail'].map(item).join('');

// dock magnification
const dock = $('#dock'), dis = [...dock.querySelectorAll('.di')];
if (matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
  dock.addEventListener('pointermove', (e) => dis.forEach((d) => {
    const r = d.getBoundingClientRect(), k = Math.max(0, 1 - Math.abs(e.clientX - r.left - r.width / 2) / 130);
    d.style.setProperty('--m', (k * k * (3 - 2 * k)).toFixed(3));
  }));
  dock.addEventListener('pointerleave', () => dis.forEach((d) => d.style.setProperty('--m', 0)));
}

// ---------- menu bar ----------
$('#menubar').innerHTML = `<button class="mb logo" data-app="about" aria-label="About me"><img src="/TKpfp.png" alt=""></button><b id="appname">${me.name}</b>
  <nav aria-label="Main"><button class="mb" data-app="projects">Projects</button><button class="mb" data-app="experience">Experience</button><button class="mb" data-app="skills">Skills</button><button class="mb" data-app="resume">Resume</button><button class="mb" data-app="mail">Contact</button></nav><i class="sp"></i>
  <button class="mb ic" data-toggle="music" aria-label="Music">${glyph.music}</button>
  <button class="mb ic" data-toggle="theme" aria-label="Dark mode">${glyph.moon}</button>
  <button class="mb ic" data-panel="spot" aria-label="Search">${glyph.search}</button>
  <button class="mb ic" data-panel="cc" aria-label="Controls">${glyph.sliders}</button><time id="clock"></time>`;
const tick = () => {
  const d = new Date();
  $('#clock').textContent = `${d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}  ${d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;
  $('#ptime').textContent = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(/ [AP]M/, '');
};

// ---------- widgets ----------
const plays = ['utusan', 'plop-a-seat', 'not-a-parasite', 'starburts-blitz'].map((id) => projects.find((p) => p.id === id));
$('#widgets').innerHTML = `
  <section class="wg who"><img src="${me.portrait}" alt="Portrait of ${me.name}"><div><h1>${me.name}</h1><p>${me.headline}</p><p class="dim">${me.location}</p></div>
    <p class="status"><i></i>${me.status}</p><div class="btns"><button class="get on" data-app="projects">See my work</button><button class="get" data-app="resume">Resume</button></div></section>
  <button class="wg last" data-app="experience"><h2>Recent experience</h2>${jobs.map((j) => `<span><b>${j.role}</b><small>${j.org}</small></span>`).join('')}</button>
  <section class="wg play" aria-label="Featured game"></section>`;
let gi = 0;
const showGame = () => {
  const p = plays[gi % plays.length], w = $('.play');
  w.style.setProperty('--c', p.color);
  w.innerHTML = `<button class="cover" aria-label="About ${p.name}"><img src="${p.shots[0]}" alt=""></button><div class="fmeta"><img class="aicon" src="${p.icon}" alt=""><span><b>${p.name}</b><small>${p.sub}</small></span><button class="get on">Play</button></div>`;
  $('.cover', w).onclick = () => go('projects', p.id);
  $('.get', w).onclick = () => launch(p);
};
showGame();
setInterval(() => { if (!document.hidden && !$('.play').matches(':hover,:focus-within')) { gi++; showGame(); } }, 9000);

// ---------- control center ----------
const cc = $('#cc');
cc.innerHTML = `<div class="ccg">
  <button data-toggle="theme">${glyph.moon}<span>Dark mode</span></button><button data-toggle="sounds">${glyph.sound}<span>Sound effects</span></button>
  <button data-toggle="music">${glyph.music}<span>Music</span></button><button id="cc-room">${glyph.cube}<span>Show the room</span></button></div>
  <label class="vol" for="vol">${glyph.music}<span class="sr">Music volume</span><input id="vol" type="range" min="0" max="1" step="0.01" value="${music.volume}"></label>`;
$('#vol').oninput = (e) => { music.volume = +e.target.value; save('volume', music.volume); };
$('#cc-room').onclick = () => { closePanels(); wm.closeAll(); room?.home(); };

// ---------- search ----------
const spot = $('#spot'), sin = $('#spot input'), sres = $('#spot ul');
const index = [
  ...Object.entries(icons).filter(([k]) => k !== 'browser').map(([k, [t, i]]) => ({ t, s: 'App', i, k: '', run: () => go(k) })),
  ...projects.map((p) => ({ t: p.name, s: p.sub, i: `<img class="aicon" src="${p.icon}" alt="">`, k: `${p.cat} project ${p.tech.join(' ')}`, run: () => go('projects', p.id) })),
  ...skills.map((s) => ({ t: s.name, s: 'Skill', i: icons.skills[1], k: 'skill', run: () => go('skills', s.name) })),
  ...jobs.map((j) => ({ t: j.role, s: j.org, i: icons.experience[1], k: `${j.org} work job internship`, run: () => go('experience') })),
  ...certs.map(([t, s]) => ({ t, s, i: icons.experience[1], k: 'certificate', run: () => go('experience') })),
  { t: 'Switch day and night', s: 'Action', i: `<span class="tile" style="--tile:#59636e">${glyph.moon}</span>`, k: 'dark light mode theme', run: () => { closePanels(); sys.toggleTheme(); } },
];
let hits = [], si = 0;
const paintHits = () => {
  sres.innerHTML = hits.map((h, i) => `<li role="option" id="sr${i}" aria-selected="${i === si}" data-i="${i}">${h.i}<span><b>${h.t}</b><small>${h.s}</small></span></li>`).join('') || '<li class="none">Nothing matches that. Try a project, a skill or a company.</li>';
  sin.setAttribute('aria-activedescendant', hits.length ? `sr${si}` : '');
  $('[aria-selected=true]', sres)?.scrollIntoView({ block: 'nearest' });
};
const search = () => {
  const q = sin.value.trim().toLowerCase();
  si = 0;
  hits = !q ? index.slice(0, 7) : index.map((h) => { const t = h.t.toLowerCase(); return [t.startsWith(q) ? 3 : t.includes(q) ? 2 : `${h.k} ${h.s}`.toLowerCase().includes(q) ? 1 : 0, h]; }).filter((x) => x[0]).sort((a, b) => b[0] - a[0]).slice(0, 8).map((x) => x[1]);
  paintHits();
};
sin.oninput = search;
sin.onkeydown = (e) => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (hits.length) { si = (si + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length; paintHits(); } }
  if (e.key === 'Enter') hits[si]?.run();
};
sres.onclick = (e) => { const li = e.target.closest('[data-i]'); if (li) hits[li.dataset.i].run(); };

// ---------- panels ----------
function closePanels() { spot.hidden = cc.hidden = true; }
function togglePanel(id) {
  const p = id === 'spot' ? spot : cc, was = p.hidden;
  closePanels();
  p.hidden = !was;
  if (was && id === 'spot') { sin.value = ''; search(); sin.focus(); }
}
document.addEventListener('pointerdown', (e) => { if (!e.target.closest('#spot,#cc,[data-panel]')) closePanels(); });
document.addEventListener('click', (e) => { const b = e.target.closest('[data-panel]'); if (b) togglePanel(b.dataset.panel); });
addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); togglePanel('spot'); }
  else if (e.key === 'Escape') { if (!spot.hidden || !cc.hidden) closePanels(); else if (wm.active()) wm.close(wm.active()); }
});

// ---------- windows drive the camera, the title and the URL ----------
const lookAt = { projects: 'projects', browser: 'games', skills: 'skills', about: 'about', photos: 'photos', terminal: 'terminal' };
wm.onChange(({ open, active, covered }) => {
  document.querySelectorAll('#dock [data-app]').forEach((b) => b.classList.toggle('running', open.includes(b.dataset.app)));
  document.querySelectorAll('#menubar nav [data-app]').forEach((b) => b.setAttribute('aria-current', b.dataset.app === active));
  document.body.classList.toggle('busy', !!active);
  if (!active) history.replaceState(null, '', location.pathname + location.search);
  else if (active !== 'projects' && active !== 'browser') history.replaceState(null, '', `#${active}`);
  if (!active) room?.home(); else if (lookAt[active] && !wm.isPhone()) room?.focus(lookAt[active]);
  room?.setPaused(covered);
  backdrop.setPaused(covered);
});

// ---------- start ----------
sys.setTheme(saved('theme', matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'), true);
tick(); setInterval(tick, 5000);
const fromHash = () => {
  const [a, b] = decodeURIComponent(location.hash.slice(1)).split('/');
  if (Object.hasOwn(icons, a) && a !== 'browser') go(a, b);
};
addEventListener('hashchange', fromHash);

const tip = $('#tip');
const ready = import('./room.js').then(({ createRoom }) => new Promise((onReady) => {
  room = createRoom($('#bg'), {
    portrait: me.portrait, onReady, onProgress: progress,
    shots: ['connectgreenimage1', 'plop1', 'greenconnectmarket1', 'memento3'].map((s) => `/media/shots/${s}.webp`),
    games: ['ut1', 'np1', 'plop3', 'memento1'].map((s) => `/media/shots/${s}.webp`),
    onHover(on) { cursor.room(on); if (on && sys.sounds) hoverSound(0.8); },
    label(text, e) {
      tip.hidden = !text;
      if (text) { tip.textContent = text; tip.style.transform = `translate(${Math.min(e.clientX + 16, innerWidth - 150)}px, ${e.clientY + 18}px)`; }
    },
    onPick(type, from) {
      click();
      if (type === 'theme') sys.toggleTheme();
      else if (type === 'music') sys.toggleMusic();
      else if (wm.isPhone()) go(type, undefined, from);
      else { room.focus(type); setTimeout(() => go(type, undefined, from), 420); }
    },
  });
  room.setTheme(root.dataset.theme, true);
})).then(async () => { await room.introStart(); return room; }).catch((err) => { console.warn('The 3D room could not start:', err); document.body.classList.add('no3d'); return null; });

playIntro(ready, (r, skipped) => {
  room?.introEnd(skipped || !r);
  if (!r) ready.then((late) => late?.introEnd(true)); // the room took too long, so let it appear on its own
  setTimeout(() => { document.body.classList.remove('booting'); fromHash(); }, skipped || !r ? 0 : 1500);
});
