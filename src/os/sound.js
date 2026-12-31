// Hover sound: the first click of cubehover.mp3, trimmed so it plays with no delay.
const VOLUME = 0.22;
let ctx = null, buf = null, start = 0, last = 0;

// Browsers keep audio locked until the first click or key press.
export function unlock() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  ctx = new AudioContext();
  fetch('/audio/cubehover.mp3').then((r) => r.arrayBuffer()).then((d) => ctx.decodeAudioData(d)).then((b) => {
    const x = b.getChannelData(0);
    start = Math.max(0, x.findIndex((v) => Math.abs(v) > 0.08) / b.sampleRate - 0.002);
    buf = b;
  }).catch((err) => console.warn('No hover sound:', err));
}

export function hoverSound(rate = 1) {
  if (!buf || ctx.state !== 'running' || ctx.currentTime - last < 0.045) return false;
  last = ctx.currentTime;
  const src = ctx.createBufferSource(), gain = ctx.createGain();
  src.buffer = buf;
  src.playbackRate.value = rate;
  gain.gain.setValueAtTime(VOLUME, last);
  gain.gain.exponentialRampToValueAtTime(0.001, last + 0.08);
  src.connect(gain).connect(ctx.destination);
  src.start(last, start, 0.09 * rate);
  return true;
}
