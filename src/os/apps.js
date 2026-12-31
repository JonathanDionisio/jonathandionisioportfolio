// Every app that can open in a window.
import { me, projects, jobs, schools, certs, skills, skillGroups, photos } from './data.js';
import { glyph, appIcon } from './icons.js';
import { open, isPhone } from './wm.js';

const byId = (id) => projects.find((p) => p.id === id);
const chip = (t) => `<span class="chip">${t}</span>`;
const usedIn = (s) => projects.filter((p) => p.tech.some((t) => t === (s.uses || s.name)));
const ext = 'target="_blank" rel="noopener noreferrer"';

export function launch(p) {
  if (p.embed && !isPhone()) open('browser', p.id);
  else window.open(p.link, '_blank', 'noopener');
}
const cta = (p, cls = '') => p.link
  ? `<button class="get ${cls}" data-play="${p.id}" aria-label="${p.cat === 'games' ? 'Play' : 'Open'} ${p.name}">${p.linkLabel ? 'View' : p.cat === 'games' ? 'Play' : 'Open'}</button>`
  : `<button class="get ${cls}" data-go="${p.id}" aria-label="View ${p.name}">View</button>`;

// ---------- lightbox ----------
const box = document.getElementById('lightbox');
let set = [], at = 0, opener = null;
const paint = () => {
  box.querySelector('img').src = set[at].src;
  box.querySelector('img').alt = set[at].label;
  box.querySelector('p').textContent = `${set[at].label}${set.length > 1 ? `  ·  ${at + 1} of ${set.length}` : ''}`;
};
export function zoomImages(list, i) {
  opener = document.activeElement;
  set = list; at = i;
  paint();
  box.classList.toggle('single', set.length < 2);
  box.showModal();
}
const step = (d) => { at = (at + d + set.length) % set.length; paint(); };
box.querySelector('.lb-prev').onclick = () => step(-1);
box.querySelector('.lb-next').onclick = () => step(1);
box.addEventListener('click', (e) => { if (!e.target.closest('button.lb-prev,button.lb-next,img')) box.close(); });
box.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); e.stopPropagation(); });
box.addEventListener('close', () => opener?.focus?.({ preventScroll: true }));

// ---------- Projects (store) ----------
const tabs = [['discover', 'Discover', 'star'], ['games', 'Games', 'game'], ['mobile', 'Mobile', 'phone'], ['web', 'Web', 'globe']];
const row = (p) => `<div class="approw"><button class="applink" data-go="${p.id}"><img class="aicon" src="${p.icon}" alt=""><span><b>${p.name}</b><small>${p.sub}</small></span></button>${cta(p)}</div>`;
const card = (p, big) => `
  <article class="feature ${big ? 'big' : ''}" style="--c:${p.color}">
    <button class="cover" data-go="${p.id}" aria-label="About ${p.name}"><img src="${p.shots[0]}" alt="" loading="lazy"></button>
    <div class="fmeta"><img class="aicon" src="${p.icon}" alt=""><span><b>${p.name}</b><small>${p.sub}</small></span>${cta(p, 'on')}</div>
  </article>`;

const store = {
  title: 'Projects', cls: 'split store', size: [1080, 720],
  render(body, ctx) {
    body.innerHTML = `<nav class="side" aria-label="Project categories">${tabs.map(([k, t, g]) => `<button data-tab="${k}">${glyph[g]}<span>${t}</span></button>`).join('')}</nav><div class="main"></div>`;
    const main = body.querySelector('.main');
    let tab = 'discover', last = 0;
    const list = (cat, title) => `<h3>${title}</h3><div class="rows">${projects.filter((p) => p.cat === cat).map(row).join('')}</div>`;
    const views = {
      discover: () => `<h1>Discover</h1>${card(byId('memento-amori'), true)}<div class="duo">${card(byId('plop-a-seat'))}${card(byId('utusan'))}</div>${list('games', 'Games you can play now')}${list('mobile', 'Mobile apps')}${list('web', 'Web projects')}`,
      games: () => `<h1>Games</h1><p class="lead">Made in Unity or plain JavaScript, with most of the art drawn by me.</p><div class="duo">${projects.filter((p) => p.cat === 'games').map((p) => card(p)).join('')}</div>`,
      mobile: () => `<h1>Mobile</h1><p class="lead">Built with Flutter and Dart.</p>${projects.filter((p) => p.cat === 'mobile').map(phoneCard).join('')}`,
      web: () => `<h1>Web</h1><p class="lead">Sites and web apps, from our capstone to this portfolio.</p><div class="duo">${projects.filter((p) => p.cat === 'web').map((p) => card(p)).join('')}</div>`,
    };
    const phoneCard = (p) => `<article class="phones" style="--c:${p.color}"><button class="pshots" data-go="${p.id}" aria-label="About ${p.name}">${p.shots.slice(0, 4).map((s) => `<img src="${s}" alt="" loading="lazy">`).join('')}</button><div class="fmeta"><img class="aicon" src="${p.icon}" alt=""><span><b>${p.name}</b><small>${p.sub}</small></span>${cta(p, 'on')}</div></article>`;
    const mark = () => body.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-current', b.dataset.tab === tab));
    const show = (html, title) => {
      main.innerHTML = html; main.scrollTop = 0; ctx.title(title); mark();
      main.classList.remove('in'); void main.offsetWidth; main.classList.add('in');
    };
    const setTab = (t) => { tab = t; history.replaceState(null, '', t === 'discover' ? '#projects' : `#projects/${t}`); show(views[t](), 'Projects'); };
    const detail = (p) => {
      last = main.scrollTop;
      history.replaceState(null, '', `#projects/${p.id}`);
      show(`
        <button class="crumb">${glyph.back} ${tabs.find((t) => t[0] === tab)[1]}</button>
        <div class="phead"><img class="aicon xl" src="${p.icon}" alt=""><div><h1>${p.name}</h1><p>${p.sub}</p>${p.link ? `<button class="get on lg" data-play="${p.id}">${p.linkLabel || (p.cat === 'games' ? 'Play now' : 'Open site')}</button>` : ''}</div></div>
        <dl class="facts">${Object.entries(p.meta).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
        <div class="shots ${p.portrait ? 'tall' : ''}" tabindex="0" aria-label="Screenshots">${p.shots.map((s, i) => `<button data-shot="${i}" aria-label="Enlarge screenshot ${i + 1}"><img src="${s}" alt="${p.name}, screenshot ${i + 1}" loading="lazy"></button>`).join('')}</div>
        <div class="about">${p.text.map((t) => `<p>${t}</p>`).join('')}</div>
        <h3>Built with</h3><div class="chips">${p.tech.map(chip).join('')}</div>`, p.name);
      main.querySelector('.crumb').onclick = () => { const y = last; setTab(tab); main.scrollTop = y; };
      main.querySelectorAll('[data-shot]').forEach((b) => { b.onclick = () => zoomImages(p.shots.map((src) => ({ src, label: p.name })), +b.dataset.shot); });
    };
    body.addEventListener('click', (e) => {
      const b = e.target.closest('[data-tab],[data-go],[data-play]');
      if (!b) return;
      if (b.dataset.tab) setTab(b.dataset.tab);
      else if (b.dataset.play) launch(byId(b.dataset.play));
      else detail(byId(b.dataset.go));
    });
    const go = (a) => (byId(a) ? detail(byId(a)) : setTab(views[a] ? a : 'discover'));
    go(ctx.arg);
    return { go };
  },
};

// ---------- Browser ----------
const browser = {
  title: 'Browser', cls: 'browser', size: [1120, 730],
  render(body, ctx) {
    const go = (id) => {
      const p = byId(id);
      const host = p.link.replace(/^https:\/\/|\/$/g, '');
      ctx.title(p.name);
      ctx.tools.innerHTML = `<button class="tbtn" aria-label="Reload">${glyph.reload}</button><span class="url">${host}</span><a class="tbtn" href="${p.link}" ${ext} aria-label="Open in a new tab">${glyph.out}</a>`;
      body.innerHTML = `<div class="loading"><img class="aicon xl" src="${p.icon}" alt=""><p>Loading ${p.name}</p></div>`;
      const f = document.createElement('iframe');
      f.title = p.name; f.allow = 'autoplay; fullscreen; gamepad'; f.src = p.link;
      f.onload = () => { body.querySelector('.loading')?.remove(); f.focus(); };
      body.append(f);
      ctx.tools.querySelector('button').onclick = () => { f.src = p.link; };
    };
    go(ctx.arg || 'plop-a-seat');
    return { go };
  },
};

// ---------- About ----------
const contactRows = () => `
  <a href="mailto:${me.email}">${glyph.mail}<span><small>Email</small>${me.email}</span></a>
  <a href="tel:${me.phone.replace(/ /g, '')}">${glyph.call}<span><small>Phone</small>${me.phone}</span></a>
  <a href="${me.linkedin}" ${ext}>${glyph.linkedin}<span><small>LinkedIn</small>jonathan-dionisio</span></a>
  <a href="${me.github}" ${ext}>${glyph.github}<span><small>GitHub</small>JonathanDionisio</span></a>`;
const about = {
  title: 'About me', cls: 'aboutw', size: [860, 640],
  render(body) {
    body.innerHTML = `
      <div class="pane">
        <div class="hero"><img src="${me.portrait}" alt="Portrait of ${me.name}">
          <div><h1>${me.name}</h1><p>${me.headline}</p><p class="dim">${me.location}</p><p class="status"><i></i>${me.status}</p>
          <div class="btns"><button class="get on" data-open="resume">Resume</button><button class="get" data-open="mail">Contact me</button></div></div></div>
        <div class="about">${me.intro.map((t) => `<p>${t}</p>`).join('')}</div>
        <h3>What I like working on</h3>
        <dl class="group">${me.interests.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
        <h3>Get in touch</h3>
        <div class="group links">${contactRows()}</div>
      </div>`;
    body.onclick = (e) => { const b = e.target.closest('[data-open]'); if (b) open(b.dataset.open); };
  },
};

// ---------- Experience ----------
const entry = (x) => `<article class="job"><div class="strip">${x.photos.map((p, i) => `<button data-ph="${p}" aria-label="Enlarge photo ${i + 1} from ${x.org}"><img src="/media/photos/${p}.webp" alt="" loading="lazy"></button>`).join('')}</div>
  <div class="jt"><h4>${x.role}</h4><p>${x.org}</p><p class="dim">${x.when}</p><ul>${x.points.map((t) => `<li>${t}</li>`).join('')}</ul></div></article>`;
const experience = {
  title: 'Experience', size: [880, 700],
  render(body) {
    body.innerHTML = `<div class="pane"><h1>Experience</h1>${jobs.map(entry).join('')}<h3>Education</h3>${schools.map(entry).join('')}
      <h3>Certificates</h3><dl class="group">${certs.map(([a, b, y]) => `<div class="cert"><dt>${a}</dt><dd>${b}</dd><dd class="yr">${y}</dd></div>`).join('')}</dl></div>`;
    body.onclick = (e) => {
      const b = e.target.closest('[data-ph]');
      if (!b) return;
      const all = [...b.parentElement.children];
      zoomImages(all.map((n) => { const src = `/media/photos/${n.dataset.ph}.webp`; return { src, label: photos.find((p) => p.src === src)?.label || '' }; }), all.indexOf(b));
    };
  },
};

// ---------- Skills ----------
const badge = (s) => (s.icon ? `<span class="sk"><img src="/media/skills/${s.icon}.webp" alt=""></span>` : `<span class="sk" style="background:${s.color};color:#fff">${glyph[s.glyph] || `<b>${s.glyph}</b>`}</span>`);
const skillsApp = {
  title: 'Skills', cls: 'skillsw', size: [940, 640],
  render(body, ctx) {
    body.innerHTML = `<div class="grid pane"><h1>Skills</h1>${Object.entries(skillGroups).map(([k, t]) => `<h3>${t}</h3><div class="sgrid">${skills.map((s, i) => (s.g === k ? `<button data-s="${i}">${badge(s)}<span>${s.name}</span></button>` : '')).join('')}</div>`).join('')}</div><aside class="info" aria-live="polite"></aside>`;
    const info = body.querySelector('.info');
    const go = (n, scroll) => {
      const i = Math.max(0, skills.findIndex((s) => s.name === n)), s = skills[i], u = usedIn(s);
      body.querySelectorAll('[data-s]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.s === i));
      info.innerHTML = `${badge(s)}<h4>${s.name}</h4><p class="dim">${skillGroups[s.g]}</p><p>${s.note}</p>${u.length ? `<h5>Used in</h5>${u.map((p) => `<button class="applink sm" data-p="${p.id}"><img class="aicon" src="${p.icon}" alt=""><span><b>${p.name}</b></span></button>`).join('')}` : ''}`;
      if (scroll) body.querySelector(`[data-s="${i}"]`).scrollIntoView({ block: 'nearest' });
    };
    body.onclick = (e) => {
      const s = e.target.closest('[data-s]'), p = e.target.closest('[data-p]');
      if (s) go(skills[s.dataset.s].name);
      if (p) open('projects', p.dataset.p);
    };
    go(ctx.arg || 'C#', !!ctx.arg);
    return { go: (n) => go(n, true) };
  },
};

// ---------- Photos ----------
const photosApp = {
  title: 'Photos', size: [900, 640],
  render(body) {
    body.innerHTML = `<div class="pgrid">${photos.map((p, i) => `<button data-i="${i}" aria-label="${p.label}"><img src="${p.src}" alt="" loading="lazy"><span>${p.label}</span></button>`).join('')}</div>`;
    body.onclick = (e) => { const b = e.target.closest('[data-i]'); if (b) zoomImages(photos, +b.dataset.i); };
  },
};

// ---------- Resume ----------
async function drawPdf(host) {
  const [pdfjs, worker] = await Promise.all([import('pdfjs-dist'), import('pdfjs-dist/build/pdf.worker.min.mjs?url')]);
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
  const pdf = await pdfjs.getDocument(me.cv).promise;
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i), base = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale: 1600 / base.width });
    const canvas = Object.assign(document.createElement('canvas'), { width: viewport.width, height: viewport.height });
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', `Resume, page ${i} of ${pdf.numPages}`);
    await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
    if (i === 1) host.textContent = '';
    host.append(canvas);
  }
}
const resume = {
  title: 'Resume', cls: 'resume', size: [780, 760],
  render(body, ctx) {
    ctx.tools.innerHTML = `<a class="get on" href="${me.cv}" download="Jonathan_Dionisio_CV.pdf">Download</a>`;
    body.innerHTML = '<div class="pages"><p class="dim">Loading resume</p></div>';
    const pages = body.firstElementChild;
    drawPdf(pages).catch((err) => {
      console.warn('Could not draw the resume:', err);
      pages.innerHTML = `<a class="get on lg" href="${me.cv}" ${ext}>Open the PDF</a>`;
    });
  },
};

// ---------- Mail ----------
const mail = {
  title: 'New message', cls: 'mailw', size: [640, 560],
  render(body, ctx) {
    body.innerHTML = `<form class="mail"><label><span>To</span><output>${me.name} &lt;${me.email}&gt;</output></label>
      <label for="m-sub"><span>Subject</span><input id="m-sub" value="Hello from your portfolio" autocomplete="off"></label>
      <textarea id="m-body" aria-label="Message" placeholder="Hi Jonathan, I saw your portfolio and..."></textarea>
      <footer><button class="get on lg">Send</button><button type="button" class="get lg" id="m-copy">Copy address</button><small>Send opens your own email app with this message filled in.</small></footer>
      <div class="group links">${contactRows()}</div></form>`;
    const form = body.querySelector('form');
    form.onsubmit = (e) => { e.preventDefault(); location.href = `mailto:${me.email}?subject=${encodeURIComponent(form.querySelector('#m-sub').value)}&body=${encodeURIComponent(form.querySelector('#m-body').value)}`; };
    const copy = form.querySelector('#m-copy');
    copy.onclick = async () => { try { await navigator.clipboard.writeText(me.email); copy.textContent = 'Copied'; } catch { copy.textContent = me.email; } setTimeout(() => { copy.textContent = 'Copy address'; }, 1800); };
  },
};

// ---------- Terminal ----------
const terminal = (sys) => ({
  title: 'Terminal', cls: 'term', size: [700, 460],
  render(body) {
    body.innerHTML = '<div class="tout" aria-live="polite"></div><form class="tin"><label for="t-in">jonathan ~ %</label><input id="t-in" autocomplete="off" autocapitalize="off" spellcheck="false"></form>';
    const out = body.querySelector('.tout'), inp = body.querySelector('input'), past = [];
    let pi = 0;
    const print = (t, c = '') => { const d = document.createElement('div'); d.textContent = t; d.className = c; out.append(d); body.scrollTop = body.scrollHeight; };
    const names = { about: 'about', experience: 'experience', skills: 'skills', projects: 'projects', photos: 'photos', resume: 'resume', contact: 'mail', mail: 'mail' };
    const find = (q) => q && projects.find((p) => p.id.includes(q.replace(/\s+/g, '-')) || p.name.toLowerCase().includes(q));
    const cmds = {
      help: () => print('about        who I am\nexperience   where I have worked\nprojects     list everything I have made\nopen <name>  open a project or an app\nplay <game>  start a game\nskills       what I work with\ncontact      write to me\nresume       view my resume\ntheme        switch day and night\nmusic        play or pause music\nmeow         ???\nreboot       play the intro again\nclear        clean the screen'),
      whoami: () => print('a guest with good taste'),
      ls: () => print(projects.map((p) => p.id).join('\n')),
      projects: () => { cmds.ls(); print('Try: open utusan', 'd'); },
      open: (q) => { const p = find(q); if (names[q]) open(names[q]); else if (p) open('projects', p.id); else print(q ? `open: ${q}: not found. Try "projects".` : 'usage: open <name>'); },
      play: (q) => { const p = find(q); if (p?.cat === 'games') { print(`Starting ${p.name}`); launch(p); } else print(`Games: ${projects.filter((g) => g.cat === 'games').map((g) => g.id).join(', ')}`); },
      theme: () => { sys.toggleTheme(); print('Lights switched.'); },
      music: () => { sys.toggleMusic(); print('Toggled music.'); },
      meow: async () => { print((await sys.cat()) ? 'uiia? Look behind this window, then click the cat.' : 'The cat has left.'); },
      sudo: (q) => { if (/hire/.test(q)) { print('Permission granted. Opening mail.'); open('mail'); } else print('Nice try. Maybe "sudo hire jonathan"?'); },
      reboot: () => { print('See you in a second.'); setTimeout(() => location.reload(), 500); },
      clear: () => { out.textContent = ''; },
    };
    cmds.cat = cmds.meow;
    print('Welcome. Type "help" to see what this can do.');
    const run = (line) => {
      print(`jonathan ~ % ${line}`, 'd');
      const [c, ...r] = line.trim().toLowerCase().split(/\s+/);
      if (!c) return;
      if (Object.hasOwn(cmds, c)) cmds[c](r.join(' '));
      else if (Object.hasOwn(names, c)) { print(`Opening ${c}.`); open(names[c]); }
      else print(`command not found: ${c}. Try "help".`);
      body.scrollTop = body.scrollHeight;
    };
    body.querySelector('form').onsubmit = (e) => { e.preventDefault(); if (inp.value.trim()) past.push(inp.value); pi = past.length; run(inp.value); inp.value = ''; };
    inp.onkeydown = (e) => { if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); pi = Math.max(0, Math.min(past.length, pi + (e.key === 'ArrowUp' ? -1 : 1))); inp.value = past[pi] || ''; } };
    body.addEventListener('click', () => { if (!getSelection().toString()) inp.focus(); });
    if (!isPhone()) setTimeout(() => inp.focus(), 450);
  },
});

export const buildApps = (sys) => ({ about, projects: store, experience, skills: skillsApp, photos: photosApp, terminal: terminal(sys), resume, mail, browser });

// What shows in the dock and on the phone home screen.
export const icons = {
  about: ['About me', appIcon('person', '', me.portrait)],
  projects: ['Projects', appIcon('store', '#2f7de1')],
  experience: ['Experience', appIcon('briefcase', '#c9793a')],
  skills: ['Skills', appIcon('layers', '#2c8f86')],
  photos: ['Photos', appIcon('photo', '#e2a32f')],
  terminal: ['Terminal', appIcon('terminal', '#22282f')],
  resume: ['Resume', appIcon('doc', '#d9574a')],
  mail: ['Contact', appIcon('mail', '#3a9bdc')],
  browser: ['Browser', appIcon('compass', '#4a78c9')],
};
export const links = { github: ['GitHub', appIcon('github', '#24292f'), me.github], linkedin: ['LinkedIn', appIcon('linkedin', '#1868b7'), me.linkedin] };
