/* Draws one moment of a compiled timeline: the 3D scene on a WebGL canvas and all text on a 2D canvas above it.
   draw(t) depends only on t, never on the previous frame. */
import * as T from './vendor/three.module.js';
import { COLORS, val, stepVal, stepAt, extent, boardLayout, ease, SCENE_OUT } from './timeline.js';
import { build, crown, mat, box, puzzleTile } from './models.js';

export const W = 1920, H = 1080;
const FONT = '"Nunito", "Baloo 2", "Segoe UI", system-ui, -apple-system, Roboto, sans-serif', INK = '#2b2d42';
const SKY = { day: ['#3d9bff', '#d3eeff', '#63d18b', '#b98350'], dusk: ['#5a4be0', '#ffb394', '#9d86ff', '#6a50ad'], night: ['#161b45', '#4a4c9c', '#7f8cf0', '#4a4f8f'], storm: ['#2b1838', '#a8445c', '#b27a94', '#64405a'], mint: ['#45c4ae', '#e4fff6', '#7fe0a4', '#b0825a'], rose: ['#ff8db5', '#fff1f4', '#ffb3c6', '#c07a8e'] };
const CH = ['blue', 'pink', 'teal', 'orange', 'purple', 'green', 'red', 'yellow'];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const rnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const col = c => COLORS[c] || c;

export class World {
  constructor(gl, overlay, opts = {}) {
    this.cv = gl; this.ov = overlay; this.c = overlay.getContext('2d');
    this.r = new T.WebGLRenderer({ canvas: gl, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!opts.export });
    this.r.shadowMap.enabled = true; this.r.shadowMap.type = T.PCFSoftShadowMap;
    this.r.toneMapping = T.NeutralToneMapping; this.r.toneMappingExposure = 1.0;
    this.cam = new T.PerspectiveCamera(30, W / H, 0.5, 200);
    this.cam.setViewOffset(W, H, 0, 26, W, H);
    this.subsOn = true; this.catalog = opts.catalog || [];
    this.cache = new Map(); this.rects = [];
    const s = this.s = new T.Scene();
    this.env(s);
    this.hemi = new T.HemisphereLight('#ffffff', '#b9a8d8', 1.15); s.add(this.hemi);
    const d = this.sun = new T.DirectionalLight('#fff3df', 2.3); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); d.shadow.bias = -0.0006; d.shadow.normalBias = 0.03; d.shadow.radius = 5; s.add(d, d.target);
    this.skyMat = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { a: { value: new T.Color() }, b: { value: new T.Color() }, st: { value: 0 }, t: { value: 0 } },
      vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `varying vec3 p; uniform vec3 a,b; uniform float st,t; float h(vec2 v){return fract(sin(dot(v,vec2(12.9898,78.233)))*43758.5453);}
        void main(){ vec3 n=normalize(p); float y=smoothstep(-.75,.12,n.y); vec3 c=mix(b,a,y); vec2 g=vec2(atan(n.x,-n.z)*60., n.y*60.); vec2 q=fract(g)-.5; float s=h(floor(g)); float tw=.6+.4*sin(t*2.+s*40.); c+=st*step(.93,s)*smoothstep(.16,.0,length(q))*tw; gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` });
    const dome = new T.Mesh(new T.SphereGeometry(90, 32, 24), this.skyMat); dome.renderOrder = -10; this.dome = dome; s.add(dome);
    this.clouds = Array.from({ length: 7 }, (_, i) => { const g = new T.Group(); for (let k = 0; k < 4; k++) { const m = new T.Mesh(new T.SphereGeometry(1, 16, 12), new T.MeshStandardMaterial({ color: '#ffffff', roughness: 1, transparent: true, opacity: 0.85 })); m.position.set((k - 1.5) * 1.1, rnd(i * 9 + k) * 0.5, 0); m.scale.setScalar(0.7 + rnd(i * 5 + k) * 0.6); g.add(m); } s.add(g); return g; });
    this.parts = new T.InstancedMesh(new T.BoxGeometry(0.16, 0.16, 0.05), new T.MeshStandardMaterial({ roughness: 0.5 }), 420); this.parts.frustumCulled = false; this.parts.instanceColor = new T.InstancedBufferAttribute(new Float32Array(420 * 3), 3); s.add(this.parts);
    this.dots = new T.InstancedMesh(new T.SphereGeometry(1, 12, 10), new T.MeshBasicMaterial({ toneMapped: false }), 500); this.dots.frustumCulled = false; this.dots.instanceColor = new T.InstancedBufferAttribute(new Float32Array(500 * 3), 3); s.add(this.dots);
    this.rings = Array.from({ length: 24 }, () => { const m = new T.Mesh(new T.RingGeometry(0.86, 1, 48), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, side: T.DoubleSide })); m.rotation.x = -Math.PI / 2; m.visible = false; s.add(m); return m; });
    this.halo = haloTexture();
    this.halos = Array.from({ length: 40 }, () => { const m = new T.Sprite(new T.SpriteMaterial({ map: this.halo, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); m.visible = false; s.add(m); return m; });
    this.resize(opts.width || W);
  }
  env(s) {
    const e = new T.Scene(), add = (c, i, x, y, z, w, h) => { const m = new T.Mesh(new T.BoxGeometry(w, h, 0.2), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i) })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
    e.background = new T.Color('#a9b6d8'); add('#ffffff', 5, 0, 8, 3, 8, 4); add('#ffe6c8', 3, -8, 3, 4, 3, 6); add('#c8dcff', 3, 8, 3, 4, 3, 6);
    const p = new T.PMREMGenerator(this.r); s.environment = p.fromScene(e, 0.05).texture; s.environmentIntensity = 0.55; p.dispose();
  }
  resize(w) { this.w = Math.round(w / 2) * 2; const h = Math.round(this.w * H / W / 2) * 2; this.r.setPixelRatio(1); this.r.setSize(this.w, h, false); this.ov.width = this.w; this.ov.height = h; }
  load(tl, video) { for (const b of this.cache.values()) this.drop(b); this.cache.clear(); this.tl = tl; this.v = video; }
  drop(b) { this.s.remove(b.g); b.own.forEach(g => g.dispose()); }

  /* ---------- building a scene ---------- */
  scene(S) {
    if (this.cache.has(S.i)) return this.cache.get(S.i);
    if (this.cache.size > 2) { const k = this.cache.keys().next().value; this.drop(this.cache.get(k)); this.cache.delete(k); }
    const g = new T.Group(), b = { g, n: {}, own: [], links: [], S }; this.s.add(g); this.cache.set(S.i, b);
    if (S.kind === 'world') { this.worldMap(b); return b; }
    const nodes = Object.values(S.nodes), onBoard = S.kind !== 'chapter';
    // everything a node ever reaches must fit on the island
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (const n of nodes) { const e = extent(n), xs = n.tr.x.map(k => k.b), zs = n.tr.z.map(k => k.b); x0 = Math.min(x0, ...xs.map(x => x - e.hx)); x1 = Math.max(x1, ...xs.map(x => x + e.hx)); z0 = Math.min(z0, ...zs.map(z => z - e.hz)); z1 = Math.max(z1, ...zs.map(z => z + e.hz)); }
    b.box = { x0, x1, z0, z1 };
    if (onBoard) {
      const L = this.tl.layout, wd = L.cols * L.P, dp = L.rows * L.P;
      const table = box(wd + 1.3, 0.5, dp + 1.3, '#3a3f7a', 0, -0.62, 0, 0.24); table.castShadow = false; g.add(table);
      b.tiles = L.at.map((p, i) => {
        const real = puzzleTile(p, L.P, mat(CH[i % 8], { roughness: 0.55 })), ghost = new T.Mesh(real.geometry, new T.MeshStandardMaterial({ color: '#8f97e0', transparent: true, opacity: 0.22, roughness: 0.9 }));
        ghost.position.y = -0.33; ghost.scale.y = 0.35; b.own.push(real.geometry);
        const t = new T.Group(); t.position.set(p.x, 0, p.z); ghost.position.x = p.x; ghost.position.z = p.z; t.add(real); g.add(t, ghost); return { t, ghost };
      });
      b.box = { x0: -wd / 2, x1: wd / 2, z0: -dp / 2, z1: dp / 2 };
    } else {
      const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0 + 2.2, d = z1 - z0 + 2.4;
      const top = box(w, 0.5, d, '#8fe0a8', cx, -0.25, cz, 0.24), under = box(w - 0.5, 1.0, d - 0.5, '#c79a6b', cx, -0.85, cz, 0.45);
      top.material = top.material.clone(); under.material = under.material.clone(); b.own.push(top.material, under.material); b.top = top.material; b.under = under.material; g.add(top, under);
      for (let i = 0; i < 4; i++) { const r = box(0.9 + rnd(i) * 0.8, 0.9, 0.9, '#a97f56', cx + (i - 1.5) * w / 5, -1.45 - rnd(i + 3) * 0.3, cz, 0.35); r.castShadow = false; g.add(r); }
      const spots = [[x0 - 0.5, z0 - 0.45], [x1 + 0.5, z0 - 0.5], [x0 - 0.65, z1 + 0.35], [x1 + 0.6, z1 + 0.5]];
      spots.forEach(([x, z], i) => { const q = build('tree', ['green', 'teal', 'green', 'pink'][(i + S.i) % 4]); q.scale.setScalar(0.42 + rnd(i + S.i * 7) * 0.2); q.position.set(x, 0, z); g.add(q); });
      for (let i = 0; i < 10; i++) { const f = new T.Mesh(FLOWER, mat(['yellow', 'pink', 'white'][i % 3])); f.position.set(cx + (rnd(i * 3 + S.i) - 0.5) * (w - 0.8), 0.04, z1 + 0.35 + rnd(i * 7 + S.i) * 0.6); f.scale.setScalar(0.6 + rnd(i) * 0.5); g.add(f); }
    }
    // deep scenes are seen from higher up, so that back-row labels do not cover the front row
    let deep = 0; for (const p of nodes) for (const q of nodes) if (q.z > p.z + 1 && Math.abs(p.x - q.x) < 2.1) deep = 1;
    b.el = onBoard ? 0.98 : deep ? 0.86 : 0.6;
    for (const n of nodes) b.n[n.id] = this.node(n, g, b);
    return b;
  }
  node(n, parent, b) {
    const g = new T.Group(), o = { g, n, seed: rnd(n.id.length * 7 + n.id.charCodeAt(0) + (n.id.charCodeAt(1) || 0) * 3) * 10 }; parent.add(g);
    if (n.kind === 'grid') {
      o.cells = n.cells.map((r, i) => r.map((_, j) => { const m = box(n.cw - 0.08, 0.54, 0.2, 'white', (j - (n.cols - 1) / 2) * n.cw, (n.rows - 1 - i) * 0.62 + 0.42, 0, 0.09); g.add(m); return m; }));
      const base = box(n.cols * n.cw + 0.3, 0.14, 0.7, '#5b6584', 0, 0.05, 0, 0.06); g.add(base);
    } else if (n.kind === 'bars') {
      o.bars = n.bars.map((_, i) => { const m = box(0.6, 1, 0.6, 'blue', (i - (n.count - 1) / 2) * 0.84, 0.5, 0, 0.1); g.add(m); return m; });
      g.add(box(n.count * 0.84 + 0.2, 0.12, 0.95, '#5b6584', 0, 0.03, 0, 0.05));
    } else if (n.kind === 'ring') {
      const m = new T.Mesh(new T.TorusGeometry(n.r, 0.09, 12, 80), mat(n.color || 'white')); m.rotation.x = Math.PI / 2; m.position.y = 0.08; m.castShadow = true; g.add(m); b.own.push(m.geometry);
    } else if (n.kind !== 'none') { o.m = build(n.kind, n.color); g.add(o.m); }
    if (n.st.crown.length > 1 || n.st.crown[0].v) { o.crown = crown(); o.crown.position.y = extent(n).h + 0.02; g.add(o.crown); }
    return o;
  }
  worldMap(b) {
    const list = this.catalog, L = boardLayout(list.length), cols = 9, rows = Math.ceil(list.length / cols), P = 2.5; b.world = [];
    const hues = { start: 'yellow', blocks: 'blue', apply: 'purple', cases: 'pink', big: 'green' };
    list.forEach((v, i) => {
      const r = Math.floor(i / cols), c = i % cols, has = (rr, cc) => rr >= 0 && cc >= 0 && cc < cols && rr * cols + cc < list.length;
      const p = { right: has(r, c + 1), left: has(r, c - 1), down: has(r + 1, c), up: has(r - 1, c) }, cur = v.id === this.v.id;
      const m = puzzleTile(p, P, mat(cur ? 'yellow' : hues[v.group] || 'teal', cur ? { emissive: COLORS.yellow, emissiveIntensity: 0.35 } : { roughness: 0.6 })), t = new T.Group(); b.own.push(m.geometry);
      t.add(m); const [k, kc] = v.kind.split('.'); const q = build(k, kc); q.scale.setScalar(0.66); q.position.z = -0.25; t.add(q); t.position.set((c - (cols - 1) / 2) * P, 0, (r - (rows - 1) / 2) * P); b.g.add(t); b.world.push({ t, v, cur, q });
    });
    const table = box(cols * P + 1.2, 0.5, rows * P + 1.2, '#3a3f7a', 0, -0.62, 0, 0.24); b.g.add(table);
    b.box = { x0: -cols * P / 2, x1: cols * P / 2, z0: -rows * P / 2, z1: rows * P / 2 };
  }

  /* ---------- camera ---------- */
  fit(bx, h, key, el = 0.58) {
    this.fits = this.fits || new Map(); if (this.fits.has(key)) return this.fits.get(key);
    const cx = (bx.x0 + bx.x1) / 2, cz = (bx.z0 + bx.z1) / 2, P = [], v = new T.Vector3();
    for (const x of [bx.x0, bx.x1]) for (const z of [bx.z0, bx.z1]) P.push([x, 0, z], [x, h, z]);
    let d = 9, y = 0.8;
    for (let it = 0; it < 60; it++) {
      this.place(cx, y, cz, d, 0, el);
      let mx = 0, lo = 1, hi = -1; for (const p of P) { v.set(...p).project(this.cam); mx = Math.max(mx, Math.abs(v.x)); lo = Math.min(lo, v.y); hi = Math.max(hi, v.y); }
      const mid = (lo + hi) / 2, want = 0.09, over = Math.max(mx / 0.86, (hi - lo) / 1.16);
      y += (mid - want) * d * 0.25; if (Math.abs(over - 1) < 0.01 && Math.abs(mid - want) < 0.01) break; d *= 1 + (over - 1) * 0.6; d = Math.max(d, 8.5); if (d === 8.5 && over < 1 && Math.abs(mid - want) < 0.01) break;
    }
    const f = { cx, cz, y, d }; this.fits.set(key, f); return f;
  }
  place(x, y, z, d, a, el = 0.58) { this.cam.position.set(x + Math.sin(a) * Math.cos(el) * d, y + Math.sin(el) * d, z + Math.cos(a) * Math.cos(el) * d); this.cam.lookAt(x, y, z); this.cam.updateMatrixWorld(); }
  camera(S, b, t) {
    const get = k => {
      if (!k.ids) { let h = 2.1; if (S.nodes) for (const n of Object.values(S.nodes)) if (!n.tile && n.tile !== 0) h = Math.max(h, extent(n).h * 0.98); return this.fit(b.box, h, this.v.id + S.i + 'all', b.el); }
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, h = 1; for (const i of k.ids) { const n = S.nodes[i], e = extent(n), x = val(n.tr.x, k.t + 1), z = val(n.tr.z, k.t + 1); x0 = Math.min(x0, x - e.hx - 0.4); x1 = Math.max(x1, x + e.hx + 0.4); z0 = Math.min(z0, z - e.hz); z1 = Math.max(z1, z + e.hz + 0.3); h = Math.max(h, e.h + 0.3); }
      return this.fit({ x0, x1, z0, z1 }, h, this.v.id + S.i + k.ids.join() + k.t.toFixed(1), b.el);
    };
    let i = 0; while (i + 1 < S.cam.length && S.cam[i + 1].t <= t) i++;
    let f = get(S.cam[i]); if (i) { const p = get(S.cam[i - 1]), u = ease.io(clamp((t - S.cam[i].t) / 1.2)); f = { cx: p.cx + (f.cx - p.cx) * u, cz: p.cz + (f.cz - p.cz) * u, y: p.y + (f.y - p.y) * u, d: p.d + (f.d - p.d) * u }; }
    const s = t - S.t0, inn = 1 - ease.out(clamp(s / 1.6)); let a = Math.sin(s * 0.22) * 0.07 + inn * 0.35, d = f.d * (1 + inn * 0.28), el = b.el;
    if (S.kind === 'world') { const u = ease.io(clamp((s - 0.2) / 3.2)); const c = b.world.find(w => w.cur); if (c) { const p = c.t.position; f = { cx: p.x * (1 - u) + f.cx * u, cz: p.z * (1 - u) + f.cz * u, y: 0.6 * (1 - u) + f.y * u, d: 9 * (1 - u) + f.d * u }; d = f.d; } a = Math.sin(s * 0.3) * 0.08; el = 0.55 + u * 0.2; }
        if (S.kind === 'finale') a = Math.sin(s * 0.16) * 0.14 + inn * 0.4;
    let sx = 0, sy = 0; for (const q of S.shakes) { const k = t - q; if (k > 0 && k < 0.5) { const m = (0.5 - k) * 0.35; sx += Math.sin(k * 70) * m; sy += Math.cos(k * 83) * m; } }
    this.place(f.cx + sx, f.y + sy, f.cz, d, a, el);
    this.sun.position.set(f.cx - 6, 13, f.cz + 8); this.sun.target.position.set(f.cx, 0, f.cz); this.sun.target.updateMatrixWorld();
    const q = this.sun.shadow.camera, R = Math.min(17, Math.max(8, d * 0.62)); if (q.right !== R) { q.left = -R; q.right = R; q.top = R; q.bottom = -R; q.far = 45; q.updateProjectionMatrix(); }
  }
  px(x, y, z) { const v = V.set(x, y, z).project(this.cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }

  /* ---------- one frame ---------- */
  draw(t) {
    const tl = this.tl; t = clamp(t, 0, tl.total - 0.001);
    let S = tl.scenes[0]; for (const s of tl.scenes) if (s.t0 <= t) S = s;
    const b = this.scene(S); for (const q of this.cache.values()) q.g.visible = q === b;
    this.sky(S, b, t); this.camera(S, b, t);
    this.np = 0; this.nd = 0; this.nr = 0; this.nh = 0; this.rects = []; this.texts = [];
    const c = this.c; c.setTransform(this.w / W, 0, 0, this.w / W, 0, 0); c.clearRect(0, 0, W, H); c.textBaseline = 'middle'; c.textAlign = 'center';
    const pos = {};
    if (S.kind === 'world') this.drawWorld(S, b, t); else {
      if (b.tiles) this.drawTiles(S, b, t);
      for (const id in b.n) pos[id] = this.drawNode(S, b, b.n[id], t);
      this.drawLinks(S, b, pos, t); this.drawPackets(S, pos, t); this.drawFx(S, pos, t);
      for (const s of S.says) if (t >= s.t0 && t < s.t1 && pos[s.id].s > 0.3) this.bubble(s, pos[s.id], t);
    }
    for (const [m, n] of [[this.parts, this.np], [this.dots, this.nd]]) { m.count = n; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; m.visible = n > 0; }
    for (let i = this.nr; i < this.rings.length; i++) this.rings[i].visible = false;
    for (let i = this.nh; i < this.halos.length; i++) this.halos[i].visible = false;
    this.r.render(this.s, this.cam);
    this.hud(S, t);
  }
  sky(S, b, t) {
    const k = stepAt(S.sky, t), i = S.sky.indexOf(k), a = SKY[k.v], p = i ? SKY[S.sky[i - 1].v] : a, u = i ? clamp((t - k.t) / 0.9) : 1, L = (x, y) => new T.Color(x).lerp(new T.Color(y), u);
    this.skyMat.uniforms.a.value.copy(L(p[0], a[0])); this.skyMat.uniforms.b.value.copy(L(p[1], a[1]));
    const dark = s => (s === 'night' ? 1 : s === 'storm' ? 0.5 : s === 'dusk' ? 0.35 : 0), dn = dark(i ? S.sky[i - 1].v : k.v) * (1 - u) + dark(k.v) * u;
    this.skyMat.uniforms.st.value = dn; this.skyMat.uniforms.t.value = t; this.hemi.intensity = 1.15 - dn * 0.3; this.sun.intensity = 2.3 - dn * 0.5; this.sun.color.set(k.v === 'storm' ? '#ffc6c6' : k.v === 'night' ? '#e3e4ff' : '#fff3df');
    if (b.top) { b.top.color.copy(L(p[2], a[2])); b.under.color.copy(L(p[3], a[3])); }
    this.dome.position.copy(this.cam.position);
    this.clouds.forEach((g, i) => { const R = 34, x = ((rnd(i) * 60 + t * (0.25 + rnd(i + 9) * 0.3)) % 60) - 30; g.position.set(x, -9 - rnd(i + 4) * 7, -14 - rnd(i + 2) * 16); g.scale.setScalar(1.2 + rnd(i + 5)); g.children.forEach(m => { m.material.opacity = 0.8 - dn * 0.55; }); });
  }
  dot(x, y, z, s, c) { if (this.nd >= 500) return; M4.makeScale(s, s, s).setPosition(x, y, z); this.dots.setMatrixAt(this.nd, M4); this.dots.setColorAt(this.nd++, C.set(col(c))); }
  part(x, y, z, s, a, c) { if (this.np >= 420) return; Q.setFromEuler(E.set(a, a * 1.3, a * 0.7)); M4.compose(V2.set(x, y, z), Q, V3.set(s, s, s)); this.parts.setMatrixAt(this.np, M4); this.parts.setColorAt(this.np++, C.set(col(c))); }
  ring(x, y, z, s, c, o) { const m = this.rings[this.nr++]; if (!m) return; m.visible = true; m.position.set(x, y, z); m.scale.setScalar(s); m.material.color.set(col(c)); m.material.opacity = o; }
  glow(x, y, z, s, c, o) { const m = this.halos[this.nh++]; if (!m) return; m.visible = true; m.position.set(x, y, z); m.scale.setScalar(s); m.material.color.set(col(c)); m.material.opacity = o; }
  drawTiles(S, b, t) {
    b.tiles.forEach(({ t: g, ghost }, i) => {
      const n = Object.values(S.nodes)[i], dr = S.drops.find(d => d.i === i); let y = 0, r = 0, on = n.placed;
      if (dr) { const u = clamp((t - dr.t) / 0.75); y = 7 * (1 - bounce(u)); r = (1 - ease.out(u)) * 0.7; on = t > dr.t - 0.05; if (u >= 0.93) { const k = clamp((t - dr.t - 0.7) / 0.9); if (k < 1) { this.ring(g.position.x, 0.05, g.position.z, 1 + k * 2.6, 'yellow', 1 - k); for (let q = 0; q < 26; q++) { const a = q / 26 * 6.28, v = 1.4 + rnd(q) * 2.2; this.part(g.position.x + Math.cos(a) * v * k * 1.2, 0.2 + (3.2 * k - 3.6 * k * k) * (0.5 + rnd(q + 5)), g.position.z + Math.sin(a) * v * k * 1.2, 1 - k * 0.7, k * 9 + q, CH[q % 8]); } } } }
      if (S.kind === 'finale' || S.kind === 'intro') { const u = clamp((t - S.t0 - 0.1 - i * 0.07) / 0.6); if (S.kind === 'finale') y = Math.max(y, (1 - bounce(u)) * 3); }
      g.visible = on; ghost.visible = !on || (dr && y > 0.3); g.position.y = y; g.rotation.set(r * 0.5, 0, r); n._y = y; n._on = on;
      if (ghost.visible) { const [x, yy] = this.px(g.position.x, 0, g.position.z); this.txt('?', x, yy, 54, 'rgba(255,255,255,' + (0.35 + 0.15 * Math.sin(t * 2 + i)) + ')', 800); }
    });
  }
  drawNode(S, b, o, t) {
    const n = o.n, onTile = n.tile !== undefined, s = onTile ? (n._on ? 1 : 0) : Math.max(0, val(n.tr.s, t)), size = val(n.tr.size, t), k = s * size * (onTile ? 0.7 : 1) * (['grid', 'bars', 'ring', 'sign'].includes(n.kind) ? 1 : 1.16);
    const x = val(n.tr.x, t), z = val(n.tr.z, t) - (onTile ? 0.38 : 0), e = extent(n), mood = stepVal(n.st.mood, t), P = { x, z, s, y: onTile ? n._y : 0, h: e.h * k, hz: e.hz * k, k, n };
    o.g.visible = s > 0.01; if (!o.g.visible) return P;
    const mk = stepAt(n.st.mood, t), age = t - mk.t, dead = mood === 'dead' ? ease.out(clamp(age / 0.5)) : 0;
    const flat = n.kind === 'grid' || n.kind === 'bars' || n.kind === 'ring' || n.kind === 'sign';
    const bob = flat ? 0 : Math.abs(Math.sin(t * 2.1 + o.seed)) * 0.05 * (mood === 'dead' || mood === 'sleep' ? 0 : mood === 'happy' ? 3.2 : 1);
    o.g.position.set(x, P.y + bob, z); o.g.scale.set(k, k * (1 + (flat ? 0 : Math.sin(t * 4.2 + o.seed) * 0.012)), k);
    let shake = 0; for (const q of S.booms) if (q.id === n.id) { const d = t - q.t; if (d > 0 && d < 0.6) shake = Math.sin(d * 60) * 0.12 * (0.6 - d); } if (mood === 'angry') shake += Math.sin(t * 28) * 0.012;
    o.g.rotation.set(0, flat ? 0 : Math.sin(t * 0.7 + o.seed) * 0.12 - x * 0.018, shake + dead * 0.32 * (o.seed > 5 ? 1 : -1));
    if (o.m) {
      const u = o.m.userData; if (u.tick && mood !== 'dead') u.tick(mood === 'sleep' ? t * 0.15 : t + o.seed, o.m);
      if (u.face) { u.face.userData.set(mood === 'ok' ? u.mood0 : mood); const bl = (t + o.seed) % 3.7; u.face.userData.blink(bl < 0.13 ? 0.12 : 1); }
      if (mood === 'dead') { for (let i = 0; i < 5; i++) { const a = (t * 0.7 + i / 5) % 1; this.dot(x + Math.sin(i * 2 + t) * 0.18, P.y + P.h * 0.8 + a * 1.3, z, 0.1 + a * 0.14, i % 2 ? '#6b7088' : '#8b90a8'); } }
    }
    if (mood === 'sleep') { for (let i = 0; i < 2; i++) { const a = (t * 0.5 + i / 2) % 1, q = this.px(x + 0.5 * k + a * 0.4, P.y + P.h * 0.8 + a * 0.9, z); this.txt('z', q[0], q[1], 26 + a * 26, `rgba(255,255,255,${1 - a})`, 900, true); } }
    if (o.crown) { const c = stepAt(n.st.crown, t); o.crown.visible = !!c.v; if (c.v) { const u = clamp((t - c.t) / 0.5); o.crown.position.y = e.h - 0.02 + (1 - bounce(u)) * 1.6; o.crown.rotation.y = t; } }
    const gl = stepVal(n.st.glow, t); if (gl && !flat) { this.ring(x, P.y + 0.03, z, (e.hx + 0.12) * k * (1 + Math.sin(t * 4) * 0.03), gl, 0.95); this.glow(x, P.y + 0.7 * k, z - 0.4, 3.6 * k, gl, 0.42); }
    if (k > 0.4 && !flat && n.kind !== 'none') { const q0 = this.px(x, P.y + 0.1, z), q1 = this.px(x, P.y + P.h * 0.9, z), hw = this.unit(x, 0.5, z) * e.hx * k * 0.62; this.rects.push({ kind: 'model', x: q0[0] - hw, y: q1[1], w: hw * 2, h: q0[1] - q1[1], id: n.id, z, text: n.id }); }
    const A = clamp(s * 1.4 - 0.4), label = stepVal(n.st.label, t), note = stepVal(n.st.note, t), c = this.c; c.globalAlpha = A;
    if (o.cells) { n.cells.forEach((row, i) => row.forEach((list, j) => { const q = stepAt(list, t), m = o.cells[i][j], u = q.t ? clamp((t - q.t) / 0.4) : 1, sc = 1 + Math.sin(u * Math.PI) * 0.16; m.material = mat(q.color); m.scale.setScalar(sc); m.position.z = Math.sin(u * Math.PI) * 0.15; if (q.text) { const [px, py] = this.px(x + m.position.x * k, m.position.y * k, z + 0.12), h = this.unit(x + m.position.x, m.position.y, z), max = (n.cw - 0.2) * k * h; this.fitTxt(q.text, px, py, 0.33 * k * h, max, ink(q.color), 800); } })); }
    if (o.bars) { const nm = stepVal(n.names, t); o.bars.forEach((m, i) => { const h = Math.max(0.04, val(n.bars[i], t) * 0.26); m.scale.y = h; m.position.y = h / 2 + 0.05; m.material = mat(stepVal(n.barColor[i], t)); if (nm[i]) { const [px, py] = this.px(x + m.position.x * k, 0, z + 0.55), un = this.unit(x, 0, z); this.fitTxt(nm[i], px, py + 6, 28, un * 0.84 * k - 6, '#fff', 800, true); } }); }
    if (n.kind === 'sign') { const L = label.split('/').map(q => q.trim()), un = this.unit(x, 1.4, z) * k; L.forEach((q, i) => { const [px, py] = this.px(x, (1.45 + ((L.length - 1) / 2 - i) * (L.length > 3 ? 0.31 : 0.4)) * k, z + 0.13); this.fitTxt(q, px, py, un * (L.length > 3 ? 0.24 : 0.3), un * 2.8, i || L.length === 1 ? INK : '#6a45e0', i ? 700 : 900); }); }
    else if (n.kind === 'block' || n.kind === 'ball') { const un = this.unit(x, 0.45, z) * k, [px, py] = this.px(x, P.y + bob + 0.46 * k, z + 0.42 * k); if (label) this.fitTxt(label, px, py, un * 0.34, un * (n.kind === 'ball' ? 0.78 : 0.84), ink(n.color || 'blue'), 900); }
    else if (label) { const by = o.bars ? 46 : 0, [px, py] = this.px(x, P.y, z + P.hz * (onTile ? 0.95 : 0.8)); this.plate(label, px, py + 26 + by, onTile ? 29 : 32, gl, S, onTile ? this.unit(x, 0, z) * 2.4 : 420, n.id); }
    if (note) { const [px, py] = this.px(x, P.y, z + P.hz * 0.8), off = (n.kind === 'block' || n.kind === 'ball' || n.kind === 'sign' || !label) ? 22 : 26 + (this.lastH || 40) * 0.5 + 23 + (o.bars ? 46 : 0), nt = stepAt(n.st.note, t), u = ease.back(clamp((t - nt.t) / 0.35)); this.pill(note, px, py + off, 25 * (0.6 + 0.4 * u), '#fff3c4', '#6b4a00', 'note', n.id); }
    c.globalAlpha = 1; return P;
  }
  unit(x, y, z) { const a = this.px(x, y, z), b = this.px(x, y + 0.5, z), c = this.px(x + 0.5, y, z); return Math.max(Math.hypot(c[0] - a[0], c[1] - a[1]), Math.hypot(b[0] - a[0], b[1] - a[1])) * 2; }
  drawLinks(S, b, pos, t) {
    S.links.forEach((l, i) => {
      if (t < l.t0 || (l.t1 !== undefined && t > l.t1 + 0.3)) { if (b.links[i]) b.links[i].visible = false; return; }
      const A = pos[l.a], B = pos[l.b]; if (!b.links[i]) { const m = new T.Mesh(LINK, l.color ? mat(l.color, { emissive: col(l.color), emissiveIntensity: 0.35 }) : mat('#ffffff', { roughness: 0.6 })); m.receiveShadow = true; b.links[i] = m; b.g.add(m); }
      const m = b.links[i], vis = Math.min(A.s, B.s); m.visible = vis > 0.4; if (!m.visible) return;
      let u = ease.out(clamp((t - l.t0) / 0.5)); if (l.t1 !== undefined) u *= 1 - clamp((t - l.t1) / 0.3);
      const dx = B.x - A.x, dz = B.z - A.z, len = Math.hypot(dx, dz) || 0.01; m.position.set(A.x + dx * u / 2, 0.07 + A.y, A.z + dz * u / 2); m.rotation.set(0, Math.atan2(dx, dz), 0); m.scale.set(1, 1, Math.max(0.01, len * u));
      if (u > 0.95) for (let k = 0, n = Math.max(2, Math.round(len / 1.1)); k < n; k++) { const q = (k / n + t * 0.35 / len * 1.6) % 1; this.dot(A.x + dx * q, 0.13 + A.y, A.z + dz * q, 0.055, l.color || '#9db4ff'); }
    });
  }
  drawPackets(S, pos, t) {
    S.packets.forEach((p, pi) => {
      const b = this.scene(S); b.pk = b.pk || []; const m = b.pk[pi], life = t - p.t0;
      if (life < 0 || life > p.per * (p.hops.length - 1) + 0.05) { if (m) m.visible = false; return; }
      const at = q => { const h = Math.min(p.hops.length - 2, Math.floor(q / p.per)), u0 = clamp(q / p.per - h), u = ease.io(u0) * 0.65 + u0 * 0.35, A = pos[p.hops[h]], B = pos[p.hops[h + 1]], len = Math.hypot(B.x - A.x, B.z - A.z), hop = 0.55 + len * 0.13, same = p.hops[h] === p.hops[h + 1]; const lane = (p.seed % 3 - 1) * 0.16 * (p.seed ? 1 : 0); return [A.x + (B.x - A.x) * u + (same ? Math.sin(u * 6.28) * 1.1 : 0), 0.75 + (same ? 0.6 : 0) + Math.sin(u * Math.PI) * hop + A.y, A.z + (B.z - A.z) * u + 0.35 + lane]; };
      const end = p.per * (p.hops.length - 1), last = life > end - p.per * 0.14; if (p.bad && last) { if (m) m.visible = false; const k = (life - end + p.per * 0.14) / (p.per * 0.14), q = at(end * 0.93); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; this.part(q[0] + Math.cos(a) * k * 0.8, q[1] + Math.sin(a) * k * 0.8, q[2] + 0.2, 1.2 - k, a + k * 5, 'red'); } const s = this.px(...q); this.txt('✕', s[0], s[1], 70, '#ff3b57', 900, true); return; }
      const [x, y, z] = at(life), sIn = clamp(life / 0.18) * clamp((end + 0.05 - life) / 0.14);
      if (p.shape) { let q = m; if (!q) { q = build(p.shape, p.color !== 'yellow' ? p.color : undefined); b.pk[pi] = q; b.g.add(q); if (q.userData.face) q.userData.face.userData.set('happy'); } q.visible = true; q.position.set(x, y - 0.35, z); q.scale.setScalar(0.46 * sIn); q.rotation.set(0, Math.sin(life * 4) * 0.3, Math.sin(life * 6) * 0.12); }
      else { this.dot(x, y, z, 0.2 * sIn, '#ffffff'); this.dot(x, y, z + 0.02, 0.215 * sIn, p.color); }
      this.glow(x, y, z, 1.5 * sIn, p.color, 0.75);
      for (let i = 1; i < 8; i++) { const q = life - i * 0.045; if (q < 0) break; const w = at(q); this.dot(w[0], w[1], w[2], 0.15 * (1 - i / 8) * sIn, p.color); }
      if (p.label) { const s = this.px(x, y + (p.shape ? 0.62 : 0.4), z); this.pill(p.label, s[0], s[1] - 14, 27, p.bad ? '#ffe0e5' : p.good ? '#dcf8e6' : '#ffffff', p.bad ? '#b3203a' : p.good ? '#0f6b3c' : INK, 'packet'); }
    });
  }
  drawFx(S, pos, t) {
    for (const p of S.pulses) { const u = (t - p.t) / 0.9; if (u > 0 && u < 1) for (const k of [0, 0.25]) { const v = clamp((u - k) / 0.75); if (v > 0) this.ring(pos[p.id].x, 0.06, pos[p.id].z, 0.8 + v * 2, 'yellow', 1 - v); } }
    for (const q of S.booms) { const u = (t - q.t) / 1.1, P = pos[q.id]; if (u <= 0 || u >= 1) continue; this.glow(P.x, 1, P.z + 0.5, 3 + u * 6, 'orange', (1 - u) * 0.9); for (let i = 0; i < 34; i++) { const a = rnd(i) * 6.28, v = 1.5 + rnd(i + 40) * 3; this.part(P.x + Math.cos(a) * v * u, 0.9 + (4.4 * rnd(i + 80) * u - 4.6 * u * u), P.z + 0.3 + Math.sin(a) * v * u, 1.4 * (1 - u) + 0.2, u * 10 + i, ['red', 'orange', 'yellow', 'dark'][i % 4]); } }
    for (const q of S.confetti) { const u = (t - q) / 2.8; if (u <= 0 || u >= 1) continue; const c = this.cam.position, f = this.scene(S).box, cx = (f.x0 + f.x1) / 2, w = f.x1 - f.x0 + 3; for (let i = 0; i < 130; i++) this.part(cx + (rnd(i) - 0.5) * w + Math.sin(u * 8 + i) * 0.3, 6.5 - u * (7 + rnd(i + 7) * 5) + 1.2 * rnd(i + 3), (f.z0 + f.z1) / 2 + (rnd(i + 11) - 0.3) * 5, 1.1 * clamp((1 - u) * 4), u * 14 + i, CH[i % 8]); }
  }
  drawWorld(S, b, t) {
    const s = t - S.t0; b.world.forEach((w, i) => {
      let y = 0; if (w.cur) { const u = clamp((s - 0.35) / 0.8); y = (1 - bounce(u)) * 6; const k = clamp((s - 1.05) / 1); if (k > 0 && k < 1) { this.ring(w.t.position.x, 0.05, w.t.position.z, 1 + k * 3, 'yellow', 1 - k); } this.glow(w.t.position.x, 0.8, w.t.position.z, 6, 'yellow', 0.35 + 0.15 * Math.sin(t * 3)); }
      w.t.position.y = y + (w.cur ? 0 : Math.sin(t * 1.4 + i * 0.6) * 0.04); const u = w.q.userData; if (u.tick) u.tick(t + i); if (u.face) u.face.userData.set(w.cur ? 'happy' : u.mood0);
      if (w.cur) return; const p = this.px(w.t.position.x, w.t.position.y, w.t.position.z + 0.72), un = this.unit(w.t.position.x, 0, w.t.position.z); this.fitTxt(w.v.short, p[0], p[1], un * 0.27, un * 2.1, '#fff', 800, true);
    });
    const w = b.world.find(q => q.cur); if (w) { const p = this.px(w.t.position.x, w.t.position.y, w.t.position.z + 0.8); this.plate(w.v.title, p[0], p[1] + 14, 38, 'orange', S, 460, 'cur'); }
  }

  modelRule(a, c) { if (a.kind === 'model' && c.kind === 'model') return true; const o = a.kind === 'model' ? c : a, m = a.kind === 'model' ? a : c; return o.kind === 'big' || o.kind === 'sub' || ((o.kind === 'say' || o.kind === 'name' || o.kind === 'note') && o.id !== m.id); }

  /* ---------- text ---------- */
  font(px, w = 800) { this.c.font = `${w} ${px.toFixed(1)}px ${FONT}`; }
  note(kind, x, y, w, h, id, text) { this.rects.push({ kind, x: x - w / 2, y: y - h / 2, w, h, id, text }); }
  txt(s, x, y, px, color, w = 800, out) { const c = this.c; this.font(px, w); if (out) { c.lineWidth = px * 0.2; c.strokeStyle = 'rgba(25,24,60,.75)'; c.lineJoin = 'round'; c.strokeText(s, x, y); } c.fillStyle = color; c.fillText(s, x, y); }
  fitTxt(s, x, y, px, max, color, w, out) { this.font(px, w); const m = this.c.measureText(s).width; if (m > max) px *= max / m; this.txt(s, x, y, px, color, w, out); this.texts.push({ px, text: s }); }
  rr(x, y, w, h, r) { const c = this.c; c.beginPath(); c.roundRect(x, y, w, h, r); }
  pill(s, x, y, px, bg, fg, kind, id) { const c = this.c; this.font(px, 800); const w = c.measureText(s).width + px * 1.1, h = px * 1.55; x = clamp(x, w / 2 + 12, W - w / 2 - 12); c.fillStyle = 'rgba(20,20,60,.18)'; this.rr(x - w / 2, y - h / 2 + 4, w, h, h / 2); c.fill(); c.fillStyle = bg; this.rr(x - w / 2, y - h / 2, w, h, h / 2); c.fill(); c.fillStyle = fg; c.fillText(s, x, y + 1); this.note(kind, x, y, w, h, id, s); }
  plate(s, x, y, px, gl, S, max, id) {
    const c = this.c; this.font(px, 800); let L = [s]; if (c.measureText(s).width > max - 30) { const w = s.split(' '); let best = null; for (let i = 1; i < w.length; i++) { const a = [w.slice(0, i).join(' '), w.slice(i).join(' ')], m = Math.max(...a.map(q => c.measureText(q).width)); if (!best || m < best.m) best = { a, m }; } if (best) L = best.a; }
    let w = Math.max(...L.map(q => c.measureText(q).width)); if (w > max - 24) { px *= (max - 24) / w; this.font(px, 800); w = Math.max(...L.map(q => c.measureText(q).width)); }
    w += px * 0.9; const lh = px * 1.12, h = lh * L.length + px * 0.42; y += (L.length - 1) * lh / 2; x = clamp(x, w / 2 + 12, W - w / 2 - 12);
    c.fillStyle = 'rgba(20,20,60,.2)'; this.rr(x - w / 2, y - h / 2 + 4, w, h, 14); c.fill(); c.fillStyle = 'rgba(255,255,255,.95)'; this.rr(x - w / 2, y - h / 2, w, h, 14); c.fill(); if (gl) { c.lineWidth = 5; c.strokeStyle = col(gl); c.stroke(); }
    c.fillStyle = INK; L.forEach((q, i) => c.fillText(q, x, y + (i - (L.length - 1) / 2) * lh + 1)); this.lastH = h + (L.length - 1) * lh; this.note('name', x, y, w, h, id, s);
  }
  wrap(s, max) { const out = []; let cur = ''; for (const w of s.split(' ')) { const n = cur ? cur + ' ' + w : w; if (cur && this.c.measureText(n).width > max) { out.push(cur); cur = w; } else cur = n; } out.push(cur); return out; }
  bubble(s, P, t) {
    const c = this.c, u = ease.back(clamp((t - s.t0) / 0.35)) * clamp((s.t1 - t) / 0.2), px = 31; if (u <= 0.02) return; this.font(px, 700); const L = this.wrap(s.text, 430), w = Math.max(...L.map(q => c.measureText(q).width)) + 48, h = L.length * px * 1.22 + 30;
    let [x, y] = this.px(P.x, P.y + P.h + 0.12, P.z); const tx = x, ty = y; y -= h / 2 + 24; x = clamp(x, w / 2 + 20, W - w / 2 - 20); y = Math.max(y, h / 2 + 92);
    c.save(); c.translate(tx, ty); c.scale(u, u); c.translate(-tx, -ty); c.fillStyle = 'rgba(20,20,60,.2)'; this.rr(x - w / 2, y - h / 2 + 6, w, h, 24); c.fill(); c.fillStyle = '#fff'; this.rr(x - w / 2, y - h / 2, w, h, 24); c.fill(); c.beginPath(); c.moveTo(tx - 16, y + h / 2 - 3); c.lineTo(tx + 16, y + h / 2 - 3); c.lineTo(tx, y + h / 2 + 22); c.fill(); c.fillStyle = INK; L.forEach((q, i) => c.fillText(q, x, y + (i - (L.length - 1) / 2) * px * 1.22 + 1)); c.restore(); this.note('say', x, y, w, h, P.n.id, s.text);
  }
  hud(S, t) {
    const c = this.c, tl = this.tl, v = this.v, s = t - S.t0, col8 = i => COLORS[CH[i % 8]];
    // top left: chapter, top right: pieces collected
    if (S.kind === 'chapter') { const ch = v.chapters[S.chapter], a = ease.out(clamp((s - 0.3) / 0.5)); this.font(34, 800); const w = c.measureText(ch.t).width + 118, x = 40 - (1 - a) * 500; c.fillStyle = 'rgba(28,26,66,.72)'; this.rr(x, 34, w, 62, 31); c.fill(); c.fillStyle = col8(S.chapter); c.beginPath(); c.arc(x + 31, 65, 24, 0, 7); c.fill(); c.textAlign = 'center'; this.txt(String(S.chapter + 1), x + 31, 66, 30, ink(CH[S.chapter % 8]), 900); c.textAlign = 'left'; this.txt(ch.t, x + 70, 66, 34, '#fff', 800); c.textAlign = 'center'; this.rects.push({ kind: 'chip', x, y: 34, w, h: 62, text: ch.t }); }
    if (S.kind === 'chapter' || S.kind === 'board') {
      const n = v.board.length, z = Math.min(34, 420 / n), got = S.kind === 'board' ? S.drops[0] ? S.drops[0].i + (t > S.drops[0].t + 0.7 ? 1 : 0) : 0 : v.board.findIndex(q => q[0] === v.chapters[S.chapter].piece);
      for (let i = 0; i < n; i++) { const x = W - 46 - (n - i) * (z + 6), on = i < got; c.fillStyle = on ? col8(i) : 'rgba(28,26,66,.35)'; this.rr(x, 48, z, z, 7); c.fill(); if (i < n - 1) { c.beginPath(); c.arc(x + z + 2, 48 + z / 2, z * 0.17, 0, 7); c.fill(); } }
    }
    if (S.kind === 'intro') { const a = ease.back(clamp((s - 0.35) / 0.7)), o = clamp((s - 0.35) / 0.3); c.save(); c.globalAlpha = o; c.translate(W / 2, 150); c.scale(a, a); let px = 104; this.font(px, 900); const m = c.measureText(v.title).width; if (m > 1650) px *= 1650 / m; this.txt(v.title, 0, 0, px, '#fff', 900, true); if (v.tag) this.txt(v.tag, 0, 84, 42, '#fff3c4', 700, true); c.restore(); }
    if (S.kind === 'finale') { const o = clamp((s - 0.3) / 0.5); c.globalAlpha = o; this.txt('The big picture', W / 2, 70, 58, '#fff', 900, true); c.globalAlpha = 1; }
    if (S.kind === 'world') { const o = clamp((s - 0.6) / 0.5); c.globalAlpha = o; this.txt('Where this fits', W / 2, 74, 58, '#fff', 900, true); c.globalAlpha = 1; }
    for (const b of S.bigs) { const T1 = Math.min(b.t1, S.t1 - 0.3); const cut = S.bigs.some(q => q !== b && Math.abs(q.t0 - b.t1) < 0.01); if (t < b.t0 || t > T1 + (cut ? 0 : 0.2)) continue; const u = ease.back(clamp((t - b.t0) / 0.4)), o = cut ? 1 : clamp((T1 + 0.2 - t) / 0.2); let px = 56; this.font(px, 900); let w = c.measureText(b.text).width; if (w > 1500) { px *= 1500 / w; w = 1500; } c.save(); c.globalAlpha = o; const y = S.kind === 'intro' ? 230 : S.kind === 'finale' ? 172 : 164; c.translate(W / 2, y); c.scale(u, u); const g = c.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, '#7253ed'); g.addColorStop(1, '#e0529c'); c.fillStyle = 'rgba(20,20,60,.25)'; this.rr(-w / 2 - 40, -px * 0.8 + 7, w + 80, px * 1.6, px * 0.8); c.fill(); c.fillStyle = g; this.rr(-w / 2 - 40, -px * 0.8, w + 80, px * 1.6, px * 0.8); c.fill(); this.txt(b.text, 0, 2, px, '#fff', 900); c.restore(); this.note('big', W / 2, y, w + 80, px * 1.6, '', b.text); }
    // iris wipe between scenes
    const inn = clamp(s / 0.55), outt = S.t1 && S !== tl.scenes[tl.scenes.length - 1] ? clamp((S.t1 - t) / (SCENE_OUT * 0.8)) : clamp((tl.total - t) / 0.6), k = Math.min(S.i ? ease.io(inn) : clamp(s / 0.8), ease.io(outt));
    if (k < 1) { const R = k * 1130; c.fillStyle = '#2a2360'; c.beginPath(); c.rect(0, 0, W, H); c.moveTo(W / 2 + R, H / 2); c.arc(W / 2, H / 2, R, 0, 7, true); c.fill(); }
    this.subtitle = ''; const q = tl.subs.find(x => t >= x.t0 && t < x.t1); if (q) { this.subtitle = q.text; if (this.subsOn) { const px = 45; this.font(px, 700); const L = this.wrap(q.text, 1640), w = Math.max(...L.map(z => c.measureText(z).width)) + 64, h = L.length * px * 1.28 + 26, y = H - 40 - h / 2; c.fillStyle = 'rgba(18,16,46,.82)'; this.rr(W / 2 - w / 2, y - h / 2, w, h, 22); c.fill(); L.forEach((z, i) => this.txt(z, W / 2, y + (i - (L.length - 1) / 2) * px * 1.28 + 2, px, '#fff', 700)); this.note('sub', W / 2, y, w, h, '', q.text); } }
  }
}
const V = new T.Vector3(), V2 = new T.Vector3(), V3 = new T.Vector3(), M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), C = new T.Color();
const FLOWER = new T.SphereGeometry(0.09, 10, 8), LINK = new T.BoxGeometry(0.13, 0.07, 1);
const ink = c => (['white', 'yellow', 'orange', 'green', 'teal', 'pink', 'gray', null, undefined].includes(c) ? INK : '#ffffff');
function bounce(u) { const n = 7.5625, d = 2.75; if (u < 1 / d) return n * u * u; if (u < 2 / d) return n * (u -= 1.5 / d) * u + 0.75; if (u < 2.5 / d) return n * (u -= 2.25 / d) * u + 0.9375; return n * (u -= 2.625 / d) * u + 0.984375; }
function haloTexture() { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(0.35, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); }
