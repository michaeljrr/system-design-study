export default {
  id: 'structures', title: 'Data structures for scale', tag: 'Small tricks for enormous numbers',
  board: [['bloom', 'filter', 'Bloom filter'], ['cms', 'screen', 'Count-Min Sketch'], ['hll', 'coin', 'HyperLogLog'], ['geo', 'pin', 'Geohash, quadtree'], ['inv', 'search', 'Inverted index'], ['trie', 'tree', 'Trie'], ['merkle', 'shield', 'Merkle tree'], ['zset', 'star', 'Sorted set']],
  intro: [
    ['Have I seen this before? How many different visitors? Who is near me? With billions of items, ordinary tables give up.', ''],
    ['But for each of these questions, someone found a small, clever trick. Here are eight, and the catch of each one.', 'pulse bloom; @.8 pulse geo; @1.6 pulse merkle'],
  ],
  chapters: [
    { t: 'The Bloom filter', piece: 'bloom', set: 'g grid 0.6 0 2x8x0.95; u user -5.6 0.6 cat?', show: 'g',
      beats: [
        ['Question: have I seen this? ^ Take a row of bits, all zero. ^ To add cat, hash it three times, and switch on three bits. ^ Then add dog, the same way.', '', 'row g 0 0, 0, 0, 0, 0, 0, 0, 0; row g 1 .gray 0, 1, 2, 3, 4, 5, 6, 7', 'big add cat → 1, 4, 6; cell g 0,1 .green 1; cell g 0,4 .green 1; cell g 0,6 .green 1', 'big add dog → 2, 4, 7; cell g 0,2 .teal 1; cell g 0,4 .teal 1; cell g 0,7 .teal 1'],
        ['Is cow in there? Its bits are zero, one and five. ^ Bit zero is off. So cow was definitely never added. No doubt at all.', 'show u; label u cow?; big cow → 0, 1, 5', 'tint g 0,0 red; big Definitely not!; mood u happy'],
        ['And fox? One, two and seven. ^ All on! But cat and dog switched them on. Fox was never here. ^ That is a false positive. So the answer is: definitely not, or maybe.', 'tint g 0,0 white; label u fox?; big fox → 1, 2, 7', 'tint g 0,1 yellow; tint g 0,2 yellow; tint g 0,7 yellow; mood u wow', 'big "Definitely not" or "maybe"'],
        ['About ten bits per item give one percent mistakes. ^ The catch: you cannot delete, because bits are shared. ^ You find it in crawlers, caches, and in every LSM database.', 'big ~10 bits per item = 1% wrong', 'big No deleting', 'big Crawler, cache, LSM files'],
      ], won: 'Piece one. A few bits that never say no by mistake.' },
    { t: 'Count-Min Sketch', piece: 'cms', set: 'g grid 0 0 3x6x1.3 3 hash functions', show: '*', sky: 'mint',
      beats: [
        ['Question: how often did I see this? ^ Take three rows of counters. Each row has its own hash function. ^ For every cat, add one in each row.', '', 'row g 0 0, 0, 0, 0, 0, 0; row g 1 0, 0, 0, 0, 0, 0; row g 2 0, 0, 0, 0, 0, 0', 'big cat, cat, cat; cell g 0,1 .blue 3; cell g 1,4 .blue 3; cell g 2,2 .blue 3'],
        ['Now two dogs come. In row one, they land on the same counter as cat. ^ That counter says five now, which is too much.', 'big dog, dog; cell g 0,1 .orange 5; cell g 1,0 .pink 2; cell g 2,5 .pink 2', 'tint g 0,1 red; big Collision!'],
        ['So how many cats? Look at all three, five, three, three, ^ and take the smallest. Three. Correct! ^ It can only count too much, never too little. ^ With a little list of the top hundred, you have your trending topics.', 'big 5, 3, 3', 'tint g 1,4 green; tint g 2,2 green; big min(5, 3, 3) = 3', 'big Never too low', 'big + a heap = trending'],
      ], won: 'Piece two. Several counters, and the smallest one tells the truth.' },
    { t: 'HyperLogLog', piece: 'hll', set: 'c coin -4.8 0 Flip a coin; g grid 1.4 0 3x2x3.2', show: '*',
      beats: [
        ['Question: how many different visitors? ^ Think of coins. If someone says: I threw ten heads in a row, ^ then they have probably tried about a thousand times.', '', 'mood c wow; row g 0 heads in a row, tries', 'row g 1 10, ~1000; tint g 1,* green'],
        ['Hash each visitor into random bits, and only remember the longest run of zeros. ^ The same visitor gives the same hash, so coming twice does not count twice. ^ Many small buckets and an average make it precise.', 'big hash(visitor) = 0000 0000 0010…', 'big Same visitor, same hash', 'big Many buckets, then average'],
        ['The result is almost unbelievable. Twelve kilobytes, for billions of visitors, with less than one percent error. ^ And you can merge them: thirty days become one month, and nobody is counted twice.', 'row g 2 12 KB, billions; tint g 2,* yellow; big ~0.8% error', 'big Merge days into months; mood c happy; confetti'],
        ['The catch: it cannot tell you who they were. ^ And if money depends on the number, count exactly.', 'big Cannot list them', 'big Billing? Count exactly'],
      ], won: 'Piece three. Remember only your luckiest streak.' },
    { t: 'Who is near me?', piece: 'geo', set: 'g grid 0 0 4x4x1.5; u user -5.4 0.6 You; c car 5.4 0.6 Cars', show: '*',
      beats: [
        ['Find the cars nearby. An index on latitude alone gives a whole strip around the globe. ^ So cut the map into cells, and give each cell a name. ^ That is a geohash: a longer name means a smaller cell.', 'row g 0 .red , , , ; row g 1 , , , ; row g 2 , , , ; row g 3 , , ,', 'row g 0 9q8a, 9q8b, 9q8c, 9q8d; row g 1 9q8e, 9q8f, 9q8g, 9q8h; row g 2 9q8j, 9q8k, 9q8m, 9q8n; row g 3 9q8p, 9q8q, 9q8r, 9q8s', 'big Longer prefix = smaller cell'],
        ['You are here. Neighbours mostly share the beginning of the name, so a normal index finds them. ^ But watch out: right behind the border, a car can be ten metres away, in another cell. ^ So always look at the eight neighbours as well.', 'tint g 1,1 green; good u>g', 'tint g 1,2 orange; send c>g 10 m away!; big The border problem', 'tint g 0,0 teal; tint g 0,1 teal; tint g 0,2 teal; tint g 1,0 teal; tint g 1,2 teal; tint g 2,0 teal; tint g 2,1 teal; tint g 2,2 teal; big Your cell + 8 neighbours'],
        ['A quadtree splits only where it is crowded: big squares in the desert, tiny ones downtown. ^ And H3 uses hexagons, because all neighbours of a hexagon are equally far away. Uber built it.', 'tint g *,* white; big Quadtree: split where it is crowded; cell g 1,1 .purple 4 in 1; cell g 1,2 .purple 4 in 1', 'big H3: hexagons, even neighbours; mood c happy'],
      ], won: 'Piece four. Name the cells, and never forget the neighbours.' },
    { t: 'The inverted index', piece: 'inv', set: 'a doc -5.4 -2 1: red fox; b doc -5.4 2.4 2: red car; g grid 0.6 -0.2 4x2x2; s search 5.4 0.4 Query', show: 'a b',
      beats: [
        ['Which pages contain the word red? Reading all of them takes for ever. ^ Turn it around, like the index at the end of a book: ^ for each word, a list of pages.', '', 'show g; row g 0 .purple word, pages', 'send a>g; send b>g; @1 row g 1 red, 1 and 2; @1 row g 2 fox, 1; @1 row g 3 car, 2'],
        ['Search for red fox: ^ take both lists, and see what they share. Page one.', 'show s; send s>g red fox; tint g 1,* yellow; tint g 2,* yellow', 'big {1, 2} ∩ {1} = 1; good g>s page 1; mood s happy'],
        ['Before that, clean the words: small letters, and running becomes run. ^ With many machines, each has some of the documents. Ask all, take ten from each, and merge. ^ And remember: the search index is a copy. It lags a little, and you must be able to rebuild it.', 'big Running → run', 'big Ask all shards, merge the top 10', 'big A copy, never the source of truth'],
      ], won: 'Piece five. Not pages with words, but words with pages.' },
    { t: 'The trie', piece: 'trie', set: 'r ball.purple 0 -3.6 ·; c ball.blue -2 -1.2 c; d ball.blue 2.6 -1.2 d; a ball.teal -3 1.2 ca; h ball.teal -0.8 1.2 ch; t ball.green -4 3.6 cat; x ball.green -2 3.6 car; o ball.teal 2.6 1.2 do; u user 5.8 1.2 types "ca"', show: 'r c d a h t x o',
      beats: [
        ['Question: which words start with these letters? ^ A trie is a tree of letters. ^ Words with the same beginning share the same path.', '', 'link r-c,r-d,c-a,c-h,a-t,a-x,d-o', 'glow c yellow; glow a yellow'],
        ['You type c, a. Follow the path, ^ and everything below is a suggestion: cat, and car.', 'show u; glow c off; glow a off; good r>c>a', 'glow t green; glow x green; good a>t; good a>x; mood u happy'],
        ['Do not search all words below at every key press. ^ Store the best suggestions right at the node. ^ Then the answer is one single step. More on that in the autocomplete video.', '', 'note a top: car, cat', 'big Top 10 stored at each node'],
      ], won: 'Piece six. Shared beginnings, shared paths.' },
    { t: 'The Merkle tree', piece: 'merkle', set: 'a block.purple -3.4 -3 root 9f; b block.blue -4.8 0 h 3c; c block.blue -2 0 h 71; d block.teal -4.8 3 A B; e block.teal -2 3 C D; p block.purple 3.4 -3 root 5e; q block.blue 2 0 h 3c; r block.blue 4.8 0 h e8; s block.teal 2 3 A B; t block.red 4.8 3 C X', show: '*', sky: 'dusk',
      beats: [
        ['Two copies with a billion rows each. Are they equal? ^ Do not compare everything. Hash the data, then hash the hashes, up to one single root. ^ Same root, same data. Done with one comparison!', '', 'link a-b,a-c,b-d,c-e,p-q,p-r,q-s,r-t', 'send a>p same?; big Compare the roots'],
        ['Here the roots differ. So go one step down. ^ The left side is equal. Skip it, with everything below. ^ The right side differs, ^ and there is the wrong row. Only that one is copied.', 'glow a red; glow p red', 'glow b green; glow q green; send b>q same', 'glow c red; glow r red', 'glow e yellow; glow t yellow; good e>t fix D; @1 label t C D'],
        ['Databases like Cassandra use it to repair copies. ^ And Git uses the same idea, to know what changed.', 'big Repair replicas', 'big Git works like this, too; confetti'],
      ], won: 'Piece seven. Compare one number, and walk down only where it differs.' },
    { t: 'Sorted sets', piece: 'zset', set: 'g grid -1.4 0 4x3x1.9 Leaderboard; u user 5 0.6 Zoe', show: '*',
      beats: [
        ['A leaderboard: who is on top, and what is my rank? ^ A table must count everybody above you, each time. ^ A Redis sorted set keeps them in order, all the time.', 'row g 0 .purple rank, name, score; row g 1 1, Ada, 950; row g 2 2, Bo, 900; row g 3 3, Zoe, 870', 'big ORDER BY … on 10M rows; mood u sad', 'big Sorted set: always in order; mood u ok'],
        ['Zoe wins a game, plus sixty. ^ She moves up at once. Adding a score, the top ten, my rank: each takes only a handful of steps. ^ Inside is a skip list: a sorted chain with express lanes.', 'good u>g +60', 'row g 2 .yellow 2, Zoe, 930; row g 3 3, Bo, 900; mood u happy', 'big Skip list: a chain with express lanes'],
        ['Ten million players fit into roughly one gigabyte. ^ Beyond one machine, split by score range, ^ or just say: you are in the top five percent.', 'big 10M players ≈ 1 GB', 'big Split by score range', 'big "Top 5%" is often enough'],
      ], won: 'Piece eight. Always sorted, so your rank is one short walk away.' },
  ],
  finale: [
    ['Eight questions, eight tools. ^ Seen it? Bloom filter. ^ How often? Count-Min Sketch. ^ How many different? HyperLogLog.', '', 'glow bloom green; pulse bloom', 'glow cms green; pulse cms', 'glow hll green; pulse hll'],
    ['What is near? Cells, and their neighbours. ^ Which pages have this word? Inverted index. ^ What starts like this? Trie.', 'glow geo green; pulse geo', 'glow inv green; pulse inv', 'glow trie green; pulse trie'],
    ['Where do two copies differ? Merkle tree. ^ And who is on top? Sorted set.', 'glow merkle green; pulse merkle', 'glow zset green; pulse zset'],
    ['When you name one in an interview, always add its catch. ^ That is what shows that you understand it.', '', 'big Name the tool, then name its catch; mood * happy; confetti'],
  ],
  outro: 'That was the magic box. You will meet these tricks again in the design videos: in the crawler, in ride hailing, and in autocomplete.',
};
