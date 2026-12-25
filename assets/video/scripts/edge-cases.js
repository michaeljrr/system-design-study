export default {
  id: 'edge-cases', title: 'Edge-case playbook', tag: 'What happens if…?',
  board: [['how', 'flag', 'The 5 steps'], ['client', 'phone', 'Requests'], ['traffic', 'crowd', 'Traffic'], ['cache', 'cache', 'Cache'], ['db', 'db', 'Database'], ['queue', 'queue', 'Queues'], ['net', 'cloud', 'Network'], ['money', 'coin', 'Money'], ['data', 'doc', 'Data']],
  intro: [
    ['Your design looks great. Then the interviewer leans back, and asks: what happens if?', ''],
    ['This is where offers are won. The good news: the questions repeat. Here they are, by part of the system, with an answer for each.', 'pulse how; @.8 pulse db; @1.6 pulse money'],
  ],
  chapters: [
    { t: 'How to answer any what-if', piece: 'how', set: 'u user -5.2 0 User; a server -1 0 App; c cache 3 -2.2 Redis; d db 4.6 2 Database', show: '*',
      beats: [
        ['Let us take: what if Redis dies? Do not say, it will not. Take five steps. ^ One: what does the user see? Slower pages, but no errors. ^ Two: what is lost? Nothing. The database is the source of truth.', 'mood c dead; boom c; mood u wow', 'slow d>a>u; mood u ok; big 1. What does the user see?', 'glow d green; big 2. What is lost?'],
        ['Three: how is it contained? The app limits its database queries, so the database survives. ^ Four: how does it heal? A replica takes over in thirty seconds. ^ Five: how do we find out? An alert on the hit rate.', 'note a max 2,000/s; big 3. How is it contained?', 'mood c ok; crown c; good a>c; big 4. How does it recover?', 'big 5. How do we find out?; mood u happy'],
      ], won: 'Piece one. See, lost, contain, recover, alert. It always works.' },
    { t: 'Requests and clients', piece: 'client', set: 'p phone.pink -5 0 Client; s server 0.4 0 Server; d db 5 0 Database', show: '*', sky: 'mint',
      beats: [
        ['What if the same request comes twice? ^ An idempotency key with a unique constraint. ^ The second time, return the saved answer. Double clicks and timeouts are solved, too.', 'send p>s pay; @.6 send p>s pay', 'good s>d key 77; note d key 77 done', 'good d>s>p same answer; big Idempotency key'],
        ['What if the clock on the phone is wrong? Order by server time or a sequence number. ^ What if it was offline for a week? Send everything after its last cursor. If that is too old, start from zero.', 'note p 1 Jan 1970; big Client time: only for display', 'note p ; mood p sleep; @.8 mood p ok; good s>p everything after 812; big Sync by cursor'],
        ['What if somebody sends a hundred megabytes of JSON? The door says no: too large. ^ And page one million? Offer a cursor, not page numbers.', 'bad p>s 100 MB; big 413 Too large', 'bad p>s page 1,000,000; big Cursor, not offset'],
      ], won: 'Piece two. Clients repeat, lie about time, and disappear.' },
    { t: 'Traffic', piece: 'traffic', set: 'u crowd -5.2 0 Everybody; g gateway -1 0 Door; s server 3 0 Servers; q queue 6 2.6 Queue', show: 'u g s',
      beats: [
        ['What if traffic grows tenfold in a minute? New servers need minutes. ^ So the cache takes the reads, a queue takes the writes, ^ and the door refuses the rest.', 'flood u>g>s 20; mood s sad', 'show q; send s>q; mood s ok; big Cache reads, queue writes', 'bad u>g; big Shed the rest'],
        ['What if one thing goes viral? A small cache in every server, and only one refill at a time. ^ What if one customer takes ninety percent? Limits per customer. ^ What if all want midnight? Add a random offset.', 'big Viral: local cache + single flight', 'big One big customer: limits, own shard', 'big Midnight: random offset'],
        ['What if all clients reconnect together, after a break? Wait a random, growing time. ^ And bots that buy all tickets? A waiting room, and limits per account and card.', 'flood u>g 16; big Backoff + jitter', 'mood g angry; big Waiting room + limits'],
      ], won: 'Piece three. Absorb, buffer, refuse, and spread out.' },
    { t: 'Cache', piece: 'cache', set: 'a server -4.8 0 App; c cache 0.4 -1.6 Cache; d db 5 0.6 Database', show: '*', sky: 'dusk',
      beats: [
        ['What if a hot key expires? One request refills it, the others wait, or take the old value. ^ What if many keys expire together? Add some randomness to the expiry.', 'note c expired; flood a>d 14; @1.4 mood d sad; big Single flight, serve stale', 'note c ; mood d ok; big TTL + random part'],
        ['What if people ask for things that do not exist? Remember the not found for a short time. ^ What if the database is updated, but the cache delete fails? The expiry limits the damage. Better: delete through the database log.', 'send a>c>d id 999?; big Cache the “not found”', 'good a>d new; bad a>c delete; note c old; big TTL, or delete via CDC'],
        ['What if I must see my own change at once? ^ Write it into the cache right away, or read from the leader for a few seconds.', 'big ; note c ', 'good a>c new; good a>d new; big Read your own writes'],
      ], won: 'Piece four. Every cache question is about refilling or about old data.' },
    { t: 'Database', piece: 'db', set: 'a user -5.2 -1.8 Anna; b user.teal -5.2 2.4 Ben; d db 0 0 Primary; r db.teal 5 0 Replica', show: '*',
      beats: [
        ['What if two people book the same seat? A conditional update. One wins. ^ What if two transactions wait for each other? One is killed. Retry it, and always lock in the same order.', 'good a>d; bad b>d; big UPDATE … WHERE free', 'send a>d lock 1; send b>d lock 2; mood d wow; big Deadlock: retry, fixed order'],
        ['What if the primary dies? The replica takes over in ten to sixty seconds. Reads go on, writes wait. ^ And if the old one comes back? It is fenced off, and must rejoin as a follower.', 'mood d dead; boom d; @1 crown r; big Failover: 10 to 60 s', 'mood d ok; note d follower now; good r>d; big Fencing by term'],
        ['What if somebody deletes a table? Replicas do not help. Restore to the minute before. ^ And what if the disk is full? Sounds silly, but it is one of the most common real outages. Alert at seventy percent.', 'note r empty; note d empty; big Point-in-time recovery', 'size d 1.3; mood d sad; big Alert at 70% full'],
      ], won: 'Piece five. One winner, one leader, and a real backup.' },
    { t: 'Queues and workers', piece: 'queue', set: 'd db -5.4 0 Database; q queue -1.2 0 Queue; w worker 3 0 Worker; x trash 6.2 2.4 Dead letters', show: 'd q w', sky: 'mint',
      beats: [
        ['What if a worker dies in the middle? The message comes back, and another one repeats it. So work must be repeatable. ^ What if a message always fails? After a few tries, off to the dead letters, with an alert.', 'send q>w; boom w; mood w dead; @1.2 mood w ok; @1.4 send q>w again; big Idempotent work', 'show x; send w>x #skull; big Dead letters + alert'],
        ['What if the queue keeps growing? Watch the age of the oldest message. More workers, or slow down the source. ^ What if the data is saved, but the event is never sent? Outbox: save the event together with the data.', 'size q 1.3; note q oldest: 40 min; big Alert on age', 'size q 1; note q ; good d>q event; note d data + event; big Outbox'],
        ['And if a job takes longer than its lock? ^ Renew the lock while you work, and check the fencing number when you write.', 'note w lock: 30 s, job: 50 s', 'big Renew the lease, check the token'],
      ], won: 'Piece six. Again is normal. Never is the problem.' },
    { t: 'Services and network', piece: 'net', set: 'a server -5 0 Shop; b server.pink 0 -2.2 Slow service; x building.blue 5 -2 Zone A; y building.teal 5 2.4 Zone B; f cache 0 2.4 Fallback', show: 'a b x y', sky: 'dusk',
      beats: [
        ['What if a service is slow, not dead? That is worse than dead. ^ Timeout, own thread pool, circuit breaker, and a simpler answer.', 'mood b sleep; slow a>b; mood a sad', 'bad a>b; show f; good a>f>a; mood a ok; big Timeout · bulkhead · breaker · fallback'],
        ['What if the network splits? The majority goes on, the minority refuses writes. Or both go on, and merge later. ^ What if a whole zone fails? You run in three, with room to spare.', 'bad x>y; big CP: majority · AP: merge later', 'mood x dead; boom x; good a>y; big 3 zones + spare capacity'],
        ['What if a bad version goes out? Canary, and automatic rollback. ^ What if the certificate expires? Renew it automatically, and alert thirty days before.', 'mood x ok; big Canary + rollback', 'big Alert 30 days before'],
      ], won: 'Piece seven. Slow is worse than dead, so set limits.' },
    { t: 'Money and third parties', piece: 'money', set: 'u user -5.4 0 Customer; s server -0.8 0 Shop; b bank 4.6 0 Payment provider', show: '*',
      beats: [
        ['What if the payment provider does not answer? ^ Do not think: failed. Do not think: paid. The state is unknown. ^ Ask again with the same key.', 'send u>s>b €50; @1.6 mood b sleep', 'note s UNKNOWN; mood s wow', 'mood b ok; good s>b same key; @1.2 good b>s paid once; note s PAID'],
        ['What if their message comes twice, or never? Ignore known event numbers. And ask yourself for payments that stay open. ^ What if the money is taken, but the seat is gone? An automatic refund.', 'good b>s event 5; @.7 bad b>s event 5; big Deduplicate + poll', 'good b>s>u refund; mood u ok; big Compensate'],
        ['What if our numbers and the bank’s differ? They will. Compare every day, and work through the differences. ^ And amounts? Whole cents, plus the currency. Never floating point.', 'big Daily reconciliation', 'big 4999 cents, EUR; mood u happy'],
      ], won: 'Piece eight. Unknown is a state. And cents are whole.' },
    { t: 'Data and content', piece: 'data', set: 'u user -5.2 0 Author; p db -0.8 0 Posts; f crowd 4.4 -1.8 Feeds; b bucket 4.4 2.6 Files', show: '*', sky: 'mint',
      beats: [
        ['What if a post is deleted, but it is already in a million feeds? ^ The feeds hold only the number. Filter when reading, and clean up later. ^ The same if someone makes their account private: check on read.', 'send u>p>f post 9', 'bad p>f 9 deleted; big Feeds hold IDs, filter on read', 'big Permissions: check on read'],
        ['What if the database points to a file that is not there? Upload first, then save the reference. And compare both regularly. ^ What if an upload is dangerous? Quarantine, until it is scanned.', 'bad p>b #photo missing; @1 good b>p; big Upload first, then save', 'send u>b #bug; mood b wow; big Quarantine + scan'],
        ['And daylight saving time? ^ At half past two at night, a time may exist twice, or not at all. ^ Store universal time, plus the name of the time zone.', 'sky night', 'mood * wow; big 02:30 twice, or never', 'big UTC + "Europe/Berlin"; mood * ok'],
      ], won: 'Piece nine. Check when reading, and mistrust the clock.' },
  ],
  finale: [
    ['Nine areas, but always the same few medicines. ^ Can it come twice? Make it repeatable. Clients, queues, money.', '', 'glow client green; glow queue green; glow money green; send client>queue>money; big Twice? Idempotency'],
    ['Is it too much? Limit it, and buffer it. Traffic, caches. ^ Is it dead or slow? Timeouts, and a fallback.', 'glow traffic green; glow cache green; send traffic>cache; big Too much? Limit and buffer', 'glow net green; glow db green; send db>net; big Dead or slow? Timeout and fallback'],
    ['Is it old or wrong? Check on read, and compare regularly. ^ And answer every one of them in five steps.', 'glow data green; pulse data; big Wrong? Check and reconcile', 'glow how green; pulse how; send how>client; send how>db; send how>data'],
    ['One last exercise. In your own design, find the hot key. ^ That question nearly always comes.', '', 'big Where is my hot key?; mood * happy; confetti'],
  ],
  outro: 'That was the playbook. Now comes the fun part: complete designs. We start small, with a URL shortener.',
};
