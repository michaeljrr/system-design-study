/* Reliability, structures, architecture, security, ML */
(function () {
const { def, flow, seq, V: { A, B, L, M, X, G, N } } = NCA;

def('backoff', { title: 'Retries: together, spread out, or random', key: { b: 'above capacity', g: 'fine' }, want: '100,100,21',
  run(f) {
    const n = 100, cap = 30; let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
    const v = (h, l) => B(h, { l, max: 100, cw: 46, c: i => h[i] > cap ? 'b' : 'g' });
    f(0, 'A service hiccups for a moment and 100 clients fail together. It can handle <b>30 requests per second</b>. How should they retry?', v([100, 0, 0, 0, 0, 0, 0, 0], 'requests in each second'));
    f(0, '<b>Retry at once:</b> the same 100 come back in the next second, fail, and come back again. The service never recovers. This is a <b>retry storm</b>.', v([100, 100, 100, 100, 100, 100, 100, 100], 'retry immediately'));
    const e = Array(8).fill(0); [0, 1, 3, 7].forEach(t => e[t] = 100); f(0, '<b>Exponential backoff</b> (wait 1, 2, 4 s): quieter on average, but still all together. The peak is still 100.', v(e, 'exponential backoff, no jitter'));
    const j = Array(8).fill(0); for (let i = 0; i < n; i++) j[1 + Math.floor(rnd() * 7)]++; f(0, `<b>Backoff + full jitter:</b> each client waits a <b>random</b> time. The peak drops to ${Math.max(...j)}, below capacity, and everyone succeeds.`, v(j, 'backoff with jitter'));
    f(0, 'Also needed: a <b>limit</b> on tries, a <b>retry budget</b> (e.g. retries at most 10% of traffic), and retrying in <b>one layer only</b>. Three layers with 3 tries each make 27 calls out of one. And only retry what is idempotent.', v(j, 'backoff with jitter'));
    return ['100', Math.max(...e), Math.max(...j)].join(); } });

def('circuit-breaker', { title: 'Circuit breaker: stop calling something that is down', key: { a: 'current state', b: 'call fails', g: 'call works' }, want: 'closed→open→half-open→closed',
  run(f) {
    let st = 'closed', fails = 0; const hist = [st], calls = []; const pos = { closed: [90, 40], open: [330, 40], 'half-open': [210, 130] };
    const v = () => [N(Object.entries(pos).map(([k, p]) => [k, ...p, k, k === st ? 'a' : 0]), [['closed', 'open', { dir: 1, w: '3 failures' }], ['open', 'half-open', { dir: 1, w: 'after 30 s' }], ['half-open', 'closed', { dir: 1, w: 'test ok' }], ['half-open', 'open', { dir: 1, curve: 34, w: 'fails' }]], { w: 420, h: 165 }), L('calls', calls.slice(-6).map(c => c[0]), { c: Object.fromEntries(calls.slice(-6).map((c, i) => [i, c[1]])) })];
    const go = s => { st = s; hist.push(s); };
    f(0, 'Your service calls a payment API. The breaker sits in between and watches. <b>Closed</b> = calls flow through.', ...v());
    calls.push(['ok', 'g']); f(0, 'Calls work.', ...v()); for (let i = 1; i <= 3; i++) { calls.push(['timeout', 'b']); fails++; if (fails === 3) go('open'); f(0, i < 3 ? `Failure ${i}. Each failing call blocks a thread for the full timeout.` : 'Failure 3: the breaker <b>opens</b>.', ...v()); }
    calls.push(['blocked', 'b']); f(0, 'Open: calls are refused <b>immediately</b>, with a fallback (cached value, "try later", or a queue). Your threads stay free, and the sick service gets time to recover.', ...v());
    go('half-open'); f(0, 'After 30 s it lets <b>one</b> test call through.', ...v()); calls.push(['ok', 'g']); go('closed'); f(0, 'It worked, so the breaker closes and traffic flows again. Had it failed, it would open for another 30 s.', ...v());
    return hist.join('→'); } });

def('availability', { title: 'Availability: in a row it drops, side by side it rises', key: { a: 'component', g: 'result', b: 'weak spot' }, want: '99.70|99.9999|26.3',
  run(f) {
    const a = .999, pct = (x, d) => (x * 100).toFixed(d); const v = (n, e, r) => N(n, e, { w: 460, h: 130 }); const row = [['LB', 80, 65, 'LB', 'a', '99.9%'], ['App', 230, 65, 'App', 'a', '99.9%'], ['DB', 380, 65, 'DB', 'a', '99.9%']], e = [['LB', 'App', { dir: 1 }], ['App', 'DB', { dir: 1 }]];
    f(0, 'Three parts, each up 99.9% of the time. A request needs <b>all three</b>.', v(row, e)); const s = a ** 3; f(0, `In series, multiply: 0.999³ = <b>${pct(s, 2)}%</b>. Each dependency makes you worse. That is ${((1 - s) * 365 * 24).toFixed(1)} hours of downtime a year, not 8.8.`, v(row, e), X({ 'whole system': pct(s, 2) + '%' }, 'whole system'));
    const p = 1 - (1 - a) ** 2; const two = [['LB', 80, 65, 'LB', 'a', '99.9%'], ['A1', 230, 30, 'App 1', 'g'], ['A2', 230, 95, 'App 2', 'g'], ['DB', 380, 65, 'DB', 'a', '99.9%']], e2 = [['LB', 'A1', { dir: 1 }], ['LB', 'A2', { dir: 1 }], ['A1', 'DB', { dir: 1 }], ['A2', 'DB', { dir: 1 }]];
    f(0, `Two app servers, and one is enough. Both must fail together: 0.001² → <b>${pct(p, 4)}%</b> for the app layer.`, v(two, e2), X({ 'app layer': pct(p, 4) + '%' }, 'app layer'));
    f(0, `The whole is still only ${pct(a * p * a, 2)}%, because the load balancer and database are single. <b>Always look for the next single point of failure.</b>`, v(two.map(x => x[0] === 'LB' || x[0] === 'DB' ? [...x.slice(0, 4), 'b', x[5]] : x), e2), X({ 'whole system': pct(a * p * a, 2) + '%' }, 'whole system'));
    f(0, 'And the maths assumes <b>independent</b> failures. Two servers in the same rack, or with the same buggy deploy, fail together. So spread over availability zones and roll out in stages.', v(two, e2));
    return [pct(s, 2), pct(p, 4), ((1 - s) * 365 * 24).toFixed(1)].join('|'); } });

flow('cascade', 'How one slow service takes down everything', `
  u 0 1 client Users
  a 1 1 svc Checkout
  p 2 0 svc Payments
  r 2 2 svc Recommend-/ations
  d 3 0 db Payments DB
  e 3 2 db Recs DB`,
  'u>a a>p a>r p>d r>e', 'Checkout needs payments. It also shows recommendations, which are only nice to have.', [
  ['+u>a>p>d', 'Normal: checkout has 200 threads, and each request is done in 50 ms.', { a: '10 of 200 busy' }],
  ['!r>e', 'The recommendations database becomes slow: 30 s per query instead of 20 ms. <b>Slow is worse than down</b>, because nobody notices an error.', { e: '30 s/query' }],
  ['!a>r', 'Checkout threads wait for recommendations. Soon all 200 are waiting.', { a: '200 of 200 busy' }],
  ['!u>a', 'No thread is left for payments, which are perfectly healthy. Checkout is down because of a widget.', { a: 'DOWN' }],
  ['?a>r', '<b>Timeout</b> of 200 ms, a <b>circuit breaker</b>, and a <b>bulkhead</b>: at most 20 threads may ever wait for recommendations.', { r: 'max 20 threads' }],
  ['+u>a>p>d', '<b>Graceful degradation:</b> the page loads without recommendations, and money keeps coming in.', { a: 'OK', r: 'hidden' }]]);

flow('multi-region', 'Surviving the loss of a whole region', `
  u 0 1 client Users
  g 1 1 edge Global/DNS + LB
  a1 2 0 svc App/Singapore
  a2 2 2 svc App/Tokyo
  d1 3 0 db Leader DB
  d2 3 2 db Follower DB`,
  'u>g g>a1 g>a2 a1>d1 a2>d2 d1>d2 a2>d1', 'Two regions. Reads are served close to the user, and all writes go to one leader region.', [
  ['+u>g>a1>d1', 'Singapore users read and write locally.'],
  ['u>g>a2>d2', 'Tokyo users read from the local follower: fast, perhaps slightly stale.'],
  ['a2>d1', 'Tokyo <b>writes</b> cross the sea to the leader: about 70 ms more.', { d1: 'all writes' }],
  ['?d1>d2', 'Replication between regions is asynchronous. Tokyo is, say, 2 s behind. That is your <b>RPO</b>: how much data you may lose.', { d2: '2 s behind' }],
  ['!g>a1 !a1>d1', 'Singapore goes dark.', { d1: 'lost' }],
  ['+u>g>a2>d2', 'Promote Tokyo to leader and point traffic at it. The time this takes is your <b>RTO</b>. Did you <b>test</b> it, and can Tokyo carry double the load?', { d2: 'new leader' }]]);

def('bloom', { title: 'Bloom filter: "definitely not" or "maybe"', key: { a: 'bits for this key', g: 'definitely not there', b: 'false alarm' }, want: 'cat maybe, fox no, owl maybe(wrong)',
  run(f) {
    const n = 10, H = { cat: [1, 4, 7], dog: [2, 4, 9], fox: [0, 4, 8], owl: [1, 2, 9] }, b = Array(n).fill(0); const v = (k, c) => A(b, { l: '10 bits', c: i => k && H[k].includes(i) ? (typeof c === 'function' ? c(i) : c) : 0 }); const inn = new Set(), out = [];
    f(0, 'You want to know "have I seen this URL?" for billions of URLs without storing them. A <b>Bloom filter</b> is only a row of bits plus a few hash functions.', v());
    ['cat', 'dog'].forEach(k => { H[k].forEach(i => b[i] = 1); inn.add(k); f(0, `Add <b>${k}</b>: three hash functions give positions ${H[k].join(', ')}. Set them to 1.${k === 'dog' ? ' Bit 4 was already 1, no problem.' : ''}`, v(k, 'a')); });
    const q = (k, msg, c) => { const m = H[k].every(i => b[i]); out.push(k + ' ' + (m ? 'maybe' : 'no') + (m && !inn.has(k) ? '(wrong)' : '')); f(0, msg, v(k, c)); };
    q('cat', 'Is <b>cat</b> there? Bits 1, 4, 7 are all 1: <b>maybe</b> yes.', 'a'); q('fox', 'Is <b>fox</b> there? Bit 0 is 0. If fox had been added, it would be 1. So <b>definitely not</b>. No database lookup needed.', i => b[i] ? 'a' : 'g');
    q('owl', 'Is <b>owl</b> there? Bits 1, 2, 9 are 1, but cat and dog set them. A <b>false positive</b>.', 'b'); f(0, 'It is never wrong when it says no. About <b>10 bits per item</b> gives 1% false alarms: 1 billion URLs fit in 1.2 GB. You cannot delete from it (use a counting or cuckoo filter).', v());
    return out.join(', '); } });

def('count-min', { title: 'Count-Min Sketch: counting millions of things in a small table', key: { a: 'cells for this item', g: 'smallest = the answer', b: 'inflated by a collision' }, want: 'cat 3 (true 3), dog 1 (true 1)',
  run(f) {
    const H = { cat: [1, 3, 0], dog: [1, 0, 2], fox: [4, 3, 2] }, g = [0, 1, 2].map(() => Array(5).fill(0)), tr = {}; const v = (k, c) => G(g, { rl: ['h1', 'h2', 'h3'], cw: 48, l: 'counters', c: (r, x) => k && H[k][r] === x ? (c ? c(r) : 'a') : 0 });
    f(0, 'Which videos are trending? A counter per video would need huge memory. This sketch uses a fixed table: one row per hash function.', v());
    for (const k of ['cat', 'dog', 'cat', 'fox', 'cat']) { H[k].forEach((x, r) => g[r][x]++); tr[k] = (tr[k] || 0) + 1; f(0, `Event <b>${k}</b>: add 1 to one cell in every row.`, v(k)); }
    const e = k => Math.min(...H[k].map((x, r) => g[r][x])), say = k => { const m = e(k); f(0, `How many <b>${k}</b>? Its cells say ${H[k].map((x, r) => g[r][x]).join(', ')}. Collisions can only make a cell <b>too big</b>, so take the smallest: <b>${m}</b>.`, v(k, r => g[r][H[k][r]] === m ? 'g' : 'b')); return `${k} ${m} (true ${tr[k]})`; };
    const o = [say('cat'), say('dog')]; f(0, 'It never undercounts, but it may overcount a little. Keep a small <b>heap of the top 100</b> next to it, and you have trending topics in a few MB.', v()); return o.join(', '); } });

def('geohash', { title: 'Geohash: turning "near me" into a text prefix', key: { a: 'chosen quarter', g: 'my cell', w: 'neighbours to check too', s: 'me' }, want: '123|8',
  run(f) {
    const Z = 8, me = [3, 5]; let r0 = 0, c0 = 0, z = Z, code = ''; const v = (cc, l) => G(Array.from({ length: Z }, (_, r) => Array.from({ length: Z }, (_, c) => r === me[0] && c === me[1] ? '●' : '')), { cw: 34, c: cc, l: l || 'map' });
    f(0, 'You are the dot. "Find restaurants nearby" with latitude and longitude ranges needs two indexes at once, which databases do badly. Turn the 2D position into <b>one string</b>.', v((r, c) => r === me[0] && c === me[1] ? 's' : 0));
    while (z > 1) { z /= 2; const qr = me[0] >= r0 + z ? 1 : 0, qc = me[1] >= c0 + z ? 1 : 0; code += qr * 2 + qc; r0 += qr * z; c0 += qc * z; const R = r0, C = c0, S = z; f(0, `Cut the area into quarters 0, 1, 2, 3. You are in quarter <b>${qr * 2 + qc}</b>. Code so far: <b>${code}</b>.`, v((r, c) => r >= R && r < R + S && c >= C && c < C + S ? 'a' : 0, 'code ' + code)); }
    f(0, 'Each digit makes the cell smaller. Places near each other usually <b>share a prefix</b>, so "nearby" is a simple index range: <code>WHERE hash LIKE \'12%\'</code>.', v((r, c) => r === me[0] && c === me[1] ? 'g' : 0, 'code ' + code));
    let nb = 0; for (let r = 2; r <= 4; r++) for (let c = 4; c <= 6; c++) if (r !== 3 || c !== 5) nb++; f(0, `<b>The edge case everyone forgets:</b> someone 5 metres away can be across a cell border, with a completely different code. So always search your cell <b>plus its ${nb} neighbours</b>, then sort by true distance.`, v((r, c) => r === 3 && c === 5 ? 'g' : Math.abs(r - 3) <= 1 && Math.abs(c - 5) <= 1 ? 'w' : 0));
    f(0, 'Downtown cells are full and desert cells are empty. A <b>quadtree</b> fixes that: it splits a cell only when it holds too many places. Uber’s H3 uses hexagons, whose neighbours are all equally far away.', v((r, c) => r === 3 && c === 5 ? 'g' : 0)); return code + '|' + nb; } });

def('inverted-index', { title: 'Inverted index: how search finds documents', key: { a: 'looking at', g: 'match' }, want: '1,3',
  run(f) {
    const D = { 1: 'red running shoes', 2: 'blue shoes', 3: 'shoes red sale' }, ix = {}; const v = (c = {}) => [M('documents', D), M('inverted index: word → documents', Object.keys(ix).sort().map(k => [k, [...ix[k]]]), { c })];
    f(0, '<code>LIKE \'%shoes%\'</code> must read every row. Search engines store the reverse: for each <b>word</b>, the documents that contain it.', ...v());
    for (const d in D) { const w = D[d].split(' '); w.forEach(x => (ix[x] = ix[x] || []).push(+d)); f(0, `Document ${d}: split into words, lower-case them, and add ${d} to each word’s list.`, ...v(Object.fromEntries(w.map(x => [x, 'a'])))); }
    f(0, 'Search "red shoes": fetch two lists.', ...v({ red: 'a', shoes: 'a' })); const r = ix.red.filter(x => ix.shoes.includes(x)); f(0, `<b>Intersect</b> them: documents ${r.join(' and ')}. The lists are sorted, so this is one fast walk.`, ...v({ red: 'g', shoes: 'g' }));
    f(0, 'Then <b>rank</b>: rare words count more, and more frequent mentions count more (BM25), plus freshness and popularity. The index is a copy of the database, usually about a second behind.', ...v()); return r.join(); } });

def('merkle', { title: 'Merkle tree: find the one difference without comparing everything', key: { a: 'comparing', g: 'equal, skip', b: 'different' }, want: '5 compared, block 3',
  run(f) {
    const kids = { R: ['H12', 'H34'], H12: ['b1', 'b2'], H34: ['b3', 'b4'] }, pos = { R: [230, 28], H12: [130, 95], H34: [330, 95], b1: [80, 165], b2: [180, 165], b3: [280, 165], b4: [380, 165] }, diff = new Set(['R', 'H34', 'b3']), c = {}; const v = () => N(Object.entries(pos).map(([k, p]) => [k, ...p, k === 'R' ? 'root' : k, c[k]]), Object.entries(kids).flatMap(([a, x]) => x.map(b => [a, b])), { w: 460, h: 195 });
    f(0, 'Two replicas hold the same millions of rows, and one missed an update. Each builds a tree of hashes: leaves hash blocks of data, and parents hash their children.', v()); let n = 0, found; let q = ['R'];
    while (q.length) { const k = q.shift(); n++; const d = diff.has(k); c[k] = d ? 'b' : 'g'; f(0, d ? (kids[k] ? `Compare <b>${k === 'R' ? 'the roots' : k}</b>: different. The problem is somewhere below.` : `Block <b>${k}</b> differs. Send only this block.`) : `Compare <b>${k}</b>: equal, so <b>everything below is equal</b>. Skip it.`, v()); if (d && kids[k]) q.push(...kids[k]); else if (d) found = k; if (k === 'b4') break; }
    f(0, 'With a million blocks, about 40 hash comparisons find the bad one. Used by Cassandra and Dynamo (replica repair), Git, and file sync.', v()); return `${n} compared, block ${found[1]}`; } });

def('trie', { title: 'Trie: autocomplete with the answers stored in the nodes', key: { a: 'walking', g: 'suggestions here' }, want: 'tea,ten',
  run(f) {
    const W = { tea: 90, ten: 70, to: 40, inn: 20 }, n = [['', 250, 26, '·'], ['t', 160, 86, 't'], ['i', 360, 86, 'i'], ['te', 100, 146, 'te'], ['to', 220, 146, 'to'], ['in', 360, 146, 'in'], ['tea', 55, 206, 'tea'], ['ten', 145, 206, 'ten'], ['inn', 360, 206, 'inn']], top = p => Object.keys(W).filter(w => w.startsWith(p)).sort((a, b) => W[b] - W[a]).slice(0, 2);
    const v = (on = [], g) => N(n.map(x => [...x.slice(0, 4), x[0] === g ? 'g' : on.includes(x[0]) ? 'a' : 0, g === x[0] ? top(g).join(', ') : W[x[0]]]), n.slice(1).map(x => [x[0].slice(0, -1), x[0], { c: on.includes(x[0]) ? 'a' : 0 }]), { w: 430, h: 245 });
    f(0, 'Every path from the top spells a prefix. The numbers are how often people searched for that word.', v()); f(0, 'The user types <b>t</b>: one step down.', v(['', 't'])); f(0, 'Then <b>e</b>.', v(['', 't', 'te']));
    f(0, 'Simple version: now visit everything below "te" and sort by count. Too slow for short prefixes, where <b>millions</b> of words lie below.', v(['', 't', 'te', 'tea', 'ten'])); const r = top('te'); f(0, `Better: <b>store the top results in every node</b>. "te" already knows ${r.join(', ')}. The answer is one lookup.`, v(['', 't', 'te'], 'te'));
    f(0, 'Price: updating a count touches every node above it. So rebuild offline from the logs (hourly), not on each keystroke. In practice this is a plain <b>prefix → top 10</b> table in a cache.', v([], 'te')); return r.join(); } });

seq('oauth', 'Log in with Google: OAuth 2.0 code flow with PKCE', ['Browser', 'Your app', 'Google'], 'You want to know who the user is without ever seeing their Google password.', [
  ['0>1', 'click "Log in with Google"', 'Your app creates a random secret (the PKCE verifier) and keeps it.'],
  ['1>0', 'redirect to Google + hash of secret', 'The browser is sent to Google with your client ID, the scopes you want, and only the <b>hash</b> of the secret.'],
  ['0>2', 'password + consent', 'The user logs in <b>at Google</b>. Your app never sees the password.'],
  ['2>0', 'redirect back with a code', 'Google returns a short-lived, single-use <b>code</b>, not a token, because URLs end up in logs and history.'],
  ['0>1', 'here is the code', 'The browser hands the code to your server.'],
  ['1>2', 'code + the secret itself', 'Your server swaps it directly with Google. A thief with only the code cannot, because they lack the secret.'],
  ['2>1', 'access token + ID token', 'The <b>ID token</b> says who the user is (OpenID Connect). The <b>access token</b> lets you call Google APIs.', 'g'],
  ['1>0', 'your own session cookie', 'Now create your own session: HttpOnly, Secure, SameSite cookie.', 'g']]);

flow('presigned', 'Uploading big files: do not send them through your servers', `
  c 0 1 client Client
  a 1 0 svc API
  d 2 0 db Metadata/DB
  s 1 2 store Object/store
  q 2 2 queue Upload/events
  w 3 1 worker Processor`,
  'c>a a>d c>s s>q q>w w>d', 'A 5 GB video through your app server would block memory and bandwidth for minutes.', [
  ['c>a>d', 'The client asks to upload. The API checks permissions and quota, and saves a row with status <b>PENDING</b>.', { d: 'PENDING' }],
  ['+a>c', 'It returns a <b>presigned URL</b>: a link that allows writing this one object for, say, 15 minutes.'],
  ['c>s', 'The client uploads <b>directly</b> to the object store in 10 MB parts, several at once.', { s: 'part 1…500' }],
  ['?c>s', 'The Wi-Fi drops at part 312. Only the missing parts are sent again: <b>resumable</b>.', { s: '311 parts safe' }],
  ['s>q>w', 'When it is complete, the store itself emits an event. Do not trust the client to report it: it may close the tab.'],
  ['+w>d', 'The processor checks type, size and viruses, and marks it <b>READY</b>. A daily job removes PENDING rows and abandoned parts.', { d: 'READY' }]]);

flow('deploys', 'Canary release: let 1% find the bug', `
  u 0 1 client Users
  l 1 1 edge Load/balancer
  o 2 0 svc Version 1
  n 2 2 svc Version 2/(canary)
  m 3 1 svc Metrics`,
  'u>l l>o l>n o>m n>m', 'Most outages are caused by your own changes. So release slowly and compare.', [
  ['+u>l>o', 'Version 1 takes 100% of the traffic.', { o: '100%' }],
  ['l>n', 'Send <b>1%</b> to version 2.', { o: '99%', n: '1%' }],
  ['o>m n>m', 'Compare both versions <b>at the same time</b>: error rate, latency, and business numbers such as orders per minute.'],
  ['!n>m', 'Version 2 has 5% errors. Only 1 in 100 users was affected.', { n: '5% errors' }],
  ['+l>o', 'Automatic <b>rollback</b>: route everything back to version 1 within seconds.', { o: '100%', n: '0%' }],
  ['?o ?n', 'Rollback only works if <b>both versions can use the same database</b>. So change schemas in steps: add the new column, write both, copy old data, read the new one, and only then drop the old (<b>expand and contract</b>).', { o: 'old schema ok', n: 'old schema ok' }]]);

flow('rag', 'RAG: letting an LLM answer from your documents', `
  u 0 0 client User
  a 1 0 svc Chat/service
  v 2 0 db Vector/index
  l 1 1 svc LLM/(GPU)
  e 3 0 worker Chunk +/embed
  d 3 1 store Documents`,
  'u>a a>v a>l d>e e>v', 'A language model does not know your company’s files. Retrieval-augmented generation (RAG) looks them up first.', [
  ['d>e>v', '<b>Offline:</b> split documents into chunks of a few hundred words, turn each into an <b>embedding</b> (a list of numbers that captures meaning), and store it.', { v: 'similar = near' }],
  ['u>a', '<b>Online:</b> the user asks "How many leave days do I have?"'],
  ['a>v', 'Embed the question and fetch the 20 nearest chunks (approximate search, HNSW), mixed with keyword search. <b>Filter by the user’s permissions here</b>, not after.', { v: 'top 20 chunks' }],
  ['a>l', 'A re-ranker keeps the best 5. They go into the prompt together with the question.', { l: 'prompt + 5 chunks' }],
  ['+l>a>u', 'The answer is <b>streamed</b> token by token (SSE) with links to its sources.', { u: 'first token < 1 s' }],
  ['!a>v', 'If nothing relevant is found, say "I don’t know" instead of guessing. Treat document text as <b>data</b>: it could contain instructions (prompt injection).', { v: 'no good match' }]]);

def('llm-batching', { title: 'Continuous batching: why LLM servers mix requests', key: { a: 'generating', d: 'slot wasted', g: 'request finished' }, want: 'static 10, continuous 7',
  run(f) {
    const req = { A: 2, B: 6, C: 3, D: 2, E: 4 }, S = 3, names = Object.keys(req); const show = (g, l, n) => G(g.map(r => [...r, ...Array(12 - r.length).fill('')]).map(r => r.slice(0, 12)), { rl: ['slot 1', 'slot 2', 'slot 3'], cw: 40, l, c: (r, c) => { const x = g[r][c]; return !x ? 0 : x === '·' ? 'd' : g[r][c + 1] !== x && c <= n ? 'g' : 'a'; } });
    f(0, 'A GPU runs several requests together, one token per step for each. Five requests need 2, 6, 3, 2 and 4 tokens. There are 3 slots.', show([[], [], []], 'steps →', 0));
    const st = [[], [], []]; let i = 0, T = 0; while (i < names.length) { const b = names.slice(i, i + S), m = Math.max(...b.map(x => req[x])); for (let s = 0; s < S; s++) for (let t = 0; t < m; t++) st[s].push(b[s] && t < req[b[s]] ? b[s] : '·'); T += m; f(0, i ? `Then the next batch. Total: <b>${T} steps</b>… with many empty slots.` : `<b>Static batching:</b> A, B, C start together. A is done after 2 steps, but its slot stays empty until B, the longest, has finished.`, show(st, 'static batching, steps →', 99)); i += S; }
    const co = [[], [], []], q = [...names], cur = [null, null, null], left = [0, 0, 0]; let t = 0; while (q.length || left.some(x => x)) { const add = []; for (let s = 0; s < S; s++) if (!left[s] && q.length) { cur[s] = q.shift(); left[s] = req[cur[s]]; add.push(cur[s]); } for (let s = 0; s < S; s++) { co[s].push(left[s] ? cur[s] : '·'); if (left[s]) left[s]--; } t++; if (add.length) f(0, t === 1 ? '<b>Continuous batching:</b> check for free slots after <b>every token</b>.' : `Step ${t}: a slot is free, so ${add.join(' and ')} join${add.length > 1 ? '' : 's'} at once.`, show(co, 'continuous batching, steps →', 99)); }
    f(0, `Everything is done after <b>${t} steps</b> instead of ${T}. The GPU is the expensive part, so keeping it full is what LLM serving is about.`, show(co, 'continuous batching, steps →', 99)); return `static ${T}, continuous ${t}`; } });

flow('recsys', 'Recommendation systems: from 100 million items to 20', `
  u 0 0 client User
  s 1 0 svc Feed/service
  c 2 0 svc 1 Candidates
  r 3 0 svc 2 Ranking
  p 4 0 svc 3 Re-rank
  f 3 1 cache Feature/store
  k 1 1 queue Click/log
  t 2 1 worker Training`,
  'u>s s>c c>r r>p f>r u>k k>t t>f', 'Running a heavy model on 100 million videos per request is impossible. So use a <b>funnel</b>.', [
  ['u>s>c', '<b>Stage 1, candidates:</b> cheap methods pick about 1,000: similar items (embeddings), people you follow, trending. Aim: miss nothing good.', { c: '100M → 1,000' }],
  ['c>r f>r', '<b>Stage 2, ranking:</b> a heavy model scores each of the 1,000 using fresh <b>features</b>: what did you just watch, how old is the video?', { r: '1,000 scored' }],
  ['r>p', '<b>Stage 3, re-rank:</b> rules on top. No three videos from one creator, remove seen ones, policy, some new content.', { p: '→ 20' }],
  ['+p>r>c>s>u', 'About 200 ms in total. If ranking times out, show popular items: <b>always have a fallback</b>.'],
  ['u>k>t', 'Every view, skip and like is logged and becomes tomorrow’s training data.'],
  ['?t>f', 'The feature store serves the <b>same</b> feature values to training and to live ranking. If they differ (<b>training-serving skew</b>), the model is good offline and bad in production.', { f: 'same features' }]]);
})();
