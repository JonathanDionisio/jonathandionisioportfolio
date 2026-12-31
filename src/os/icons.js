// Inline SVG icons. App icons are a white glyph on a colored tile.
const s = (d, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
const f = (d) => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${d}</svg>`;

export const glyph = {
  person: f('<circle cx="12" cy="8" r="4.2"/><path d="M3.8 20.5c.5-4.4 3.8-6.8 8.2-6.8s7.7 2.4 8.2 6.8c.05.500-.3.900-.8.900H4.6c-.5 0-.85-.4-.8-.9z"/>'),
  store: s('<path d="M4 9h16l-1.2 10.2a1.5 1.5 0 0 1-1.5 1.3H6.7a1.5 1.5 0 0 1-1.5-1.3z"/><path d="M8.5 11.5V7.5a3.5 3.5 0 0 1 7 0v4"/>'),
  briefcase: s('<rect x="3" y="7.5" width="18" height="12.5" rx="2.5"/><path d="M8.5 7.5V6a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v1.5M3 13h18M12 12v2.2"/>'),
  layers: s('<path d="m12 3.5 9 4.7-9 4.7-9-4.7z"/><path d="m3.5 12.5 8.5 4.4 8.5-4.4M3.5 16.5 12 20.9l8.5-4.4"/>'),
  photo: s('<rect x="3" y="4.5" width="18" height="15" rx="2.8"/><circle cx="8.5" cy="9.7" r="1.7"/><path d="m3.5 17 5-4.5 3.5 3 4-4.5 4.5 5"/>'),
  terminal: s('<path d="m5 7 5 5-5 5M12.5 17.5H19"/>', 'style="stroke-width:2.2"'),
  doc: s('<path d="M6 3h8l5 5v12a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 20V4.5A1.5 1.5 0 0 1 6.5 3z"/><path d="M14 3v5h5M8.5 12.5h7M8.5 16h7"/>'),
  mail: s('<rect x="3" y="5" width="18" height="14" rx="2.8"/><path d="m3.8 7 8.2 6.3L20.2 7"/>'),
  compass: s('<circle cx="12" cy="12" r="9"/><path d="m15.8 8.2-2.3 5.3-5.3 2.3 2.3-5.3z" fill="currentColor"/>'),
  github: f('<path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.680-.22.680-.48v-1.7c-2.78.600-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.070-.61.070-.61 1 .07 1.53 1.03 1.53 1.03.890 1.53 2.34 1.09 2.91.830.09-.65.350-1.09.630-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.390-1.98 1.03-2.68-.1-.25-.45-1.27.100-2.65 0 0 .84-.27 2.75 1.02a9.56 9.56 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.550 1.38.200 2.4.100 2.65.640.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.93.360.31.680.92.680 1.85v2.75c0 .27.180.58.690.48A10 10 0 0 0 12 2z"/>'),
  linkedin: f('<path d="M5.3 3.5a1.95 1.95 0 1 1 0 3.9 1.95 1.95 0 0 1 0-3.9zM3.6 9h3.4v11.5H3.6zM9.3 9h3.25v1.57h.05c.45-.86 1.56-1.77 3.21-1.77 3.43 0 4.07 2.26 4.07 5.2v6.5h-3.39v-5.76c0-1.37-.03-3.14-1.92-3.14-1.91 0-2.2 1.49-2.2 3.04v5.86H9.3z"/>'),
  search: s('<circle cx="10.8" cy="10.8" r="6.3"/><path d="m15.5 15.5 5 5"/>'),
  sliders: s('<rect x="3" y="4.5" width="18" height="6.2" rx="3.1"/><rect x="3" y="13.3" width="18" height="6.2" rx="3.1"/><circle cx="6.3" cy="7.6" r="1.6" fill="currentColor"/><circle cx="17.7" cy="16.4" r="1.6" fill="currentColor"/>'),
  moon: f('<path d="M20.3 14.6A8.7 8.7 0 0 1 9.4 3.7a.6.600 0 0 0-.8-.7 9.5 9.5 0 1 0 12.4 12.4.600.6 0 0 0-.7-.8z"/>'),
  music: f('<path d="M20 3.4v12.9a3.1 3.1 0 1 1-1.9-2.85V7.6L9.5 9.3v8.9a3.1 3.1 0 1 1-1.9-2.85V6.1c0-.45.320-.84.760-.93l10.5-2.1c.6-.12 1.14.330 1.14.930z"/>'),
  sound: s('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.2 6.5a7.8 7.8 0 0 1 0 11"/>'),
  cube: s('<path d="m12 2.8 8 4.6v9.2l-8 4.6-8-4.6V7.4z"/><path d="m4.2 7.5 7.8 4.5 7.8-4.5M12 12v9"/>'),
  game: s('<path d="M7.5 7h9a5 5 0 0 1 4.9 4l.9 4.7a2.5 2.5 0 0 1-4.4 2L16 15.5H8l-1.9 2.2a2.5 2.5 0 0 1-4.4-2L2.6 11a5 5 0 0 1 4.9-4zM8.5 9.7v3M7 11.2h3"/><circle cx="15.8" cy="11.2" r=".9" fill="currentColor"/>'),
  phone: s('<rect x="6.5" y="2.5" width="11" height="19" rx="2.6"/><path d="M10.5 18.8h3"/>'),
  globe: s('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3.5 6 3.5 9s-.5 6-3.5 9c-3-3-3.5-6-3.5-9S9 6 12 3z"/>'),
  star: f('<path d="m12 2.8 2.8 5.9 6.4.900-4.7 4.5 1.2 6.4L12 17.4l-5.7 3.1 1.2-6.4L2.8 9.6l6.4-.9z"/>'),
  back: s('<path d="m15 5-7 7 7 7"/>', 'style="stroke-width:2.3"'),
  next: s('<path d="m9 5 7 7-7 7"/>', 'style="stroke-width:2.3"'),
  out: s('<path d="M8 6h10v10M18 6 6 18"/>'),
  down: s('<path d="M12 4v11m-4.5-4.5L12 15l4.5-4.5M5 20h14"/>'),
  reload: s('<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3L20 9.4M20 4v5.4h-5.4"/>'),
  call: f('<path d="M6.6 3h2.3c.5 0 .9.300 1 .8l.9 3.5c.1.400 0 .8-.3 1L8.6 9.9a12.5 12.5 0 0 0 5.5 5.5l1.6-1.9c.3-.3.700-.4 1-.3l3.5.900c.5.100.8.500.8 1v2.3A2.6 2.6 0 0 1 18.4 20C10.5 20 4 13.5 4 5.6A2.6 2.6 0 0 1 6.6 3z"/>'),
  fix: s('<path d="M14.5 6.5a4.5 4.5 0 0 1 5.7-1.2l-3 3 .4 2 2 .4 3-3"/><path d="M20.5 8.5a4.5 4.5 0 0 1-6 4.5L8 19.5a2.3 2.3 0 0 1-3.3-3.3L11.3 9.7a4.5 4.5 0 0 1 3.2-3.2"/>'),
  net: s('<rect x="9" y="3" width="6" height="5" rx="1.2"/><rect x="2.5" y="16" width="6" height="5" rx="1.2"/><rect x="15.5" y="16" width="6" height="5" rx="1.2"/><path d="M12 8v4M5.5 16v-4h13v4"/>'),
  pen: s('<path d="m4 20 1.2-4.7L16.5 4a2.1 2.1 0 0 1 3 0l.5.500a2.1 2.1 0 0 1 0 3L8.7 18.8z"/><path d="m14.5 6 3.5 3.5"/>'),
};

export const appIcon = (g, bg, img) =>
  img ? `<span class="tile"><img src="${img}" alt="" draggable="false"></span>`
      : `<span class="tile" style="--tile:${bg}">${glyph[g]}</span>`;
