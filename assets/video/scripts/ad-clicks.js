export default {
  id: 'ad-clicks', title: 'Design an ad click aggregator', tag: 'Fast for the chart, exact for the bill',
  board: [['need', 'search', 'What we need'], ['click', 'hand', 'Catching a click'], ['stream', 'gear', 'Counting live'], ['exact', 'shield', 'Exactly once'], ['late', 'clock', 'Late clicks'], ['bill', 'coin', 'The exact bill'], ['topk', 'medal', 'Top K'], ['edge', 'bug', 'Edge cases']],
  intro: [
    ['Click. Somewhere, somebody pays twenty cents. A billion times a day.', ''],
    ['The chart must be fast, and the bill must be exact. Two wishes, two paths. This is the model question for stream processing.', 'pulse stream; @1 pulse bill'],
  ],
  chapters: [
    { t: 'What we need', piece: 'need', set: 'u crowd -5 0 Clicks; s cloud 0 0 Our system; d screen 5 -2 Chart; b coin 5 2.4 Bill', show: '*',
      beats: [
        ['Record each click, and send the user on to the shop. ^ Show the clicks per ad and minute, within one minute. And the bill must be exact.', 'send u>s', 'good s>d ~1 min; good s>b exact'],
        ['A billion a day is twelve thousand per second, fifty thousand at the peak. ^ Two hundred gigabytes of raw data each day. ^ But summed up per minute, the tables are tiny. And charts read only those.', 'flood u>s 18; big 12k/s, peak 50k/s', 'big 200 GB a day, raw', 'big Read sums, not clicks'],
      ], won: 'Piece one. Count before anybody asks.' },
    { t: 'Catching a click', piece: 'click', set: 'u user -5.4 0 User; c server -1.2 0 Click service; k log 3 0 Log (Kafka); a shop 1 3.8 Advertiser', show: '*', sky: 'mint',
      beats: [
        ['The click comes to us first. ^ We put it into a log, and send the user to the shop at once. That takes a few milliseconds. ^ No counting here. The log is safe and fast, and keeps everything for days.', 'send u>c ad 7', 'good c>k; good c>a; mood u happy', 'big Log first, count later'],
        ['Why not write directly into a database, and group later? At a hundred per second, do that! ^ At fifty thousand, each chart would read billions of rows.', 'big 100/s: a table is fine', 'mood k happy; big 50,000/s: aggregate first'],
      ], won: 'Piece two. Write it down, send them on, count later.' },
    { t: 'Counting live', piece: 'stream', set: 'k log -5.4 0 Clicks; s gear.teal -1.6 0 Stream job; g grid 2.2 0 4x3x1.3; d screen 6.2 0 Chart', show: '*',
      beats: [
        ['A stream job reads the log, and counts per ad and minute. ^ When the minute is over, one line goes out: ad seven, twelve oh five, four hundred twelve.', 'flood k>s 14; row g 0 .purple ad, minute, clicks', 'good s>g; @.8 row g 1 .blue 7, 12:05, 412; row g 2 .teal 8, 12:05, 90'],
        ['Those lines go into a fast analytics database. ^ The chart reads a few lines, and not millions of clicks. ^ For whole years, add up again: per hour, and per day.', 'big OLAP store', 'good g>d; mood d happy', 'row g 3 .orange 7, July, 1.2 M; big Rollups: minute → hour → day'],
      ], won: 'Piece three. A river of clicks becomes one line a minute.' },
    { t: 'Exactly once', piece: 'exact', set: 'k log -5 0 Log; s gear.teal 0 0 Stream job; c bucket 0 3.8 Checkpoint; o db 5 0 Result', show: '*', sky: 'dusk',
      beats: [
        ['The job dies, and starts again. Did it count this click already? ^ It saves two things together: its counts, and its place in the log. ^ So after a crash, it goes back to exactly that point.', 'mood s dead; boom s', 'mood s ok; note c count 400, at 80; good s>c', 'good c>s; @1 send k>s from 81; big State + position, together'],
        ['And the result? It may be written twice. ^ So never say: plus one. ^ Say: the count for this ad and minute is four hundred twelve. Twice the same is still right.', 'send s>o; @.6 send s>o', 'bad s>o +1', 'good s>o = 412; note o 412; big Overwrite, do not add; mood o happy'],
      ], won: 'Piece four. Remember where you were, and overwrite.' },
    { t: 'Late clicks', piece: 'late', set: 'p phone -5 0 Phone in a tunnel; s gear.teal 0 0 Stream job; g grid 4.8 -0.2 2x2x1.8', show: '*', sky: 'mint',
      beats: [
        ['Clicked at twelve oh four, but arrived at twelve oh six. ^ It belongs to the minute when it happened. ^ So we wait a little, before a minute is closed. The watermark decides how long.', 'row g 0 .purple 12:04, 12:06; row g 1 411, 90; slow p>s 12:04', 'good s>g; @.8 cell g 1,0 .green 412; big Event time', 'big Watermark: wait ~1 min'],
        ['Later than that? The live chart ignores it. ^ But it is not lost. It is in the raw data, and the bill will count it.', 'bad p>s 12:01', 'mood p happy; big The nightly count catches it'],
      ], won: 'Piece five. The time of the click counts, not of its arrival.' },
    { t: 'The exact bill', piece: 'bill', set: 'k log -5.4 0 Log; r bucket -1.4 2.2 Raw clicks; n gear 2.4 2.2 Nightly recount; l gear.teal -1.4 -2.2 Live count; c scale 5.6 0 Bill', show: '*', sky: 'night',
      beats: [
        ['All raw clicks also go into cheap storage. ^ At night, a batch job counts them again, calmly: without doubles, without bots, and with the latecomers. ^ That number goes on the bill.', 'send k>r', 'slow r>n; note n 409, final', 'good n>c 409; mood c happy; big The bill = batch'],
        ['Live and nightly differ a little? Normal. The nightly one wins. ^ More than one percent? Then something is broken, and an alarm goes off. ^ And if there was a bug for a week? Count again from the raw data.', 'note l 412, live; big Batch wins', 'big > 1% difference: alert', 'big Raw data = you can always recount'],
      ], won: 'Piece six. Fast by day, exact at night.' },
    { t: 'Top K', piece: 'topk', set: 'b bars -2.6 0 6 Clicks per ad; m medal 4 0.4 Top 3', show: '*',
      beats: [
        ['Which hundred ads have the most clicks right now? ^ Exact: each machine counts its own ads, and sends its top hundred. Then you merge.', 'names b A, B, C, D, E, F; bars b 3 9 2 7 5 1', 'barcolor b 1 green; barcolor b 3 green; barcolor b 4 green; mood m happy; big Top K per shard, then merge'],
        ['Good enough for live trends: a Count-Min Sketch with a small list on top. A few megabytes, and slightly too high at times. ^ The last hour, sliding? Keep sixty small buckets, one per minute. Add the newest, subtract the oldest.', 'big Count-Min + heap: a few MB', 'big 60 buckets: + newest, − oldest'],
        ['The same design counts songs, videos and hashtags. ^ So you just learned three questions at once.', 'big Songs, videos, hashtags', 'confetti'],
      ], won: 'Piece seven. Top of each, then top of all.' },
    { t: 'Edge cases', piece: 'edge', set: 'x bot.red -5 0 Clicker; c server 0 0 Click service; s gear.teal 5 0 Stream job', show: '*', sky: 'dusk',
      beats: [
        ['Somebody clicks a hundred times. ^ Each shown ad has its own number, and counts only once. ^ The number is signed, and expires. So nobody can invent clicks.', 'flood x>c 20', 'bad x>c; big 1 impression ID = 1 click', 'big Signed + expires'],
        ['One ad gets half of all clicks? Then one machine is overloaded. ^ Split its key into ten parts, and add them up in a second step.', 'flood c>s 22; mood s sad', 'mood s ok; big ad7#1 … ad7#10, then sum'],
        ['Unique visitors of a month? You cannot add up the days, because the same people come back. ^ Merge HyperLogLog sketches instead. ^ And the job was down for an hour? The clicks wait in the log, and it catches up.', 'big Mon 100 + Tue 100 ≠ 200 people', 'big Merge the sketches', 'mood s dead; @1 mood s happy; @1 flood c>s 12'],
      ], won: 'Piece eight. Cheaters, giants, and people who come back.' },
  ],
  finale: [
    ['One click, two paths. ^ It is caught, written into the log, and you are in the shop.', '', 'glow need green; send need>click; glow click green'],
    ['The fast path counts it within the minute, ^ exactly once in the result, ^ even if it comes a little late.', 'send click>stream; glow stream green', 'send stream>exact; glow exact green', 'send exact>late; glow late green'],
    ['The exact path counts it again at night, for the bill. ^ And the top list is always fresh.', 'send late>bill; glow bill green', 'send bill>topk; glow topk green'],
    ['Cheaters stay outside. ^ Hard parts: doubles, late events, and hot ads.', 'send topk>edge; glow edge green', 'big Duplicates · late events · hot ads; mood * happy; confetti'],
  ],
  outro: 'That was counting. Next: doing things at the right time. The job scheduler.',
};
