export default {
  id: 'news-feed', title: 'Design a news feed', tag: 'Work when posting, or work when reading?',
  board: [['need', 'search', 'What we need'], ['num', 'coin', 'Numbers'], ['data', 'db', 'The tables'], ['push', 'crowd', 'Push'], ['pull', 'star', 'Pull and hybrid'], ['read', 'phone', 'Opening the feed'], ['rank', 'medal', 'Ranking, images'], ['edge', 'bug', 'Edge cases']],
  intro: [
    ['You open the app, and there they are: the newest posts of everyone you follow. In a fifth of a second.', ''],
    ['The most famous question of all, because it forces one decision. Do the work when somebody posts, or when somebody reads?', 'pulse push; @1 pulse pull'],
  ],
  chapters: [
    { t: 'What we need', piece: 'need', set: 'u user -4.8 0 You; s sign 0.8 -1.4 Post / Follow / Home feed; x sign.gray 0.8 2.6 Later: comments, search, ads', show: 'u',
      beats: [
        ['Three features: post something, follow somebody, and see the home feed. ^ Comments, search and ads can wait.', 'show s; good u>s', 'show x'],
        ['The feed must open in under two hundred milliseconds. ^ And a new post may take a minute to arrive. That is fine! Nobody gets hurt. ^ This little sentence allows everything that follows.', 'big Feed < 200 ms', 'big New posts: within ~1 minute', 'mood u happy; big Eventual is fine'],
      ], won: 'Piece one. Fast to read, and a little late is fine.' },
    { t: 'The numbers', piece: 'num', set: 'b bars 0 0 3 Per second', show: '*', sky: 'mint',
      beats: [
        ['Two hundred million people a day. They write two thousand three hundred posts a second. ^ And they open feeds ten times as often: twenty-three thousand a second, a hundred thousand at the peak.', 'names b posts, feed reads, copies; bars b 0.6 0 0', 'bars b 0.6 2.4 0'],
        ['Now suppose each post is copied to two hundred followers. ^ That is four hundred and sixty thousand small writes a second! ^ Hm. Is that good or bad? Let us see.', '', 'bars b 0.6 2.4 10; barcolor b 2 orange', 'big 2,300 × 200 = 460,000/s'],
      ], won: 'Piece two. Reading wins by ten to one.' },
    { t: 'The tables', piece: 'data', set: 'g grid 0 0 4x3x3', show: '*',
      beats: [
        ['Posts: with an id that is sorted by time, the author, the text, and links to the images. ^ Follows: who follows whom.', 'row g 0 .purple table, key, holds; row g 1 .blue posts, post id, author + text', 'row g 2 .pink follows, follower → followee, whom do I follow?'],
        ['And the same table again, the other way round. Why twice? ^ Whom do I follow, and who follows me: both questions must be answered from a single shard.', 'row g 3 .pink followers, followee → follower, who follows me?', 'big Stored twice: one shard per question'],
      ], won: 'Piece three. One table for each question.' },
    { t: 'Push: work when posting', piece: 'push', set: 'u user -5.8 0 Mia; a server -2.8 0 Post service; d db -2.8 3.8 Posts; q queue 0.2 0 Queue; w worker 3 0 Fan-out; f cache 6 0 Feed lists', show: 'u a d',
      beats: [
        ['Mia posts a photo. It is saved, and she is done. ^ In the background, a worker looks up her two hundred followers, ^ and puts the number of the post into the list of each one.', 'good u>a #photo; @1 send a>d', 'show q w; send a>q>w', 'show f; flood w>f 14 post 9'],
        ['Only the number, not the whole post. ^ Now everyone has a ready list. Opening the feed is a single read. ^ That is push, or fan-out on write.', 'big Only post IDs', 'mood f happy; big 1 read per feed', 'big Push = fan-out on write'],
      ], won: 'Piece four. Cook in advance, so that the guests never wait.' },
    { t: 'Pull, and the hybrid', piece: 'pull', set: 's star -5 0 Star, 100M fans; w worker 0 -1.8 Fan-out; f cache 5 -1.8 Feed lists; p db 0 2.6 Star’s posts; r user 5 2.6 A fan', show: 's w f', sky: 'dusk',
      beats: [
        ['Then a star posts, with a hundred million fans. ^ A hundred million inserts for one photo. The queue is blocked for everyone!', 'big 1 post …', 'flood s>w>f 26; mood w dead; @1 boom w; shake; big … 100,000,000 writes'],
        ['So for stars, do nothing in advance. Store the post once. ^ And when a fan opens the app, fetch it then. That is pull.', 'mood w sleep; show p; good s>p', 'show r; send r>p; @1 good p>r; big Pull = fan-out on read'],
        ['The best design mixes both. ^ Normal people push. Above about ten thousand followers or a hundred thousand, pull. ^ And people who have not come for months get nothing pushed at all.', 'mood w ok; big Hybrid', 'big Threshold: 10k to 100k followers', 'big Skip inactive users'],
      ], won: 'Piece five. Push for people, pull for stars.' },
    { t: 'Opening the feed', piece: 'read', set: 'u phone -5.6 0 Your phone; a server -1.8 0 Feed service; f cache 2 -2.8 Your list; s star 5.2 -1.4 Stars you follow; p cache.teal 2 2.4 Post cache; c cdn 5.4 2.6 CDN', show: 'u a', sky: 'mint',
      beats: [
        ['Now you open the app. ^ The feed service takes your ready list, ^ and adds the newest posts of the stars you follow.', 'send u>a', 'show f; good f>a 1, 2, 3 …', 'show s; good s>a 4, 5'],
        ['These are only numbers. So it loads the details from a cache, all in one go. ^ It removes what is deleted or private. ^ And your phone gets the images from the CDN.', 'show p; send a>p; @.8 good p>a texts', 'big Check: deleted? private?', 'good a>u 20 posts; show c; good c>u #photo; mood u happy'],
        ['For the next page, use a cursor: everything older than this post. ^ With page numbers, new posts would push the old ones down, and you would see them twice.', 'big Cursor: older than post 5', 'big Page numbers = duplicates'],
      ], won: 'Piece six. List, stars, details, checks, pictures.' },
    { t: 'Ranking and images', piece: 'rank', set: 'c box -5 0 ~500 candidates; m brain 0 0 Model; f medal 5 0 Your top 20', show: '*',
      beats: [
        ['Newest first is simple. But most apps rank. ^ Collect about five hundred candidates: your list, the stars, and some suggestions. ^ A model scores each one, and mixes them.', '', 'send c>m; note c list + stars + new', 'good m>f; mood m happy'],
        ['Store the ranked result for this session. ^ Otherwise, page two shows posts from page one again.', 'big Save it for the session', 'mood f happy'],
        ['And images? Uploaded directly to the object store, in several sizes. ^ The post becomes visible only when its images are ready.', 'big Presigned upload + CDN', 'big Visible when media is ready'],
      ], won: 'Piece seven. Collect many, score them, show the best.' },
    { t: 'Edge cases', piece: 'edge', set: 'u user -5 0 You; f cache 0 0 Feed lists; d db 5 0 Posts', show: '*', sky: 'dusk',
      beats: [
        ['A post is deleted, but its number is in a million lists. ^ Leave it there. When loading, it is missing, and gets filtered out. ^ The same for blocked people, and for accounts that turn private.', 'mood f wow', 'send f>d 9?; @.8 bad d>f gone; big Filter on read', 'big Check rights on every read'],
        ['The fan-out is ten minutes late? You must see your own post at once, so add it on your side. ^ It crashes halfway? Run it again. The same number twice changes nothing.', 'pulse u; note u my post; big Show my own post at once', 'big Same ID twice = no effect'],
        ['And the feed cache is lost? ^ Rebuild the lists by pulling, slowly, and show popular posts meanwhile.', 'mood f dead; boom f; mood u sad', 'mood f ok; good d>f; mood u ok; big Rebuild by pull'],
      ], won: 'Piece eight. Lists hold numbers, and truth is checked on reading.' },
  ],
  finale: [
    ['The whole machine, in one breath. ^ Reading must be fast, and a little late is fine. ^ The numbers agree.', '', 'glow need green; pulse need', 'send need>num; glow num green'],
    ['Posts and follows are stored by question. ^ A normal post is pushed into ready lists. ^ A star’s post waits, to be pulled.', 'send num>data; glow data green', 'send data>push; glow push green', 'send push>pull; glow pull green'],
    ['When you open the app, both are merged, ^ ranked, and decorated with images.', 'send pull>read; glow read green', 'send read>rank; glow rank green'],
    ['And deleted things are filtered at the last moment. ^ Hard parts to offer: celebrities, sleeping users, deletes and privacy.', 'send rank>edge; glow edge green', 'big Celebrities · inactive users · deletes; mood * happy; confetti'],
  ],
  outro: 'You can now explain Twitter and Instagram. Next: messages that must arrive at once, and never get lost. Chat.',
};
