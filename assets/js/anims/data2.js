/* Replication, sharding, consistency, messaging */
(function () {
const { def, flow, seq, V: { A, B, L, M, X, G, N, I } } = NCA;

flow('replication-lag', 'Read your own writes: why your comment disappears', `
  u 0 1 client You
  a 1 1 svc App
  p 2 0 db Leader
  r 2 2 db Follower`,
  'u>a a>p a>r p>r', 'Writes go to the leader and are copied to followers a moment later (<b>asynchronous</b> replication). Reads go to followers.', [
  ['u>a>p', 'You post a comment. The leader saves it and answers right away.', { p: 'comment 42' }],
  ['?p>r', 'The copy is still on its way. Usually milliseconds, but <b>seconds or minutes</b> under load.', { r: 'not yet' }],
  ['!u>a>r', 'The page reloads and reads from the follower. <b>Your comment is missing.</b> You post it again.', { r: 'stale' }],
  ['+u>a>p', '<b>Fix 1:</b> for a few seconds after a user writes, send <i>that user’s</i> reads to the leader.', { p: 'your reads' }],
  ['+u>a>r', '<b>Fix 2:</b> remember the log position of your write, and only read from a follower that has reached it.', { r: 'at pos ≥ 42?' }],
  ['a>r', 'A related bug: two reloads hit two followers, and a comment appears, then vanishes. Fix (<b>monotonic reads</b>): always send one user to the same follower.', { r: 'by hash(user)' }]]);

flow('failover', 'Leader failover and split brain', `
  c 0 1 client Clients
  a 1 0 db Node A/(leader)
  b 1 2 db Node B
  z 1 1 svc Coordinator
  s 2.2 1 store Shared/storage`,
  'c>a c>b a>z b>z a>s b>s', 'A leads. A coordinator (ZooKeeper, etcd) gives it a <b>lease</b>: leadership that expires unless renewed.', [
  ['c>a>s a>z', 'Normal operation. A renews its lease every few seconds. It holds <b>term 5</b>.', { a: 'term 5' }],
  ['!a>z', 'A freezes: a 30-second garbage-collection pause, or a network split. It is not dead, only silent.', { a: 'frozen' }],
  ['+z>b', 'The lease runs out. The coordinator makes B leader with <b>term 6</b>.', { b: 'term 6' }],
  ['c>b>s', 'Clients write through B.', { s: 'highest term: 6' }],
  ['!a>s', 'A wakes up and <b>still believes it is leader</b>. It sends a write from before the freeze. Two leaders = <b>split brain</b>.', { a: 'thinks term 5' }],
  ['+s', '<b>Fencing token:</b> every write carries its term. The storage has seen 6, so it <b>rejects 5</b>. A lock or lease alone is not enough: the thing being protected must check.', { s: 'rejects 5 < 6' }]]);

def('quorum', { title: 'Quorum: why W + R > N always sees the newest write', key: { g: 'has the new value', b: 'old value', a: 'asked by this read' }, want: 'min overlap 1 | R=1 stale 1 of 3',
  run(f) {
    const N3 = 3, v = (has, ask, l) => A(['A', 'B', 'C'].map((n, i) => n + (has.includes(i) ? ':v2' : ':v1')), { i: false, cw: 84, l, c: i => ask.includes(i) ? 'a' : has.includes(i) ? 'g' : 'b' });
    f(0, 'Three copies (<b>N = 3</b>). There is no leader: the client writes to all and waits for <b>W</b> answers, and reads from <b>R</b>.', v([], [], 'replicas'));
    const w = [0, 1]; f(0, 'Write v2 with <b>W = 2</b>: A and B confirm. C was down and still has v1. The write counts as successful.', v(w, [], 'after the write'));
    let min = 9; for (const r of [[0, 1], [0, 2], [1, 2]]) { const o = r.filter(x => w.includes(x)).length; min = Math.min(min, o); f(0, `Read with <b>R = 2</b> from ${r.map(x => 'ABC'[x]).join(' and ')}: ${o} of them ${o > 1 ? 'have' : 'has'} v2. The higher version wins, so the read is fresh.`, v(w, r, 'R = 2')); }
    f(0, 'Any 2 of 3 must <b>overlap</b> with the 2 that were written, because 2 + 2 > 3.', v(w, [], 'W + R > N'));
    const st = [0, 1, 2].filter(x => !w.includes(x)).length; f(0, 'With <b>R = 1</b> you may ask only C and get old data: 1 + 2 is not more than 3. Faster, but only eventually consistent.', v(w, [2], 'R = 1'));
    f(0, 'When a read notices that C is behind, it sends it v2 (<b>read repair</b>). Choose by need: W=3,R=1 for fast reads, W=1,R=3 for fast writes, W=2,R=2 as the balance that survives one dead node.', v([0, 1, 2], [], 'repaired'));
    return `min overlap ${min} | R=1 stale ${st} of ${N3}`; } });

def('consistent-hashing', { title: 'Consistent hashing: add a server, move few keys', key: { a: 'key being placed', g: 'stays', b: 'has to move', s: 'server' }, want: 'mod 6 of 8, ring 1 of 8',
  run(f) {
    const keys = [4, 15, 23, 38, 47, 62, 76, 88], S3 = { A: 20, B: 52, C: 84 }, S4 = { ...S3, D: 68 };
    const own = (k, S) => { const o = Object.entries(S).sort((a, b) => a[1] - b[1]); return (o.find(e => e[1] >= k) || o[0])[0]; };
    const at = (p, r) => { const t = p / 100 * 2 * Math.PI - Math.PI / 2; return [210 + r * Math.cos(t), 150 + r * Math.sin(t)]; };
    const v = (S, c = {}, to = {}) => N([...Object.entries(S).map(([n, p]) => [n, ...at(p, 88), n, 's']), ...keys.map(k => [k, ...at(k, 132), 'k' + k, c[k]])], [...Object.keys(S).map((n, i, a) => { const o = Object.entries(S).sort((x, y) => x[1] - y[1]).map(e => e[0]); return [o[i], o[(i + 1) % o.length], { curve: 0 }]; }), ...Object.entries(to).map(([k, n]) => [+k, n, { dir: 1, c: c[k] }])], { w: 420, h: 300 });
    const mod = keys.filter(k => k % 3 !== k % 4).length;
    f(0, 'Simple way: server = hash(key) mod N. With these 8 keys, going from 3 to 4 servers changes the answer for <b>' + mod + ' of 8</b>. In a cache that means almost everything misses at once.', v(S3));
    f(0, 'Instead, place servers <b>and</b> keys on a ring by their hash (0 to 99, clockwise from the top).', v(S3));
    const to = {}; keys.slice(0, 4).forEach(k => { to[k] = own(k, S3); f(0, `Key ${k}: walk clockwise to the next server: <b>${to[k]}</b>.`, v(S3, { [k]: 'a' }, { [k]: to[k] })); });
    keys.forEach(k => to[k] = own(k, S3)); f(0, 'Every key has an owner this way. Key 88 passes the top of the ring and lands on A.', v(S3, {}, to));
    const mv = keys.filter(k => own(k, S3) !== own(k, S4)), t4 = {}, c = {}; keys.forEach(k => { t4[k] = own(k, S4); c[k] = mv.includes(k) ? 'b' : 'g'; });
    f(0, `Add server <b>D</b> at 68. Only keys between B (52) and D now stop at D: key 62.`, v(S4, c, t4));
    const S2 = { A: 20, B: 52, D: 68 }, mv2 = keys.filter(k => own(k, S4) !== own(k, S2)), c2 = {}, t2 = {}; keys.forEach(k => { t2[k] = own(k, S2); c2[k] = mv2.includes(k) ? 'b' : 'g'; });
    f(0, `If C now dies, only C’s keys (${mv2.join(', ')}) move, all to the next server.`, v(S2, c2, t2));
    f(0, 'But then <b>one</b> neighbour takes all of the extra load. So each server gets 100 to 200 points on the ring (<b>virtual nodes</b>). Its load then spreads over everyone, and bigger machines can get more points.', v(S4, {}, t4));
    return `mod ${mod} of 8, ring ${mv.length} of 8`; } });

def('hot-shard', { title: 'Hot partition: one celebrity, one burning shard', key: { b: 'overloaded', g: 'healthy' }, want: '906,187',
  run(f) {
    const base = [100, 110, 90, 105], cap = 300, v = (a, l) => B(a, { l, max: 1000, cw: 60, c: i => a[i] > cap ? 'b' : 'g', p: { 'shard 0': 0, 'shard 1': 1, 'shard 2': 2, 'shard 3': 3 } });
    f(0, 'Data is split by <code>hash(user_id)</code> into 4 shards. Each can handle 300 requests/s, and the load is even.', v(base, 'requests/s per shard'));
    const hot = [...base]; hot[2] += 816; f(0, 'A celebrity on shard 2 posts something. 816 more requests/s arrive, <b>all for one key</b>. Hashing spreads keys, not requests for the same key.', v(hot, 'requests/s per shard'));
    f(0, 'Adding more shards does not help: one key always lives on one shard.', v(hot, 'requests/s per shard'));
    const sp = base.map(x => x + 816 / 4); f(0, '<b>Split the key.</b> Write to <code>celeb#0 … celeb#3</code> at random and spread it over all shards. Reads must now collect 4 pieces, so do this only for known hot keys.', v(sp, 'requests/s per shard, key split 4 ways'));
    const c = base.map((x, i) => i === 2 ? x + 816 * .12 | 0 : x); f(0, 'If the heat is <b>reads</b>, caching is better: with an 88% hit rate, shard 2 gets only ' + (c[2]) + '/s. Also: a tiny cache inside each app server for the top few keys.', v(c, 'requests/s per shard, with a cache in front'));
    return hot[2] + ',' + c[2]; } });

def('snowflake', { title: 'Snowflake IDs: unique without asking anyone', key: { a: 'time', s: 'machine', w: 'counter' }, want: '4194304|true',
  run(f) {
    const bits = (t, m, c) => (BigInt(t) << 22n) | (BigInt(m) << 12n) | BigInt(c); const v = (t, m, c, hi) => G([[t, m, c]], { cl: ['41 bits: ms', '10 bits: who', '12 bits: nr'], cw: 190, c: (r, k) => hi === undefined || hi === k ? 'asw'[k] : 0 });
    f(0, 'You have 100 database shards. Auto-increment would give each its own 1, 2, 3… so IDs would clash. A <b>64-bit Snowflake ID</b> is built from three parts.', v('time', 'machine', 'count'));
    f(0, '<b>41 bits of time</b> in milliseconds, enough for 69 years. Time comes first, so newer IDs are larger, and sorting by ID sorts by time.', v(1, 'machine', 'count', 0));
    f(0, '<b>10 bits for the machine</b>: 1,024 generators, each with its own number. No talking to each other.', v(1, 7, 'count', 1));
    f(0, '<b>12 bits of counter</b>: up to 4,096 IDs per millisecond on each machine.', v(1, 7, 0, 2));
    const a = bits(1, 7, 0), b = bits(1, 7, 1), c = bits(2, 3, 0); f(0, `Time 1, machine 7, counter 0 → ID <b>${a}</b>.`, v(1, 7, 0), X({ ID: a }, 'ID')); f(0, `Same millisecond, next ID: only the counter changes → <b>${b}</b>.`, v(1, 7, 1), X({ ID: b }, 'ID')); f(0, `One millisecond later on another machine → <b>${c}</b>. Larger, although the machine number is smaller.`, v(2, 3, 0), X({ ID: c }, 'ID'));
    f(0, '<b>Edge case:</b> the clock jumps <b>backwards</b> (time sync). The generator could repeat old IDs. It must refuse or wait until the clock has caught up.', v('time ↩', 7, 0, 0));
    return (bits(1, 0, 0)).toString() + '|' + (c > b); } });

def('vector-clock', { title: 'Vector clocks: was it later, or at the same time?', key: { a: 'just changed', b: 'conflict', g: 'resolved' }, want: 'conflict → 3,1',
  run(f) {
    const cmp = (a, b) => { const le = a.every((x, i) => x <= b[i]), ge = a.every((x, i) => x >= b[i]); return le ? 'before' : ge ? 'after' : 'conflict'; };
    let a = [1, 0], b = [0, 0]; const v = (c = {}, t = ['milk', '–']) => M('shopping cart copies, clock = [A, B]', [['replica A', `[${a}] ${t[0]}`], ['replica B', `[${b}] ${t[1]}`]], { c });
    f(0, 'Two replicas both accept writes. Each keeps one counter <b>per replica</b>. A adds milk: its own counter goes up.', v({ 'replica A': 'a' }));
    b = [...a]; f(0, 'A syncs to B. B’s copy was [0,0], and [1,0] is larger everywhere, so it is simply newer.', v({ 'replica B': 'a' }, ['milk', 'milk']));
    a = [2, 0]; f(0, 'The network splits. A adds <b>eggs</b>.', v({ 'replica A': 'a' }, ['milk, eggs', 'milk'])); b = [1, 1]; f(0, 'B adds <b>bread</b>, without knowing about the eggs.', v({ 'replica B': 'a' }, ['milk, eggs', 'milk, bread']));
    const r = cmp(a, b); f(0, `The network heals. Compare [${a}] with [${b}]: A is ahead in one place, B in the other. Neither is newer: a real <b>${r}</b>.`, v({ 'replica A': 'b', 'replica B': 'b' }, ['milk, eggs', 'milk, bread']));
    f(0, '<b>Last write wins</b> would pick one by wall clock and silently lose the eggs or the bread. That is what Cassandra does, which is fine for "last seen" but not for a cart.', v({ 'replica A': 'b', 'replica B': 'b' }, ['milk, eggs', 'milk, bread']));
    const m = a.map((x, i) => Math.max(x, b[i])); m[0]++; a = b = m; f(0, 'With vector clocks the app sees both versions and <b>merges</b>: milk, eggs, bread. The new clock takes the larger number in each place, plus one for this write. (CRDTs do this merge automatically.)', v({ 'replica A': 'g', 'replica B': 'g' }, ['milk, eggs, bread', 'milk, eggs, bread']));
    return r + ' → ' + a.join(); } });

def('raft', { title: 'Raft: electing a leader and committing a write', key: { a: 'acting', g: 'agreed', b: 'down', s: 'leader' }, want: 'S2 term 2, committed x=1',
  run(f) {
    const pos = { S1: [250, 32], S2: [425, 120], S3: [355, 245], S4: [145, 245], S5: [75, 120] }, T = { S1: 1, S2: 1, S3: 1, S4: 1, S5: 1 }, log = {}; let down = [], lead = 'S1';
    const v = (c = {}, e = []) => N(Object.entries(pos).map(([k, p]) => [k, ...p, k, down.includes(k) ? 'b' : c[k] || (k === lead ? 's' : 0), `term ${T[k]}${log[k] ? ' ' + log[k] : ''}`]), e, { w: 500, h: 290 });
    const to = (a, col = 'a', back) => Object.keys(pos).filter(k => k !== a && !down.includes(k)).map(k => back ? [k, a, { dir: 1, c: col }] : [a, k, { dir: 1, c: col }]);
    f(0, 'Five servers keep the same log. One is <b>leader</b> (S1). Every decision needs a <b>majority</b>: 3 of 5.', v()); f(0, 'The leader sends heartbeats: "I am still here".', v({}, to('S1')));
    down = ['S1']; lead = null; f(0, 'S1 crashes. The heartbeats stop.', v()); T.S2 = 2; f(0, 'Every follower waits a <b>random</b> time (e.g. 150 to 300 ms) so they do not all stand up together. S2’s timer ends first: it starts <b>term 2</b> and asks for votes.', v({ S2: 'a' }, to('S2')));
    ['S3', 'S4', 'S5'].forEach(k => T[k] = 2); const votes = 1 + 3; f(0, `Each server votes <b>once per term</b>. S2 has its own vote plus 3: ${votes} of 5. A majority, so S2 leads.`, v({ S2: 'a', S3: 'g', S4: 'g', S5: 'g' }, to('S2', 'g', 1))); lead = 'S2';
    log.S2 = 'x=1?'; f(0, 'A client writes x=1. The leader appends it to its log. <b>Not committed yet.</b>', v({ S2: 'a' })); f(0, 'It sends the entry to all followers.', v({}, to('S2'))); log.S3 = log.S4 = 'x=1?'; const acks = 1 + 2;
    f(0, `S3 and S4 confirm. With the leader that is ${acks} of 5: <b>committed</b>. The client gets its OK without waiting for slow S5.`, v({ S3: 'g', S4: 'g' }, [['S3', 'S2', { dir: 1, c: 'g' }], ['S4', 'S2', { dir: 1, c: 'g' }]])); ['S2', 'S3', 'S4', 'S5'].forEach(k => log[k] = 'x=1');
    f(0, 'Any future leader needs votes from a majority, and every majority contains a server that has x=1. Servers refuse to vote for someone with an older log, so <b>committed data is never lost</b>.', v({ S3: 'g', S4: 'g', S5: 'g' }));
    f(0, 'If 3 of 5 are down there is no majority, and the group <b>stops accepting writes</b>. Better unavailable than wrong (CP). This is why clusters have 3 or 5 members: 4 tolerates no more failures than 3.', v());
    return `${lead} term ${T.S2}, ${acks > 2 ? 'committed ' + log.S2 : ''}`; } });

flow('cap', 'CAP: what to do when the network splits', `
  u1 0 0 client User/Singapore
  u2 0 2 client User/London
  a 1 0 db Replica/Singapore
  b 1 2 db Replica/London`,
  'u1>a u2>b a>b', 'Two copies of a bank balance in two regions. Normally they stay in sync.', [
  ['+a>b', 'No split: you can have both consistency and availability. CAP only forces a choice <b>during a partition</b>.', { a: '$100', b: '$100' }],
  ['!a>b', 'The cable between the regions is cut. Partitions happen, so "P" is not optional.', { a: '$100', b: '$100' }],
  ['u1>a !u2>b', '<b>Choose C (CP):</b> London cannot confirm that it is up to date, so it <b>refuses</b> to answer. Right for money, stock, locks.', { a: '$20', b: 'error 503' }],
  ['u1>a ?u2>b', '<b>Choose A (AP):</b> London answers with what it has, maybe old. Right for likes, feeds, profiles, carts.', { a: '$20', b: '$100 (stale)' }],
  ['?a>b', 'After the split heals, AP systems must <b>reconcile</b> the differences: last write wins, merge, or ask the user.'],
  ['a>b', '<b>PACELC</b> adds the everyday case: <b>e</b>lse (no split) you still choose between <b>l</b>atency and <b>c</b>onsistency. Waiting for London to confirm costs about 170 ms on every write.', { a: 'wait or not?' }]]);

def('kafka', { title: 'A log with partitions, offsets and a consumer group', key: { a: 'being written or read', g: 'processed and committed', b: 'read a second time' }, want: '2 per partition, 1 duplicate',
  run(f) {
    const P = [[], []], off = [0, 0]; const v = (hi, c) => P.map((p, i) => A([...p, ...Array(4 - p.length).fill(null)], { l: `partition ${i}  →  read by consumer ${i + 1}, committed offset ${off[i]}`, cw: 64, c: k => hi && hi[0] === i && hi[1] === k ? c || 'a' : k < off[i] ? 'g' : 0 }));
    f(0, 'A topic is split into <b>partitions</b>. Each one is an append-only list. Reading does not delete anything.', ...v());
    const ev = [['u1', 'A1'], ['u2', 'B1'], ['u1', 'A2'], ['u2', 'B2']]; ev.forEach(([u, m]) => { const i = u === 'u1' ? 0 : 1; P[i].push(m); f(0, `Event ${m} of user ${u}: partition = hash(user) → ${i}. ${m[1] === '2' ? '<b>Same user, same partition, so the order is kept.</b>' : ''}`, ...v([i, P[i].length - 1])); });
    f(0, 'In a <b>consumer group</b> each partition has exactly one reader. So 2 partitions = at most 2 busy consumers. A third would sit idle.', ...v());
    off[0] = 1; f(0, 'Consumer 1 processes A1, <b>then</b> commits offset 1 ("I am done up to here").', ...v()); f(0, 'It processes A2 (sends an email) and <b>crashes before the commit</b>.', ...v([0, 1]));
    let dup = 0; dup++; f(0, 'Another consumer takes over partition 0 and starts at the committed offset 1: A2 is processed <b>again</b>. This is <b>at-least-once</b> delivery. Nothing is lost, duplicates are possible.', ...v([0, 1], 'b'));
    off[0] = 2; off[1] = 2; f(0, 'Commit <i>before</i> processing and you get at-most-once: no duplicates, but losses. So: commit after, and make the consumer <b>idempotent</b> (remember processed event IDs).', ...v());
    return `${P[0].length} per partition, ${dup} duplicate`; } });

flow('dlq', 'Retries, poison messages and the dead-letter queue', `
  p 0 0 svc Producer
  q 1 0 queue Queue
  w 2 0 worker Worker
  x 3 0 ext Payment/provider
  r 1 1 queue Retry/(delayed)
  d 2 1 queue Dead-letter/queue
  h 3 1 client Engineer`,
  'p>q q>w w>x w>r r>q w>d d>h', 'What happens to a message that cannot be processed?', [
  ['p>q>w', 'The worker takes a message. It becomes <b>invisible</b> to others for a while (visibility timeout), not deleted.', { q: 'hidden 30 s' }],
  ['!w>x', 'The provider times out. Is it temporary?', { x: 'timeout' }],
  ['?w>r>q', '<b>Temporary error:</b> retry later with exponential backoff and jitter: 1 s, 2 s, 4 s… Do not block the messages behind it.', { r: 'try 2 in 2 s' }],
  ['!w', 'Another message is broken: it crashes the worker <b>every time</b>. A <b>poison message</b>. Retrying forever would block or burn the whole system.', { w: 'crash ×5' }],
  ['+w>d', 'After 5 tries, move it to the <b>dead-letter queue</b> and go on. The healthy messages keep flowing.', { d: '1 message' }],
  ['d>h', 'An alert fires, someone fixes the bug and replays the DLQ. A DLQ nobody watches is just a slower way to lose data.', { h: 'fix, replay' }]]);

flow('cqrs', 'CQRS: one model for writing, others for reading', `
  c 0 1 client Client
  w 1 0 svc Write/service
  r 1 2 svc Read/service
  d 2 0 db Orders DB/(normalised)
  k 3 0 queue Change/events
  s 3 2 db Search/index
  v 2 1 cache Order/summaries`,
  'c>w c>r w>d d>k k>s k>v r>v s>r', 'The tables that are good for safe writes are rarely good for fast screens. CQRS keeps separate copies.', [
  ['c>w>d', 'Writes go to a normalised relational database with transactions and constraints. The source of truth.'],
  ['d>k', 'Each change becomes an event (outbox / CDC).'],
  ['k>s k>v', 'Consumers build <b>read models</b>: a search index, and ready-made summaries. Both can be rebuilt from the events.'],
  ['+c>r>v', '"My orders" reads one prepared document. No joins.', { v: '1 lookup' }],
  ['?c>r s>r', 'Cost: read models are <b>a little behind</b>, and there is more to run. Use it when reads and writes differ a lot in shape or scale, not by default.', { s: '~1 s behind' }]]);

def('watermark', { title: 'Stream windows, late events and the watermark', key: { a: 'arriving', g: 'counted, window closed', b: 'too late' }, want: '3,2,1 late',
  run(f) {
    const ev = [[1, 1], [3, 2], [6, 3], [4, 4], [12, 5], [8, 6]], lag = 5, w = [0, 0]; let maxT = 0, closed = false, late = 0; const seen = [];
    const v = hi => [I(seen.map(([t, l]) => ({ s: Math.max(0, t - .45), e: t + .45, l: String(t), c: l === 'late' ? 'b' : t === hi ? 'a' : closed && t < 5 ? 'g' : 0 })), { max: 15, l: 'event time in minutes (dashed line = watermark)', mark: Math.max(0, maxT - lag) }), X({ 'window 0–5': w[0] + (closed ? ' (final)' : ''), 'window 5–10': w[1], watermark: Math.max(0, maxT - lag) })];
    f(0, 'Count clicks per 5-minute window by <b>event time</b> (when the click happened), not by arrival time. Phones go offline, so events arrive late and out of order.', I([], { max: 15, l: 'event time in minutes (dashed line = watermark)' }), X({ 'window 0–5': 0, 'window 5–10': 0, watermark: 0 }));
    for (const [t] of ev) { maxT = Math.max(maxT, t); const was = closed; seen.push([t]); if (t < 10) w[t < 5 ? 0 : 1]++; const wm = maxT - lag; if (wm >= 5) closed = true; f(0, `An event from minute ${t} arrives. ${t === 4 ? 'It is <b>out of order</b>, but its window is still open, so it counts.' : t >= 10 ? 'It belongs to a later window.' : t === 8 ? 'Also out of order, and its window is still open.' : ''} Watermark = newest time − 5 = ${Math.max(0, wm)}.${closed && !was ? ' It passed 5, so window 0–5 is <b>closed and published</b>.' : ''}`, ...v(t)); }
    late++; seen.push([2, 'late']); f(0, 'An event from minute 2 arrives now. Its window is closed: <b>too late</b>. Drop it, send a correction, or store it for a nightly batch job that recomputes exact numbers.', ...v());
    f(0, 'The trade-off: a longer wait gives more complete results that arrive later. Billing waits (or corrects), a live dashboard does not.', ...v());
    return `${w[0]},${w[1]},${late} late`; } });

flow('secondary-index', 'Search by colour when data is sharded by car ID', `
  c 0 1 client Client
  a 2 0 db Shard A/ID 1–99
  b 2 1 db Shard B/ID 100–199
  d 2 2 db Shard C/ID 200–299
  g 1 3 db Global index/by colour`,
  'c>a c>b c>d c>g g>d', 'Cars are sharded by ID. Now someone searches for <b>red</b> cars, and the shard key does not help.', [
  ['c>a c>b c>d', '<b>Local index:</b> every shard has an index of its own cars only. So the search must ask <b>all</b> shards.', { a: 'none', b: 'none', d: '207, 251' }],
  ['?a c>d', 'The slowest shard decides how long it takes. With 100 shards, one of them is nearly always slow.', { a: 'slow today' }],
  ['+b', 'Its strength is writing: a car and its index entry are on the <b>same shard</b>, so one local transaction is enough.', { b: '1 transaction' }],
  ['c>g', '<b>Global index:</b> a second table, sharded by <b>colour</b>. One request finds all red IDs.', { g: 'red → 207, 251' }],
  ['+g>d', 'Then fetch only those cars, from the only shard that has them.', { d: '207, 251' }],
  ['?d>g', 'The price: car 240 is painted red. Now <b>two shards</b> change. Usually the index is updated a moment later, so a search may miss the car briefly.', { d: '240 → red', g: 'updated later' }],
  ['!g', '<b>Edge case:</b> half of all cars are white. That index entry is a hot spot. Split it (white#1, white#2, …), or keep a local index for such values.', { g: 'white: hot' }]]);

def('join-strategies', { title: 'Joining two big tables on many machines', key: { a: 'must travel', g: 'already in place', s: 'copy of the small table' }, want: 'broadcast 3 moved, shuffle 5 moved, 5 rows each',
  run(f) {
    const users = [[[2, 'Bo']], [[1, 'Ana'], [3, 'Cy']]], orders = [[[1, '$5'], [2, '$9'], [1, '$3']], [[3, '$7'], [2, '$4']]], home = id => id % 2 ? 0 : 1;
    const s = r => r.map(([k, x]) => `${k} ${x}`), P = [0, 1];
    const v = (o, u, oc = () => 0, uc = () => 0) => P.flatMap(m => [L(`machine ${m + 1}: orders`, s(o[m]), { c: i => oc(m, i) }), L(`machine ${m + 1}: users`, s(u[m]), { c: i => uc(m, i) })]);
    const join = (o, u) => P.map(m => o[m].flatMap(([k, x]) => u[m].filter(q => q[0] === k).map(q => `${q[1]} ${x}`)));
    f(0, 'Orders and users are spread over two machines. We want the <b>name</b> for each order. But the matching user is often on the other machine.', ...v(orders, users));
    const all = users.flat().sort((a, b) => a[0] - b[0]), b = P.map(() => all), mb = P.reduce((n, m) => n + all.length - users[m].length, 0);
    f(0, `<b>Broadcast join:</b> the users table is small, so copy <b>all of it to every machine</b>. ${mb} rows travel, and the big orders table stays where it is.`, ...v(orders, b, () => 'g', (m, i) => users[m].some(q => q[0] === b[m][i][0]) ? 'g' : 's'));
    const j1 = join(orders, b); f(0, 'Each machine now joins on its own, using a hash map in memory. <b>Best whenever one table fits into memory.</b>', ...P.map(m => L(`machine ${m + 1}: result`, j1[m], { c: () => 'g' })));
    const mv = (t, m, i) => home(t[m][i][0]) === m ? 'g' : 'a'; let ms = 0; [orders, users].forEach(t => P.forEach(m => t[m].forEach((_, i) => { if (mv(t, m, i) === 'a') ms++; })));
    f(0, `<b>Shuffle join:</b> if both tables are huge, no copy fits. Send every row to the machine that owns its user ID: odd → 1, even → 2. ${ms} rows travel, from <b>both</b> tables.`, ...v(orders, users, (m, i) => mv(orders, m, i), (m, i) => mv(users, m, i)));
    const sh = t => P.map(p => t.flat().filter(r => home(r[0]) === p)), so = sh(orders), su = sh(users); f(0, 'Now everything about one user is on one machine.', ...v(so, su, () => 'g', () => 'g'));
    const j2 = join(so, su); f(0, 'Same result. The network was the expensive part, so filter and drop columns <b>before</b> the join.', ...P.map(m => L(`machine ${m + 1}: result`, j2[m], { c: () => 'g' })));
    f(0, '<b>Edge case: skew.</b> If one customer has half of all orders, one machine gets half of the work. Broadcast that user, or split the key into 1#a, 1#b, …', ...v(so, su, (m, i) => so[m][i][0] === 1 ? 'a' : 0));
    if (j1.flat().sort().join() !== j2.flat().sort().join()) throw Error('joins differ');
    return `broadcast ${mb} moved, shuffle ${ms} moved, ${j2.flat().length} rows each`; } });

seq('timeout-unknown', 'No answer: four different truths', ['You', 'Network', 'Server'], 'You send "charge $10" and wait. In a distributed system, a part can fail while the rest keeps running.', [
  ['0>1', '1: lost', 'Case 1: the request never arrives. <b>Not charged.</b>', 'b'],
  ['0>2', '2: arrives', 'Case 2: it arrives, but the server is dead. <b>Not charged.</b>'],
  ['2', 'crashed', 'Nobody tells you. A dead server cannot send an error.', 'b'],
  ['0>2', '3: arrives', 'Case 3: the server is only <b>slow</b>: overloaded, or in a long pause.'],
  ['2', 'charges later', 'It will charge the card after you have given up. <b>Charged, later.</b>', 'w'],
  ['0>2', '4: arrives', 'Case 4: everything works. <b>Charged.</b>', 'g'],
  ['2>1', 'reply lost', 'But the reply is lost on the way back.', 'b'],
  ['0', 'timeout', 'All four look <b>exactly the same</b> to you: a timeout. So never conclude "it failed". Retry with an idempotency key, or ask for the status.', 'w']]);
})();
