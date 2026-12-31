// The 3D room that sits behind the desktop as a live wallpaper.
import * as THREE from 'three';
import { gsap } from 'gsap';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const CENTER = new THREE.Vector3(0, 1.7, 0);
const HOME_DIR = new THREE.Vector3(1, 0.72, 1).normalize();
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

const THEME = {
  light: { wall: 0x2f7f86, wall2: 0x296f78, trim: 0xf6ead6, sun: 0xffe2b8, sunI: 2.6, sky: 0xffe9d2, ground: 0xb56a4a, hemiI: 1.1, lamp: 0, screen: 0.4, env: 0.35 },
  dark: { wall: 0x23485a, wall2: 0x1d3e50, trim: 0x8fa3ad, sun: 0x86a8e8, sunI: 0.75, sky: 0x4d6f96, ground: 0x14202c, hemiI: 0.65, lamp: 26, screen: 7, env: 0.1 },
};

export function createRoom(canvas, { onPick, onHover, onProgress, onReady, label, shots, games, portrait }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(26, 1, 0.5, 200);

  const controls = new OrbitControls(camera, canvas);
  Object.assign(controls, {
    enableDamping: true, dampingFactor: 0.06, enablePan: false, rotateSpeed: 0.55, zoomSpeed: 0.6,
    minPolarAngle: 0.7, maxPolarAngle: 1.45, minAzimuthAngle: 0.12, maxAzimuthAngle: 1.45,
  });
  controls.target.copy(CENTER);

  // ---------- helpers ----------
  const mats = [];
  const mat = (color, roughness = 0.7, metalness = 0, extra = {}) => {
    const m = new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
    mats.push(m);
    return m;
  };
  const add = (parent, geo, material, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const box = (p, w, h, d, m, x, y, z, r = 0.04) =>
    add(p, new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m, x, y, z);
  const cyl = (p, r1, r2, h, m, x, y, z, seg = 32) => add(p, new THREE.CylinderGeometry(r1, r2, h, seg), m, x, y, z);

  // Reports the first batch of textures so the intro can show real progress.
  const manager = new THREE.LoadingManager(() => { onReady?.(); onReady = onProgress = null; }, (_, done, total) => onProgress?.(done / total));
  const loader = new THREE.TextureLoader(manager);
  const aniso = renderer.capabilities.getMaxAnisotropy();
  const tex = (url, aspect) => {
    const t = loader.load(url, () => {
      if (aspect) { // cover-crop into the target aspect ratio
        const a = t.image.width / t.image.height;
        if (a > aspect) { t.repeat.set(aspect / a, 1); t.offset.set((1 - aspect / a) / 2, 0); }
        else { t.repeat.set(1, a / aspect); t.offset.set(0, (1 - a / aspect) / 2); }
      }
      dirty = true;
    });
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = aniso;
    return t;
  };
  const drawn = (w, h, paint) => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    paint(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = aniso;
    return t;
  };
  // A plane that cycles through images, like a slideshow on a screen.
  const screen = (parent, w, h, urls, every, x, y, z) => {
    const m = new THREE.MeshBasicMaterial({ map: tex(urls[0], w / h), toneMapped: false });
    const mesh = add(parent, new THREE.PlaneGeometry(w, h), m, x, y, z);
    mesh.castShadow = false;
    const cache = [m.map];
    let i = 0;
    setInterval(() => {
      if (document.hidden || paused || m.userData.hold) return;
      i = (i + 1) % urls.length;
      cache[i] ??= tex(urls[i], w / h);
      const next = cache[i];
      const show = () => { m.map = next; dirty = true; };
      if (next.image) show(); else setTimeout(show, 900);
    }, every);
    return mesh;
  };

  const picks = [];
  const pick = (group, type, text, normal, dist) => {
    group.userData = { type, text, normal: new THREE.Vector3(...normal).normalize(), dist };
    picks.push(group);
    scene.add(group);
    return group;
  };
  let dirty = true;
  let paused = false;

  // ---------- shell ----------
  const wallMat = mat(THEME.light.wall, 0.92);
  const wallMat2 = mat(THEME.light.wall2, 0.92);
  const trimMat = mat(THEME.light.trim, 0.6);
  const room = new THREE.Group();
  scene.add(room);
  box(room, 8.5, 0.4, 8.5, mat(0x7a4a32, 0.8), 0, -0.2, 0, 0.12);
  const floorTex = tex('/media/floor.webp');
  const floor = add(room, new THREE.PlaneGeometry(8.1, 8.1), mat(0xffffff, 0.55, 0, { map: floorTex }), 0.12, 0.005, 0.12);
  floor.rotation.x = -Math.PI / 2;
  floor.castShadow = false;
  box(room, 8.5, 5, 0.26, wallMat, 0, 2.5, -4.12, 0.08);
  box(room, 0.26, 5, 8.24, wallMat2, -4.12, 2.5, 0.13, 0.08);
  box(room, 8, 0.24, 0.07, trimMat, 0.1, 0.14, -3.96, 0.02);
  box(room, 0.07, 0.24, 8, trimMat, -3.96, 0.14, 0.13, 0.02);

  // rug
  const rug = cyl(room, 1.75, 1.75, 0.04, mat(0xf0c987, 1), 0.7, 0.03, 0.75, 64);
  rug.castShadow = false;
  cyl(room, 1.42, 1.42, 0.045, mat(0xdf7b55, 1), 0.7, 0.032, 0.75, 64).castShadow = false;
  cyl(room, 1.05, 1.05, 0.05, mat(0xf0c987, 1), 0.7, 0.034, 0.75, 64).castShadow = false;

  // window with a sky that follows the theme
  const sky = (night) => drawn(256, 320, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    (night ? ['#081426', '#17395a', '#3a6c86'] : ['#6fb7e6', '#bfe3ee', '#ffe3b5']).forEach((k, i) => g.addColorStop(i / 2, k));
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    if (night) {
      c.fillStyle = '#fff';
      for (let i = 0; i < 46; i++) { c.globalAlpha = 0.3 + ((i * 37) % 70) / 100; c.fillRect((i * 83) % w, (i * 47) % 210, 2, 2); }
      c.globalAlpha = 1; c.fillStyle = '#fdf3d0'; c.beginPath(); c.arc(180, 70, 22, 0, 7); c.fill();
    } else {
      c.fillStyle = '#fff'; c.globalAlpha = 0.9;
      [[70, 90, 1], [180, 140, 0.8]].forEach(([x, y, k]) => { c.beginPath(); c.arc(x, y, 20 * k, 0, 7); c.arc(x + 24 * k, y - 10 * k, 26 * k, 0, 7); c.arc(x + 52 * k, y, 20 * k, 0, 7); c.fill(); });
      c.globalAlpha = 1;
    }
    c.fillStyle = night ? '#0c2233' : '#5a9a86';
    for (let i = 0; i < 9; i++) { const bh = 30 + ((i * 53) % 60); c.fillRect(i * 30 - 4, h - bh, 28, bh); }
    c.fillStyle = night ? '#ffd27a' : '#d9efe0';
    for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) if ((i * 7 + j * 5) % 3) c.fillRect(i * 30 + 4 + (j % 2) * 9, h - 24 + j * 8, 4, 4);
  });
  const skyDay = sky(false), skyNight = sky(true);
  const win = new THREE.Group();
  win.position.set(2.5, 2.85, -3.97);
  room.add(win);
  const skyMat = new THREE.MeshBasicMaterial({ map: skyDay, toneMapped: false });
  add(win, new THREE.PlaneGeometry(1.7, 2.1), skyMat, 0, 0, 0.03).castShadow = false;
  for (const x of [-0.9, 0, 0.9]) box(win, x ? 0.12 : 0.05, 2.3, 0.14, trimMat, x, 0, 0.04, 0.02);
  for (const y of [-1.1, 0, 1.1]) box(win, 1.9, y ? 0.12 : 0.05, 0.14, trimMat, 0, y, 0.04, 0.02);
  box(win, 2.15, 0.08, 0.34, trimMat, 0, -1.18, 0.14, 0.02);

  // ---------- desk ----------
  const wood = mat(0xd9a066, 0.55);
  const white = mat(0xf4efe6, 0.45);
  const black = mat(0x23262c, 0.45, 0.2);
  const alu = mat(0xd5d9de, 0.28, 0.85);
  const desk = new THREE.Group();
  desk.position.set(-0.75, 0, -2.75);
  scene.add(desk);
  box(desk, 4.5, 0.13, 1.7, wood, 0, 1.6, 0, 0.05);
  for (const x of [-2.05, 2.05]) for (const z of [-0.65, 0.65]) box(desk, 0.11, 1.55, 0.11, white, x, 0.78, z, 0.03);
  box(desk, 1.05, 0.95, 1.35, white, -1.35, 1.05, 0, 0.05);
  for (const y of [0.82, 1.28]) { box(desk, 0.94, 0.4, 0.04, mat(0xe9e1d3, 0.5), -1.35, y, 0.68, 0.02); box(desk, 0.3, 0.035, 0.04, wood, -1.35, y + 0.08, 0.72, 0.015); }
  box(desk, 2.2, 0.015, 0.85, mat(0x3b4a57, 0.95), 0.25, 1.672, 0.33, 0.006);

  // all-in-one computer: Projects
  const mac = pick(new THREE.Group(), 'projects', 'Projects', [0.25, 0.12, 1], 8.5);
  mac.position.set(-0.55, 1.67, -2.95);
  box(mac, 2.15, 1.36, 0.07, alu, 0, 1.12, 0, 0.035);
  box(mac, 2.07, 1.17, 0.02, black, 0, 1.18, 0.035, 0.01);
  const macScreen = screen(mac, 1.95, 1.06, shots, 4200, 0, 1.18, 0.05);
  box(mac, 0.5, 0.62, 0.05, alu, 0, 0.32, -0.12, 0.02).rotation.x = -0.18;
  box(mac, 0.66, 0.03, 0.5, alu, 0, 0.015, 0, 0.012);
  // keyboard and mouse
  const kb = new THREE.Group();
  kb.position.set(-0.6, 1.7, -2.28);
  scene.add(kb);
  box(kb, 1.12, 0.035, 0.36, alu, 0, 0, 0, 0.015);
  const keyGeo = new RoundedBoxGeometry(0.066, 0.025, 0.062, 2, 0.01);
  const keys = new THREE.InstancedMesh(keyGeo, white, 56);
  const mtx = new THREE.Matrix4();
  for (let i = 0; i < 56; i++) keys.setMatrixAt(i, mtx.makeTranslation(-0.5 + (i % 14) * 0.077, 0.026, -0.115 + Math.floor(i / 14) * 0.077));
  kb.add(keys);
  box(kb, 0.15, 0.05, 0.25, white, 0.8, 0.01, 0.02, 0.024);
  // mug
  const mug = new THREE.Group();
  mug.position.set(-2.0, 1.67, -2.3);
  scene.add(mug);
  cyl(mug, 0.1, 0.09, 0.22, mat(0xdf5f45, 0.4), 0, 0.11, 0);
  cyl(mug, 0.085, 0.085, 0.01, mat(0x3a2015, 0.3), 0, 0.217, 0);
  add(mug, new THREE.TorusGeometry(0.06, 0.016, 10, 24), mat(0xdf5f45, 0.4), 0.11, 0.11, 0);

  // speaker: music
  const speaker = pick(new THREE.Group(), 'music', 'Play music', [0.4, 0.2, 1], 8);
  speaker.position.set(0.98, 1.67, -2.95);
  box(speaker, 0.36, 0.62, 0.36, black, 0, 0.31, 0, 0.05);
  for (const [y, r] of [[0.43, 0.075], [0.2, 0.125]]) {
    const c = cyl(speaker, r, r, 0.03, mat(0xf2b04a, 0.5), 0, y, 0.18);
    c.rotation.x = Math.PI / 2;
    const d = cyl(speaker, r * 0.45, r * 0.45, 0.04, black, 0, y, 0.185);
    d.rotation.x = Math.PI / 2;
  }

  // lamp: appearance
  const lamp = pick(new THREE.Group(), 'theme', 'Day or night', [0.5, 0.2, 1], 8.5);
  lamp.position.set(-2.55, 1.67, -3.1);
  const lampMat = mat(0xf2b04a, 0.4, 0.1);
  cyl(lamp, 0.19, 0.21, 0.05, lampMat, 0, 0.025, 0);
  const a1 = cyl(lamp, 0.02, 0.02, 0.75, lampMat, -0.1, 0.4, 0); a1.rotation.z = 0.28;
  const a2 = cyl(lamp, 0.02, 0.02, 0.62, lampMat, 0.03, 0.96, 0); a2.rotation.z = -0.85;
  const shade = cyl(lamp, 0.08, 0.23, 0.26, lampMat, 0.33, 1.08, 0); shade.rotation.z = 0.35;
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfff0cf, toneMapped: false });
  const bulb = add(lamp, new THREE.SphereGeometry(0.075, 16, 12), bulbMat, 0.37, 0.98, 0); bulb.castShadow = false;
  const lampHit = box(lamp, 0.8, 1.35, 0.5, new THREE.MeshBasicMaterial({ visible: false }), 0.12, 0.65, 0); // easier to hover and tap
  lampHit.castShadow = lampHit.receiveShadow = false;
  const lampLight = new THREE.PointLight(0xffb765, 0, 9, 1.7);
  lampLight.position.set(-2.05, 2.5, -2.6);
  scene.add(lampLight);

  // shelf above the desk: Skills
  const shelf = pick(new THREE.Group(), 'skills', 'Skills', [0.2, 0.15, 1], 9);
  shelf.position.set(-1.0, 3.95, -3.68);
  box(shelf, 3.1, 0.09, 0.55, wood, 0, 0, 0, 0.03);
  const bookColors = [0xdf5f45, 0xf2b04a, 0xf4efe6, 0x274c5e, 0xe98a5b, 0x8fc1b5, 0xf4efe6, 0xc94f5c, 0x274c5e, 0xf2b04a];
  let bx = -1.42;
  bookColors.forEach((c, i) => {
    const w = 0.1 + ((i * 7) % 5) * 0.018, h = 0.5 + ((i * 11) % 6) * 0.035;
    const b = box(shelf, w, h, 0.36, mat(c, 0.75), bx + w / 2, 0.045 + h / 2, 0.02, 0.012);
    box(shelf, w * 1.01, 0.03, 0.362, mat(0xffffff, 0.8), bx + w / 2, 0.045 + h * 0.78, 0.02, 0.004);
    if (i === 9) { b.rotation.z = -0.16; b.position.x += 0.07; }
    bx += w + 0.012;
  });
  // game controller and a trailing plant on the shelf
  const pad = new THREE.Group();
  pad.position.set(0.55, 0.13, 0.05);
  shelf.add(pad);
  box(pad, 0.5, 0.13, 0.24, white, 0, 0.04, 0, 0.06);
  for (const s of [-1, 1]) { const g = add(pad, new THREE.CapsuleGeometry(0.075, 0.14, 6, 14), white, s * 0.2, -0.0, 0.1); g.rotation.x = 1.2; cyl(pad, 0.04, 0.04, 0.05, black, s * 0.1, 0.12, 0.05); }
  const leaf = mat(0x5d9b57, 0.8);
  cyl(shelf, 0.15, 0.11, 0.24, mat(0xf4efe6, 0.6), 1.22, 0.165, 0);
  for (let i = 0; i < 13; i++) { const a = i * 2.4, r = 0.05 + (i % 4) * 0.045; const l = add(shelf, new THREE.SphereGeometry(0.085, 10, 8), leaf, 1.22 + Math.cos(a) * r, 0.34 + (i % 3) * 0.06, Math.sin(a) * r); l.scale.set(1, 0.6, 1); }

  // PC tower: Terminal
  const pc = pick(new THREE.Group(), 'terminal', 'Terminal', [0.6, 0.2, 1], 8.5);
  pc.position.set(2.25, 0, -3.0);
  box(pc, 0.68, 1.45, 1.25, white, 0, 0.76, 0, 0.06);
  box(pc, 0.02, 1.22, 1.0, mat(0x10161c, 0.12, 0.2), 0.345, 0.78, -0.03, 0.008);
  const fans = [0x46d3c0, 0xf2b04a, 0xf0705a].map((c, i) => {
    const m = new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
    const f = add(pc, new THREE.TorusGeometry(0.135, 0.018, 8, 36), m, 0, 0.36 + i * 0.4, 0.635); f.castShadow = false;
    const g = add(pc, new THREE.TorusGeometry(0.135, 0.018, 8, 36), m, 0.365, 0.36 + i * 0.4, 0.2); g.rotation.y = Math.PI / 2; g.castShadow = false;
    return f;
  });

  // chair
  const chair = new THREE.Group();
  chair.position.set(0.15, 0, -0.75);
  chair.rotation.y = 0.55;
  scene.add(chair);
  const fabric = mat(0xe07a52, 0.9);
  box(chair, 0.98, 0.17, 0.95, fabric, 0, 0.98, 0, 0.08);
  const back = box(chair, 0.92, 1.05, 0.15, fabric, 0, 1.68, 0.47, 0.07); back.rotation.x = 0.12;
  box(chair, 0.1, 0.55, 0.06, black, 0, 1.2, 0.54, 0.02);
  cyl(chair, 0.045, 0.045, 0.72, alu, 0, 0.55, 0);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2, leg = box(chair, 0.5, 0.055, 0.08, black, Math.cos(a) * 0.25, 0.17, -Math.sin(a) * 0.25, 0.02);
    leg.rotation.y = a;
    add(chair, new THREE.SphereGeometry(0.065, 12, 10), black, Math.cos(a) * 0.48, 0.07, -Math.sin(a) * 0.48);
  }

  // ---------- left wall ----------
  // portrait: About
  const frame = pick(new THREE.Group(), 'about', 'About me', [1, 0.1, 0.3], 8.5);
  frame.position.set(-3.93, 3.15, -1.35);
  frame.rotation.y = Math.PI / 2;
  box(frame, 1.34, 1.66, 0.09, wood, 0, 0, 0, 0.03);
  box(frame, 1.2, 1.52, 0.02, white, 0, 0, 0.042, 0.005);
  const face = add(frame, new THREE.PlaneGeometry(1.0, 1.3), mat(0xffffff, 0.8, 0, { map: tex(portrait, 1 / 1.3) }), 0, 0, 0.056);
  face.castShadow = false;

  // pinned photos
  const board = pick(new THREE.Group(), 'photos', 'Photos', [1, 0.1, 0.35], 8.5);
  board.position.set(-3.95, 3.2, 0.85);
  board.rotation.y = Math.PI / 2;
  [['nugradgroup', -0.62, 0.32, 0.06], ['concentrixwork', 0.12, 0.4, -0.05], ['nexgroup2', -0.45, -0.52, -0.04], ['nugroup', 0.34, -0.44, 0.07]].forEach(([n, x, y, r]) => {
    const p = new THREE.Group();
    p.position.set(x, y, 0.02); p.rotation.z = r;
    board.add(p);
    box(p, 0.66, 0.78, 0.02, white, 0, 0, 0, 0.005);
    add(p, new THREE.PlaneGeometry(0.56, 0.56), mat(0xffffff, 0.8, 0, { map: tex(`/media/photos/${n}.webp`, 1) }), 0, 0.055, 0.012).castShadow = false;
    add(p, new THREE.SphereGeometry(0.035, 12, 10), mat(0xdf5f45, 0.4), 0, 0.35, 0.03);
  });

  // arcade cabinet: Games
  const arcade = pick(new THREE.Group(), 'games', 'Play my games', [1, 0.22, 0.45], 9.5);
  arcade.position.set(-3.3, 0, 2.55);
  arcade.rotation.y = Math.PI / 2;
  const side = new THREE.Shape();
  [[-0.6, 0], [0.5, 0], [0.5, 1.02], [0.72, 1.12], [0.72, 1.24], [0.24, 1.4], [0.1, 2.22], [0.42, 2.4], [0.42, 2.78], [-0.6, 2.78]].forEach(([x, y], i) => (i ? side.lineTo(x, y) : side.moveTo(x, y)));
  const body = (depth, bevel) => { const g = new THREE.ExtrudeGeometry(side, { depth, bevelEnabled: bevel, bevelSize: 0.03, bevelThickness: 0.02, bevelSegments: 3 }); g.rotateY(-Math.PI / 2); return g; };
  const cabA = mat(0xdf5f45, 0.45), cabB = mat(0x1f2a35, 0.6);
  add(arcade, body(0.08, true), cabA, 0.68, 0.02, 0);
  add(arcade, body(0.08, true), cabA, -0.6, 0.02, 0);
  const core = add(arcade, body(1.16, false), cabB, 0.58, 0.02, 0); core.scale.set(1, 0.985, 0.95);
  const tilt = new THREE.Group();
  tilt.position.set(0, 1.83, 0.205); tilt.rotation.x = -0.17;
  arcade.add(tilt);
  box(tilt, 1.12, 0.78, 0.03, black, 0, 0, 0, 0.01);
  screen(tilt, 1.0, 0.64, games, 3100, 0, 0, 0.02);
  const marquee = drawn(512, 150, (c, w, h) => {
    c.fillStyle = '#f7c65b'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#c33d2c'; c.font = '900 92px "Inter Variable", system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ARCADE', w / 2, h / 2 + 6);
  });
  add(arcade, new THREE.PlaneGeometry(1.12, 0.33), new THREE.MeshBasicMaterial({ map: marquee, toneMapped: false }), 0, 2.61, 0.435).castShadow = false;
  const deck = new THREE.Group();
  deck.position.set(0, 1.35, 0.49); deck.rotation.x = 0.32;
  arcade.add(deck);
  cyl(deck, 0.02, 0.02, 0.2, alu, -0.32, 0.1, 0);
  add(deck, new THREE.SphereGeometry(0.06, 18, 14), cabA, -0.32, 0.22, 0);
  [[0.08, 0x46d3c0], [0.25, 0xf2b04a], [0.42, 0xf4efe6]].forEach(([x, c], i) => cyl(deck, 0.055, 0.055, 0.05, mat(c, 0.35), x, 0.02, i === 1 ? -0.04 : 0.02));
  box(arcade, 0.5, 0.5, 0.03, black, 0, 0.55, 0.49, 0.02);
  for (const x of [-0.1, 0.1]) box(arcade, 0.05, 0.14, 0.03, mat(0xf0705a, 0.4, 0, { emissive: 0xf0705a, emissiveIntensity: 0.7 }), x, 0.6, 0.505, 0.01);
  const arcadeLight = new THREE.PointLight(0xff8a5c, 0, 5, 2);
  arcadeLight.position.set(-2.1, 1.8, 2.55);
  scene.add(arcadeLight);
  const macLight = new THREE.PointLight(0x8fd8ff, 0, 6, 2);
  macLight.position.set(-0.5, 2.8, -1.9);
  scene.add(macLight);

  // cactus: easter egg
  const cactus = pick(new THREE.Group(), 'cactus', '???', [1, 0.3, 1], 9);
  cactus.position.set(3.2, 0, 2.6);
  const green = mat(0x4f9a63, 0.75);
  cyl(cactus, 0.4, 0.3, 0.52, mat(0xf4efe6, 0.6), 0, 0.27, 0);
  cyl(cactus, 0.35, 0.35, 0.03, mat(0x4a3022, 1), 0, 0.53, 0);
  add(cactus, new THREE.CapsuleGeometry(0.23, 0.95, 8, 20), green, 0, 1.12, 0);
  const arm = (x, y, up) => {
    const j = add(cactus, new THREE.CapsuleGeometry(0.1, 0.2, 6, 14), green, x * 0.62, y, 0); j.rotation.z = Math.PI / 2;
    add(cactus, new THREE.CapsuleGeometry(0.1, up, 6, 14), green, x, y + up / 2, 0);
  };
  arm(0.42, 1.0, 0.36); arm(-0.42, 1.2, 0.28);
  for (let i = 0; i < 6; i++) { const a = i * 1.05; const p = add(cactus, new THREE.SphereGeometry(0.06, 10, 8), mat(0xf0705a, 0.6), Math.cos(a) * 0.07, 1.86, Math.sin(a) * 0.07); p.scale.y = 0.7; }

  // ---------- light ----------
  const hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 1);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffffff, 2);
  sun.position.set(7, 11, 6.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -7.5, right: 7.5, top: 7.5, bottom: -7.5, near: 1, far: 30 });
  sun.shadow.normalBias = 0.035;
  sun.shadow.bias = -0.0002;
  sun.shadow.radius = 5;
  scene.add(sun);

  function setTheme(name, instant) {
    const t = THEME[name], duration = instant || calm ? 0 : 1.1;
    skyMat.map = name === 'dark' ? skyNight : skyDay;
    const color = (target, hex) => { const c = new THREE.Color(hex); gsap.to(target, { r: c.r, g: c.g, b: c.b, duration }); };
    color(wallMat.color, t.wall); color(wallMat2.color, t.wall2); color(trimMat.color, t.trim);
    color(sun.color, t.sun); color(hemi.color, t.sky); color(hemi.groundColor, t.ground);
    gsap.to(sun, { intensity: t.sunI, duration });
    gsap.to(hemi, { intensity: t.hemiI, duration });
    gsap.to(lampLight, { intensity: t.lamp, duration });
    gsap.to([arcadeLight, macLight], { intensity: t.screen, duration });
    mats.forEach((m) => gsap.to(m, { envMapIntensity: t.env, duration }));
    bulbMat.color.set(name === 'dark' ? 0xfff0cf : 0xd9c7a2);
  }

  // ---------- cat ----------
  let cat = null, catLoading = null, catSpin = null;
  const catAudio = new Audio();
  catAudio.preload = 'none';
  catAudio.src = '/audio/cataudio.mp3';
  catAudio.volume = 0.5;
  catAudio.addEventListener('ended', () => { catSpin?.kill(); catSpin = null; });
  async function toggleCat() {
    if (cat) {
      const old = cat;
      cat = null;
      catSpin?.kill(); catSpin = null; catAudio.pause();
      picks.splice(picks.indexOf(old), 1);
      gsap.to(old.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.35, ease: 'back.in(1.7)', onComplete: () => scene.remove(old) });
      return false;
    }
    catLoading ??= new GLTFLoader().loadAsync('/3dmodels/cat/scene.gltf');
    const model = (await catLoading).scene;
    if (cat) return true;
    model.scale.setScalar(2.7);
    model.position.set(0, 0, 0);
    model.updateMatrixWorld(true);
    model.position.y = -new THREE.Box3().setFromObject(model).min.y;
    model.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
    cat = new THREE.Group();
    cat.add(model);
    cat.position.set(0.1, 0.05, 1.9);
    cat.rotation.y = 0.6;
    pick(cat, 'cat', 'uiia?', [1, 0.3, 1], 8);
    if (!calm) gsap.from(cat.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.7, ease: 'back.out(1.8)' });
    return true;
  }
  function spinCat() {
    if (!cat) return;
    catSpin?.kill();
    if (!calm) catSpin = gsap.to(cat.rotation, { y: '+=' + Math.PI * 2, duration: 0.9, ease: 'none', repeat: -1 });
    catAudio.currentTime = 0;
    catAudio.play().catch(() => setTimeout(() => { catSpin?.kill(); catSpin = null; }, 3000));
  }

  // ---------- camera ----------
  let lastW = 0, lastH = 0;
  let homeDist = 28, focused = null, flight = null;
  const homePos = () => CENTER.clone().addScaledVector(HOME_DIR, homeDist);
  function fly(pos, target, duration = 1.3) {
    flight?.kill();
    controls.enabled = false;
    const from = camera.position.clone(), t0 = controls.target.clone(), k = { v: 0 };
    const step = () => { camera.position.lerpVectors(from, pos, k.v); controls.target.lerpVectors(t0, target, k.v); camera.lookAt(controls.target); };
    const done = () => { controls.enabled = !focused; flight = null; };
    if (calm) { k.v = 1; step(); return done(); }
    flight = gsap.to(k, { v: 1, duration, ease: 'power3.inOut', onUpdate: step, onComplete: done });
  }
  function focus(type) {
    const obj = picks.find((p) => p.userData.type === type);
    if (!obj) return home();
    if (focused === type) return;
    focused = type;
    const c = new THREE.Box3().setFromObject(obj).getCenter(new THREE.Vector3());
    const wide = Math.max(1, 1.3 / camera.aspect);
    fly(c.clone().addScaledVector(obj.userData.normal, obj.userData.dist * wide), c);
  }
  function home() {
    if (!focused) return;
    focused = null;
    fly(homePos(), CENTER);
  }
  // Start with the computer screen filling the view, showing the same picture as the intro overlay.
  async function introStart() {
    focused = 'intro';
    flight?.kill(); flight = null;
    controls.enabled = false;
    scene.rotation.set(0, 0, 0);
    if (innerWidth <= 760) { // the phone room is only part of the page, so begin with a simple close-up
      camera.position.copy(CENTER).addScaledVector(new THREE.Vector3(0.35, 0.5, 1).normalize(), homeDist * 0.55);
      controls.target.copy(CENTER); camera.lookAt(CENTER);
      return;
    }
    const seen = Math.min(1.06, 1.95 / camera.aspect) * 0.97; // height of screen that is in view
    const at = mac.localToWorld(new THREE.Vector3(0, 1.18, 0.05));
    camera.position.copy(at); camera.position.z += seen / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    controls.target.copy(at); camera.lookAt(at);
    const img = new Image();
    img.src = '/TKpfp.png';
    await img.decode().catch(() => {});
    const m = macScreen.material;
    m.userData.hold = true;
    m.userData.shots = m.map;
    m.map = drawn(1950, 1060, (c, w, h) => {
      c.fillStyle = '#10202b'; c.fillRect(0, 0, w, h);
      const s = 0.22 * seen * 1000, x = (w - s) / 2, y = (h - s) / 2;
      c.beginPath(); c.roundRect(x, y, s, s, s * 0.235); c.fillStyle = '#f6ead6'; c.fill(); c.clip();
      const iw = s * 0.9, ih = iw * (292 / 298), iy = y + s - ih;
      if (img.naturalWidth) c.drawImage(img, x, iy, iw, ih);
      c.fillStyle = '#cdf05a';
      for (const l of [0.154, 0.51]) c.fillRect(x + iw * l, iy + ih * 0.24, iw * 0.2, ih * 0.18);
    });
    renderer.render(scene, camera);
  }
  function introEnd(skip) {
    const m = macScreen.material;
    const wake = () => { if (m.userData.shots) { m.map.dispose(); m.map = m.userData.shots; delete m.userData.shots; } m.userData.hold = false; };
    focused = null;
    if (skip) { wake(); camera.position.copy(homePos()); controls.target.copy(CENTER); camera.lookAt(CENTER); controls.enabled = true; return; }
    setTimeout(wake, 1300);
    fly(homePos(), CENTER, 2.6);
  }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const phone = innerWidth <= 760;
    homeDist = Math.max((phone ? 10.6 : 14.2) / 2 / half, (phone ? 12.9 : 18) / 2 / half / camera.aspect);
    controls.minDistance = homeDist * 0.45;
    controls.maxDistance = homeDist * 1.25;
    if (!focused && (!flight || w !== lastW || h !== lastH)) { flight?.kill(); flight = null; controls.enabled = true; camera.position.copy(homePos()); controls.target.copy(CENTER); }
    lastW = w; lastH = h;
  }
  new ResizeObserver(resize).observe(canvas);
  controls.enableZoom = innerWidth > 760;

  // ---------- pointer ----------
  // The room leans toward the pointer, and a soft light follows it across the surfaces.
  const lean = { x: 0, y: 0 }, glow = new THREE.PointLight(0xffd9a0, 0, 4.5, 1.6), glowAt = new THREE.Vector3(0, 2, 0);
  let glowOn = 0;
  scene.add(glow);
  if (!calm) {
    addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { lean.x = (e.clientX / innerWidth) * 2 - 1; lean.y = (e.clientY / innerHeight) * 2 - 1; } }, true);
    document.addEventListener('pointerleave', () => { lean.x = lean.y = 0; });
  }
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  let hot = null, down = null;
  const hit = (e) => {
    const r = canvas.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    const first = ray.intersectObjects(scene.children, true)[0];
    glowOn = first && !calm ? 1 : 0;
    if (first) scene.worldToLocal(glowAt.copy(first.point).addScaledVector(ray.ray.direction, -0.9));
    let o = first?.object;
    while (o && !o.userData.type) o = o.parent;
    return o || null;
  };
  const setHot = (o, e) => {
    if (o !== hot) {
      if (hot && !calm) gsap.to(hot.scale, { x: 1, y: 1, z: 1, duration: 0.25 });
      if (o && !calm) gsap.to(o.scale, { x: 1.045, y: 1.045, z: 1.045, duration: 0.35, ease: 'back.out(3)' });
      hot = o;
      onHover?.(!!o);
      canvas.style.cursor = o ? 'pointer' : 'grab';
    }
    label(o ? o.userData.text : null, e);
  };
  canvas.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && !e.buttons) setHot(hit(e), e); });
  canvas.addEventListener('pointerleave', () => { setHot(null); glowOn = 0; });
  canvas.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
  canvas.addEventListener('pointerup', (e) => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
    const o = hit(e);
    if (!o) return;
    setHot(null);
    if (o.userData.type === 'cat') spinCat();
    else if (o.userData.type === 'cactus') toggleCat();
    else onPick(o.userData.type, { x: e.clientX, y: e.clientY });
  });

  // ---------- loop ----------
  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    if (paused || document.hidden) return;
    const t = clock.getElapsedTime();
    if (!calm) fans.forEach((f, i) => f.material.color.setHSL((t * 0.05 + i * 0.12) % 1, 0.7, 0.6));
    if (!flight && !focused) controls.update();
    const amt = focused === 'intro' ? 0 : focused ? 0.35 : 1;
    scene.rotation.y += (lean.x * 0.075 * amt - scene.rotation.y) * 0.06;
    scene.rotation.x += (lean.y * 0.028 * amt - scene.rotation.x) * 0.06;
    scene.rotation.z += (-lean.y * 0.028 * amt - scene.rotation.z) * 0.06;
    glow.position.lerp(glowAt, 0.16);
    glow.intensity += (glowOn * (skyMat.map === skyNight ? 9 : 4) - glow.intensity) * 0.1;
    renderer.render(scene, camera);
    if (dirty) { dirty = false; canvas.classList.add('ready'); }
  });
  resize();

  return { introStart, introEnd, setTheme, focus, home, toggleCat, spinCat, hasCat: () => !!cat, setPaused: (v) => { paused = v; }, setSpeaker: (on) => { speaker.userData.text = on ? 'Pause music' : 'Play music'; } };
}
