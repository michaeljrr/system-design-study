export default {
  id: 'patterns', title: 'The 8 reusable patterns', tag: 'Hundreds of questions, eight answers',
  board: [['reads', 'book', '1 Scaling reads'], ['writes', 'log', '2 Scaling writes'], ['fight', 'ticket', '3 Contention'], ['live', 'phone', '4 Real-time'], ['long', 'worker', '5 Long work'], ['flow', 'truck', '6 Workflows'], ['big', 'bucket', '7 Large files'], ['fan', 'crowd', '8 Fan-out'], ['mix', 'star', 'Mixing them']],
  intro: [
    ['There are hundreds of system design questions. Do you have to learn them all? No.', ''],
    ['They are all built from the same eight patterns. Learn to hear the signal, and half of the design is already done.', 'pulse reads; @.5 pulse fight; @1 pulse flow; @1.5 pulse fan'],
  ],
  chapters: [
    { t: 'Pattern 1: scaling reads', piece: 'reads', set: 'u crowd -5.6 0 Millions; n cdn -2.6 0 CDN; a server 0.4 0 App; c cache 3 -2.6 Cache; r db.teal 5.8 -1 Replica; d db 3 2.4 Database', show: 'u a d',
      beats: [
        ['The signal: millions view the same thing. ^ At first, everything hits the database. ^ Take it step by step. First a good index.', '', 'flood u>a>d 14; mood d sad', 'note d + index; mood d ok; big 1. Index'],
        ['Then a cache in front, ^ then replicas, ^ then a CDN close to the users, ^ and at last, compute the result in advance.', 'show c; good a>c; big 2. Cache', 'show r; good a>r; big 3. Replicas', 'show n; good u>n; big 4. CDN', 'big 5. Precompute; mood d sleep'],
        ['The traps: old data, one hot key, and the day the cache fails. ^ You meet this pattern in the URL shortener, the news feed, and in every shop.', 'mood c dead; boom c; mood d wow; big Stale · hot key · cache down', 'mood c ok; mood d ok; big URL shortener, feed, product page'],
      ], won: 'Pattern one. Index, cache, replica, CDN, precompute. In this order.' },
    { t: 'Pattern 2: scaling writes', piece: 'writes', set: 'u tower -5.6 0 Sensors; b box -2.6 0 Batch; q queue 0.4 0 Queue; s db.blue 4.2 -2.8 Shard 1; t db.pink 5.8 0.4 Shard 2; v db.teal 4.2 3.4 Shard 3', show: 'u q s', sky: 'mint',
      beats: [
        ['The signal: a hundred thousand events per second. Clicks, sensors, positions. ^ A cache does not help here. Every write must land somewhere.', '', 'flood u>q>s 16; mood s sad'],
        ['Send them in batches. ^ Let a queue catch the peaks. ^ Use a store that likes to append. ^ And cut it into shards.', 'show b; send u>b>q #box 500; big 1. Batch', 'pulse q; big 2. Queue', 'mood s ok; note s LSM; big 3. Append-only store', 'show t v; send q>s; send q>t; send q>v; big 4. Shard'],
        ['And ask: do we need every single event? Often a sum per minute is enough. ^ The traps: one hot shard, and reads that must now ask all shards.', 'big 5. Aggregate before storing', 'mood t wow; note t hot!; big Hot shard · slow reads'],
      ], won: 'Pattern two. Bundle, buffer, append, split, and add up early.' },
    { t: 'Pattern 3: contention', piece: 'fight', set: 'a user -5 -2 Anna; b user.teal -5 2.2 Ben; s ticket 0.4 0 Seat 7A; d db 5 0 Database', show: '*', sky: 'dusk',
      beats: [
        ['The signal: the last seat. Many want the same thing. ^ Both look: free. Both book. ^ And two people sit on one chair.', '', 'send a>s free?; send b>s free?; @1.2 good s>a free; @1.2 good s>b free', 'send a>s>d mine; send b>s>d mine; @1.6 mood d wow; shake'],
        ['Put the check and the change into one step: set it to Anna, only if it is still free. ^ One wins, one gets a friendly no. ^ Need ten minutes to pay? Then hold it, with an end time.', 'big UPDATE … WHERE status = free', 'good a>s>d; bad b>s; mood a happy; mood b sad', 'note s held until 12:10; big Hold with expiry'],
        ['If the fight gets extreme, use one line per item. ^ The traps: deadlocks, forgotten holds, and bots.', 'big One queue per item = no lock', 'big Deadlocks · abandoned holds · bots'],
      ], won: 'Pattern three. Check and change in one step.' },
    { t: 'Pattern 4: real-time', piece: 'live', set: 'a phone.pink -5.2 0 Anna; s server.blue -1.4 -1.6 Server 1; p tower 1.6 1.8 Pub/sub; t server.teal 3 -1.6 Server 2; b phone.teal 6 0 Ben', show: 'a s b',
      beats: [
        ['The signal: I want to see it immediately. ^ Asking every few seconds is simple, and good enough more often than you think. ^ Server-sent events push one way. A WebSocket goes both ways.', '', 'send a>s new?; @.8 send a>s new?; @1.6 send a>s new?; big Polling', 'good s>a; @.6 good a>s; big SSE → · WebSocket ↔'],
        ['But Ben is connected to another server. How does the message find him? ^ Through a pub sub channel in the middle, ^ or a list that knows who is connected where.', 'show t; link t-b; mood s wow', 'show p; good a>s>p>t>b hi!; mood b happy', 'big Registry: Ben → Server 2'],
        ['The traps: messages while he was offline, all clients reconnecting at once, and order.', 'mood b sleep; big Offline · reconnect storm · order'],
      ], won: 'Pattern four. Keep the line open, and know who holds which line.' },
    { t: 'Pattern 5: long work', piece: 'long', set: 'u user -5.6 0 User; a server -2.2 0 App; q queue 1 0 Queue; w worker 4.2 0 Worker; s db 1 3.8 Status', show: '*', sky: 'mint',
      beats: [
        ['The signal: it takes minutes. A video, an export, a million emails. ^ Never let the user wait on the line. Say: accepted, here is your number.', '', 'send u>a make my film; @1 good a>u 202, job 88; big 202 Accepted'],
        ['The job goes into a queue. ^ A worker takes it, and writes down the progress. ^ The user asks for the status, or gets a message at the end.', 'send a>q job 88', 'send q>w; @.8 send w>s 40%; note s 88: 40%', 'note s 88: done; good s>a>u ready!; mood u happy'],
        ['The traps: it runs twice, or it dies halfway. So make it repeatable. ^ And long jobs block short ones. So give them separate queues.', 'boom w; mood w dead; @1 mood w ok; big Twice or halfway? Idempotent', 'big Separate queues: short and long'],
      ], won: 'Pattern five. Accept, queue, work, report.' },
    { t: 'Pattern 6: workflows', piece: 'flow', set: 'o doc -5.4 -1.6 Order; p coin -1.8 -1.6 Pay; s box 1.8 -1.6 Reserve; t truck 5.4 -1.6 Ship; m book.purple 0 2.8 State machine', show: 'o p s t',
      beats: [
        ['The signal: order, pay, reserve, ship. Several services, one goal. ^ And what if step three fails, when the money is already gone?', 'send o>p>s>t', 'mood s dead; bad p>s sold out!; big Money taken, nothing to ship'],
        ['There is no transaction over all of them. So write down where you are, after each step. ^ If something fails, walk back: refund the money, cancel the order. That is a saga.', 'show m; send m>p; note m PAID', 'good s>p>o refund, cancel; note m CANCELLED; mood s ok; big Saga: undo step by step'],
        ['Send the events with an outbox, so none is forgotten. ^ Or use a workflow engine, such as Temporal, that remembers for you. ^ The trap: a timeout is not a no. The state is unknown, so ask again.', 'big Outbox', 'big Workflow engine; mood m happy', 'big Timeout = unknown, not failed'],
      ], won: 'Pattern six. Remember each step, and know how to undo it.' },
    { t: 'Pattern 7: large files', piece: 'big', set: 'u phone -5.4 0 Phone; a server -1 -2.6 App; s bucket 0.8 1.6 Object store; w worker 4.2 1.6 Processing; d db 3 -2.6 Metadata; n cdn 6.4 -1.4 CDN', show: 'u a s',
      beats: [
        ['The signal: photos, videos, backups. ^ The file never goes through your app. The app only gives out a signed link. ^ And the phone uploads in parts, straight to the store. If one part fails, only that one is sent again.', '', 'send u>a; @.8 good a>u signed link', 'send u>s part 1; @.6 send u>s part 2; @1.2 bad u>s part 3; @2 good u>s part 3'],
        ['When the file is complete, an event starts the processing: small pictures, other formats. ^ The CDN delivers it. ^ And the database knows only the name, the size and the place.', 'show w; send s>w done!', 'show n; good w>n', 'show d; send a>d name, size, key'],
        ['The traps: half-finished uploads, entries without a file, and links that everybody can open.', 'big Abandoned parts · missing files · open links'],
      ], won: 'Pattern seven. Files go around your servers, not through them.' },
    { t: 'Pattern 8: fan-out', piece: 'fan', set: 'a user -5 0 Author; s server -1 0 Fan-out; f crowd 4.2 -2.6 Followers’ feeds; c star -5 3.8 Celebrity; p db 0.6 3.8 Posts', show: 'a s f', sky: 'dusk',
      beats: [
        ['The signal: one event, many receivers. ^ Push: write the post into every follower’s feed right away. ^ Reading is then very fast.', '', 'flood a>s>f 12; big Push: work on write', 'mood f happy'],
        ['But a star with a hundred million followers? One post, a hundred million writes! ^ So for stars, do nothing in advance. The readers fetch it when they open the app. That is pull. ^ Real systems use both.', 'show c; flood c>s>f 24; mood s wow; shake', 'show p; good c>p; @1 send f>p; mood s ok; big Pull: work on read', 'big Hybrid: push for most, pull for stars'],
        ['The traps: people who never come back, and posts that are deleted after you pushed them.', 'big Inactive users · deletes after the push'],
      ], won: 'Pattern eight. Push for the many, pull for the famous.' },
    { t: 'Mixing them', piece: 'mix', set: 'g grid 0 0 6x4x2.8', show: '*',
      beats: [
        ['Now the magic. Every big question is a mix. ^ Instagram? Reads, large files, and fan-out. ^ Uber? Writes, contention, real-time, and a workflow.', '', 'row g 0 .pink Instagram, reads, large files, fan-out', 'row g 1 .dark Uber, writes, contention, real-time'],
        ['Ticketmaster: contention, reads and a workflow. ^ WhatsApp: real-time, writes and fan-out. ^ YouTube: large files, long work, and reads.', 'row g 2 .blue Ticketmaster, contention, reads, workflow', 'row g 3 .green WhatsApp, real-time, writes, fan-out', 'row g 4 .red YouTube, large files, long work, reads'],
        ['Now you. Take any app on your phone. ^ Name its patterns, its hardest problem, and its hot key, in two minutes.', 'row g 5 .yellow your app, ?, ?, ?', 'big Patterns · hardest problem · hot key'],
      ], won: 'And that is the ninth piece: mixing.' },
  ],
  finale: [
    ['Let us build a food delivery app out of the board. ^ Menus are read by millions. Reads. ^ Drivers send their position all the time. Writes.', '', 'glow reads green; pulse reads', 'glow writes green; pulse writes'],
    ['Two drivers want the same order. Contention. ^ You watch the scooter on the map. Real-time. ^ Cook, pick up, deliver, pay. A workflow.', 'glow fight green; pulse fight', 'glow live green; pulse live', 'glow flow green; pulse flow'],
    ['The receipt is made later: long work. Photos of the food: large files. ^ And an offer goes to all fans of a restaurant: fan-out.', 'glow long green; pulse long; @.8 glow big green; @.8 pulse big', 'glow fan green; pulse fan'],
    ['You just designed an app, by listening for signals. ^ That is the whole trick.', 'glow mix green; send mix>reads; send mix>flow', 'big Hear the signal, take the pattern; mood * happy; confetti'],
  ],
  outro: 'Those were the eight patterns. One thing is missing: the question that comes after every design. What if it breaks?',
};
