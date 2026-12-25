export default {
  id: 'file-sync', title: 'Design file sync', tag: 'The same files, on every device',
  board: [['need', 'search', 'What we need'], ['chunk', 'box', 'Blocks'], ['meta', 'book', 'Files as lists'], ['up', 'phone', 'Uploading'], ['notice', 'bell', 'Noticing changes'], ['conflict', 'scale', 'Conflicts'], ['save', 'coin', 'Saving space'], ['edge', 'bug', 'Edge cases']],
  intro: [
    ['You change one word in a huge file on your laptop. Seconds later, it is on your phone. And not the whole file travelled, but only one small piece.', ''],
    ['That is Dropbox, or Google Drive. The clever ideas: blocks, lists, and never losing anybody’s work.', 'pulse chunk; @.8 pulse conflict'],
  ],
  chapters: [
    { t: 'What we need', piece: 'need', set: 'a laptop -5 0 Laptop; c cloud 0 0 Sync service; b phone 5 0 Phone', show: '*',
      beats: [
        ['Upload, download, automatic sync, old versions, and sharing. ^ Files up to fifty gigabytes. It works offline. And it never, ever loses data.', 'send a>c #doc; @1 good c>b #doc', 'big Never lose data'],
        ['A hundred million active people, ten changes a day: twelve thousand changes per second. ^ Many tiny messages about files, and a few very large transfers. ^ So keep those two apart.', 'big ~12,000 changes/s', 'send a>c; @.4 send a>c; @.8 slow a>c #box', 'big Metadata ≠ file data'],
      ], won: 'Piece one. Small notes, big files, and two separate ways.' },
    { t: 'Blocks', piece: 'chunk', set: 'f doc -5.4 0 Film.mov; g grid 1 0 2x6x1.3', show: '*', sky: 'mint',
      beats: [
        ['Cut the file into blocks of about four megabytes. ^ Each block gets a fingerprint: a hash of its content. Same content, same hash.', 'send f>g; @1 row g 0 .blue b1, b2, b3, b4, b5, b6', 'row g 1 a3f, 07c, 9be, 51d, e20, 88a; big Block name = hash of its content'],
        ['Now you change something in the middle. ^ Only one hash is different. ^ So only that block has to travel, not the whole film.', 'cell g 0,2 .orange b3’', 'cell g 1,2 c44; tint g 1,2 orange', 'big 1 of 6 blocks uploaded; mood f happy'],
        ['But what if you insert one letter at the start? Then all blocks shift, and all hashes change! ^ Solution: do not cut every four megabytes. Cut where the content has a certain pattern. ^ Then the borders move along with the text.', 'tint g 1,* red; shake; big Everything shifted!', 'big Content-defined chunking', 'tint g 1,* white; tint g 1,0 orange; cell g 1,0 b19'],
      ], won: 'Piece two. Small blocks, named after their content.' },
    { t: 'A file is a list', piece: 'meta', set: 'd db -5 0 Metadata; g grid 0 0 3x2x2.4; s bucket 5.4 0 Blocks', show: '*',
      beats: [
        ['So what is a file? Only a list of hashes, in the right order. ^ The lists live in a relational database, because they need transactions. ^ The blocks live in the object store.', 'row g 0 .purple version, blocks; row g 1 .blue v1, a3f 07c 9be', 'glow d green; send g>d', 'glow d off; glow s green; send g>s'],
        ['A new version? A new list, and most blocks are the same. ^ So old versions cost almost nothing, and you can go back at any time.', 'row g 2 .teal v2, a3f 07c c44', 'big History for free; mood d happy'],
      ], won: 'Piece three. A file is a shopping list of blocks.' },
    { t: 'Uploading', piece: 'up', set: 'a laptop -5.2 0 Laptop; m server 0 -2.4 Metadata service; d db 4.6 -2.4 Files; s bucket 1.4 2.4 Block store', show: '*', sky: 'mint',
      beats: [
        ['Step one: the laptop asks, here are my six hashes, which ones do you miss? ^ Only this one, says the service. ^ Step two: upload that block, directly to the store.', 'send a>m 6 hashes', 'good m>a missing: c44', 'good a>s c44'],
        ['Step three: commit. File, version, list of blocks. ^ Now, and only now, the new version exists. ^ First the blocks, then the list. Never the other way round, or the list points to nothing.', 'send a>m commit v2', 'good m>d v2; mood d happy', 'big Blocks first, then commit'],
      ], won: 'Piece four. Ask, upload what is missing, commit.' },
    { t: 'Noticing changes', piece: 'notice', set: 'm server -4.8 0 Sync service; l log 0 -2 Change list: 57, 58, 59; w bell 0 2.4 Wake-up; b phone 4.8 0 Phone, at 57', show: '*',
      beats: [
        ['How does the phone know? Each account has a list of changes, with numbers. ^ A small signal wakes the phone: something is new. ^ Then it asks: what came after fifty-seven?', 'pulse l', 'send m>w>b', 'send b>l after 57?; @1.2 good l>b 58, 59; @2 label b Phone, at 59'],
        ['Why so complicated? Because the signal may get lost. ^ That does not matter. The next question brings everything. ^ The signal is only a doorbell. The truth is in the list.', 'bad w>b; mood b sleep', 'mood b ok; good l>b 60, 61; label b Phone, at 61', 'big Doorbell ≠ truth; mood b happy'],
      ], won: 'Piece five. Ring the bell, then read the list from your number on.' },
    { t: 'Conflicts', piece: 'conflict', set: 'a laptop -5 -1.6 Laptop, from v2; b phone -5 2.6 Phone, from v2; m server 0.4 0 Service: v2; d doc 5.2 -1.6 Report; e doc.pink 5.2 2.6 Report (conflicted copy)', show: 'a b m d', sky: 'dusk',
      beats: [
        ['Both devices were offline, and both changed the same report. ^ The laptop commits first: based on version two. Good, now it is version three.', 'mood a sleep; mood b sleep; @1 mood a ok; @1 mood b ok', 'good a>m based on v2; label m Service: v3; good m>d'],
        ['Then the phone comes: also based on version two. But we are at three! ^ The service refuses. ^ And the phone saves its version as a second file: conflicted copy.', 'send b>m based on v2', 'bad m>b 409 conflict; mood b wow', 'show e; good b>m>e; mood b ok; big Keep both'],
        ['Not elegant, but nobody loses a word. ^ Merging unknown file types automatically would be dangerous.', 'big Never lose work', 'big No automatic merge'],
      ], won: 'Piece six. Two truths? Keep both, and let the human decide.' },
    { t: 'Saving space', piece: 'save', set: 'a user -5.2 -1.6 You; b user.teal -5.2 2.4 Your team; s bucket 0 0 Block store; c coin 4.8 0 The bill', show: '*', sky: 'mint',
      beats: [
        ['Your team stores the same presentation twenty times. ^ Same content, same hash: it is stored once. A counter remembers how often it is used.', 'send a>s 9be; send b>s 9be', 'note s 9be × 20; big Deduplication; mood c happy'],
        ['Why not over all users of the world? ^ Because then you could find out whether somebody else has a certain file. ^ So usually only within one user or one team.', 'say a Everyone?', 'mood s wow; big Leaks who has what', 'big Per user or team'],
        ['More savings: compress, keep old versions for thirty days only, and move rarely used blocks to cheaper storage.', 'big Compress · expire · cold storage; confetti'],
      ], won: 'Piece seven. Same hash, stored once, but only among friends.' },
    { t: 'Edge cases', piece: 'edge', set: 'a laptop -5 0 Laptop; m server 0 0 Service; s bucket 5 0 Blocks', show: '*', sky: 'dusk',
      beats: [
        ['The blocks are uploaded, but the commit never comes. ^ A cleaning job removes blocks that nobody uses. But only after a day. The commit could still be on its way!', 'good a>s; bad a>m', 'send m>s clean; big Orphans: wait a day'],
        ['Deleted on one device, edited offline on another? Editing wins. ^ Rename a folder with a hundred thousand files? If each file only knows its parent folder, that is one single change.', 'big Edit beats delete', 'big Parent IDs: 1 row, not 100,000'],
        ['A virus encrypts all your files, and the sync happily copies the damage. ^ Notice the mass change, stop, and go back to yesterday.', 'mood a dead; flood a>s 20; shake', 'good s>a yesterday; mood a happy; big Restore to a point in time'],
      ], won: 'Piece eight. Orphans, renames, and the big undo.' },
  ],
  finale: [
    ['One changed word, all the way. ^ The file is cut into blocks, ^ and a file is only a list of them.', '', 'glow need green; send need>chunk; glow chunk green', 'send chunk>meta; glow meta green'],
    ['The missing block goes up, then the commit. ^ A bell rings, and the phone reads the list of changes.', 'send meta>up; glow up green', 'send up>notice; glow notice green'],
    ['Two changes at once? Both are kept. ^ Same block twice? Stored once.', 'send notice>conflict; glow conflict green', 'send conflict>save; glow save green'],
    ['And there is always a way back. ^ Hard parts: conflicts, blocks before commit, and where to cut.', 'send save>edge; glow edge green', 'big Conflicts · commit order · chunking; mood * happy; confetti'],
  ],
  outro: 'That was file sync. Next, we leave the desk: cars, maps and riders. Ride hailing.',
};
