export default {
  id: 'job-scheduler', title: 'Design a job scheduler', tag: 'Every day at 9:00. Really every day.',
  board: [['need', 'search', 'What we need'], ['tables', 'db', 'Plan and runs'], ['due', 'clock', 'Finding due jobs'], ['lease', 'lock', 'Leases'], ['repeat', 'gear', 'Safe to repeat'], ['peak', 'crowd', 'Midnight'], ['time', 'globe', 'Time zones'], ['edge', 'bug', 'Edge cases']],
  intro: [
    ['Send the report every morning at nine. Sounds like one line of code. With a hundred million jobs, on machines that die, it is a system.', ''],
    ['Never forget one, never run it twice at once. Eight pieces.', 'pulse due; @.8 pulse lease; @1.6 pulse peak'],
  ],
  chapters: [
    { t: 'What we need', piece: 'need', set: 'u user -5 0 You; s clock 0 0 Scheduler; w worker 5 0 Workers', show: '*',
      beats: [
        ['Once, at a certain time. Or again and again, every hour, every Monday. ^ Cancel, retry, and see what happened. ^ It starts within about two seconds, at least once, even if any machine dies.', 'send u>s 9:00, daily', 'good s>w; mood w happy', 'big ±2 s · at least once'],
        ['A hundred million runs a day: twelve hundred per second. ^ But at midnight, perhaps a hundred times more. Everybody loves midnight.', 'big ~1,200/s on average', 'sky night; flood s>w 24; mood w wow'],
      ], won: 'Piece one. On time, never forgotten, and midnight is the enemy.' },
    { t: 'The plan and its runs', piece: 'tables', set: 'g grid 0 0 5x3x2.8', show: '*', sky: 'mint',
      beats: [
        ['Two tables. The first is the plan: report, every day at nine, in Berlin time. ^ The second holds each single run: today at nine, tomorrow at nine.', 'row g 0 .purple job, plan, zone; row g 1 .blue report, daily 9:00, Berlin', 'row g 2 .purple run of, at, status; row g 3 .teal report, Mon 9:00, done; row g 4 .teal report, Tue 9:00, pending'],
        ['Job and time together are unique. ^ So even if two schedulers create Tuesday at the same moment, there is only one Tuesday.', 'big UNIQUE (job, time)', 'tint g 4,* yellow; big Created twice? Impossible'],
      ], won: 'Piece two. One plan, many runs, each of them unique.' },
    { t: 'Finding due jobs', piece: 'due', set: 'a server.blue -5 -1.8 Scheduler 1; b server.pink -5 2.4 Scheduler 2; g grid 0 0 4x1x2.6 Due now; q queue 5.4 0 Queue', show: '*',
      beats: [
        ['Every second, ask the database: which runs are due? With an index on the time, that is fast. ^ But with two schedulers, both would grab the same ones. ^ The trick: skip what is locked. The first one locks these rows, and the second simply takes the next ones.', 'row g 0 run 1; row g 1 run 2; row g 2 run 3; row g 3 run 4; send a>g due?', 'send b>g due?; mood b wow', 'tint g 0,0 blue; tint g 1,0 blue; tint g 2,0 pink; tint g 3,0 pink; mood b ok; big FOR UPDATE SKIP LOCKED'],
        ['The due runs go into a queue, and the workers take them from there. ^ Exact to the second? Load the next few minutes into memory in advance.', 'good g>q', 'big Next minutes in memory (heap)'],
        ['Why not just a queue with a delay? Fine for minutes. ^ But for next month, and for changing or cancelling, you need a database that you can ask.', 'big Queue delay: minutes', 'big DB plans, queue distributes; mood * happy'],
      ], won: 'Piece three. Several schedulers, and each one skips what is taken.' },
    { t: 'Leases', piece: 'lease', set: 'w worker.blue -4.6 0 Worker A; r ticket 0 0 Run 81; x worker.pink 4.6 0 Worker B', show: '*', sky: 'dusk',
      beats: [
        ['A worker takes run eighty-one. What if it dies? ^ It does not own the run for ever, but only for thirty seconds. While it works, it renews that. ^ No sign of life? After thirty seconds, another worker takes over.', 'good w>r mine, 30 s; note r A, 30 s', 'send w>r +30 s; @1 send w>r +30 s; big Lease + heartbeat', 'mood w dead; boom w; note r expired; @1 good x>r mine; @1.8 note r B, 30 s'],
        ['But perhaps worker A was only slow. ^ Then for a moment, both are working on it. ^ You cannot fully prevent that. So the work must be able to stand it.', 'mood w ok; send w>r', 'mood r wow; big Two at once, briefly', 'big Design for it → next piece'],
      ], won: 'Piece four. Borrowed for thirty seconds, never owned.' },
    { t: 'Safe to repeat', piece: 'repeat', set: 'w worker -5 0 Worker; m mail 0 0 Send report; d db 5 0 Sent: run 81', show: '*', sky: 'mint',
      beats: [
        ['At least once means: sometimes twice. ^ So each effect carries the number of the run. ^ Report for run eighty-one was already sent? Then do nothing.', 'send w>m; @.8 send w>m', 'good w>m>d 81', 'bad w>m 81 again; mood d happy; big Run ID = idempotency key'],
        ['It fails? Try again, with growing pauses. ^ After a few tries: dead letters, and a message to the owner.', 'bad w>m; @.8 bad w>m; @2 bad w>m; big Backoff', 'big Dead letter + tell the owner'],
        ['And long jobs? Give them their own queue. ^ Otherwise ten one-hour jobs block a thousand short ones.', 'big Long and short: separate queues', 'mood * happy'],
      ], won: 'Piece five. Twice is allowed. Twice the effect is not.' },
    { t: 'Midnight', piece: 'peak', set: 'b bars 0 0 7 Jobs per minute', show: '*', sky: 'night',
      beats: [
        ['Ask people when their job should run, and they say: midnight. ^ All of them.', 'names b 23:57, 23:58, 23:59, 0:00, 0:01, 0:02, 0:03; bars b 0.5 0.5 0.5 0.5 0.5 0.5 0.5', 'bars b 0.5 0.5 0.5 10 0.5 0.5 0.5; barcolor b 3 red; shake'],
        ['If it does not matter exactly, add a small random offset. ^ Prepare the runs beforehand, and start more workers before midnight, not at midnight. ^ And important ones go first.', 'bars b 0.5 0.5 0.5 3 3 2.5 2; barcolor b 3 green; big Random offset', 'big Prepare + scale before the peak', 'big Priorities'],
      ], won: 'Piece six. Spread out, or be ready before the clock strikes.' },
    { t: 'Time zones', piece: 'time', set: 'c clock -4.4 0 02:30; g globe 4.4 0 Berlin', show: '*',
      beats: [
        ['Every day at nine. But nine where? ^ Store the name of the time zone, and compute the next run from it. ^ If you only store the universal time, the report comes at ten in summer.', '', 'big 9:00 "Europe/Berlin"', 'mood c wow; big Only UTC? Wrong in summer'],
        ['And one night in spring, half past two does not exist. ^ In autumn, it exists twice. ^ So choose a rule, and write it down: for example, run once, at the next valid time.', 'sky night; note c spring: missing', 'note c autumn: twice', 'big Pick a rule and document it; mood c ok'],
        ['Whose clock is right, by the way? ^ Only one: that of the database.', '', 'big Use the database’s clock'],
      ], won: 'Piece seven. A time without a place is not a time.' },
    { t: 'Edge cases', piece: 'edge', set: 's clock -5 0 Scheduler; q queue 0 0 Queue; w worker 5 0 Worker', show: '*', sky: 'dusk',
      beats: [
        ['The job runs every five minutes, but takes seven. ^ Skip, wait in line, or run side by side? A setting for each job. Usually: skip.', 'note w 7 min; send s>q; @.7 send s>q', 'bad s>q still running; big Default: skip'],
        ['The scheduler was down for an hour. Catch up on everything? ^ The report, yes. The reminder to drink water, please not twelve times.', 'mood s dead; @1.2 mood s ok', 'big Missed runs: all, or only the last?'],
        ['One customer creates ten million jobs? Limits, and take turns between customers. ^ And a job that crashes its worker is locked into a container, with limits for time and memory.', 'flood s>q 24; big Quota + round robin', 'boom w; mood w dead; @1 mood w ok; big Container with limits'],
      ], won: 'Piece eight. Overlaps, gaps, greedy customers, and wild code.' },
  ],
  finale: [
    ['It is almost nine. ^ The plan has already created the run for today, exactly once.', '', 'glow need green; send need>tables; glow tables green'],
    ['A scheduler finds it, and skips what others have. ^ A worker borrows it for thirty seconds.', 'send tables>due; glow due green', 'send due>lease; glow lease green'],
    ['If it runs twice, nothing bad happens. ^ At midnight, the load is spread out. ^ And nine means nine where you live.', 'send lease>repeat; glow repeat green', 'send repeat>peak; glow peak green', 'send peak>time; glow time green'],
    ['Ding. Your report. ^ Hard parts: midnight, dying workers, and time zones.', 'send time>edge; glow edge green', 'big Midnight · dead workers · time zones; mood * happy; confetti'],
  ],
  outro: 'That was the scheduler. One big design is left in this row: who watches all these systems? Metrics.',
};
