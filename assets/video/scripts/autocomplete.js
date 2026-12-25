export default {
  id: 'autocomplete', title: 'Design search autocomplete', tag: 'Ready before you finish typing',
  board: [['need', 'search', 'What we need'], ['trie', 'tree', 'From trie to table'], ['build', 'gear', 'Building it'], ['trend', 'fire', 'Trends'], ['serve', 'bolt', 'Serving it'], ['client', 'laptop', 'In the browser'], ['edge', 'bug', 'Edge cases']],
  intro: [
    ['You type s, y, s, and there it is: system design interview. Faster than you can think.', ''],
    ['How? The secret is almost disappointing: everything was computed long before you came. Seven pieces.', 'pulse build; @.8 pulse serve'],
  ],
  chapters: [
    { t: 'What we need', piece: 'need', set: 'u user -5 0 You; s search 0 0 sys|; g grid 5 0 3x1x2.8', show: 'u s',
      beats: [
        ['For every few letters: the ten best ways to go on, sorted by popularity. ^ In under a hundred milliseconds, with the network. Otherwise you have typed on already.', 'show g; row g 0 .green system design; row g 1 .teal systole; row g 2 .blue sysadmin', 'big p99 < 100 ms'],
        ['Five billion searches a day, and about five requests for each. ^ Almost three hundred thousand per second. Only reads. ^ And all useful beginnings together? About sixty gigabytes. They fit into memory!', 'flood u>s 14', 'big ~290,000/s', 'big ~60 GB: fits in memory; mood * happy'],
      ], won: 'Piece one. Extremely fast, extremely often, and small enough for memory.' },
    { t: 'From the trie to a table', piece: 'trie', set: 'r ball.purple -3.4 -3.4 ·; s ball.blue -3.4 -1 s; y ball.teal -4.6 1.4 sy; t ball.teal -2 1.4 st; z ball.green -4.6 3.8 sys; g grid 3.4 0 4x2x2.9', show: 'r s y t z', sky: 'mint',
      beats: [
        ['The textbook answer is a trie, a tree of letters. ^ You walk down: s, y, s. ^ And searching everything below would be slow. So store the ten best right at the node.', 'link r-s,s-y,s-t,y-z', 'good r>s>y>z; glow z yellow', 'note z top 10'],
        ['But look closely. If each node has its top ten, you do not need the tree any more! ^ Just a table: beginning, and its ten best. ^ One key, one read. Easy to cache, and easy to shard.', 'show g; row g 0 .purple prefix, top 10', 'row g 1 .blue s, spotify …; row g 2 .teal sy, syria …; row g 3 .green sys, system design …; mood g happy', 'big prefix → top 10'],
      ], won: 'Piece two. The tree explains it, the table does it.' },
    { t: 'Building the table', piece: 'build', set: 'l log -5.6 0 Search log; c gear -2 0 Count, every day; t db 1.6 -2 Old table; n db.green 1.6 2.4 New table; s server 5.4 0 Service', show: 'l c t s',
      beats: [
        ['Every search is written into a log. ^ Once a day, a job counts them all. ^ Old searches fade: each day, they count ten percent less.', 'flood l>c 10', 'pulse c', 'big count × 0.9 ^ days'],
        ['Then it writes a complete new table, next to the old one. ^ Loaded and checked? Switch the pointer. ^ Something is wrong? Switch back. Never change the table while people use it.', 'good t>s; show n; send c>n', 'good n>s; glow n green; mood t sleep; big Switch the pointer', 'big Never edit it live'],
      ], won: 'Piece three. Cook at night, and swap the pot in the morning.' },
    { t: 'Trends', piece: 'trend', set: 'l log -5.4 0 Live searches; s gear.teal -0.8 0 Stream job; h fire 3 -2 Trending now; t db 3 2.4 Daily table; m scale 6 0.2 Merge', show: '*', sky: 'dusk',
      beats: [
        ['An earthquake happened ten minutes ago. The daily table knows nothing about it. ^ So a second path counts the last minutes, in a stream. ^ What suddenly grows gets into a small list of trends.', 'mood t sleep', 'flood l>s 16', 'good s>h earthquake; mood h wow'],
        ['When you ask, both are merged: ^ the big old table, and the small fresh list.', 'good t>m; good h>m', 'mood m happy; big Big + old  &  small + fresh'],
      ], won: 'Piece four. A slow river of history, and a quick stream of news.' },
    { t: 'Serving it', piece: 'serve', set: 'u crowd -5.6 0 Millions; c cdn -2 0 CDN; a server 1.4 0 Service; x db.blue 5 -3 Shard 1; y db.pink 6 0.4 Shard 2; z db.teal 5 3.6 Shard 3', show: '*', sky: 'mint',
      beats: [
        ['Short beginnings are asked again and again. ^ S is the same for everybody. So the CDN and the browser answer most of them.', '', 'good u>c>u; big Cache s, sy, sys'],
        ['The rest goes to the shards. How do we split them? By first letter? ^ Then s is overloaded, and x is bored. ^ So by the hash of the beginning. That is even, and works, because each request needs one entry only.', 'send u>c>a', 'note x a – f; note y s – t; note z x – z; mood y sad; mood z sleep; big By letter: uneven', 'note x ; note y ; note z ; mood * ok; good a>x; big hash(prefix): even'],
        ['And your own history? It is added on your device. ^ So the shared part stays the same for all, and can be cached.', 'big Personal part: on the device', 'mood * happy'],
      ], won: 'Piece five. The same for everyone, so the cache does the work.' },
    { t: 'In the browser', piece: 'client', set: 'b laptop -4.4 0 Browser; s server 4.4 0 Service', show: '*',
      beats: [
        ['Do not send a request for every key. ^ Wait until the fingers rest for a tenth of a second. That is called debouncing.', 'send b>s s; @.3 send b>s sy; @.6 send b>s sys', 'send b>s sys; big Debounce ~100 ms'],
        ['And a classic trap. The answer for s y can arrive after the answer for s y s. ^ Then you see the wrong list! ^ So ignore every answer that does not fit the text in the box.', 'note b sys; good s>b sys: …; @1 slow s>b sy: …', 'mood b wow; big Late answer!', 'bad s>b sy; mood b ok; big Ignore what does not fit'],
        ['And if the service is slow? Show nothing. ^ It is only a help. It must never stop you from typing.', 'mood s sleep', 'big Never block typing; mood b happy'],
      ], won: 'Piece six. Wait a moment, and ignore latecomers.' },
    { t: 'Edge cases', piece: 'edge', set: 'x bot.red -5 0 Bots; j gear 0 0 Nightly build; t db 5 0 Table', show: '*', sky: 'dusk',
      beats: [
        ['Bots search for a word a million times, to push it up. ^ Count each person only once per word and day.', 'flood x>j 20', 'bad x>j; big 1 person = 1 count per day'],
        ['Insults and rumours? A block list while building, ^ and a fast filter when serving, for urgent cases. ^ And private things, such as a name with a phone number? Suggest only what many different people have searched.', 'big Blocklist at build time', 'big + fast filter at serve time', 'big Only if ≥ N people searched it'],
        ['Typing errors? Prepare the popular ones in advance. ^ And in a small shop? Forget all this. A search engine with a prefix index is enough.', 'big facbook → facebook', 'big Shop: Elasticsearch is enough; mood * happy'],
      ], won: 'Piece seven. Bots, bad words, secrets, and typos.' },
  ],
  finale: [
    ['What happens when you type s y s? ^ The browser waits for a tenth of a second.', '', 'glow client green; pulse client'],
    ['The CDN probably knows the answer already. If not, one shard does. ^ It reads one line of a table that grew out of a trie.', 'send client>serve; glow serve green', 'send serve>trie; glow trie green'],
    ['The table was built last night, ^ and fresh trends are mixed in, ^ without bots and bad words.', 'send trie>build; glow build green', 'send build>trend; glow trend green', 'send trend>edge; glow edge green'],
    ['The big idea: do the hard work before the question comes. ^ Then the answer is only a lookup.', 'glow need green', 'big Compute before, look up now; mood * happy; confetti'],
  ],
  outro: 'That was autocomplete. But where do search engines get all those pages from? Next: the web crawler.',
};
