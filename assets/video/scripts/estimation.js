export default {
  id: 'estimation', title: 'Back-of-the-envelope estimation', tag: 'Right within a factor of 3 is right',
  board: [['why', 'scale', 'Why estimate'], ['lat', 'rocket', 'How fast'], ['size', 'box', 'How big'], ['time', 'clock', '100,000 seconds'], ['box', 'server', 'One machine'], ['form', 'book', 'Four formulas'], ['ex', 'phone', 'Twitter, live'], ['say', 'flag', 'Say the result']],
  intro: [
    ['One database, or fifty? Does it fit into memory? You can answer that in three minutes, in your head.', ''],
    ['You only need a handful of numbers, and the courage to round. Let us collect them.', 'pulse lat; @.6 pulse size; @1.2 pulse time; @1.8 pulse form'],
  ],
  chapters: [
    { t: 'Why estimate at all?', piece: 'why', set: 'a db -4 0 One is enough; b db.pink 2 -2.4 Shard 1; c db.pink 4.6 0 Shard 2; d db.pink 2 2.4 Shard 3', show: '*',
      beats: [
        ['An estimate is there to decide something. ^ Two thousand reads a second? One database is enough. ^ Two hundred thousand writes a second? You need many.', '', 'glow a green; mood a happy; big 2,000/s', 'glow a off; mood a sad; glow b green; glow c green; glow d green; big 200,000/s'],
        ['Whether it is one hundred and ninety, or two hundred and ten, does not matter. ^ Right within a factor of three is right. ^ So round hard: eighty-six thousand is a hundred thousand.', 'mood a ok', 'big Within 3× = good enough', 'big 86,400 ≈ 100,000'],
      ], won: 'Piece one. Estimate to decide, not to calculate.' },
    { t: 'How fast are things?', piece: 'lat', set: 'b bars 0 0 6 Not to scale: each step is far bigger', show: '*', sky: 'mint',
      beats: [
        ['Memory answers in a hundred nanoseconds. ^ An SSD needs a thousand times longer: a hundred microseconds. ^ A call inside the data centre: half a millisecond.', 'names b RAM, SSD, network, query, disk, ocean; bars b 1 0 0 0 0 0', 'bars b 1 2.6 0 0 0 0', 'bars b 1 2.6 4 0 0 0'],
        ['A simple database query: a few milliseconds. ^ An old spinning disk: ten milliseconds for each jump. ^ Across the ocean: about two hundred milliseconds. That is the speed of light, and no money can fix it.', 'bars b 1 2.6 4 5.4 0 0', 'bars b 1 2.6 4 5.4 6.6 0', 'bars b 1 2.6 4 5.4 6.6 10; barcolor b 5 red; big ~200 ms: speed of light'],
        ['Now stretch it. If memory took one second, ^ the SSD would take a quarter of an hour, ^ and the ocean about three weeks. That is why we cache, and move data close to people.', 'big If RAM took 1 second …', 'big … SSD: 17 minutes', 'big … ocean: 3 weeks'],
      ], won: 'Piece two. Memory, disk, network, ocean: each one is a big step.' },
    { t: 'How big are things?', piece: 'size', set: 'a doc -6 0 Post: 1 KB; b photo -3 0 Photo: 1 MB; c video 0 0 Film hour: 2 GB; d server 3 0 Big SSD: some TB; e bucket 6 0 Object store: PB', show: 'a',
      beats: [
        ['A short post with its details: one kilobyte. ^ A photo: about one megabyte, a thousand times more. ^ An hour of HD video: some gigabytes. A thousand times more again.', '', 'show b; pulse b; big × 1,000', 'show c; pulse c; big × 1,000'],
        ['One large disk: a few terabytes. ^ And if you ever say petabyte, the next word is object store.', 'show d; pulse d; big Terabyte', 'show e; pulse e; big Petabyte → object store'],
        ['A useful trick: a million times one kilobyte is a gigabyte. ^ A billion times one kilobyte is a terabyte. ^ Just add up the zeros.', 'big 10⁶ × 1 KB = 1 GB', 'big 10⁹ × 1 KB = 1 TB', 'big Add up the zeros; mood * happy'],
      ], won: 'Piece three. Post, photo, film: a thousand, and a thousand again.' },
    { t: 'The magic number of seconds', piece: 'time', set: 'c clock -4.6 0 One day; g grid 1.8 0 4x2x2.8', show: 'c',
      beats: [
        ['A day has eighty-six thousand four hundred seconds. ^ Say: a hundred thousand. Ten to the power of five.', 'big 24 × 60 × 60 = 86,400', 'big 1 day ≈ 10⁵ seconds'],
        ['So one million per day is about twelve per second. That is nothing! ^ One hundred million: twelve hundred. ^ One billion per day: twelve thousand per second. Now it gets interesting.', 'show g; row g 0 .purple per day, per second; row g 1 1 million, 12; big ', 'row g 2 100 million, 1200', 'row g 3 .yellow 1 billion, 12000; mood c wow'],
        ['And people sleep. In the evening it is two to five times more than the average. ^ Always plan for the peak.', 'sky night; big Peak = 2 to 5 × average', 'mood c happy'],
      ], won: 'Piece four. A million a day is only twelve a second.' },
    { t: 'What one machine can do', piece: 'box', set: 'a server -5.4 0 App server; d db -1.8 0 SQL database; r cache 1.8 0 Redis; k log 5.4 0 Kafka broker', show: '*', sky: 'mint',
      beats: [
        ['Rough numbers for one decent machine. Always say roughly. ^ An app server: one to ten thousand simple requests a second. ^ A database: ten to fifty thousand simple reads, but only one to ten thousand writes.', '', 'pulse a; note a 1k–10k/s', 'pulse d; note d reads 10k–50k/s; @1.6 note d writes 1k–10k/s'],
        ['Redis: about a hundred thousand operations. ^ One Kafka broker: hundreds of megabytes a second. ^ And one server can hold a hundred thousand sleeping WebSockets, or more.', 'pulse r; note r ~100k/s', 'pulse k; note k 100s of MB/s', 'note a 100k+ idle sockets'],
        ['And a relational database starts to hurt at a few terabytes. ^ Now compare your number with these, and you know how many machines you need.', 'size d 1.3; mood d sad; note d a few TB', 'size d 1; mood d ok; big Your number ÷ one machine'],
      ], won: 'Piece five. Know one machine, then divide.' },
    { t: 'Four formulas, plus two', piece: 'form', set: 'g grid 0 0 6x2x4', show: '*',
      beats: [
        ['Requests per second: users, times actions, divided by the seconds of a day. ^ Peak: times two to five. ^ Storage: items per day, times size, times days, times copies. ^ Bandwidth: requests times response size, times eight for bits.', 'row g 0 .blue QPS, users × actions ÷ 10⁵', 'row g 1 .blue Peak, QPS × 2 to 5', 'row g 2 .teal Storage, items × size × days × copies', 'row g 3 .teal Bandwidth, QPS × size × 8'],
        ['Two that people forget. Cache size: keep the hot twenty percent, and you often answer eighty percent from it. ^ And Little’s law: work in progress is arrivals times duration.', 'row g 4 .orange Cache, 20% of a day’s reads', 'row g 5 .pink In progress, arrivals × duration'],
        ['A thousand requests a second, two hundred milliseconds each: two hundred in progress. ^ So you need two hundred threads. ^ If the database gets twice as slow, you suddenly need four hundred.', 'big 1,000/s × 0.2 s = 200', 'big 200 threads', 'big Twice as slow = 400!; shake'],
      ], won: 'Piece six. Six short lines, and no calculator.' },
    { t: 'Twitter, live', piece: 'ex', set: 'u crowd -5.4 0.4 200 million a day; g grid 1.6 0 5x2x3.4', show: 'u',
      beats: [
        ['Let us do it. Two hundred million people every day. ^ Each reads the feed ten times: two billion reads a day. ^ That is about twenty-four thousand a second. At the peak, say, seventy thousand.', '', 'show g; row g 0 .blue feeds per day, 200M × 10 = 2 billion', 'row g 1 .blue reads per second, ~24k → peak ~70k'],
        ['One in five writes a post: forty million a day. ^ Only about five hundred a second.', 'row g 2 .pink posts per day, 40 million', 'row g 3 .pink writes per second, ~500'],
        ['Storage: forty million times one kilobyte is forty gigabytes a day. ^ In five years, about seventy terabytes, and times three for the copies. ^ With photos, it would be a thousand times more.', 'row g 4 .teal text per day, 40 GB', 'cell g 4,0 5 years; cell g 4,1 ~70 TB × 3 copies', 'big Photos: × 1,000 → object store'],
        ['And now what does that tell us? ^ Fifty times more reads than writes: precompute and cache the feeds. ^ Seventy terabytes: shard the posts.', 'big So what?', 'big 50 : 1 → cache the feeds; tint g 1,* yellow', 'big 70 TB → shard the posts; tint g 4,* yellow; mood u happy'],
      ], won: 'Piece seven. Three minutes, and the design draws itself.' },
    { t: 'Say the result', piece: 'say', set: 'g grid 0 0 6x2x4', show: '*',
      beats: [
        ['Turn every number into a sentence. ^ Under a thousand a second, under a terabyte: one database and a replica. No sharding! ^ Over ten thousand repeated reads: a cache.', '', 'row g 0 .green under 1k/s and 1 TB, one primary + replica', 'row g 1 .blue 10k+ reads/s, cache + replicas'],
        ['Over ten thousand writes: shard, or use a store that appends. ^ Pictures or video: object store and CDN. ^ Peaks of ten times: a queue.', 'row g 2 .purple 10k+ writes/s, shard or LSM store', 'row g 3 .teal images or video, object store + CDN', 'row g 4 .orange peak 10 × average, queue'],
        ['And the nicest one: it fits into a hundred gigabytes? ^ Then it fits into the memory of one machine. That makes everything simpler.', 'row g 5 .yellow fits in 100 GB, memory of one machine', 'big Fits in memory = simple!; confetti'],
      ], won: 'Piece eight. A number, then the word so, then a decision.' },
  ],
  finale: [
    ['The whole routine. ^ You estimate, because you need a decision.', '', 'glow why green; pulse why'],
    ['You know how fast things are, ^ how big they are, ^ and that a day has a hundred thousand seconds.', 'send why>lat; glow lat green', 'send lat>size; glow size green', 'send size>time; glow time green'],
    ['You know what one machine can do. ^ You put it into a formula, ^ do it for real, ^ and say what follows from it.', 'send time>box; glow box green', 'send box>form; glow form green', 'send form>ex; glow ex green', 'send ex>say; glow say green'],
    ['Three minutes, not ten. ^ And if they say: assume it is big, take one number, and move on.', '', 'big 3 minutes, 1 decision; mood * happy; confetti'],
  ],
  outro: 'That was estimation. Now you know how big it is. Next: which tool fits? What to use when.',
};
