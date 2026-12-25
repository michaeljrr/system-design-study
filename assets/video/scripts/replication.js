export default {
  id: 'replication', title: 'Replication', tag: 'Copies are easy. Keeping them equal is not.',
  board: [['why', 'db', 'Why copies'], ['three', 'gear', 'Three designs'], ['sync', 'clock', 'Sync or async'], ['lag', 'user', 'Replication lag'], ['fail', 'flag', 'Failover'], ['quorum', 'hand', 'Quorums'], ['conflict', 'scale', 'Conflicts']],
  intro: [
    ['One machine, one copy of your data. One spilled coffee, and it is all gone.', ''],
    ['So we keep copies. And then a single question causes all the trouble: what if the copies differ? Seven pieces give the answer.', 'pulse why; @.8 pulse lag; @1.6 pulse quorum'],
  ],
  chapters: [
    { t: 'Why copies', piece: 'why', set: 'd db -3.6 0 Primary; a db.teal 1.2 -2.2 Copy in zone B; b db.pink 4.6 1.2 Copy in Asia; u crowd -3.6 3.8 Readers', show: 'd',
      beats: [
        ['We copy data for three reasons. ^ To survive: if one machine dies, another has it. ^ To serve more reads, by spreading the readers. ^ And to be closer to the users.', '', 'show a; good d>a copy; big 1. Survive a failure', 'show u; send u>d; @.4 send u>a; big 2. More reads', 'show b; good d>b copy; big 3. Closer to users'],
        ['One thing a copy is not: a backup. ^ Somebody deletes a table by mistake, ^ and a moment later, it is deleted on every copy. ^ You still need real backups, and you must practise restoring them.', 'big ', 'bad u>d DELETE; note d empty', 'send d>a delete; send d>b delete; @1 note a empty; @1 note b empty; mood u wow', 'big Replica ≠ backup'],
        ['And copies never help with writes. ^ Every copy has to do every write as well.', 'note a ; note b ; note d ; big Replicas do not speed up writes', 'send d>a write; send d>b write'],
      ], won: 'Piece one. Copies for survival, for reads, and for distance. Not for backups.' },
    { t: 'Three designs', piece: 'three', set: 'l db -4.8 -2 Leader; f1 db.teal -6 2 Follower; f2 db.teal -3.4 2 Follower; m1 db.pink 0 -1.6 Europe; m2 db.orange 2.4 1.8 America; n1 db.green 5.2 -2.6 Node; n2 db.green 6.8 0.4 Node; n3 db.green 5.2 3.2 Node', show: 'l f1 f2',
      beats: [
        ['Design one: a single leader. ^ All writes go to the leader, and followers copy it. ^ No conflicts, easy to understand. This is right for almost everything.', 'crown l', 'good l>f1; good l>f2', 'big Single leader: the default'],
        ['Design two: several leaders, for example one per region. ^ Both accept writes, so both can change the same thing. ^ Conflicts must be resolved. Use it for offline work, or for fast local writes.', 'show m1 m2; crown m1; crown m2; big Multi-leader', 'send m1>m2 blue; send m2>m1 red', 'mood m1 wow; mood m2 wow; big Multi-leader: resolve conflicts'],
        ['Design three: no leader at all. ^ The client writes to several nodes at once. ^ If one is down, nobody even notices. That is Cassandra, always writable and huge.', 'show n1 n2 n3; big Leaderless', 'note n1 written; note n3 written; mood n2 dead', 'mood n1 happy; mood n3 happy; big Leaderless: always writable'],
      ], won: 'Piece two. One leader unless you have a very good reason.' },
    { t: 'Wait, or not?', piece: 'sync', set: 'u user -5.4 0 Client; l db -1.6 0 Leader; a db.teal 3.4 -2.2 Follower 1; b db.pink 3.4 2.4 Follower 2', show: '*', sky: 'mint',
      beats: [
        ['The client writes. When may the leader say done? ^ Synchronous: only after the followers have it. ^ Nothing is ever lost, but one slow follower makes every write slow.', 'send u>l x = 5', 'good l>a>l; good l>b>l; @2 good l>u done; big Sync: safe, but slow', 'mood b sleep; note b slow…; mood u sad'],
        ['Asynchronous: say done at once, and copy later. ^ Fast! But if the leader dies right now, ^ the last writes are lost, although we said done.', 'mood b ok; note b ; mood u ok; send u>l x = 6; @1 good l>u done; big Async: fast, may lose', '@.6 mood l dead; @.6 boom l', 'note a x = 5; note b x = 5; mood u wow; big x = 6 is gone'],
        ['The usual compromise is semi-synchronous: wait for one follower. ^ If the leader dies, that one takes over, ^ and nothing is lost.', 'mood l ok; big Semi-sync: wait for one; send u>l x = 6; @.9 good l>a>l; @2 good l>u done', 'mood l dead; crown a; note a x = 6', 'mood a happy; mood u happy'],
      ], won: 'Piece three. Wait for one copy, not for all, and not for none.' },
    { t: 'Replication lag', piece: 'lag', set: 'u user -5 0 Mia; l db 1.4 -2.2 Leader; f db.teal 1.4 2.4 Follower, 2 s behind; g db.pink 5.2 2.4 Follower, 9 s behind', show: 'u l f',
      beats: [
        ['Mia changes her photo. The write goes to the leader. ^ She reloads the page, and reads from a follower that is two seconds behind. ^ Her old photo! Did it not work?', 'good u>l #photo new photo; @1 note l new', 'send u>f>u old photo; note f old', 'mood u sad; say u Hey, where is it?'],
        ['She needs a promise called read your own writes. ^ For a few seconds after a write, her reads go to the leader. ^ Other people may see it a little later. That is fine.', 'big Read your writes', 'good u>l>u new photo; mood u happy', 'note f new'],
        ['Second promise: monotonic reads. ^ She sees a comment on one follower, reloads on a slower one, ^ and the comment is gone. Time ran backwards! ^ So keep each user on one replica.', 'big Monotonic reads; note f ; note l', 'show g; send u>f>u comment; @2 send u>g>u no comment', 'mood u wow', 'good u>f>u always this one; mood u happy'],
        ['Third: consistent prefix. The answer must never appear before the question. ^ So data that belongs together lives on the same partition.', 'big Consistent prefix: question before answer', 'pulse f'],
      ], won: 'Piece four. Copies are late. Decide who is allowed to notice.' },
    { t: 'Failover', piece: 'fail', set: 'c cloud -4.6 -0.6 Clients; o db -0.6 -2.2 Old leader; a db.teal 4 -2 Follower A; b db.pink 4 2.4 Follower B; s bucket -0.6 2.4 Storage', show: '*', sky: 'dusk',
      beats: [
        ['The leader stops answering. ^ The followers wait for a timeout, ^ then they vote, and the one with the freshest data wins.', 'crown o; note o term 4; mood o sleep', 'send a>o alive?; send b>o alive?; big Timeout', 'send b>a vote; uncrown o; @.9 crown a; @.9 note a term 5; good c>a'],
        ['But what if the old leader was not dead, only frozen for a while? ^ It wakes up, still believes it is the boss, and writes! ^ Two leaders. That is split brain.', '', 'mood o ok; crown o; send o>s term 4', 'big Split brain!; mood a angry; mood o wow; shake'],
        ['The protection is called fencing. Every leader gets a number that only goes up. ^ The storage remembers the highest number it has seen, ^ and refuses anything older.', 'big Fencing token', 'good a>s term 5; @1 note s seen: 5', 'bad o>s term 4; @1 uncrown o; @1 mood o sad; @1 note o now a follower'],
        ['And choose the timeout with care. ^ Too short: you fail over just because of load, and make things worse. ^ Too long: the outage lasts longer.', '', 'big Too short: needless failovers', 'big Too long: longer outage'],
      ], won: 'Piece five. Elect a new leader, and fence off the old one.' },
    { t: 'Quorums', piece: 'quorum', set: 'w user -5 -1.6 Writer; r user.teal -5 2.6 Reader; a db.green 1 -3.4 Copy 1; b db.green 3 0.2 Copy 2; c db.green 1 3.6 Copy 3', show: '*',
      beats: [
        ['Three copies, no leader. How do we never read old data? With arithmetic. ^ Write to two of three. ^ Read from two of three.', '', 'good w>a v2; good w>b v2; @1 note a v2; @1 note b v2; note c v1; big W = 2', 'send b>r v2; send c>r v1; big W = 2, R = 2'],
        ['Two and two is more than three, so the groups must overlap. ^ At least one copy in the read has the newest version. ^ The rule: W plus R greater than N.', '', 'glow b yellow; mood b happy; note r takes v2', 'big W + R > N'],
        ['You can turn the dial. ^ Write to all, read from one: fast reads, but writes stop when a node is down. ^ And the fine print: two writes at the same moment still need a rule for who wins.', '', 'big W = 3, R = 1: fast reads', 'big Simultaneous writes still conflict; mood b wow'],
      ], won: 'Piece six. If the groups overlap, someone knows the truth.' },
    { t: 'Resolving conflicts', piece: 'conflict', set: 'a phone.pink -5 -1.6 Phone: +milk; b laptop -5 2.4 Laptop: +eggs; m scale 0 0.4 Merge; c shop.teal 4.8 0.4 Cart', show: '*',
      beats: [
        ['The phone adds milk, offline. The laptop adds eggs. ^ Now both versions meet. Which one is right?', 'mood a happy; mood b happy', 'send a>m milk; send b>m eggs'],
        ['Last write wins: the later timestamp survives. ^ Simple, but the milk is silently gone. ^ Fine for last seen, terrible for a cart.', 'big Last write wins', 'good m>c eggs; note c eggs; mood a sad', 'big Loses data, quietly'],
        ['Version vectors count the changes of each device. ^ They can tell: this one came later, or these two really happened side by side. ^ Then the app merges: milk and eggs.', 'big Version vector: phone 1, laptop 1', 'big Neither is newer = a real conflict', 'good m>c milk + eggs; note c milk, eggs; mood a happy; mood b happy'],
        ['Some data types always merge the same way, in any order. Those are CRDTs, for counters, sets and shared text. ^ But the best conflict is the one that never happens: ^ send all writes of one user to one region.', 'big CRDT: merges by itself', 'big Best: avoid the conflict', 'mood m happy'],
      ], won: 'Piece seven. Avoid, detect, merge. And lose nothing in silence.' },
  ],
  finale: [
    ['Now the whole story. ^ We copy for survival, reads and distance, ^ usually with one leader.', '', 'glow why green; pulse why', 'send why>three; glow three green'],
    ['Writes wait for one follower. ^ Reads may be late, so we promise users their own changes.', 'send three>sync; glow sync green', 'send sync>lag; glow lag green'],
    ['When the leader dies, we vote and fence. ^ Without a leader, quorums overlap, ^ and conflicts are merged, not dropped.', 'send lag>fail; glow fail green', 'send fail>quorum; glow quorum green', 'send quorum>conflict; glow conflict green'],
    ['In the interview, say which copy you read from, ^ and what a user sees when that copy is five seconds old.', 'big Which copy? How old may it be?', 'mood * happy; confetti'],
  ],
  outro: 'That was replication: the same data, many times. Next comes the opposite: different data on every machine. That is sharding.',
};
