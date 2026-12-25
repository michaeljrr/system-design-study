export default {
  id: 'rate-limiter', title: 'Design a rate limiter', tag: 'Ten per second, and not one more',
  board: [['need', 'hand', 'What we need'], ['bucket', 'bucketleak', 'Token bucket'], ['algos', 'scale', 'Other algorithms'], ['where', 'gateway', 'Where it lives'], ['atomic', 'lock', 'One single step'], ['fast', 'bolt', 'Less traffic'], ['fail', 'skull', 'When it fails'], ['edge', 'bug', 'Edge cases']],
  intro: [
    ['One customer sends a million requests, and all the others wait. We need somebody at the door, who counts.', ''],
    ['The system is tiny. The questions are sharp: which algorithm, how to count correctly on many servers, and what if the doorman himself falls over?', 'pulse bucket; @.8 pulse atomic; @1.6 pulse fail'],
  ],
  chapters: [
    { t: 'What we need', piece: 'need', set: 'u user -5 0 Client; d gateway 0 0 Limiter; s server 5 0 Service', show: '*',
      beats: [
        ['Limit requests by user, by key, or by address. ^ Too many? Answer four twenty-nine, and say when to try again.', 'good u>d>s; @.5 good u>d>s', 'bad u>d 429, retry in 3 s; mood u sad'],
        ['It may add only a few milliseconds. ^ A few percent of error are fine. ^ And if the limiter breaks, the product must not break with it.', 'big < 5 ms', 'big A few % off is fine', 'mood d dead; good u>d>s; big Never take the product down'],
        ['Is it big? A hundred million users, fifty bytes each: five gigabytes. It fits into memory. ^ A million requests a second: ten to twenty Redis nodes.', 'mood d ok; big 100M × 50 bytes = 5 GB', 'big 1M/s ÷ 100k = 10–20 shards'],
      ], won: 'Piece one. Fast, roughly right, and harmless when it dies.' },
    { t: 'The token bucket', piece: 'bucket', set: 'b bucketleak -0.6 -0.6 Bucket, holds 5; c coin -5 -0.6 Refill: 1 per second; u user 4.6 -0.6 Client; n bars 4.6 3.6 1 Tokens', show: 'b c u', sky: 'mint',
      beats: [
        ['The favourite. Imagine a bucket with five tokens. ^ Each second, one new token drops in, until it is full. ^ Each request takes one out.', 'show n; names n tokens; bars n 10', 'send c>b +1', 'good u>b; bars n 8'],
        ['A burst of five requests at once? Allowed. That is nice for real users. ^ The sixth finds an empty bucket: rejected. ^ A second later, there is a new token.', 'good u>b; @.2 good u>b; @.4 good u>b; @.6 good u>b; @.8 good u>b; @1.2 bars n 0; barcolor n 0 red', 'bad u>b 429; mood u sad', 'send c>b +1; @.8 bars n 2; barcolor n 0 green; @1.4 good u>b; mood u ok'],
        ['No timer is needed. Store only two numbers per user: the tokens, and the time of the last visit. ^ At the next request, compute how many would have dropped in since then.', 'big Store: tokens, last time', 'big tokens + seconds × rate, max 5; mood b happy'],
      ], won: 'Piece two. Two numbers per person, bursts allowed, limits kept.' },
    { t: 'The other algorithms', piece: 'algos', set: 'g grid 0 0 2x6x1.6', show: '*', sky: 'dusk',
      beats: [
        ['The simplest one is a fixed window: a hundred per minute, then back to zero. ^ But look at the edge. A hundred at the end of this minute, a hundred at the start of the next. ^ Two hundred within a few seconds!', 'row g 0 .purple 12:00, , , 12:01, , ; row g 1 , , , , , ; big Fixed window: 100 / minute', 'cell g 1,2 .orange 100; cell g 1,3 .orange 100', 'tint g 1,2 red; tint g 1,3 red; big 200 at the edge!; shake'],
        ['A sliding log remembers the time of each request. Exact, but it needs memory. Good for five logins per hour. ^ A sliding counter mixes the last and the current window. Nearly exact, with two numbers.', 'row g 0 .purple sliding log, , , , , ; row g 1 .teal 12:01, 12:07, 12:20, 12:44, 12:58, ; big Sliding log: exact, more memory', 'row g 0 .purple last, now, , , , ; row g 1 .blue 80, 30, , , , ; big 80 × 40% + 30 = 62'],
        ['And a leaky bucket lets requests out at a constant pace. ^ Take it if the system behind needs a smooth flow. ^ For everything else: token bucket.', 'row g 0 .purple leaky, , , , , ; row g 1 .green 1, 1, 1, 1, 1, 1; big Leaky bucket: smooth output', 'mood g happy', 'big Default: token bucket'],
      ], won: 'Piece three. Know all five, and take the token bucket.' },
    { t: 'Where it lives', piece: 'where', set: 'u crowd -5.6 0 Clients; a gateway.purple -1.4 -2 Gateway 1; b gateway.blue -1.4 2.4 Gateway 2; r cache 2.6 0.2 Redis; s server 6 0.2 Services', show: 'u a b s',
      beats: [
        ['Put it into the gateway. One place, before any expensive work is done. ^ In the client? That is only politeness, not protection.', 'send u>a>s', 'big Client-side = politeness'],
        ['But we have many gateways. If each one counts alone, a user gets the limit several times. ^ So they share the buckets, in Redis. ^ With many nodes, the user id decides which one is responsible.', 'note a 5 left; note b 5 left; mood a wow; big 2 gateways = 2× the limit?', 'note a ; note b ; show r; good a>r; good b>r; big Shared buckets', 'big shard = hash(user)'],
      ], won: 'Piece four. At the door, with one shared notebook.' },
    { t: 'One single step', piece: 'atomic', set: 'a gateway.purple -4.8 -2 Gateway 1; b gateway.blue -4.8 2.4 Gateway 2; r cache 2 0 Redis: 1 token', show: '*', sky: 'dusk',
      beats: [
        ['One token is left. Both gateways ask at the same moment. ^ One left, says Redis, to both. ^ Both let the request in. Two requests for one token!', 'send a>r how many?; send b>r how many?', 'good r>a 1; good r>b 1', 'note a allow; note b allow; mood r wow; shake; big Read, check, write = race'],
        ['The cure: do everything in one step inside Redis, as a small Lua script. ^ Refill, check, take, save. Nobody can come in between. ^ Now the second one gets a no.', 'note a ; note b ; mood r ok; big One Lua script', 'note r refill → check → take', 'good a>r>a yes; @1.2 bad b>r no'],
        ['And use the clock of Redis, not those of the gateways. They differ. ^ Set an expiry, and sleeping users disappear by themselves.', 'big Use Redis’ clock', 'big Expiry cleans up; mood r happy'],
      ], won: 'Piece five. Check and take together, or do not count at all.' },
    { t: 'Less traffic to Redis', piece: 'fast', set: 'a gateway -4.4 0 Gateway; r cache 4.4 0 Redis; c coin -4.4 3.8 10 local tokens', show: 'a r', sky: 'mint',
      beats: [
        ['A question to Redis for each request takes time. ^ So fetch ten tokens at once, and spend them locally. ^ Ten times fewer calls. And only slightly less exact.', 'send a>r>a; @1.4 send a>r>a', 'show c; good r>a 10 tokens', 'big 10× fewer calls'],
        ['Several rules at once, ten per second and a thousand per hour? ^ Check both in the same script, and take a token only if both agree.', 'big 10 / s and 1,000 / h', 'good a>r both ok?; big All or nothing'],
      ], won: 'Piece six. Buy tokens by the dozen.' },
    { t: 'When it fails', piece: 'fail', set: 'u user -5 0 Client; a gateway 0 0 Gateway; r cache 0 3.8 Redis; p server.green 5 -2 Products; l lock 5 2 Login', show: '*', sky: 'dusk',
      beats: [
        ['Now the famous question: Redis is down. What do you do? ^ Fail open: let requests in, with a rough local limit. The shop stays open. ^ Fail closed: refuse everything.', 'mood r dead; boom r; mood a wow', 'mood a ok; good u>a>p; note a local limit; big Fail open', 'bad u>a>l; big Fail closed'],
        ['The answer is: it depends on the door. ^ Products: open. ^ Login and payment: closed, because attackers would love an open door there.', '', 'glow p green', 'glow l red; big Login, payment: closed'],
      ], won: 'Piece seven. Shops fail open, vaults fail closed.' },
    { t: 'Edge cases', piece: 'edge', set: 'o building -5 -1 Office: 5,000 people; x skull -5 3 100,000 addresses; a gateway 0.4 0.6 Limiter; s server 5.2 0.6 Service', show: 'o a s',
      beats: [
        ['Five thousand people share one office address. ^ If you limit by address, they block each other. So limit by user after the login, and generously by address before it.', 'flood o>a 12; mood o angry', 'good o>a>s; mood o happy; big By user, not only by IP'],
        ['An attacker with a hundred thousand addresses? A limit per user does not help. ^ You need the CDN, a global limit, and bot detection.', 'show x; flood x>a 20; mood a wow', 'bad x>a; big Edge + global limit'],
        ['Not all requests cost the same. A search may take ten tokens, a simple read one. ^ And introduce it gently: first only write down whom you would have blocked. Then one percent, ten, everybody.', 'big Search = 10 tokens, read = 1', 'big Log only → 1% → 10% → 100%; mood * happy'],
      ], won: 'Piece eight. Think of offices, attackers, and expensive requests.' },
  ],
  finale: [
    ['One minute, all the pieces. ^ A token bucket per user, ^ chosen over windows that leak at the edge.', '', 'glow need green; send need>bucket; glow bucket green', 'send bucket>algos; glow algos green'],
    ['It lives in the gateway, with shared counters in Redis. ^ One script makes it a single step.', 'send algos>where; glow where green', 'send where>atomic; glow atomic green'],
    ['Local tokens make it fast. ^ If Redis dies, we fail open, except at the login.', 'send atomic>fast; glow fast green', 'send fast>fail; glow fail green'],
    ['And offices, attackers and heavy requests get their own rules. ^ Hard parts: the single step, hot keys, and failure.', 'send fail>edge; glow edge green', 'big Atomic · hot keys · fail open or closed; mood * happy; confetti'],
  ],
  outro: 'That was the doorman. Next, we build a database ourselves: a distributed key-value store.',
};
