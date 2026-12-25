export default {
  id: 'web-crawler', title: 'Design a web crawler', tag: 'Read the whole internet, politely',
  board: [['need', 'search', 'What we need'], ['loop', 'gear', 'The loop'], ['polite', 'hand', 'Politeness'], ['seen', 'filter', 'Seen before?'], ['shard', 'server', 'Many machines'], ['again', 'clock', 'Coming back'], ['trap', 'bug', 'Traps'], ['edge', 'skull', 'Edge cases']],
  intro: [
    ['Start with one page. Follow every link. And then every link on those pages. Soon, you have the whole internet.', ''],
    ['It sounds like ten lines of code. But the internet fights back: traps, circles, and angry servers. Eight pieces.', 'pulse loop; @.8 pulse polite; @1.6 pulse trap'],
  ],
  chapters: [
    { t: 'What we need', piece: 'need', set: 'c worker -4.6 0 Crawler; w globe 0 0 The web; s bucket 4.6 0 Page store', show: '*',
      beats: [
        ['One billion pages a month. Fetch them, store them, follow their links, and come back later. ^ Never overload a website, and survive every crash.', 'send c>w; @1 good w>s', 'big Polite · robust · restartable'],
        ['That is four hundred pages per second. ^ Five hundred kilobytes each: five hundred terabytes a month. ^ Each fetch is mostly waiting. So a few machines with many open connections are enough. The computing is not the hard part.', 'big ~400 pages/s', 'big 500 TB a month', 'mood c happy; big Mostly waiting → async I/O'],
      ], won: 'Piece one. Not much computing, but a lot of manners.' },
    { t: 'The loop', piece: 'loop', set: 'f queue -5.4 -1.6 Frontier; d worker -1.8 -1.6 Fetcher; s bucket 1.8 -1.6 Store; p gear 5.2 -0.6 Parser; x filter 0 2.8 Seen before?', show: 'f d', sky: 'mint',
      beats: [
        ['The frontier is a list of pages we still want to visit. ^ A fetcher takes one, and downloads it. ^ The page goes into the store.', 'note f a.com, b.org', 'send f>d a.com', 'show s; good d>s #doc'],
        ['A parser reads it, and finds new links. ^ A filter throws away those we already know. ^ And the new ones go back into the frontier. That is the whole loop.', 'show p; send s>p; @1 note p 12 links', 'show x; send p>x', 'good x>f 3 new; big Fetch → store → parse → filter → repeat'],
        ['When may we cross an address off the list? Only when the page is stored. ^ If a fetcher dies before that, the address becomes free again.', 'mood d dead; boom d', 'mood d ok; good f>d a.com again; big Done = stored'],
      ], won: 'Piece two. A circle that feeds itself.' },
    { t: 'Politeness', piece: 'polite', set: 'c worker -5.2 0 Fetchers; g grid -0.8 0 3x4x1.2 One queue per host; a house.blue 3.6 -3.4 a.com; b house.pink 6 0.2 b.org; d house.teal 3.6 3.8 c.net', show: 'c a b d',
      beats: [
        ['Four hundred requests per second to one small website? That is an attack. ^ So the rule is: one request at a time for each site, and then a pause.', 'flood c>a 18; mood a dead; shake', 'mood a ok; good c>a; big One at a time per host'],
        ['For that, each host gets its own queue. ^ And a list says when each host may be asked again. Fetchers always take the next one that is ready.', 'show g; row g 0 .blue a1, a2, a3, a4; row g 1 .pink b1, b2, , ; row g 2 .teal c1, c2, c3, ', 'note a in 3 s; note b now!; note d in 7 s; good c>b'],
        ['Is a site slow? Then wait longer: about ten times its last answer. ^ And read the file robots dot t x t first. It says what we may not visit.', 'mood d sleep; note d in 40 s; big Pause ≈ 10 × answer time', 'big robots.txt; mood * happy'],
        ['In front of it, a second set of queues sorts by importance. ^ So front queues decide what, and back queues decide when.', 'big Front queues: importance', 'big Back queues: politeness'],
      ], won: 'Piece three. One guest per house, with a pause after each visit.' },
    { t: 'Have we seen it?', piece: 'seen', set: 'l doc -5 0 New link; f filter 0 0 Bloom filter, 12 GB; d db 0 3.8 Exact list; q queue 5 0 Frontier', show: 'l f q', sky: 'mint',
      beats: [
        ['Ten billion addresses. Did we have this one? ^ First clean it: small letters, no tracking parts. So the same page has one name. ^ Then ask a Bloom filter. Twelve gigabytes are enough for all of them.', '', 'big A.com/?utm=x → a.com', 'send l>f; big 10 bn × 10 bits = 12 GB'],
        ['It says: definitely new? Off to the frontier. ^ It says: maybe seen? One percent of the time, that is wrong, and we miss a page. ^ If that is too much, check the maybes in an exact list.', 'good f>q new', 'bad f>q maybe seen', 'show d; send f>d sure?; big Double-check the maybes'],
        ['And the same text under another address? Compare the content. ^ Exact copies by a hash, and almost equal ones with SimHash: similar texts get similar numbers.', 'big Same content, other URL', 'big Hash: equal · SimHash: similar'],
      ], won: 'Piece four. Clean the name, then ask the filter.' },
    { t: 'Many machines', piece: 'shard', set: 'l doc -5.2 0 wiki.org/cat; a worker.blue 1 -3 Machine 1; b worker.pink 3.8 0.2 Machine 2; c worker.teal 1 3.6 Machine 3', show: '*',
      beats: [
        ['How do we share the work? By the hash of the host. ^ So one machine takes care of all pages of one site. ^ Then it alone knows when that site may be asked again, and it can keep its address and its rules.', 'good l>b wiki.org', 'crown b; note b all of wiki.org', 'big Politeness needs one owner; mood b happy'],
        ['And a giant like Wikipedia? No problem. ^ Politeness limits it anyway.', 'mood b ok', 'big Big hosts are limited anyway'],
      ], won: 'Piece five. One owner for each site.' },
    { t: 'Coming back', piece: 'again', set: 'n doc.red -4.8 0 News page; o doc.gray 0 0 Old PDF; c worker 4.8 0 Crawler', show: '*', sky: 'mint',
      beats: [
        ['Pages change. News every hour, an old document never. ^ So learn it: did it change since our last visit? Then come sooner. No change? Come later.', 'pulse n; mood o sleep', 'note n every hour; note o once a year; big Learn the rhythm'],
        ['And ask politely: has it changed since Monday? ^ If not, the server answers with one short word, and sends nothing.', 'send c>o since Monday?', 'good o>c 304, no; big If-Modified-Since'],
      ], won: 'Piece six. Visit often where something happens.' },
    { t: 'Traps', piece: 'trap', set: 'c worker -4.8 0 Crawler; k clock 1 -2 Endless calendar; r ring.pink 5.2 -1 1.2; s server.gray 3.4 2.8 One byte per minute', show: 'c', sky: 'dusk',
      beats: [
        ['A calendar has a button: next month. And next month. And next month. For ever. ^ So limit the depth, and the pages per site, and notice patterns that repeat.', 'show k; send c>k 2027; @.6 send c>k 2028; @1.2 send c>k 9999; mood c wow', 'bad c>k; big Limits: depth, pages, URL length'],
        ['Links that lead in a circle? Stop after five to ten jumps. ^ A server that sends one byte per minute? Set a limit for the whole download, not only for the start.', 'show r; big Max 5–10 redirects', 'show s; slow s>c; mood c sleep; @1.6 bad s>c; big Total time limit; mood c ok'],
        ['A page of fifty gigabytes? Limit the size. ^ And a page that is empty without JavaScript? A real browser can open it, but costs ten to a hundred times more. Only where it is needed.', 'big Size limit', 'big Headless browser: 10–100× the cost'],
      ], won: 'Piece seven. Everything gets a limit: depth, time, size, jumps.' },
    { t: 'Edge cases', piece: 'edge', set: 'c worker -4.8 0 Crawler; r doc 0.4 -2 robots.txt; i lock 0.4 2.6 10.0.0.1; h house 5 0.2 10,000 tiny sites, 1 machine', show: 'c',
      beats: [
        ['The rules file cannot be loaded? ^ Not found means: everything is allowed. An error means: come back later.', 'show r; send c>r', 'big 404 → allowed · 5xx → later'],
        ['A link points to an address inside our own network! ^ Block it, or a stranger uses our crawler to spy on us.', 'show i; send c>i', 'bad c>i; big Block internal addresses (SSRF)'],
        ['Ten thousand tiny sites on one machine? ^ Then be polite per address, too, not only per name.', 'show h; flood c>h 16; mood h sad', 'good c>h; mood h happy; big Polite per IP and per host'],
      ], won: 'Piece eight. Mind the rules, your own house, and shared machines.' },
  ],
  finale: [
    ['One link travels around the board. ^ It waits in the frontier. ^ It is fetched, politely, one per site.', '', 'glow need green; send need>loop; glow loop green', 'send loop>polite; glow polite green'],
    ['New links are checked against everything we have seen, ^ and sent to the machine that owns the site.', 'send polite>seen; glow seen green', 'send seen>shard; glow shard green'],
    ['We come back when it is worth it, ^ and never fall into the same trap twice.', 'send shard>again; glow again green', 'send again>trap; glow trap green'],
    ['And we do not spy on ourselves. ^ Hard parts to offer: politeness, traps, and coming back.', 'send trap>edge; glow edge green', 'big Politeness · traps · re-crawling; mood * happy; confetti'],
  ],
  outro: 'That was the crawler. Next: files a thousand times bigger than web pages. A video platform.',
};
