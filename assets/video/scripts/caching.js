export default {
  id: 'caching', title: 'Caching', tag: 'Keep a copy close, and know how it can bite',
  board: [['copy', 'cache', 'Keep a copy'], ['aside', 'server', 'Cache-aside'], ['writes', 'doc', 'Write patterns'], ['race', 'clock', 'The stale race'], ['evict', 'trash', 'Eviction'], ['stampede', 'crowd', 'Stampede'], ['ghosts', 'ghost', 'Avalanche and ghosts'], ['hot', 'fire', 'Hot keys']],
  intro: [
    ['Every fast website you know has the same secret. It remembers answers, so it does not have to work them out again.', ''],
    ['Today we build a cache piece by piece. Eight small ideas, and at the end they click together into one system.', 'pulse copy; @.4 pulse writes; @.8 pulse evict; @1.2 pulse hot'],
  ],
  chapters: [
    {
      t: 'Keep a copy close', piece: 'copy',
      set: `u user -5.2 0 User; b laptop -2.6 0 Browser cache; c cdn 0 0 CDN; r cache 2.7 0 Redis; d db 5.4 0 Database`, show: 'u d',
      beats: [
        ['Meet our user, and a database that keeps its data on disk. ^ Every request travels the whole way, ^ and the database gets tired.', '', 'slow u>d GET profile', 'mood d sad; note d slow and busy'],
        ['So we put copies along the road. ^ First in the browser itself. ^ Then a CDN, a server near the user. ^ Then a shared memory store like Redis, right in front of the database.', '', 'show b', 'show c', 'show r; note d ; mood d ok'],
        ['Now a request stops at the first place that knows the answer. ^ Reading memory takes well under a millisecond. ^ Disk and long distances take many.', 'good u>b hit!; mood u happy', 'big Memory: microseconds; glow r green', 'big Disk or far away: milliseconds; glow d red; glow r off'],
        ['But every copy is also one more place where the answer can be old. ^ Keep that in mind. It is the price of every cache.', 'big ; glow d off; note b old?; note c old?; note r old?', 'mood b wow; mood c wow; mood r wow'],
      ],
      won: 'Piece one. Keep a copy, as close to the user as you can.',
    },
    {
      t: 'Cache-aside', piece: 'aside',
      set: `u user -5 0.6 User; s server -1.4 0.6 App; r cache 2.6 -1.4 Redis; d db 3.4 1.9 Database`, show: '*',
      beats: [
        ['Here is the pattern you will use most: cache-aside. The app is in charge. ^ It asks the cache first. ^ Sorry, never heard of it. That is a miss.', '', 'send u>s>r user 7?', 'say r Miss!; mood r sad'],
        ['So the app asks the database, ^ and then puts a copy in the cache, with an expiry time called a TTL.', 'send s>d>s user 7', 'good s>r copy, TTL 60 s; note r user 7'],
        ['The next request finds it straight away. ^ A hit! The database never even noticed.', 'mood r ok; send u>s>r user 7?', 'good r>s>u Ada; mood r happy; mood u happy; mood d sleep'],
        ['Why do we like this one? Only data that people really ask for is stored. ^ And if the cache dies, ^ the app can still go to the database. Slower, but alive.', 'glow r green', 'glow r off; mood r dead; note r down', 'mood d ok; slow s>d>s still works'],
        ['One warning about hit rates. ^ If hits drop from ninety-five to ninety percent, it looks small. ^ But misses went from five to ten. The database gets twice the work!', '', 'big Hit rate 95% → 90%', 'big Misses 5% → 10% = 2x database load; mood d wow; flood s>d 8'],
      ],
      won: 'Piece two. Ask the cache, on a miss ask the database, then fill the cache.',
    },
    {
      t: 'Four ways to write', piece: 'writes',
      set: `s server -4.4 0 App; r cache 0 -1.6 Cache; d db 4.4 0 Database`, show: '*',
      beats: [
        ['Reading was easy. Now something changes. Who gets told first? ^ With write-through, the app writes to the cache, and the cache writes to the database, before we say done. ^ Always fresh, but every write is slower.', '', 'big Write-through; good s>r>d price 12', 'note r always fresh; note s slower writes'],
        ['With write-back, the cache says done at once, ^ and saves to the database later, many changes in one go. ^ Very fast. But if the cache dies first, ^ those writes are gone.', 'big Write-back; note r ; note s ; good s>r done!', '@.3 slow r>d batch', 'glow r green; note r fast', 'glow r off; boom r; mood r dead; note r writes lost!'],
        ['That is fine for a view counter, and terrible for money. ^ With write-around, the app writes only to the database, so rarely read data never fills the cache.', 'say s Views? OK. Money? Never!', 'big Write-around; mood r sleep; note r ; good s>d'],
        ['The safe default? Write to the database, ^ then delete the key from the cache. ^ The next read loads the fresh value.', 'big Default: write, then delete; mood r ok; note r price 10; good s>d price 12', 'send s>r delete; @1 note r empty', 'good d>r price 12; @1 note r price 12; @1 mood r happy'],
      ],
      won: 'Piece three. Cache-aside, a TTL, and delete on write: that is your default answer.',
    },
    {
      t: 'The stale race', piece: 'race', sky: 'dusk',
      set: `a server.blue -5 -1.5 Reader; b server.pink -2.4 2 Writer; r cache 1.4 -1.5 Cache; d db 4.6 1.2 Database`, show: '*',
      beats: [
        ['Why delete, and not update? Watch two servers get in each other’s way. This is an interview favourite. ^ The value in the database is one. The cache is empty.', '', 'note d x = 1; note r empty'],
        ['The reader misses, and reads one from the database. ^ Then it pauses for a moment. ^ Meanwhile the writer changes the database to two, ^ and deletes the cache key.', 'send a>d>a x = 1', 'mood a sleep; note a holding x = 1', 'good b>d x = 2; @.9 note d x = 2', 'send b>r delete'],
        ['Now the reader wakes up, and stores its old one. ^ The database says two, the cache says one, and nobody notices.', 'mood a ok; bad a>r x = 1; @1 note r x = 1; note a', 'glow r red; glow d green; mood d wow'],
        ['It is rare, because the pause has to hit exactly the right moment. ^ A TTL limits how long the damage lasts. ^ If you need more, store a version number, and refuse to overwrite newer with older.', '', 'big TTL = the safety net; glow r yellow', 'big Or: compare versions; note r v2 beats v1; glow r green'],
      ],
      won: 'Piece four. Even good patterns race. A TTL heals it, versions prevent it.',
    },
    {
      t: 'Eviction', piece: 'evict',
      set: `g grid 0 -0.4 2x4x1.7 ; k block.yellow -5.2 0.8 E; t trash 5.2 0.5 Out`, show: 'g t',
      beats: [
        ['Memory is small, so the cache fills up. ^ Here are four slots, ^ ordered from most recently used on the left, to longest unused on the right.', '', 'row g 0 .teal A, B, C, D', 'row g 1 just now, 1 min, 5 min, 1 hour'],
        ['Somebody asks for C. ^ C jumps to the front. That is LRU, least recently used.', 'tint g 0,2 yellow', 'row g 0 .teal C, A, B, D; row g 1 just now, 1 min, 2 min, 1 hour; @.4 tint g 0,0 yellow'],
        ['Now E arrives, and there is no room. ^ D has waited longest, so D has to go. ^ E takes the front.', 'show k; tint g 0,0 teal', 'tint g 0,3 red; send g>t #block.red D; mood t happy', 'row g 0 .teal E, C, A, B; row g 1 just now, 1 min, 2 min, 3 min; @.3 tint g 0,0 yellow; hide k'],
        ['LRU is a good default. ^ LFU throws out the least often used, which protects steady favourites when someone scans everything once. ^ And careful: Redis by default evicts nothing. When it is full, writes simply fail. So set a policy.', 'big LRU: longest unused leaves', 'big LFU: least often used leaves', 'big Redis: set maxmemory-policy; mood t wow'],
      ],
      won: 'Piece five. When it is full, throw out what has waited longest.',
    },
    {
      t: 'The stampede', piece: 'stampede', sky: 'day',
      set: `c crowd -5 0 10,000 users; s server -1.6 0 App; r cache 1.2 -1.8 Cache; d db 4.8 0 Database; l lock 1.6 3.2 Lock`, show: 'c s r d',
      beats: [
        ['Now the famous disaster. One very popular key, ten thousand readers a second, all happily served by the cache. ^ Then its time is up. ^ It expires.', 'flood c>s>r 10', 'note r TTL: 0', 'mood r wow; note r expired!; sky storm'],
        ['Everybody misses at the same moment, ^ and everybody runs to the database with the same question. ^ This is a stampede.', '', 'flood c>s>d 20 same query', 'boom d; mood d dead; note d overloaded; big Cache stampede'],
        ['The fix: only one may fetch. ^ The first request takes a lock and goes to the database. ^ The others wait a moment, or get the slightly old value. ^ Then the cache is full again, and the crowd is happy.', 'sky day; big ; mood d ok; note d ; show l', 'glow l yellow; good s>l>d one query', 'note s others wait; flood c>s 6', 'good d>r fresh; note r fresh; note s ; mood r happy; mood c happy; glow l off'],
        ['Remember three words for this. ^ Single flight: one fetch for all. ^ Early refresh: renew the key before it expires. ^ And serve stale: old for a second beats down for a minute.', 'cam c s r d l', 'big 1. Single flight', 'big 2. Early refresh', 'big 3. Serve stale'],
      ],
      won: 'Piece six. One goes to the database, the rest wait.',
    },
    {
      t: 'Avalanche and ghosts', piece: 'ghosts',
      set: `s server -3 -0.6 App; r cache 0.6 -1.8 Cache; d db 4.6 -0.4 Database; b bug -5.6 1.8 Attacker; f filter -1.6 2.8 Bloom filter`, show: 's r d',
      beats: [
        ['A bigger brother of the stampede is the avalanche. ^ You loaded a million keys at midnight, all with a one hour TTL. ^ At one o’clock, they all expire together.', '', 'note r 1M keys, TTL 60 min', 'note r all gone!; mood r wow; flood s>d 14; mood d sad'],
        ['The cure is lovely and simple: add a little randomness. ^ Sixty minutes, plus or minus ten. Now they expire one by one.', 'big TTL = 60 min ± random', 'note r spread out; mood r happy; mood d ok; good s>d a few'],
        ['And then there are ghosts. ^ An attacker asks for users that do not exist. ^ The cache never has them, so every single question reaches the database. This is called penetration.', 'big ; note r', 'show b', 'flood b>s>r>d 10 user -1?; mood d sad'],
        ['Two answers. Cache the not found as well, for a short time. ^ Or put a Bloom filter in front. It knows for sure when something does not exist, ^ and sends the ghost home.', 'note r "not found", 30 s; mood r happy', 'show f; pulse f', 'bad b>f No such user; mood d happy; mood b sad'],
      ],
      won: 'Piece seven. Spread your expiry times, and remember what does not exist.',
    },
    {
      t: 'Hot keys', piece: 'hot', sky: 'dusk',
      set: `s server -4.4 0 App servers; b bars 0.6 0 4 Load per cache node; m cache.pink -6.8 2 Tiny local cache`, show: 's b',
      beats: [
        ['Last trap. We have four cache nodes, sharing the keys nicely. ^ Then a celebrity posts a photo. ^ One key lives on one node, and that node burns.', 'names b Node 1, Node 2, Node 3, Node 4; bars b 3 3 3 3', 'flood s>b 12 photo 99', 'bars b 2 10 2 2; barcolor b 1 red; big Hot key!; shake'],
        ['Adding nodes does not help, because the key still lives in one place. ^ So make copies of it: photo ninety-nine number one, number two, number three. ^ Each reader picks one at random, and the load spreads out.', '', 'big photo99#1 … photo99#4', 'bars b 4 4 4 4; barcolor b 1 blue; mood s happy'],
        ['Or keep it for a second or two in the memory of the app server itself. ^ Then most reads never leave the machine.', 'show m; big Local cache, 1 to 2 s', 'good m>s>m hit; bars b 1 1 1 1'],
      ],
      won: 'Piece eight. One key on fire? Copy it, or keep it local.',
    },
  ],
  finale: [
    ['And now look at the whole picture. ^ A request comes in, and we keep a copy close. ^ Cache-aside fills it, only with what people want.', '', 'glow copy green; pulse copy', 'send copy>aside read; glow aside green'],
    ['Writes go to the database and delete the key. ^ Races leave stale values, so the TTL cleans up. ^ Eviction makes room.', 'send aside>writes write; glow writes green', 'send writes>race stale?; glow race green', 'send race>evict full?; glow evict green'],
    ['And when the crowd arrives: single flight against the stampede, ^ random TTLs and a Bloom filter against avalanche and ghosts, ^ and copies for the hot keys.', 'send evict>stampede; glow stampede green', 'send stampede>ghosts; glow ghosts green', 'send ghosts>hot; glow hot green'],
    ['In the interview, always add this sentence. ^ If the cache goes down, the database gets all of its load. So I would run replicas, limit concurrent queries, and serve reduced results until it is warm again.', '', 'big What if the cache goes down?; mood * happy; confetti'],
  ],
  outro: 'That is caching: one piece of the big system design puzzle. Next, open the page below and try to explain each piece yourself.',
};
