export default {
  id: 'more-maps', title: 'More designs: maps, mail and money', tag: 'Five big ones, the last pieces',
  board: [['places', 'pin', 'Nearby places'], ['friends', 'crowd', 'Nearby friends'], ['tiles', 'globe', 'Maps: drawing'], ['route', 'car', 'Maps: routes'], ['mail', 'mail', 'Email service'], ['wallet', 'coin', 'Digital wallet']],
  intro: [
    ['Where can I eat? Where are my friends? How do I get there? And who sends me the money for the pizza?', ''],
    ['The last designs. Two of them sound the same, and are completely different. Can you guess which ones?', 'pulse places; pulse friends'],
  ],
  chapters: [
    { t: 'Nearby places', piece: 'places', set: 'u user -5.6 0 You; a server -2.4 0 Search; i grid 1.4 -1.8 4x2x1.7; r db.teal 5.8 -1.8 Replicas; c cache 1.4 3 Place details', show: '*',
      beats: [
        ['Restaurants do not move. That makes it easy. ^ A table with one line for each cell and place. ^ You ask for your cell and its eight neighbours, and get a list.', 'mood i happy', 'row i 0 .purple cell, place; row i 1 9q8yy, 12; row i 2 9q8yy, 88; row i 3 9q8yz, 31', 'send u>a; @.8 send a>i 9 cells; @1.8 good i>a 12, 88, 31'],
        ['How long is the cell name? That depends on the radius. Half a kilometre: six letters. Five kilometres: four. ^ Nothing found? Take away one letter, and the cell gets bigger.', 'big 0.5 km → 6 · 2 km → 5 · 5 km → 4', 'big Nothing? Shorter prefix'],
        ['And how big is the index for two hundred million places? Only a few gigabytes! ^ It fits on one machine. So add replicas for the many readers, but no shards. ^ The details of a place come from a cache.', 'big A few GB', 'good i>r; mood r happy; big Replicas, not shards', 'good a>c; @.8 good c>a>u; mood u happy'],
      ], won: 'Piece one. Things that stand still are easy to find.' },
    { t: 'Nearby friends', piece: 'friends', set: 'a phone.pink -5.4 0 Anna moves; g gateway.purple -1.8 0 Connection server; p tower 1.8 -1.6 Anna’s channel; r cache 1.8 3 Positions, expire; h gateway.blue 4.4 1 Friend’s server; b phone.teal 7 0 Ben', show: '*', sky: 'mint',
      beats: [
        ['Friends move all the time, and only friends may see them. ^ So this is not a search. It is messaging! ^ Each person has a channel, and the friends listen to it.', '', 'big Not a search problem', 'send a>g>p; @1.2 send p>h>b; big One channel per person'],
        ['Ten million people, one update every thirty seconds: three hundred thousand per second. ^ With forty friends online each, that is thirteen million deliveries per second! ^ So the server first checks the distance. Too far away? Do not even send it.', 'flood a>g 16; big ~333,000 updates/s', 'big × 40 friends = 13M/s; mood p wow', 'bad p>h 80 km; mood p ok; big Filter by distance on the server'],
        ['No sign of life? The position expires. ^ Sharing switched off? Stop at once, and delete the position.', 'mood a sleep; note r expired', 'mood a ok; bad a>g; boom r; big Privacy: delete at once'],
      ], won: 'Piece two. Things that move are a message, not a search.' },
    { t: 'Google Maps: drawing', piece: 'tiles', set: 'u phone -5 0 Your map; c cdn 0 0 CDN; g grid 5 -0.2 4x4x0.8 Tiles', show: '*',
      beats: [
        ['Google Maps is three systems: drawing, routes, and traffic. First, drawing. ^ The world is cut into small squares, called tiles. ^ Each step of zoom has four times as many.', '', 'row g 0 .teal , , , ; row g 1 .green , , , ; row g 2 .teal , , , ; row g 3 .blue , , ,', 'big Next zoom = 4× tiles'],
        ['Your phone knows which tiles it sees, and gets them from the CDN. They hardly ever change, so that is perfect. ^ Modern tiles are not pictures, but lines and shapes. Smaller, and they turn smoothly.', 'send u>c; @.8 good c>u; mood u happy', 'big Vector tiles'],
        ['A tunnel, or no network? ^ Download the area before.', 'mood c sleep', 'mood u happy; big Offline: tiles + road graph'],
      ], won: 'Piece three. The world, cut into squares.' },
    { t: 'Google Maps: routes', piece: 'route', set: 's flag -5.6 0 Start; a ball.blue -2.6 -2.2 A; b ball.blue -2.6 2.4 B; c ball.purple 0.6 -2.2 C; d ball.purple 0.6 2.4 D; e ball.blue 3.6 0 E; z house 6.2 0 Home', show: '*', sky: 'dusk',
      beats: [
        ['Roads are a graph: crossings, and lines between them. ^ Searching all of them from Paris to Rome takes too long. ^ So prepare shortcuts: from motorway to motorway. Exact search only near the start and the end.', 'link s-a,s-b,a-c,b-d,c-e,d-e,e-z,a-b,c-d', 'mood s wow', 'link a-c yellow; link c-e yellow; send s>a>c>e>z; big Precomputed shortcuts'],
        ['How long does it take? Phones on the road tell us the speed right now. ^ And history tells us what Friday at five is like. ^ A phone may be between two parallel roads. So match the whole track, and not a single point.', 'big Live speed …', 'big … + history by weekday and hour', 'big Map matching: the whole track'],
        ['A jam! Everybody gets the same detour? Then the jam is there. ^ So spread them out. ^ And a new route that saves twenty seconds? Do not annoy the driver.', 'flood a>c 14; mood c sad; shake', 'send s>b>d>e>z; send s>a>c>e>z; big Spread the detours', 'mood z happy; big Ignore tiny savings'],
      ], won: 'Piece four. A graph, shortcuts, and live traffic.' },
    { t: 'An email service', piece: 'mail', set: 'i mail -5.6 0 Incoming; f shield -2.4 0 Spam check; m db 1 -2 Your mailbox; b bucket 1 2.4 Attachments; s search 4.4 2.4 Your index; u laptop 5.8 -1.4 You', show: '*', sky: 'mint',
      beats: [
        ['A nice property: each mail belongs to one person. ^ So shard by user, and nearly every question stays on one shard. ^ Mails are sorted by time, and attachments lie in the object store.', '', 'crown m; big Shard by user', 'send i>f>m; @1.4 send f>b'],
        ['Each user has an own search index. It is written with every mail, but seldom read. So a structure that likes writing. ^ The same attachment for five thousand colleagues? Store it once.', 'send m>s; big Write-heavy index → LSM', 'big Attachment stored once'],
        ['The same mail arrives twice? Look at its message id. ^ Phone and laptop must see the same. So one leader per mailbox. ^ And our own mails end up in spam? Separate addresses for advertising, and start slowly.', 'bad i>f same Message-ID', 'good m>u; big One leader per mailbox', 'big Warm up sender IPs slowly; mood * happy'],
      ], won: 'Piece five. One person, one shard, one leader.' },
    { t: 'A digital wallet', piece: 'wallet', set: 'a user -5.8 0 Ann −10; c log -2.4 0 Commands; m gear 1 0 State machine; e log.green 4.4 0 Events; b user.teal 7 0 Bob +10', show: 'a b',
      beats: [
        ['Ann sends Bob ten euros. Level one: both accounts are in one database. Then one transaction does it. ^ Level two: they live on different shards. Then use a saga, with an account called: money on the way. So the sum is right at every moment.', 'good a>b €10; big 1. One transaction', 'big 2. Saga + “money in transit”'],
        ['Level three: a huge load, and strict checks. ^ Write the command into a log first. ^ One state machine reads it, checks the balance, ^ and writes events: Ann minus ten, Bob plus ten.', 'big 3. Event sourcing', 'show c; send a>c send 10', 'show m; send c>m; note m Ann has 40? ok', 'show e; good m>e −10, +10; @1 good e>b'],
        ['The balance is the sum of the events. You can replay everything, and prove each cent. ^ A shop with ten thousand payments a second? Split its account into a hundred parts. ^ A mistake in the rules? Never change old events. Add a new one.', 'big Balance = sum of events', 'big Hot account: 100 parts', 'big Fix by a new event; mood * happy'],
      ], won: 'Piece six. Correct first, fast second, provable always.' },
  ],
  finale: [
    ['Did you find the two? ^ Nearby places is a search. Nearby friends is a chat. ^ Same words, different design.', '', 'glow places green; glow friends green; send places>friends', 'big Standing still ≠ moving'],
    ['Maps is three problems in one. ^ Mail belongs to one person. ^ And a wallet is a book of events.', 'glow tiles green; glow route green; send tiles>route', 'glow mail green; pulse mail', 'glow wallet green; pulse wallet'],
    ['That was the last group. You have now seen every design in this guide. ^ For a new one, ask: does it move, who owns it, and must it be exact?', 'send wallet>places', 'big Does it move? Who owns it? Exact?; mood * happy; confetti'],
  ],
  outro: 'Every piece is on the table. If you have not seen it yet, watch the big picture: one video that puts all of them together.',
};
