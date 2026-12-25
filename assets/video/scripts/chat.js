export default {
  id: 'chat', title: 'Design a chat', tag: 'At once, in order, and never lost',
  board: [['need', 'search', 'What we need'], ['conn', 'phone', 'Open lines'], ['send', 'mail', 'One message'], ['order', 'ticket', 'Order, no doubles'], ['store', 'db', 'Storing it'], ['offline', 'clock', 'Offline'], ['group', 'crowd', 'Groups'], ['online', 'bell', 'Who is online'], ['edge', 'bug', 'Edge cases']],
  intro: [
    ['Hi! ... It appears on the other side of the world, half a second later. Two little ticks. Magic?', ''],
    ['No. Open lines, a number for each message, and one golden rule: save first, then send. Nine pieces.', 'pulse conn; @.8 pulse order; @1.6 pulse store'],
  ],
  chapters: [
    { t: 'What we need', piece: 'need', set: 'a phone.pink -4.6 0 Anna; b phone.teal 4.6 0 Ben', show: '*',
      beats: [
        ['Chats between two people, and in groups. Ticks for delivered and read. History on all devices. ^ In under half a second, in the right order, and nothing may ever be lost.', 'good a>b Hi!; @1.4 good b>a ✓✓', 'big < 500 ms · in order · never lost'],
        ['It is big: twenty billion messages a day. Two hundred and thirty thousand per second. ^ And a hundred million phones are connected, all at the same time. ^ With two hundred thousand lines per server, that is five hundred servers, only to hold lines.', 'big 20 bn / day ≈ 230,000/s', 'big 100M open connections', 'big ÷ 200,000 = 500 gateways'],
      ], won: 'Piece one. Many small messages, and a sea of open lines.' },
    { t: 'Open lines', piece: 'conn', set: 'a phone.pink -5.6 0 Anna; g gateway.purple -2 -1.8 Gateway 1; h gateway.blue 2 -1.8 Gateway 2; b phone.teal 5.6 0 Ben; r book.teal 0 2.6 Registry', show: 'a b g h', sky: 'mint',
      beats: [
        ['Normally, a phone asks, and a server answers. But here the server must be able to speak first. ^ So each phone keeps a line open: a WebSocket.', 'send a>g; @.8 good g>a', 'link a-g,b-h green; good g>a; good h>b; big WebSocket'],
        ['Anna is on gateway one, Ben on gateway two. How do they find each other? ^ A registry remembers who is on which gateway. ^ It lives in Redis, and entries expire if a phone goes silent.', 'mood g wow', 'show r; send g>r Anna: 1; send h>r Ben: 2; @1.2 note r Ben → 2', 'big Expires without a heartbeat'],
      ], won: 'Piece two. Keep the line open, and remember who holds it.' },
    { t: 'The path of one message', piece: 'send', set: 'a phone.pink -6 0 Anna; g gateway.purple -3.2 -1.6 Gateway 1; c server 0 -1.6 Chat service; d db 0 2.6 Messages; h gateway.blue 3.2 -1.6 Gateway 2; b phone.teal 6 0 Ben', show: '*',
      beats: [
        ['Anna writes: hi. Her gateway passes it to the chat service. ^ The service saves it first. This is the golden rule. ^ Only then does Anna get her first tick.', 'send a>g>c hi', 'good c>d hi; big 1. Save first', 'good c>g>a ✓; mood a happy'],
        ['Now the service looks up where Ben is, and pushes the message to him. ^ Ben’s phone confirms, ^ and Anna sees the second tick.', 'good c>h>b hi; big 2. Then push', 'good b>h>c got it', 'good c>g>a ✓✓'],
        ['Why save first? Because if anything breaks after this point, ^ the message is still there, and Ben can fetch it later.', 'mood h dead; boom h', 'mood h ok; good d>c>h>b; big Saved = safe'],
      ], won: 'Piece three. Save, tick, push, tick.' },
    { t: 'Order, and no doubles', piece: 'order', set: 'a phone.pink -5 0 Anna; c server 0 0 Chat 42; b phone.teal 5 0 Ben', show: '*', sky: 'dusk',
      beats: [
        ['Which message came first? Do not ask the phones. Their clocks are wrong. ^ The one server that is responsible for this chat counts: one, two, three. ^ Only within the chat. The world needs no global order.', 'note a 12:09; note b 11:58; mood c wow', 'note a ; note b ; mood c ok; send a>c>b no. 1; @.8 send a>c>b no. 2; @1.6 send b>c>a no. 3', 'big One counter per chat'],
        ['Anna’s network breaks, and she gets no tick. Her phone sends again. ^ Now it is there twice? No. Each message carries its own id from the phone. ^ The server knows it already, and only repeats the tick.', 'send a>c hi; @.8 bad c>a ✓; @1.6 send a>c hi', 'note c id 7f: known', 'good c>a ✓; big Repeat + ignore known IDs'],
      ], won: 'Piece four. The server counts, and the phone may repeat itself.' },
    { t: 'Storing it', piece: 'store', set: 'g grid 0 0 5x4x2.3', show: '*', sky: 'mint',
      beats: [
        ['Four terabytes of text per day, almost only writes. And always read in the same way: the latest messages of one chat. ^ That is a perfect case for a wide-column store, such as Cassandra.', 'row g 0 .purple chat, no., from, text', 'big Cassandra, ScyllaDB'],
        ['The chat is the partition key, and the number sorts inside. ^ So the last fifty messages lie next to each other. One read. ^ Very long chats are cut into buckets, for example by month.', 'row g 1 .blue 42, 103, Ben, see you!; row g 2 .blue 42, 102, Anna, at eight?; row g 3 .blue 42, 101, Ben, hi', 'tint g 1,* yellow; tint g 2,* yellow; tint g 3,* yellow; big One read', 'row g 4 .teal 42 / Jan, 1, Anna, hello; big Bucket: (chat, month)'],
      ], won: 'Piece five. Together on disk, what is read together.' },
    { t: 'Offline', piece: 'offline', set: 'c server -4.6 0 Chat service; d db -0.6 2.6 Messages; p bell 0 -1.8 Push service; b phone.teal 4.8 0 Ben, offline', show: 'c d b', sky: 'night',
      beats: [
        ['Ben is asleep, and his phone is off. ^ The message is saved, as always. ^ And a push notification goes out through Apple or Google.', 'mood b sleep', 'good c>d no. 104', 'show p; send c>p>b #bell'],
        ['In the morning, his phone says: my last one was a hundred and three. ^ The server sends everything after it. ^ That one number repairs every gap. After sleep, after a tunnel, after a crash.', 'sky day; mood b ok; note b last: 103; send b>c after 103?', 'good d>c>b 104, 105, 106; @1.4 note b last: 106', 'mood b happy; big Sync: everything after no. X'],
      ], won: 'Piece six. My last one was X. That is the whole sync.' },
    { t: 'Groups', piece: 'group', set: 'a phone.pink -5 0 Anna; c server -0.8 0 Chat service; d db -0.8 3.8 Messages; m crowd 4.4 -2.2 Family, 12; h crowd 4.4 2.4 Channel, 100,000', show: 'a c d m',
      beats: [
        ['A small group: store the message once, and push it to everybody who is online.', 'send a>c>d one copy; @1.2 flood c>m 8'],
        ['A channel with a hundred thousand people? Do not push to all of them. ^ Send only: there is something new, to those who have it open. They load the text themselves.', 'show h; flood c>h 24; mood c wow', 'mood c ok; send c>h new!; @1 send h>c load; big Signal, then load on opening'],
        ['And who has read it? Do not write a row for each person and message. ^ For each member, keep only one number: read up to a hundred and three.', 'big 500 people × 1,000 messages?', 'big Per member: last read = 103; mood * happy'],
      ], won: 'Piece seven. Store once. Push to small groups, whisper to big ones.' },
    { t: 'Who is online?', piece: 'online', set: 'b phone.teal -4.8 0 Ben; r cache 0 0 Redis, 60 s; a phone.pink 4.8 -1.8 Anna, chat open; o crowd 4.8 2.6 400 other contacts', show: 'b r a o', sky: 'mint',
      beats: [
        ['Every thirty seconds, the phone says: still here. ^ Redis keeps that with an expiry. No sign of life? Then the entry disappears, and Ben is offline.', 'send b>r here!; @1.2 send b>r here!', 'mood b sleep; @1 note r expired; big Heartbeat + expiry'],
        ['Whom do we tell? Not all four hundred contacts. ^ Only those who are looking at the chat right now. ^ And wait a moment before you say offline. In a tunnel, it would flicker.', 'mood b ok; note r ; mood o sleep', 'good r>a online; big Only open chats', 'big Short delay before “offline”'],
      ], won: 'Piece eight. A heartbeat, and only for those who are looking.' },
    { t: 'Edge cases', piece: 'edge', set: 'u crowd -5 0 200,000 phones; g gateway 0 0 Gateway; h gateway.blue 0 3.8 Others; s server 5 0 Chat service', show: 'u g s', sky: 'dusk',
      beats: [
        ['A gateway dies, and two hundred thousand phones lose their line. ^ If they all come back in the same second, the next one dies, too. ^ So each waits a random moment. Then they ask for everything after their last number.', 'mood g dead; boom g', 'show h; flood u>h 24; mood h wow', 'mood h ok; good u>h; big Random wait, then sync'],
        ['Encrypted from end to end? Then the server only sees noise. ^ No search on the server, no content checks, and a new phone needs its history from the old one.', 'note s ▒▒▒▒; big End-to-end encryption', 'mood s sleep; big No server search'],
        ['New Year, at midnight? ^ Put a queue in front of the store, and switch off the unimportant things first: typing, and who is online.', 'sky night; confetti; flood u>h>s 24', 'big First off: typing, presence'],
      ], won: 'Piece nine. Storms, secrets, and New Year.' },
  ],
  finale: [
    ['Follow one hi through the whole board. ^ It leaves through an open line. ^ It is saved, and Anna gets a tick.', '', 'glow need green; send need>conn; glow conn green', 'send conn>send; glow send green'],
    ['The server gives it a number, ^ and it lies next to its neighbours in the store.', 'send send>order; glow order green', 'send order>store; glow store green'],
    ['Is Ben away? He asks for everything after his last number. ^ Is it a group? Stored once, pushed to a few.', 'send store>offline; glow offline green', 'send offline>group; glow group green'],
    ['Someone looks who is online, ^ and even a storm of phones is survived. ^ Remember the golden rule: save first, then push.', 'send group>online; glow online green', 'send online>edge; glow edge green', 'big Save first, then push; mood * happy; confetti'],
  ],
  outro: 'That was chat. A close relative comes next: one system that sends messages for everybody. Notifications.',
};
