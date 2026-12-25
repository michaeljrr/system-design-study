export default {
  id: 'kv-store', title: 'Design a key-value store', tag: 'Build your own DynamoDB',
  board: [['need', 'search', 'What we need'], ['ring', 'globe', 'Who has the key?'], ['copies', 'db.teal', 'Three copies'], ['quorum', 'hand', 'N, W, R'], ['disk', 'log', 'Inside a node'], ['repair', 'shield', 'Healing'], ['delete', 'ghost', 'Deleting'], ['edge', 'bug', 'Edge cases']],
  intro: [
    ['Put, get, delete. Three commands, and a hundred terabytes behind them. No boss, no single point of failure.', ''],
    ['This question joins almost everything you know: hashing, copies, quorums, and repair. Watch how the pieces click.', 'pulse ring; @.5 pulse copies; @1 pulse quorum; @1.5 pulse repair'],
  ],
  chapters: [
    { t: 'What we need', piece: 'need', set: 'u server -5 0 Your app; c cloud 0 0 Key-value store; n server.teal 5 0 100 nodes', show: 'u c',
      beats: [
        ['Put a value under a key, get it back, delete it. ^ It grows by adding machines, and answers within ten milliseconds.', 'send u>c put; @.8 good c>u get', 'big Grow by adding · p99 < 10 ms'],
        ['The first question to ask: when the network splits, should it stay writable, or stay exact? ^ Today we choose writable. So there will be no leader. ^ For exact, you would take a Raft group for each shard.', 'say u Writable or exact?', 'big Always writable (AP): leaderless', 'big Exact (CP): Raft per shard'],
        ['Numbers: a hundred terabytes, three copies, four terabytes per machine. ^ That is seventy-five nodes. With some air, a hundred.', 'big 100 TB × 3 ÷ 4 TB', 'show n; big ~100 nodes'],
      ], won: 'Piece one. Simple commands, and one big decision.' },
    { t: 'Who has the key?', piece: 'ring', set: 'o ring 0 0 3.4; a server.blue 3.4<90 0 A; b server.pink 3.4<18 0 B; c server.teal 3.4<306 0 C; d server.green 3.4<234 0 D; e server.orange 3.4<162 0 E; k ball.yellow 3.4<54 0 cat', show: 'o a b c d e', sky: 'mint',
      beats: [
        ['Which of the hundred has the key cat? Nobody should have to ask a central list. ^ So put the nodes on a ring, by hash. ^ The key lands on the ring as well, and belongs to the next node.', '', 'pulse a; @.3 pulse b; @.6 pulse c; @.9 pulse d; @1.2 pulse e; big Consistent hashing', 'show k; @.8 link k-b yellow; @.8 glow b yellow'],
        ['A new node only takes over a small part. ^ In reality, each node sits at many places on the ring. Those are virtual nodes, and they keep the load even.', 'big A new node moves only a few keys', 'big Virtual nodes = even load'],
      ], won: 'Piece two. Everyone can compute where a key lives.' },
    { t: 'Three copies', piece: 'copies', set: 'o ring 0 0 3.4; a server.blue 3.4<90 0 A; b server.pink 3.4<18 0 B; c server.teal 3.4<306 0 C; d server.green 3.4<234 0 D; e server.orange 3.4<162 0 E', show: '*',
      beats: [
        ['One copy is not enough. So the next two nodes on the ring keep it, too. ^ But choose them in different zones, or a power cut takes all three.', 'glow b yellow; @.5 glow c yellow; @1 glow d yellow; big N = 3', 'note b zone 1; note c zone 2; note d zone 3'],
        ['A client may ask any node. That node becomes the coordinator, ^ and passes the write to all three.', 'crown a; note a coordinator', 'send a>b cat; send a>c cat; send a>d cat'],
        ['Is one of them down for a minute? Then a neighbour takes the write, with a note: this belongs to C. ^ When C is back, it gets its mail. That is called hinted handoff.', 'mood c dead; send a>e cat, for C; note e hint for C', 'mood c happy; good e>c; note e ; big Hinted handoff'],
      ], won: 'Piece three. Three homes, and neighbours who take your mail.' },
    { t: 'N, W and R', piece: 'quorum', set: 'a server.blue -5 0 Coordinator; x db.green 1.6 -3.4 Copy 1; y db.green 4.4 0.2 Copy 2; z db.green 1.6 3.6 Copy 3', show: '*', sky: 'mint',
      beats: [
        ['Three copies. How many must answer? You may choose, for each request. ^ W is two: a write counts as done when two have it. ^ R is two: a read asks two.', '', 'good a>x v2; good a>y v2; note x v2; note y v2; note z v1; big W = 2', 'good y>a v2; good z>a v1; big R = 2'],
        ['Two plus two is greater than three. So the groups overlap, and somebody always has the newest value. ^ And one node may be dead.', 'glow y yellow; big W + R > N', 'mood z dead; good a>x; good a>y'],
        ['One and one is the fastest, but reads may be old. ^ Write three, read one: fast reads, but a single dead node stops all writes.', 'mood z ok; big W = 1, R = 1: fast, maybe old', 'mood x dead; mood a sad; big W = 3: one dead node stops writes'],
      ], won: 'Piece four. A dial between speed and freshness.' },
    { t: 'Inside one node', piece: 'disk', set: 'w user -5.4 0 Write; l log -2 -2.2 Commit log; m cache 1.4 -2.2 Memtable; s book.teal 4.8 -2.2 Sorted files; f filter 1.4 2.4 Bloom filters', show: 'w l m s',
      beats: [
        ['Every write goes to a log first, so a crash loses nothing. ^ Then into a sorted table in memory. Done! Very fast. ^ When it is full, it is written to disk as a sorted file.', 'send w>l', 'good w>m', 'send m>s; big LSM tree'],
        ['Reading is harder. The key may be in any file. ^ So each file has a Bloom filter, which says: definitely not here. ^ In the background, files are merged, and old values thrown away.', 'mood s wow', 'show f; send f>s not here, not here, here!; big Bloom filter', 'pulse s; big Compaction'],
      ], won: 'Piece five. Append now, tidy up later.' },
    { t: 'Healing', piece: 'repair', set: 'a db.green -4.6 -1.6 Copy 1; b db.green 0 -1.6 Copy 2; c db.green 4.6 -1.6 Copy 3; r user 0 3 Reader', show: '*', sky: 'mint',
      beats: [
        ['Without a boss, copies drift apart. Three doctors take care of it. ^ Number one: read repair. A read sees an old value, and fixes it right away.', 'note a v2; note b v2; note c v1', 'send b>r v2; send c>r v1; @1.2 good r>c v2; @2 note c v2; big Read repair'],
        ['Number two: the hinted handoff for short breaks. ^ Number three: Merkle trees. Compare one hash for a million keys, and go down only where they differ.', 'good b>c mail for you; big Hinted handoff', 'send a>b same root?; big Merkle trees'],
        ['And who is alive? The nodes gossip. ^ Do not declare a slow one dead at once. Otherwise you copy terabytes for nothing.', 'send a>b; @.5 send b>c; big Gossip', 'mood c sleep; big Suspect first, then act; mood b wow'],
      ], won: 'Piece six. Repair on read, after a break, and at night.' },
    { t: 'Deleting is hard', piece: 'delete', set: 'a db.green -4.6 0 Copy 1; b db.green 0 0 Copy 2; c db.green 4.6 0 Copy 3; g ghost 4.6 3.6 cat?!', show: 'a b c', sky: 'dusk',
      beats: [
        ['You delete the cat on two copies. The third one is asleep. ^ It wakes up, and still has the cat. ^ The repair says: oh, you two are missing something! And the dead cat is back.', 'note a cat; note b cat; note c cat; mood c sleep; @1 note a ; @1 note b', 'mood c ok', 'show g; good c>b cat; good c>a cat; @1 note a cat; @1 note b cat; big It’s alive!; shake'],
        ['So do not remove it. Write a gravestone: this was deleted at that time. It is called a tombstone. ^ Now the repair spreads the deletion.', 'hide g; note a † cat; note b † cat; big Tombstone', 'good a>c † cat; @1 note c † cat; mood * happy'],
        ['Keep it for longer than the longest break, for example ten days. ^ A node that was away for longer must be rebuilt from scratch.', 'big Keep it ~10 days', 'big Away longer? Rebuild it'],
      ], won: 'Piece seven. The dead need a gravestone, or they come back.' },
    { t: 'Edge cases', piece: 'edge', set: 'u user.pink -5 -2 Client 1; v user.teal -5 2.4 Client 2; a db.green 0 0 cart; m scale 4.8 0 Merge', show: 'u v a',
      beats: [
        ['Two clients change the same key at the same moment. ^ Version vectors notice it, keep both, and let the app merge. ^ Last write wins is simpler, but one change is lost, and a node with a fast clock always wins.', 'send u>a milk; send v>a eggs', 'show m; good a>m both; big Version vectors', 'mood u sad; big Last write wins: loses one'],
        ['The write reached one copy, but we needed two. The client gets an error. ^ And later, the value shows up anyway! So repeating a write must be harmless.', 'mood u ok; bad u>a failed', 'note a milk?!; mood u wow; big Error ≠ not written'],
        ['One key is terribly hot? A cache in the client, or split the key. ^ A value of a hundred megabytes? Put it into an object store, and keep only the link.', 'big Hot key: cache or split', 'big Huge value: object store'],
      ], won: 'Piece eight. Conflicts, half-written values, hot keys, giants.' },
  ],
  finale: [
    ['Follow one write through the whole machine. ^ It is a put, and it should always work. ^ The ring says who is responsible.', '', 'glow need green; pulse need', 'send need>ring; glow ring green'],
    ['Three nodes get it. ^ Two of them say yes, so we are done.', 'send ring>copies; glow copies green', 'send copies>quorum; glow quorum green'],
    ['Inside, it goes to the log and into memory. ^ If a copy missed it, healing brings it back.', 'send quorum>disk; glow disk green', 'send disk>repair; glow repair green'],
    ['Deleted things get a gravestone, ^ and conflicts are kept, not hidden. ^ You have just built the heart of DynamoDB and Cassandra.', 'send repair>delete; glow delete green', 'send delete>edge; glow edge green', 'big The heart of Dynamo and Cassandra; mood * happy; confetti'],
  ],
  outro: 'That was the classic infrastructure question. Next comes the most famous product question: the news feed.',
};
