import * as THREE from 'three';
const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const glowTex = (rgb, a) => tex(cv(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }));
// Custom compact SUV (crossover silhouette) built from primitives: body, glass, wheels, lights, decals.
export function makeCar(renderer, logoCanvas, mobile) {
  const env = (() => {
    const s = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer);
    s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 16, 8), new THREE.MeshBasicMaterial({ color: 0x0a0612, side: THREE.BackSide })));
    [[0xffffff, 0, 10, 0, 14, .2, 4], [0xa855f7, -12, 3, 0, .3, 6, 14], [0xa855f7, 12, 3, 0, .3, 6, 14], [0xffffff, 0, 4, -12, 10, 3, .2]].forEach(([c, x, y, z, w, h, d]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(5) })); m.position.set(x, y, z); s.add(m);
    });
    const t = pm.fromScene(s, 0.04).texture; pm.dispose(); return t;
  })();
  const Paint = mobile ? THREE.MeshStandardMaterial : THREE.MeshPhysicalMaterial;
  const paint = new Paint({ color: 0x040406, metalness: .85, roughness: .22, envMap: env, envMapIntensity: 1.3, ...(mobile ? {} : { clearcoat: 1, clearcoatRoughness: .04 }) });
  const glass = new THREE.MeshStandardMaterial({ color: 0, metalness: 1, roughness: .06, envMap: env, envMapIntensity: .55, side: THREE.DoubleSide });
  const basic = c => new THREE.MeshBasicMaterial({ color: c, fog: false });
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const prof = new THREE.Shape();
  [[-2.1, .3], [-2.15, .75], [-1.95, 1.15], [-1.2, 1.55], [.5, 1.58], [1.15, 1.12], [2.15, .95], [2.2, .55], [2.0, .3]].forEach(([x, y], i) => i ? prof.lineTo(x, y) : prof.moveTo(x, y));
  const bg = new THREE.ExtrudeGeometry(prof, { depth: 1.5, bevelEnabled: true, bevelSize: .14, bevelThickness: .14, bevelSegments: mobile ? 2 : 4, curveSegments: 1 });
  bg.translate(0, 0, -.75); bg.rotateY(Math.PI / 2); body.add(new THREE.Mesh(bg, paint));
  // Black tinted glass: side windows (mirrored), windshield, rear glass
  const win = new THREE.ShapeGeometry(new THREE.Shape([[-1.45, 1.17], [-1.05, 1.52], [.4, 1.54], [.95, 1.17]].map(([x, y]) => new THREE.Vector2(x, y))));
  const sR = new THREE.Mesh(win, glass); sR.rotation.y = Math.PI / 2; sR.position.x = .91;
  const sL = new THREE.Mesh(win, glass); sL.rotation.y = Math.PI / 2; sL.scale.z = -1; sL.position.x = -.91; // mirrored
  const ws = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .84), glass); ws.rotation.x = -2.19; ws.position.set(0, 1.37, -.86);
  const rg = new THREE.Mesh(new THREE.PlaneGeometry(1.4, .88), glass); rg.rotation.x = -1.08; rg.position.set(0, 1.37, 1.6);
  body.add(sR, sL, ws, rg);
  // Lights: headlights + purple DRLs, red tail bar, purple sill LEDs
  [-1, 1].forEach(s => {
    const h = new THREE.Mesh(new THREE.BoxGeometry(.5, .09, .05), basic(0xf0e6ff)); h.position.set(s * .6, .8, -2.35);
    const d = new THREE.Mesh(new THREE.BoxGeometry(.55, .025, .05), basic(0xa855f7)); d.position.set(s * .6, .7, -2.35);
    const l = new THREE.Mesh(new THREE.BoxGeometry(.02, .03, 2.6), basic(0xa855f7)); l.position.set(s * .9, .3, 0);
    body.add(h, d, l);
  });
  const tail = new THREE.Mesh(new THREE.BoxGeometry(1.5, .1, .05), basic(0xff2040)); tail.position.set(0, .92, 2.24); body.add(tail);
  // Branding: VIKTOR on both doors, VIK TECH logo on the grille and tailgate
  const door = tex(cv(1024, 256, (x) => { x.font = '700 190px "Space Grotesk",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; const g = x.createLinearGradient(0, 0, 1024, 0); g.addColorStop(0, '#f5f3fa'); g.addColorStop(1, '#a855f7'); x.fillStyle = g; x.fillText('VIKTOR', 512, 128); }));
  const decal = (map, w, h, p, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, transparent: true, fog: false })); m.position.set(...p); m.rotation.y = ry; body.add(m); };
  decal(door, 1.25, .31, [.915, .8, .25], Math.PI / 2); decal(door, 1.25, .31, [-.915, .8, .25], -Math.PI / 2);
  const logo = tex(logoCanvas); decal(logo, 1.3, .325, [0, .62, -2.36], Math.PI); decal(logo, .8, .2, [0, .55, 2.3], 0);
  // Wheels (spin) with dark alloys and purple rim rings
  const tg = new THREE.CylinderGeometry(.36, .36, .26, mobile ? 16 : 28), rg2 = new THREE.CylinderGeometry(.25, .25, .28, mobile ? 12 : 20), sg = new THREE.BoxGeometry(.27, .46, .07), tr = new THREE.TorusGeometry(.27, .012, 6, 24);
  const tm = new THREE.MeshStandardMaterial({ color: 0x08080a, roughness: .9 }), rm = new THREE.MeshStandardMaterial({ color: 0x2a2a33, metalness: 1, roughness: .3, envMap: env });
  const wheels = [];
  [[.9, -1.35], [-.9, -1.35], [.9, 1.35], [-.9, 1.35]].forEach(([x, z]) => {
    const w = new THREE.Group(), p = new THREE.Group(), t = new THREE.Mesh(tg, tm), r = new THREE.Mesh(rg2, rm);
    t.rotation.z = r.rotation.z = Math.PI / 2; p.add(t, r);
    for (let k = 0; k < 3; k++) { const s = new THREE.Mesh(sg, rm); s.rotation.x = k * Math.PI / 3; p.add(s); }
    const ring = new THREE.Mesh(tr, basic(0xa855f7)); ring.rotation.y = Math.PI / 2; ring.position.x = Math.sign(x) * .15; w.add(p, ring);
    w.position.set(x, .36, z); root.add(w); wheels.push(p);
  });
  // Underglow + contact shadow
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 6), new THREE.MeshBasicMaterial({ map: glowTex('0,0,0', .85), transparent: true, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = .02;
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 5.6), new THREE.MeshBasicMaterial({ map: glowTex('168,85,247', .7), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); gl.rotation.x = -Math.PI / 2; gl.position.y = .04;
  root.add(sh, gl);
  if (!mobile) { const pl = new THREE.PointLight(0xa855f7, 6, 7); pl.position.set(0, .25, 0); root.add(pl); }
  let bob = 0;
  return {
    group: root,
    place(p, yaw) { root.position.copy(p); root.rotation.y = yaw; },
    // d = distance travelled this frame (signed), v = speed, a = acceleration
    update(d, v, a) {
      wheels.forEach(w => w.rotation.x -= d / .36);
      bob += d;
      body.position.y = Math.sin(bob * 2.2) * .008 * Math.min(1, Math.abs(v) / 6);
      body.rotation.x += (THREE.MathUtils.clamp(a * .0006, -.035, .035) - body.rotation.x) * .15;
    }
  };
}
