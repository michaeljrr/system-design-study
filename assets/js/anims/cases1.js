/* Interview questions, part 1 */
(function () {
const { def, flow, seq, V: { A, B, L, M, X, G, N } } = NCA;

flow('url-design', 'URL shortener: create and redirect', `
  u 0 1 client Client
  l 1 1 edge API/gateway
  w 2 0 svc Create/service
  r 2 2 svc Redirect/service
  i 3 0 svc ID range/allocator
  d 3 1 db URL store/(sharded)
  c 3 2 cache Redis
  k 2 3 queue Click/events`,
  'u>l l>w l>r w>i w>d r>c r>d r>k', 'Two paths: rare <b>creates</b> on top, very frequent <b>redirects</b> below. They scale separately.', [
  ['u>l>w', '<b>Create:</b> <code>POST /urls {long_url}</code>. Check the format and rate limit, and scan for malware links.'],
  ['w>i', 'Get a unique number. Each server fetches a <b>block of 1,000 IDs</b> at a time, so the allocator is almost never asked.', { i: '5000–5999' }],
  ['+w>d', 'Encode it in base 62 → <code>1Ie</code>, store code → long URL, done.', { d: '1Ie → https…' }],
  ['u>l>r>c', '<b>Redirect:</b> <code>GET /1Ie</code>. 95% or more are found in the cache.', { c: 'hit < 1 ms' }],
  ['?r>d>r>c', 'Miss: read the database by primary key and fill the cache.', { c: 'filled' }],
  ['+r>l>u', 'Answer <b>302</b> with <code>Location: long_url</code>. (301 would be cached by the browser forever, and you would see no more clicks.)', { u: '302' }],
  ['r>k', 'Click counting goes to a queue <b>afterwards</b>. Analytics must never slow down or break a redirect.', { k: 'async' }]]);

def('base62', { title: 'Base 62: turning the number 125,000 into a short code', key: { a: 'this digit', g: 'done' }, want: 'WW8|125000',
  run(f) {
    const C = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'; let n = 125000, o = ''; const v = h => X({ n, code: o || '–' }, h);
    f(0, '62 characters: 0–9, A–Z, a–z. Seven of them give 62⁷ ≈ <b>3.5 trillion</b> codes. Convert the ID like any number base.', v());
    while (n) { const r = n % 62, q = Math.floor(n / 62); o = C[r] + o; f(0, `${n.toLocaleString('en-US')} ÷ 62 = ${q.toLocaleString('en-US')}, remainder <b>${r}</b> → character <b>${C[r]}</b>. Put it in front.`, X({ n, remainder: r, code: o }, 'code')); n = q; }
    const back = [...o].reduce((a, c) => a * 62 + C.indexOf(c), 0); f(0, `ID 125,000 becomes <b>${o}</b>. Different IDs always give different codes, so there are <b>no collisions to check</b>. Downside: codes are guessable in order. If that matters, scramble the ID first or use random codes.`, v('code')); return o + '|' + back; } });

def('token-bucket', { title: 'Token bucket: 1 token per second, room for 4', key: { g: 'token left', d: 'empty place', b: 'request rejected', a: 'request allowed' }, want: 'allowed 6, rejected 1',
  run(f) {
    const cap = 4, rate = 1; let tk = 4, last = 0, ok = 0, no = 0; const log = []; const v = () => [A(Array.from({ length: cap }, (_, i) => i < tk ? '●' : ''), { i: false, l: 'bucket', c: i => i < tk ? 'g' : 'd' }), L('requests', log.map(x => x[0]), { c: Object.fromEntries(log.map((x, i) => [i, x[1]])) })];
    f(0, 'Each user has a bucket. It refills at a steady rate, and every request takes one token. <b>Capacity = allowed burst, refill = long-term rate.</b>', ...v());
    for (const t of [0, 0, 0, 0, 0, 2, 2]) { const add = Math.min(cap - tk, (t - last) * rate); if (add) { tk += add; f(0, `Second ${t}: ${t - last} s have passed, so add ${add} tokens. No timer is needed: compute it <b>when a request arrives</b> from the last time stamp.`, ...v()); } last = t; const y = tk >= 1; if (y) { tk--; ok++; } else no++; log.push([t + ' s', y ? 'a' : 'b']); f(0, y ? `Request at ${t} s: take a token. <b>Allowed</b>, ${tk} left.` : `Request at ${t} s: the bucket is empty. <b>429 Too Many Requests</b>, with <code>Retry-After: 1</code>.`, ...v()); }
    f(0, 'Only two numbers are stored per user: tokens and last time. Bursts are fine, abuse is not. This is the usual default answer.', ...v()); return `allowed ${ok}, rejected ${no}`; } });

def('window-edge', { title: 'Fixed window lets double the limit through. Sliding window does not.', key: { a: 'allowed', b: 'rejected', w: 'inside the last 60 s' }, want: 'fixed 10, sliding 5',
  run(f) {
    const lim = 5, T = [50, 52, 54, 56, 58, 61, 63, 65, 67, 69]; const cnt = {}; let fx = 0; const v = (c, l, n) => A(T.slice(0, n || 10).map(t => t + 's'), { i: false, l, c, cw: 50 });
    f(0, 'Limit: <b>5 requests per minute</b>. A client sends 5 just before the minute ends and 5 just after.', v(() => 0, 'request times'));
    const F = T.map(t => { const w = Math.floor(t / 60); cnt[w] = (cnt[w] || 0) + 1; const y = cnt[w] <= lim; fx += y; return y; });
    f(0, '<b>Fixed window:</b> one counter per clock minute. Minute 0 counts 5: all allowed.', v(i => F[i] ? 'a' : 'b', 'fixed window', 5)); f(0, `At 60 s the counter resets to 0, and 5 more are allowed. That is <b>${fx} requests in 19 seconds</b>.`, v(i => F[i] ? 'a' : 'b', 'fixed window'));
    const lg = []; const S = T.map(t => { while (lg.length && lg[0] <= t - 60) lg.shift(); if (lg.length < lim) { lg.push(t); return true; } return false; }); f(0, '<b>Sliding log:</b> remember every time stamp, and count those in the last 60 s.', v(i => i < 5 ? 'w' : 0, 'sliding window log', 6));
    f(0, `At 61 s there are already 5 in the last 60 s, so it is rejected. Exact, but it stores <b>every request</b>.`, v(i => S[i] ? 'a' : 'b', 'sliding window log'));
    const est = 5 * (1 - 1 / 60) + 0; f(0, `<b>Sliding counter</b> (the compromise): previous count × the part of it still in view + current count. At 61 s: 5 × 59/60 + 0 = ${est.toFixed(1)}, so one more at most. Two numbers per user, almost exact.`, v(i => S[i] ? 'a' : 'b', 'sliding window counter')); return `fixed ${fx}, sliding ${S.filter(Boolean).length}`; } });

flow('rate-design', 'Rate limiter in front of many API servers', `
  c 0 1 client Client
  g 1 1 edge Gateway +/limiter
  r 2 0 cache Redis/(sharded)
  s 2 1 svc API/servers
  f 2 2 db Rules/config`,
  'c>g g>r g>s f>g', 'The counters must be shared: with 10 gateways and local counters, a user would get 10 times the limit.', [
  ['f>g', 'Gateways keep the rules in memory ("free plan: 100 per minute") and refresh them every few seconds.'],
  ['c>g', 'A request arrives. Who is it? Use the <b>user ID or API key</b>. Use IP only for logged-out traffic, because an office or a mobile network shares one IP.'],
  ['g>r', 'Run a small <b>Lua script</b> in Redis: refill, check, subtract. It runs as one atomic step. Separate GET and SET would let two requests use the same last token.', { r: 'atomic script' }],
  ['+g>s', 'Allowed: pass it on, with headers <code>X-RateLimit-Remaining</code>.'],
  ['!g>c', 'Over the limit: <b>429</b> with <code>Retry-After</code>. The API servers never see it.', { c: '429' }],
  ['!g>r', '<b>Redis is down.</b> Fail open (let all through) or fail closed (block all)?', { r: 'down' }],
  ['?g>s', 'Usually <b>fail open</b> with a rough local limit per gateway: a broken limiter should not take the product down. For login attempts or payments, fail closed.', { g: 'local limit' }]]);

flow('kv-design', 'Distributed key-value store: a write with N=3, W=2', `
  c 0 1 client Client
  x 1 1 svc Coordinator/(any node)
  a 2 0 db Node A
  b 2 1 db Node B
  d 2 2 db Node C
  h 1 2 db Node D/(helper)`,
  'c>x x>a x>b x>d x>h h>d', 'Dynamo-style: no leader, every node can take any request. The key’s position on the hash ring decides who stores it.', [
  ['c>x', 'The client sends <code>put(cart:7, …)</code> to any node, which acts as <b>coordinator</b>.'],
  ['x>a x>b x>d', 'It hashes the key and sends the write to the first <b>3 different machines</b> clockwise, ideally in different zones.'],
  ['+x>a +x>b', 'Two confirm: <b>W = 2 reached</b>. The client gets its OK.', { a: 'v2', b: 'v2' }],
  ['!x>d', 'Node C is down.', { d: 'down' }],
  ['?x>h', '<b>Hinted handoff:</b> node D keeps the write for C, with a note.', { h: 'hint: for C' }],
  ['+h>d', 'When C is back, D hands it over.', { d: 'v2' }],
  ['?a ?b ?d', 'Three layers of repair: hinted handoff for short outages, <b>read repair</b> when a read finds an old copy, and <b>Merkle trees</b> in the background for everything else.']]);

flow('feed-design', 'News feed: push for most people, pull for celebrities', `
  u 0 1 client Users
  p 1 0 svc Post/service
  f 1 2 svc Feed/service
  d 2 0 db Posts DB
  q 2 1 queue Fan-out/queue
  w 3 1 worker Fan-out/workers
  g 3 0 db Follow/graph
  c 2 2 cache Feed lists/(Redis)`,
  'u>p u>f p>d p>q q>w g>w w>c f>c f>p', 'Reads outnumber posts by about 100 to 1. So do the work when someone <b>posts</b>, not when someone reads.', [
  ['u>p>d', 'Ann (300 followers) posts. It is saved first.'],
  ['p>q>w g>w', 'A job goes to the queue. Workers fetch her follower list.', { g: '300 followers' }],
  ['+w>c', '<b>Fan-out on write (push):</b> put the post ID at the front of 300 feed lists. Only IDs, at most ~800 per list.', { c: '300 inserts' }],
  ['+u>f>c', 'Ben opens the app: his list is ready. One read, then load the posts by ID.', { c: '1 read' }],
  ['!w>c', 'Now a star with <b>100 million followers</b> posts. 100M inserts take minutes and block everyone else’s posts.', { c: '100M inserts!' }],
  ['?u>f>c f>p', '<b>Hybrid:</b> do not push celebrity posts. When Ben reads, take his list and <b>merge</b> the latest posts of the few celebrities he follows (cached).', { f: 'merge + rank' }],
  ['f>c', 'Also skip users who have been <b>inactive</b> for a month: build their feed only when they return. That saves most of the memory.', { c: 'active only' }]]);

flow('chat-design', 'Chat: sending one message', `
  a 0 0 client Alice
  b 0 2 client Bob
  g1 1 0 edge WS gateway 1
  g2 1 2 edge WS gateway 2
  s 2 1 svc Chat/service
  d 3 0 db Messages/by chat
  r 3 1 cache Presence +/connections
  p 3 2 ext Push/APNs + FCM`,
  'a>g1 b>g2 g1>s s>g2 s>d s>r s>p', 'Phones keep one WebSocket open to a gateway. The chat service decides order and delivery.', [
  ['a>g1>s', 'Alice’s app makes a <b>client message ID</b> and sends it. The message shows one grey clock.', { a: 'sending…' }],
  ['s>d', 'The service assigns the next <b>sequence number in this chat</b> and saves it. Duplicate client IDs are ignored.', { d: 'chat 9, seq 42' }],
  ['+s>g1>a', 'Only now does Alice get her tick: ✓ sent.', { a: '✓ sent' }],
  ['s>r', 'Where is Bob connected?', { r: 'Bob → gw 2' }],
  ['+s>g2>b', 'Push it to Bob. His phone confirms, and Alice sees ✓✓ delivered.', { b: 'seq 42' }],
  ['?s>p', 'If Bob is <b>offline</b>: send a push notification. It only wakes him up. It is not the delivery.', { r: 'Bob: offline', p: '"new message"' }],
  ['+b>g2>s>d', 'Bob comes back: "my last was 40". He gets 41 and 42 from the database. <b>Gaps in the numbers show missing messages.</b>', { b: '41, 42' }]]);

flow('notify-design', 'Notification system', `
  s 0 1 svc Any/service
  a 1 1 svc Notification/API
  p 2 0 db Preferences/+ devices
  q1 2 1 queue Urgent/(OTP)
  q2 2 2 queue Marketing
  w 3 1 worker Senders per/channel
  x 4 0 ext APNs / FCM
  m 4 1 ext SMS / email
  l 4 2 db Delivery log`,
  's>a a>p a>q1 a>q2 q1>w q2>w w>x w>m w>l', 'Other services say <b>what happened</b>. This system decides who is told, how, and when.', [
  ['s>a', '"Order 77 shipped", with an <b>event ID</b> so that a retry does not notify twice.'],
  ['a>p', 'Check: does the user want this? Which channel? Is it 3 a.m. for them (quiet hours)? Have they had 5 today (frequency cap)?', { p: 'push: yes, 09–22' }],
  ['a>q1 ?a>q2', 'Separate queues by priority. A campaign to 50 million people must <b>never delay a login code</b>.', { q1: 'seconds', q2: 'hours' }],
  ['q1>w>x', 'Workers per channel fill the template and call the provider within its rate limits.'],
  ['!w>m', 'The SMS provider fails: retry with backoff, then switch to a <b>second provider</b>. Do not retry an expired login code.', { m: 'provider down' }],
  ['+w>l', 'Log every attempt: sent, delivered, opened, bounced. If a provider says a device token is invalid, delete the token.', { l: 'dedupe + stats' }]]);

flow('autocomplete-design', 'Autocomplete: fast reads, slow offline build', `
  u 0 0 client Browser
  e 1 0 edge CDN
  s 2 0 svc Suggest/service
  c 3 0 cache Prefix →/top 10
  l 2 1 queue Search/logs
  b 3 1 worker Count and/build
  t 4.6 2.8 worker Trending/(stream)`,
  'u>e e>s s>c s>l l>b b>c l>t t>c', 'Every keystroke is a request, and the answer must arrive in under about 100 ms.', [
  ['u', 'The browser waits until the user pauses for ~50 ms (<b>debounce</b>), cancels old requests and remembers earlier answers.', { u: 'debounce' }],
  ['+u>e', 'Short prefixes such as "a" or "fa" are the same for everyone: served by the CDN.', { e: 'hit' }],
  ['e>s>c', 'Otherwise one lookup: prefix → the ready-made top 10. No searching.', { c: 'O(1)' }],
  ['s>l>b', 'Finished searches are logged. A job counts them, with newer ones weighing more, every hour or day.'],
  ['+b>c', 'It builds a <b>new</b> table and switches over in one go. Bad words and private data are filtered out here.', { c: 'version 58' }],
  ['?l>t>c', 'Breaking news cannot wait an hour: a small stream job adds trending queries on top.', { t: 'last 5 min' }]]);

flow('crawler-design', 'Web crawler: a big loop', `
  s 0 0 store Seed URLs
  f 1 0 queue URL/frontier
  w 2 0 worker Fetchers
  i 3 0 ext Websites
  n 2 -1 cache DNS +/robots cache
  p 3 1 worker Parser
  b 4 1 store Page/store
  d 1 1 db Seen URLs/+ hashes`,
  's>f f>w w>i w>n w>p p>b p>d d>f', 'Breadth-first search over the web. The hard parts are politeness, duplicates and traps.', [
  ['s>f', 'Start with good seed pages in the <b>frontier</b>: the to-do list.'],
  ['f>w', 'The frontier has <b>one queue per website</b>, each with a "next allowed time". So 1,000 fetchers never hit one site at once (<b>politeness</b>).', { f: '1 queue per host' }],
  ['w>n', 'Check <code>robots.txt</code> and DNS, both cached. DNS is a hidden bottleneck at this scale.'],
  ['w>i', 'Download, with a timeout and a size limit.'],
  ['w>p>b', 'Parse links and text. Store the page only if its <b>content hash</b> is new: about a third of the web is duplicates.', { b: 'new content only' }],
  ['?p>d', 'Clean up each link (lower-case host, no #fragment, no tracking parameters), then ask the <b>Bloom filter</b>: seen before?', { d: 'Bloom filter' }],
  ['+d>f', 'New ones join the frontier with a priority. <b>Traps</b> (endless calendars) are stopped by limits on depth, URL length and pages per site.', { f: 'by priority' }]]);
})();
