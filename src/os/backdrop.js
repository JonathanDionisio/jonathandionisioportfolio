// Dotted wallpaper behind the room. Dots grow and part around the pointer, and clicks send out a ripple.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const GAP = 34, REACH = 190;

export function createBackdrop(canvas) {
  const c = canvas.getContext('2d');
  let W = 0, H = 0, mx = 0, my = 0, tx = 0, ty = 0, power = 0, want = 0, raf = 0, paused = false, ripples = [];
  const draw = (t) => {
    raf = 0;
    const dark = document.documentElement.dataset.theme === 'dark';
    mx += (tx - mx) * 0.16; my += (ty - my) * 0.16; power += (want - power) * 0.09;
    ripples = ripples.filter((r) => t - r.t < 1300);
    c.clearRect(0, 0, W, H);
    if (power > 0.01) {
      const g = c.createRadialGradient(mx, my, 0, mx, my, 420);
      const tint = dark ? '96,190,214' : '255,240,205';
      g.addColorStop(0, `rgba(${tint},${(dark ? 0.26 : 0.5) * power})`);
      g.addColorStop(1, `rgba(${tint},0)`);
      c.fillStyle = g;
      c.fillRect(mx - 420, my - 420, 840, 840);
    }
    c.fillStyle = dark ? '#a9e3f0' : '#fff6e6';
    for (let gy = GAP / 2; gy < H + GAP; gy += GAP) for (let gx = GAP / 2; gx < W + GAP; gx += GAP) {
      let x = gx, y = gy, k = 0;
      const dx = gx - mx, dy = gy - my, d = Math.hypot(dx, dy);
      if (d < REACH && power > 0.01) {
        const f = 1 - d / REACH;
        k = f * f * (3 - 2 * f) * power;
        x += (dx / (d || 1)) * k * 16; y += (dy / (d || 1)) * k * 16;
      }
      for (const r of ripples) {
        const age = (t - r.t) / 1300, ex = gx - r.x, ey = gy - r.y, e = Math.hypot(ex, ey), off = Math.abs(e - age * 620);
        if (off < 70) { const f = (1 - off / 70) * (1 - age); k = Math.max(k, f); x += (ex / (e || 1)) * f * 12; y += (ey / (e || 1)) * f * 12; }
      }
      c.globalAlpha = (dark ? 0.16 : 0.3) + k * 0.65;
      c.beginPath(); c.arc(x, y, 1.3 + k * 3.6, 0, 6.3); c.fill();
    }
    c.globalAlpha = 1;
    // Stop drawing once everything has settled.
    if (ripples.length || Math.abs(want - power) > 0.01 || Math.hypot(tx - mx, ty - my) > 0.4) wake();
  };
  const wake = () => { if (!paused && !document.hidden) raf ||= requestAnimationFrame(draw); };
  const size = () => {
    const d = Math.min(devicePixelRatio, 1.5);
    W = innerWidth; H = innerHeight;
    canvas.width = W * d; canvas.height = H * d;
    c.setTransform(d, 0, 0, d, 0, 0);
    wake();
  };
  addEventListener('resize', size);
  if (!calm) {
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      if (power < 0.02) { mx = e.clientX; my = e.clientY; }
      tx = e.clientX; ty = e.clientY; want = 1; wake();
    }, true);
    document.addEventListener('pointerleave', () => { want = 0; wake(); });
    addEventListener('pointerdown', (e) => {
      if (!e.target.closest?.('#bg, #desktop, #dock, #phonedock')) return;
      ripples = [...ripples.slice(-3), { x: e.clientX, y: e.clientY, t: performance.now() }];
      wake();
    }, true);
  }
  size();
  return { redraw: wake, setPaused(v) { paused = v; if (!v) wake(); } };
}
