import { makeScene, drawLogo } from './scene.js';
import { buildPaths, carCurve, carLength, heading, SIDE, N } from './camera-paths.js';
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
    if (!barOnly) { W = innerWidth; H = innerHeight; S.resize(W, H); paths = buildPaths(W / H); }
    scroll.measure();
  };
  addEventListener('resize', resize); resize(); root.classList.add('gl');
  let carT = t, v = 0, acc = 0;
  (function frame(ms) {
    const dt = Math.min(0.1, Math.max(0.001, (ms - last) / 1000)); last = ms;
    t += (scroll.target - t) * (calm ? 1 : 1 - Math.exp(-dt * 5));
    // The car lags the camera slightly: it accelerates when you scroll and brakes when you stop.
    const prev = carT; carT += (t - carT) * (calm ? 1 : 1 - Math.exp(-dt * 2.6));
    const d = (carT - prev) * carLength, nv = d / dt; acc += ((nv - v) / dt - acc) * 0.1; v = nv;
    S.car.place(carCurve.getPoint(carT), heading(carT)); S.car.update(d, v, acc);
    S.camera.position.copy(paths.pos.getPoint(t)); S.camera.lookAt(paths.look.getPoint(t));
    // Shift the picture so the car sits in the half of the screen not covered by the text panel.
    const f = Math.min(N - 2, Math.floor(t * (N - 1))), fr = t * (N - 1) - f, side = SIDE[f] + (SIDE[f + 1] - SIDE[f]) * fr;
    if (W / H < 0.85) S.camera.setViewOffset(W, H, 0, Math.abs(side) * 0.17 * H, W, H); else S.camera.setViewOffset(W, H, side * 0.2 * W, 0, W, H);
    cv.dataset.carZ = carCurve.getPoint(carT).z.toFixed(1);
    ui(t, scroll.percent); S.render(calm ? 0 : ms / 1000);
    requestAnimationFrame(frame);
  })(0);
})();
