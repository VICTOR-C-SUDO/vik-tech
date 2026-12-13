import * as THREE from 'three';
import { center, LOGO } from './camera-paths.js';
export const mobile = matchMedia('(max-width:760px)').matches;
const V = 0xa855f7;
const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const mat = (o = 0.85) => new THREE.MeshStandardMaterial({ color: 0x15101f, emissive: V, emissiveIntensity: 0.55, roughness: 0.3, metalness: 0.6, transparent: true, opacity: o });
const edges = g => new THREE.LineSegments(new THREE.EdgesGeometry(g), new THREE.LineBasicMaterial({ color: 0xc9a0ff }));
function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; }
const label = (t, s = 1) => {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(canvas(512, 128, (x) => { x.font = '600 60px "Space Grotesk",sans-serif'; x.textAlign = 'center'; x.fillStyle = '#f5f3fa'; x.fillText(t, 256, 84); })), transparent: true, fog: false }));
  sp.scale.set(4 * s, s, 1); return sp;
};
export function drawLogo() {
  return canvas(2000, 500, (x, w, h) => {
    x.font = '700 300px "Space Grotesk",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#e9d5ff'); g.addColorStop(0.5, '#a855f7'); g.addColorStop(1, '#6d3bff');
    x.fillStyle = g; x.fillText('VIK TECH', w / 2, h / 2);
  });
}
export function makeScene(cv, shots) {
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: !mobile, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2));
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x050408); scene.fog = new THREE.FogExp2(0x050408, 0.011);
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 400); scene.add(camera);
  scene.add(new THREE.AmbientLight(0x7a5ae0, 0.8));
  const key = new THREE.PointLight(0xb46cff, 80, 40); key.position.set(0, 2, -3); camera.add(key);
  const spin = [];
  const grid = new THREE.GridHelper(500, 100, 0x6d3bff, 0x2a1850); grid.position.set(0, -3, -80); grid.material.transparent = true; grid.material.opacity = 0.5; scene.add(grid);
  const n = mobile ? 500 : 1400, p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() - 0.5) * 70; p[i * 3 + 1] = (Math.random() - 0.5) * 30; p[i * 3 + 2] = 25 - Math.random() * 190; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(p, 3));
  scene.add(new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xc9a0ff, size: 0.09, transparent: true, opacity: 0.8 })));
  const groups = [], portrait = () => innerWidth / innerHeight < 0.85;
  const set = i => { const g = new THREE.Group(); groups.push(g); g.position.copy(center(i)); scene.add(g); return g; };
  const add = (g, geo, o, f) => { const m = new THREE.Mesh(geo, mat()); m.add(edges(geo)); m.position.set(...o); g.add(m); if (f) spin.push(t => f(m, t)); return m; };
  // 1 About: floating interface panels
  let g = set(1);
  [[-1.8, 1, 0], [1.2, 1.4, -1], [-0.4, -0.3, 1], [2, -0.6, 0.5], [0, 2.4, -2]].forEach((o, k) => add(g, new THREE.BoxGeometry(2.2, 1.4, 0.06), o, (m, t) => { m.position.y = o[1] + Math.sin(t + k) * 0.25; m.rotation.y = Math.sin(t * 0.4 + k) * 0.4; }));
  // 2 Skills: ring of crystals with labels
  g = set(2);
  ['HTML5', 'CSS3', 'JavaScript', 'React', 'Git', 'GitHub', 'Responsive', 'AI-Assisted'].forEach((s, k) => {
    const a = k / 8 * Math.PI * 2, x = Math.cos(a) * 3, z = Math.sin(a) * 3;
    add(g, new THREE.OctahedronGeometry(0.5), [x, 0, z], (m, t) => { m.rotation.y = t + k; });
    const l = label(s, 0.6); l.position.set(x, 0.95, z); g.add(l);
  });
  spin.push(t => { g.rotation.y = t * 0.15; });
  // 3 Services: arc of slabs
  g = set(3);
  for (let k = 0; k < 6; k++) { const a = (k - 2.5) * 0.45; add(g, new THREE.BoxGeometry(1.5, 2.2, 0.1), [Math.sin(a) * 4, Math.sin(k) * 0.3, -Math.cos(a) * 4 + 3], (m, t) => { m.rotation.y = -(k - 2.5) * 0.45 + Math.sin(t + k) * 0.1; }); }
  // 4 Projects: four screens with real previews or honest placeholders
  g = set(4);
  const loader = new THREE.TextureLoader();
  shots.forEach((s, k) => {
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false });
    if (s.src) loader.load(s.src, t => { t.colorSpace = THREE.SRGBColorSpace; m.map = t; m.needsUpdate = true; });
    else m.map = tex(canvas(800, 500, (x, w, h) => { const gr = x.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#1a1030'); gr.addColorStop(1, '#4b1d95'); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.fillStyle = '#f5f3fa'; x.textAlign = 'center'; x.font = '700 56px "Space Grotesk",sans-serif'; x.fillText(s.name, w / 2, h / 2); x.font = '28px "Space Grotesk",sans-serif'; x.fillStyle = '#c9a0ff'; x.fillText('Preview coming soon', w / 2, h / 2 + 50); }));
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.5), m);
    const fr = add(g, new THREE.BoxGeometry(2.55, 1.65, 0.08), [(k - 1.5) * 2.9, 0, 0], (o, t) => { o.position.y = Math.sin(t + k * 1.3) * 0.2; });
    screen.position.z = 0.05; fr.add(screen);
  });
  // 5 Showcase: huge glowing frame inside a ring
  g = set(5);
  add(g, new THREE.TorusGeometry(3, 0.04, 8, 90), [0, 0, 0], (m, t) => { m.rotation.z = t * 0.2; });
  add(g, new THREE.BoxGeometry(3.4, 2.1, 0.08), [0, 0, 0], (m, t) => { m.rotation.y = Math.sin(t * 0.5) * 0.3; });
  // 6 Process: six nodes on a rising line
  g = set(6);
  const pts = [...Array(6)].map((_, k) => new THREE.Vector3((k - 2.5) * 1.5, (k - 2.5) * 0.6, Math.sin(k) * 0.8));
  g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: V })));
  pts.forEach((v, k) => add(g, new THREE.SphereGeometry(0.3, 16, 16), v.toArray(), (m, t) => { m.scale.setScalar(1 + Math.sin(t * 2 - k) * 0.15); }));
  // 7 Why: wireframe core
  g = set(7);
  add(g, new THREE.IcosahedronGeometry(2.4, 1), [0, 0, 0], (m, t) => { m.rotation.set(t * 0.2, t * 0.3, 0); });
  // 8 Contact: portal rings
  g = set(8);
  for (let k = 0; k < 4; k++) add(g, new THREE.TorusGeometry(1.2 + k * 0.35, 0.03, 8, 80), [0, 0, -k * 0.6], (m, t) => { m.rotation.z = t * (0.3 + k * 0.1) * (k % 2 ? -1 : 1); });
  // 10 Logo
  const logoMat = new THREE.MeshBasicMaterial({ map: tex(drawLogo()), transparent: true, fog: false, toneMapped: false });
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(LOGO.w, LOGO.h), logoMat); logo.position.set(0, 0, LOGO.z); scene.add(logo);
  const halo = new THREE.Mesh(new THREE.CircleGeometry(16, 48), new THREE.MeshBasicMaterial({ color: 0x6d3bff, transparent: true, opacity: 0.12, fog: false })); halo.position.set(0, 0, LOGO.z - 1); scene.add(halo);
  return {
    camera, logoMat,
    resize(w, h) { groups.forEach(g => g.scale.setScalar(w / h < 0.85 ? 0.62 : 1)); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); },
    render(t) { spin.forEach(f => f(t)); renderer.render(scene, camera); }
  };
}
