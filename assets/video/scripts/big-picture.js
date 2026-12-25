export default {
  id: 'big-picture', thumb: 'end', title: 'The whole of system design', tag: 'From one laptop to a hundred million people',
  board: [['one', 'laptop', 'One machine'], ['front', 'lb', 'Getting in'], ['data', 'db', 'Keeping data'], ['fast', 'cache', 'Being fast'], ['more', 'db.teal', 'Copies and shards'], ['truth', 'clock', 'What is true?'], ['async', 'queue', 'Later is fine'], ['big', 'bucket', 'Files and numbers'], ['alive', 'shield', 'Staying alive'], ['safe', 'key', 'Safe and shipped'], ['method', 'medal', 'The interview']],
  intro: [
    ['System design looks like a hundred separate topics. Caches, queues, shards, quorums. Where do you even begin?', ''],
    ['Here is the secret: it is one story. A small app gets more and more users, and at each step, something breaks. Every tool you will ever learn repairs one of these breaks.', 'pulse one; @.8 pulse data; @1.6 pulse truth; @2.4 pulse alive'],
    ['Let us grow an app, from one laptop to a hundred million people. And collect the pieces on the way.', ''],
  ],
  chapters: [
    { t: 'One machine', piece: 'one', set: 'u user -4.4 0 Your friend; a laptop 1 0 App + data, all in one', show: '*',
      beats: [
        ['You build a small photo app. One machine does everything: the code, and the data. ^ Your friend opens it. It works! ^ Please remember this picture. It is a perfectly good design, for a while.', '', 'send u>a; @.9 good a>u #photo; mood u happy', 'crown a; big Simple is good'],
        ['Then the app becomes popular. ^ The machine is full. And if it dies, everything is gone. ^ Two problems, and they lead to everything else: too much load, and too much risk.', 'flood u>a 20; mood a sad', 'mood a dead; boom a; mood u sad', 'big Too much load · too much risk'],
      ], won: 'The first piece. One machine, until it hurts.' },
    { t: 'Getting in', piece: 'front', set: 'u crowd -6 0 Users; d book.teal -4.4 3.6 DNS; l lb -2.6 0 Load balancer; g gateway 0.4 0 API gateway; a server.blue 3.8 -2.4 App; b server.pink 5.4 0.4 App; c server.teal 3.8 3.2 App', show: 'u a b c', sky: 'mint',
      beats: [
        ['So take three machines instead of one. But whom do the users call? ^ {DNS|D N S} turns the name into an address. ^ And a load balancer spreads the visitors, and skips the machines that are dead.', '', 'show d; send u>d; @.8 good d>u 1.2.3.4', 'show l; good u>l; @.5 send l>a; @.7 send l>b; @.9 send l>c'],
        ['For that, the app must not remember anything itself. Any machine can answer any request. We call that stateless. ^ A gateway at the door checks who you are, and counts how often you knock. ^ And both sides agree on a language: the API.', 'mood b dead; good l>a; good l>c; big Stateless servers', 'mood b ok; show g; good l>g; big Login + rate limit', 'big API: the contract'],
        ['Need live updates, such as a chat? Then keep the line open, with a WebSocket.', 'good a>g>l>u hi!; big WebSocket, SSE'],
      ], won: 'Networking and APIs. Many equal machines behind one door.' },
    { t: 'Keeping data', piece: 'data', set: 'a server -5 0 Apps; d db 0 0 Database; i book 4.6 -2 Index; t lock 4.6 2.4 Transaction', show: 'a d',
      beats: [
        ['The apps remember nothing, so the data moves to its own place: a database. ^ Finding one photo among a billion? With an index, like in a book, that takes a few steps.', 'send a>d', 'show i; good d>i; big Index'],
        ['Two people buy the last ticket? A transaction makes sure that only one wins. All or nothing. ^ Start with a relational database. Leave it only if you have a reason.', 'show t; good d>t; big Transaction: all or nothing', 'crown d; big Default: relational'],
      ], won: 'Databases and transactions. One place that you can trust.' },
    { t: 'Being fast', piece: 'fast', set: 'u crowd -5.6 0 Users; n cdn -2.2 0 CDN; a server 1 0 Apps; c cache 4.2 -2.2 Cache; d db 4.4 2.4 Database', show: 'u a d', sky: 'mint',
      beats: [
        ['Now a million people look at the same photos. The database sweats, giving the same answers again and again. ^ So keep the answers close. A cache in memory, a thousand times faster than a disk.', 'flood u>a>d 20; mood d sad', 'show c; good a>c; @.6 good c>a; mood d ok; big Cache'],
        ['And even closer: a CDN, with copies in the city where you live. ^ The price is always the same: a copy can be old. ^ Keep that sentence. It will follow us from now on.', 'show n; good n>u; mood u happy; big CDN', 'mood c wow; note c old?', 'big Every copy can be old'],
      ], won: 'Caching. Fast, because it is near. Risky, because it is a copy.' },
    { t: 'Copies and shards', piece: 'more', set: 'a server -5.4 0 Apps; p db -1.4 0 Leader; r db.teal 2 -2.6 Copy; s db.teal 5.2 -2.6 Copy; x db.orange 2 2.6 Users A–M; y db.orange 5.2 2.6 Users N–Z', show: 'a p',
      beats: [
        ['One database is still a single point of failure. So make copies. That is replication. ^ One leader takes the writes, and the copies help with reading. ^ The leader dies? A copy takes over.', 'show r s; good p>r; good p>s; big Replication', 'crown p; send a>p; good r>a; good s>a', 'mood p dead; boom p; uncrown p; crown r; big Failover'],
        ['But copies do not help if there is too much to write, or too much to store. ^ Then you cut the data into parts, one per machine. That is sharding. ^ Choose the key well. One famous person can still set a shard on fire.', 'mood p ok; uncrown r; crown p; flood a>p 16; mood p sad', 'show x y; send p>x; send p>y; mood p ok; big Sharding', 'mood y sad; note y a star!; big Hot key'],
      ], won: 'Replication and sharding. Copies for safety, parts for size.' },
    { t: 'What is true?', piece: 'truth', set: 'a db.blue -4.4 0 Paris: 10; b db.pink 4.4 0 Tokyo: 10; q hand 0 3.2 Majority', show: 'a b', sky: 'dusk',
      beats: [
        ['Now many machines hold the same data. And the cable between them breaks. ^ Who is right? You have to choose. Refuse to answer, or answer with something that may be old. That is the CAP theorem.', 'bad a>b; @1 unlink a-b; label a Paris: 11', 'big Refuse, or maybe old? (CAP)'],
        ['For money and seats: refuse. For likes: answer. ^ Where machines must agree, a majority decides. That is consensus. ^ And never trust a clock. Trust counters.', 'big Money: exact · Likes: relaxed', 'show q; good a>q; good b>q; big Majority = consensus', 'big Counters, not clocks; sky day; mood * happy'],
      ], won: 'Consistency. Not everything must be exact. Know what must.' },
    { t: 'Later is fine', piece: 'async', set: 'u user -5.8 0 User; a server -2.6 0 App; q queue 0.6 0 Queue; w worker 3.4 -3.2 Emails; x worker.pink 5.2 0.4 Previews; y worker.orange 3.4 4 Counting; s screen 6.8 4 Charts', show: 'u a',
      beats: [
        ['You upload a photo. Must you wait until the previews are made, and the emails are sent? ^ No. The app writes a note into a queue, and says thank you. ^ Workers do the rest.', 'slow u>a #photo; mood u sad', 'show q; good a>q; good a>u thanks!; mood u happy', 'show w x y; send q>w; send q>x; send q>y; big Queues and logs'],
        ['A message may come twice. So make sure that twice does no harm. This word will impress people: idempotent. ^ And from the river of events, streams and nightly jobs make numbers and charts.', 'send q>w 81; @.7 bad q>w 81; big Idempotent', 'show s; good y>s; big Batch and stream'],
      ], won: 'Messaging and pipelines. Do it later, and be ready to do it twice.' },
    { t: 'Files, tricks, and models', piece: 'big', set: 'b bucket -5 0 Object store; f filter -1.6 0 Bloom filter; g pin 1.6 0 Geohash; m brain 5 0 ML and LLM', show: 'b', sky: 'mint',
      beats: [
        ['The photos themselves do not belong in the database. They go into an object store: whole files, very cheap, and practically never lost.', 'pulse b; mood b happy; big Object store'],
        ['For enormous numbers, there are small tricks. Seen before? A Bloom filter. ^ Who is near me? Cells on a map. ^ And for: what might you like? A model. ^ Around it, the same boxes again: data, caches, queues.', 'show f; pulse f', 'show g; pulse g', 'show m; pulse m', 'link b-f,f-g,g-m; big The same boxes, again'],
      ], won: 'Files, clever structures, and machine learning.' },
    { t: 'Staying alive', piece: 'alive', set: 'a server -4.8 0 Shop; b server.pink 0.6 -2 Reviews, slow; f cache 0.6 2.4 Simple answer; z building.blue 5 -2 Zone 1; y building.teal 5 2.4 Zone 2', show: '*', sky: 'dusk',
      beats: [
        ['With a thousand machines, something is always broken. The art is that it stays small. ^ One service is slow? Set a time limit, stop asking for a while, and show something simple instead.', '', 'mood b sleep; bad a>b; good a>f>a; big Timeout · breaker · fallback'],
        ['Too many people? Say no to some, rather than failing for all. ^ A whole data centre burns down? You have a second one. ^ Then ask for each box: what if it dies? That is what senior people do.', 'big Shed load', 'mood z dead; boom z; good a>y; mood y happy; big Zones and regions', 'big For each box: what if it dies?'],
      ], won: 'Reliability. Everything fails, and nobody notices.' },
    { t: 'Safe and shipped', piece: 'safe', set: 'k key -5 0 Security; r rocket -1.6 0 Releases; m screen 1.8 0 Monitoring; h user 5.2 0 On call', show: '*',
      beats: [
        ['Who are you, and may you see this? Check it for every object. ^ New versions go to one percent of the people first. ^ And measure what users feel, so that you know about a problem before they call.', 'pulse k; big Who? And may they?', 'send r>m 1%; big Canary', 'good m>h; mood h happy; big Metrics and alerts'],
        ['One team? Then one program is enough. ^ Cut it into services only when the teams get in each other’s way.', 'big One team = monolith', 'big Services: when teams collide'],
      ], won: 'Security and operations. Safe, observed, and easy to undo.' },
    { t: 'The interview', piece: 'method', set: 'y user -5 0 You; g grid 1.4 0 6x2x3', show: '*', sky: 'mint',
      beats: [
        ['And how do you show all this in forty-five minutes? In a fixed order. ^ Ask what is needed. Estimate. Define the API and the data. ^ Draw something simple. Go deep in two or three places. And sum up.', '', 'row g 0 .blue 1 Requirements, 5 min; row g 1 .teal 2 Numbers, 3 min; row g 2 .green 3 API and data, 5 min', 'row g 3 .yellow 4 High-level design, 12 min; row g 4 .orange 5 Deep dives, 15 min; row g 5 .pink 6 Wrap up, 5 min'],
        ['All those famous questions are mixtures of eight patterns: many reads, many writes, a fight for one thing, live updates, ^ long work, several steps, large files, and one message to many. ^ And one sentence shape works everywhere: I choose this, because we need that. The price is this, and here, that is fine.', 'big Reads · writes · contention · real-time', 'big Long work · workflows · files · fan-out', 'say y I’d choose X because…; mood y happy; big X, because Y. The price is Z.'],
      ], won: 'The last piece. A method, eight patterns, and one sentence.' },
  ],
  finale: [
    ['Now look at the whole board, and follow one single tap on your phone. ^ It finds its way in: DNS, load balancer, gateway.', '', 'send one>front; glow one green; glow front green'],
    ['The app asks the cache first, ^ then the database, a copy or a shard of it. ^ And how fresh the answer must be, you decided before.', 'send front>fast; glow fast green', 'send fast>data; glow data green; @1 send data>more; @1 glow more green', 'send more>truth; glow truth green'],
    ['The photo comes from the object store. ^ Everything slow goes into a queue. ^ If something breaks on the way, you hardly notice.', 'send truth>big; glow big green', 'send big>async; glow async green', 'send async>alive; glow alive green'],
    ['It is checked, measured, and safely shipped. ^ And you can explain all of it, step by step.', 'send alive>safe; glow safe green', 'send safe>method; glow method green'],
    ['That is system design. Not a hundred topics. One app that grew, and a repair for everything that broke. ^ Every piece on this board has its own videos. Pick the one that you find most interesting, and start there.', '', 'big One app that grew; mood * happy; confetti'],
  ],
  outro: 'And here is the giant puzzle: each tile is one video. See you in the next one!',
};
