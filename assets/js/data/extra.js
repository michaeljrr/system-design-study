/* Home-page blurbs, mock interview questions and the glossary */
window.SD_BLURB = {
  networking: 'DNS, TCP, HTTP/3, load balancers, health checks, CDNs', apis: 'REST, gRPC, pagination, idempotency, SSE, WebSockets', databases: 'Choosing one, indexes, B-tree or LSM', transactions: 'Lost updates, isolation, locks, sagas, outbox', caching: 'Patterns, eviction, stampedes, hot keys', replication: 'Lag, failover, split brain, quorums', sharding: 'Shard keys, consistent hashing, Snowflake IDs', consistency: 'CAP, clocks, Raft, leases, fencing', messaging: 'Queues, Kafka, delivery guarantees, dead letters', 'data-pipelines': 'Batch, streams, windows, late events', reliability: 'Retries, breakers, degradation, disaster recovery', structures: 'Bloom, Count-Min, geohash, inverted index, trie', architecture: 'Services, object storage, deploys, observability', security: 'OAuth, tokens, encryption, privacy', 'ml-systems': 'Recommendations, RAG, LLM serving, agents',
  'url-shortener': 'Unique codes, redirects, caching', 'rate-limiter': 'Token bucket, atomicity, fail open', 'kv-store': 'Quorums, repair, tombstones', 'news-feed': 'Fan-out: push, pull, hybrid', chat: 'WebSockets, order, offline sync', notifications: 'Priorities, providers, duplicates', autocomplete: 'Precomputed prefixes', 'web-crawler': 'Politeness, frontier, traps', video: 'Transcoding, adaptive streaming, CDN', 'file-sync': 'Blocks, change list, conflicts', 'ride-hailing': 'Geo index, matching, hot cells', ticketing: 'Contention, holds, waiting room', payments: 'Unknown results, ledger, reconciliation', 'collab-editor': 'OT, CRDT, document owner', 'ad-clicks': 'Streams, exact billing, top K', 'job-scheduler': 'Due jobs, leases, midnight peak', metrics: 'Time series, cardinality, alerts', 'more-designs': 'Kafka, S3, Yelp, Maps, Gmail, wallet, exchange…' };
window.SD_CURVES = ['Traffic just went up 10 times. What breaks first?', 'Your cache cluster is gone. What does the user see?', 'The same request arrives twice. What happens?', 'What is the hot key in your design?', 'One data centre loses power. Walk me through the next five minutes.', 'How would you notice that this is broken before users complain?', 'You have half the budget. What do you remove?', 'Why this database and not another one?', 'One dependency now takes 30 seconds to answer. What happens?', 'How do you deploy a breaking schema change here?', 'What is the weakest part of your design?', 'A worker crashes halfway through its job. And now?'];
window.SD_MOCK = [
  [1, 'Design a URL shortener like bit.ly.', 'url-shortener.html', ['Two users ask for the same custom alias at the same time.', 'One link is opened 100,000 times per second.', 'Marketing now wants click statistics per country.']],
  [1, 'Design a rate limiter for a public API.', 'rate-limiter.html', ['Redis is down. Do you let requests through?', '5,000 students share one IP address.', 'Two gateways read "1 token left" at the same moment.']],
  [1, 'Design a leaderboard for a game with 10 million players.', 'more-designs.html', ['Two players have the same score.', 'Players want to see their rank among friends.', 'We now have 500 million players.']],
  [1, 'Design a notification system for push, SMS and email.', 'notifications.html', ['Login codes arrive 20 minutes late during a campaign.', 'The SMS provider is down.', 'A user got the same message three times. Why?']],
  [2, 'Design the home feed of Twitter or Instagram.', 'news-feed.html', ['A user with 100 million followers posts.', 'A post is deleted after it reached a million feeds.', 'A user comes back after a year.']],
  [2, 'Design WhatsApp.', 'chat.html', ['Messages arrive in a different order on two phones.', 'One gateway with 200,000 connections dies.', 'Now support channels with 100,000 members.']],
  [2, 'Design YouTube: upload and playback.', 'video.html', ['A transcoding worker dies in the middle of a 3-hour film.', 'The connection drops at 90% of the upload.', 'Now add live streaming.']],
  [2, 'Design Dropbox.', 'file-sync.html', ['Two devices edit the same file offline.', 'The user inserts one byte at the start of a 5 GB file.', 'Blocks are uploaded, but the commit fails.']],
  [2, 'Design search autocomplete.', 'autocomplete.html', ['Breaking news: a new term must appear within minutes.', 'Answers arrive out of order in the browser.', 'Someone uses bots to push a term.']],
  [2, 'Design a web crawler for a billion pages.', 'web-crawler.html', ['A site has an endless calendar.', 'How do you avoid overloading a small site?', 'The Bloom filter gives a false positive.']],
  [2, 'Design a system for nearby places like Yelp.', 'ride-hailing.html', ['The best restaurant is 5 metres away, across a cell border.', 'Manhattan has 1,000 times more places than the desert.', 'Filter by "open now".']],
  [2, 'Design an online judge like LeetCode.', 'more-designs.html', ['Someone submits a fork bomb.', '50,000 people submit in the first minute of a contest.', 'Run times vary from run to run.']],
  [3, 'Design Ticketmaster.', 'ticketing.html', ['500,000 people press "buy" in the same second.', 'The hold expires while the payment is running.', 'Bots take half of the seats.']],
  [3, 'Design a payment system like Stripe.', 'payments.html', ['The card provider times out. Was the customer charged?', 'A webhook arrives before the response.', 'Our books and the bank differ by $50.']],
  [2, 'Design Yelp: find restaurants near me.', 'more-designs.html', ['The user stands exactly on the edge of a cell.', 'In the desert there is nothing within 5 km.', 'Do you need to shard the location index?']],
  [2, 'Design "nearby friends" for a social app.', 'more-designs.html', ['A phone dies without saying goodbye.', 'Someone switches sharing off. How fast is it gone?', 'One pub-sub server crashes.']],
  [2, 'Design an email service like Gmail.', 'more-designs.html', ['The receiving server is down for a day.', 'One attachment goes to 5,000 colleagues.', 'Our mails suddenly land in spam.']],
  [3, 'Design Google Maps.', 'more-designs.html', ['An accident blocks a motorway. Who needs a new route?', 'The phone loses GPS in a tunnel.', 'You send everyone the same detour.']],
  [3, 'Design a digital wallet with a million transfers per second.', 'more-designs.html', ['The server dies between minus and plus.', 'The auditor asks for a balance on 3 March, two years ago.', 'One shop receives 10,000 payments per second.']],
  [3, 'Design Uber.', 'ride-hailing.html', ['Two riders get the same driver.', 'A stadium with 60,000 people empties.', 'The location service loses all of its memory.']],
  [3, 'Design Google Docs.', 'collab-editor.html', ['Two people type at the same position.', 'The document server crashes.', 'Someone was offline for two hours.']],
  [3, 'Design a distributed key-value store.', 'kv-store.html', ['A deleted key comes back to life.', 'Fewer than W nodes can be reached.', 'Two clients write the same key at once.']],
  [3, 'Design an ad click aggregator.', 'ad-clicks.html', ['Clicks arrive two hours late.', 'One ad gets half of all clicks.', 'A bug has produced wrong numbers for a week.']],
  [3, 'Design a distributed job scheduler.', 'job-scheduler.html', ['Two million jobs are due at midnight.', 'A job runs longer than its lease.', 'Clocks go back by an hour tonight.']],
  [3, 'Design a monitoring system like Datadog.', 'metrics.html', ['Someone adds user_id as a label.', 'Who monitors the monitoring?', 'How do you combine p99 over 100 servers?']],
  [3, 'Design a chat service on top of a large language model.', 'ml-systems.html', ['All GPUs are busy.', 'The user closes the tab in the middle of an answer.', 'A document contains hidden instructions for the model.']],
].map(([l, q, a, c]) => ({ l, q, a, c }));
window.SD_GLOSSARY = `2PL|Two-phase locking: hold all locks until the end of the transaction. Not the same as 2PC
ACID|Atomicity, consistency, isolation, durability: the guarantees of a transaction
Anycast|Many places share one IP address, and the network picks the closest
API gateway|Front door for services: login check, limits, routing
At-least-once|Every message is delivered, some perhaps twice
Avro|Binary format that stores only values; the reader needs the writer's schema
Backfill|Fill in or recompute old data afterwards
Backpressure|Telling a sender to slow down when the receiver cannot keep up
Backward compatible|New code can read old data
Bloom filter|Small structure that says "definitely not" or "maybe"
Blue-green|Two full environments, switch between them
Broadcast join|Copy the small table to every machine, so that the big one stays in place
Bulkhead|A limit per dependency, so that one cannot use up everything
Byzantine fault|A node that lies or sends wrong data, not one that merely crashes
Canary|New version for a few users first
CAP|During a network split you choose consistency or availability
CDC|Change data capture: read changes from the database log
CDN|Copies of files on servers close to users
Cell|Independent copy of the whole system for a part of the users
Checkpoint|Saved state from which a job can continue
Circuit breaker|Stops calls to a failing service for a while
Compaction|Merging files and dropping old versions (LSM), or keeping only the newest value per key (Kafka)
Compensation|Action that undoes an earlier saga step
Consistent hashing|Placement on a ring, so that few keys move when servers change
Consumer group|Readers who share the partitions of a topic
Consumer lag|How far the readers are behind
CQRS|Separate models for writing and reading
CRDT|Data type that merges without conflicts
Cursor|Marker for "continue after this item"
Dead-letter queue|Parking place for messages that keep failing
Deadlock|Two wait for each other for ever
Denormalise|Store a copy of data to make reads faster
DKIM / SPF / DMARC|Checks that an email really comes from the domain it names
Erasure coding|Data pieces plus parity pieces: safe with less space than copies
Error budget|How much failure the SLO allows
Eventual consistency|All copies agree at some point, if writes stop
Exponential backoff|Wait twice as long after every failure
Failover|A spare takes over
Fan-out|One event becomes many
Fencing token|Increasing number that lets storage reject an old leader
Forward compatible|Old code can read new data
Geohash|Position as text; a common prefix means nearby
Global index|Second table sharded by the searched value: fast reads, writes touch two shards
Gossip|Nodes pass on news to random others
Head-of-line blocking|The first in line holds up everyone behind
Hedged request|Ask a second replica if the first is slow
Hinted handoff|Another node keeps a write for one that is down
Hot key|One key with far more traffic than others
HyperLogLog|Estimates the number of different items in 12 KB
Idempotent|Doing it twice has the same effect as once
Inverted index|Word → list of documents
Jitter|Random part in a waiting time
Kappa / Lambda|Stream only / stream plus batch
Lease|Lock that expires by itself
Linearizable|Behaves as if there were only one copy
Little’s law|In progress = arrival rate × duration
Load shedding|Refuse some work on purpose to save the rest
Local index|Index of only the shard's own rows: easy writes, reads ask all shards
Local-first|The app works on a local copy and syncs in the background
LSM tree|Storage engine that only appends and merges later
Map tile|Small prepared square of the map for one zoom level
Materialized view|The stored result of a query, refreshed from time to time or with each change
Merkle tree|Tree of hashes for finding differences quickly
mTLS|Both sides prove who they are by certificate
MVCC|Several versions per row, so readers do not block writers
MX record|DNS entry naming the server that receives mail for a domain
N+1 problem|One query for the list, plus one per entry
OLTP / OLAP|Many small transactions / large analyses
Outbox|Event stored in the same transaction as the data
p99|99% of requests are faster than this
PACELC|CAP plus: otherwise choose latency or consistency
Partial failure|One part is broken or slow while the rest goes on, and nobody can be sure which
Partition key|Decides on which shard or partition data lives
Presigned URL|Temporary permission to read or write one object
Quorum|Enough nodes to be sure of overlap
Raft|Protocol by which a group agrees on a log
Read repair|Update an old copy when a read notices it
Reconciliation|Comparing two sets of books
Replication lag|Delay between leader and follower
RPO / RTO|Tolerated data loss / tolerated downtime
Saga|Chain of local transactions with undo steps
Scatter-gather|Ask all shards and merge
Schema registry|Service that stores all versions of message formats and rejects incompatible ones
Sharding|Different rows on different servers
Shuffle join|Send rows of both tables to machines by key, then join locally
Single-flight|Only one request loads, the others wait for it
SLI / SLO / SLA|Measurement / goal / contract
Snapshot isolation|Each transaction sees the database as it was at its start; allows write skew
Snowflake ID|64-bit ID of time, machine and counter
Split brain|Two leaders at once
SSE|Server-sent events: one-way stream over HTTP
SSI|Serializable snapshot isolation: run in parallel, abort if something read has changed
Stampede|Many requests load the same missing key
Strangler pattern|Replace an old system piece by piece
Tail latency|The slowest few percent
Thundering herd|Everybody wakes up at the same time
Tombstone|Marker for a deleted entry
Total order|Everybody sees all events in the same sequence
TTL|Time to live: expires afterwards
Two-phase commit|Ask everyone first, then commit everywhere
Vector clock|One counter per node; detects simultaneous changes
Virtual node|One of many points of a server on the hash ring
WAL|Write-ahead log: written before the change itself
Watermark|"Probably everything up to this time has arrived"
Write skew|Two transactions break a rule together, though each is fine alone`.split('\n').map(l => l.split('|'));
