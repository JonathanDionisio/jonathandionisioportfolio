// Window manager: open, focus, drag, resize, minimize, zoom, close.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const isPhone = () => innerWidth <= 760;

const layer = document.getElementById('windows');
const wins = new Map(); // id -> { el, app, api }
let z = 10, cascade = 0, apps = {};
const listeners = new Set();
export const onChange = (fn) => listeners.add(fn);
const changed = () => listeners.forEach((fn) => fn({ open: [...wins.keys()], active: active(), covered: covered() }));

export const register = (defs) => { apps = defs; };
export const active = () => {
  let best = null;
  for (const [id, w] of wins) if (!w.min && (!best || +w.el.style.zIndex > +wins.get(best).el.style.zIndex)) best = id;
  return best;
};
const covered = () => [...wins.values()].some((w) => !w.min && (isPhone() || w.el.classList.contains('max')));
export const isOpen = (id) => wins.has(id);

const anim = (el, frames, ms, ease = 'cubic-bezier(.2,.9,.25,1)') =>
  calm ? Promise.resolve() : el.animate(frames, { duration: ms, easing: ease, fill: 'none' }).finished.catch(() => {});

const iconRect = (id) => [...document.querySelectorAll(`[data-app="${id}"]`)].map((n) => n.getBoundingClientRect()).find((r) => r.width);
const originOf = (id, from) => {
  const r = iconRect(id);
  return from || (r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: innerWidth / 2, y: innerHeight });
};
const towards = (el, p, scale) => {
  const r = el.getBoundingClientRect();
  return `translate(${p.x - r.left - r.width / 2}px, ${p.y - r.top - r.height / 2}px) scale(${scale})`;
};

export function open(id, arg, from) {
  const app = apps[id];
  if (!app) return;
  let w = wins.get(id);
  if (w) {
    if (w.min) restore(id);
    focus(id);
    if (arg !== undefined) w.api?.go?.(arg);
    return;
  }
  const el = document.createElement('section');
  el.className = `win ${app.cls || ''}`;
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', app.title);
  el.tabIndex = -1;
  el.innerHTML = `
    <header class="bar">
      <div class="lights">
        <button class="l-close" aria-label="Close"></button>
        <button class="l-min" aria-label="Minimize"></button>
        <button class="l-max" aria-label="Zoom"></button>
      </div>
      <button class="homebtn">Close</button>
      <h2 class="wtitle">${app.title}</h2>
      <div class="tools"></div>
    </header>
    <div class="body"></div>
    <i class="grip" data-e="e"></i><i class="grip" data-e="s"></i><i class="grip" data-e="se"></i>`;
  const [W, H] = app.size;
  const top = 38, bottom = 92;
  const width = Math.min(W, innerWidth - 32), height = Math.min(H, innerHeight - top - bottom);
  const off = (cascade++ % 5) * 24 - 24;
  Object.assign(el.style, {
    width: width + 'px', height: height + 'px',
    left: Math.max(12, Math.min(innerWidth - width - 12, (innerWidth - width) / 2 + off)) + 'px',
    top: Math.max(top, Math.min(innerHeight - bottom - height, (innerHeight - height + top - bottom) / 2 + off)) + 'px',
  });
  layer.append(el);
  w = { el, app, min: false, back: document.activeElement };
  wins.set(id, w);
  w.api = app.render(el.querySelector('.body'), {
    arg, el, tools: el.querySelector('.tools'),
    title: (t) => { el.querySelector('.wtitle').textContent = t; },
    close: () => close(id),
  });
  wire(id, w);
  focus(id);
  el.focus({ preventScroll: true });
  anim(el, isPhone()
    ? [{ transform: towards(el, originOf(id, from), 0.1), borderRadius: '90px', opacity: 0.3 }, { transform: 'none', opacity: 1 }]
    : [{ transform: towards(el, originOf(id, from), 0.12), opacity: 0 }, { opacity: 1, offset: 0.45 }, { transform: 'none', opacity: 1 }], 420);
}

export async function close(id) {
  const w = wins.get(id);
  if (!w) return;
  wins.delete(id);
  w.api?.destroy?.();
  w.el.style.pointerEvents = 'none';
  changed();
  if (w.back?.isConnected) w.back.focus?.({ preventScroll: true });
  if (isPhone()) await anim(w.el, [{ transform: 'none', opacity: 1 }, { transform: towards(w.el, originOf(id), 0.1), borderRadius: '90px', opacity: 0 }], 300, 'ease-in');
  else await anim(w.el, [{ transform: 'none', opacity: 1 }, { transform: 'scale(.94)', opacity: 0 }], 160, 'ease-in');
  w.el.remove();
}
export const closeAll = () => [...wins.keys()].forEach(close);

export async function minimize(id) {
  const w = wins.get(id);
  if (!w || w.min) return;
  w.min = true;
  changed();
  await anim(w.el, [{ transform: 'none', opacity: 1 }, { transform: towards(w.el, originOf(id), 0.08), opacity: 0.2 }], 340, 'cubic-bezier(.6,0,.8,.4)');
  if (w.min) w.el.hidden = true;
}
function restore(id) {
  const w = wins.get(id);
  w.min = false;
  w.el.hidden = false;
  anim(w.el, [{ transform: towards(w.el, originOf(id), 0.08), opacity: 0.2 }, { transform: 'none', opacity: 1 }], 340);
}
export function focus(id) {
  const w = wins.get(id);
  if (!w) return;
  w.el.style.zIndex = ++z;
  for (const [k, v] of wins) v.el.classList.toggle('front', k === id);
  changed();
}
const zoom = (w) => { w.el.classList.toggle('max'); changed(); };

function wire(id, w) {
  const { el } = w;
  el.addEventListener('pointerdown', () => { if (active() !== id) focus(id); }, true);
  el.querySelector('.l-close').onclick = () => close(id);
  el.querySelector('.homebtn').onclick = () => close(id);
  el.querySelector('.l-min').onclick = () => minimize(id);
  el.querySelector('.l-max').onclick = () => zoom(w);
  const bar = el.querySelector('.bar');
  bar.addEventListener('dblclick', (e) => { if (!e.target.closest('button,a,input') && !isPhone()) zoom(w); });
  const track = (e, move) => {
    e.preventDefault();
    const sx = e.clientX, sy = e.clientY, r = { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight };
    document.body.classList.add('dragging'); // keeps iframes from swallowing the pointer
    const mv = (ev) => move(ev.clientX - sx, ev.clientY - sy, r);
    const up = () => { document.body.classList.remove('dragging'); removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
    addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  };
  bar.addEventListener('pointerdown', (e) => {
    if (e.button || isPhone() || el.classList.contains('max') || e.target.closest('button,a,input')) return;
    track(e, (dx, dy, r) => {
      el.style.left = Math.max(90 - r.w, Math.min(innerWidth - 90, r.x + dx)) + 'px';
      el.style.top = Math.max(32, Math.min(innerHeight - 60, r.y + dy)) + 'px';
    });
  });
  el.querySelectorAll('.grip').forEach((g) => g.addEventListener('pointerdown', (e) => track(e, (dx, dy, r) => {
    if (g.dataset.e.includes('e')) el.style.width = Math.max(420, r.w + dx) + 'px';
    if (g.dataset.e.includes('s')) el.style.height = Math.max(300, r.h + dy) + 'px';
  })));
}

addEventListener('resize', () => {
  for (const { el } of wins.values()) {
    el.style.left = Math.min(el.offsetLeft, Math.max(0, innerWidth - 120)) + 'px';
    el.style.top = Math.min(el.offsetTop, Math.max(32, innerHeight - 120)) + 'px';
  }
  changed();
});
