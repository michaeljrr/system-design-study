/* Turns a video script (scripts/*.js) plus the length of each spoken line into a timeline.
   Everything on screen is a pure function of time, so seeking, playing and MP4 export show the same picture.
   No three.js here: node uses this file too (sound effects, checks). */

export const COLORS = {
  blue: '#5b9dff', green: '#3fc380', red: '#ff5d73', yellow: '#ffc93c', purple: '#9a7bff', pink: '#ff8fc0',
  teal: '#35c9c0', orange: '#ff9a4d', gray: '#a9b0c3', white: '#ffffff', dark: '#46506b', brown: '#b98457',
};
export const GAP = 0.38, SCENE_IN = 0.75, SCENE_OUT = 0.55;

/* ---------- text ---------- */
// "{shown|spoken}" gives a different pronunciation; "^" marks where the next step starts
export const shown = s => s.replace(/\^\s?/g, '').replace(/\{([^|}]*)\|[^}]*\}/g, '$1');
const SAY = [
  [/\bSQL\b/g, 'sequel'], [/\bNoSQL\b/g, 'no sequel'], [/\bMySQL\b/g, 'my sequel'], [/\bPostgreSQL\b/g, 'post-gress'], [/\bPostgres\b/g, 'post-gress'],
  [/\bQPS\b/g, 'queries per second'], [/\bp(\d\d+)\b/g, 'P $1'], [/\betcd\b/g, 'et-see-dee'], [/\bnginx\b/gi, 'engine X'],
  [/\bCRDTs\b/g, 'C R D Ts'], [/\bIDs\b/g, 'eye-dees'], [/\bID\b/g, 'eye-dee'], [/\bvs\b\.?/g, 'versus'], [/\bms\b/g, 'milliseconds'],
  [/\bGB\b/g, 'gigabytes'], [/\bMB\b/g, 'megabytes'], [/\bKB\b/g, 'kilobytes'], [/\bTB\b/g, 'terabytes'], [/\bPB\b/g, 'petabytes'],
  [/\bS3\b/g, 'S three'], [/\bH3\b/g, 'H three'], [/\bRAM\b/g, 'ram'], [/\bCAP\b/g, 'cap'], [/\bACID\b/g, 'acid'], [/\bJSON\b/g, 'jason'], [/\bJWT\b/g, 'J W T'],
  [/\bOAuth\b/g, 'oh-auth'], [/\bgRPC\b/g, 'G R P C'], [/\bGraphQL\b/g, 'graph Q L'], [/\bgeohash/g, 'geo-hash'], [/\bGeohash/g, 'Geo-hash'], [/\bLua\b/g, 'loo-ah'],
  [/\bWebSocket/g, 'web socket'], [/\bKafka\b/g, 'Kaf-ka'], [/\bFlink\b/g, 'Flink'], [/%/g, ' percent'], [/≈/g, 'about '], [/→/g, ' to '], [/×/g, ' times '],
];
export function spoken(s) {
  let t = s.replace(/\^\s?/g, '').replace(/\{[^|}]*\|([^}]*)\}/g, '$1');
  for (const [a, b] of SAY) t = t.replace(a, b);
  return t.replace(/[’‘]/g, "'").replace(/[“”"]/g, '').replace(/\s+/g, ' ').trim();
}
const weight = s => { let w = 0; for (const c of s) w += /[.!?]/.test(c) ? 6 : /[,:;]/.test(c) ? 3.5 : /\d/.test(c) ? 2.6 : 1; return w; };
/* Maps a position in the text (in weight units) to seconds, pinned to the real pauses in the recording. */
export function clock(text, line) {
  const [dur, ...gaps] = Array.isArray(line) ? line : [line], s = spoken(text), W = weight(s) || 1, pts = [[0, 0]];
  const re = /[.!?,:;]+(?=\s)/g; let m;
  while ((m = re.exec(s))) {
    const w = weight(s.slice(0, m.index + m[0].length)), [pw, pt] = pts[pts.length - 1], est = pt + (w - pw) / (W - pw) * (dur - pt);
    let best = null; for (const g of gaps) if (g > pt + 0.25 && (!best || Math.abs(g - est) < Math.abs(best - est))) best = g;
    if (best && Math.abs(best - est) < (/[.!?]/.test(m[0]) ? 0.9 : 0.5)) pts.push([w, best]);
  }
  pts.push([W, dur]);
  return w => { for (let i = 1; i < pts.length; i++) if (w <= pts[i][0]) { const [a, b] = [pts[i - 1], pts[i]]; return a[1] + (b[1] - a[1]) * (w - a[0]) / Math.max(1e-6, b[0] - a[0]); } return dur; };
}
export const splitSteps = s => s.split('^').map(x => x.trim());

function subtitleChunks(text, max = 68) {
  const words = shown(text).trim().split(/\s+/), out = [];
  let cur = '';
  const total = words.join(' ').length, parts = Math.ceil(total / max), aim = total / parts;
  for (const w of words) {
    const next = cur ? cur + ' ' + w : w;
    const breakHere = cur && (next.length > max || (cur.length > aim * 0.72 && /[.!?,:;]$/.test(cur)) || (/[.!?]$/.test(cur) && cur.length > 28));
    if (breakHere) { out.push(cur); cur = w; } else cur = next;
  }
  if (cur) out.push(cur);
  // no tiny orphan at the end
  if (out.length > 1 && out[out.length - 1].length < 14 && (out[out.length - 2] + out[out.length - 1]).length < max + 16) { const l = out.pop(); out[out.length - 1] += ' ' + l; }
  return out;
}

/* ---------- script structure ---------- */
export function beatsOf(v) {
  const out = [], add = (scene, kind, b, extra) => out.push(Object.assign({ scene, kind, text: b[0], steps: b.slice(1) }, extra));
  let s = 0;
  v.intro.forEach(b => add(s, 'intro', b)); s++;
  v.chapters.forEach((c, i) => {
    c.beats.forEach(b => add(s, 'chapter', b, { chapter: i })); s++;
    if (c.won) { add(s, 'board', [c.won], { chapter: i }); s++; }
  });
  v.finale.forEach(b => add(s, 'finale', b)); s++;
  if (v.outro) { add(s, 'world', [v.outro]); }
  return out;
}

/* ---------- node sizes, used for the camera and for checks ---------- */
export function extent(n) {
  if (n.kind === 'grid') return { hx: n.cols * n.cw / 2 + 0.2, h: n.rows * 0.62 + 0.45, hz: 0.5 };
  if (n.kind === 'bars') return { hx: n.count * 0.42 + 0.2, h: 3, hz: 0.5 };
  if (n.kind === 'sign') return { hx: 1.7, h: 2.3, hz: 0.4 };
  if (n.kind === 'ring') return { hx: n.r + 0.2, h: 0.4, hz: n.r + 0.2 };
  if (n.kind === 'queue') return { hx: 1.5, h: 1.6, hz: 0.7 };
  if (n.kind === 'block' || n.kind === 'ball') return { hx: 0.62, h: 1.1, hz: 0.55 };
  return { hx: 0.85, h: 2.05, hz: 0.8 };
}

export function parseSet(src) {
  const nodes = {};
  for (const line of src.split(/[;\n]/).map(s => s.trim()).filter(Boolean)) {
    const m = line.match(/^(\S+)\s+(\S+)\s+(\S+)\s+(\S+)\s*(.*)$/);
    if (!m) throw new Error('bad node: ' + line);
    let [, id, kind, x, z, label] = m, color = null;
    const [k, c] = kind.split('.'); kind = k; if (c) { color = c; if (!COLORS[c]) throw new Error('bad colour ' + c + ' in: ' + line); }
    if (x.includes('<')) { const [r, a] = x.split('<').map(Number); x = r * Math.cos(a * Math.PI / 180); z = +z - r * Math.sin(a * Math.PI / 180); }
    const n = { id, kind, color, x: +x, z: +z, label };
    if (Number.isNaN(n.x) || Number.isNaN(n.z)) throw new Error('bad position: ' + line);
    if (kind === 'grid') { const g = label.match(/^(\d+)x(\d+)(?:x([\d.]+))?\s*(.*)$/); if (!g) throw new Error('grid needs RxC: ' + line); n.rows = +g[1]; n.cols = +g[2]; n.cw = +(g[3] || 1.1); n.label = g[4]; }
    if (kind === 'bars') { const g = label.match(/^(\d+)\s*(.*)$/); n.count = +g[1]; n.label = g[2]; }
    if (kind === 'ring') { const g = label.match(/^([\d.]+)\s*(.*)$/); n.r = +g[1]; n.label = g[2]; }
    nodes[id] = n;
  }
  return nodes;
}

/* ---------- puzzle board: pieces fill a grid ---------- */
export function boardLayout(n) {
  const cols = n <= 4 ? n : n <= 6 ? 3 : n <= 8 ? 4 : n <= 10 ? 5 : n <= 12 ? 6 : n <= 14 ? 7 : 8, rows = Math.ceil(n / cols);
  const P = 2.5, out = [];
  for (let i = 0; i < n; i++) {
    const r = Math.floor(i / cols), c = i % cols;
    const has = (rr, cc) => rr >= 0 && cc >= 0 && cc < cols && rr * cols + cc < n;
    out.push({ x: (c - (cols - 1) / 2) * P, z: (r - (rows - 1) / 2) * P, r, c, right: has(r, c + 1), left: has(r, c - 1), down: has(r + 1, c), up: has(r - 1, c) });
  }
  return { cols, rows, P, at: out };
}

/* ---------- tracks ---------- */
const EASE = {
  out: x => 1 - Math.pow(1 - x, 3), io: x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, lin: x => x,
  back: x => { const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); },
};
export const ease = EASE;
export function val(tr, t) {
  let k = tr[0];
  for (let i = 1; i < tr.length && tr[i].t <= t; i++) k = tr[i];
  if (!k.d || t >= k.t + k.d) return k.b;
  if (t <= k.t) return k.a;
  return k.a + (k.b - k.a) * EASE[k.e || 'io']((t - k.t) / k.d);
}
export function stepVal(tr, t) { let v = tr[0].v; for (let i = 1; i < tr.length && tr[i].t <= t; i++) v = tr[i].v; return v; }
export function stepAt(tr, t) { let k = tr[0]; for (let i = 1; i < tr.length && tr[i].t <= t; i++) k = tr[i]; return k; }

const MOODS = new Set(['ok', 'happy', 'sad', 'dead', 'sleep', 'angry', 'wow']);
const SKIES = new Set(['day', 'dusk', 'night', 'storm', 'mint', 'rose']);

export function compile(v, durs) {
  const beats = beatsOf(v);
  if (durs && durs.length !== beats.length) throw new Error(`${v.id}: ${beats.length} lines, ${durs.length} lengths`);
  const problems = [], err = m => problems.push(m);
  const scenes = [], sfx = [], marks = [], subs = [], out = [];
  let t = 0.35, cur = null, won = 0;
  const layout = boardLayout(v.board.length);
  const boardIds = v.board.map(b => b[0]);

  function newScene(b) {
    const S = { i: b.scene, kind: b.kind, chapter: b.chapter, t0: t, nodes: {}, packets: [], links: [], booms: [], pulses: [], confetti: [], shakes: [], bigs: [], says: [], cam: [], sky: [], drops: [] };
    if (b.kind === 'chapter') {
      const c = v.chapters[b.chapter];
      let set = {};
      if (c.keep) {
        const prev = [...scenes].reverse().find(s => s.kind === 'chapter');
        if (!prev) err('keep without a previous chapter'); else {
          for (const n of Object.values(prev.nodes)) {
            const m = Object.assign({}, n, { tr: {}, st: {} });
            m.x = val(n.tr.x, 1e9); m.z = val(n.tr.z, 1e9); m.shown = val(n.tr.s, 1e9);
            m.label = stepVal(n.st.label, 1e9);
            m.from = n; set[n.id] = m;
          }
          for (const l of prev.links) if (l.t1 === undefined) S.links.push({ a: l.a, b: l.b, color: l.color, t0: -1 });
        }
      }
      Object.assign(set, parseSet(c.set || ''));
      S.nodes = set;
      const first = new Set((c.show === '*' ? '' : c.show || '').split(/[\s,]+/).filter(Boolean));
      if (c.show === '*') Object.keys(set).forEach(i => first.add(i));
      for (const i of first) if (!set[i]) err(`ch ${b.chapter + 1}: show unknown ${i}`);
      let k = 0;
      for (const n of Object.values(set)) {
        const on = n.from ? n.shown > 0 : first.has(n.id);
        init(n, on ? (n.from ? n.shown : 1) : 0, on && !n.from ? t + 0.25 + 0.12 * k++ : null);
      }
      S.sky = [{ t: 0, v: c.sky || 'day' }];
    } else if (b.kind === 'world') {
      S.sky = [{ t: 0, v: 'night' }];
    } else {
      v.board.forEach(([id, kind, label], i) => {
        const p = layout.at[i], [kk, col] = kind.split('.');
        const n = { id, kind: kk, color: col || null, x: p.x, z: p.z, label, tile: i };
        S.nodes[id] = n;
        const here = b.kind === 'finale' || (b.kind === 'board' && i <= pieceIndex(b.chapter));
        const landing = b.kind === 'board' && i === pieceIndex(b.chapter);
        init(n, here ? 1 : 0, null);
        if (landing) { S.drops.push({ i, t: t + 0.55 }); n.tr.s[0] = { t: t + 0.4, d: 0, a: 1, b: 1 }; sfx.push([t + 1.25, 'snap']); }
        S.nodes[id].placed = here;
      });
      S.sky = [{ t: 0, v: b.kind === 'intro' ? 'dusk' : 'night' }];
    }
    S.cam = [{ t: 0, ids: null }];
    scenes.push(S);
    return S;
  }
  const pieceIndex = c => { const p = v.chapters[c].piece, i = boardIds.indexOf(p); if (i < 0) err(`ch ${c + 1}: piece ${p} not on the board`); return i; };
  function init(n, s, popAt) {
    const f = n.from;
    n.tr = { x: [{ t: 0, b: n.x }], z: [{ t: 0, b: n.z }], s: popAt ? [{ t: 0, b: 0 }, { t: popAt, d: 0.55, a: 0, b: 1, e: 'back' }] : [{ t: 0, b: s }], size: [{ t: 0, b: f ? val(f.tr.size, 1e9) : 1 }] };
    if (popAt) sfx.push([popAt, 'pop']);
    const keep = (k, d) => [{ t: 0, v: f ? stepVal(f.st[k], 1e9) : d }];
    n.st = { mood: keep('mood', 'ok'), note: keep('note', null), glow: keep('glow', null), crown: keep('crown', false), label: keep('label', n.label) };
    if (n.kind === 'grid') n.cells = f ? f.cells.map(r => r.map(c => [Object.assign({}, c[c.length - 1], { t: 0 })])) : Array.from({ length: n.rows }, () => Array.from({ length: n.cols }, () => [{ t: 0, text: '', color: 'white' }]));
    if (n.kind === 'bars') {
      n.bars = Array.from({ length: n.count }, (_, i) => [{ t: 0, b: f ? val(f.bars[i], 1e9) : 0 }]);
      n.barColor = Array.from({ length: n.count }, (_, i) => [{ t: 0, v: f ? stepVal(f.barColor[i], 1e9) : 'blue' }]);
      n.names = keep2(f && f.names, []);
    }
    delete n.from;
  }
  const keep2 = (a, d) => [{ t: 0, v: a ? a[a.length - 1].v : d }];
  const tween = (tr, at, d, b, e) => { const a = val(tr, at); while (tr.length > 1 && tr[tr.length - 1].t > at) tr.pop(); tr.push({ t: at, d, a, b, e }); };
  const step = (tr, at, value) => tr.push({ t: at, v: value });

  function act(S, src, at, end, where) {
    let m, off = 0;
    if ((m = src.match(/^@([\d.]+)\s+/))) { off = +m[1]; src = src.slice(m[0].length); }
    at += off;
    const sp = src.indexOf(' '), verb = sp < 0 ? src : src.slice(0, sp), rest = sp < 0 ? '' : src.slice(sp + 1).trim();
    const bad = x => err(`${where}: ${x} in "${src}"`);
    const ids = s => { const l = s === '*' ? Object.keys(S.nodes) : s.split(/[\s,]+/).filter(Boolean); return l.filter(i => S.nodes[i] || (bad('unknown node ' + i), false)); };
    const need = i => S.nodes[i] || (bad('unknown node ' + i), null);
    const first = () => { const k = rest.indexOf(' '); return k < 0 ? [rest, ''] : [rest.slice(0, k), rest.slice(k + 1).trim()]; };
    const show = (i, tt) => { const n = S.nodes[i]; if (val(n.tr.s, 1e9) === 0) { tween(n.tr.s, tt, 0.5, 1, 'back'); sfx.push([tt, 'pop']); } };
    const color = c => { if (c && c !== 'off' && !COLORS[c]) bad('unknown colour ' + c); return c === 'off' ? null : c; };
    switch (verb) {
      case 'show': ids(rest).forEach((i, k) => show(i, at + k * 0.16)); break;
      case 'hide': ids(rest).forEach(i => tween(S.nodes[i].tr.s, at, 0.35, 0, 'io')); break;
      case 'send': case 'good': case 'bad': case 'slow': case 'flood': {
        let [path, label] = first(), count = 1, shape = null, col = verb === 'good' ? 'green' : verb === 'bad' ? 'red' : null;
        const hops = path.split('>'); if (hops.length < 2) return bad('needs a>b');
        if (hops.some(h => !need(h))) return;
        if (verb === 'flood') { const q = label.match(/^(\d+)\s*(.*)$/); if (!q) return bad('needs a count'); count = Math.min(24, +q[1]); label = q[2]; }
        if ((m = label.match(/^#(\w+)(?:\.(\w+))?\s*/))) { shape = m[1]; if (m[2]) col = color(m[2]); label = label.slice(m[0].length); }
        else if ((m = label.match(/^\.(\w+)\s*/))) { col = color(m[1]); label = label.slice(m[0].length); }
        hops.forEach(h => show(h, Math.max(S.t0, at - 0.35)));
        const per = verb === 'slow' ? 2.6 : verb === 'flood' ? 0.8 : Math.max(0.75, Math.min(1.25, (end - at) / (hops.length - 1) * 0.8));
        for (let k = 0; k < count; k++) {
          const t0 = at + k * (count > 1 ? Math.min(0.22, Math.max(0.08, (end - at) / count * 0.8)) : 0);
          S.packets.push({ hops, t0, per, t1: t0 + per * (hops.length - 1), label: k === 0 || !label ? label : '', shape, color: col || (verb === 'flood' ? 'orange' : 'yellow'), bad: verb === 'bad', good: verb === 'good', seed: k });
          if (k < 6) sfx.push([t0, 'whoosh', count > 1 ? 0.5 : 1]);
        }
        const te = at + per * (hops.length - 1);
        sfx.push([te, verb === 'bad' ? 'bad' : verb === 'good' ? 'good' : 'tick']);
        for (let k = 1; k < hops.length; k++) { const a = hops[k - 1], b = hops[k]; if (!S.links.some(l => l.t1 === undefined && ((l.a === a && l.b === b) || (l.a === b && l.b === a)))) S.links.push({ a, b, t0: at - 0.1, color: null }); }
        break;
      }
      case 'link': { const [p, c] = first(); p.split(',').forEach((q, k) => { const [a, b] = q.split('-'); if (need(a) && need(b)) { const o = S.links.find(l => l.t1 === undefined && ((l.a === a && l.b === b) || (l.a === b && l.b === a))); if (o) o.t1 = at; S.links.push({ a, b, t0: at + k * 0.12, color: color(c || null) }); } }); break; }
      case 'unlink': rest.split(',').forEach(q => { const [a, b] = q.trim().split('-'); const o = S.links.filter(l => l.t1 === undefined && ((l.a === a && l.b === b) || (l.a === b && l.b === a))); if (!o.length) bad('no such link'); o.forEach(l => { l.t1 = at; }); }); break;
      case 'mood': { const p = rest.split(/\s+/), mo = p.pop(); if (!MOODS.has(mo)) return bad('unknown mood ' + mo); ids(p.join(' ')).forEach(i => step(S.nodes[i].st.mood, at, mo)); if (mo === 'dead') sfx.push([at, 'down']); break; }
      case 'note': { const [i, x] = first(); if (need(i)) step(S.nodes[i].st.note, at, x || null); break; }
      case 'label': { const [i, x] = first(); if (need(i)) step(S.nodes[i].st.label, at, x); break; }
      case 'say': { const [i, x] = first(); if (need(i)) { S.says.filter(s => s.id === i && s.t1 > at).forEach(s => { s.t1 = at; }); S.says.push({ id: i, text: x, t0: at, t1: Math.max(at + 1.6, S.beatEnd) }); sfx.push([at, 'tick']); } break; }
      case 'move': { const [i, x] = first(); const n = need(i); if (!n) return; const [px, pz] = x.split(/[\s,]+/).map(Number); if (Number.isNaN(px) || Number.isNaN(pz)) return bad('move needs x z'); tween(n.tr.x, at, 0.9, px); tween(n.tr.z, at, 0.9, pz); break; }
      case 'size': { const p = rest.split(/\s+/), s = +p.pop(); if (!s) return bad('size needs a number'); ids(p.join(' ')).forEach(i => tween(S.nodes[i].tr.size, at, 0.6, s, 'back')); break; }
      case 'glow': { const p = rest.split(/\s+/); const c = color(p.pop()); ids(p.join(' ')).forEach(i => step(S.nodes[i].st.glow, at, c)); break; }
      case 'pulse': ids(rest).forEach(i => { S.pulses.push({ id: i, t: at }); show(i, at); }); sfx.push([at, 'tick']); break;
      case 'crown': ids(rest).forEach(i => step(S.nodes[i].st.crown, at, true)); sfx.push([at, 'good']); break;
      case 'uncrown': ids(rest).forEach(i => step(S.nodes[i].st.crown, at, false)); break;
      case 'cam': S.cam.push({ t: at, ids: rest === 'all' || !rest ? null : ids(rest) }); break;
      case 'big': { S.bigs.filter(b => b.t1 > at).forEach(b => { b.t1 = at; }); if (rest) S.bigs.push({ text: rest, t0: at, t1: Infinity }); break; }
      case 'boom': ids(rest).forEach(i => S.booms.push({ id: i, t: at })); S.shakes.push(at); sfx.push([at, 'boom']); break;
      case 'confetti': S.confetti.push(at); sfx.push([at, 'yay']); break;
      case 'shake': S.shakes.push(at); sfx.push([at, 'boom', 0.6]); break;
      case 'sky': if (!SKIES.has(rest)) return bad('unknown sky'); S.sky.push({ t: at, v: rest }); break;
      case 'row': { const [g, x] = first(), n = need(g); if (!n || !n.cells) return bad('not a grid'); const k = x.indexOf(' '), r = +x.slice(0, k); let list = x.slice(k + 1), c = null; if ((m = list.match(/^\.(\w+)\s+/))) { c = color(m[1]); list = list.slice(m[0].length); } if (!n.cells[r]) return bad('no row ' + r); const L = list.split(',').map(s => s.trim()); if (L.length > n.cols) bad(`${L.length} cells in ${n.cols} columns`); L.slice(0, n.cols).forEach((txt, i) => n.cells[r][i].push({ t: at + i * 0.07, text: txt, color: c || (r === 0 && n.head ? 'purple' : 'white') })); sfx.push([at, 'tick']); break; }
      case 'cell': { const q = rest.match(/^(\S+)\s+(\d+),(\d+)\s*(?:\.(\w+)\s*)?(.*)$/); if (!q) return bad('cell g r,c text'); const n = need(q[1]); if (!n || !n.cells || !n.cells[q[2]] || !n.cells[q[2]][q[3]]) return bad('no such cell'); const list = n.cells[q[2]][q[3]]; list.push({ t: at, text: q[5], color: color(q[4]) || list[list.length - 1].color }); sfx.push([at, 'tick']); break; }
      case 'tint': { const p = rest.split(/\s+/); const n = need(p[0]); if (!n || !n.cells) return bad('not a grid'); const c = color(p[p.length - 1]) || 'white'; for (const q of p.slice(1, -1)) { const [r, cc] = q === '*' ? ['*', '*'] : q.split(','); n.cells.forEach((row, i) => row.forEach((list, j) => { if ((r === '*' || +r === i) && (cc === '*' || +cc === j)) list.push({ t: at, text: list[list.length - 1].text, color: c }); })); if (r !== '*' && !n.cells[+r]) bad('no row'); if (cc !== '*' && !(+cc < n.cols)) bad('no column'); } break; }
      case 'bars': { const p = rest.split(/\s+/), n = need(p[0]); if (!n || !n.bars) return bad('not bars'); const L = p.slice(1).map(Number); if (L.length !== n.count || L.some(Number.isNaN)) return bad('wrong number of bars'); L.forEach((x, i) => tween(n.bars[i], at + i * 0.05, 0.8, x, 'out')); break; }
      case 'names': { const [g, x] = first(), n = need(g); if (!n || !n.bars) return bad('not bars'); step(n.names, at, x.split(',').map(s => s.trim())); break; }
      case 'barcolor': { const p = rest.split(/\s+/), n = need(p[0]); if (!n || !n.bars) return bad('not bars'); const c = color(p.pop()); p.slice(1).forEach(i => { if (!n.barColor[i]) return bad('no bar ' + i); step(n.barColor[i], at, c); }); break; }
      default: bad('unknown action ' + verb);
    }
  }

  beats.forEach((b, bi) => {
    if (!cur || cur.i !== b.scene) {
      if (cur) { cur.t1 = t + SCENE_OUT - GAP; t = cur.t1; sfx.push([t - 0.35, 'swoosh']); }
      cur = newScene(b);
      if (b.kind === 'chapter') marks.push({ t: cur.t0, title: v.chapters[b.chapter].t, chapter: b.chapter });
      if (b.kind === 'finale') marks.push({ t: cur.t0, title: 'The big picture', chapter: 'finale' });
      t += b.kind === 'intro' ? 1.1 : b.kind === 'board' ? 0.5 : SCENE_IN;
    }
    const segs = splitSteps(b.text), line = durs ? durs[bi] : Math.max(1.5, spoken(b.text).length / 15.5), dur = Array.isArray(line) ? line[0] : line, at = clock(b.text, line);
    
    if (b.steps.length > segs.length) err(`"${shown(b.text).slice(0, 40)}": ${b.steps.length} steps but ${segs.length} parts`);
    const t0 = t, t1 = t + dur;
    cur.beatEnd = t1 + GAP;
    let acc = 0;
    const starts = segs.map((q, i) => { const x = t0 + (i ? at(acc) : 0); acc += weight(spoken(q)) + 1; return x; });
    starts.push(t1);
    segs.forEach((_, i) => { const st = b.steps[i]; if (st) st.split(';').map(s => s.trim()).filter(Boolean).forEach(a => act(cur, a, starts[i], starts[i + 1], `${v.id} "${shown(b.text).slice(0, 32)}"`)); });
    const chunks = subtitleChunks(b.text);
    let ca = 0;
    chunks.forEach((c, i) => { const a = t0 + (i ? at(ca) : 0); ca += weight(spoken(c)) + 1; subs.push({ t0: a, t1: i === chunks.length - 1 ? t1 + 0.25 : t0 + at(ca), text: c }); });
    out.push({ i: bi, t0, t1, text: shown(b.text), kind: b.kind, chapter: b.chapter });
    // a wrong or slow packet may need longer than the sentence
    const last = Math.max(0, ...cur.packets.map(p => p.t1), ...cur.booms.map(x => x.t + 0.5));
    t = Math.max(t1, Math.min(last + 0.1, t1 + 1.6)) + GAP;
  });
  t += 1.2; cur.t1 = t;
  if (v.outro) sfx.push([cur.t0 + 0.9, 'snap']);
  sfx.sort((a, b) => a[0] - b[0]);
  won = v.chapters.length;
  return { id: v.id, title: v.title, total: t, scenes, sfx, marks, subs, beats: out, problems, layout, won };
}
