export default {
  id: 'apis', title: 'APIs and real-time updates', tag: 'The contract between everybody',
  board: [['styles', 'gateway', 'REST, gRPC, GraphQL'], ['rules', 'doc', 'REST rules'], ['schema', 'box', 'Changing formats'], ['page', 'book', 'Pagination'], ['idem', 'key', 'Idempotency'], ['live', 'bell', 'Real-time'], ['many', 'phone', 'Million sockets'], ['long', 'clock', 'Slow work and webhooks']],
  intro: [
    ['An API is a promise. If you ask me like this, I will answer like that.', ''],
    ['In an interview you write three to five of these promises in a few minutes. Small details show that you have done it for real. Let us collect them.', 'pulse styles; @.6 pulse idem; @1.2 pulse live'],
  ],
  chapters: [
    { t: 'Three styles', piece: 'styles', set: 'u phone -5 0 App; r gateway.blue -1.2 -3.4 REST; g gateway.teal 1.2 0.2 gRPC; q gateway.pink -1.2 3.8 GraphQL; s server 5 0.2 Services', show: 'u s',
      beats: [
        ['There are three popular ways to ask. ^ REST uses plain web addresses and JSON. Everybody can read it, and every cache understands it. ^ It is the default for the outside world.', '', 'show r; good u>r>s GET /users/7', 'big REST outside'],
        ['gRPC sends small binary messages with strict types. ^ It is fast, so services use it among themselves. ^ Browsers cannot speak it directly.', 'show g', 'big gRPC inside; good g>s>g binary', 'bad u>g browser?'],
        ['With GraphQL, the client writes down exactly which fields it wants. ^ Wonderful, when many different screens need different data. ^ The price: caching is harder, and a greedy query can hurt you.', 'show q; good u>q>s name, photo', 'mood u happy', 'big GraphQL: flexible, but guard the cost; mood s sad'],
      ], won: 'Piece one. REST outside, gRPC inside, GraphQL when clients differ a lot.' },
    { t: 'REST rules worth knowing', piece: 'rules', set: 'u user -5.2 0 Client; s server 5 0 Server; g grid 0 0 4x2x2.3', show: 'u s', sky: 'mint',
      beats: [
        ['Use nouns, not verbs. ^ Post to slash orders, not slash create order. The method already is the verb.', '', 'big POST /orders; send u>s POST /orders'],
        ['GET, PUT and DELETE are idempotent. Do them twice, and the result is the same as once. ^ POST is not. Two POSTs can mean two orders. Remember that one.', 'show g; big ; row g 0 .green GET, safe to repeat; row g 1 .green PUT, safe to repeat; row g 2 .green DELETE, safe to repeat', 'row g 3 .red POST, twice = two!'],
        ['And answer with the right code. ^ Four hundred and one: who are you? Four hundred and three: I know you, but no. ^ Four hundred and nine: conflict. Four twenty-nine: too many requests. ^ Five hundred and three: we are overloaded.', '', 'row g 0 .yellow 401, who are you?; row g 1 .yellow 403, not allowed', 'row g 2 .orange 409, conflict; row g 3 .orange 429, slow down', 'row g 3 .red 503, overloaded; mood s sad'],
      ], won: 'Piece two. Nouns, honest status codes, and beware of the repeated POST.' },
    { t: 'Changing the format', piece: 'schema', set: 'o server.gray -5 0 Old server; q queue 0 0 Old messages; n server.green 5 0 New server', show: 'o n',
      beats: [
        ['You want to add a field. But you cannot update all servers in the same second. ^ So for a while, old and new live side by side, ^ and queues still hold old messages.', '', 'link o-n; say o v1; say n v2', 'show q'],
        ['Two promises, then. ^ Backward compatible: new code can read old data. ^ Forward compatible: old code can read new data, by ignoring what it does not know. You need both.', '', 'big Backward: new code reads old data; good o>q>n v1', 'big Forward: old code reads new data; good n>o v2 +email; mood o happy'],
        ['Adding an optional field is safe. ^ Renaming or removing one is not. ^ And a sneaky one: old code loads a new record, changes the name, saves it, ^ and drops the email it never understood. So keep unknown fields.', 'big Add: safe', 'big Rename or remove: breaks; mood o dead', 'big ; mood o ok; note n name, email; send n>o record', 'bad o>n saved without email; note n name; mood n wow; big Keep unknown fields'],
      ], won: 'Piece three. Only add, never rename, and keep what you do not know.' },
    { t: 'Pagination', piece: 'page', set: 'u user -5.6 1.8 Reader; g grid 1 -0.4 2x6x1.4', show: '*',
      beats: [
        ['A million posts do not fit in one answer, so we send pages. ^ The obvious way is offset: skip three, give me three more.', 'row g 0 .teal P9, P8, P7, P6, P5, P4; tint g 0,0 yellow; tint g 0,1 yellow; tint g 0,2 yellow; note u page 1', 'big OFFSET 3 LIMIT 3'],
        ['But somebody posts P ten in the meantime. ^ Everything shifts by one, ^ and on page two you see P seven again.', 'row g 0 .teal P10, P9, P8, P7, P6, P5; tint g 0,0 pink', 'tint g 0,3 yellow; tint g 0,4 yellow; tint g 0,5 yellow; note u page 2', 'tint g 0,3 red; big P7 twice!; mood u sad'],
        ['Offset is also slow. To skip a million rows, the database must walk past them. ^ A cursor says: give me what comes after P seven. ^ New posts do not matter, and an index jumps straight there. ^ Add the id as a tie-breaker, because two rows can share the same time.', 'big Skipping a million rows = reading a million rows', 'big after = P7; tint g 0,3 teal', 'tint g 0,4 green; tint g 0,5 green; mood u happy; row g 1 , , , ↑ cursor, next, next', 'big cursor = (time, id)'],
      ], won: 'Piece four. Page with a cursor, not with an offset.' },
    { t: 'Idempotency', piece: 'idem', set: 'u phone -5 0 Phone; s server 0 0 Shop; k db.yellow 0 3.8 Seen keys; b bank 5 0 Bank', show: 'u s b', sky: 'dusk',
      beats: [
        ['The most important detail of all. You press pay. ^ The shop charges your card, ^ but the answer gets lost on the way back.', 'send u>s>b pay 20', 'good b>s charged; note b 20 paid', 'bad s>u OK; mood u sad'],
        ['Did it work? The phone cannot know, so it tries again. ^ And you have paid twice.', 'say u Try again?', 'send u>s>b pay 20; note b 40 paid!; mood b wow; big Paid twice; shake'],
        ['The cure: the phone invents a random key for this purchase, and sends it along every time. ^ The server stores the key together with the result. ^ On the second try it finds the key, ^ and simply repeats the first answer. No second charge.', 'big Idempotency-Key: a81f; note b ; mood b ok; send u>s pay 20 + a81f', 'show k; good s>b>s 20; note b 20 paid; @1 send s>k a81f: OK', 'send u>s a81f again; @.8 send s>k>s seen?', 'good s>u OK (same answer); mood u happy'],
        ['Expect follow-up questions. ^ The same key with a different body? That is a client bug: return an error. ^ A second request while the first is running? Say in progress. ^ And if the server dies halfway, pass the same key on to the bank.', '', 'big Same key, other body: 422 or 409', 'big Still running: 409, in progress', 'big Pass the key on; good s>b a81f'],
      ], won: 'Piece five. Give each action a key, and doing it twice is harmless.' },
    { t: 'Real-time updates', piece: 'live', set: 'u phone -4.4 0 App; s server 4.4 0 Server', show: '*',
      beats: [
        ['How does your phone learn that something happened? ^ It can keep asking. Anything new? No. Anything new? No. That is polling. Simple, wasteful, and often good enough.', '', 'big Polling; send u>s>u new?; @1.6 send u>s>u new?; @3.2 send u>s>u new?'],
        ['Long polling asks once, ^ and the server holds the question until there is an answer.', 'big Long polling; send u>s new?; note s holding…', 'good s>u yes!; note s'],
        ['Server-sent events keep one line open, and the server talks down it. ^ Perfect for feeds, notifications, and the words of a chatbot.', 'big SSE: server → client; link u-s green; note s', 'send s>u Hel; @.4 send s>u lo; @.8 send s>u there'],
        ['A WebSocket is open in both directions. ^ Use it for chat, games and shared editing, ^ and only there, because every open socket is something you must look after.', 'big WebSocket: both ways; link u-s pink', 'send u>s hi; send s>u hey; mood u happy; mood s happy', 'note s must keep state'],
      ], won: 'Piece six. Poll if you can, stream if the server talks, socket if both do.' },
    { t: 'A million sockets', piece: 'many', set: 'a user -5.4 -2 Anna; b user.teal -5.4 2.6 Ben; g1 server.blue -1.4 -2 Gateway 1; g2 server.blue -1.4 2.6 Gateway 2; r cache 2.4 0.4 Who is where; p mail 5.4 0.4 Pub/sub', show: 'a b g1 g2',
      beats: [
        ['Anna is connected to gateway one. Ben is connected to gateway two. ^ Anna writes to Ben. How does gateway one find him?', 'link a-g1,b-g2 green', 'send a>g1 Hi Ben!; mood g1 wow; note g1 Ben who?'],
        ['We keep a little table: which user is on which gateway. ^ Look him up, ^ and forward through pub sub.', 'show r; note r Ben → G2', 'send g1>r>g1 Ben?; note g1', 'show p; good g1>p>g2>b Hi Ben!; mood b happy'],
        ['For a million connections, use ten to twenty gateways that do nothing else. ^ And beware of a restart: ^ everybody reconnects in the same second. So clients wait a random moment first.', 'big 1M sockets = 10 to 20 gateways', 'mood g1 dead; boom g1', 'big Reconnect with random delay; mood g1 ok; send a>g1; @1.1 send b>g1'],
      ], won: 'Piece seven. Dumb gateways hold the lines, a table knows who is where.' },
    { t: 'Slow work and webhooks', piece: 'long', set: 'u user -5 0 Client; s server -1 0 API; q queue 2.8 -1.8 Jobs; w worker 5.6 0.6 Worker; o shop -1 3.8 Partner shop', show: 'u s',
      beats: [
        ['Someone wants a report that takes five minutes. ^ Never keep the request open that long. ^ Answer at once: two hundred and two, accepted, and here is your job number.', 'send u>s export please', 'mood u sleep; note s 5 min?!', 'mood u ok; note s ; good s>u 202, job 42'],
        ['The job goes into a queue, and a worker does it in peace. ^ The client asks now and then, or gets a push.', 'show q w; send s>q>w #box job 42', 'send u>s>u job 42?; @1 good w>s done; @2 good s>u ready!; @2 mood u happy'],
        ['A webhook is the same idea between companies: ^ we call you when it happened. ^ Sign every call, retry for a day, add an event number for duplicates. ^ And never let users point it at your own internal addresses.', 'show o', 'good s>o paid, event 7', 'big Signed, retried, with an event ID', 'big Block private addresses (SSRF); mood s angry'],
      ], won: 'Piece eight. Say accepted now, and done later.' },
  ],
  finale: [
    ['Put it together. ^ You pick a style, follow the rules, ^ and only ever add to the format, so nobody breaks.', '', 'glow styles green; send styles>rules; glow rules green', 'send rules>schema; glow schema green'],
    ['Lists come with a cursor. ^ Anything that costs money comes with an idempotency key.', 'send schema>page; glow page green', 'send page>idem; glow idem green; pulse idem'],
    ['News travels by polling, stream or socket. ^ A million sockets need gateways and a table. ^ And slow work says accepted first.', 'send idem>live; glow live green', 'send live>many; glow many green', 'send many>long; glow long green'],
    ['One more habit: take the user from the login token, never from the request body. ^ Otherwise anyone can post as anyone.', 'big Who are you? Ask the token, not the body', 'mood * happy; confetti'],
  ],
  outro: 'That was the API piece. Behind it waits the part that is hardest to change later: the database.',
};
