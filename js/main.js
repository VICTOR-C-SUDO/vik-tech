import { makeScene, drawLogo } from './scene.js';
import { buildPaths } from './camera-paths.js';
import { initScroll } from './scroll.js';
import { initUI } from './ui.js';
const root = document.documentElement, cv = document.getElementById('gl');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
(async () => {
  const gl = (() => { try { return !!(cv.getContext('webgl2') || cv.getContext('webgl')); } catch { return false; } })();
  if (!gl) return root.classList.add('nogl');
  try { await Promise.race([document.fonts.load('700 120px "Space Grotesk"'), new Promise(r => setTimeout(r, 1500))]); } catch {}
  document.getElementById('logoImg').src = drawLogo().toDataURL();
  const stops = [...document.querySelectorAll('.stop')];
  const shots = [...document.querySelectorAll('.shot')].map(e => ({ name: e.dataset.name, src: e.dataset.src }));
  const S = makeScene(cv, shots), scroll = initScroll(stops), ui = initUI(stops, scroll, S.logoMat, calm);
  let paths, t = scroll.target, last = 0;
  let W = 0, H = 0;
  const resize = () => {
    // Mobile browsers fire resize when the address bar hides; skip those small height-only changes.
    const barOnly = innerWidth === W && Math.abs(innerHeight - H) < 160 && matchMedia('(pointer:coarse)').matches;
    if (!barOnly) { W = innerWidth; H = innerHeight; S.resize(W, H); paths = buildPaths(W / H, S.camera.fov); }
    scroll.measure();
  };
  addEventListener('resize', resize); resize(); root.classList.add('gl');
  (function frame(ms) {
    const dt = Math.min(0.1, (ms - last) / 1000); last = ms;
    t += (scroll.target - t) * (calm ? 1 : 1 - Math.exp(-dt * 5));
    S.camera.position.copy(paths.pos.getPoint(t)); S.camera.lookAt(paths.look.getPoint(t));
    ui(t, scroll.percent); S.render(calm ? 0 : ms / 1000);
    requestAnimationFrame(frame);
  })(0);
})();
