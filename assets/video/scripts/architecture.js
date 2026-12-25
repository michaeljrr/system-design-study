export default {
  id: 'architecture', title: 'Services, storage and operations', tag: 'Build it, ship it, watch it',
  board: [['split', 'building', 'Monolith or services'], ['find', 'lb', 'Finding each other'], ['run', 'server', 'Where code runs'], ['files', 'bucket', 'Object storage'], ['ship', 'rocket', 'Safe releases'], ['watch', 'screen', 'Observability'], ['tenants', 'house', 'Many customers'], ['cost', 'coin', 'Managed and cost']],
  intro: [
    ['Drawing boxes is one half of the job. The other half: who builds them, how do changes get out, and who wakes up at three in the morning?', ''],
    ['These eight pieces come in the last ten minutes of an interview. They show that you have run a real system.', 'pulse split; @.8 pulse ship; @1.6 pulse watch'],
  ],
  chapters: [
    { t: 'Monolith or microservices', piece: 'split', set: 'm building -4 0 Monolith; o server.blue 1.4 -3 Orders; p server.green 4.8 -1 Payment; e server.pink 1.4 1.4 Email; d db.blue 4.8 3 Payment’s own data', show: 'm',
      beats: [
        ['A monolith is one program with everything in it. ^ Calls are fast, one transaction covers it all, and debugging is easy. ^ But everybody ships together, and one bug can stop everything.', '', 'mood m happy; big Simple and fast', 'boom m; mood m dead; big One bug stops all'],
        ['Microservices cut it into parts. ^ Each team ships alone, and each part scales alone. ^ The price: every call goes over the network now, and data is spread out.', 'mood m ok; show o p e; big ', 'pulse o; @.4 pulse p; @.8 pulse e; big Teams ship alone', 'send o>p; @.5 bad o>e; big The network can fail'],
        ['If you split, cut by business area: orders, payments. ^ And each service owns its data. Nobody else reads its tables. ^ If two services must always ship together, they should be one.', 'big Cut by business area', 'show d; good p>d; @.8 bad o>d no!', 'big Always deployed together? Make it one'],
        ['With one team? Take the monolith. ^ Later, put a router in front, and move out one function at a time, while the old one keeps running. That is the strangler pattern.', 'crown m; mood m happy; big One team = monolith', 'send m>o; @.8 send m>p; @1.6 send m>e; big Strangler pattern'],
      ], won: 'Piece one. Split when teams get in each other’s way, not before.' },
    { t: 'Finding and talking', piece: 'find', set: 'a server.blue -5 0 Orders; r book.teal 0 -2.8 Registry; p server.green 5 -1.6 Payment 1; q server.green 5 2.4 Payment 2; s shield -2 2.4 Mesh proxy', show: 'a r p',
      beats: [
        ['Servers come and go, and their addresses change. How does orders find payment? ^ Each instance registers its name and address. ^ And callers ask by name. That is service discovery.', '', 'send p>r here I am; @1 show q; @1.2 send q>r me too', 'good a>r payment?; @1.2 send r>a two addresses; @2.2 good a>q'],
        ['Encryption, retries, limits, metrics: every service needs them. ^ A service mesh puts a small proxy next to each one, and that does it all. ^ It costs a little time, and quite some complexity.', 'big TLS + retries + limits + metrics', 'show s; big Service mesh; good a>s>q', 'big Costs latency and complexity'],
        ['And phone and web often need different data. ^ So give each its own small front layer, which combines the calls. That is a backend for frontend.', 'big ', 'big Backend for frontend'],
      ], won: 'Piece two. Ask by name, and let a proxy do the boring part.' },
    { t: 'Where the code runs', piece: 'run', set: 'v server -4.6 0 Virtual machine; c box.teal 0 0 Container; f bolt 4.6 0 Function', show: '*', sky: 'mint',
      beats: [
        ['Three homes for your code. ^ A virtual machine starts in minutes. Good for databases. ^ A container starts in seconds. Good for most services. ^ A serverless function starts almost at once, and you pay only when it runs.', '', 'pulse v; note v minutes', 'pulse c; note c seconds', 'pulse f; note f ms, cold start: s'],
        ['Functions are great for rare or spiky work. ^ But they have time limits, open many database connections, and get expensive under constant load.', 'mood f happy', 'mood f sad; big Not for constant load'],
        ['Automatic scaling has a trap. New machines take minutes. ^ So scale before the match starts, and not when it is on fire. ^ And look at the queue length, not only at the processor.', 'big Autoscaling takes minutes', 'big Scale before a known peak', 'big Scale on queue length, too'],
        ['Second trap: two hundred new servers, fifty connections each. ^ That is ten thousand connections. The database falls over, although you only wanted to help.', 'big 200 servers × 50 connections', 'shake; big 10,000 connections: database down; mood * wow'],
      ], won: 'Piece three. Minutes, seconds, milliseconds. Pick what the load needs.' },
    { t: 'Object storage', piece: 'files', set: 'u user -5.2 0 User; a server -0.4 -2.4 App; s bucket 4.6 0.6 Object store; d db -0.4 2.8 Database', show: '*',
      beats: [
        ['A two gigabyte video does not belong in a database. ^ And it should not run through your app servers either. ^ Object storage keeps whole files, each under a key.', 'bad a>d #video 2 GB', 'slow u>a #video; mood a sad', 'pulse s; mood a ok; big Key → whole file'],
        ['The trick: the user asks the app for permission. ^ The app returns a signed link, good for a few minutes. ^ And the user uploads directly to the store. ^ The database keeps only the details.', 'send u>a may I?', 'good a>u signed link; big Presigned URL', 'good u>s #video direct', 'send a>d name, size, key'],
        ['How can it promise never to lose a file? Erasure coding. ^ Cut the file into ten pieces, and compute four extra ones. ^ Any four may be lost, and you can still rebuild it. ^ That takes one point four times the space, not three times.', 'big Erasure coding', 'big 10 data + 4 parity pieces', 'boom s; mood s happy; big Any 4 may be lost', 'big 1.4× the space, not 3×'],
      ], won: 'Piece four. Files go straight to the store, with a signed ticket.' },
    { t: 'Safe releases', piece: 'ship', set: 'l lb -4.8 0 Load balancer; a server.blue 0.6 -3 v1; b server.blue 4 -1.4 v1; c server.blue 0.6 2 v1; d server.green 4 3 v2', show: 'l a b c',
      beats: [
        ['Version two is ready. How do you get it out, without breaking everything? ^ Rolling: replace the servers one by one. ^ Simple, but going back is just as slow.', '', 'label a v2; pulse a; @.9 label b v2; @.9 pulse b; @1.8 label c v2; @1.8 pulse c; big Rolling', 'big Slow to undo'],
        ['Blue green: build a full second set, and then switch. ^ Undo is instant, but you pay double for a while.', 'label a v1; label b v1; label c v1; show d; label d v2, full set; big Blue-green', 'good l>d; mood d happy; big Switch back at once'],
        ['Canary: one percent of the users get the new version first. ^ You compare the numbers. Good? Ten percent, then everybody. ^ Bad? Only one percent ever noticed.', 'label d v2, 1%; big Canary; send l>a; send l>b; send l>c; @1 send l>d', 'big 1% → 10% → 100%; mood d happy', 'boom d; mood d dead; big Small damage, fast undo'],
        ['And a feature flag: the code is already out, but switched off. ^ Turning it on or off needs no release at all. ^ For database changes: add first, write both, move over, and only then remove.', 'mood d ok; note d flag: off; big Feature flag', 'note d flag: on; glow d green', 'big Add → write both → switch → remove'],
      ], won: 'Piece five. Small steps, and always a way back.' },
    { t: 'Noticing problems', piece: 'watch', set: 'm screen -4.8 0 Metrics; t pin 0 0 Traces; l doc 4.8 0 Logs; u user 0 3.8 On call', show: 'm t l', sky: 'dusk',
      beats: [
        ['Three windows into your system. ^ Metrics tell you: something is wrong. Cheap. ^ Traces follow one request through all services: here it is slow. ^ Logs tell you exactly what happened. Expensive.', '', 'pulse m; note m Is it broken?', 'pulse t; note t Where?', 'pulse l; note l What exactly?'],
        ['Watch four things in every service: latency, traffic, errors, and how full it is. ^ They are called the golden signals.', 'big Latency · Traffic · Errors · Saturation', 'glow m yellow'],
        ['Wake people for what users feel, not because a processor is busy. ^ Every alert needs an action. Otherwise people stop listening.', 'show u; mood u sleep; send m>u #bell errors above 1%; @1 mood u wow', 'big Every alert needs an action'],
        ['It is three in the morning, and everything is slow. What do you do? ^ First: was there a release in the last hour? Roll it back. ^ Then narrow it down: one endpoint or all, one zone or all? ^ The deep cause can wait for daylight.', 'sky night; mood u wow', 'big 1. Roll back', 'big 2. One or all?', 'big 3. Root cause: tomorrow; mood u ok'],
      ], won: 'Piece six. Metrics say that, traces say where, logs say why.' },
    { t: 'Many customers, one system', piece: 'tenants', set: 'a house.blue -5 0 Shared tables; b house.pink 0 0 Own schema; c house.teal 5 0 Own database', show: '*', sky: 'mint',
      beats: [
        ['Your software has a thousand companies as customers. Do they share a flat? ^ Shared tables: cheapest. But one forgotten filter, and a company sees the data of another. ^ An own schema each is the middle way. ^ An own database is the safest, and the most expensive.', '', 'pulse a; note a $; big WHERE tenant_id = …', 'pulse b; note b $$; big ', 'pulse c; note c $$$'],
        ['Small customers share, and very large or regulated ones get their own. ^ Let the database check the tenant as a second safety net. ^ And limit each one, so that a noisy neighbour does not keep the others awake.', 'glow a green; glow c green', 'big Row-level security', 'big Limits per tenant; mood a wow; @1 mood a happy'],
      ], won: 'Piece seven. Share the house, but lock every flat.' },
    { t: 'Managed, and what it costs', piece: 'cost', set: 'm cloud -4.4 0 Managed service; s server 0.4 0 Run it yourself; b bars 5 0 4 The bill', show: 'm s',
      beats: [
        ['Run the database yourself, or rent it? ^ Managed: backups, failover and updates are somebody else’s work. That is the default. ^ Yourself: full control, but you need the people, also at night.', '', 'mood m happy; crown m; big Managed: the default', 'uncrown m; mood s sleep; big Only if it is your core business'],
        ['Modern cloud databases keep storage and compute apart. ^ So you add machines without moving any data.', 'big Storage | Compute', 'send m>s add a node'],
        ['And talk about money. It impresses. ^ The usual big ones: traffic out of the cloud, idle servers, forgotten files, and logs. ^ Move old data to cheap storage, compress, and keep only a sample.', '', 'show b; names b traffic, idle, files, logs; bars b 9 7 5 6; big Where the money goes', 'bars b 4 3 2 2; barcolor b 0 green; barcolor b 1 green; barcolor b 2 green; barcolor b 3 green; mood * happy'],
      ], won: 'Piece eight. Rent what is not your business, and read the bill.' },
  ],
  finale: [
    ['Follow one idea into the world. ^ It starts in a monolith, or in services by business area, ^ that find each other by name.', '', 'glow split green; pulse split', 'send split>find; glow find green'],
    ['The code runs in containers. ^ Files go straight to the object store.', 'send find>run; glow run green', 'send run>files; glow files green'],
    ['A new version goes to one percent first, ^ while metrics, traces and logs are watching.', 'send files>ship; glow ship green', 'send ship>watch; glow watch green'],
    ['Many customers share it safely, ^ and somebody reads the bill. ^ Simple first. And always reversible.', 'send watch>tenants; glow tenants green', 'send tenants>cost; glow cost green', 'big Simple first, always reversible; mood * happy; confetti'],
  ],
  outro: 'That was how systems live after the drawing. Next: how to keep the wrong people out. Security.',
};
