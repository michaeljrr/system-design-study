/* Interview questions, part 3: nearby places, nearby friends, maps, email, wallet */
(function () {
const { flow } = NCA;

flow('proximity-design', 'Nearby places: read a cell and its neighbours', `
  u 0 1 client User
  w 0 2 client Shop owner
  l 1 1 svc Nearby/service
  b 1 2 svc Places/service
  c 2 0 cache Redis
  r 2 1 db Geo index/replicas
  p 2 2 db Primary DB`,
  'u>l l>c l>r w>b b>p p>r', 'Two services, because the two jobs differ: searching is constant and read-only, editing a place is rare.', [
  ['u>l', 'Search within 500 m. The service turns the position into a geohash of <b>6 characters</b>, a cell of about 1.2 × 0.6 km.', { l: 'w21z7h' }],
  ['?l', 'You may stand at the edge of the cell, so it also takes the <b>8 neighbours</b>: 9 cells in total.', { l: '9 cells' }],
  ['l>c', 'For each cell, the cache knows the place IDs. They hardly ever change, so nearly every read hits.', { c: 'cell → place IDs' }],
  ['?l>r', 'A miss goes to a replica: <code>WHERE geohash IN (…9 cells)</code> on an ordinary index.', { r: 'plain index' }],
  ['+l>u', 'Compute the exact distance, drop what is beyond 500 m, sort, return.', { l: 'filter + sort' }],
  ['?u>l', '<b>Edge case:</b> in the countryside 9 cells are empty. Cut one character off the geohash and search again: the cell is up to 32 times larger.', { l: 'w21z7' }],
  ['w>b>p>r', 'An owner changes the address. It reaches the replicas a moment later, and the cache when its entry expires. Nobody minds.', { p: 'write', r: 'slightly later' }]]);

flow('friends-design', 'Nearby friends: one channel per person', `
  a 0 0 client Anna
  g 1 0 svc Connection/server 1
  k 2 0 cache Positions/with TTL
  h 2 1 db Position/history
  s 1 1 queue Pub-sub/channels
  i 1 2 svc Connection/server 2
  b 0 2 client Ben
  f 2 2 db Friends`,
  'a>g g>k g>h g>s s>i i>b i>f', 'Anna and Ben are friends and both share their position. They are connected to different servers.', [
  ['b>i>f', 'Ben opens the app. His server loads his friends list…', { f: 'Anna, Cem, …' }],
  ['i>s', '…and <b>subscribes to the channel of each friend</b>, including Anna’s.', { s: 'Ben → Anna' }],
  ['a>g>k', 'Every 30 seconds Anna’s phone sends its position. The newest one is kept with an expiry time.', { k: 'TTL 10 min' }],
  ['g>h', 'A copy goes to the history. This write can be slow; nobody waits for it.', { h: 'append' }],
  ['g>s>i', 'The server publishes once, to Anna’s channel. All subscribers get it.', { s: 'Anna: 1.29,103.8' }],
  ['+i>b', 'Ben’s server computes the distance. Close enough: push it to Ben. Too far: <b>drop it here</b>, which saves most of the traffic.', { i: '2.1 km → send' }],
  ['?k', '<b>Edge case:</b> Anna’s phone dies. No "goodbye" arrives, but her position expires and she disappears from Ben’s map.', { k: 'expired' }],
  ['!s', '<b>Edge case:</b> a pub-sub server fails. Channels are spread by consistent hashing, so only its share moves, and those servers subscribe again.', { s: 'resubscribe' }]]);

flow('maps-design', 'Maps: three systems behind one screen', `
  u 0 1 client Phone
  n 1 0 edge CDN
  t 2 0 store Map tiles
  r 1 1 svc Route/service
  g 2 1 store Road graph/in tiles
  v 2 2 db Speed per/road piece
  l 1 3 queue Position/stream
  w 2 3 worker Traffic/jobs`,
  'u>n n>t u>r r>g r>v u>l l>w w>v', 'Drawing the map, finding a route and knowing the traffic are three separate problems. Say this first.', [
  ['u>n>t', '<b>1. Drawing.</b> The world is cut into small tiles for each zoom level, prepared in advance. The phone computes which tiles it needs, and the CDN delivers them.', { n: 'nearly all hits' }],
  ['u>r>g', '<b>2. Routing.</b> Roads form a graph, also cut into tiles. The service loads only the tiles along the way, not the whole world.', { g: 'load few tiles' }],
  ['r>g', 'For long trips it uses a <b>coarse level</b>: small roads near start and end, only motorways between.', { g: 'motorways only' }],
  ['u>l>w', '<b>3. Traffic.</b> Phones send their positions, bundled every 15 seconds or so.', { l: 'batches' }],
  ['w>v', 'Jobs match the points to roads and compute the current speed of every piece of road.', { v: 'A1: 23 km/h' }],
  ['+r>v', 'The arrival time is the sum over the route: length ÷ speed now, or the <b>usual</b> speed at that hour for parts you reach later.', { r: 'ETA 34 min' }],
  ['!v', 'An accident: the speed on one road drops. Which of the million active trips use it?', { v: 'A1: 3 km/h' }],
  ['?r>u', 'Each active route is stored with the road tiles it touches, so the affected trips are found by a lookup. They get a new route <b>only if it saves enough time</b>.', { r: 'tile → trips' }]]);

flow('email-design', 'Email: sending and receiving are separate paths', `
  s 0 0 client Sender
  a 1 0 svc Mail API
  q 2 0 queue Outgoing/queue
  w 3 0 worker SMTP/senders
  x 4 0 ext Other mail/providers
  g 4 1 edge SMTP/gateway
  i 3 1 queue Incoming/queue
  f 2 1 worker Spam and/virus check
  m 1 1 db Mail/by user
  r 0 1 client Reader
  o 1 2 store Attachments
  e 2 2 db Search/index`,
  's>a a>m a>q q>w w>x x>g g>i i>f f>m f>o f>e m>r', 'Between providers, email speaks SMTP, a protocol from the 1980s. Inside, you are free to build what you like.', [
  ['s>a>m', 'The sender clicks Send. The mail is stored in their "Sent" folder first, so it cannot be lost.', { m: 'Sent' }],
  ['a>q', 'Then it goes into a queue, and the sender sees "sent". The rest may take a while.', { q: 'wait here' }],
  ['q>w>x', 'A worker looks up the receiving server (the DNS <b>MX record</b>) and delivers.', { w: 'MX lookup' }],
  ['!x', '<b>Edge case:</b> the other server is down. Keep the mail and retry for <b>days</b> with growing pauses, then send a "could not deliver" mail to the sender.', { w: 'retry later' }],
  ['x>g>i', 'The other direction: mail arrives at our gateway. It refuses known bad senders at once and puts the rest in a queue.', { g: 'IP reputation' }],
  ['i>f', 'Workers check for spam and viruses, and whether the sender is who it claims to be (<b>SPF, DKIM, DMARC</b>).', { f: 'pass' }],
  ['+f>m f>o f>e', 'Store the mail under the receiving user, large attachments separately, and add the words to that user’s search index.', { m: 'inbox of user 7', o: 'stored once' }],
  ['+m>r', 'If the reader is online, a WebSocket announces it. Otherwise the client asks later: "what is new since number 5,120?"', { r: '1 new' }]]);

flow('wallet-design', 'Digital wallet: write down first, then compute', `
  c 0 0 client App
  w 1 0 svc Transfer/service
  l 2 0 queue Command log/3 copies
  e 3 0 worker State/machine
  v 4 0 store Event log
  b 3 1 db Balance/view
  s 4 1 store Snapshots`,
  'c>w w>l l>e e>v v>b v>s', 'Move money between two users, a million times a second, and be able to prove every balance years later.', [
  ['c>w>l', 'The command "A pays B $5" is written to a log that a <b>majority</b> of copies has confirmed. From now on it cannot be lost.', { l: '#81 A→B $5' }],
  ['l>e', '<b>One thread</b> takes the commands of this shard in order. No locks, and no two transfers at the same time.', { e: 'A 7, B 1' }],
  ['e', 'It checks the rule: does A have $5? Commands may be refused.', { e: '7 ≥ 5 ok' }],
  ['e>v', 'The results are <b>events</b>: facts that already happened. Both are written together.', { v: 'A −5, B +5' }],
  ['+v>b', 'A separate view adds up the events for quick balance queries.', { b: 'A 2, B 6' }],
  ['?w', '<b>Edge case:</b> the app sends #81 again after a timeout. The transfer ID is already in the state, so the answer is repeated and no money moves.', { w: 'seen: same reply' }],
  ['!e', '<b>Edge case:</b> the machine dies. Another one loads the last snapshot and replays the log.', { e: 'replay' }],
  ['+s>v e', 'The logic has <b>no clock and no random numbers</b>, so a replay always gives the same balances. An auditor can check any day this way.', { s: 'every night', e: 'A 2, B 6' }]]);
})();
