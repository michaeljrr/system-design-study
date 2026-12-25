export default {
  id: 'reliability', title: 'Reliability', tag: 'Something is always broken. Stay up anyway.',
  board: [['nines', 'star', 'Counting nines'], ['tail', 'screen', 'Percentiles'], ['timeout', 'clock', 'Timeouts, retries'], ['breaker', 'bolt', 'Circuit breaker'], ['bulk', 'gateway', 'Bulkheads'], ['shed', 'hand', 'Load shedding'], ['spare', 'server', 'Redundancy'], ['disaster', 'globe', 'Disaster recovery'], ['odd', 'ghost', 'Strange failures']],
  intro: [
    ['With ten thousand machines, something is broken right now. A disk, a cable, somebody’s deploy.', ''],
    ['Reliable systems are not those where nothing fails. They are those where a failure stays small. For senior roles, these pieces make the difference.', 'pulse nines; @.8 pulse breaker; @1.6 pulse disaster'],
  ],
  chapters: [
    { t: 'Counting nines', piece: 'nines', set: 'g grid 0 0 4x2x3; ', show: '*',
      beats: [
        ['How often may it be down? People count in nines. ^ Two nines: over three and a half days a year. ^ Three nines: almost nine hours. ^ Four nines: under an hour. ^ Five nines: five minutes. For the whole year!', '', 'row g 0 .red 99%, 3.7 days / year', 'row g 1 .orange 99.9%, 8.8 hours', 'row g 2 .yellow 99.99%, 53 minutes', 'row g 3 .green 99.999%, 5.3 minutes'],
        ['Chains multiply. Three parts in a row, each with three nines, give only ninety-nine point seven. ^ Two copies side by side are different: both must fail at once. ^ Two times ninety-nine percent becomes ninety-nine point nine nine.', 'big In a row: 0.999³ = 99.7%', 'big Side by side: both must fail', 'big 1 − 0.01² = 99.99%'],
        ['Learn three short words. ^ The SLI is what you measure. ^ The SLO is your own goal. ^ The SLA is the contract, with a penalty. And what is left below one hundred percent is your error budget. Spent it all? Then stop launching, and fix.', 'big ', 'big SLI: requests under 300 ms', 'big SLO: 99.9% of them', 'big Error budget = 100% − SLO'],
      ], won: 'Piece one. Know your goal, and what one more nine costs.' },
    { t: 'Percentiles', piece: 'tail', set: 'b bars -1 0 10 Response times of 10 requests; u user 5.4 0.6 User 10', show: '*', sky: 'mint',
      beats: [
        ['Ten requests. Nine are fast, one takes two seconds. ^ The average looks fine. ^ User ten does not think so.', 'bars b 1 1 1 1 1 1 1 1 1 10; barcolor b 9 red', 'big Average: looks fine', 'mood u angry; say u Not fine!'],
        ['So use percentiles. P ninety-nine is two seconds means: one in a hundred waits longer than that.', 'big p99 = 2 s: 1 in 100 is slower'],
        ['Now one page makes a hundred calls in parallel. ^ The chance that all of them are fast? Only thirty-seven percent. ^ So sixty-three percent of your pages hit the slow one. That is tail latency amplification.', 'big 1 page = 100 calls', 'big 0.99¹⁰⁰ = 37%', 'big 63% of the pages are slow!; mood u sad; shake'],
        ['The cures: fewer calls, a time limit with partial results, ^ and hedged requests. If the first server is slow, ask a second one, and take the faster answer.', 'big Fewer calls, partial results', 'big Hedged request: ask a second one; mood u happy; bars b 1 1 1 1 1 1 1 1 1 2; barcolor b 9 green'],
      ], won: 'Piece two. Averages hide pain. Look at the slowest one percent.' },
    { t: 'Timeouts and retries', piece: 'timeout', set: 'a server -4.8 0 Caller; b server.pink 4.8 0 Service; c crowd -4.8 3.8 1,000 other callers', show: 'a b',
      beats: [
        ['Every call over a network needs a timeout. ^ Without one, you wait for ever, and so does everybody who waits for you. ^ Set it a little above the P ninety-nine of the other service.', 'send a>b', 'mood b sleep; mood a sleep; big No timeout = wait for ever', 'mood a ok; mood b ok; big Timeout: just above its p99'],
        ['It failed. Try again? Yes, but not at once. ^ Wait one second, then two, then four. That is exponential backoff. ^ And add a random part. Otherwise a thousand callers come back in the same instant.', 'bad a>b', 'send a>b 1 s; @1.5 send a>b 2 s; big Backoff: 1, 2, 4 s', 'show c; flood c>b 14; mood b wow; big + jitter (random)'],
        ['What may you retry? ^ Timeouts of safe operations, five hundred and three, and four twenty-nine after the wait. ^ Not four hundred, or four hundred and four. The answer will not change.', 'mood b ok; big ', 'big Retry: timeout, 503, 429', 'big Never retry: 400, 401, 404'],
      ], won: 'Piece three. Give up in time, come back later, and not all together.' },
    { t: 'The circuit breaker', piece: 'breaker', set: 'a server -5 0 Shop; c lock.green 0 0 Breaker: closed; b server.pink 5 0 Reviews; f cache 0 3.8 Fallback', show: 'a c b',
      beats: [
        ['Like the fuse in your house. ^ Closed: calls go through. ^ The breaker counts the failures.', '', 'good a>c>b', 'mood b sad; bad c>b; @.8 bad c>b; note c 2 of 5 failed'],
        ['Too many? It opens. ^ Now calls fail at once, without waiting, and the sick service gets time to rest. ^ The shop shows a simple answer instead: reviews are not available.', 'label c Breaker: open; glow c red; note c ; mood b sleep', 'bad a>c; big Open: fail fast', 'show f; good a>f>a no reviews now; mood a ok'],
        ['After thirty seconds, it lets one test call through. That is half-open. ^ It works? Closed again. ^ It fails? Open for another round.', 'label c Breaker: half-open; glow c yellow; mood b ok; send c>b test', 'label c Breaker: closed; glow c green; good a>c>b; mood b happy', 'big Half-open: one test call'],
      ], won: 'Piece four. Stop knocking on a door that does not open.' },
    { t: 'Bulkheads', piece: 'bulk', set: 'u crowd -5.4 0 Users; g grid -0.6 0 2x5x1 Threads; p server.green 5 -2.4 Payment; r server.pink 5 2.4 Reviews', show: '*', sky: 'dusk',
      beats: [
        ['The shop has ten threads. ^ Reviews get slow. Each call holds a thread, and waits. ^ Soon all ten are waiting for reviews. ^ And payment, which is perfectly healthy, gets no thread any more.', 'row g 0 .green t1, t2, t3, t4, t5; row g 1 .green t6, t7, t8, t9, t10', 'mood r sleep; flood g>r 6; tint g 0,* red', 'tint g 1,* red; mood u sad', 'mood p wow; big One slow helper stops everything; shake'],
        ['Ships have walls inside, so that one hole does not sink them. Do the same. ^ Reviews may use three threads, no more. ^ Now they are full, and payment goes on.', 'big Bulkhead', 'tint g *,* green; tint g 0,0 red; tint g 0,1 red; tint g 0,2 red', 'good g>p; mood p happy; mood u happy'],
        ['And decide what may be missing. ^ A page without reviews is fine. A shop without payment is not. ^ That is graceful degradation.', '', 'note r optional; note p vital', 'big Graceful degradation'],
      ], won: 'Piece five. Build walls, so a leak stays in one room.' },
    { t: 'Load shedding', piece: 'shed', set: 'u crowd -5 0 120% load; d gateway -0.8 0 Door; s server 3.6 0 Server; b bars 7 0 2 Served', show: 'u d s',
      beats: [
        ['More people come than you can serve. ^ If you let everybody in, all get slow, ^ they press reload, and it gets even worse.', 'flood u>d>s 18', 'mood s sad; note s everyone slow', 'flood u>d>s 14 reload!; mood s dead; boom s'],
        ['It is better to refuse twenty percent at the door, ^ and to serve eighty percent well.', 'mood s ok; note s ; bad u>d 503, later; @.8 bad u>d 503, later', 'good u>d>s; mood s happy; show b; names b yes, no; bars b 8 2; barcolor b 0 green; barcolor b 1 red'],
        ['Refuse the unimportant things first: background sync before search, and search before payment. ^ And drop the oldest waiting requests. Their users have already gone.', 'big Sync < search < payment', 'big Drop the oldest first'],
      ], won: 'Piece six. A friendly no is better than a slow maybe.' },
    { t: 'Redundancy', piece: 'spare', set: 'l lb -4.8 0 Load balancer; a building.blue 1.4 -3.4 Zone A; b building.pink 4 0.2 Zone B; c building.teal 1.4 3.8 Zone C', show: '*', sky: 'mint',
      beats: [
        ['Never just one of anything. ^ Active passive: a spare one waits. Simple, but has anyone ever tested it? ^ Active active: all of them work. Failover is hardly noticed.', '', 'mood b sleep; mood c sleep; good l>a; big Active-passive', 'mood b ok; mood c ok; good l>a; good l>b; good l>c; big Active-active'],
        ['How many do you need? Suppose the peak needs four servers. ^ Over three zones, take six, two in each. ^ A whole zone fails, ^ and four are left. Enough.', 'big Peak needs 4', 'note a 2 servers; note b 2 servers; note c 2 servers', 'mood b dead; boom b; note b', 'big 2 + 2 = 4 left. Enough!; good l>a; good l>c'],
      ], won: 'Piece seven. Plan so that one zone may burn at peak time.' },
    { t: 'Disaster recovery', piece: 'disaster', set: 'a building.blue -4.4 0 Region 1; b building.pink 4.4 0 Region 2; g grid 0 -2.8 4x3x1.9', show: 'a b',
      beats: [
        ['A whole region is gone. Two questions decide everything. ^ RTO: how long until we are back? ^ RPO: how much data may we lose?', 'mood a dead; boom a; sky storm', 'big RTO: how long down?', 'big RPO: how much data lost?'],
        ['You can buy four levels. Backup and restore: cheap, and hours of both. ^ Pilot light: only the database runs over there. ^ Warm standby: a small copy of everything runs. ^ Active active: close to zero, but expensive, and with conflicts.', 'big ; sky day; mood a ok; show g; row g 0 backup, hours, $', 'row g 1 pilot light, 10+ min, $$', 'row g 2 warm standby, minutes, $$$', 'row g 3 active-active, ~0, $$$$'],
        ['Another trick is cells: twenty complete copies of the system, with five percent of the users each. ^ A bad deploy then hits five percent, and not everybody.', 'big Cells: 20 × 5% of users', 'big Small blast radius; mood a happy; mood b happy'],
        ['And test it! ^ Switch regions on purpose, every month, in working hours. A failover that was never tested does not exist.', 'send a>b switch', 'big Untested failover = no failover'],
      ], won: 'Piece eight. Decide how long and how much, then practise.' },
    { t: 'Strange failures', piece: 'odd', set: 'l lb -5 0 Load balancer; a server.gray 0 -2.6 Zombie server; b server 0 1.8 Server; c crowd 5 0 Retrying clients', show: 'l a b', sky: 'dusk',
      beats: [
        ['Some failures do not look like failures. ^ Grey failure: the server says I am fine, but it is a hundred times slower. ^ So compare latencies between servers, and throw out the odd one.', '', 'send l>a>l I’m fine!; mood a sleep; note a 100× slower; big Grey failure', 'big Eject outliers; mood a dead; good l>b'],
        ['Metastable failure: the cause is long gone, ^ but all the retries keep the system on the floor. ^ Cut them off, and let traffic back in slowly.', 'big Metastable failure', 'show c; flood c>b 16; mood b dead', 'bad c>b; big Shed, then ramp up slowly; @1 mood b ok; @1.5 good c>b'],
        ['And the boring classics. ^ An expired certificate. ^ One wrong line of configuration, pushed to every server in a second. ^ Treat configuration like code: a small group first, and a way back.', '', 'big Expired certificate: alert 30 days before', 'big Bad config: everywhere in seconds; mood * wow', 'big Canary + rollback for config, too'],
      ], won: 'Piece nine. Alive but slow, healed but stuck, correct but expired.' },
  ],
  finale: [
    ['Walk through one bad night. ^ A service gets slow. You see it in the percentiles, not in the average.', '', 'glow nines green; send nines>tail; glow tail green'],
    ['The timeout ends the waiting. ^ The breaker opens. ^ The bulkhead keeps payment alive.', 'send tail>timeout; glow timeout green', 'send timeout>breaker; glow breaker green', 'send breaker>bulk; glow bulk green'],
    ['The door refuses what is too much. ^ A zone fails, and spare servers take over. ^ Even a region may go.', 'send bulk>shed; glow shed green', 'send shed>spare; glow spare green', 'send spare>disaster; glow disaster green'],
    ['And you even thought about the strange ones. ^ For each box, say: how it fails, what the user sees, and how we notice.', 'send disaster>odd; glow odd green', 'big How does it fail? Who sees it? How do we notice?; mood * happy; confetti'],
  ],
  outro: 'That was reliability, the piece that senior interviews are made of. Next, some small magic: data structures for scale.',
};
