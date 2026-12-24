/* Method, estimation, networking, APIs */
(function () {
const { def, flow, seq, V: { A, B, L, M, X, G, I } } = NCA;

flow('grow-one-to-millions', 'From one server to millions of users', `
  user 0 1 client Users
  cdn 1 0 edge CDN
  lb 1 1 edge Load/balancer
  app 2 1 svc App servers
  cache 3 0 cache Cache
  db 3 1 db Primary DB
  rep 4 1 db Read/replicas
  q 3 2 queue Queue
  wk 4 2 worker Workers
  blob 2 0 store Object/store`,
  'user>cdn user>lb lb>app app>cache app>db db>rep app>q q>wk cdn>blob', 'This is the picture most designs end up as. Nobody starts here: each box is added when a <b>specific problem</b> appears. Step through the reasons.', [
  ['user app db', '<b>Start:</b> one app server and one database. Fine for thousands of users. Problem: one machine dies and everything is down.'],
  ['user>lb>app>db', '<b>Many app servers behind a load balancer.</b> This works only if servers are <b>stateless</b>: sessions live in the database or cache, never in one server’s memory.'],
  ['app>cache ?app>db', 'The database gets slow because the same rows are read again and again. Add a <b>cache</b> for hot reads. New problem: stale data.', { cache: 'hit about 90%' }],
  ['app>db>rep', 'Still too many reads? Copy the data to <b>read replicas</b>. New problem: a replica can be slightly behind (replication lag).'],
  ['user>cdn>blob', 'Images and video do not belong in the database or on app servers. Put them in an <b>object store</b> and serve them from a <b>CDN</b> close to users.'],
  ['app>q>wk', 'Slow work (emails, thumbnails, fan-out) moves to a <b>queue</b>. The user gets an answer now, workers finish later. New problem: the same job may run twice.'],
  ['!db', 'Finally <b>writes</b> or data size outgrow one primary. Only now <b>shard</b>. It is last because it is the hardest to undo.', { db: 'split by key' }]]);

flow('read-vs-write', 'Where does the load actually land?', `
  c 0 1 client Clients
  a 1 1 svc API
  k 2 0 cache Cache
  d 2 1 db Database
  q 2 2 queue Queue
  w 3 1 worker Writer`,
  'c>a a>k a>d a>q q>w w>d', '100,000 reads/s and 1,000 writes/s arrive. Follow the numbers instead of guessing.', [
  ['c>a', 'Total 101,000 requests/s. At roughly 1,000 to 10,000 requests/s per app server, that is a few dozen stateless servers. Easy.', { a: '101k req/s' }],
  ['+a>k', 'With a 95% hit rate the cache answers 95,000 reads/s. One Redis node handles about 100k simple operations/s, so use a few shards for headroom.', { k: '95k reads/s' }],
  ['a>d', 'Only the 5% misses reach the database: <b>5,000 reads/s</b>. One good primary with indexes can take that.', { d: '5k reads/s' }],
  ['a>q>w>d', 'Writes are 1,000/s, also fine for one node. If a spike to 50,000/s is possible, a <b>queue</b> absorbs it and the writer drains it at a safe pace.', { d: '1k writes/s' }],
  ['!d', 'What if the cache dies? All 100,000 reads/s hit the database: <b>20 times</b> its normal load. Always state this number, then say how you protect the database.', { k: 'down', d: '100k reads/s' }]]);

def('latency-bars', { title: 'Latency numbers, if 1 memory read took 1 second', key: { a: 'this one', g: 'fast', w: 'slow', b: 'very slow' }, want: '16.7 min,1.4 hours,1.2 days,17.4 days',
  run(f) {
    const rows = [['RAM read', 100], ['SSD random read', 1e5], ['Round trip in one datacentre', 5e5], ['Disk seek (HDD)', 1e7], ['Round trip across an ocean', 1.5e8]];
    const real = ns => ns < 1e3 ? ns + ' ns' : ns < 1e6 ? ns / 1e3 + ' µs' : ns / 1e6 + ' ms';
    const human = ns => { const s = ns / 100; return s < 60 ? s + ' s' : s < 3600 ? +(s / 60).toFixed(1) + ' min' : s < 86400 ? +(s / 3600).toFixed(1) + ' hours' : s < 86400 * 365 ? +(s / 86400).toFixed(1) + ' days' : 'x'; };
    const v = n => M('real time → if RAM took 1 second', rows.slice(0, n).map(([k, t]) => [k, real(t) + '  →  ' + human(t)]), { c: { [rows[n - 1][0]]: 'a' } });
    const why = ['Reading memory: about <b>100 ns</b>. Pretend that is 1 second.', 'An SSD random read takes about <b>100 µs</b>: 1,000 times slower than memory. This is why caches exist.', 'A network round trip inside one datacentre is about <b>0.5 ms</b>. Reading from Redis over the network costs mostly this, not the memory read.', 'A spinning disk has to move its head: about <b>10 ms</b>. This is why databases avoid random disk access and like appending.', 'Singapore to the US and back is about <b>150 ms or more</b>, limited by the speed of light. No code can fix it. Only putting data closer (CDN, regions) can.'];
    rows.forEach((_, i) => f(0, why[i], v(i + 1)));
    f(0, `The lesson: <b>count network round trips and disk seeks</b>, ignore CPU arithmetic. A page that makes 50 database calls one after another spends 25 ms on the network alone.`, v(5));
    return rows.slice(1).map(r => human(r[1])).join(); } });

def('estimate-twitter', { title: 'Estimating a Twitter-like service, one line at a time', key: { a: 'just worked out' }, want: '2315|231481|37|548',
  run(f) {
    const o = {}, v = k => X(o, k), DAY = 86400; const n = x => Math.round(x).toLocaleString('en-US');
    o['daily users'] = '200M'; f(0, 'Start with <b>daily active users</b>. Ask the interviewer or assume a round number and say so.', v('daily users'));
    const w = 200e6 / DAY; o['writes/s'] = n(w); f(0, 'Each user posts 1 time a day. 200M ÷ 86,400 s ≈ <b>2,300 posts/s</b>. (Trick: 1 million a day ≈ 12 per second.)', v('writes/s'));
    const r = 200e6 * 100 / DAY; o['reads/s'] = n(r); f(0, 'Each user sees 100 posts a day: 100 × more, about <b>230,000 post reads/s</b>. Read-heavy at 100 : 1, so caching and precomputing will matter.', v('reads/s'));
    o['peak reads/s'] = n(r * 3); f(0, 'Peak is usually 2 to 5 × the average. Design for about <b>700,000/s</b> at peak.', v('peak reads/s'));
    const gb = 200e6 * 500 / 1e9; o['text/day'] = gb + ' GB'; f(0, 'A post is about 500 bytes with its metadata. 200M × 500 B = <b>100 GB a day</b>.', v('text/day'));
    const tb = gb * 365 * 5 * 3 / 1e3; o['text, 5 years ×3 copies'] = Math.round(tb) + ' TB'; f(0, '5 years × 3 copies ≈ <b>550 TB</b>. Too much for one machine, so posts must be <b>sharded</b>.', v('text, 5 years ×3 copies'));
    const media = 200e6 * .1 * 200e3 / 1e12; o['images/day'] = media + ' TB'; f(0, '1 in 10 posts has a 200 KB image: 20M × 200 KB = <b>4 TB a day</b>. That is 40 × the text, so images go to an object store with a CDN.', v('images/day'));
    const egress = r * .1 * 200e3 * 8 / 1e9; o['image traffic'] = Math.round(egress) + ' Gbit/s'; f(0, `Serving them: 23,000 images/s × 200 KB ≈ <b>${Math.round(egress)} Gbit/s</b>. No app server should carry that. The CDN does.`, v('image traffic'));
    f(0, 'Four conclusions from one minute of maths: cache reads, shard posts, object store for media, CDN for delivery. <b>Say the conclusion, not just the number.</b>', v([]));
    return [Math.round(w), Math.round(r), Math.round(egress), Math.round(tb)].join('|'); } });

seq('page-load', 'What happens when you open https://shop.com', ['Browser', 'DNS', 'CDN / edge', 'Server'], 'The classic warm-up question. Each arrow is a network trip, so each one costs time.', [
  ['0>1', 'where is shop.com?', '<b>DNS lookup.</b> The answer is cached by the browser, the operating system and the resolver, for as long as its TTL says.'],
  ['1>0', '203.0.113.7', 'DNS returns an IP address. Large sites return a nearby one (<b>GeoDNS</b>) or use <b>anycast</b>, where many locations share one IP.'],
  ['0>2', 'TCP: SYN', '<b>TCP handshake</b>: one round trip before any data can be sent.'],
  ['2>0', 'SYN-ACK', 'The connection is open. Because the edge is close by, this trip is maybe 10 ms instead of 150 ms.'],
  ['0>2', 'TLS hello', '<b>TLS 1.3</b> needs one more round trip to agree on keys and check the certificate. (HTTP/3 merges both handshakes into one trip.)'],
  ['0>2', 'GET /logo.png', 'Static file: the CDN already has a copy.'],
  ['2>0', '200 (cached)', '<b>Edge hit.</b> The server never sees this request.', 'g'],
  ['0>2', 'GET /cart', 'Personal data cannot be cached for everyone.'],
  ['2>3', 'forward on a warm connection', 'The edge passes it to your load balancer over a connection that is already open.'],
  ['3>0', '200 cart HTML', 'The server reads the cart and answers. DNS + TCP + TLS came first, which is why <b>keeping connections open</b> matters.', 'g']]);

def('lb-algos', { title: 'Round robin vs least connections when one server is stuck', key: { a: 'gets this request', b: 'piling up' }, want: '4|1',
  run(f) {
    // S1 never finishes a request; S2 and S3 finish theirs two arrivals later
    const go = (pick, l, say) => { const jobs = [[], [], []]; const v = s => B(jobs.map(q => q.length), { l, max: 5, c: i => i === s ? 'a' : i === 0 && jobs[0].length > 2 ? 'b' : 0, p: { S1: 0, S2: 1, S3: 2 } });
      f(0, say[0], v(-1)); for (let t = 0; t < 10; t++) { [1, 2].forEach(k => jobs[k] = jobs[k].filter(x => t - x < 2)); const n = jobs.map(q => q.length), s = pick(n, t); jobs[s].push(t); if (t < 4 || s === 0) f(0, say[1](s, n), v(s)); } f(0, say[2](jobs[0].length), v(-1)); return jobs[0].length; };
    const a = go((n, t) => t % 3, 'round robin: open connections', ['Three servers, but <b>S1 is stuck</b>: its requests never finish. S2 and S3 are quick. Bars show open connections.', (s, n) => s || !n[0] ? `Round robin just takes turns: this one goes to S${s + 1}.` : `S1’s turn again, although it already has ${n[0]} open. <b>Round robin cannot see load.</b>`, n => `After 10 requests, ${n} users are stuck on S1. That is 40% of the traffic.`]);
    const b = go(n => n.indexOf(Math.min(...n)), 'least connections: open connections', ['Same traffic, now <b>least connections</b>: always pick the server with the fewest open requests.', (s, n) => `Open connections are ${n.join(', ')}. S${s + 1} has the fewest, so it gets this one.`, n => `Only <b>${n}</b> user hit S1. After that it never looked free, so the others took the load. Use this when request times vary (or with WebSockets). Round robin is fine when all requests are alike.`]);
    return a + '|' + b; } });

flow('health-check', 'Load balancer: health checks and failover', `
  u 0 1 client Clients
  l1 1 0.5 edge LB active
  l2 1 1.5 edge LB standby
  a 2 0 svc Server A
  b 2 1 svc Server B
  c 2 2 svc Server C`,
  'u>l1 u>l2 l1>a l1>b l1>c l2>b l2>c', 'The load balancer must know which servers are alive, and must not be a single point of failure itself.', [
  ['l1>a l1>b l1>c', 'Every few seconds the LB calls <code>GET /health</code> on each server.', { a: '200 OK', b: '200 OK', c: '200 OK' }],
  ['!l1>b', 'Server B stops answering. After, say, <b>3 failures in a row</b> it is taken out. One failure is not enough: it could be a blip.', { b: 'timeout ×3' }],
  ['u>l1>a l1>c', 'Traffic goes to A and C. They now carry 50% more each, so you need <b>spare capacity (N+1)</b>.', { a: '+50%', c: '+50%' }],
  ['?b', 'B comes back. Add it gradually (<b>slow start</b>), because its caches are cold.', { b: 'warming up' }],
  ['!u>l1', 'What if the load balancer itself dies?', { l1: 'down' }],
  ['+u>l2>c', 'The standby notices missing heartbeats and takes over the <b>same virtual IP</b>. Clients do not change anything. Cloud load balancers do this for you.', { l2: 'takes the VIP' }]]);

flow('cdn-pull', 'CDN: miss, hit, and updating a file', `
  u1 0 0 client User 1/Singapore
  u2 0 2 client User 2/Singapore
  e 1 1 edge Edge/Singapore
  s 2 1 edge Origin shield
  o 3 1 store Origin/(US)`,
  'u1>e u2>e e>s s>o', 'A CDN is a cache near your users. This is a <b>pull</b> CDN: it fetches a file the first time someone asks.', [
  ['u1>e', 'User 1 asks for <code>app.js</code>. The Singapore edge does not have it: <b>miss</b>.', { e: 'miss' }],
  ['e>s>o', 'The edge asks the <b>origin shield</b>, one middle cache in front of the origin. 200 edges that miss together become <b>one</b> request to the origin.', { o: '~200 ms' }],
  ['o>s>e>u1', 'The file comes back and is stored on the way, for as long as <code>Cache-Control: max-age</code> says.', { e: 'stored' }],
  ['+u2>e', 'User 2 asks for the same file: <b>hit</b>, about 10 ms, origin untouched.', { e: 'hit ~10 ms' }],
  ['!e', 'You deploy a new <code>app.js</code>. The edge still serves the old one until the TTL runs out.', { e: 'stale' }],
  ['+u1>e>s>o', 'Best fix: put a version in the name, <code>app.9f3c.js</code>. A new name is always a miss, and old files can be cached for a year. Purging everywhere is slower and easy to get wrong.', { e: 'new name' }]]);

seq('idempotency', 'Why retries need an idempotency key', ['Client', 'API', 'Key store', 'Bank'], 'The user taps "Pay $50" on a train with bad signal.', [
  ['0>1', 'POST /pay $50 key=K1', 'The client creates a random <b>idempotency key</b> once per <i>intent</i> (one tap), not once per request.'],
  ['1>2', 'insert K1 if absent', 'The API claims the key <b>atomically</b> (unique constraint). If two copies arrive together, only one wins.'],
  ['1>3', 'charge $50', 'The charge succeeds.'],
  ['3>1', 'ok, charge #77', 'The API stores the response next to K1.'],
  ['1>0', '200 OK (lost)', 'The reply never arrives. The client <b>cannot tell</b> "not charged" from "charged but the reply was lost".', 'b'],
  ['0>1', 'retry: key=K1', 'So it retries with the <b>same key</b>.'],
  ['1>2', 'K1 exists', 'The key is known and finished.'],
  ['1>0', 'same reply: #77', 'The API returns the <b>saved response</b> and does not charge again. One tap, one charge.', 'g']]);

def('pagination', { title: 'Offset pages break when data changes. Cursors do not.', key: { a: 'page 1', s: 'page 2', b: 'shown twice', g: 'newly posted' }, want: 'F|D,C',
  run(f) {
    let a = ['H', 'G', 'F', 'E', 'D', 'C', 'B', 'A']; const v = (c, p) => A(a, { l: 'posts, newest first', c, p });
    f(0, 'A feed, newest first, 3 posts per page.', v());
    f(0, 'Page 1: <code>LIMIT 3 OFFSET 0</code> returns H, G, F.', v(i => i < 3 ? 'a' : 0));
    a = ['I', ...a]; f(0, 'Someone posts <b>I</b> while the user is reading. Everything moves one place to the right.', v(i => i === 0 ? 'g' : i < 4 ? 'a' : 0));
    const p2 = a.slice(3, 6), dup = p2.filter(x => 'HGF'.includes(x)); f(0, `Page 2: <code>OFFSET 3</code> returns ${p2.join(', ')}. <b>F appears twice.</b> (With deletions, a post would be skipped instead.)`, v(i => i === 3 ? 'b' : i > 3 && i < 6 ? 's' : i && i < 3 ? 'a' : 0));
    const from = a.indexOf('F') + 1, c2 = a.slice(from, from + 3); f(0, 'With a <b>cursor</b> the client says "after F": <code>WHERE (created_at, id) &lt; (F.time, F.id) LIMIT 3</code>.', v(i => i && i < 4 ? 'a' : 0, { cursor: 3 }));
    f(0, `It returns ${c2.join(', ')}: no repeats, no gaps. It is also fast on page 10,000, because the index jumps straight there, while OFFSET has to read and throw away every earlier row.`, v(i => i >= from && i < from + 3 ? 's' : i && i < 4 ? 'a' : 0, { cursor: 3 }));
    return dup.join() + '|' + c2.slice(1).join(); } });

seq('realtime-options', 'Four ways to get updates to a client', ['Client', 'Server'], 'HTTP lets the client ask, but not the server tell. Here are the ways around that, in the order you should consider them.', [
  ['0>1', 'poll: anything new?', '<b>1. Short polling.</b> Ask every few seconds.'],
  ['1>0', 'no', 'Most answers are "no", which wastes requests, and updates are late by up to one interval. Simple, and fine when 10 to 30 s of delay is acceptable.', 'b'],
  ['0>1', 'long poll: anything new?', '<b>2. Long polling.</b> The server holds the request open instead of saying no.'],
  ['1>0', '(25 s later) yes: msg 1', 'It answers as soon as something happens, then the client asks again. Works through every proxy.', 'g'],
  ['0>1', 'open event stream', '<b>3. Server-sent events (SSE).</b> One HTTP response that never ends.'],
  ['1>0', 'event: msg 2', 'The server pushes whenever it likes. One direction only, and the browser reconnects by itself. Good for feeds, scores, LLM tokens.', 'g'],
  ['0>1', 'Upgrade: websocket', '<b>4. WebSocket.</b> The connection switches from HTTP to a two-way channel.'],
  ['1>0', 'msg 3', 'Both sides can send at any time with little overhead.', 'g'],
  ['0>1', 'typing…', 'Needed for chat, games and collaborative editing. The price: servers are now <b>stateful</b>. You must track who is connected where, and handle reconnects.', 'g']]);

flow('ws-scale', 'Scaling WebSockets: finding the right server', `
  a 0 0 client Alice
  b 0 2 client Bob
  g1 1 0 edge Gateway 1
  g2 1 2 edge Gateway 2
  r 2 -0.3 cache Session/registry
  s 3 1 svc Message/service
  d 4 1 db Messages`,
  'a>g1 b>g2 g1>r g2>r g1>s s>g2 s>r s>d', 'Alice and Bob are connected to different servers. How does a message get from one to the other?', [
  ['b>g2>r', 'When Bob connects, his gateway writes <b>"Bob → Gateway 2"</b> into a shared registry (Redis) with a TTL that heartbeats keep alive.', { r: 'Bob → G2' }],
  ['a>g1>s', 'Alice sends a message through her own gateway.'],
  ['s>d', 'The service <b>saves it first</b>. After this, the message cannot be lost.', { d: 'saved' }],
  ['s>r', 'Where is Bob? The registry says Gateway 2.'],
  ['+s>g2>b', 'The service forwards it to Gateway 2, which pushes it down Bob’s open connection.', { b: 'delivered' }],
  ['!g2>b', 'Gateway 2 crashes, and 500,000 clients reconnect at once. They must wait a <b>random time first (jitter)</b>, or they knock over the next gateway.', { g2: 'crashed' }],
  ['+b>g2>r', 'After reconnecting, Bob sends the ID of the last message he has, and the server sends what he missed from the database. <b>Push is for speed, the database is the truth.</b>', { b: 'last seen: 41' }]]);

def('schema-evolution', { title: 'Changing a message while old and new code both run', key: { a: 'on the wire', g: 'read correctly', w: 'unknown or missing, handled', b: 'wrong meaning' }, want: 'old: Ada,36 skips 3 | new: email –, | reused: age 91234567',
  run(f) {
    const v1 = { 1: 'name', 2: 'age' }, v2 = { 1: 'name', 2: 'age', 3: 'email' }, bad = { 1: 'name', 2: 'phone' };
    const enc = (s, o) => Object.entries(s).filter(([, n]) => o[n] !== undefined).map(([t, n]) => [+t, o[n]]);
    const dec = (s, m) => { const o = {}, skip = []; Object.values(s).forEach(n => { o[n] = '–'; }); m.forEach(([t, x]) => { if (s[t]) o[s[t]] = x; else skip.push(t); }); return { o, skip }; };
    const v = (m, c, r, rc) => [L('message: field number = value', m.map(([t, x]) => `${t} = ${x}`), { c }), M('what the reader understands', r || { '…': ' ' }, { c: rc || {} })];
    const a = enc(v1, { name: 'Ada', age: 36 }), b = enc(v2, { name: 'Ada', age: 36, email: 'ada@x.org' });
    f(0, 'Compact formats such as Protobuf do not send field <i>names</i>, only <b>numbers</b>. Both sides have the list: 1 = name, 2 = age.', ...v(a, () => 'a'));
    f(0, 'During a deployment, old and new code run <b>at the same time</b>, and old messages wait in queues and files. Version 2 adds <code>3 = email</code>.', ...v(b, () => 'a'));
    const r1 = dec(v1, b); f(0, `<b>Old code reads a new message</b> (forward compatible). It does not know field ${r1.skip}, so it skips it. All fine.`, ...v(b, i => r1.skip.includes(b[i][0]) ? 'w' : 'g', r1.o, { name: 'g', age: 'g' }));
    const r2 = dec(v2, a); f(0, '<b>New code reads an old message</b> (backward compatible). The email is missing, so it gets a default value. So a new field must be <b>optional</b>.', ...v(a, () => 'g', r2.o, { name: 'g', age: 'g', email: 'w' }));
    const c = enc(bad, { name: 'Ada', phone: 91234567 }); f(0, 'Now the mistake. Someone deletes <code>age</code> and gives its number <b>2</b> to the new field <code>phone</code>.', ...v(c, i => i === 1 ? 'b' : 'a'));
    const r3 = dec(v1, c); f(0, `Old code still thinks 2 = age, so Ada is now ${r3.o.age.toLocaleString('en-US')} years old. No error message, just <b>wrong data</b>.`, ...v(c, i => i === 1 ? 'b' : 'g', r3.o, { name: 'g', age: 'b' }));
    f(0, '<b>Rules:</b> add only optional fields, never reuse a number, never change a type. To remove a field, stop using it and mark its number as reserved.', ...v(b, () => 'g', dec(v2, b).o, { name: 'g', age: 'g', email: 'g' }));
    return `old: ${r1.o.name},${r1.o.age} skips ${r1.skip} | new: email ${r2.o.email}, | reused: age ${r3.o.age}`; } });
})();
