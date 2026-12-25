export default {
  id: 'sharding', title: 'Sharding', tag: 'One pile too big? Make many small ones.',
  board: [['split', 'box', 'Ways to split'], ['key', 'key', 'The shard key'], ['ring', 'globe', 'Consistent hashing'], ['hot', 'fire', 'Hot partitions'], ['after', 'bug', 'What gets hard'], ['index', 'book', 'Second index'], ['ids', 'ticket', 'Unique IDs'], ['move', 'truck', 'Resharding']],
  intro: [
    ['One database holds everything, until one day it cannot. Too much data, or too many writes.', ''],
    ['Sharding cuts the data into parts, one per machine. It solves that problem and makes everything else harder. So do it last, and do it well.', 'pulse split; @.8 pulse key; @1.6 pulse ring'],
  ],
  chapters: [
    { t: 'Ways to split', piece: 'split', set: 'u user -5.4 0 Writes; r gateway -2.4 0 Router; a db.blue 2.4 -3.2 Shard 1; b db.pink 4.6 0.2 Shard 2; c db.teal 2.4 3.6 Shard 3', show: '*',
      beats: [
        ['Three machines. Who gets which rows? ^ By range: names from A to H here, I to P there. Range queries stay easy. ^ But split by date, and everybody writes to today. One shard sweats, the others sleep.', '', 'big Range; note a A to H; note b I to P; note c Q to Z', 'note a last month; note b yesterday; note c today; flood u>r>c 10; mood c sad; mood a sleep; mood b sleep'],
        ['By hash: mix up the key, and the number decides. ^ Now the load is even. But neighbours are scattered, so range queries are gone.', 'big Hash; note a ; note b ; note c ; mood * ok; send u>r>a; @.3 send u>r>b; @.6 send u>r>c', 'big Hash: even, but no ranges'],
        ['The favourite is a mix: hash to choose the shard, and sorted inside it. ^ Latest fifty posts of user seven? One shard, one read. ^ Or keep a directory, a table that says who lives where, so you can move single big customers.', 'big Hash + sort key', 'good u>r>b>r>u user 7, latest 50', 'big Directory: a lookup table decides; mood r happy'],
      ], won: 'Piece one. Hash to spread, sort inside to read along.' },
    { t: 'Choosing the key', piece: 'key', set: 'g grid 0 0 5x3x2.8', show: '*', sky: 'mint',
      beats: [
        ['The key decides everything. A good one passes four tests. ^ Many different values. Even traffic. ^ It appears in your most common query, and it never changes.', '', 'big 1. Many values · 2. Even traffic', 'big 3. In the main query · 4. Never changes'],
        ['Posts: use the user id. The creation time looks nice, but all writes hit one shard. ^ Chat messages: the chat id. With the sender, reading one chat asks every shard.', 'big ; row g 0 .purple data, good, bad; row g 1 posts, user_id, created_at; @1 tint g 1,1 green; @2.5 tint g 1,2 red', 'row g 2 chat, chat_id, sender_id; @1 tint g 2,1 green; @2 tint g 2,2 red'],
        ['Orders: the customer. A status has only five values, so at most five shards. ^ Business software: the tenant, ^ until one customer is forty percent of everything. More on that in a moment.', 'row g 3 orders, customer_id, status; @1 tint g 3,1 green; @2 tint g 3,2 red', 'row g 4 B2B, tenant_id, one giant; @1 tint g 4,1 green', 'tint g 4,2 orange; big One tenant = 40%?'],
      ], won: 'Piece two. Many values, even load, in the query, and it stays.' },
    { t: 'Consistent hashing', piece: 'ring', set: 'o ring 0 0 3.4; a server.blue 3.4<90 0 A; b server.pink 3.4<238 0 B; c server.teal 3.4<330 0 C; d server.green 3.4<170 0 D; k1 ball.yellow 3.4<60 0 k1; k2 ball.yellow 3.4<130 0 k2; k3 ball.yellow 3.4<280 0 k3', show: 'o a b c',
      beats: [
        ['The simple way: hash modulo number of servers. ^ Add one server, and nearly every key moves. ^ The caches are cold, the databases drown.', '', 'big hash % 3 → hash % 4', 'big Almost every key moves!; mood * wow; shake'],
        ['Better: put servers on a ring. ^ Keys land on the ring too, ^ and each key walks on to the next server.', 'mood * ok; big Consistent hashing', 'show k1 k2 k3', 'link k1-a,k2-b,k3-c yellow'],
        ['Now add server D. ^ Only the keys just before it change their home. ^ All the others stay where they are.', 'show d; pulse d', 'unlink k2-b; link k2-d green; glow k2 green', 'big Only ~1/N of the keys move; mood d happy'],
        ['With few servers, the gaps are uneven. So each server gets many small spots on the ring, called virtual nodes. ^ Real databases often do something simpler: a fixed number of partitions, say four thousand, ^ and a table that says who holds which. Growing means moving whole partitions.', 'big Virtual nodes: many spots per server', 'big Or: 4,096 fixed partitions', 'big … and a table: partition → node'],
      ], won: 'Piece three. A ring, so that growing moves only a few keys.' },
    { t: 'Hot partitions', piece: 'hot', set: 'b bars 0 0 5 Load per shard; s star 5 0.6 Celebrity; u crowd -5 0.6 Fans', show: 'b', sky: 'dusk',
      beats: [
        ['A perfect hash spreads the keys. But not the fame. ^ One celebrity has more traffic than a million others. ^ And their shard burns, while the rest are bored.', 'names b S1, S2, S3, S4, S5; bars b 3 3 3 3 3', 'show s u; flood u>b 12', 'bars b 2 2 10 2 2; barcolor b 2 red; shake'],
        ['Split the key: celebrity number one, up to number ten. ^ Writes pick one at random. Reads ask all ten, and add up. ^ Do it only for hot keys, because reading gets more expensive.', 'big celebrity#1 … celebrity#10', 'bars b 4 4 4 4 4; barcolor b 2 blue', 'big Only for the hot ones'],
        ['Other medicine: put a cache in front of a hot read, ^ or give the giant customer a shard of their own.', 'big Hot read? Cache it', 'big Giant tenant? Own shard; crown s'],
      ], won: 'Piece four. Spread the keys, then watch out for the famous ones.' },
    { t: 'What gets hard', piece: 'after', set: 'u user -5.4 0 Query; r gateway -2.2 0 Router; a db.blue 2.6 -3.2 Shard 1; b db.pink 5 0.2 Shard 2; c db.teal 2.6 3.6 Shard 3', show: '*',
      beats: [
        ['After sharding, easy things become hard. ^ A query without the key must ask every shard, and merge. ^ It is as slow as the slowest one.', '', 'send u>r status = open?; @1 send r>a; @1 send r>b; @1 send r>c; big Scatter-gather', 'mood c sleep; note c slow…; mood u sad'],
        ['Global top ten? Take the top ten of each shard, and merge. That works. ^ Joins? Keep related data on the same shard. ^ Transactions over several shards? Avoid them by design, or use a saga.', 'mood c ok; note c ; mood u ok; big Top 10 of each, then merge; good a>r; good b>r; good c>r', 'big Joins: same shard', 'big Transactions: avoid, or saga'],
        ['And page one thousand of a globally sorted list? ^ Do not offer it.', 'big Page 1,000, sorted globally?', 'mood * sleep; big Just say no'],
      ], won: 'Piece five. Every query without the key asks everybody.' },
    { t: 'The second index', piece: 'index', set: 'u user -5.4 0 Login; e book.teal -0.6 -2.4 email → user; a db.blue 4.4 -3 Shard 1; b db.pink 4.4 0.6 Shard 2; c db.teal 4.4 4.2 Shard 3', show: 'u a b c',
      beats: [
        ['You sharded by user id. But at login, people type their email. ^ With a local index, each shard only knows its own users. ^ So you ask them all.', 'say u ada@mail.com', 'big Local index', 'send u>a ?; send u>b ?; send u>c ?; mood u sad'],
        ['A global index is a second table, sharded by email. ^ One lookup finds the user id, ^ a second one finds the user.', 'show e; big Global index', 'good u>e>u user 7', 'good u>b>u Ada; mood u happy'],
        ['The price: every write now touches two shards, and the index is usually a moment late. ^ Choose local when queries already contain the shard key, or writes dominate. ^ Choose global when people search by that value alone.', 'send b>e update; note e slightly late', 'big Local: cheap writes', 'big Global: cheap searches'],
      ], won: 'Piece six. A second question needs a second table.' },
    { t: 'Unique IDs', piece: 'ids', set: 'g grid 0 0.4 2x4x2.4; c clock -5.6 0.6 Clock', show: 'g',
      beats: [
        ['Counting one, two, three works in one database only. ^ With many shards, who hands out the numbers?', 'row g 0 .blue 1, 2, 3, 4', 'row g 0 .red 5, 5!, 5!, 5!; big Who counts?'],
        ['Snowflake builds a number from parts. ^ The time in milliseconds, ^ then the machine number, ^ then a counter for the same millisecond. ^ Sixty-four bits, no coordination, and roughly sorted by time.', 'big Snowflake ID; row g 0 .gray 0, , , ; row g 1 sign, , ,', 'cell g 0,1 .blue 41 bits; cell g 1,1 time', 'cell g 0,2 .pink 10 bits; cell g 1,2 machine', 'cell g 0,3 .green 12 bits; cell g 1,3 counter', 'big 4,096 IDs per ms per machine'],
        ['What if the clock jumps backwards? ^ Then the same number could come twice. So wait until the time has caught up, or refuse.', 'show c; mood c wow; big Clock jumps back!', 'big Wait, or refuse'],
        ['A random UUID needs no machine number at all, but random inserts hurt a B-tree. ^ Version seven puts the time first, then randomness. A good modern default.', 'hide c; big UUID v4: random, scattered inserts; row g 0 .purple f3a9, 07bc, e811, 52d0; row g 1 , , ,', 'big UUID v7: time first, then random; row g 0 .green time, time, random, random'],
      ], won: 'Piece seven. Time, machine, counter. No one has to ask.' },
    { t: 'Resharding without a break', piece: 'move', set: 'a server -5 0 App; o db.gray 0 -2.6 Old shards; n db.green 0 2.8 New shards; q search 4.6 0.2 Compare', show: 'a o',
      beats: [
        ['The shards are full again, and the shop must stay open. ^ Create the new ones, ^ and write to both.', 'mood o sad; note o 95% full', 'show n', 'good a>o; good a>n; big 1. Write to both'],
        ['Copy the old data in the background. ^ Then compare: read from both, and count the differences.', 'flood o>n 10; big 2. Backfill', 'show q; send o>q; send n>q; big 3. Compare; @1.6 mood q happy'],
        ['When they agree, switch the reads, shard by shard, always with a way back. ^ At last, stop the old writes, and delete the old shards later. ^ Tip: start with a thousand logical partitions on four machines. Then growing is only moving.', 'good n>a reads; big 4. Switch reads', 'mood o sleep; hide o; big 5. Retire the old', 'big 1,024 partitions on 4 machines; mood n happy'],
      ], won: 'Piece eight. Write both, copy, compare, switch, retire.' },
  ],
  finale: [
    ['Put the pieces together. ^ You choose a way to split, ^ and above all the right key.', '', 'glow split green; pulse split', 'send split>key; glow key green'],
    ['The ring keeps growth cheap. ^ Hot keys get split or cached.', 'send key>ring; glow ring green', 'send ring>hot; glow hot green'],
    ['Queries without the key are expensive, ^ so you add a second index, ^ and IDs that need no central counter.', 'send hot>after; glow after green', 'send after>index; glow index green', 'send index>ids; glow ids green'],
    ['And one day you move it all, without closing the shop. ^ But remember to say: before I shard, I try an index, a cache, replicas, and a bigger machine.', 'send ids>move; glow move green', 'big Shard last!; mood * happy; confetti'],
  ],
  outro: 'That was sharding. Now data lives on many machines, so who knows what is true right now? Next: consistency, time and consensus.',
};
