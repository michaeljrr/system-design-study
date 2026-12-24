/* Flashcards: one line each, "deck|front|back" (deck = page id) */
window.SD_CARDS = `framework|The six phases of a 45-minute interview|Requirements 5, numbers 3, API + data 5, high-level design 12, deep dives 15, wrap-up 5.
framework|The sentence for every design choice|"I use X because of requirement Y. The cost is Z, acceptable because W."
framework|How do you find the deep dives yourself?|Take each quality requirement and ask where the design breaks it: 10× traffic, hot key, a dead box, the same request twice, a slow dependency.
framework|The interviewer pushes back on your choice|Check whether you missed a requirement. If so, change and say why. If not, calmly defend it with the trade-off.
estimation|1 million events a day = ? per second|About 12.
estimation|Latency: RAM, SSD, same datacentre, across an ocean|100 ns, 100 µs, 0.5 ms, 150 ms or more.
estimation|Rough capacity: app server, SQL writes, Redis|1k–10k req/s, 1k–10k writes/s, ~100k ops/s.
estimation|Little’s law|Requests in progress = arrival rate × duration. 1,000/s × 0.2 s = 200.
decide|Default database, and when to leave it|Relational. Leave it for a reason: write volume, simple key access at huge scale, text search, analytics, files.
decide|Test for strong or eventual consistency|Would a 5-second-old value cost anyone money, a seat, or give access they should not have?
decide|Queue or log?|Queue: jobs, deleted after reading. Log: events, many readers, replay, order per partition.
networking|L4 or L7 load balancer|L4 sees IP and port: fast, any protocol. L7 sees URL and headers: routing, TLS, retries.
networking|When least connections instead of round robin?|When request times vary or connections live long (WebSockets).
networking|Why should /health not test the database?|A short DB problem would make all servers "unhealthy", and the balancer would remove every one.
networking|How do you update a file on a CDN safely?|New name with a content hash (app.9f3c.js). Do not rely on purging.
networking|What does HTTP/3 improve?|QUIC over UDP: no head-of-line blocking between streams, faster handshake, survives network changes.
apis|Why cursor instead of offset pagination?|No repeats or gaps when data changes, and equally fast on every page.
apis|What does an idempotency key do?|Marks one intent. The server stores the result under it and returns the same result on a retry.
apis|Same idempotency key, different body?|Client bug: answer 409 or 422.
apis|SSE or WebSocket?|SSE: server to client only, simple, reconnects by itself. WebSocket: both directions, stateful.
apis|Slow request (minutes): API design?|202 Accepted with job ID, worker, then poll or push the status.
databases|B-tree or LSM tree|B-tree: predictable reads, changes in place. LSM: append-only, fast writes, compaction in the background.
databases|Index on (city, age): does it help WHERE age = 25?|No. Only left prefixes work: city, or city + age.
databases|Order of columns in a composite index|Equality first, then the one range or sort column.
databases|Why is a queue on Cassandra a bad idea?|Deletes create tombstones, and each read must walk over them.
databases|Order of scaling a database|Queries and indexes, pooling, bigger machine, cache, replicas, split by function, archive, shard.
databases|Row store or column store|Row: whole records (app). Column: sums over few columns of many rows (analytics).
transactions|What is a lost update?|Two read-change-write cycles overlap, and the second overwrites the first.
transactions|Safest way to sell the last item|UPDATE … SET qty = qty − 1 WHERE id = 7 AND qty >= 1, then check whether one row changed.
transactions|Optimistic or pessimistic locking?|Optimistic when conflicts are rare. Pessimistic when they are common and the work is short.
transactions|What is write skew?|Two transactions read the same, write different rows, and break a rule together. Needs serializable or a lock on a common row.
transactions|Weakness of two-phase commit|If the coordinator dies after "prepare", participants block with their locks held.
transactions|What does a saga give up?|Isolation: others see intermediate states. It is undone by compensation, not rollback.
transactions|What does the outbox solve?|Saving to the DB and publishing an event atomically: both go into one local transaction, a relay publishes.
transactions|Default isolation: PostgreSQL and MySQL InnoDB|Read committed, and repeatable read.
caching|Cache-aside on a write|Update the DB, then delete the key (not update it). TTL as a safety net.
caching|Three remedies for a stampede|Single-flight lock, refresh early in the background, serve the stale value.
caching|Cache penetration|Requests for things that do not exist. Cache "not found" briefly, or use a Bloom filter.
caching|Hit rate falls from 95% to 90%. Effect?|Misses double, so the database gets twice the load.
caching|Danger of write-back|Data that is only in the cache is lost if it dies.
caching|A hot key overloads one Redis node|Small local cache in the app servers, or several copies of the key.
replication|Async replication: what can be lost on failover?|The last confirmed writes that had not reached the follower.
replication|Read your own writes: how?|Read from the leader for a few seconds after writing, or wait for the replica to reach the write’s position.
replication|What stops an old leader that wakes up?|Fencing: each write carries the term, and the storage rejects lower ones.
replication|When does a read see the newest write (quorum)?|When W + R > N.
replication|Is a replica a backup?|No. A mistaken DELETE is replicated at once.
sharding|Four properties of a good shard key|Many values, even traffic, part of the most frequent query, never changes.
sharding|What does consistent hashing achieve?|When a server is added, only about 1/N of the keys move instead of nearly all.
sharding|Why virtual nodes?|Even spread, and the load of a dead server goes to many others.
sharding|Structure of a Snowflake ID|41 bits time, 10 bits machine, 12 bits counter: 4,096 per ms and machine.
sharding|Edge case of Snowflake IDs|Clock goes back: refuse or wait.
sharding|Sharded by user ID, login by email|Second table email → user ID, sharded by email.
consistency|CAP in one sentence|While the network is split, choose correct answers (C) or always an answer (A).
consistency|What does PACELC add?|Even without a split you choose between latency and consistency.
consistency|Serializable or linearizable?|Serializable: transactions as if one after another. Linearizable: each read sees the latest write in real time.
consistency|How many failures do 5 Raft nodes survive?|2. A majority of 3 must remain.
consistency|Why is a Redis lock not enough for correctness?|The holder can pause beyond the TTL, and failover can lose the lock. Needs a fencing token.
consistency|Lamport or vector clock?|Lamport gives an order but does not detect concurrency. Vector clocks do.
messaging|How do you get "exactly once"?|At-least-once delivery plus idempotent consumers.
messaging|How does Kafka keep order?|Only within a partition. Same key → same partition.
messaging|More consumers than partitions?|The extra ones are idle.
messaging|What is a poison message?|One that always fails. After N tries: dead-letter queue and alert.
messaging|2 h backlog, 10% spare capacity: how long to catch up?|20 hours.
messaging|Most important queue alarm|Age of the oldest message, or consumer lag.
data-pipelines|Event time or processing time?|Event time: when it happened. Correct even if events arrive late.
data-pipelines|What does a watermark say?|Probably all events up to this time have arrived, so the window can close.
data-pipelines|How do you repair a week of wrong numbers?|Keep raw data, fix the code, replay into a new table, switch.
data-pipelines|Idempotent output of a stream job|"Set count to 412" (upsert), not "+1".
reliability|99.9% and 99.99% per year|8.8 hours and 53 minutes.
reliability|Why jitter?|Without it all clients retry at the same moment, and the peak stays.
reliability|States of a circuit breaker|Closed (flows), open (blocked), half-open (one test call).
reliability|RPO or RTO?|RPO: how much data may be lost. RTO: how long recovery may take.
reliability|What is a metastable failure?|The trigger is gone, but retries keep the system down. Cut load and return slowly.
reliability|A page makes 100 calls, each with p99 = 1 s. Share of slow pages?|1 − 0.99¹⁰⁰ ≈ 63%.
reliability|Why is slow worse than down?|Threads wait and pile up, and the problem spreads to healthy parts.
structures|What can a Bloom filter get wrong?|False positives only. "No" is always right.
structures|Count-Min Sketch: which direction is the error?|Only too high. Take the smallest cell.
structures|HyperLogLog: use, size, superpower|Number of different items, 12 KB, ~0.8% error; sketches can be merged.
structures|Geohash: the forgotten edge case|Neighbours across a cell border have another prefix. Search 8 neighbouring cells as well.
structures|How does full-text search work?|Inverted index: word → sorted list of documents; intersect lists, then rank.
structures|What is a Merkle tree for?|Finding differences between copies with few comparisons.
architecture|When microservices?|When several teams block each other or parts scale very differently. Not at the start.
architecture|Why presigned URLs?|Large files bypass the app servers: direct to the object store, temporary, for one object.
architecture|Changing a schema without downtime|Expand and contract: add, write both, backfill, read new, drop old.
architecture|Four golden signals|Latency, traffic, errors, saturation.
security|Weakness of JWT|Hard to revoke before expiry. So: short lifetime + refresh token on the server.
security|What is IDOR?|Object of another user reachable by ID, since only login and not ownership is checked.
security|How do you store passwords?|Argon2id or bcrypt with salt. No fast hashes.
security|Deleting personal data from backups|Crypto-shredding: one key per person, delete the key.
ml-systems|Three stages of a recommendation system|Candidates (100M → 1,000), ranking (heavy model), re-rank (rules, variety).
ml-systems|What is training-serving skew?|Features are computed differently live than in training: good offline, bad live.
ml-systems|RAG or fine-tuning?|RAG for missing knowledge, fine-tuning for behaviour and format.
ml-systems|Why continuous batching?|Free slots are filled after each token instead of waiting for the longest request.
ml-systems|How do you limit LLM users?|By tokens, not by requests.
url-shortener|301 or 302?|302: every click reaches us (statistics, blocking). 301 is remembered by the browser.
url-shortener|Unique codes without collisions|Counter in blocks per server, base 62, scrambled against guessing.
rate-limiter|Default algorithm and its two parameters|Token bucket: capacity (burst) and refill rate.
rate-limiter|Why a Lua script?|Read, check and subtract must be one atomic step.
rate-limiter|Redis is down|Usually fail open with a local limit; fail closed for login and payment.
kv-store|Why tombstones?|Otherwise a replica that was down brings the deleted value back.
kv-store|Three kinds of repair|Hinted handoff, read repair, Merkle trees.
news-feed|Push or pull?|Hybrid: push for normal users, merge celebrities on read, nothing for inactive users.
news-feed|Deleting a post that is in a million feeds|Feeds hold only IDs: filter on read.
chat|How do you guarantee order?|One sequence number per chat, assigned by the server.
chat|Receiver was offline|Client asks for everything after its last number. Push is only a wake-up.
notifications|Protection against duplicates|Unique key (event, user, channel).
notifications|Login codes and marketing|Separate queues and workers.
autocomplete|Core idea|Prefix → finished top 10, built offline, in cache and CDN.
web-crawler|How do you enforce politeness?|One queue per host with a next allowed time; shard by host.
video|Why cut into chunks?|Parallel transcoding, cheap retries, adaptive quality.
file-sync|What does content-defined chunking solve?|Inserting at the start does not shift all block borders.
file-sync|Order of upload and commit|Blocks first, then metadata. Never point to missing blocks.
ride-hailing|Where do driver positions live?|In memory (geo index). 250k writes/s, only the newest counts.
ride-hailing|No driver gets two trips|Lock with TTL for offers + conditional update in the DB.
ticketing|How do you hold a seat?|Status HELD with held_until in the row, conditional update. Not a DB lock during payment.
ticketing|Paid, but the hold had expired|Book if still free, else refund automatically.
payments|The provider times out|State UNKNOWN. Ask, or retry with the same key. Never assume failure.
payments|What is a double-entry ledger?|Each movement as two entries with sum 0, append only.
payments|Last safety net|Daily reconciliation with provider and bank.
collab-editor|OT or CRDT?|OT shifts positions with a central order. CRDT gives characters fixed IDs, good for offline.
ad-clicks|Fast and exact?|Stream for the dashboard, nightly recount from raw data for bills.
job-scheduler|Several schedulers, no double pick|FOR UPDATE SKIP LOCKED + unique (job, scheduled time).
metrics|What kills a metrics system?|High cardinality: labels such as user_id.
metrics|Can you average p99 values?|No. Add up histogram buckets and compute it from them.
apis|Forward or backward compatible?|Forward: old code reads new data. Backward: new code reads old data. A rolling deployment needs both.
apis|Rules for changing a Protobuf message|Only add optional fields, never reuse a field number, never change a type.
transactions|What does snapshot isolation not prevent?|Write skew: two transactions read the same and write different rows.
transactions|Three ways to make a database serializable|Run one by one, two-phase locking, or serializable snapshot isolation (abort and retry).
transactions|2PL or 2PC?|2PL: locks inside one database. 2PC: several databases commit together.
sharding|Local or global secondary index?|Local: easy writes, reads ask all shards. Global: one shard to read, two to write.
consistency|What does a timeout tell you?|Nothing certain: lost request, dead server, slow server or lost reply all look the same.
consistency|How many nodes survive f failures?|2f + 1 if nodes only crash. 3f + 1 if they may lie (Byzantine).
data-pipelines|Broadcast or shuffle join?|Broadcast if one table fits into memory. Shuffle by key if both are huge.
data-pipelines|What is a materialized view?|The stored result of a query. Cheap to read, slightly old.
architecture|Why separate storage and compute?|Add or stop query machines without moving data. Cost: a network hop on cache misses.
security|A user is deleted. What else must go?|Search index, caches, analytics tables, training data, and backups (crypto-shredding).
more-designs|Yelp or Uber: what is the difference?|Places stand still, so a cached geo index with replicas is enough. Drivers move, so keep positions in memory.
more-designs|Nearby friends in one sentence|One pub-sub channel per person; the friend's server checks the distance before sending.
more-designs|Google Maps: which three systems?|Drawing (tiles + CDN), routing (graph in tiles), traffic (stream of positions).
more-designs|Why shard email by user?|Nearly every query concerns one mailbox, so it stays on one shard.
more-designs|Wallet: why events instead of a balance?|The balance can be recomputed and proved for any day, and a crash loses nothing.`.split('\n').map(l => l.split('|'));
