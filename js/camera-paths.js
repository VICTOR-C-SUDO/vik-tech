import * as THREE from 'three';
export const N = 10, Z = -14, X = [4, -4, 4, -4, 4, -4, 4, -4];
export const LOGO = { z: -150, w: 26, h: 6.5 };
export const center = i => new THREE.Vector3(X[i - 1], 1.5, Z * i);
// One camera point and one look-at point per stop, so both curves share the same progress t.
export function buildPaths(aspect, fov) {
  const pos = [new THREE.Vector3(0, 1.8, 16)], look = [new THREE.Vector3(0, 1.5, -24)];
  for (let i = 1; i <= 8; i++) {
    const c = center(i);
    if (aspect < 0.85) { // portrait: centre each scene in the upper screen, above the text panel
      pos.push(new THREE.Vector3(c.x * 0.7, 1.7, c.z + 9));
      look.push(new THREE.Vector3(c.x * 0.7, c.y - 1.5, c.z));
    } else {
      pos.push(new THREE.Vector3(c.x * 0.25, 1.7, c.z + 9));
      look.push(c.clone());
    }
  }
  // Final stop: sit exactly where the logo fills 72% of the screen width.
  const d = LOGO.w / 0.72 / (2 * Math.tan(fov * Math.PI / 360) * aspect);
  pos.push(new THREE.Vector3(0, 0, LOGO.z + d));
  look.push(new THREE.Vector3(0, 0, LOGO.z));
  const curve = pts => new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  return { pos: curve(pos), look: curve(look) };
}
