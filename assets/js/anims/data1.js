/* Databases, transactions, caching */
(function () {
const { def, flow, seq, V: { A, B, L, M, X, G, N } } = NCA;

def('btree-lookup', { title: 'B-tree index: find id 37 in 3 page reads', key: { a: 'page being read', g: 'found', d: 'never read' }, want: 3,
  run(f) {
    const t = { r: [[30, 60], ['a', 'b', 'c']], a: [[10, 20], ['a1', 'a2', 'a3']], b: [[40, 50], ['b1', 'b2', 'b3']], c: [[70, 80], ['c1', 'c2', 'c3']], b1: [[30, 34, 37]], b2: [[40, 45]], b3: [[50, 55]], a1: [[1, 5]], a2: [[10, 15]], a3: [[20, 25]], c1: [[60, 65]], c2: [[70, 75]], c3: [[80, 90]] };
    const pos = { r: [360, 24], a: [120, 100], b: [360, 100], c: [600, 100] }; ['a', 'b', 'c'].forEach((p, i) => [1, 2, 3].forEach(j => pos[p + j] = [120 + 240 * i + (j - 2) * 80, 180]));
    const ed = []; for (const k in t) (t[k][1] || []).forEach(x => ed.push([k, x])); const c = {};
    const v = () => N(Object.keys(pos).map(k => [k, ...pos[k], t[k][0].join(' '), c[k]]), ed.map(([a, b]) => [a, b, { c: c[a] && c[b] && c[b] !== 'd' ? 'a' : 0 }]), { w: 720, h: 205 });
    f(0, 'A B-tree is a wide, shallow, sorted tree. Each box is one <b>page</b> (real ones hold hundreds of keys). Leaves point to the rows.', v());
    let k = 'r', reads = 0; const x = 37;
    while (true) { reads++; const [keys, kids] = t[k]; if (!kids) { c[k] = 'g'; f(0, `Page ${reads}: a leaf. 37 is here, with a pointer to the row. <b>${reads} page reads</b>.`, v()); break; }
      c[k] = 'a'; const i = keys.filter(q => q <= x).length; f(0, `Page ${reads}: keys ${keys.join(', ')}. 37 is ${i === 0 ? 'below ' + keys[0] : i === keys.length ? 'at least ' + keys[i - 1] : `between ${keys[i - 1]} and ${keys[i]}`}, so take child ${i + 1}.`, v()); k = kids[i]; }
    Object.keys(t).forEach(q => c[q] || (c[q] = 'd')); f(0, 'With about 300 keys per page, 3 levels cover 27 million rows. Without the index the database reads <b>every</b> page (full scan). Leaves are sorted and linked, so ranges like <code>BETWEEN 37 AND 50</code> are cheap as well.', v());
    return reads; } });

def('lsm', { title: 'LSM tree: how Cassandra and RocksDB make writes fast', key: { a: 'this step', g: 'newest value', d: 'old value', b: 'delete marker' }, want: 'x=3|a=1,x=3',
  run(f) {
    let mem = {}, wal = [], ss = []; const v = (hi, tone) => [L('commit log on disk (append only)', wal), M('memtable (in memory, sorted)', Object.entries(mem).sort(), { c: hi === 'mem' ? () => 'a' : {} }), ...[0, 1].map(i => M(`SSTable ${i + 1} on disk (never modified)`, ss[i] || [], { c: hi === i ? () => tone || 'a' : {} }))];
    const put = (k, x, msg, hi = 'mem') => { wal.push(k + '=' + x); mem[k] = x; f(0, msg, ...v(hi)); };
    f(0, 'Writing to a B-tree means finding and rewriting a page (random disk access). An <b>LSM tree</b> only ever appends.', ...v());
    put('x', 1, 'Write x=1: append to the <b>commit log</b> (survives a crash) and put it in the <b>memtable</b>. Done: no disk seek.'); put('b', 5, 'Write b=5 the same way.');
    ss[0] = Object.entries(mem).sort(); mem = {}; wal = []; f(0, 'The memtable is full. Write it out as one sorted, <b>immutable</b> file (SSTable) and clear the log.', ...v(0));
    put('x', 3, 'Write x=3. The old x=1 on disk is <b>not</b> touched.'); put('a', 1, 'Write a=1.'); put('b', '✝', 'Delete b: you cannot erase from an immutable file, so write a <b>tombstone</b> ✝.');
    ss[1] = Object.entries(mem).sort(); mem = {}; wal = []; f(0, 'Flush again. x now exists in two files.', ...v(1));
    const read = k => { if (k in mem) return mem[k]; for (let i = ss.length - 1; i >= 0; i--) { const h = ss[i].find(e => e[0] === k); if (h) return h[1]; } }; const rx = read('x');
    f(0, `Read x: check the memtable, then files from <b>newest to oldest</b>. SSTable 2 says x=${rx}, stop. A <b>Bloom filter</b> per file skips files that cannot contain the key.`, ...v(1, 'g'));
    const m = new Map(); ss.forEach(t => t.forEach(([k, x]) => m.set(k, x))); const merged = [...m].filter(e => e[1] !== '✝').sort(); ss = [merged];
    f(0, '<b>Compaction</b> merges files in the background, keeps the newest value and drops deleted keys. It costs disk and CPU: the price of fast writes.', L('commit log on disk (append only)', []), M('memtable (in memory, sorted)', []), M('SSTable 1 on disk (never modified)', merged, { c: () => 'g' }), M('SSTable 2 on disk (never modified)', []));
    return 'x=' + rx + '|' + merged.map(e => e.join('=')).join(); } });

def('composite-index', { title: 'Composite index (city, age): which queries can use it?', key: { g: 'read', b: 'read but useless', d: 'skipped' }, want: '2,3,8',
  run(f) {
    const rows = [['KL', 20], ['KL', 31], ['KL', 45], ['SG', 19], ['SG', 25], ['SG', 38], ['TYO', 25], ['TYO', 52]]; const g = c => G([rows.map(r => r[0]), rows.map(r => r[1])], { rl: ['city', 'age'], cw: 56, c, l: 'index entries, in stored order' });
    f(0, 'An index on <code>(city, age)</code> is like a phone book: sorted by city first, and by age <b>inside</b> each city.', g());
    const q = (test, stop) => { const hit = rows.map((r, i) => test(r) ? i : -1).filter(i => i >= 0); return hit; };
    const a = q(r => r[0] === 'SG' && r[1] >= 25); f(0, `<code>city='SG' AND age &gt;= 25</code>: jump to SG 25 and read on. <b>${a.length} entries</b>, all useful.`, g((r, c) => a.includes(c) ? 'g' : 'd'));
    const b = q(r => r[0] === 'SG'); f(0, `<code>city='SG'</code>: works too. A <b>left prefix</b> of the index is enough.`, g((r, c) => b.includes(c) ? 'g' : 'd'));
    f(0, `<code>age = 25</code>: the 25s are scattered, so all ${rows.length} entries must be checked. <b>The index does not help.</b>`, g((r, c) => rows[c][1] === 25 ? 'g' : 'b'));
    f(0, 'Rule: <b>equality columns first, then the one range or sort column</b>. For "a user’s latest orders" use <code>(user_id, created_at DESC)</code>.', g());
    return [a.length, b.length, rows.length].join(); } });

def('lost-update', { title: 'Lost update: two people withdraw at the same time', key: { a: 'acting now', b: 'wrong', g: 'correct' }, want: '50 then 20',
  run(f) {
    let db = 100, A1, B1; const v = (hi, c) => [M('', { 'Alice’s view': A1 ?? '–', 'Bob’s view': B1 ?? '–', 'database balance': db }, { c: hi ? { [hi]: c || 'a' } : {} })];
    f(0, 'A shared account holds $100. Alice withdraws $30 and Bob withdraws $50 at the same moment. The correct result is $20.', ...v());
    A1 = db; f(0, 'Alice’s request <b>reads</b> 100.', ...v('Alice’s view')); B1 = db; f(0, 'Bob’s request reads 100 as well. Neither knows about the other.', ...v('Bob’s view'));
    A1 -= 30; db = A1; f(0, 'Alice computes 100 − 30 and <b>writes 70</b>.', ...v('database balance')); B1 -= 50; db = B1; const bad = db; f(0, 'Bob computes 100 − 50 from his <b>old</b> value and writes 50. Alice’s withdrawal has vanished. The bank lost $30.', ...v('database balance', 'b'));
    db = 100; A1 = B1 = undefined; f(0, '<b>Fix 1: let the database do the maths.</b> <code>UPDATE acc SET bal = bal − 30 WHERE id=1 AND bal &gt;= 30</code>. One atomic statement, no read first.', ...v());
    db -= 30; f(0, 'Alice’s update runs: 70. Bob’s has to wait for the row lock.', ...v('database balance')); db -= 50; f(0, `Bob’s update sees 70, checks 70 ≥ 50, and writes <b>20</b>. Correct.`, ...v('database balance', 'g'));
    f(0, 'If the logic is too complex for one statement: <b>Fix 2</b> lock the row first (<code>SELECT … FOR UPDATE</code>), or <b>Fix 3</b> write only if the version is unchanged (optimistic locking).', ...v('database balance', 'g'));
    return `${bad} then ${db}`; } });

seq('optimistic', 'Optimistic locking: check the version when you write', ['Alice', 'Bob', 'Database'], 'No locks. Each row carries a version number, and a write says which version it was based on.', [
  ['0>2', 'read doc', 'Alice reads the row: title "A", <b>version 7</b>.'],
  ['1>2', 'read doc', 'Bob reads the same row, also version 7.'],
  ['1>2', 'SET title=B, v=8 WHERE v=7', 'Bob saves first. The version is still 7, so it works.'],
  ['2>1', '1 row updated', 'The row is now version 8.', 'g'],
  ['0>2', 'SET title=C, v=8 WHERE v=7', 'Alice saves. The condition <b>no longer matches</b>.'],
  ['2>0', '0 rows updated', 'Zero rows changed means someone was faster. Nothing was overwritten.', 'b'],
  ['0>2', 'read again, retry', 'Alice’s app reloads version 8 and retries or shows the conflict. Great when conflicts are <b>rare</b>. When they are common (ticket sales), everyone keeps retrying, so use a lock or a queue.', 'g']]);

seq('two-phase-commit', 'Two-phase commit, and how it gets stuck', ['Coordinator', 'Orders DB', 'Stock DB'], 'One change must happen in two databases: both or neither.', [
  ['0>1', 'prepare?', '<b>Phase 1.</b> The coordinator asks everyone: can you commit?'],
  ['0>2', 'prepare?', 'Each database does the work, writes it to its log and <b>holds its locks</b>, but does not commit.'],
  ['1>0', 'yes', 'A "yes" is a promise: it can no longer back out on its own.'],
  ['2>0', 'yes', 'Everyone said yes. One "no" would mean abort for all.'],
  ['0>1', 'commit', '<b>Phase 2.</b> The coordinator records its decision and tells everyone.', 'g'],
  ['0', 'crashes here', 'The coordinator dies before telling the Stock DB.', 'b'],
  ['2', 'still holding locks', 'The Stock DB promised yes, so it may neither commit nor abort. It <b>blocks</b>, rows locked, until the coordinator is back.', 'b'],
  ['0>2', 'commit (after restart)', 'It reads its log and finishes. Correct, but slow and fragile, so across microservices people prefer <b>sagas</b>.', 'g']]);

flow('saga', 'Saga: undo with compensations instead of one big transaction', `
  c 0 1 client Client
  o 1 1 svc Saga/orchestrator
  a 2 0 svc 1 Order/service
  b 2 1 svc 2 Payment/service
  s 2 2 svc 3 Stock/service`,
  'c>o o>a o>b o>s', 'Booking an order touches three services, each with its own database. A saga runs local transactions one by one, and each step has an <b>undo</b>.', [
  ['c>o', 'The orchestrator saves the saga’s state after every step, so it can continue after a crash.'],
  ['+o>a', 'Step 1: create the order as <b>PENDING</b>. Committed at once.', { a: 'PENDING' }],
  ['+o>b', 'Step 2: charge the card. Committed.', { b: 'charged $50' }],
  ['!o>s', 'Step 3: reserve stock. <b>Sold out!</b> Steps 1 and 2 are already committed, so there is no rollback.', { s: 'sold out' }],
  ['?o>b', 'Compensate in <b>reverse order</b>: refund the payment.', { b: 'refunded' }],
  ['?o>a', 'Then cancel the order.', { a: 'CANCELLED' }],
  ['+o>c', 'The end state is consistent. But in between, others could see a charged, pending order: sagas give up <b>isolation</b>. Undo steps must be retried until they work, so they must be idempotent.', { c: 'order failed' }]]);

flow('outbox', 'The dual-write problem and the outbox pattern', `
  s 0 1 svc Order/service
  d 1 1 db Orders +/outbox table
  r 2 1 worker Relay/(CDC)
  k 3 1 queue Kafka
  m 4 1 svc Email/service
  x 1 0 queue Kafka/direct`,
  's>d d>r r>k k>m s>x', 'The service must save an order <b>and</b> publish an event. Two systems, no shared transaction.', [
  ['+s>d !s>x', 'Naive: save to the database, then publish. The process <b>crashes in between</b>: the order exists, but no event is ever sent. No email, no shipping.', { d: 'saved', x: 'never sent' }],
  ['!s>d +s>x', 'Other way round: publish first, then the save fails. Now there is an event for an order that does <b>not exist</b>.', { d: 'rolled back', x: 'sent' }],
  ['s>d', '<b>Outbox:</b> write the order row and an event row in <b>one local transaction</b>. Both or neither.', { d: 'order + event' }],
  ['d>r', 'A relay reads new outbox rows, by polling or by following the database log (<b>change data capture</b>, e.g. Debezium).'],
  ['r>k', 'It publishes them, then marks them sent. If it crashes between the two, it publishes <b>again</b>: at-least-once.', { k: 'maybe twice' }],
  ['+k>m', 'So the consumer removes duplicates by event ID. Result: nothing lost, and the effect happens once.', { m: 'dedupes by ID' }]]);

flow('cache-aside', 'Cache-aside: the pattern to use by default', `
  a 0 1 svc App
  c 1 0 cache Redis
  d 1 2 db Database`,
  'a>c a>d', 'The app talks to both. The cache only knows what the app puts in it.', [
  ['!a>c', '<b>Read:</b> look in the cache first. Miss.', { c: 'miss' }],
  ['a>d', 'Read from the database.', { d: '~5 ms' }],
  ['+a>c', 'Store it with a TTL, for example 10 minutes. The next read is a hit in under 1 ms.', { c: 'SET ttl=600' }],
  ['a>d', '<b>Write:</b> update the database first. It is the source of truth.', { d: 'updated' }],
  ['?a>c', 'Then <b>delete</b> the cached key. Do not update it: two writers finishing in a different order would leave the older value in the cache.', { c: 'DEL key' }],
  ['+a>c', 'The next read misses and loads the fresh value. A small race remains, and the <b>TTL</b> is the safety net that limits how long a mistake can live.', { c: 'fresh again' }]]);

def('cache-race', { title: 'The race that leaves stale data in cache-aside', key: { a: 'acting now', b: 'stale', g: 'correct' }, want: 'cache 1, db 2',
  run(f) {
    let db = 1, cache = '–', r = '–'; const v = (hi, c = 'a') => M('', { 'reader holds': r, 'cache': cache, 'database': db }, { c: hi ? { [hi]: c } : {} });
    f(0, 'The price is 1. The cache entry has just expired. A reader and a writer arrive together.', v());
    f(0, 'Reader: cache miss.', v('cache')); r = db; f(0, 'Reader: reads price <b>1</b> from the database, then pauses (garbage collection, slow network).', v('reader holds'));
    db = 2; f(0, 'Writer: updates the database to <b>2</b>.', v('database')); cache = '–'; f(0, 'Writer: deletes the cache key. It is already empty, so nothing happens.', v('cache'));
    cache = r; const out = `cache ${cache}, db ${db}`; f(0, 'Reader wakes up and stores its <b>old 1</b> in the cache. Everyone now sees the wrong price.', v('cache', 'b'));
    f(0, 'It is rare: the read must take longer than a whole write. Defences: a <b>TTL</b> (always), a <b>lease or version check</b> on cache writes, or deleting again a second later.', v('cache', 'b')); return out; } });

def('lru', { title: 'LRU eviction with room for 3 keys', key: { a: 'just used', g: 'hit', b: 'evicted' }, want: 'D,C,A|2',
  run(f) {
    let c = [], hits = 0; const v = (k, t, out) => [L('cache: most recent → least recent', c, { c: k ? { [c.indexOf(k)]: t } : {} }), L('evicted', out ? [out] : [], { c: out ? { 0: 'b' } : {} })];
    f(0, 'The cache is full of old things sooner or later. <b>LRU</b> throws out whatever was used longest ago.', ...v());
    for (const k of 'ABCACD') { const i = c.indexOf(k); let out; if (i >= 0) { hits++; c.splice(i, 1); c.unshift(k); f(0, `Get ${k}: <b>hit</b>. Move it to the front.`, ...v(k, 'g')); } else { if (c.length === 3) out = c.pop(); c.unshift(k); f(0, `Get ${k}: miss, load it${out ? `. Full, so evict <b>${out}</b>, the one at the back` : ''}.`, ...v(k, 'a', out)); } }
    f(0, 'Built with a <b>hash map + doubly linked list</b>, both operations are O(1). Weakness: one big scan of cold keys flushes everything useful. <b>LFU</b> (counts uses) resists that.', ...v());
    return c.join() + '|' + hits; } });

flow('stampede', 'Cache stampede: one key expires, the database dies', `
  u 0 1 client 10,000/requests
  a 1 1 svc App servers
  c 2 0 cache Cache
  d 2 2 db Database`,
  'u>a a>c a>d', 'A popular key (the home page) is read 10,000 times a second. Its TTL is about to run out.', [
  ['+u>a>c', 'Normal: every request is a hit. The database is idle.', { c: '10k hits/s', d: 'idle' }],
  ['!a>c', 'The key <b>expires</b>. All 10,000 requests miss in the same instant.', { c: 'expired' }],
  ['!a>d', 'All of them run the same slow query. The database falls over, queries take longer, so even more requests pile up.', { d: '10k queries' }],
  ['a>c', '<b>Fix 1: lock (single-flight).</b> The first request takes a short lock with <code>SET key NX EX 5</code>.', { c: '1 lock holder' }],
  ['+a>d', 'Only the lock holder queries the database. The others wait briefly or get the <b>old value</b>.', { d: '1 query' }],
  ['+a>c', '<b>Fix 2: refresh early.</b> Renew hot keys in the background before they expire. <b>Fix 3: add random jitter</b> to TTLs so many keys do not expire together.', { c: 'ttl ± 10%' }]]);

def('write-skew', { title: 'Write skew: a snapshot is not enough', key: { a: 'acting now', b: 'rule broken', g: 'correct', w: 'conflict found' }, want: '0 on call, then 1',
  run(f) {
    let db, T; const reset = () => { db = { Ana: 'on call', Ben: 'on call' }; T = {}; }; reset();
    const on = d => Object.values(d).filter(x => x === 'on call').length;
    const v = (c = {}, t = {}) => [M('database', db, { c }), M('what each transaction does', [['Ana’s', T.Ana ? T.Ana.s : '–'], ['Ben’s', T.Ben ? T.Ben.s : '–']], { c: t })];
    const begin = k => { T[k] = { snap: { ...db }, s: `sees ${on(db)} on call` }; }, leave = k => { if (on(T[k].snap) >= 2) { db[k] = 'off'; T[k].wrote = k; T[k].s = 'signed off'; } };
    f(0, 'Hospital rule: <b>at least one</b> doctor must be on call. Ana and Ben both feel ill and click "sign off" at the same moment.', ...v());
    begin('Ana'); begin('Ben'); f(0, 'With <b>snapshot isolation</b>, each transaction sees the database frozen at its start. Both count 2 doctors, so both may leave.', ...v({}, { 'Ana’s': 'a', 'Ben’s': 'a' }));
    leave('Ana'); f(0, 'Ana’s transaction changes <b>her own row</b> and commits.', ...v({ Ana: 'a' }, { 'Ana’s': 'a' }));
    leave('Ben'); const bad = on(db); f(0, `Ben’s changes <b>his own row</b>. Different rows, so the database sees no conflict. Result: ${bad} doctors on call.`, ...v({ Ana: 'b', Ben: 'b' }, { 'Ben’s': 'a' }));
    reset(); begin('Ana'); begin('Ben'); f(0, 'Again, now with <b>serializable</b>. The database also remembers <b>what each transaction has read</b>: both read both rows.', ...v({}, { 'Ana’s': 'a', 'Ben’s': 'a' }));
    leave('Ana'); f(0, 'Ana commits first. That is fine.', ...v({ Ana: 'a' }, { 'Ana’s': 'g' }));
    const stale = Object.keys(T.Ben.snap).filter(k => T.Ben.snap[k] !== db[k]); T.Ben.s = 'aborted'; f(0, `Ben wants to commit, but the row of <b>${stale}</b>, which he read, has changed since. His decision was based on old facts: <b>abort</b>.`, ...v({ Ana: 'w' }, { 'Ben’s': 'w' }));
    begin('Ben'); leave('Ben'); f(0, `The app retries. Now Ben sees ${on(T.Ben.snap)} on call, and the rule stops him. <b>Your code must retry</b> aborted transactions; the database does not do it for you.`, ...v({ Ben: 'g' }, { 'Ben’s': 'g' }));
    return `${bad} on call, then ${on(db)}`; } });
})();
