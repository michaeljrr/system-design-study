/* Interview questions, part 2 */
(function () {
const { def, flow, seq, V: { A, B, L, M, X, G, N } } = NCA;

flow('video-design', 'Video platform: from upload to playback', `
  c 0 0 client Creator
  a 1 0 svc API
  m 2 0 db Metadata
  o 1 1 store Original/videos
  q 2 1 queue Chunk/jobs
  t 3 1 worker Transcoders
  h 4 1 store Video/segments
  n 4 2 edge CDN
  v 3 2 client Viewer`,
  'c>a a>m c>o o>q q>t t>h t>m h>n v>n', 'Two separate worlds: a slow processing pipeline, and a very fast delivery path.', [
  ['c>a>m c>o', 'The creator uploads directly to the object store with a presigned, resumable upload.', { m: 'UPLOADING' }],
  ['o>q', 'The file is cut into chunks of a few seconds, and each becomes a job. A 2-hour film is transcoded <b>in parallel</b>.', { q: '1,800 chunks' }],
  ['q>t>h', 'Each chunk is encoded in many versions: 240p to 4K, H.264 for old devices, AV1 for popular videos.', { h: 'chunk × quality' }],
  ['!t', 'A worker dies in the middle. Only <b>one small chunk</b> is done again.', { t: 'retry chunk 812' }],
  ['+t>m', 'All chunks done: write the <b>manifest</b>, the list of qualities and segment addresses. Status READY.', { m: 'READY' }],
  ['v>n h>n', 'The viewer loads the manifest and then segment after segment from the <b>CDN</b>. The origin sees only misses.', { n: '95%+ hits' }],
  ['?v>n', '<b>Adaptive bitrate:</b> the player measures its speed and picks the quality of the <i>next</i> segment. In a tunnel it drops to 360p instead of stopping.', { v: '1080p → 360p' }]]);

def('file-chunks', { title: 'File sync: upload only the blocks that changed', key: { g: 'already stored, skip', a: 'uploaded' }, want: 'fixed 6, content-defined 1',
  run(f) {
    const old = 'the cat|sat on|the mat|by the|door.', cut = s => s.split('|'); const fixed = (s, n) => s.match(new RegExp(`.{1,${n}}`, 'g')); const o = cut(old); const v = (a, s, l) => L(l, a, { c: i => s.has(a[i]) ? 'g' : 'a' });
    f(0, 'A file is cut into blocks (4 MB in real life), and each block is known by its <b>hash</b>. The server stores each distinct block once.', v(o, new Set(), 'first version: upload all'));
    const e = o.map((x, i) => i === 2 ? 'the hat' : x), s = new Set(o); f(0, 'You change one word. The client sends the list of hashes, and the server answers which are missing: <b>only 1 block</b> is uploaded.', v(e, s, 'edit in the middle'));
    const plain = old.replaceAll('|', ' '), F = fixed(plain, 7), F2 = fixed('Now ' + plain, 7), fs = new Set(F), nf = F2.filter(x => !fs.has(x)).length;
    f(0, 'Edge case: you <b>insert</b> a word at the start. With fixed-size blocks everything shifts.', v(F, new Set(F), 'fixed blocks of 7 characters, before')); f(0, `Every block is now different: <b>${nf} of ${F2.length}</b> uploaded again, for one word.`, v(F2, fs, 'fixed blocks, after the insert'));
    const C = o.map((x, i) => i ? x : 'Now ' + x), nc = C.filter(x => !s.has(x)).length; f(0, `<b>Content-defined chunking</b> cuts where the content itself has a certain pattern (a rolling hash), so the borders move with the text. Only <b>${nc}</b> block changes.`, v(C, s, 'content-defined blocks, after the insert')); return `fixed ${nf}, content-defined ${nc}`; } });

flow('sync-design', 'File sync: one device tells the others', `
  a 0 0 client Laptop
  p 0 2 client Phone
  m 1 1 svc Metadata/service
  d 2 1 db Files,/versions
  b 1 -0.4 store Block/store
  n 1 2 svc Notification/service`,
  'a>b a>m m>d m>n n>p p>m p>b', 'Blocks (big, never changed) and metadata (small, transactional) are stored separately.', [
  ['a>m', 'The laptop asks: "I have a file with these block hashes. Which are you missing?"'],
  ['a>b', 'It uploads the missing blocks, encrypted and compressed.', { b: '+1 block' }],
  ['a>m>d', '<b>Then</b> it commits the metadata: file, new version 8, list of blocks. Order matters: a version must never point to blocks that do not exist yet.', { d: 'v7 → v8' }],
  ['m>n>p', 'The phone has a long-poll connection open and hears "something changed", without details.', { n: 'changed!' }],
  ['p>m', 'It asks for everything after its last <b>cursor</b> (change 1041). If it missed notifications, it still gets every change.', { p: 'since 1041' }],
  ['+p>b', 'It downloads only the blocks it does not have.'],
  ['!a>m', '<b>Conflict:</b> the phone edited v7 offline while the laptop made v8. The server refuses "based on v7". Do not guess: keep both as <i>"report (Phone’s conflicted copy)"</i>.', { d: 'v8 ≠ v7' }]]);

flow('ride-design', 'Ride hailing: finding and reserving a driver', `
  r 0 0 client Rider
  d 0 2 client Drivers
  g 1 1 edge Gateway
  m 2 0 svc Matching/service
  l 2 2 svc Location/service
  x 3 2 cache Geo index/(memory)
  t 3 0 db Trips DB
  k 3.3 1 cache Driver lock/(TTL)`,
  'r>g d>g g>m g>l l>x m>x m>t m>k', 'Drivers send their position every few seconds. 1 million drivers ÷ 4 s = <b>250,000 writes/s</b>.', [
  ['d>g>l>x', 'Positions go to an <b>in-memory geo index</b> (geohash or H3 cells), not to a disk database. Only the latest matters, and losing a few seconds is harmless.', { x: '250k writes/s' }],
  ['r>g>m', 'A rider asks for a car. The request gets an idempotency key, so a double tap is one trip.'],
  ['m>x', 'Look up free drivers in the rider’s cell <b>and the neighbours</b>, and widen the ring if there are too few. Sort by <b>arrival time by road</b>, not straight-line distance (a river!).', { x: '12 nearby' }],
  ['m>k', '<b>Reserve</b> the best driver: <code>SET driver:7 trip:9 NX EX 15</code>. NX means only one matcher can win, so nobody is offered two trips.', { k: '7 → trip 9' }],
  ['?m>g>d', 'Offer it to driver 7, who has 15 s to accept.', { d: 'accept?' }],
  ['!d', 'No answer: the lock expires by itself and the next driver is asked.', { k: 'expired' }],
  ['+m>t', 'Accepted: the trip moves to MATCHED in a <b>transaction</b>, only if it was still SEARCHING. Trips need strong consistency, positions do not.', { t: 'MATCHED' }]]);

flow('ticket-design', 'Ticket booking: 500,000 people, 50,000 seats', `
  u 0 1 client Fans
  w 1 1 edge Waiting/room
  b 2 1 svc Booking/service
  c 2 0 cache Seat map/(cached)
  d 3 1 db Seats DB
  p 3 2 ext Payment/provider
  j 3 0 worker Expiry/sweeper`,
  'u>w w>b b>c b>d b>p j>d', 'One rule above all: <b>never sell a seat twice</b>. Second: survive the first minute.', [
  ['u>w', 'Everyone lands in a <b>waiting room</b> on the CDN, and gets a random place in the line. Only as many are let in as the database can serve.', { w: '500k waiting' }],
  ['w>b>c', 'Let in 2,000 at a time. The seat map comes from a cache and may be a second old. That is fine: it is only a picture.', { c: '~1 s old' }],
  ['b>d', 'Click on seat A7: <code>UPDATE seats SET status=HELD, user=5, until=now+10min WHERE id=A7 AND (status=FREE OR until &lt; now)</code>.', { d: 'A7 held 10 min' }],
  ['!b>w>u', 'Two people click at once: the row changes for <b>one</b> of them. The other sees 0 rows changed: "just taken".', { d: '1 row / 0 rows' }],
  ['?b>p', 'Pay while the hold lasts, with an idempotency key.', { p: '$120' }],
  ['+b>d', 'Paid: HELD → SOLD, again only if this user still holds it.', { d: 'A7 SOLD' }],
  ['j>d', 'Abandoned carts: the condition <code>until &lt; now</code> already frees them. The sweeper only tidies up. <b>Edge case:</b> payment arrives after the hold expired and the seat is gone → refund automatically.', { j: 'every 30 s' }]]);

flow('payment-design', 'Payments: assume everything fails halfway', `
  u 0 1 client Shop
  a 1 1 svc Payment/API
  d 2 0 db Payments +/outbox
  x 2 1 worker Executor
  p 3.4 1 ext Card/provider
  l 3 0 db Ledger/(append only)
  r 2.2 2 worker Reconcile/(daily)
  f 3.4 2 ext Bank/statement`,
  'u>a a>d d>x x>p x>l f>r r>l', 'Money needs three things: do it <b>once</b>, never lose track, and be able to prove it.', [
  ['u>a>d', 'Save the intent first: status CREATED, with the shop’s idempotency key as a <b>unique</b> column.', { d: 'CREATED' }],
  ['d>x>p', 'The executor calls the card provider with <b>our own</b> idempotency key.', { p: 'charge $50' }],
  ['!x>p', '<b>Timeout.</b> Was the card charged? Unknown! Do not mark it failed, and do not blindly charge again.', { d: 'PENDING?' }],
  ['?x>p', 'Ask: "what is the status of key K1?", or retry with the same key. The provider also sends a <b>webhook</b>, which may arrive twice or out of order.', { p: 'K1: succeeded' }],
  ['+x>l', 'Write to the <b>double-entry ledger</b>: −50 customer, +50 shop. The sum is always 0. Rows are never edited: a refund is a new pair of rows.', { l: '−50 / +50' }],
  ['f>r>l', 'Every night compare the ledger with the bank’s file. This finds what all other safeguards missed. Interviewers love to hear <b>reconciliation</b>.', { r: 'all match?' }]]);

def('ot', { title: 'Operational transformation: two people type at once', key: { a: 'just inserted', b: 'wrong place', g: 'same on both' }, want: 'HEY!',
  run(f) {
    const ins = (s, [p, c]) => s.slice(0, p) + c + s.slice(p), tr = ([p, c], [q]) => [q <= p ? p + 1 : p, c]; let a = 'HE', b = 'HE'; const v = (ca = {}, cb = {}) => [A(a, { l: 'Ann’s screen', c: ca }), A(b, { l: 'Ben’s screen', c: cb })];
    f(0, 'Both see "HE". Edits show on your own screen at once, and are sent to the other person afterwards.', ...v()); const A1 = [2, 'Y'], B1 = [2, '!'];
    a = ins(a, A1); f(0, 'Ann types <b>Y</b> at position 2.', ...v({ 2: 'a' })); b = ins(b, B1); f(0, 'At the same moment Ben types <b>!</b> at position 2.', ...v({ 2: 'a' }, { 2: 'a' }));
    const wrong = ins(a, B1); const keep = a; a = wrong; f(0, `Ann receives "insert ! at 2" and applies it as it is: <b>${wrong}</b>.`, ...v({ 2: 'b', 3: 'b' }, { 2: 'a' })); const keepB = b; b = ins(b, A1); f(0, `Ben does the same with Ann’s edit and gets <b>${b}</b>. The two documents are now different <b>for ever</b>.`, ...v({ 2: 'b', 3: 'b' }, { 2: 'b', 3: 'b' }));
    a = keep; b = keepB; f(0, '<b>Transform first.</b> The server fixes an order: Ann’s edit came first. So Ben’s edit, made without knowing hers, must be shifted.', ...v()); const B2 = tr(B1, A1); a = ins(a, B2); f(0, `Ann gets Ben’s edit as "insert ! at <b>${B2[0]}</b>", because her Y pushed everything along.`, ...v({ 3: 'a' })); b = ins(b, A1); f(0, 'Ben applies Ann’s edit at 2, before his own "!".', ...v({ 3: 'a' }, { 2: 'a' }));
    f(0, 'Both now show the same text. Alternative: <b>CRDTs</b> give each character a unique ID between its neighbours, so no central server has to decide the order. They use more memory, but work offline and peer to peer.', ...v(() => 'g', () => 'g')); return a === b ? a : a + ' | ' + b; } });

flow('docs-design', 'Collaborative editor: one document, one server', `
  a 0 0 client Ann
  b 0 2 client Ben
  g 1 1 edge WebSocket/gateway
  s 2 1 svc Document/server
  l 3 0 db Edit log
  n 3 2 store Snapshots
  z 2 0 svc Who owns/which doc`,
  'a>g b>g g>s s>l s>n z>s', 'All editors of one document are connected to the <b>same</b> document server. That gives a single order of edits.', [
  ['z>s', 'Documents are spread over servers by consistent hashing on the document ID, with a lease so that only one server owns it.', { z: 'doc 5 → S2' }],
  ['a>g>s', 'Ann’s edit arrives: "insert Y at 2, <b>based on revision 17</b>".', { s: 'now at rev 18' }],
  ['s', 'The document is already at revision 18, so the server transforms her edit against number 18.', { s: 'transform' }],
  ['s>l', 'Append it to the log as revision <b>19</b>. Now it is durable.', { l: 'rev 19' }],
  ['+s>g>a g>b', 'Tell everyone. Ann gets an "ok, 19", Ben gets the edit.', { a: 'rev 19', b: 'rev 19' }],
  ['s>n', 'Every few hundred edits, save a <b>snapshot</b>. Opening a document = latest snapshot + the edits after it, not 200,000 edits from the start.', { n: 'at rev 0, 500…' }],
  ['?z !s', 'The server dies: another one takes the lease, loads snapshot + log, and clients reconnect and resend edits that were not confirmed. <b>Cursors and presence</b> are never stored, because they may be lost.', { s: 'crashed' }]]);

flow('adclick-design', 'Ad clicks: fast numbers now, exact numbers later', `
  u 0 0 client User
  c 1 0 svc Click/service
  k 2 0 queue Kafka
  f 3 0 worker Stream job/(1 min)
  o 4 0 db OLAP store
  r 2 1 store Raw events
  b 3 1 worker Batch job/(daily)
  d 4 1 client Advertiser`,
  'u>c c>k k>f f>o k>r r>b b>o o>d', '10,000 clicks per second. Advertisers want charts within a minute, and bills that are exactly right.', [
  ['u>c', 'The browser calls our server, which logs the click and answers <b>302</b> to the advertiser. Each ad view carries a signed <b>impression ID</b>.'],
  ['c>k', 'Write to the log and return at once. If the stream job is down, the clicks wait safely.', { k: 'by ad_id' }],
  ['k>f', 'Count per ad and minute, by <b>event time</b>, with a watermark. Remove duplicates by impression ID.', { f: 'ad 7: 412/min' }],
  ['+f>o>d', 'Write one row per ad and minute. The dashboard adds up small rows instead of billions of clicks.'],
  ['!k>f', 'A viral ad: one partition gets all the traffic. Split the key: <code>ad7#0…9</code>, then add up the 10 partial counts.', { k: 'hot: ad 7' }],
  ['k>r>b', 'All raw clicks are kept in cheap storage as well.', { r: 'every click' }],
  ['+b>o', 'A nightly job recounts everything, with late clicks and fraud removed, and <b>corrects</b> the numbers. Bills use these.', { o: 'corrected' }]]);

flow('job-design', 'Job scheduler: run it on time, at least once', `
  c 0 0 client Users
  a 1 0 svc Job API
  d 2 0 db Jobs +/run times
  s 2 1 svc Scheduler/(leader)
  q 3 1 queue Ready/queue
  w 3 0 worker Workers
  h 4 0 cache Heartbeats/+ leases`,
  'c>a a>d d>s s>q q>w w>h w>d', '"Run this at 09:00", "every 5 minutes", 100 million jobs a day.', [
  ['c>a>d', 'Save the job with its <code>next_run_at</code>, in a table indexed by time.', { d: 'next: 09:00:00' }],
  ['d>s', 'The scheduler asks every second for jobs that are due: <code>WHERE next_run_at &lt;= now … FOR UPDATE SKIP LOCKED</code>. Several schedulers can work without taking the same job.'],
  ['s>q', 'It puts them on the queue and sets the next run time, together (outbox).', { q: 'run 9001' }],
  ['q>w', 'A worker takes the run.'],
  ['w>h', 'It holds a <b>lease</b> and renews it every 10 s while working.', { h: 'lease 30 s' }],
  ['!w', 'The worker dies. The lease runs out, and the run goes back to the queue.', { h: 'expired' }],
  ['+w>d', 'Another worker finishes it. The first may have done half of the work, so jobs must be <b>idempotent</b>: every run has a unique run ID to check against.', { d: 'SUCCEEDED' }],
  ['?d ?s', '<b>Everyone’s job is at 00:00.</b> Spread start times with a little random delay, scale workers before the peak, and give each customer a fair share.', { d: '2M due at 00:00' }]]);

flow('metrics-design', 'Metrics and alerting', `
  s 0 0 svc 10,000/servers
  a 1 0 edge Collectors
  k 2 0 queue Kafka
  t 3 0 db Time-series/DB
  l 3 1 store Cold/storage
  q 4 0 svc Query +/dashboards
  e 2 1 worker Alert/rules
  p 1 1 ext Pager`,
  's>a a>k k>t t>l t>q k>e e>p', '10,000 servers × 100 metrics every 10 s = <b>100,000 points per second</b>, almost never read.', [
  ['s>a', 'An agent on each server adds up counts locally and sends every 10 s (<b>push</b>). Prometheus instead <b>pulls</b> from each server, which also shows at once who is dead.'],
  ['a>k>t', 'The queue protects against bursts. The database appends points in time order.', { k: '100k points/s' }],
  ['t', 'Neighbouring points are nearly equal, so store differences: 16 bytes shrink to about <b>1.4 bytes</b> (Gorilla compression).', { t: '~1.4 B/point' }],
  ['t>l', '<b>Downsample:</b> 10 s detail for a week, 1 min for a month, 1 hour for a year.', { l: '1 h averages' }],
  ['!t', 'Someone adds <code>user_id</code> as a label: 10 million new series, and the index explodes. <b>High cardinality</b> is the classic killer. IDs belong in logs or traces.', { t: '10M series' }],
  ['+k>e>p', 'Alert rules run on the stream, separately from dashboards. Fire only if it holds for 5 minutes, and group: one dead switch should be <b>1 page, not 400</b>.', { p: '1 alert' }],
  ['?p', 'Who watches the monitoring? A small independent system that expects a heartbeat and pages when it is <b>missing</b>.', { p: 'dead man’s switch' }]]);
})();
