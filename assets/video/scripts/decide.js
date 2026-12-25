export default {
  id: 'decide', title: 'What to use when', tag: 'From what you hear to what you draw',
  board: [['signal', 'search', 'Signals'], ['dbs', 'db', 'Which database'], ['strong', 'scale', 'Strong or eventual'], ['sync', 'clock', 'Sync or async'], ['push', 'crowd', 'Push or pull'], ['qlog', 'queue', 'Queue or log'], ['lock', 'lock', 'Which lock'], ['proto', 'gateway', 'Which protocol'], ['not', 'hand', 'When not']],
  intro: [
    ['In every question, the same signals are hidden. Somebody says: spiky. You think: queue. That can be learned.', ''],
    ['Nine decisions. For each one, you get a simple question that leads you to the answer.', 'pulse signal; @.8 pulse dbs; @1.6 pulse lock'],
  ],
  chapters: [
    { t: 'Signals', piece: 'signal', set: 'g grid 0 0 6x2x4 You hear → you take', show: '*',
      beats: [
        ['You hear: read-heavy. You take a cache. ^ You hear: images and video. An object store, and a CDN. ^ You hear: spiky, a sale, goes viral. A queue.', 'row g 0 .blue read-heavy, cache then replicas', 'row g 1 .teal images and video, object store + CDN', 'row g 2 .orange spiky or viral, queue'],
        ['You hear: never sell it twice. A transaction with a condition. ^ Nearby: map cells, such as geohash. ^ Top ten: a sorted set.', 'row g 3 .pink never sell twice, conditional update', 'row g 4 .green nearby, geohash or H3', 'row g 5 .purple top 10, sorted set'],
        ['More of them. Unique visitors: HyperLogLog. Seen before: Bloom filter. ^ Text search: an inverted index. Limit per minute: a token bucket. ^ Only one may do it: a lease, with a fencing token.', 'row g 0 .blue unique visitors, HyperLogLog; row g 1 .teal seen before?, Bloom filter', 'row g 2 .orange text search, inverted index; row g 3 .pink N per minute, token bucket', 'row g 4 .green only one may do it, lease + fencing; row g 5 .purple money, ledger + idempotency'],
      ], won: 'Piece one. Listen for the signal, then name the tool and its catch.' },
    { t: 'Which database?', piece: 'dbs', set: 'q user -5.6 0 You; r db.blue -1.8 -2.8 Relational; k db.orange 1.6 -2.8 Key-value; w db.purple 5 -2.8 Wide-column; s search -1.8 2 Search engine; c db.green 1.6 2 Column store; o bucket 5 2 Object store', show: 'q r',
      beats: [
        ['Transactions, joins, or you do not know yet? Relational. ^ That is the default. Leave it only for a reason.', 'good q>r; crown r', 'mood r happy; big Default: PostgreSQL, MySQL'],
        ['Simple lookups by key at huge scale: key-value. ^ Masses of writes, read by one key in time order, like messages: wide-column.', 'show k; good q>k; big DynamoDB, Redis', 'show w; good q>w; big Cassandra'],
        ['Text search: a search engine, fed from the main database. ^ Sums over billions of rows: a column store. ^ Files: an object store, and only the details in the database.', 'show s; good q>s; @1 send r>s feed; big Elasticsearch', 'show c; good q>c; big ClickHouse, BigQuery', 'show o; good q>o; big S3'],
        ['And a few specialists. ^ Values over time: a time series database. ^ Relations many hops deep: a graph. ^ Find similar things: a vector index.', 'big ', 'big Metrics: Prometheus', 'big Many hops: graph (Neo4j)', 'big Similar: vector index'],
      ], won: 'Piece two. Relational, until a reason speaks against it.' },
    { t: 'Strong or eventual?', piece: 'strong', set: 's scale 0 0 The question; a coin -4.8 -1.6 Balance; b ticket -4.8 2.2 Seat; c hand 4.8 -1.6 Likes; d photo 4.8 2.2 Profile photo', show: 's', sky: 'mint',
      beats: [
        ['Only one question. If someone sees a value that is five seconds old, ^ does anybody lose money, a seat, or get access they should not have?', '', 'big 5 seconds old: does anyone get hurt?'],
        ['Yes? Then strong. Balances, seats, unique names, permissions. ^ No? Then eventual is fine. Likes, photos, feeds, who is online.', 'show a b; send s>a yes; send s>b yes; glow a red; glow b red; big Strong', 'show c d; send s>c no; send s>d no; glow c green; glow d green; big Eventual'],
        ['Often both live in one product. ^ The stock on the product page may be old. At the checkout, it must be right.', 'big ', 'big Product page: old is fine · Checkout: exact'],
      ], won: 'Piece three. Strong where it hurts, eventual everywhere else.' },
    { t: 'Sync or async?', piece: 'sync', set: 'u user -5.2 0 User; a server 0 0 App; s server.teal 5 -2.4 Fast service; q queue 3.4 2 Queue; w worker 6.6 2 Worker', show: '*',
      beats: [
        ['Does the user need the result to go on? ^ Yes, and it takes less than a second: call it directly, with a timeout.', '', 'good u>a>s; @1.6 good s>a>u; big Sync + timeout'],
        ['Yes, but it is slow? Say accepted, give a job number, and report later. ^ No? Then put it in a queue, and forget about it.', 'send u>a; @.8 good a>u 202, job 12; send a>q>w; big 202 + status', 'send a>q #mail; @1 mood u happy; big Queue it'],
      ], won: 'Piece four. Nobody should wait for something they do not need.' },
    { t: 'Push or pull?', piece: 'push', set: 'a user -5 -1.6 Normal user; f crowd 4.6 -1.6 200 followers; c star -5 2.6 Star; g crowd 4.6 2.6 100 million; p db 0 2.6 Posts', show: 'a f', sky: 'dusk',
      beats: [
        ['Do the work when writing, or when reading? ^ Push: write the post into each follower’s feed. Reading is then instant.', '', 'flood a>f 8; mood f happy; big Push: work on write'],
        ['For a star, that means a hundred million writes. ^ So pull: store it once, and let the readers fetch it.', 'show c g; flood c>g 22; mood c wow; shake', 'show p; good c>p; @1 send g>p; mood c ok; big Pull: work on read'],
        ['Most real systems do both. ^ You find the same choice in monitoring, in notifications, and in caches.', 'big Hybrid', 'big Same idea: metrics, caches'],
      ], won: 'Piece five. Push for many reads, pull for many receivers.' },
    { t: 'Queue or log?', piece: 'qlog', set: 'p server -5.4 0 Producer; q queue -0.6 -2.4 Queue; w worker 4.4 -2.4 One worker; l log -0.6 2.4 Log; a worker.pink 3.6 2.4 Billing; b worker.green 6.4 2.4 Analytics', show: 'p', sky: 'mint',
      beats: [
        ['A queue: each message goes to one worker, and is then deleted. ^ Take it for jobs: send this email.', 'show q w; send p>q>w; @1.6 mood w happy', 'big Queue: jobs to do'],
        ['A log: messages stay. Many groups read them, each at its own speed, in order, and again if they like. ^ Take it for things that happened: this order was placed.', 'show l a b; send p>l; @.9 send l>a; @1.3 send l>b', 'big Log: things that happened'],
      ], won: 'Piece six. A to-do list, or a diary.' },
    { t: 'Which lock?', piece: 'lock', set: 'g grid 0 0 6x2x4 From weak to strong', show: '*',
      beats: [
        ['Change one row, depending on its value? A conditional update. Always try this first. ^ Conflicts are rare? A version number. ^ Conflicts are common, and the work is short? Lock the row.', 'row g 0 .green one row, UPDATE … WHERE', 'row g 1 .teal conflicts are rare, version column', 'row g 2 .blue conflicts are common, SELECT … FOR UPDATE'],
        ['People need minutes, at a checkout? A hold with an end time. ^ Many services, and it must be right? A lease, with a fencing token. ^ And one extremely hot item? One queue for it. Then you need no lock at all.', 'row g 3 .yellow needs minutes, hold with expiry', 'row g 4 .orange across services, lease + fencing', 'row g 5 .pink extremely hot, one queue per item'],
        ['A simple lock in Redis is fine to avoid double work. ^ It is not fine to protect money.', 'big Redis lock: saves work', 'big … but does not protect money'],
      ], won: 'Piece seven. The smallest lock that still protects you.' },
    { t: 'Which protocol?', piece: 'proto', set: 'p phone -5.4 0 Client; s server 0 0 Server; t server.teal 5.4 -2 Other service; c building.pink 5.4 2.4 Other company', show: '*',
      beats: [
        ['A public interface? REST. ^ Between your own services, fast and typed? gRPC. ^ Many clients that need different fields? GraphQL.', 'good p>s REST; big REST + JSON', 'good s>t gRPC; big gRPC', 'good p>s only what I need; big GraphQL'],
        ['The server wants to push? Server-sent events. ^ Both directions? A WebSocket. ^ Calls and games, where late is worse than lost? {UDP|U D P}, or WebRTC. ^ And to tell another company: a webhook, signed and repeated.', 'good s>p; @.5 good s>p; big SSE', 'good s>p; good p>s; big WebSocket', 'flood p>s 10; big UDP, WebRTC', 'send s>c paid!; big Webhook'],
      ], won: 'Piece eight. REST outside, gRPC inside, sockets for live.' },
    { t: 'When not to use something', piece: 'not', set: 'a building -5 0 Microservices; b db.orange -1.6 0 Sharding; c log 1.8 0 Kafka; d cache 5.2 0 Cache', show: '*', sky: 'dusk',
      beats: [
        ['Knowing what to leave out is a senior skill. ^ No microservices for one small team. ^ No sharding before indexes, a cache, replicas, and a bigger machine.', '', 'mood a sleep; note a one team? no', 'mood b sleep; note b last step'],
        ['No Kafka for ten jobs a minute. A table does it. ^ And no cache, if the database is fast enough. It only adds a new problem: old data.', 'mood c sleep; note c 10 per minute? no', 'mood d sleep; note d DB fast? no'],
        ['And no exact number, if a good estimate is enough.', 'big Simple is a feature; mood * happy'],
      ], won: 'Piece nine. The best box is the one you do not need.' },
  ],
  finale: [
    ['Let us decide something, quickly. A ticket shop. ^ I hear: a big sale, never sell twice. ^ Relational database. Strong for the seat, eventual for the map.', '', 'glow signal green; pulse signal', 'send signal>dbs; glow dbs green; @1.2 send dbs>strong; @1.2 glow strong green'],
    ['Booking is synchronous, the email goes to a queue. ^ The seat gets a hold with an end time.', 'glow sync green; pulse sync; @.8 glow qlog green; @.8 pulse qlog', 'glow lock green; pulse lock'],
    ['Seat changes are pushed to everyone who is watching, ^ over server-sent events.', 'glow push green; pulse push', 'glow proto green; pulse proto'],
    ['And no microservices. We are one team. ^ That took one minute. Say the signal, say the tool, say the catch.', 'glow not green; pulse not', 'big Signal → tool → catch; mood * happy; confetti'],
  ],
  outro: 'Now you can choose. But to defend your choice, you must know how the parts work inside. We start with the network.',
};
