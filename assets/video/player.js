/* Video player: the voice track is the clock, the 3D scene is drawn for that moment. Load as a module on a page with <div id="player">. */
import { World } from './world.js';
import { compile } from './timeline.js';
import { CATALOG } from './catalog.js';
const { h, store } = window.SD, base = new URL('.', import.meta.url).href;
const I = { play: '<path d="M8 5v14l11-7z"/>', pause: '<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>', again: '<path d="M12 5V1L6 6l6 5V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z"/>', full: '<path d="M4 9V4h5v2H6v3zM15 4h5v5h-2V6h-3zM18 15h2v5h-5v-2h3zM4 15h2v3h3v2H4z"/>', vol: '<path d="M4 9v6h4l5 4V5L8 9zM16 8a5 5 0 0 1 0 8v-2a3 3 0 0 0 0-4z"/>', mute: '<path d="M4 9v6h4l5 4V5L8 9zM16 9l5 6m0-6l-5 6" stroke="currentColor" stroke-width="2"/>' };
const svg = k => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${I[k]}</svg>`, mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export async function mount(root, id) {
  const info = CATALOG.find(c => c.id === id), stage = h('div', { class: 'vp-stage' }), gl = h('canvas', { class: 'vp-gl' }), ov = h('canvas', { class: 'vp-ov', role: 'img', 'aria-label': info.title + ': animated 3D explanation. The full transcript is below.' });
  const audio = new Audio(); audio.preload = 'auto'; audio.src = base + 'audio/' + id + '.mp3';
  const btn = (k, label, f) => h('button', { class: 'vp-btn', type: 'button', title: label, 'aria-label': label, html: svg(k), onclick: f });
  const play = btn('play', 'Play (space)', toggle), big = h('button', { class: 'vp-big', type: 'button', 'aria-label': 'Play the video', html: svg('play'), onclick: toggle }), time = h('span', { class: 'vp-time' }, '0:00'), bar = h('div', { class: 'vp-bar' }), seek = h('input', { type: 'range', min: 0, max: 1000, value: 0, step: 1, 'aria-label': 'Position' }), marks = h('div', { class: 'vp-marks' });
  const mute = btn('vol', 'Sound (m)', () => { audio.muted = !audio.muted; mute.innerHTML = svg(audio.muted ? 'mute' : 'vol'); }), cc = h('button', { class: 'vp-btn vp-cc', type: 'button', 'aria-label': 'Subtitles (c)', title: 'Subtitles (c)', onclick: () => { subs = !subs; store.set('vsubs', subs); cc.classList.toggle('on', subs); fit(); dirty = true; } }, 'CC');
  const speed = h('select', { class: 'vp-speed', 'aria-label': 'Speed', onchange: () => { audio.playbackRate = +speed.value; store.set('vspeed', +speed.value); } }, [0.75, 1, 1.25, 1.5, 1.75, 2].map(x => h('option', { value: x }, x + '×')));
  const full = btn('full', 'Full screen (f)', () => { if (document.fullscreenElement) document.exitFullscreen(); else if (root.requestFullscreen) root.requestFullscreen(); else root.classList.toggle('vp-max'); }); // iPhone: no full screen for a div, so fill the window
  const cap = h('div', { class: 'vp-cap', 'aria-hidden': 'true' }), msg = h('div', { class: 'vp-msg' }, 'Loading…');
  bar.append(marks, seek); stage.append(gl, ov, big, msg); root.classList.add('vp'); root.append(stage, cap, h('div', { class: 'vp-ctl' }, play, bar, time, mute, cc, speed, full));
  let world, tl, subs = store.get('vsubs', true), dirty = true, dragging = false, drawn = -1, raf = 0;
  try { world = new World(gl, ov, { catalog: CATALOG, width: 960 }); } catch (e) { msg.textContent = 'This browser cannot show 3D graphics (WebGL is off). The transcript below has the full text, and the voice still plays.'; }
  const v = (await import(`./scripts/${id}.js`)).default, durs = await (await fetch(base + 'audio/' + id + '.json')).json();
  tl = compile(v, durs); if (world) { world.load(tl, v); msg.remove(); } cc.classList.toggle('on', subs);
  speed.value = store.get('vspeed', 1); audio.playbackRate = +speed.value;
  tl.marks.forEach(m => marks.append(h('i', { style: `left:${m.t / tl.total * 100}%`, title: m.title })));
  // on a narrow screen the subtitles stand under the picture instead of in it
  const fit = () => { if (!world) return; const below = getComputedStyle(cap).display !== 'none'; if (world.subsOn !== (subs && !below)) { world.subsOn = subs && !below; dirty = true; } const w = Math.min(1920, Math.max(480, Math.round(stage.clientWidth * Math.min(2, window.devicePixelRatio || 1) * qual))); if (Math.abs(w - world.w) > 8) { world.resize(w); dirty = true; } };
  let qual = 1, slow = 0, last = 0;
  new ResizeObserver(fit).observe(stage);
  function toggle() { if (audio.paused) { if (audio.currentTime >= tl.total - 0.3) audio.currentTime = 0; audio.play().catch(() => {}); } else audio.pause(); }
  const go = t => { audio.currentTime = Math.max(0, Math.min(tl.total - 0.05, t)); dirty = true; };
  audio.addEventListener('play', () => { root.classList.add('playing'); play.innerHTML = svg('pause'); play.title = 'Pause (space)'; });
  for (const e of ['pause', 'ended']) audio.addEventListener(e, () => { root.classList.remove('playing'); const end = audio.currentTime >= tl.total - 0.3; play.innerHTML = big.innerHTML = svg(end ? 'again' : 'play'); play.title = 'Play (space)'; if (end) { store.set('vseen', Object.assign(store.get('vseen', {}), { [id]: 1 })); root.dispatchEvent(new CustomEvent('videoend')); } });
  audio.addEventListener('error', () => { root.append(h('p', { class: 'small' }, 'The voice track could not be loaded. Check your connection and reload the page.')); });
  seek.addEventListener('input', () => { dragging = true; go(seek.value / 1000 * tl.total); }); seek.addEventListener('change', () => { dragging = false; });
  stage.addEventListener('click', e => { if (!e.target.closest('button')) toggle(); });
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || (e.target.matches && e.target.matches('input:not([type=range]), textarea, select, button, a'))) return;
    const k = e.key.toLowerCase(), f = { ' ': toggle, k: toggle, arrowright: () => go(audio.currentTime + 5), arrowleft: () => go(audio.currentTime - 5), f: () => full.click(), m: () => mute.click(), c: () => cc.click() }[k]; if (f) { e.preventDefault(); f(); }
  });
  let clockT = 0, seen = -1;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    // audio.currentTime moves in jumps in some browsers, so glide between its updates
    const a = audio.currentTime, dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (audio.paused || Math.abs(a - clockT) > 0.25) clockT = a; else clockT += dt * audio.playbackRate + (a - clockT) * 0.08;
    const t = clockT; if (!dirty && t === drawn) return;
    if (!audio.paused && !dirty && world && document.visibilityState === 'visible') { slow = slow * 0.95 + (dt > 0.034 ? 0.05 : 0); if (slow > 0.6 && qual > 0.55) { qual *= 0.8; slow = 0; fit(); } }
    dirty = false; drawn = t; if (world) { world.draw(audio.paused && t === 0 ? 4 : t); const line = subs ? world.subtitle : ''; if (cap.textContent !== line) cap.textContent = line; }
    time.textContent = mmss(t) + ' / ' + mmss(tl.total); if (!dragging) seek.value = t / tl.total * 1000; bar.style.setProperty('--p', t / tl.total * 100 + '%');
    const b = tl.beats.findIndex((x, i) => t < (tl.beats[i + 1] ? tl.beats[i + 1].t0 : 1e9)); if (b !== seen) { seen = b; root.dispatchEvent(new CustomEvent('beat', { detail: b })); }
  }
  fit(); const at = /[#&]t=(\d+)/.exec(location.hash); const jump = () => { if (at) go(+at[1]); }; if (audio.readyState > 0) jump(); else audio.addEventListener('loadedmetadata', jump, { once: true });
  // poster: the finished puzzle, until play is pressed
  raf = requestAnimationFrame(frame);
  return { tl, v, go, audio, info };
}
