/* Small procedural 3D characters and props. Each builder returns a Group standing on y = 0, facing +z.
   userData.tick(t, group) animates idle parts; userData.face switches expressions. */
import * as T from './vendor/three.module.js';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';
import { COLORS } from './timeline.js';

const mats = new Map(), geos = new Map();
export function mat(color, o = {}) {
  const c = COLORS[color] || color, k = c + JSON.stringify(o);
  if (!mats.has(k)) mats.set(k, new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.42, metalness: 0.02 }, o)));
  return mats.get(k);
}
const glowMat = (c, i = 1.4) => mat(c, { emissive: COLORS[c] || c, emissiveIntensity: i });
const geo = (k, f) => { if (!geos.has(k)) geos.set(k, f()); return geos.get(k); };
function mesh(g, m, x = 0, y = 0, z = 0, shadow = true) { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = shadow; o.receiveShadow = shadow; return o; }
export const box = (w, h, d, c, x, y, z, r = 0.12, o) => mesh(geo(`b${w},${h},${d},${r}`, () => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01))), mat(c, o), x, y, z);
const cyl = (r1, r2, h, c, x, y, z, seg = 32, o) => mesh(geo(`c${r1},${r2},${h},${seg}`, () => new T.CylinderGeometry(r1, r2, h, seg)), mat(c, o), x, y, z);
const sph = (r, c, x, y, z, o) => mesh(geo(`s${r}`, () => new T.SphereGeometry(r, 28, 20)), mat(c, o), x, y, z);
const cap = (r, l, c, x, y, z, o) => mesh(geo(`p${r},${l}`, () => new T.CapsuleGeometry(r, l, 8, 20)), mat(c, o), x, y, z);
const tor = (r, w, c, x, y, z, arc = Math.PI * 2, o) => mesh(geo(`t${r},${w},${arc}`, () => new T.TorusGeometry(r, w, 12, 40, arc)), mat(c, o), x, y, z);
const cone = (r, h, c, x, y, z, seg = 28, o) => mesh(geo(`k${r},${h},${seg}`, () => new T.ConeGeometry(r, h, seg)), mat(c, o), x, y, z);
const rot = (o, x = 0, y = 0, z = 0) => { o.rotation.set(x, y, z); return o; };
const sc = (o, x, y = x, z = x) => { o.scale.set(x, y, z); return o; };
const G = (...c) => { const g = new T.Group(); c.flat().forEach(x => x && g.add(x)); return g; };
/* rounded flat disc */
const pill = (r, h, c, y = 0) => { const g = geo(`l${r},${h}`, () => { const e = Math.min(0.12, h / 2.01), pts = [new T.Vector2(0, 0)]; for (let i = 0; i <= 6; i++) { const a = -Math.PI / 2 + i / 6 * Math.PI / 2; pts.push(new T.Vector2(r - e + Math.cos(a) * e, e + Math.sin(a) * e)); } for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; pts.push(new T.Vector2(r - e + Math.cos(a) * e, h - e + Math.sin(a) * e)); } pts.push(new T.Vector2(0, h)); return new T.LatheGeometry(pts, 40); }); return mesh(g, mat(c), 0, y, 0); };

/* ---------- faces ---------- */
const INK = '#2b2d42';
export function face(w = 0.26, s = 1, dark = INK) {
  const g = new T.Group(), M = {}, ink = { roughness: 0.25 };
  const part = (...c) => { const p = G(c); p.traverse(o => { o.castShadow = false; o.receiveShadow = false; }); return p; };
  const eye = x => G(sc(sph(0.085, dark, x, 0, 0, ink), 1, 1.25, 0.5), sph(0.028, '#ffffff', x + 0.03, 0.045, 0.045, { emissive: '#ffffff', emissiveIntensity: 0.6 }));
  const arc = (x, y, r, up, th = 0.022, a = Math.PI) => rot(tor(r, th, dark, x, y, 0, a, ink), 0, 0, up ? 0 : Math.PI);
  const bar = (x, y, l, r) => rot(cap(0.022, l, dark, x, y, 0, ink), 0, 0, r);
  const cheeks = part(sc(sph(0.07, '#ff9db0', -w - 0.1, -0.12, -0.02), 1, 0.7, 0.3), sc(sph(0.07, '#ff9db0', w + 0.1, -0.12, -0.02), 1, 0.7, 0.3));
  const eyes = part(eye(-w), eye(w));
  M.ok = part(arc(0, -0.09, 0.075, false));
  M.happy = part(sc(sph(0.1, dark, 0, -0.12, 0, ink), 1, 0.8, 0.35), sc(sph(0.055, '#ff6b81', 0, -0.16, 0.02), 1, 0.6, 0.4), arc(-w, -0.02, 0.075, true), arc(w, -0.02, 0.075, true));
  M.sad = part(arc(0, -0.2, 0.07, true), bar(-w, 0.17, 0.1, Math.PI / 2 + 0.45), bar(w, 0.17, 0.1, Math.PI / 2 - 0.45), sc(sph(0.045, '#7cc7ff', w + 0.03, -0.17, 0.03), 0.8, 1.3, 0.6));
  M.angry = part(arc(0, -0.2, 0.07, true), bar(-w, 0.16, 0.13, Math.PI / 2 - 0.45), bar(w, 0.16, 0.13, Math.PI / 2 + 0.45));
  M.dead = part(...[-w, w].flatMap(x => [bar(x, 0, 0.13, 0.8), bar(x, 0, 0.13, -0.8)]), bar(0, -0.17, 0.12, Math.PI / 2));
  M.sleep = part(arc(-w, 0.03, 0.07, false), arc(w, 0.03, 0.07, false), sc(sph(0.04, dark, 0, -0.14, 0, ink), 1, 0.9, 0.4));
  M.wow = part(sc(sph(0.07, dark, 0, -0.17, 0, ink), 0.9, 1.2, 0.35));
  g.add(cheeks, eyes, ...Object.values(M));
  g.scale.setScalar(s);
  const own = new Set(['ok', 'sad', 'angry', 'wow']);
  let now = null;
  g.userData.set = m => { if (m === now) return; now = m; for (const k in M) M[k].visible = k === m; eyes.visible = own.has(m); cheeks.visible = m !== 'dead'; };
  g.userData.blink = b => { eyes.scale.y = b; };
  g.userData.set('ok');
  return g;
}
function put(g, y, z, w, s) { const f = face(w, s); f.position.set(0, y, z); g.add(f); g.userData.face = f; return g; }
const tick = (g, f) => { g.userData.tick = f; return g; };
const feet = (x, c, z = 0.12) => [sc(sph(0.16, c, -x, 0.09, z), 1, 0.6, 1.25), sc(sph(0.16, c, x, 0.09, z), 1, 0.6, 1.25)];

/* ---------- builders ---------- */
const B = {
  user(c = 'pink') {
    const g = G(cap(0.36, 0.34, c, 0, 0.55, 0), sph(0.42, '#ffd9b8', 0, 1.25, 0), sc(sph(0.44, '#6b4a3a', 0, 1.36, -0.07), 1.02, 0.86, 1), feet(0.2, '#46506b'));
    const arm = x => { const a = G(cap(0.1, 0.28, c, 0, -0.18, 0), sph(0.11, '#ffd9b8', 0, -0.4, 0)); a.position.set(x, 0.86, 0.05); a.rotation.z = x > 0 ? 0.5 : -0.5; return a; };
    const l = arm(-0.36), r = arm(0.36); g.add(l, r);
    put(g, 1.2, 0.39, 0.15, 0.82);
    return tick(g, t => { r.rotation.z = 0.6 + Math.max(0, Math.sin(t * 1.1)) * 1.6 * (Math.sin(t * 7) * 0.12 + 0.9); l.rotation.z = -0.5 - Math.sin(t * 2) * 0.08; });
  },
  crowd(c = 'pink') { const g = G(); [[-0.55, -0.25, 0.72, 'teal'], [0.55, -0.25, 0.72, 'yellow'], [0, 0.2, 0.86, c]].forEach(([x, z, s, k]) => { const u = B.user(k); u.position.set(x, 0, z); u.scale.setScalar(s); g.add(u); g.userData.kids = [...(g.userData.kids || []), u]; }); g.userData.face = g.userData.kids[2].userData.face; return tick(g, t => g.userData.kids.forEach((u, i) => { u.userData.tick(t + i * 1.7); u.position.y = Math.abs(Math.sin(t * 2.4 + i)) * 0.06; })); },
  phone(c = 'dark') { const g = G(box(0.95, 1.65, 0.18, c, 0, 0.95, 0, 0.09), box(0.8, 1.35, 0.06, '#bfe3ff', 0, 0.97, 0.08, 0.03, { emissive: '#7fc4ff', emissiveIntensity: 0.35 }), feet(0.24, c, 0.05)); return put(g, 1.0, 0.14, 0.17, 0.9); },
  laptop(c = 'gray') { const g = G(box(1.5, 0.1, 0.95, c, 0, 0.08, 0.1, 0.05), box(1.2, 0.03, 0.45, '#6d7488', 0, 0.14, 0.02, 0.01)); const s = G(box(1.5, 1.05, 0.09, c, 0, 0.55, 0, 0.05), box(1.34, 0.88, 0.04, '#cfe9ff', 0, 0.55, 0.045, 0.02, { emissive: '#8ccaff', emissiveIntensity: 0.35 })); s.position.set(0, 0.1, -0.36); s.rotation.x = -0.14; const f = face(0.24, 1); f.position.set(0, 0.6, 0.09); s.add(f); g.add(s); g.userData.face = f; return g; },
  server(c = 'blue') {
    const g = G(box(1.3, 1.45, 1, c, 0, 0.86, 0, 0.2), box(1.06, 0.62, 0.08, '#eaf2ff', 0, 1.12, 0.48, 0.04), feet(0.34, '#46506b', 0.2)), leds = [];
    for (let i = 0; i < 2; i++) { g.add(box(1.02, 0.17, 0.06, '#33406b', 0, 0.6 - i * 0.25, 0.49, 0.03)); for (let k = 0; k < 3; k++) { const l = sph(0.042, ['green', 'yellow', 'green'][k], 0.18 + k * 0.13, 0.6 - i * 0.25, 0.53, { emissive: COLORS[['green', 'yellow', 'green'][k]], emissiveIntensity: 1.5 }); l.castShadow = false; leds.push(l); g.add(l); } }
    put(g, 1.16, 0.55, 0.23, 0.95);
    return tick(g, t => leds.forEach((l, i) => l.scale.setScalar(Math.sin(t * (4 + i) + i * 2) > -0.2 ? 1 : 0.35)));
  },
  worker(c = 'teal') {
    const g = G(box(0.95, 0.72, 0.72, c, 0, 0.56, 0, 0.2), box(1.05, 0.72, 0.78, '#f1f5ff', 0, 1.26, 0, 0.26), cyl(0.035, 0.035, 0.25, 'gray', 0, 1.7, 0), feet(0.24, '#46506b')), bulb = sph(0.09, 'yellow', 0, 1.88, 0, { emissive: COLORS.yellow, emissiveIntensity: 1.2 }); g.add(bulb);
    const arm = x => { const a = G(cap(0.09, 0.3, c, 0, -0.2, 0), sph(0.12, 'gray', 0, -0.42, 0)); a.position.set(x, 0.8, 0.05); return a; }; const l = arm(-0.56), r = arm(0.56); g.add(l, r); g.add(rot(tor(0.13, 0.05, 'yellow', 0, 0.55, 0.38), 0, 0, 0));
    put(g, 1.28, 0.4, 0.22, 0.95);
    return tick(g, t => { l.rotation.x = -0.7 + Math.sin(t * 5) * 0.35; r.rotation.x = -0.7 - Math.sin(t * 5) * 0.35; l.rotation.z = -0.25; r.rotation.z = 0.25; bulb.scale.setScalar(1 + Math.sin(t * 4) * 0.12); });
  },
  db(c = 'purple') { const g = G(); for (let i = 0; i < 3; i++) { const p = pill(0.72, 0.5, i === 1 ? '#efeaff' : c, 0.1 + i * 0.49); g.add(p); } g.add(...feet(0.32, '#46506b', 0.25)); return put(g, 0.86, 0.71, 0.22, 1); },
  cache(c = 'orange') {
    const g = G(box(1.2, 1.05, 0.95, c, 0, 0.66, 0, 0.26), feet(0.32, '#46506b', 0.18));
    const s = new T.Shape([[0.1, 0.42], [-0.2, -0.04], [-0.02, -0.04], [-0.1, -0.42], [0.22, 0.08], [0.03, 0.08]].map(p => new T.Vector2(...p)));
    const b = mesh(geo('bolt', () => new T.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 })), glowMat('yellow', 0.5), 0, 1.62, -0.06); g.add(b);
    put(g, 0.72, 0.48, 0.24, 1);
    return tick(g, t => { b.position.y = 1.62 + Math.sin(t * 3) * 0.06; b.rotation.y = Math.sin(t * 1.6) * 0.6; });
  },
  queue(c = 'teal') {
    const g = G(box(2.7, 0.24, 0.95, '#5b6584', 0, 0.5, 0, 0.12), box(2.86, 0.16, 0.12, c, 0, 0.62, 0.5, 0.06), box(2.86, 0.16, 0.12, c, 0, 0.62, -0.5, 0.06)), items = [];
    for (const x of [-1.1, 1.1]) for (const z of [-0.36, 0.36]) g.add(cyl(0.07, 0.09, 0.42, '#46506b', x, 0.2, z));
    ['pink', 'yellow', 'blue', 'green'].forEach((k, i) => { const m = box(0.44, 0.4, 0.44, k, 0, 0.84, 0, 0.1); items.push(m); g.add(m); });
    return tick(g, t => items.forEach((m, i) => { const u = ((t * 0.16 + i / 4) % 1); m.position.x = -1.2 + u * 2.4; m.scale.setScalar(Math.min(1, u * 8, (1 - u) * 8)); }));
  },
  log(c = 'teal') { const g = G(box(2.7, 0.18, 0.8, '#5b6584', 0, 0.12, 0, 0.08)); for (let i = 0; i < 6; i++) g.add(box(0.38, 0.52, 0.56, i % 2 ? c : '#b9f0ea', -1.08 + i * 0.43, 0.48, 0, 0.08)); return g; },
  lb(c = 'green') {
    const g = G(sc(sph(0.62, c, 0, 1.05, 0), 1, 0.95, 0.95)), arms = [];
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.3, l = G(cap(0.12, 0.34, c, 0, -0.1, 0), sph(0.14, '#c9f5da', 0, -0.36, 0.02)); l.position.set(Math.cos(a) * 0.5, 0.5, Math.sin(a) * 0.45); l.userData.a = a; arms.push(l); g.add(l); }
    g.add(cyl(0.44, 0.5, 0.1, '#33406b', 0, 1.56, 0), cyl(0.3, 0.32, 0.22, '#33406b', 0, 1.68, 0), sph(0.07, 'yellow', 0, 1.68, 0.31));
    put(g, 1.08, 0.57, 0.22, 1);
    return tick(g, t => arms.forEach((l, i) => { l.rotation.z = Math.cos(l.userData.a) * (0.5 + Math.sin(t * 3 + i) * 0.18); l.rotation.x = -Math.sin(l.userData.a) * (0.5 + Math.sin(t * 3 + i) * 0.18); }));
  },
  gateway(c = 'purple') { const g = G(box(0.42, 1.5, 0.6, c, -0.68, 0.75, 0, 0.12), box(0.42, 1.5, 0.6, c, 0.68, 0.75, 0, 0.12), box(1.9, 0.6, 0.7, c, 0, 1.62, 0, 0.2), box(0.9, 0.06, 0.8, '#d9cffd', 0, 0.03, 0, 0.03)); const l = sph(0.1, 'green', 0.72, 1.62, 0.36, { emissive: COLORS.green, emissiveIntensity: 1.4 }); g.add(l); put(g, 1.64, 0.38, 0.22, 0.85); return tick(g, t => l.scale.setScalar(1 + Math.sin(t * 4) * 0.2)); },
  cdn(c = 'blue') {
    const g = G(sph(0.62, '#7cc7ff', 0, 1.0, 0), cyl(0.3, 0.42, 0.18, '#46506b', 0, 0.09, 0), cyl(0.06, 0.06, 0.3, '#46506b', 0, 0.3, 0)); const land = G();
    [[0.5, 0.4, 0.3], [-0.4, 0.5, -0.4], [2.4, -0.3, 0.32], [3.6, 0.4, 0.28], [4.6, -0.5, 0.3]].forEach(([a, b, r]) => land.add(sc(sph(r, 'green', Math.cos(a) * Math.cos(b) * 0.42, Math.sin(b) * 0.42, Math.sin(a) * Math.cos(b) * 0.42), 1))); land.position.y = 1; g.add(land);
    const orb = G(); for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; orb.add(box(0.2, 0.2, 0.2, 'orange', Math.cos(a) * 0.95, 0, Math.sin(a) * 0.95, 0.05)); } const ring = rot(tor(0.95, 0.018, 'white', 0, 0, 0), Math.PI / 2); orb.add(ring); orb.position.y = 1; orb.rotation.z = 0.35; g.add(orb);
    put(g, 1.03, 0.66, 0.2, 0.95);
    return tick(g, t => { land.rotation.y = Math.sin(t * 0.4) * 0.7; orb.rotation.y = t * 0.8; });
  },
  globe(c) { return B.cdn(c); },
  dns(c = 'red') { const g = G(rot(box(1.15, 1.45, 0.32, c, 0, 0.82, 0, 0.08), -0.08), rot(box(1.05, 1.34, 0.24, '#fff8ea', 0.06, 0.82, 0.02, 0.03), -0.08), rot(box(1.15, 1.45, 0.08, c, 0, 0.83, 0.17, 0.04), -0.08), feet(0.3, '#46506b')); return put(g, 0.9, 0.24, 0.22, 1); },
  book(c = 'red') { return B.dns(c); },
  lock(c = 'yellow') { const g = G(box(1.1, 0.95, 0.55, c, 0, 0.55, 0, 0.2)), s = G(rot(tor(0.32, 0.09, 'gray', 0, 0.2, 0, Math.PI), 0), cyl(0.09, 0.09, 0.3, 'gray', -0.32, 0.06, 0), cyl(0.09, 0.09, 0.3, 'gray', 0.32, 0.06, 0)); s.position.y = 1.05; g.add(s); put(g, 0.6, 0.29, 0.22, 0.95); return tick(g, t => { s.position.y = 1.05 + Math.max(0, Math.sin(t * 1.5)) * 0.05; }); },
  key(c = 'yellow') { const k = G(tor(0.28, 0.1, c, 0, 0.4, 0), box(0.16, 0.95, 0.14, c, 0, -0.3, 0, 0.05), box(0.32, 0.13, 0.13, c, 0.16, -0.68, 0, 0.04), box(0.24, 0.13, 0.13, c, 0.14, -0.44, 0, 0.04)); k.position.y = 1; return tick(G(k), t => { k.rotation.y = Math.sin(t * 1.4) * 0.8; k.position.y = 1 + Math.sin(t * 2) * 0.05; }); },
  shield(c = 'blue') { const s = new T.Shape(); s.moveTo(0, 0.78); s.quadraticCurveTo(0.4, 0.62, 0.66, 0.6); s.quadraticCurveTo(0.72, -0.3, 0, -0.78); s.quadraticCurveTo(-0.72, -0.3, -0.66, 0.6); s.quadraticCurveTo(-0.4, 0.62, 0, 0.78); const e = geo('shield', () => new T.ExtrudeGeometry(s, { depth: 0.18, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 4, curveSegments: 20 })); const g = G(mesh(e, mat(c), 0, 0.98, -0.08), sc(mesh(e, mat('white'), 0, 0.98, 0.02), 0.78, 0.78, 0.8)); return put(g, 1.06, 0.24, 0.2, 0.95); },
  clock(c = 'red') {
    const g = G(rot(cyl(0.7, 0.7, 0.3, c, 0, 0.88, 0), Math.PI / 2), rot(cyl(0.58, 0.58, 0.06, 'white', 0, 0.88, 0.15), Math.PI / 2), sph(0.17, 'yellow', -0.42, 1.55, 0), sph(0.17, 'yellow', 0.42, 1.55, 0), rot(cap(0.06, 0.2, '#46506b', -0.4, 0.17, 0), 0, 0, -0.5), rot(cap(0.06, 0.2, '#46506b', 0.4, 0.17, 0), 0, 0, 0.5));
    const hnd = (l, w, col) => { const p = G(box(w, l, 0.04, col, 0, l / 2, 0, 0.02)); p.position.set(0, 0.88, 0.21); return p; }, a = hnd(0.42, 0.06, INK), b = hnd(0.28, 0.08, c); g.add(a, b, sph(0.06, INK, 0, 0.88, 0.22));
    return tick(g, t => { a.rotation.z = -t * 1.6; b.rotation.z = -t * 0.22; g.rotation.z = Math.sin(t * 3) * 0.03; });
  },
  doc(c = 'white') { const g = G(box(1.0, 1.35, 0.12, c, 0, 0.78, 0, 0.05), ...[1.18, 0.5, 0.34, 0.2].map((y, i) => box([0.5, 0.7, 0.7, 0.45][i], 0.07, 0.04, i ? '#c3cbe0' : 'blue', i === 3 ? -0.12 : i ? 0 : -0.1, y, 0.07, 0.02))); return put(g, 0.86, 0.09, 0.19, 0.85); },
  photo(c = 'white') { return G(box(1.35, 1.1, 0.1, c, 0, 0.72, 0, 0.05), box(1.18, 0.92, 0.04, '#9fdcff', 0, 0.73, 0.05, 0.02), cone(0.34, 0.5, 'green', -0.2, 0.53, 0.09, 4), cone(0.26, 0.36, 'teal', 0.26, 0.46, 0.1, 4), sph(0.12, 'yellow', 0.36, 0.98, 0.08)); },
  video(c = 'red') { const g = G(box(1.6, 1.1, 0.22, c, 0, 0.72, 0, 0.22), rot(cone(0.27, 0.42, 'white', 0.04, 0.72, 0.16, 3), 0, 0, -Math.PI / 2)); g.children[1].scale.z = 0.35; return g; },
  camera(c = 'dark') { return G(box(1.3, 0.9, 0.5, c, 0, 0.6, 0, 0.16), box(0.4, 0.2, 0.3, c, -0.25, 1.1, 0, 0.06), rot(cyl(0.32, 0.34, 0.28, 'gray', 0, 0.6, 0.32), Math.PI / 2), rot(cyl(0.22, 0.22, 0.06, '#7cc7ff', 0, 0.6, 0.47), Math.PI / 2)); },
  car(c = 'yellow') { const g = G(box(1.6, 0.46, 0.85, c, 0, 0.44, 0, 0.18), box(0.95, 0.46, 0.75, '#e6f5ff', -0.05, 0.84, 0, 0.18), box(0.98, 0.12, 0.78, c, -0.05, 1.08, 0, 0.06)), wh = []; for (const x of [-0.48, 0.48]) for (const z of [-0.4, 0.4]) { const w = rot(cyl(0.2, 0.2, 0.16, '#33364d', x, 0.2, z, 24), Math.PI / 2); wh.push(w); g.add(w, rot(cyl(0.09, 0.09, 0.18, 'gray', x, 0.2, z, 24), Math.PI / 2)); } const f = face(0.18, 0.72); f.position.set(0.06, 0.52, 0.45); g.add(f); g.userData.face = f; return tick(g, t => { g.children[1].position.y = 0.84 + Math.sin(t * 9) * 0.008; }); },
  truck(c = 'blue') { const g = G(box(1.15, 1.0, 0.85, 'white', -0.3, 0.82, 0, 0.1), box(0.55, 0.72, 0.8, c, 0.62, 0.62, 0, 0.14), box(0.32, 0.28, 0.82, '#cfeaff', 0.72, 0.8, 0, 0.05)); for (const x of [-0.6, 0.55]) for (const z of [-0.38, 0.38]) g.add(rot(cyl(0.2, 0.2, 0.16, '#33364d', x, 0.2, z, 24), Math.PI / 2)); const f = face(0.2, 0.85); f.position.set(-0.3, 0.9, 0.45); g.add(f); g.userData.face = f; return g; },
  ticket(c = 'pink') { const g = G(box(1.5, 0.85, 0.12, c, 0, 0.7, 0, 0.1), box(0.05, 0.7, 0.14, 'white', 0.38, 0.7, 0, 0.02)); put(g, 0.74, 0.09, 0.18, 0.85); g.userData.face.position.x = -0.18; return tick(g, t => { g.rotation.z = Math.sin(t * 1.8) * 0.06; }); },
  coin(c = 'yellow') { const k = G(rot(cyl(0.58, 0.58, 0.16, c, 0, 0, 0), Math.PI / 2), rot(tor(0.5, 0.05, '#ffe28a', 0, 0, 0.08), 0)); const f = face(0.19, 0.95); f.position.set(0, 0.03, 0.11); k.add(f); k.position.y = 0.8; const g = G(k); g.userData.face = f; return tick(g, t => { k.rotation.y = Math.sin(t * 1.5) * 0.5; k.position.y = 0.8 + Math.sin(t * 2.2) * 0.06; }); },
  bell(c = 'yellow') { const b = G(sph(0.42, c, 0, 0.2, 0), cyl(0.42, 0.6, 0.6, c, 0, -0.1, 0), cyl(0.68, 0.68, 0.12, '#f0a92e', 0, -0.42, 0), sph(0.14, '#c97a1a', 0, -0.54, 0), tor(0.1, 0.04, '#f0a92e', 0, 0.68, 0)); b.position.y = 0.98; const f = face(0.2, 0.9); f.position.set(0, -0.02, 0.52); f.rotation.x = -0.25; b.add(f); const g = G(b); g.userData.face = f; return tick(g, t => { b.rotation.z = Math.sin(t * 6) * 0.16 * Math.max(0.2, Math.sin(t * 0.9)); }); },
  mail(c = 'white') { const g = G(box(1.35, 0.92, 0.2, c, 0, 0.7, 0, 0.1), rot(box(0.78, 0.06, 0.05, '#c9d2ea', -0.32, 0.93, 0.1, 0.02), 0, 0, -0.55), rot(box(0.78, 0.06, 0.05, '#c9d2ea', 0.32, 0.93, 0.1, 0.02), 0, 0, 0.55), sph(0.09, 'red', 0, 0.76, 0.1)); return put(g, 0.52, 0.12, 0.2, 0.7); },
  bug(c = 'red') { const g = G(sc(sph(0.62, c, 0, 0.68, 0), 1, 0.95, 0.9), rot(cone(0.14, 0.36, '#ffd6dc', -0.36, 1.28, 0), 0, 0, 0.35), rot(cone(0.14, 0.36, '#ffd6dc', 0.36, 1.28, 0), 0, 0, -0.35), feet(0.28, '#a63347', 0.1)); put(g, 0.76, 0.54, 0.22, 1); g.userData.mood0 = 'angry'; return tick(g, t => { g.rotation.z = Math.sin(t * 5) * 0.06; }); },
  bot(c = 'red') { const g = B.worker(c); g.userData.mood0 = 'angry'; return g; },
  fire() { const g = G(cone(0.5, 1.2, 'orange', 0, 0.62, 0), cone(0.3, 0.8, 'yellow', 0, 0.45, 0.16, 28, { emissive: COLORS.yellow, emissiveIntensity: 0.6 }), cone(0.26, 0.7, 'red', -0.36, 0.36, 0), cone(0.26, 0.7, 'red', 0.36, 0.36, 0)); put(g, 0.42, 0.44, 0.17, 0.75); return tick(g, t => g.children.slice(0, 4).forEach((m, i) => { m.scale.y = 1 + Math.sin(t * 9 + i * 2) * 0.12; })); },
  bank(c = 'white') { const g = G(box(1.7, 0.16, 1.1, 'gray', 0, 0.08, 0, 0.05), box(1.5, 0.14, 1, c, 0, 0.22, 0, 0.04), box(1.3, 0.8, 0.6, '#dbe4ff', 0, 0.68, -0.12, 0.04), box(1.6, 0.16, 1, c, 0, 1.14, 0, 0.04)); for (const x of [-0.58, -0.32, 0.32, 0.58]) g.add(cyl(0.09, 0.1, 0.78, c, x, 0.68, 0.36, 20)); const r = cone(0.98, 0.5, 'blue', 0, 1.46, 0, 4); r.rotation.y = Math.PI / 4; r.scale.z = 0.62; g.add(r); return put(g, 0.78, 0.26, 0.15, 0.7); },
  search(c = 'blue') { const k = G(tor(0.42, 0.1, c, 0, 0.22, 0), rot(cyl(0.38, 0.38, 0.04, '#d8f1ff', 0, 0.22, 0, 32, { transparent: true, opacity: 0.75 }), Math.PI / 2), rot(cap(0.1, 0.45, 'brown', 0.52, -0.42, 0), 0, 0, 0.75)); k.position.set(-0.1, 0.95, 0); const f = face(0.17, 0.85); f.position.set(0, 0.24, 0.06); k.add(f); const g = G(k); g.userData.face = f; return tick(g, t => { k.position.x = -0.1 + Math.sin(t * 1.6) * 0.1; k.rotation.z = Math.sin(t * 1.6) * 0.12; }); },
  brain(c = 'pink') { const g = G(...[[-0.3, 0.8, 0.12], [0.3, 0.8, 0.12], [-0.28, 1.05, -0.08], [0.28, 1.05, -0.08], [-0.42, 0.62, -0.12], [0.42, 0.62, -0.12], [0, 1.12, 0.1], [0, 0.65, 0.18]].map(([x, y, z]) => sph(0.38, c, x, y, z)), feet(0.2, '#c96a92')); return put(g, 0.86, 0.52, 0.2, 0.95); },
  bucket(c = 'teal') { const g = G(cyl(0.72, 0.52, 1.05, c, 0, 0.56, 0), tor(0.71, 0.07, '#c9f5f0', 0, 1.08, 0)); g.children[1].rotation.x = Math.PI / 2; g.add(box(0.36, 0.34, 0.36, 'yellow', -0.24, 1.14, 0.06, 0.07), box(0.34, 0.34, 0.34, 'pink', 0.2, 1.16, -0.12, 0.07), sph(0.2, 'blue', 0.2, 1.13, 0.26)); put(g, 0.64, 0.66, 0.2, 0.95); g.userData.face.rotation.x = 0.16; return g; },
  cloud(c = 'white') { const g = G(...[[-0.5, 0.75, 0.34], [0.5, 0.72, 0.36], [0, 0.98, 0.48], [0, 0.66, 0.42], [-0.28, 0.66, 0.36], [0.3, 0.62, 0.34]].map(([x, y, r]) => sph(r, c, x, y, 0))); put(g, 0.82, 0.46, 0.2, 0.95); return tick(g, t => { g.children.forEach((m, i) => { if (i < 6) m.position.y += 0; }); }); },
  bolt() { return tick(B.cache('orange'), () => {}); },
  house(c = 'yellow') { const g = G(box(1.15, 0.85, 0.95, c, 0, 0.45, 0, 0.08), box(0.28, 0.45, 0.06, 'brown', 0.32, 0.27, 0.48, 0.04)); const r = cone(0.98, 0.62, 'red', 0, 1.18, 0, 4); r.rotation.y = Math.PI / 4; g.add(r); put(g, 0.58, 0.5, 0.15, 0.75); g.userData.face.position.x = -0.14; return g; },
  shop(c = 'pink') { const g = G(box(1.45, 1.05, 0.9, '#fff4e0', 0, 0.56, 0, 0.08)); for (let i = 0; i < 5; i++) g.add(rot(box(0.31, 0.1, 0.6, i % 2 ? 'white' : c, -0.62 + i * 0.31, 1.14, 0.42, 0.04), 0.45)); g.add(box(1.5, 0.16, 0.95, c, 0, 1.3, -0.05, 0.05)); return put(g, 0.6, 0.48, 0.2, 0.85); },
  building(c = 'blue') { const g = G(box(1.15, 1.9, 0.95, c, 0, 0.96, 0, 0.1)); for (let y = 0; y < 2; y++) for (let x = 0; x < 3; x++) g.add(box(0.2, 0.22, 0.05, '#fff2b0', -0.32 + x * 0.32, 1.3 + y * 0.34, 0.47, 0.03, { emissive: '#ffe27a', emissiveIntensity: 0.5 })); return put(g, 0.78, 0.5, 0.2, 0.9); },
  pin(c = 'red') { const p = G(sph(0.46, c, 0, 0.5, 0), rot(cone(0.4, 0.8, c, 0, -0.05, 0), Math.PI)); const f = face(0.17, 0.85); f.position.set(0, 0.52, 0.43); p.add(f); p.position.y = 0.62; const g = G(p, sc(cyl(0.3, 0.3, 0.02, '#46506b', 0, 0.02, 0), 1)); g.userData.face = f; return tick(g, t => { p.position.y = 0.62 + Math.abs(Math.sin(t * 2.4)) * 0.16; }); },
  star(c = 'yellow') { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.36 : 0.72; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } const m = mesh(geo('star', () => new T.ExtrudeGeometry(s, { depth: 0.18, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 4 })), mat(c, { emissive: COLORS[c], emissiveIntensity: 0.25 }), 0, 0, -0.09), k = G(m); const f = face(0.16, 0.85); f.position.set(0, 0, 0.19); k.add(f); k.position.y = 0.92; const g = G(k); g.userData.face = f; return tick(g, t => { k.rotation.z = Math.sin(t * 2) * 0.12; k.position.y = 0.92 + Math.sin(t * 2.4) * 0.06; }); },
  gear(c = 'gray') { const k = G(rot(cyl(0.5, 0.5, 0.3, c, 0, 0, 0), Math.PI / 2)); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; k.add(rot(box(0.24, 0.26, 0.28, c, Math.cos(a) * 0.56, Math.sin(a) * 0.56, 0, 0.05), 0, 0, a)); } k.position.y = 0.86; const g = G(k); put(g, 0.88, 0.18, 0.18, 0.85); return tick(g, t => { k.rotation.z = t * 0.6; }); },
  box(c = 'brown') { const g = G(box(1.1, 0.95, 0.95, c, 0, 0.5, 0, 0.07), box(0.22, 0.97, 0.97, '#e6c79a', 0, 0.5, 0, 0.04)); return put(g, 0.52, 0.5, 0.22, 0.95); },
  scale(c = 'yellow') { const b = G(box(1.5, 0.08, 0.1, c, 0, 0, 0, 0.03)); for (const x of [-0.7, 0.7]) { b.add(cyl(0.012, 0.012, 0.4, 'gray', x, -0.2, 0, 8), cyl(0.3, 0.18, 0.1, c, x, -0.44, 0)); } b.position.y = 1.42; const g = G(cyl(0.4, 0.48, 0.12, '#46506b', 0, 0.06, 0), cyl(0.06, 0.08, 1.35, '#46506b', 0, 0.75, 0), sph(0.12, c, 0, 1.46, 0), b); return tick(g, t => { b.rotation.z = Math.sin(t * 1.4) * 0.14; }); },
  screen(c = 'dark') { const g = G(box(1.7, 1.15, 0.14, c, 0, 1.02, 0, 0.08), box(1.52, 0.97, 0.04, '#1f2747', 0, 1.02, 0.07, 0.02), box(0.16, 0.4, 0.12, c, 0, 0.3, 0, 0.04), box(0.8, 0.08, 0.42, c, 0, 0.06, 0, 0.03)), bars = []; for (let i = 0; i < 6; i++) { const m = box(0.15, 0.6, 0.03, ['green', 'teal', 'blue', 'purple', 'pink', 'yellow'][i], -0.55 + i * 0.22, 0.65, 0.1, 0.01, { emissive: COLORS[['green', 'teal', 'blue', 'purple', 'pink', 'yellow'][i]], emissiveIntensity: 0.5 }); bars.push(m); g.add(m); } return tick(g, t => bars.forEach((m, i) => { const s = 0.45 + 0.45 * Math.abs(Math.sin(t * 1.1 + i * 1.3)); m.scale.y = s; m.position.y = 0.62 + 0.3 * s; })); },
  flag(c = 'green') { const f = box(0.85, 0.52, 0.05, c, 0.45, 1.38, 0, 0.03), g = G(cyl(0.05, 0.05, 1.7, 'gray', 0, 0.85, 0), cyl(0.3, 0.36, 0.1, '#46506b', 0, 0.05, 0), sph(0.08, 'yellow', 0, 1.74, 0), f); return tick(g, t => { f.rotation.y = Math.sin(t * 3) * 0.25; }); },
  tree(c = 'green') { return G(cyl(0.1, 0.14, 0.5, 'brown', 0, 0.25, 0), sph(0.48, c, 0, 0.85, 0), sph(0.34, c, 0.22, 1.22, 0.05), sph(0.32, c, -0.24, 1.12, 0.08)); },
  rocket(c = 'red') { const k = G(cap(0.34, 0.6, 'white', 0, 0.85, 0), cone(0.34, 0.5, c, 0, 1.6, 0)); for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + 0.5; k.add(rot(box(0.1, 0.42, 0.34, c, Math.cos(a) * 0.38, 0.42, Math.sin(a) * 0.38, 0.04), 0, -a + Math.PI / 2)); } const f = face(0.14, 0.8); f.position.set(0, 1.02, 0.33); k.add(f); const g = G(k); g.userData.face = f; return tick(g, t => { k.position.y = 0.1 + Math.sin(t * 2.5) * 0.08; }); },
  filter(c = 'purple') { const g = G(cyl(0.75, 0.2, 0.8, c, 0, 1.15, 0), cyl(0.16, 0.16, 0.5, c, 0, 0.5, 0), rot(tor(0.75, 0.07, '#d9cffd', 0, 1.55, 0), Math.PI / 2)); put(g, 1.2, 0.56, 0.18, 0.85); g.userData.face.rotation.x = 0.5; return g; },
  bucketleak(c = 'blue') { return B.bucket(c); },
  hand(c = 'yellow') { const g = G(box(0.8, 0.8, 0.3, '#ffd9b8', 0, 0.75, 0, 0.18), ...[-0.3, -0.1, 0.1, 0.3].map((x, i) => cap(0.09, 0.4, '#ffd9b8', x, 1.28 + [0, 0.08, 0.1, 0.02][i], 0)), rot(cap(0.09, 0.3, '#ffd9b8', 0.5, 0.8, 0), 0, 0, -0.8), box(0.7, 0.3, 0.36, c, 0, 0.25, 0, 0.1)); return put(g, 0.78, 0.17, 0.17, 0.8); },
  skull(c = 'white') { const g = G(sph(0.55, c, 0, 0.95, 0), box(0.55, 0.36, 0.5, c, 0, 0.42, 0.08, 0.12)); put(g, 0.95, 0.5, 0.2, 1); g.userData.mood0 = 'dead'; return g; },
  trash(c = 'gray') { const g = G(cyl(0.5, 0.42, 0.95, c, 0, 0.5, 0), cyl(0.58, 0.58, 0.12, '#8b93a8', 0, 1.03, 0), box(0.3, 0.1, 0.1, '#8b93a8', 0, 1.14, 0, 0.04)); return put(g, 0.6, 0.47, 0.18, 0.85); },
  medal(c = 'yellow') { return B.star(c); },
  ghost(c = 'white') { const g = G(cap(0.5, 0.5, c, 0, 0.95, 0), ...[-0.32, 0, 0.32].map(x => sph(0.19, c, x, 0.42, 0.08))); put(g, 1.1, 0.48, 0.19, 0.95); return tick(g, t => { g.children.forEach(() => {}); }); },
  chip(c = 'green') { const g = G(box(1.15, 0.22, 1.15, c, 0, 0.7, 0, 0.06)); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) g.add(box(0.1, 0.06, 0.2, 'gray', -0.42 + i * 0.28, 0.7, s * 0.64, 0.02), box(0.2, 0.06, 0.1, 'gray', s * 0.64, 0.7, -0.42 + i * 0.28, 0.02)); g.children.forEach(m => { const y = m.position.z; m.position.set(m.position.x, 0.8 - y, 0); m.rotation.x = Math.PI / 2; }); return put(g, 0.84, 0.14, 0.2, 0.95); },
  tower(c = 'red') { const g = G(cone(0.5, 1.6, 'gray', 0, 0.8, 0, 4), sph(0.12, c, 0, 1.68, 0, { emissive: COLORS[c] || c, emissiveIntensity: 1 })), rs = [0.3, 0.5].map(r => { const o = tor(r, 0.025, c, 0, 1.68, 0); g.add(o); return o; }); return tick(g, t => rs.forEach((o, i) => o.scale.setScalar(0.7 + ((t * 0.8 + i * 0.5) % 1) * 0.6))); },
  block(c = 'blue') { return G(box(0.95, 0.8, 0.8, c, 0, 0.42, 0, 0.16)); },
  ball(c = 'blue') { return G(sph(0.46, c, 0, 0.48, 0)); },
  sign(c = 'brown') { return G(cyl(0.07, 0.08, 0.9, c, -1, 0.45, -0.06), cyl(0.07, 0.08, 0.9, c, 1, 0.45, -0.06), box(3.3, 1.6, 0.16, c, 0, 1.45, 0, 0.12), box(3.08, 1.38, 0.06, '#fffaf0', 0, 1.45, 0.08, 0.03)); },
};
export const KINDS = new Set([...Object.keys(B), 'grid', 'bars', 'ring', 'none']);
export function build(kind, color) {
  if (!B[kind]) throw new Error('unknown model ' + kind);
  const g = B[kind](color || undefined);
  g.userData.mood0 = g.userData.mood0 || 'ok';
  return g;
}
export function crown() { const g = G(cyl(0.3, 0.27, 0.16, 'yellow', 0, 0.08, 0, 24)); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.3; g.add(cone(0.09, 0.26, 'yellow', Math.cos(a) * 0.24, 0.26, Math.sin(a) * 0.24, 10), sph(0.045, 'red', Math.cos(a) * 0.24, 0.41, Math.sin(a) * 0.24)); } return g; }

/* puzzle tile: tabs on the right and lower side, matching notches on the left and upper side */
export function puzzleShape(p, P) {
  const h = P / 2 - 0.03, r = 0.3, n = 0.17, s = new T.Shape(), knob = (ax, ay, bx, by, out) => {
    const mx = (ax + bx) / 2, my = (ay + by) / 2, dx = Math.sign(bx - ax), dy = Math.sign(by - ay), ox = dy * out, oy = -dx * out;
    s.lineTo(mx - dx * n, my - dy * n);
    s.bezierCurveTo(mx - dx * n * 0.6 + ox * r * 0.3, my - dy * n * 0.6 + oy * r * 0.3, mx - dx * r * 1.15 + ox * r * 0.7, my - dy * r * 1.15 + oy * r * 0.7, mx - dx * r * 0.5 + ox * r * 1.25, my - dy * r * 0.5 + oy * r * 1.25);
    s.bezierCurveTo(mx - dx * r * 0.2 + ox * r * 1.42, my - dy * r * 0.2 + oy * r * 1.42, mx + dx * r * 0.2 + ox * r * 1.42, my + dy * r * 0.2 + oy * r * 1.42, mx + dx * r * 0.5 + ox * r * 1.25, my + dy * r * 0.5 + oy * r * 1.25);
    s.bezierCurveTo(mx + dx * r * 1.15 + ox * r * 0.7, my + dy * r * 1.15 + oy * r * 0.7, mx + dx * n * 0.6 + ox * r * 0.3, my + dy * n * 0.6 + oy * r * 0.3, mx + dx * n, my + dy * n);
    s.lineTo(bx, by);
  };
  // shape space: x right, y up (board "down" is -y)
  s.moveTo(-h, h);
  p.up ? knob(-h, h, h, h, 1) : s.lineTo(h, h);         // travelling right along the upper side: "out" 1 means into the tile
  p.right ? knob(h, h, h, -h, -1) : s.lineTo(h, -h);    // tab to the right
  p.down ? knob(h, -h, -h, -h, -1) : s.lineTo(-h, -h);  // tab downwards
  p.left ? knob(-h, -h, -h, h, 1) : s.lineTo(-h, h);
  return s;
}
export function puzzleTile(p, P, material) {
  const g = new T.ExtrudeGeometry(puzzleShape(p, P), { depth: 0.24, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.04, bevelSegments: 3, curveSegments: 14 });
  g.rotateX(-Math.PI / 2);
  const m = new T.Mesh(g, material); m.receiveShadow = true; m.castShadow = true; m.position.y = -0.29; return m;
}
