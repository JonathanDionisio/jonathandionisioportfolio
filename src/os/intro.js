// Opening sequence: the mascot sleeps while things load, wakes up, says hello,
// then the camera pulls back out of the computer screen.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Each line: [text, small text, how long it stays in ms, is the mascot awake]
const LINES = [
  ['Hello', '', 750, false],
  ['Kumusta', '', 750, false],
  ['I’m Jonathan', 'Game and software developer', 1300, true],
];
const LONGEST_WAIT = 9000; // never hold visitors up longer than this

// ready: promise for the room (null if 3D failed). Calls reveal(room, skipped) as the overlay goes away.
export async function playIntro(ready, reveal) {
  const el = document.getElementById('intro'), text = el.querySelector('p');
  let skipped = false, skip;
  const skip$ = new Promise((r) => { skip = () => { skipped = true; r(); }; });
  const wait = (ms) => Promise.race([new Promise((r) => setTimeout(r, ms)), skip$]);
  const onKey = (e) => { if (e.key === 'Tab' || e.metaKey || e.ctrlKey || e.altKey) return; e.preventDefault(); e.stopImmediatePropagation(); skip(); };
  el.addEventListener('click', skip);
  addEventListener('keydown', onKey, true);

  // Opened in a background tab: start when it is actually looked at.
  if (document.hidden) await new Promise((r) => document.addEventListener('visibilitychange', r, { once: true }));

  const greet = async () => {
    for (const [big, small, ms, awake] of calm ? LINES.slice(-1) : LINES) {
      if (skipped) break;
      text.innerHTML = `<b>${big}</b><small>${small}</small>`;
      el.classList.toggle('awake', awake);
      if (!calm) text.animate([{ opacity: 0, transform: 'translateY(12px)', filter: 'blur(6px)' }, { opacity: 1, transform: 'none', filter: 'none' }], { duration: 320, easing: 'ease-out' });
      await wait(ms);
    }
    el.classList.add('awake');
  };
  const loaded = Promise.race([ready, new Promise((r) => setTimeout(r, LONGEST_WAIT, null))]);
  await greet();
  const room = await loaded;
  progress(1);
  removeEventListener('keydown', onKey, true);
  if (!skipped && !calm) { el.classList.add('bare'); await wait(260); } // leave only the mascot, matching the 3D screen
  reveal(room, skipped || calm);
  el.classList.add('done');
  setTimeout(() => el.remove(), 500);
}

export const progress = (v) => { document.querySelector('#intro .load i')?.style.setProperty('scale', `${Math.max(0.04, v)} 1`); };
