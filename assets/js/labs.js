/* Calculators, mock interview, glossary and home-page widgets. Each <div data-lab="name"> is filled by LABS[name]. */
(function () {
  const { h, $, $$, fmt, PAGES, STUDY, STATUS, stats, getStatus, store, shuffle } = SD;
  const num = (label, val, unit) => { const i = h('input', { type: 'number', value: val, min: 0, step: 'any' }); return { el: h('label', null, label + (unit ? ` (${unit})` : ''), i), get v() { return Math.max(0, +i.value || 0); }, i }; };
  const title = t => h('div', { class: 'lab-title' }, t);
  const bytes = b => { const u = ['B', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB']; let i = 0; while (b >= 1000 && i < 6) { b /= 1000; i++; } return fmt(b) + ' ' + u[i]; };
  const big = x => x >= 1e9 ? fmt(x / 1e9) + ' billion' : x >= 1e6 ? fmt(x / 1e6) + ' million' : fmt(x);
  const LABS = {
    capacity(el) {
      const f = [num('Daily active users', 100, 'millions'), num('Writes per user per day', 1), num('Reads per user per day', 50), num('Item size', 1, 'KB'), num('Keep for', 5, 'years'), num('Copies', 3), num('Peak factor', 3), num('Cache hit rate', 95, '%')];
      const out = h('div', { class: 'output' });
      const go = () => { const [u, w, r, s, y, c, p, hit] = f.map(x => x.v), D = 86400, W = u * 1e6 * w / D, R = u * 1e6 * r / D, hr = Math.min(100, hit) / 100, st = u * 1e6 * w * s * 1e3 * 365 * y * c, miss = R * p * (1 - hr), PW = W * p;
        const say = [];
        say.push(R > W * 10 ? 'Read-heavy: cache and replicas matter most.' : W > R ? 'Write-heavy: think about batching, a log, and sharding by a good key.' : 'Reads and writes are of similar size: caching helps less than usual.');
        say.push(miss > 30000 ? `${big(miss)} reads/s still reach the database at peak: replicas or shards needed.` : `Only ${big(miss)} reads/s reach the database at peak: one primary with a replica can do that.`);
        if (hr > 0 && hr < 1 && R > 0) say.push(`If the cache fails, the database gets <b>${fmt(1 / (1 - hr))} times</b> its normal reads.`);
        say.push(PW > 10000 ? `${big(PW)} writes/s at peak: too much for one primary, so shard or buffer.` : `${big(PW)} writes/s at peak: one primary is enough.`);
        say.push(st > 1e13 ? `${bytes(st)} is too much for one machine: shard, and archive old data.` : `${bytes(st)} in total: no need to shard because of size.`);
        out.innerHTML = `<div class="kv"><b>Writes</b><span><span class="v">${big(W)}/s</span> average, <span class="v">${big(PW)}/s</span> peak</span><b>Reads</b><span><span class="v">${big(R)}/s</span> average, <span class="v">${big(R * p)}/s</span> peak</span><b>Read : write</b><span class="v">${W ? fmt(R / W) : '–'} : 1</span><b>Storage</b><span class="v">${bytes(st)}</span><b>Read traffic, peak</b><span class="v">${fmt(R * p * s * 8e3 / 1e9)} Gbit/s</span></div><p style="margin:10px 0 4px"><b>What you would say:</b></p><ul style="margin:0">${say.map(x => `<li>${x}</li>`).join('')}</ul>`; };
      f.forEach(x => x.i.addEventListener('input', go)); el.append(title('Capacity calculator'), h('div', { class: 'controls' }, f.map(x => x.el)), out); go();
    },
    quorum(el) {
      const f = [num('Copies N', 3), num('Write quorum W', 2), num('Read quorum R', 2)], out = h('div', { class: 'output' });
      const go = () => { const N = Math.max(1, Math.round(f[0].v)), W = Math.min(N, Math.max(1, Math.round(f[1].v))), R = Math.min(N, Math.max(1, Math.round(f[2].v))), ok = W + R > N;
        out.innerHTML = `<p class="${ok ? 'good-text' : 'bad-text'}" style="margin-top:0">W + R = ${W + R} ${ok ? '&gt;' : '≤'} N = ${N}: ${ok ? `every read meets the newest write in at least ${W + R - N} node(s).` : 'a read can miss the newest write (eventual consistency).'}</p><ul style="margin:0"><li>Writes work with up to <b>${N - W}</b> node(s) down.</li><li>Reads work with up to <b>${N - R}</b> node(s) down.</li><li>${2 * W > N ? 'Two different writes can never both get a full quorum without sharing a node.' : 'Two conflicting writes can both succeed on separate nodes: you need conflict handling.'}</li><li>${W === 1 ? 'Fast writes, but data on one node only can be lost.' : W === N ? 'Slow writes: the slowest node decides, and one dead node stops them.' : 'Writes wait for the ' + ['', 'fastest', 'second', 'third'][Math.min(W, 3)] + ' answer, not the slowest.'}</li></ul>`; };
      f.forEach(x => x.i.addEventListener('input', go)); el.append(title('Quorum calculator'), h('div', { class: 'controls' }, f.map(x => x.el)), out); go();
    },
    avail(el) {
      const f = [num('Availability of each part', 99.9, '%'), num('Parts in a row'), num('Copies of each part', 1)]; f[1].i.value = 4; const out = h('div', { class: 'output' });
      const dur = s => s > 2 * 86400 ? fmt(s / 86400) + ' days' : s > 7200 ? fmt(s / 3600) + ' hours' : s > 120 ? fmt(s / 60) + ' minutes' : fmt(s) + ' seconds';
      const go = () => { const a = Math.min(100, f[0].v) / 100, n = Math.max(1, Math.round(f[1].v)), c = Math.max(1, Math.round(f[2].v)), one = 1 - (1 - a) ** c, all = one ** n;
        out.innerHTML = `<div class="kv"><b>Each layer</b><span class="v">${+(one * 100).toFixed(7)}%</span><b>Whole system</b><span class="v">${+(all * 100).toFixed(5)}%</span><b>Down per year</b><span class="v">${dur((1 - all) * 365 * 86400)}</span></div><p class="small muted" style="margin:8px 0 0">Assumes independent failures and perfect failover. Real copies share racks, bugs and configuration, so reality is worse.</p>`; };
      f.forEach(x => x.i.addEventListener('input', go)); el.append(title('Availability calculator'), h('div', { class: 'controls' }, f.map(x => x.el)), out); go();
    },
    gloss(el) {
      const G = window.SD_GLOSSARY, inp = h('input', { type: 'search', placeholder: 'Filter: e.g. lease, quorum, CDC', style: 'width:100%;max-width:340px', 'aria-label': 'Filter the glossary' }), box = h('div', { class: 'kv' }), n = h('p', { class: 'small muted' });
      const go = () => { const q = inp.value.trim().toLowerCase(), L = G.filter(g => (g[0] + ' ' + g[1]).toLowerCase().includes(q)); box.innerHTML = L.map(g => `<b>${g[0]}</b><span>${g[1]}</span>`).join(''); n.textContent = `${L.length} of ${G.length} terms`; };
      inp.addEventListener('input', go); el.append(title('Glossary'), inp, n, box); go();
    },
    mock(el) {
      const PH = [['Requirements', 5, 'Top 3 features? What do you leave out? Consistency, latency, scale?'], ['Numbers', 3, 'QPS, storage, bandwidth. Say what each number decides.'], ['API + data model', 5, 'Endpoints, entities, access patterns, database and key.'], ['High-level design', 12, 'Simplest version first. Walk through every feature end to end.'], ['Deep dives', 15, 'Pick the 2–3 hardest spots yourself. Compare alternatives.'], ['Wrap up', 5, 'Summary, weakest point, monitoring, what comes next.']];
      const Q = window.SD_MOCK, total = PH.reduce((a, p) => a + p[1], 0) * 60; let q = null, t = 0, timer = null, end = 0, curve = [], shown = 0;
      const sel = h('select', { 'aria-label': 'Level' }, ['Any question', 'Warm-up', 'Core', 'Hard'].map((x, i) => h('option', { value: i }, x)));
      const quest = h('div', { class: 'q-text' }), clock = h('div', { class: 'timer' }), phases = h('div', { class: 'phase' }), hint = h('p', { class: 'muted' }), cv = h('div'), links = h('p');
      const start = h('button', { class: 'btn' }, '▶ Start'), nw = h('button', { class: 'btn secondary' }, 'Another question'), what = h('button', { class: 'btn secondary' }, 'Interrupt me: what if…?');
      PH.forEach(p => phases.append(h('div', { style: `--m:${p[1]}` }, h('b', null, p[0]), p[1] + ' min')));
      const phase = () => { let s = 0; for (let i = 0; i < PH.length; i++) { s += PH[i][1] * 60; if (t < s) return i; } return PH.length; };
      const paint = () => { const left = total - t, a = Math.abs(left), i = phase(); clock.textContent = (left < 0 ? '+' : '') + String(Math.floor(a / 60)).padStart(2, '0') + ':' + String(Math.floor(a % 60)).padStart(2, '0'); clock.classList.toggle('over', left < 0); [...phases.children].forEach((x, k) => x.classList.toggle('on', k === i)); hint.textContent = i < PH.length ? PH[i][0] + ': ' + PH[i][2] : 'Time is up. Finish your sentence, then judge yourself with the table below.'; };
      const stop = () => { clearInterval(timer); timer = null; start.textContent = t ? '▶ Continue' : '▶ Start'; };
      const interrupt = () => { if (!curve.length) curve = shuffle(q.c.concat(window.SD_CURVES)); shown++; cv.prepend(h('div', { class: 'callout warn' }, h('span', { class: 'label' }, 'Interviewer, question ' + shown), curve.shift())); };
      const pick = () => { stop(); const L = Q.filter(x => (!+sel.value || x.l === +sel.value) && x !== q); q = L[Math.floor(Math.random() * L.length)]; t = 0; shown = 0; curve = shuffle(q.c); cv.textContent = ''; quest.innerHTML = `<h3 style="margin-top:0">${q.q}</h3>`; links.innerHTML = `<details><summary>Compare with a solution (afterwards!)</summary><p><a href="${q.a}">Open the page for this question</a></p></details>`; start.textContent = '▶ Start'; paint(); };
      start.onclick = () => { if (timer) return stop(); end = Date.now() - t * 1000; timer = setInterval(() => { const old = t; t = (Date.now() - end) / 1000; [14, 24, 31, 37].forEach(m => { if (old < m * 60 && t >= m * 60) interrupt(); }); paint(); }, 250); start.textContent = '❚❚ Pause'; };
      nw.onclick = pick; sel.onchange = pick; what.onclick = interrupt;
      el.append(title('45-minute mock interview'), h('div', { class: 'controls' }, h('label', null, 'Difficulty', sel), nw), quest, clock, phases, hint, h('div', { class: 'controls' }, start, what), cv, links); pick();
    },
  };
  $$('[data-lab]').forEach(el => LABS[el.dataset.lab](el));
  const hs = $('#home-stats'); if (hs) { const s = stats(), st = (n, l) => h('div', { class: 'stat' }, h('div', { class: 'n' }, n), h('div', { class: 'l' }, l)); hs.append(st(`${s.read}/${s.total}`, 'pages read'), st(s.solid, 'can explain unaided'), st(STUDY.filter(p => getStatus(p.id).r).length, '★ to review')); }
  $$('[data-cards]').forEach(box => PAGES.filter(p => p.group === box.dataset.cards).forEach((p, i) => { const v = getStatus(p.id).s; box.append(h('a', { class: 'card', href: p.file }, h('h3', null, `${i + 1}. ${p.title}`), h('div', { class: 'sub' }, window.SD_BLURB[p.id] || ''), h('div', { class: 'progress-bar', style: 'margin-top:8px', title: STATUS[v].label }, h('div', { style: `width:${v / 3 * 100}%` })))); }));
})();
