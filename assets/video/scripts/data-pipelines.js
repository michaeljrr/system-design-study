export default {
  id: 'data-pipelines', title: 'Batch and stream processing', tag: 'From mountains of events to one number',
  board: [['mode', 'gear', 'Batch or stream'], ['mr', 'box', 'MapReduce'], ['join', 'hand', 'Big joins'], ['time', 'clock', 'Time and windows'], ['crash', 'shield', 'Checkpoints'], ['arch', 'building', 'Lambda, Kappa'], ['store', 'bucket', 'Lake, warehouse'], ['fast', 'rocket', 'Fast analytics']],
  intro: [
    ['Some systems do not answer requests. They chew through mountains of events: clicks, payments, sensor data.', ''],
    ['There are two ways to eat a mountain: all at once, or bite by bite as it grows. Let us see both.', 'pulse mode; @.8 pulse time; @1.6 pulse fast'],
  ],
  chapters: [
    { t: 'Batch or stream', piece: 'mode', set: 'b box -4.8 -2 Yesterday’s events; m gear 0 -2 Batch job; r doc 4.8 -2 Report; e tower -4.8 2.4 Live events; s gear.teal 0 2.4 Stream job; a bell 4.8 2.4 Alert', show: 'b m r',
      beats: [
        ['Batch takes a finished pile, for example everything from yesterday. ^ It works through it at night, and in the morning there is a report. ^ Something went wrong? Just run it again.', 'pulse b', 'slow b>m>r; mood r sleep', 'send b>m>r again; mood r happy; big Batch: simple to repeat'],
        ['A stream never ends. ^ Each event is handled the moment it arrives, ^ so an alert comes within seconds.', 'show e s; big ', 'flood e>s 10', 'show a; good s>a fraud!; big Stream: seconds, but harder'],
        ['Which one? Ask this. ^ Does the business act on it within seconds? ^ If not, start with an hourly batch job. Much simpler.', '', 'big Does anyone act on it within seconds?', 'big No → hourly batch; glow m green'],
      ], won: 'Piece one. Batch unless someone really acts within seconds.' },
    { t: 'MapReduce', piece: 'mr', set: 'd doc -5.6 0 10 TB of text; m1 worker.blue -2.2 -2.6 Map 1; m2 worker.blue -2.2 1.8 Map 2; r1 worker.pink 2 -2.6 Reduce cat; r2 worker.pink 2 1.8 Reduce dog; o screen 5.6 -0.4 Result', show: 'd',
      beats: [
        ['Count all words in ten terabytes. One machine would need days. ^ So a thousand machines each take a part. ^ For each word they note: word, one. That is map.', '', 'show m1 m2; send d>m1; send d>m2', 'note m1 cat 1, dog 1; note m2 cat 1, cat 1; big Map'],
        ['Now all notes with the same word travel to the same machine. That is the shuffle, ^ and it is always the expensive part, because it all goes over the network.', 'show r1 r2; send m1>r1 cat; send m1>r2 dog; send m2>r1 cat, cat; big Shuffle', 'flood m1>r2 5; flood m2>r1 5; big Shuffle = the expensive part'],
        ['Reduce adds them up. Done.', 'note r1 cat 3; note r2 dog 1; show o; good r1>o; good r2>o; big Reduce'],
        ['The classic problem is skew. ^ If one word is everywhere, one machine works for ever, while the others wait. ^ So add up early, on the map side, or split the hot word.', 'big ', 'size r1 1.35; mood r1 sad; note r1 "the" 9,000,000; mood r2 sleep; big Skew', 'size r1 1; mood r1 happy; mood r2 ok; big Pre-add, or split the hot key'],
      ], won: 'Piece two. Map, shuffle, reduce. And watch the one that never finishes.' },
    { t: 'Joining big tables', piece: 'join', set: 'a db.blue -5 -2 Orders, huge; b db.pink -5 2.4 Countries, tiny; w1 worker 0.4 -2.6 Worker 1; w2 worker 0.4 1.8 Worker 2; o doc 5 -0.4 Joined', show: 'a b w1 w2',
      beats: [
        ['Orders is huge, countries is tiny. Join them. ^ Send the whole tiny table to every worker. ^ Then the huge one never has to move. That is a broadcast join.', '', 'good b>w1 all; good b>w2 all; note w1 has countries; note w2 has countries', 'show o; send a>w1>o; send a>w2>o; big Broadcast join'],
        ['And if both are huge? ^ Then shuffle both by the join key, so that matching rows meet on the same worker. ^ Slower, but it always works.', 'label b Customers, huge; size b 1.2; note w1 ; note w2 ; big ', 'send a>w1 A–M; send b>w1 A–M; send a>w2 N–Z; send b>w2 N–Z', 'big Shuffle join'],
        ['In a stream, you join an event with a table that you keep nearby, updated by change data capture. ^ Two streams? Then keep both sides for a limited time, say one hour.', 'big Stream + table: local copy', 'big Stream + stream: remember 1 hour'],
        ['A trap: the customer moved yesterday, and you recompute last month. ^ With today’s address, history is wrong. ^ So store from when until when each version was valid.', 'mood b wow; big Recompute last month…', 'shake; big … with today’s address?', 'big valid_from · valid_to'],
      ], won: 'Piece three. Move the small table, or shuffle both.' },
    { t: 'Time and windows', piece: 'time', set: 'p phone -5.2 0 Phone in a tunnel; s gear.teal -0.4 0 Stream job; g grid 4.4 -0.2 2x3x1.3 Clicks', show: '*', sky: 'dusk',
      beats: [
        ['Count clicks per five minutes. Easy? ^ This phone clicked at twelve oh four, but was in a tunnel. ^ The event arrives at twelve oh seven. Which window does it belong to?', 'row g 0 .purple 12:00, 12:05, 12:10; row g 1 5, 2, 0', 'mood p sleep; note p click 12:04', 'mood p ok; send p>s 12:04; note s now 12:07'],
        ['Use the event time, not the arrival time. So it belongs to twelve o’clock. ^ But how long do we wait for latecomers? ^ A watermark says: I believe everything up to twelve oh five has arrived.', 'good s>g +1; @1 cell g 1,0 .green 6; big Event time, not arrival time', 'mood s wow', 'big Watermark: complete up to 12:05'],
        ['When the watermark passes the end, the window closes, and the result goes out. ^ Still later events either correct the result, ^ or go into a side pile for the nightly job.', 'tint g 1,0 teal; note s window closed', 'cell g 1,0 .yellow 7; big Late: update …', 'big … or fix it in the nightly run'],
        ['Windows come in three shapes. ^ Tumbling: side by side, no overlap. ^ Sliding: the last five minutes, updated every minute. ^ Session: until the user is quiet for half an hour.', 'note s ', 'big Tumbling: 12:00–12:05, 12:05–12:10', 'big Sliding: last 5 min, every minute', 'big Session: until 30 min of silence'],
      ], won: 'Piece four. Count by when it happened, and decide how long to wait.' },
    { t: 'State and checkpoints', piece: 'crash', set: 'l log -4.8 0 Log; s gear.teal 0 0 Stream job; c bucket 0 3.8 Checkpoint; o db 4.8 0 Results', show: 'l s o',
      beats: [
        ['The job keeps its counts in memory. ^ And memory dies with the machine.', 'flood l>s 6; note s count 412, at 90', 'mood s dead; boom s; note s ???'],
        ['So it regularly saves a checkpoint: the count, together with the position in the log. ^ After a crash, it goes back to both, ^ and reads on from there. So every event changes the count exactly once.', 'mood s ok; note s count 400, at 80; show c; good s>c save; note c 400, at 80', 'mood s dead; @1 mood s ok; @1 good c>s', 'note s count 400, at 80; send l>s 81…; @1.2 note s count 412, at 90; mood s happy'],
        ['But results that already went out may go out again. ^ So never say: add one. ^ Say: the count for this window is four hundred twelve. Twice the same is still right.', 'big Output can repeat', 'bad s>o +1', 'good s>o = 412; note o 412; big SET, do not ADD'],
      ], won: 'Piece five. Save the state and the position together.' },
    { t: 'Lambda and Kappa', piece: 'arch', set: 'l log -5 0 Events; f gear.teal 0 -2.4 Fast stream; b gear 0 2.4 Exact batch; v screen 5 0 Dashboard', show: '*', sky: 'mint',
      beats: [
        ['You want fast numbers and exact numbers. ^ Lambda runs two paths: a fast stream for now, ^ and an exact batch that corrects it at night.', '', 'send l>f>v about 410; big Lambda', 'slow l>b>v exactly 412; mood v happy'],
        ['Robust, but the same logic is written twice, ^ and sooner or later the two disagree.', 'note f version A; note b version B; big Same logic, twice', 'mood v wow'],
        ['Kappa keeps only the stream. ^ To recompute, replay the log from the beginning. ^ One code base, but replaying a year takes long.', 'hide b; note f ; big Kappa: stream only; mood v ok', 'flood l>f 14 replay', 'good f>v 412; mood v happy'],
      ], won: 'Piece six. Two paths for safety, or one path with replay.' },
    { t: 'Where the data ends up', piece: 'store', set: 'd db -5.2 0 App database; c search -2 0 CDC; l bucket 1.6 -2.2 Data lake; w building.blue 1.6 2.4 Warehouse; a user 5.4 0 Analyst', show: 'd l w a',
      beats: [
        ['A data lake holds raw files, cheaply, for everything you may need later. ^ A warehouse holds clean tables for reports. ^ A lakehouse puts tables with transactions right on top of the lake files.', 'glow l green', 'glow l off; glow w green', 'big Lakehouse: tables on lake files; glow l green'],
        ['How does the data get there? Do not export everything every night. ^ Change data capture reads the database’s own log. ^ No extra load, and even deletes are seen.', 'glow l off; glow w off; big ', 'show c; send d>c>l changes; big CDC', 'mood d happy; send c>w'],
        ['Today, most teams load first and transform later, inside the warehouse. ^ Keep the raw data. ^ Then a bug that wrote wrong numbers for a week can be fixed, and replayed.', 'big ELT: load, then transform; send l>w>a', 'glow l yellow; big Always keep the raw data', 'good l>w replay; mood a happy'],
      ], won: 'Piece seven. Raw data in the lake, clean tables for people.' },
    { t: 'Fast analytics', piece: 'fast', set: 'g grid -1.8 0 4x4x1.6; r rocket 4.6 0.4 Fast query', show: '*',
      beats: [
        ['A year of sales. The query should take one second. ^ First: store it by column, and read only the columns you need.', 'row g 0 .purple day, shop, item, price; row g 1 Mon, 1, tea, 4; row g 2 Tue, 2, mug, 9; row g 3 Wed, 1, cake, 6', 'tint g 1,3 green; tint g 2,3 green; tint g 3,3 green; big 1. Column format'],
        ['Second: partition by date. A question about Tuesday opens one folder only. ^ Third: add up in advance, per minute, hour and day.', 'tint g 1,3 white; tint g 3,3 white; tint g 2,* green; big 2. Partition by date', 'big 3. Pre-aggregate; row g 1 .teal Mon, all, all, 812; row g 2 .teal Tue, all, all, 954; row g 3 .teal Wed, all, all, 701'],
        ['A materialized view is exactly that: the stored answer of a query. ^ Very fast, and maybe slightly old.', 'big Materialized view; mood r happy', 'big Fast, but slightly old'],
        ['And if a daily job runs twice? ^ Overwrite the whole day. Never append. ^ Then twice is the same as once.', 'big The job ran twice!; shake', 'tint g 2,* yellow; big Overwrite the partition', 'tint g 2,* green; big Idempotent again; confetti'],
      ], won: 'Piece eight. Read less, and count in advance.' },
  ],
  finale: [
    ['One event travels through everything. ^ You decide batch or stream. ^ Workers map, shuffle and join it.', '', 'glow mode green; pulse mode', 'send mode>mr>join; glow mr green; @1 glow join green'],
    ['Windows count it by the time it happened, ^ and checkpoints survive the crash.', 'send join>time; glow time green', 'send time>crash; glow crash green'],
    ['An architecture gives fast and exact numbers. ^ It lands in the lake and the warehouse, ^ and the answer is ready before you ask.', 'send crash>arch; glow arch green', 'send arch>store; glow store green', 'send store>fast; glow fast green'],
    ['Do the live number and the nightly number differ? ^ The nightly one is usually right, because it has seen the latecomers. Call the live one preliminary.', '', 'big Live = preliminary, batch = final; mood * happy; confetti'],
  ],
  outro: 'That was data pipelines. All these machines will fail sometimes. Next: how to stay up anyway. Reliability.',
};
