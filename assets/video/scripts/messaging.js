export default {
  id: 'messaging', title: 'Queues, logs and events', tag: 'Hand it over, and do not wait',
  board: [['why', 'queue', 'Why a queue'], ['log', 'log', 'The log: Kafka'], ['deliver', 'mail', 'Delivery'], ['fail', 'skull', 'Dead letters'], ['order', 'ticket', 'Ordering'], ['press', 'filter', 'Backpressure'], ['events', 'book', 'CQRS and events']],
  intro: [
    ['In a good kitchen, the waiter does not stand next to the cook until the soup is done. He leaves a note, and goes on.', ''],
    ['That note is a message. Queues and logs carry such notes between services. Seven pieces, let us go.', 'pulse why; @.6 pulse log; @1.2 pulse press'],
  ],
  chapters: [
    { t: 'Why put something in between', piece: 'why', set: 'u crowd -5.6 0 Orders; q queue -1.4 0 Queue; w worker 2.6 0 Email worker; m mail 5.6 0 Mail service', show: 'u w m',
      beats: [
        ['Someone orders, and the shop sends an email. That takes two seconds. ^ Without a queue, the customer waits for the mail service. ^ And if it is down, the order fails too. Silly!', '', 'slow u>w>m; mood u sad', 'mood m dead; bad w>m; mood u angry'],
        ['Put a queue in between. ^ The order is written down, and the customer is done. ^ The worker sends the mail when it can.', 'mood m ok; mood u ok; show q', 'good u>q order; @1 mood u happy', 'send q>w>m #mail'],
        ['Now a spike of fifty thousand per second can wait, while the workers do five thousand. ^ If the mail service is down for an hour, orders still work. ^ And several services can listen to the same event.', 'flood u>q 16; note q buffer', 'mood m dead; note q waits safely; big Isolation', 'mood m ok; note q ; big Fan-out: one event, many readers'],
      ], won: 'Piece one. A queue makes the slow part somebody else’s time.' },
    { t: 'The log: Kafka', piece: 'log', set: 'p server -5.4 0 Producer; g grid 0.2 -0.4 3x5x1.1 Topic: orders; c worker.green 5.4 -1.6 Billing; d worker.pink 5.4 2.4 Analytics', show: 'p g',
      beats: [
        ['Kafka is not a queue, it is a log. A diary: you only add at the end. ^ It is divided into partitions. ^ The key decides which one, so all events of one customer are in the same partition, in order.', 'send p>g', 'row g 0 .blue a1, a2, , , ; row g 1 .pink b1, , , , ; row g 2 .teal c1, c2, , , ', 'big Same key → same partition → in order; cell g 0,2 .blue a3'],
        ['Reading does not delete anything. ^ Each group of readers just remembers its position, called the offset. ^ Billing may be at the end, while analytics is still far behind. They do not disturb each other.', 'big Reading does not delete', 'show c; send g>c; note c offset 3', 'show d; send g>d; note d offset 1'],
        ['So you can also go back and read again. Found a bug? Fix it, and replay last week. ^ In a group, each partition has exactly one reader. ^ Three partitions means at most three workers side by side. A fourth one is bored.', 'note d offset 0; send g>d replay; big Replay', 'big 1 partition = 1 reader per group', 'big Partitions limit your parallelism; mood d sleep'],
        ['Is it safe? With acknowledgement from all in-sync copies, and at least two of them, one broker may die. ^ And the number to watch is the consumer lag: how far the readers are behind.', 'big acks=all, min.insync.replicas=2', 'big Watch the consumer lag'],
        ['Queue or log? ^ Jobs to do, each done once: a queue. ^ Events that happened, with many readers, order and replay: a log.', '', 'big Queue: jobs to do', 'big Log: things that happened'],
      ], won: 'Piece two. A log remembers, and every reader keeps its own bookmark.' },
    { t: 'Delivery guarantees', piece: 'deliver', set: 'q queue -5 0 Queue; w worker 0 0 Worker; b bank 5 0 Account', show: '*', sky: 'dusk',
      beats: [
        ['The worker takes a message, and dies halfway. What now? ^ If it had ticked the message off first, the work is lost. That is at most once. ^ If it ticks off after the work, the message comes again. That is at least once.', 'send q>w +10; @1 mood w dead', 'big At most once: may lose', 'mood w ok; send q>w +10 again; big At least once: may repeat'],
        ['Repeating is dangerous. ^ Add ten, add ten: twice the money!', 'note b 10', 'send w>b +10; @.9 note b 20; @1 mood b wow; shake'],
        ['Exactly once delivery over a broken network is impossible. ^ But you can have the same effect: deliver at least once, and make repeats harmless. That is called idempotent.', 'big Exactly-once delivery? Impossible', 'big At least once + idempotent = what you want'],
        ['Three ways. ^ Set a value rather than adding: status is paid. ^ Store the event number together with the change, and skip known ones. ^ Or pass the number on to the outside system.', '', 'big 1. SET status = PAID', 'big 2. Remember event 81; good w>b event 81; @1 note b 10, seen 81; @1.6 bad w>b event 81', 'big 3. Pass the key on; mood b happy'],
      ], won: 'Piece three. Expect every message twice, and shrug.' },
    { t: 'When processing fails', piece: 'fail', set: 'q queue -5 0 Queue; w worker -0.4 0 Worker; d trash.red 4.8 0 Dead-letter queue; o user 2.4 3.6 On call', show: 'q w',
      beats: [
        ['One message is broken. The worker tries, ^ and crashes. The message comes back, and crashes the worker again. ^ This poison message blocks everything behind it.', 'send q>w #skull', 'boom w; mood w dead; @1.2 mood w ok; @1.3 send q>w #skull', 'boom w; mood w dead; note q all waiting; big Poison message'],
        ['So we count the attempts, and wait a little longer after each one. ^ After five, it moves to the dead-letter queue. ^ The rest flows again, ^ and a human gets an alert.', 'mood w ok; note w try 5 of 5; big ', 'show d; good w>d #skull', 'note q ; note w ; good q>w; @.8 good q>w; mood w happy', 'show o; send d>o look here!'],
        ['Fix the bug, then send the dead letters through again. ^ A dead-letter queue that nobody looks at is just a slow way to lose data.', 'good d>q #doc fixed', 'big No alert = silent data loss; mood o wow'],
      ], won: 'Piece four. Try a few times, set it aside, and tell someone.' },
    { t: 'Ordering', piece: 'order', set: 'a user -5.2 -1.8 Anna; b user.teal -5.2 2.4 Ben; p log 0.2 -1.8 Partition 1; r log 0.2 2.4 Partition 2; w worker 5 -1.8 Reader 1; x worker.pink 5 2.4 Reader 2', show: '*', sky: 'mint',
      beats: [
        ['Global order means one line and one reader. Slow. ^ But who needs that? Anna’s events must be in order, Ben’s too. ^ Between the two, nobody cares.', '', 'send a>p>w 1; @.6 send a>p>w 2; send b>r>x 1; @.6 send b>r>x 2', 'big Order per key is enough'],
        ['Careful with retries. Event one fails, and goes to a retry queue. ^ Event two overtakes it. The order is broken. ^ If order matters, stop only this key, and let the others go on.', 'bad p>w 1', 'send p>w 2; mood w wow; big Overtaken!', 'note p Anna paused; good r>x 3; big Pause one key only'],
        ['Or give each event a version. ^ The reader keeps the highest one, and ignores anything older.', 'note p ; big Version in the event', 'good p>w v2; @1 note w v2; @1.2 bad p>w v1'],
      ], won: 'Piece five. Order per key, and versions for latecomers.' },
    { t: 'Backpressure', piece: 'press', set: 'p server -5.4 0 Producers; q queue -1.6 0 Queue; w worker 2.2 0 Worker; b bars 6 0 3 Waiting', show: '*',
      beats: [
        ['Work arrives faster than it is done. ^ The queue grows, and grows. ^ A queue does not give you capacity. It only gives you time.', 'flood p>q 14; names b 9:00, 9:10, 9:20', 'bars b 2 5 10; barcolor b 2 red', 'big A queue only buys time; mood w sad'],
        ['What can you do? ^ Add workers, up to the number of partitions. ^ Limit the queue, and say no: too many requests. ^ Or drop what nobody needs any more.', 'big ', 'size w 1.3; big More workers', 'bad p>q 429; big Say no early', 'bars b 2 5 4; barcolor b 2 blue; big Drop expired work'],
        ['A nice calculation. The system was down for two hours. ^ You have only ten percent spare capacity. ^ So catching up takes twenty hours! Plan for that.', 'big 2 hours of backlog', 'big 10% spare capacity', 'big 2 h ÷ 0.1 = 20 hours to catch up; mood w wow'],
      ], won: 'Piece six. If the pile only grows, slow down the source.' },
    { t: 'CQRS and event sourcing', piece: 'events', set: 'u user -5.4 0 User; w db -1.6 -2.2 Write model; l log 2.2 -2.2 Events; r cache 2.2 2.4 Read model; s search -1.6 2.4 Search view', show: 'u w',
      beats: [
        ['Sometimes one data model cannot serve both writing and reading. ^ So split them. Writes go to a clean, safe model, ^ and events flow out of it, ^ into views that are made for reading. That is CQRS.', '', 'good u>w order', 'show l; send w>l event', 'show r s; send l>r; send l>s; big CQRS'],
        ['Reads are fast now, ^ but the views are a moment late. Say so in the interview.', 'good r>u fast!; mood u happy', 'note r 1 s late; note s 1 s late'],
        ['Event sourcing goes one step further. Store only what happened: ^ plus fifty, minus twenty. ^ The balance is computed: thirty. ^ You get the full history, and can rebuild any view. The cost: old event formats live for ever.', 'big Event sourcing', 'note l +50, −20', 'big 50 − 20 = 30; note r 30', 'big Full history. Great for ledgers.'],
      ], won: 'Piece seven. Write once, and build as many views as you like.' },
  ],
  finale: [
    ['From the top. ^ A queue separates fast from slow. ^ A log lets many readers follow the same story.', '', 'glow why green; pulse why', 'send why>log; glow log green'],
    ['Messages come at least once, so repeats must be harmless. ^ Poison goes to the dead-letter queue.', 'send log>deliver; glow deliver green', 'send deliver>fail; glow fail green'],
    ['Order holds per key. ^ When it gets too much, push back. ^ And from events, you can build any view.', 'send fail>order; glow order green', 'send order>press; glow press green', 'send press>events; glow events green'],
    ['The sentence to remember: ^ I use at least once delivery, with idempotent consumers.', '', 'big At least once + idempotent consumers; mood * happy; confetti'],
  ],
  outro: 'That was messaging. And when millions of events flow, someone has to count them. Next: batch and stream processing.',
};
