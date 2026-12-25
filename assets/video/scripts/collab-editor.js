export default {
  id: 'collab-editor', title: 'Design a collaborative editor', tag: 'Two cursors, one text',
  board: [['need', 'search', 'What we need'], ['naive', 'hand', 'Why not simply…'], ['ot', 'gear', 'Shifting: OT'], ['crdt', 'key', 'Fixed IDs: CRDT'], ['server', 'server', 'One owner'], ['client', 'laptop', 'On your side'], ['store', 'log', 'Log and snapshots'], ['edge', 'bug', 'Edge cases']],
  intro: [
    ['You type here, I type there, at the same time, in the same sentence. And in the end, we both see exactly the same text.', ''],
    ['How do two edits become one result? That is the heart of Google Docs. Eight pieces.', 'pulse ot; @.8 pulse crdt'],
  ],
  chapters: [
    { t: 'What we need', piece: 'need', set: 'a laptop.blue -5 0 Ann; d doc 0 0 Document; b laptop.pink 5 0 Bob', show: '*',
      beats: [
        ['Edit together, live. See the cursors of the others. Go back in history. ^ Your own letters appear at once, those of others within two hundred milliseconds. ^ And in the end, all copies are the same.', 'send a>d; send b>d', 'big Mine: instantly · Yours: < 200 ms', 'big All copies end up equal'],
        ['Millions of documents are open, but each one is independent. ^ Even a busy one gets only a few hundred edits per second. ^ So give each document to one server. Perfect sharding.', 'mood d happy', 'big ≤ a few hundred edits/s per document', 'big Shard by document'],
      ], won: 'Piece one. Many documents, and each one is small.' },
    { t: 'Why not simply…', piece: 'naive', set: 'a laptop.blue -5 0 Ann; d doc 0 0 Document; b laptop.pink 5 0 Bob', show: '*', sky: 'dusk',
      beats: [
        ['Lock the document? Then only one can write. ^ Last save wins? Then Ann’s work is gone.', 'note d locked by Ann; bad b>d; mood b sad', 'note d ; mood b ok; good a>d; @.8 good b>d; mood a sad; big Last write wins = lost work'],
        ['So do not send the whole text. Send small operations: insert an X at position five. ^ But there is a trap. While your message travels, the text has changed. ^ Position five is no longer the same place!', 'mood a ok; send a>d insert X at 5; big Send operations', 'send b>d insert Y at 0', 'mood d wow; big Positions shift!; shake'],
      ], won: 'Piece two. Send operations, but beware of moving positions.' },
    { t: 'Shifting: OT', piece: 'ot', set: 'g grid 0 -0.6 2x6x1.3; a laptop.blue -5 3 Ann; b laptop.pink 5 3 Bob', show: '*',
      beats: [
        ['The text says: cat. ^ Ann wants to put an s at the end, at position three. ^ At the same moment, Bob writes an a and a space at the start.', 'row g 0 c, a, t, , , ; row g 1 .gray 0, 1, 2, 3, 4, 5', 'note a insert “s” at 3', 'note b insert “a ” at 0'],
        ['Bob’s edit comes first. Now the text is: a cat. ^ If we now put the s at position three, we get: a c s a t. Wrong!', 'row g 0 .pink a, ␣, , , , ; @.3 row g 0 a, ␣, c, a, t, ; tint g 0,0 pink; tint g 0,1 pink', 'row g 0 a, ␣, c, s, a, t; tint g 0,3 red; big Wrong place!; shake'],
        ['So the server shifts it. Bob added two characters before it, so three becomes five. ^ A cats. Correct! ^ That is operational transformation. OT, for short.', 'big 3 + 2 = 5', 'row g 0 a, ␣, c, a, t, s; tint g 0,3 white; tint g 0,5 blue; mood a happy; mood b happy', 'big Operational transformation (OT)'],
      ], won: 'Piece three. If the ground moves, move the position along.' },
    { t: 'Fixed IDs: CRDT', piece: 'crdt', set: 'g grid 0 -0.6 2x6x1.3; a laptop.blue -5 3 Ann; b laptop.pink 5 3 Bob', show: '*', sky: 'mint',
      beats: [
        ['The other way: forget positions. ^ Every letter gets an id that never changes. ^ Ann says: put the s after the letter with the id seven. No matter where that is now.', '', 'row g 0 c, a, t, , , ; row g 1 .teal id 5, id 6, id 7, , ,', 'note a “s” after id 7; row g 0 c, a, t, s, , ; tint g 0,3 blue; cell g 1,3 .blue id 8'],
        ['Now nothing can shift. ^ Everybody can merge, in any order, even without a server. That is a CRDT. ^ The price: more memory, because deleted letters leave a trace.', 'mood a happy; mood b happy', 'good a>b; good b>a; big CRDT: merge in any order', 'tint g 0,1 gray; big Deleted letters leave traces'],
        ['Which one? You have a central server anyway: OT works well. That is how Google Docs does it. ^ Long offline work, or no server: CRDT, for example the library Yjs. ^ And please do not write it yourself.', 'big Central server → OT', 'big Offline, peer to peer → CRDT', 'big Use a library; mood * happy'],
      ], won: 'Piece four. Shift the position, or give each letter a name.' },
    { t: 'One owner per document', piece: 'server', set: 'a laptop.blue -5.4 -1.8 Ann; b laptop.pink -5.4 2.4 Bob; g gateway -1.8 0 Gateway; o server 2 0 Owner of doc 9; l log 5.8 0 Edit log', show: '*',
      beats: [
        ['One server owns the document, and decides the order. ^ Ann’s edit gets number nineteen, Bob’s gets twenty. ^ It writes them to a log, and sends them to everybody.', 'crown o; note o doc 9', 'send a>g>o; @.4 send b>g>o; @1.6 note o 19, 20', 'good o>l 19, 20; @.8 good o>g>a; @.8 good o>g>b'],
        ['The owner dies? Its lease runs out, and another server takes over. ^ It loads the text and the log, and goes on. ^ And if the old one wakes up? The log only accepts the next correct number. So it is refused.', 'mood o dead; boom o; uncrown o', 'mood o ok; crown o; label o New owner of doc 9; good l>o', 'bad a>l 19 again; big Fencing: next number only'],
      ], won: 'Piece five. One owner, one order, one log.' },
    { t: 'On your side', piece: 'client', set: 'a laptop.blue -4.8 0 Ann; s server 0.4 0 Server; b laptop.pink 5.4 0 Bob', show: '*', sky: 'mint',
      beats: [
        ['When you press a key, do not wait for the server. Show the letter at once. ^ Then send it. One package at a time. ^ While you wait for the okay, collect what you type next.', 'note a h; mood a happy; big Show it at once', 'send a>s h', 'note a ello (waiting); @1 good s>a ok; @1.6 send a>s ello'],
        ['An edit from Bob comes in between? Shift it against your own letters that are still waiting.', 'good b>s>a; big Transform against unconfirmed edits'],
        ['And the cursors? Only send them around, about ten times a second. ^ Never save them. Nobody needs the cursor of yesterday.', 'flood b>s>a 8 cursor', 'big Cursors: memory only'],
      ], won: 'Piece six. Be fast here, and correct a moment later.' },
    { t: 'Log and snapshots', piece: 'store', set: 'l log -4.4 0 All edits; s photo 0.6 0 Snapshot at 5,000; d doc 5.2 0 Document', show: 'l d',
      beats: [
        ['The truth is the list of all edits. ^ So history, and going back to last Tuesday, come almost for free.', 'pulse l; big Log = source of truth', 'send l>d Tuesday; mood d happy'],
        ['But opening a document should not replay a million edits. ^ So take a picture now and then. ^ Load the last snapshot, plus the few edits after it.', 'slow l>d; mood d sleep', 'show s; send l>s; big Snapshot', 'mood d ok; good s>d; @.8 good l>d + 12 edits; mood d happy'],
      ], won: 'Piece seven. The log remembers, the snapshot is quick.' },
    { t: 'Edge cases', piece: 'edge', set: 'a laptop.blue -5 0 Ann; s server 0 0 Owner; c crowd 5 0 5,000 people', show: 'a s', sky: 'dusk',
      beats: [
        ['Undo! But only my last edit, not the last one of all. ^ Two hours offline? Shift all your edits past everything that happened. Too far apart? Show both versions.', 'big Undo = undo MY last edit', 'mood a sleep; @1 mood a ok; flood a>s 10; big Transform, or compare'],
        ['Five thousand people open the same document? The first hundred may write. ^ The others read, over a separate path.', 'show c; flood c>s 24; mood s wow', 'mood s ok; good s>c; big 100 editors, the rest read-only'],
        ['Somebody loses the right to edit, while typing? The server checks each edit. ^ And a whiteboard, such as Figma? There, things have properties. One moves the box, the other paints it. Last write wins per property, and both survive.', 'bad a>s no rights', 'big Whiteboard: last write wins per property; mood * happy'],
      ], won: 'Piece eight. My undo, big crowds, and lost rights.' },
  ],
  finale: [
    ['You press a key. ^ It appears at once, and travels as a small operation.', '', 'glow client green; pulse client; glow need green; glow naive green'],
    ['The owner of the document gives it a number, ^ and shifts it, if someone was faster. ^ Or each letter has a fixed name, and needs no shifting.', 'send client>server; glow server green', 'send server>ot; glow ot green', 'glow crdt green; pulse crdt'],
    ['It is stored in the log, ^ and everyone sees the same text.', 'send ot>store; glow store green', 'big Same text for everyone'],
    ['Even after two hours in a plane. ^ Hard parts: merging, a dying owner, and offline.', 'glow edge green; pulse edge', 'big Merging · failover · offline; mood * happy; confetti'],
  ],
  outro: 'That was the editor. Next, we count: a billion clicks a day, fast for the dashboard, and exact for the bill.',
};
