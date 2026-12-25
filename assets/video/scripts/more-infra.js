export default {
  id: 'more-infra', title: 'More designs: storage and tools', tag: 'Seven systems that others are built on',
  board: [['cache', 'cache', 'Distributed cache'], ['kafka', 'log', 'Message log'], ['s3', 'bucket', 'Object store'], ['lock', 'lock', 'Lock service'], ['cdn', 'cdn', 'CDN'], ['judge', 'laptop', 'Online judge'], ['search', 'search', 'Search engine']],
  intro: [
    ['So far, we used caches, logs and stores as boxes. Now we open the boxes, and build them ourselves.', ''],
    ['Seven designs, short and dense: the core idea, the parts, and the edge cases that decide the round. Try each one for a minute yourself, before you listen.', 'pulse cache; @.6 pulse s3; @1.2 pulse judge'],
  ],
  chapters: [
    { t: 'A distributed cache', piece: 'cache', set: 'c server -5.4 0 Client; o ring 1.6 0 3; a cache.orange 1.6 -3 Node A; b cache.pink 4.4 1.2 Node B; d cache.teal -1.2 1.2 Node C', show: '*',
      beats: [
        ['Build your own Redis. ^ Inside one node: a hash map to find things, and a linked list to know what was used last. That is LRU. ^ Over many nodes: a ring, consistent hashing.', '', 'pulse a; big Hash map + linked list = LRU', 'pulse o; good c>b; big Consistent hashing'],
        ['Each part has a replica. If a node dies, the last writes may be lost. For a cache, that is fine. ^ Expired entries are deleted when somebody asks, and by random checks in the background.', 'mood a dead; boom a; @1 mood a ok; big Losing a little is OK', 'big Expire on access + random sampling'],
        ['One thread per shard, so no locks are needed. ^ The trap: a hot key. Copy it to several nodes, or keep it in the app. ^ And one huge value blocks all the small ones behind it.', 'big 1 thread per shard', 'flood c>b 20; mood b sad; big Hot key: copies, local cache', 'big Huge value blocks the others'],
      ], won: 'Design one. A map, a list, a ring.' },
    { t: 'A message log, like Kafka', piece: 'kafka', set: 'p server -5.6 0 Producer; l log.blue -1.4 -2 Leader; f log.teal -1.4 2.4 Follower; c worker 3.4 -2 Reader A, at 90; d worker.pink 3.4 2.4 Reader B, at 12', show: '*', sky: 'mint',
      beats: [
        ['The core is almost funny: a partition is just a file, and you only write at the end. ^ Disks love that. And the memory of the operating system makes reading fast.', 'send p>l; @.6 send p>l; @1.2 send p>l', 'mood l happy; big Append-only file + page cache'],
        ['Followers copy the leader. Only those that keep up may become the next leader. ^ Say done only when all of these have it, and there are at least two. Then one machine may die.', 'good l>f; note f in sync', 'mood l dead; crown f; big acks = all, min in-sync = 2'],
        ['Readers keep their own position. A slow reader is its own problem, not the broker’s. ^ But careful: old data is deleted after some days, read or not. ^ And a producer that repeats itself? A number for each message removes the doubles.', 'mood l ok; uncrown f; send l>c; send l>d; mood d sleep', 'big Alert on lag before data expires', 'send p>l 7; @.7 bad p>l 7; big Sequence number per producer'],
      ], won: 'Design two. A file you only append to.' },
    { t: 'An object store, like S3', piece: 's3', set: 'u user -5.6 0 Client; m db -1.6 -2.2 Metadata: key → where; a server.blue 3 -3 Disk 1; b server.pink 5.6 0 Disk 2; c server.teal 3 3 Disk 3; a2 gear -1.6 2.4 Checker', show: 'u m a b c',
      beats: [
        ['Keep two things apart: where is it, and what is in it. ^ The metadata is a table: key, and place. The data lies in huge files, and never changes.', 'pulse m; @.6 pulse b', 'send u>m; @1 good m>u disk 2'],
        ['First write the data, then the metadata. Never the other way round. ^ Pieces are spread over zones with erasure coding: ten pieces of data plus four extra, and any four may be lost.', 'send u>a; send u>b; send u>c; @1.4 good u>m; big Data first, then metadata', 'mood b dead; big 10 + 4 pieces, any 4 may be lost'],
        ['Disks forget silently. A bit flips after three years. ^ So checksums are verified all the time, and broken pieces rebuilt. ^ Small objects are packed together into large files. And deleting is a mark first, and space later.', 'mood b wow; note b bit rot', 'show a2; send a2>c; @.6 good a2>b repair; @1.4 mood b happy; @1.4 note b', 'big Mark now, free space later'],
      ], won: 'Design three. Place here, content there, and constant checking.' },
    { t: 'A lock service', piece: 'lock', set: 'a worker.blue -5 -1.8 A, owner; b worker.pink -5 2.4 B, waiting; s lock 0 0 3 or 5 nodes; r bucket 5 0 Resource', show: '*', sky: 'dusk',
      beats: [
        ['A small group of three or five nodes agrees by majority. ^ A lock belongs to a session with a heartbeat. No heartbeat, no lock.', 'pulse s; big Consensus group', 'good a>s; send a>s alive; mood a sleep; @1.4 good s>b yours; big Session + heartbeat'],
        ['And each lock comes with a number that only grows. ^ The sleeper wakes up, and tries to write with the old number. Refused.', 'note a no. 33; note b no. 34; good b>r 34', 'mood a ok; bad a>r 33; big Fencing token'],
        ['A thousand are waiting for the same lock? Do not wake all of them. ^ Each one watches only the one in front of it. ^ And the smaller half of a split network must not give out locks.', 'big Thundering herd', 'big Watch only your predecessor', 'big Minority: no locks; mood s happy'],
      ], won: 'Design four. A majority, a session, and a number.' },
    { t: 'A CDN', piece: 'cdn', set: 'u crowd -5.6 0 Users; e cdn -1.8 0 Edge; s shield 2 0 Regional shield; o bucket 5.6 0 Origin', show: '*', sky: 'mint',
      beats: [
        ['Users land at the nearest edge, by {DNS|D N S} or anycast. ^ Edge does not have it? Then the regional shield. And only then the origin. ^ Inside one location, consistent hashing decides which server keeps the file.', 'good u>e', 'send e>s>o; big Edge → shield → origin', 'big One owner per file inside a location'],
        ['A thousand miss the same file at once? One request goes through, and the others wait. ^ Big videos are kept in pieces. ^ Origin dead? Give out the old copy. Better than nothing.', 'flood u>e 16; @1 send e>s 1×; big Coalesce misses', 'big Range requests: pieces', 'mood o dead; good e>u old copy; big Serve stale'],
        ['The most dangerous mistake: a wrong cache key. ^ Then one customer sees the account page of another.', 'mood u wow; shake', 'big Private pages: never in the shared cache'],
      ], won: 'Design five. Near, then regional, then home.' },
    { t: 'An online judge', piece: 'judge', set: 'u laptop -5.6 0 Your code; q queue -2 0 Queue; b box 2 0 Sandbox; t doc 5.6 -2 Tests; s medal 5.6 2.4 Result', show: '*',
      beats: [
        ['LeetCode: run code from strangers, safely. ^ The submission goes into a queue. ^ A worker starts a closed box: no network, and hard limits for time, memory and processes.', '', 'send u>q', 'send q>b; note b no network, 2 s, 256 MB'],
        ['It runs against the tests, ^ and you see the result a moment later. The browser simply asks for it.', 'send t>b; @1 send b>s', 'good s>u accepted!; mood u happy; confetti'],
        ['An endless loop? The limit ends it. ^ A program that copies itself a million times? The limit on processes. ^ And after each run, the box is thrown away. Before a contest, start many workers in advance.', 'bad u>b while true', 'boom b; big Fork bomb: process limit', 'big New sandbox for every run'],
      ], won: 'Design six. A queue, and a box that nobody can leave.' },
    { t: 'A search engine for posts', piece: 'search', set: 'd db -5.6 0 Posts; k log -2.4 0 Changes; i gear 0.6 0 Indexer; s book.blue 4 -2.4 Shard 1; t book.pink 4 2.4 Shard 2; u user 6.8 0 Search', show: '*', sky: 'mint',
      beats: [
        ['The core is the inverted index: for each word, a list of posts. ^ Each new post flows through a log into the index. ^ Fresh ones sit in a small part in memory, so you can find them within seconds.', 'pulse s; pulse t', 'send d>k>i; @1.4 send i>s; send i>t', 'big Small in-memory segment = fresh'],
        ['A search asks all shards. Each one gives its best, then we merge, and rank again. ^ Deleted and private posts are filtered at the very end.', 'send u>s; send u>t; @1 good s>u top 10; @1 good t>u top 10', 'big Filter deleted + private last'],
        ['The index is broken? ^ Build a new one next to it from the posts, and then switch over.', 'mood s dead; mood t dead', 'mood s ok; mood t ok; good d>k>i; big Rebuild beside it, then switch'],
      ], won: 'Design seven. Words to posts, filled from a log.' },
  ],
  finale: [
    ['Do you notice? The same few ideas come back, again and again. ^ Append only: the log, and the object store. ^ A ring: the cache, and the CDN.', '', 'glow kafka green; glow s3 green; send kafka>s3; big Append-only', 'glow cache green; glow cdn green; send cache>cdn; big Consistent hashing'],
    ['Majority and numbers: the lock service. ^ A queue and a box: the judge. ^ A copy fed by a log: the search engine.', 'glow lock green; pulse lock; big Majority + token', 'glow judge green; pulse judge; big Queue + sandbox', 'glow search green; send kafka>search; big Derived copy'],
    ['So for a new question, do not search your memory for a picture. ^ Ask which of these ideas it needs.', '', 'big Which ideas does it need?; mood * happy; confetti'],
  ],
  outro: 'Those were the systems below the surface. Next, the ones in your pocket: social and media.',
};
