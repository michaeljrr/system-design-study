export default {
  id: 'url-shortener', title: 'Design a URL shortener', tag: 'Long link in, seven characters out',
  board: [['need', 'search', 'What we need'], ['num', 'coin', 'Numbers'], ['write', 'book', 'Making a link'], ['code', 'key', 'The code'], ['read', 'rocket', 'Fast redirects'], ['stats', 'screen', '301, 302, clicks'], ['edge', 'bug', 'Edge cases'], ['world', 'globe', 'Many regions']],
  intro: [
    ['A very long link goes in. Seven characters come out. Everyone who opens them lands in the right place.', ''],
    ['It is the most common warm-up question. Easy to start, and surprisingly deep. We build it piece by piece.', 'pulse need; @.6 pulse code; @1.2 pulse read'],
  ],
  chapters: [
    { t: 'What we need', piece: 'need', set: 'u user -4.8 0 You; s sign 1.6 -1.2 Create a short link / Redirect; x sign.gray 1.6 2.6 Later: accounts, analytics', show: 'u',
      beats: [
        ['Two features only: create a short link, and redirect everybody who opens it. ^ Accounts and big analytics we leave out, and we say so.', 'show s; good u>s', 'show x'],
        ['How well must it work? Redirects in under a hundred milliseconds. ^ And almost never down. If we are dead, links on other people’s websites are dead, too. ^ And a code is never used twice.', 'big Redirect < 100 ms', 'mood u wow; big Very available', 'big Codes are unique, for ever; mood u ok'],
        ['One clever question: do you need click statistics? ^ It changes the design, as you will see.', 'say u Click statistics?', 'say u ; big This decides 301 or 302'],
      ], won: 'Piece one. Two features, and one question that matters.' },
    { t: 'The numbers', piece: 'num', set: 'b bars -3 0 2 Per second; g grid 3.2 0 3x2x2.6', show: '*', sky: 'mint',
      beats: [
        ['A hundred million new links a month: that is only forty per second. ^ But each one is read about a hundred times. Four thousand reads a second, and twenty thousand at the peak.', 'names b create, open; bars b 1 0; row g 0 .pink create, ~40/s', 'bars b 1 10; row g 1 .blue open, 4k → 20k/s'],
        ['Five years, five hundred bytes each: about three terabytes. ^ So: writing is trivial, reading belongs into a cache, and the data nearly fits on one machine.', 'row g 2 .teal 5 years, ~3 TB', 'big Few writes, many reads → cache'],
      ], won: 'Piece two. Forty writes, thousands of reads. It is a reading problem.' },
    { t: 'Making a link', piece: 'write', set: 'u user -5.4 0 You; a server -1.2 0 App; d db 3.4 0 code → long link; t grid 3.2 4.2 1x3x1.9', show: 'u a',
      beats: [
        ['You send the long link to the app. ^ The app makes a new code, and saves both: the code, and where it leads. ^ Then you get the short link back.', 'send u>a long link', 'show d; good a>d aZ3k9Q1', 'good a>u /aZ3k9Q1; mood u happy'],
        ['There is only one question we ever ask the database: give me the link for this code. ^ So a simple key-value store is enough, or a sharded SQL database. The code is the key.', 'show t; row t 0 .teal code, long link, expires', 'big Only “get by key”'],
      ], won: 'Piece three. One table, one key, one question.' },
    { t: 'Where does the code come from?', piece: 'code', set: 'c clock.purple -5 0.4 Counter; g grid 1.4 0 3x4x1.8', show: 'g', sky: 'dusk',
      beats: [
        ['Idea one: hash the long link, and take seven characters. ^ But two links can get the same ones. So you must check on every write.', 'row g 0 .blue hash, 9f3, a21, …', 'tint g 0,* red; big Collisions!; shake'],
        ['Idea two: just count. One, two, three. A number is never given twice. ^ And write it with sixty-two characters: digits, small and capital letters. That is {base 62|base sixty two}. ^ Seven of them give three and a half trillion codes. Enough!', 'show c; row g 0 .green 1, 2, 3, 4; big A counter never collides', 'row g 1 .teal 125, →, 2 × 62 + 1, 21; big Base 62: 0–9 a–z A–Z', 'big 62⁷ ≈ 3.5 trillion'],
        ['But if every server asks one counter, it becomes a bottleneck. ^ So each server takes a block of a thousand numbers, and works alone for a while. ^ A server dies? Some numbers are lost. Nobody cares.', 'mood c wow', 'row g 0 .green server A, 1–1000, , ; row g 1 .pink server B, 1001–2000, , ; row g 2 .orange server C, 2001–3000, , ; big Blocks of 1,000; mood c happy', 'tint g 1,* gray; big Lost numbers do not matter'],
        ['One flaw: people can guess the next code. ^ So scramble the number with a function that can be reversed. Still unique, but no longer in order.', 'big 21, 22, 23 … guessable', 'big Scramble: unique, not guessable; tint g 1,* pink'],
      ], won: 'Piece four. Count in blocks, write in base 62, and scramble.' },
    { t: 'Fast redirects', piece: 'read', set: 'u crowd -5.8 0 Everybody; n cdn -2.8 0 CDN edge; a server 0.4 0 App; c cache 3.4 -2 Cache; d db 3.6 2.4 Database', show: 'u a d',
      beats: [
        ['Somebody opens the short link. The app looks it up, ^ and answers: please go there. That is a redirect.', 'send u>a>d aZ3k9Q1', 'good d>a>u 302 → long link'],
        ['Twenty percent of the links get most of the clicks. So put a cache in front. ^ And even closer to people: answer right at the edge of the CDN.', 'show c; good a>c; @1 good c>a>u; big Cache-aside', 'show n; good u>n; @.8 good n>u; big Answer at the edge'],
        ['The best part: a link never changes. ^ So the hardest problem of caching, old data, hardly exists here. Only deleting and blocking must reach the cache.', 'mood * happy; big Links never change', 'send a>c delete; send a>n delete'],
      ], won: 'Piece five. What never changes is a dream to cache.' },
    { t: '301, 302, and the clicks', piece: 'stats', set: 'b laptop -5.2 0 Browser; a server -0.8 0 App; q queue 3 0 Queue; s screen 6.2 0 Statistics', show: 'b a',
      beats: [
        ['Now the clever question from the beginning. ^ {301|three oh one} means: moved for ever. The browser remembers it, and never asks again. Less load for us, but we do not see the clicks. ^ {302|three oh two} means: for now. It asks every time, so we can count, change and block.', '', 'good a>b 301; note b remembers; big 301: permanent', 'note b ; send b>a; @.7 good a>b 302; @1.6 send b>a; @2.3 good a>b 302; big 302: asks every time'],
        ['For the statistics, do not make people wait. ^ Answer first, and drop an event into a queue. A stream job adds them up per minute. ^ If the queue is down, we lose some counts, but never a redirect.', '', 'show q s; good a>b; @.4 send a>q>s click', 'mood q dead; good a>b; big Never lose a redirect'],
      ], won: 'Piece six. 302 to count, and count in the background.' },
    { t: 'Edge cases', piece: 'edge', set: 'u user -5 0 User; x skull -5 3.6 Attacker; a server 0 0 App; d db 4.8 0 Database', show: 'u a d', sky: 'dusk',
      beats: [
        ['Two people want the same nice name at once. ^ Insert it with a unique key. One wins, the other gets a conflict.', 'say u /party !', 'good a>d /party; @.9 bad a>d /party; big Unique key: one wins'],
        ['Somebody tries all codes, one by one. ^ Our codes are scrambled, and too many misses from one address get blocked. ^ And unknown codes? Remember the not found for a while.', 'show x; flood x>a 14', 'bad x>a 429; big Rate-limit the 404s', 'big Cache “not found” briefly'],
        ['A link leads to malware? Check it when it is created, and again later. ^ A link that points to ourselves? Reject it, or it runs in circles. ^ And an expired one gets the answer: gone.', 'bad x>a #bug; big Blocklist + warning page', 'big No links to our own domain', 'big 410 Gone'],
      ], won: 'Piece seven. Guessers, bad links, circles, and the end of life.' },
    { t: 'Many regions', piece: 'world', set: 'g globe 0 0 World; a server.blue -4.8 -1 Europe: 1 – 1 bn; b server.pink 4.8 -1 Asia: 1 bn – 2 bn', show: '*', sky: 'mint',
      beats: [
        ['Could it run all over the world? Yes, and easily, because records never change. ^ Each region gets its own range of numbers. So both can create links, without asking each other. ^ Then they copy the links across, a little later.', '', 'pulse a; pulse b; big Own number ranges', 'good a>b copies; good b>a copies'],
        ['And if a brand new link has not arrived yet? ^ Ask the home region first, before you say: not found.', 'note b not here yet?', 'send b>a>b; big Ask home before a 404; mood b happy'],
      ], won: 'Piece eight. No shared counter, no conflicts, many regions.' },
  ],
  finale: [
    ['The whole design in one minute. ^ We need two features, ^ and the numbers say: this is all about reading.', '', 'glow need green; pulse need', 'send need>num; glow num green'],
    ['Creating writes one row. ^ The code comes from counter blocks, in base sixty-two, scrambled.', 'send num>write; glow write green', 'send write>code; glow code green'],
    ['Reading goes through the CDN and the cache. ^ A 302 lets us count, through a queue.', 'send code>read; glow read green', 'send read>stats; glow stats green'],
    ['We fight guessers and bad links, ^ and every region has its own numbers. ^ The hard parts to talk about: the distributed counter, viral links, and abuse.', 'send stats>edge; glow edge green', 'send edge>world; glow world green', 'big Counter · viral links · abuse; mood * happy; confetti'],
  ],
  outro: 'Your first full design! Next: a tiny system with very sharp questions. The rate limiter.',
};
