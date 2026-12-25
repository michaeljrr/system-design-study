export default {
  id: 'metrics', title: 'Design a monitoring system', tag: 'Awake when everything else is failing',
  board: [['need', 'search', 'What we need'], ['model', 'book', 'Series and labels'], ['collect', 'tower', 'Push or pull'], ['store', 'db', 'Storing time'], ['query', 'screen', 'Charts'], ['alert', 'bell', 'Good alerts'], ['self', 'shield', 'Who watches it?'], ['edge', 'bug', 'Edge cases']],
  intro: [
    ['Ten thousand servers, each telling how they feel, every ten seconds. And one tired human who must be woken up at the right moment. Only at the right moment.', ''],
    ['Endless writes, few reads. And it must work exactly when everything else is on fire.', 'pulse store; @.8 pulse alert; @1.6 pulse self'],
  ],
  chapters: [
    { t: 'What we need', piece: 'need', set: 's server -5.2 0 10,000 servers; m db 0 0 Metrics; c screen 5 -2 Charts; a bell 5 2.4 Alerts', show: '*',
      beats: [
        ['Collect numbers, draw charts, and raise the alarm. ^ New data within ten seconds, alarms within a minute. ^ A lost point here and there is fine. But the system must be more reliable than everything it watches.', 'flood s>m 12; @1 good m>c; @1.4 good m>a', 'big Data ~10 s · alerts < 1 min', 'big More reliable than the rest'],
        ['Ten thousand servers, a hundred numbers each, every ten seconds: a hundred thousand points per second. ^ Nine billion a day. Uncompressed a hundred and forty gigabytes. Compressed, only twelve.', 'big 100,000 points/s', 'big 140 GB → 12 GB a day'],
      ], won: 'Piece one. Many tiny numbers, and one important bell.' },
    { t: 'Series and labels', piece: 'model', set: 'g grid 0 0 4x4x2.2', show: '*', sky: 'mint',
      beats: [
        ['A metric has a name, and labels: which service, which region, which status. ^ Each combination is its own series of time and value.', 'row g 0 .purple requests, checkout, sg, 500; big name + labels', 'row g 1 .blue 12:00, 12:10, 12:20, 12:30; row g 2 .teal 3, 4, 91, 88'],
        ['How many series? Multiply. Fifty services, five regions, ten codes: two thousand five hundred. Fine. ^ Now somebody adds the user id. Times a million! ^ This is the classic way to kill a monitoring system: too many label values. High cardinality.', 'big 50 × 5 × 10 = 2,500', 'big × 1,000,000 users!; tint g 0,* red; shake', 'big Never: user ID as a label'],
        ['And three kinds of numbers. A counter only goes up. A gauge goes up and down. ^ And a histogram sorts values into buckets, for example how many requests took under a hundred milliseconds.', 'tint g 0,* purple; big Counter ↑ · Gauge ↕', 'big Histogram: values in buckets'],
      ], won: 'Piece two. Multiply your labels before they multiply you.' },
    { t: 'Push or pull', piece: 'collect', set: 'a server.blue -4.8 -2 Server A; b server.pink -4.8 2.4 Server B; c worker 0.4 0 Collector; q queue 4.8 0 Buffer', show: 'a b c',
      beats: [
        ['Pull: the collector visits each server, and asks for the numbers. ^ If one does not answer, you know at once: it is dead. ^ And the collector sets the pace, so it is never flooded.', 'send c>a; @.8 good a>c; send c>b; @.8 good b>c; big Pull (Prometheus)', 'mood b dead; bad c>b; big Dead? Noticed at once', 'mood c happy'],
        ['Push: the servers send by themselves. ^ Good for short jobs, and behind firewalls. But silence can mean two things: dead, or just quiet. ^ Behind it, a queue catches the peaks.', 'mood b ok; good a>c; @.4 good b>c; big Push (Datadog)', 'mood b sleep; mood c wow; big Silence: dead or quiet?', 'show q; send c>q'],
      ], won: 'Piece three. Ask them, or let them tell you.' },
    { t: 'Storing time', piece: 'store', set: 'c cache -5 0 Newest 2 hours; f doc 0 0 Blocks, never changed; g grid 5 0 3x2x1.7', show: 'c f',
      beats: [
        ['Points arrive in the order of time, and never change. That is a gift! ^ Keep the newest two hours in memory, then write them out as one block. ^ Old data is deleted by throwing away whole blocks. Very cheap.', 'pulse c', 'send c>f', 'boom f; @.8 mood f happy; big Drop whole blocks'],
        ['And compress. Twelve o’clock, plus ten, plus ten, plus ten. You only store that nothing changed. ^ Values also change little. So sixteen bytes shrink to about one and a half.', 'show g; row g 0 .purple time, stored; row g 1 12:00:10, +10; row g 2 12:00:20, 0', 'big 16 bytes → ~1.4 bytes'],
        ['For last year, nobody needs every ten seconds. ^ So keep averages, minima and maxima per hour. That is downsampling.', 'row g 1 .orange last week, 10 s; row g 2 .orange last year, 1 h', 'big Downsampling'],
      ], won: 'Piece four. Time only moves forward, so storing it is cheap.' },
    { t: 'Charts, and a famous trap', piece: 'query', set: 'a bars.blue -3.6 0 4 Server A; b bars.pink 3.6 0 4 Server B', show: '*', sky: 'dusk',
      beats: [
        ['The slowest one percent on server A is a hundred milliseconds. On server B, two seconds. ^ So together, is it the average, about one second? No! ^ You cannot average percentiles. Perhaps B had only ten requests.', 'names a <50, <100, <500, >1s; names b <50, <100, <500, >1s; bars a 9 1 0 0; bars b 0.4 0.3 0.2 0.3', 'big (0.1 + 2) ÷ 2 ?', 'shake; big Never average percentiles'],
        ['The right way: add up the buckets of both servers, ^ and read the percentile from the sum.', 'big Add up the buckets …', 'big … then compute p99; mood * happy'],
        ['A counter falls back to zero, because the server restarted? The query sees that it went down, and treats it as a fresh start.', 'bars a 0 0 0 0; @1 bars a 2 1 0 0; big Counter reset = restart'],
      ], won: 'Piece five. Add buckets, never average percentiles.' },
    { t: 'Good alerts', piece: 'alert', set: 'd db -5 0 Metrics; r gear 0 0 Rules; h user 5 0 On call', show: '*', sky: 'night',
      beats: [
        ['Three at night. The phone rings: a processor is at ninety percent. ^ So what? The users notice nothing. ^ After ten such nights, nobody listens any more.', 'mood h sleep; send r>h #bell CPU 90%', 'mood h angry', 'big Alert fatigue'],
        ['So alert on what users feel: errors, and slowness. ^ And only if it lasts, for example five minutes. ^ The database is down, and forty services complain? One call, not forty. Group them.', 'mood h sleep; big Symptoms, not causes', 'big “for 5 minutes”', 'flood d>r 14; @1.4 send r>h 1 call; mood h ok; big Group + suppress'],
      ], won: 'Piece six. Call seldom, and only if it hurts someone.' },
    { t: 'Who watches the watcher?', piece: 'self', set: 'm shield -4.6 0 Our monitoring; x tower.blue 4.6 0 Other system, other region; h user 0 3.2 On call', show: '*',
      beats: [
        ['What if the monitoring itself dies? Then it is quiet. Wonderfully quiet, and terribly wrong. ^ So it sends a heartbeat to a second system somewhere else: I am alive. ^ When the heartbeat stops, the other one calls.', 'mood m dead; mood h sleep', 'mood m ok; good m>x alive; @1 good m>x alive', 'mood m dead; boom m; @1 send x>h #bell; @1.6 mood h wow; big Dead man’s switch'],
        ['And in a crisis, everybody opens the charts at once. ^ So the alarm has its own path. It never waits behind a chart.', 'mood m ok; mood h ok', 'big Alert path ≠ chart path'],
      ], won: 'Piece seven. Silence must ring a bell, too.' },
    { t: 'Edge cases, logs and traces', piece: 'edge', set: 's server -5 0 Servers; c worker 0 0 Collector; l doc 5 -2 Logs; t pin 5 2.4 Traces', show: 's c', sky: 'mint',
      beats: [
        ['A label explodes to millions of values? Limit it, drop it, and tell the team. ^ No data at all? That is an alarm, too. ^ Somebody asks for a whole year in ten-second steps? Give them the hourly values.', 'flood s>c 24; bad s>c; big Limit series per metric', 'mood s sleep; big Alert on “absent”', 'mood s ok; big Downsample + cost limit'],
        ['Logs take a similar way, but with a hundred times more data. Keep them compressed in cheap storage, and index only a few labels. ^ And traces: collect all, but keep mainly the slow and the failed ones.', 'show l; send c>l; big Logs: index little', 'show t; send c>t; big Traces: tail sampling'],
      ], won: 'Piece eight. Limit labels, notice silence, and keep the interesting ones.' },
  ],
  finale: [
    ['A server gets sick. ^ Its numbers carry a few good labels, ^ and are fetched every ten seconds.', '', 'glow need green; send need>model; glow model green', 'send model>collect; glow collect green'],
    ['They are packed tightly into blocks of time, ^ and a chart shows the true percentile.', 'send collect>store; glow store green', 'send store>query; glow query green'],
    ['The error rate stays high for five minutes. One bell rings, once. ^ And if the bell itself is broken, somebody else rings.', 'send query>alert; glow alert green', 'send alert>self; glow self green'],
    ['Even an exploding label does not stop it. ^ Hard parts: cardinality, alert quality, and staying alive yourself.', 'send self>edge; glow edge green', 'big Cardinality · alert quality · own availability; mood * happy; confetti'],
  ],
  outro: 'That was monitoring. You now have seventeen full designs. Next come twenty more, in short form.',
};
