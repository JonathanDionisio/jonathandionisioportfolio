// Custom pointer. A dot marks the exact spot, and a ring wraps around whatever it is over.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TARGET = 'button, a, [role="option"][data-i]';
const NATIVE = 'iframe, .grip'; // leave the system cursor here

export function createCursor() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return { room() {} };
  const el = document.createElement('div');
  el.id = 'cursor';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<i class="ring"></i><i class="dot"></i>';
  document.body.append(el);
  const [ring, dot] = el.children;

  let x = 0, y = 0, over = null, room = false, down = false, raf = 0, shown = false, host = document.body;
  const now = { x: 0, y: 0, w: 32, h: 32, r: 16 };

  const goal = () => {
    if (over?.isConnected) {
      if (over.matches('input, textarea')) return { x, y, w: 3, h: 24, r: 2, kind: 'text' };
      const r = over.getBoundingClientRect();
      if (r.width && r.width < 360 && r.height < 90) { // wrap small controls, leaning slightly to the pointer
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2, pad = 4;
        const tile = over.querySelector(':scope > .tile, :scope > .sk');
        const br = parseFloat(getComputedStyle(tile || over).borderTopLeftRadius) || 8;
        const round = tile && getComputedStyle(tile).borderTopLeftRadius.endsWith('%') ? (br / 100) * r.width : br;
        const w = r.width + pad * 2, h = r.height + pad * 2;
        return { x: cx + (x - cx) * 0.06, y: cy + (y - cy) * 0.06, w, h, r: Math.min(round + pad, h / 2), kind: 'wrap' };
      }
      return { x, y, w: 54, h: 54, r: 27, kind: 'big' };
    }
    return room ? { x, y, w: 54, h: 54, r: 27, kind: 'big' } : { x, y, w: 32, h: 32, r: 16, kind: '' };
  };
  const frame = () => {
    raf = 0;
    const g = goal(), k = calm ? 1 : 0.28;
    let left = 0;
    for (const p of ['x', 'y', 'w', 'h', 'r']) { now[p] += (g[p] - now[p]) * k; left += Math.abs(g[p] - now[p]); }
    const s = down ? 0.86 : 1;
    ring.style.cssText = `width:${now.w}px;height:${now.h}px;border-radius:${now.r}px;transform:translate(${now.x - now.w / 2}px,${now.y - now.h / 2}px) scale(${s})`;
    dot.style.transform = `translate(${x}px,${y}px)`;
    el.dataset.kind = g.kind;
    // Keep following while wrapped, because the dock and windows can move under the pointer.
    if (shown && (left > 0.2 || g.kind === 'wrap')) wake();
  };
  const wake = () => { raf ||= requestAnimationFrame(frame); };
  const show = (v) => {
    if (v === shown) return;
    shown = v;
    if (v) { now.x = x; now.y = y; }
    document.documentElement.classList.toggle('cur', v);
    wake();
  };

  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return show(false);
    x = e.clientX; y = e.clientY;
    const t = e.target instanceof Element ? e.target : document.body;
    // An open image viewer covers the page, so the pointer has to live inside it.
    const h = t.closest('dialog[open]') || document.body;
    if (h !== host) { host = h; h.append(el); }
    over = t.closest(`${TARGET}, input, textarea`);
    show(!t.closest(NATIVE));
    wake();
  }, true);
  addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') { down = true; wake(); } else show(false); }, true);
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { down = false; wake(); }, true);
  document.addEventListener('pointerleave', () => show(false));
  document.addEventListener('pointerover', (e) => { if (e.target.closest?.(NATIVE)) show(false); });
  document.getElementById('lightbox').addEventListener('close', () => { host = document.body; host.append(el); });

  return { room(v) { room = v; wake(); } };
}
