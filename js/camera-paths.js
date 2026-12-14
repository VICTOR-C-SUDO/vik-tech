import * as THREE from 'three';
export const N = 10, Z = -14;
export const X = [0, 4, -4, 4, -4, 4, -4, 4, -4, 0];          // scenery side per stop
export const SIDE = [-1, -1, 1, -1, 1, -1, 1, -1, 1, 0];      // text side: -1 left, 1 right
export const center = k => new THREE.Vector3(X[k - 1], 1.5, Z * (k - 1));
const curve = pts => new THREE.CatmullRomCurve3(pts, false, 'centripetal');
// Car path: one point per stop, drifting gently away from the scenery.
export const carCurve = curve(X.map((x, i) => new THREE.Vector3(-x * 0.15, 0, Z * i)));
export const carLength = carCurve.getLength();
export const heading = t => { const T = carCurve.getTangent(t); return Math.atan2(-T.x, -T.z); };
// Shots in the car's frame: [camX, camY, camZ, lookX, lookY, lookZ]; +x = car right, -z = car front.
const SHOTS = [
  [-5, 1.3, -9, 0, .7, 0],    // 1 opening: front 3/4 reveal
  [-6, 1.4, 0, 0, .8, 0],     // 2 arrival: side tracking
  [3.2, 1, .3, .9, .85, .2],  // 3 identity: door close-up (VIKTOR)
  [-4, 1.8, 7, 0, .9, 0],     // 4 about: rear 3/4
  [3.2, .6, -6, 0, .8, 0],    // 5 skills: low front
  [-7, 2, 2, 0, .9, 0],       // 6 projects: wide side
  [0, 3.2, 8, 0, .6, -1],     // 7 VIK GADGETS: high chase
  [-4, .8, -6, 0, .8, 0],     // 8 creative: low front-left
  [6.5, 1.5, -1, 0, .8, 0],   // 9 contact: side
  [0, .85, -4.2, 0, .62, -2.36] // 10 final: car drives into the grille logo
];
export function buildPaths(aspect) {
  const k = aspect < 0.85 ? 1.55 : 1, pos = [], look = [];
  SHOTS.forEach((s, i) => {
    const t = i / (N - 1), P = carCurve.getPoint(t), e = new THREE.Euler(0, heading(t), 0);
    pos.push(new THREE.Vector3(s[0] * k, s[1], s[2] * k).applyEuler(e).add(P));
    look.push(new THREE.Vector3(s[3], s[4], s[5]).applyEuler(e).add(P));
  });
  return { pos: curve(pos), look: curve(look) };
}
