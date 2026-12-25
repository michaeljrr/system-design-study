export default {
  id: 'ticketing', title: 'Design ticket booking', tag: 'Half a million people, one seat 7A',
  board: [['need', 'search', 'What we need'], ['wait', 'crowd', 'The waiting room'], ['map', 'cache', 'The seat map'], ['hold', 'ticket', 'Holding a seat'], ['pay', 'coin', 'Paying'], ['many', 'lock', 'Several seats'], ['edge', 'bug', 'Edge cases'], ['var', 'house', 'Hotels, flash sales']],
  intro: [
    ['Ten o’clock. The sale starts. Half a million people press the same button, for fifty thousand seats.', ''],
    ['The best question there is about many people wanting the same thing. And the trick is: do not let them all in.', 'pulse wait; @1 pulse hold'],
  ],
  chapters: [
    { t: 'What we need', piece: 'need', set: 'u crowd -5 0 500,000 people; s ticket 0 0 50,000 seats; d db 5 0 Database', show: '*',
      beats: [
        ['See the seats, reserve some for a short time, pay, and get the ticket. ^ The one hard rule: no seat is ever sold twice.', 'send u>s; @1 good s>d', 'big No seat sold twice'],
        ['Everybody reloads every two seconds: two hundred and fifty thousand reads a second. ^ But in total, only fifty thousand bookings will ever succeed. ^ So the bookings are few. The crowd is the problem. Protect the database from the crowd!', 'flood u>s>d 26; mood d dead; shake', 'mood d ok; big Only 50,000 bookings in total', 'big Protect the DB from the crowd'],
      ], won: 'Piece one. Few bookings, and a giant crowd.' },
    { t: 'The waiting room', piece: 'wait', set: 'u crowd -5.4 0 Everybody; n cdn -1.6 0 Waiting room (CDN); g gateway 2 0 Door; s server 5.4 0 Booking', show: '*', sky: 'mint',
      beats: [
        ['Put a waiting room in front. The page comes from the CDN, so it survives any crowd. ^ Who came before the start gets a random place in the line. That is fair, and reloading does not help.', 'flood u>n 20; mood n happy', 'big Random place = fair; mood u ok'],
        ['Then the door lets in as many people per minute as the shop can handle. ^ Each one gets a signed ticket for the door, so nobody can sneak around it. ^ Behind the door, everything is calm.', 'send n>g>s; @.8 send n>g>s', 'note g signed token; bad u>g', 'mood s happy; big N people per minute'],
      ], won: 'Piece two. Let the crowd wait where waiting is cheap.' },
    { t: 'The seat map', piece: 'map', set: 'g grid -1 0 4x7x0.95 Stage; u user 5 0.6 You', show: '*',
      beats: [
        ['Everybody looks at the seat map, all the time. ^ So it comes from a cache, and may be one or two seconds old.', 'row g 0 .green 7A, 7B, 7C, 7D, 7E, 7F, 7G; row g 1 .green 8A, 8B, 8C, 8D, 8E, 8F, 8G; row g 2 .green 9A, 9B, 9C, 9D, 9E, 9F, 9G; row g 3 .green 10A, 10B, 10C, 10D, 10E, 10F, 10G', 'big Cached for 1–2 s; tint g 1,2 red; tint g 1,3 red; tint g 2,5 red'],
        ['Sometimes it shows a free seat that is already gone. ^ That is normal! ^ The truth is decided only when you click.', 'send u>g 7A; @.8 tint g 0,0 red', 'mood u sad; say u Oh, gone', 'big Map: old is fine · Click: exact; mood u ok'],
      ], won: 'Piece three. The map may be old. The click may not.' },
    { t: 'Holding a seat', piece: 'hold', set: 'a user -5.2 -1.8 Anna; b user.teal -5.2 2.4 Ben; d db 0.4 0 Seat 7A: FREE; c clock 5 0 10 minutes', show: 'a b d', sky: 'dusk',
      beats: [
        ['Anna and Ben click on seat seven A, in the same moment. ^ One single command decides: set it to held, but only if it is free. ^ Anna’s command changes one row. Ben’s changes none.', 'send a>d; send b>d', 'big UPDATE … WHERE status = FREE', 'good d>a yours!; bad d>b taken; label d Seat 7A: HELD; mood a happy; mood b sad'],
        ['Now Anna needs time to pay. Never keep a database lock open that long! Connections would run out. ^ Instead, write the end time into the row: held until ten twelve.', 'mood d wow; big Never lock while people type', 'mood d ok; show c; note d until 10:12; big Hold with an expiry'],
        ['She closes the browser? ^ At ten twelve, the seat counts as free again. Nobody has to clean up.', 'mood a sleep', 'note d ; label d Seat 7A: FREE; good b>d; mood b happy; big Expired = free'],
      ], won: 'Piece four. One conditional update, and a clock.' },
    { t: 'Paying', piece: 'pay', set: 'a user -5.4 0 Anna; s server -1.4 0 Booking; p bank 3 -2 Payment provider; d db 3 2.4 Seat 7A: HELD', show: '*',
      beats: [
        ['Anna pays. The request carries a key, so a double click does not pay twice. ^ And when the payment starts, the hold gets a little longer. ^ Paid? Then the seat turns from held to sold.', 'send a>s key 77; @.6 bad a>s key 77', 'note d + 5 min', 'send s>p; @1 good p>s ok; @1.8 good s>d; @2.4 label d Seat 7A: SOLD; @2.4 mood a happy'],
        ['The payment service does not answer? Then we do not know. ^ Keep the seat, ask again, and decide only then.', 'mood p sleep; slow s>p; note s UNKNOWN', 'mood p ok; good s>p same key?; note s ; big Unknown ≠ failed'],
        ['And if the money arrives too late, and the seat is gone? ^ An automatic refund.', 'mood a wow', 'good p>a refund; big Safety net: refund; mood a ok'],
      ], won: 'Piece five. A key, a longer hold, and a refund as a net.' },
    { t: 'Several seats together', piece: 'many', set: 'a user -5.2 -1.8 Anna: 7A, 7B; b user.teal -5.2 2.4 Ben: 7B, 7A; g grid 2.4 0 1x2x2.4 Seats', show: '*', sky: 'dusk',
      beats: [
        ['Anna wants seven A and seven B. Ben takes the same two, but starts with B. ^ Anna holds A, and waits for B. Ben holds B, and waits for A. ^ They wait for ever. A deadlock.', 'row g 0 7A, 7B', 'tint g 0,0 pink; tint g 0,1 teal; send a>g; send b>g', 'mood a sad; mood b sad; big Deadlock!; shake'],
        ['The cure is almost too simple: always lock in the same order. A before B. ^ And all in one transaction: if one seat is missing, take none.', 'tint g 0,* white; big Always in the same order', 'good a>g; tint g 0,* pink; bad b>g; mood a happy; big All or nothing'],
        ['And standing places? ^ They are just a number: minus two, if at least two are left. ^ If that single row gets too hot, split it into ten counters.', '', 'row g 0 .yellow free:, 1412; big … WHERE free >= 2', 'big Hot row? 10 counters'],
      ], won: 'Piece six. The same order for all, and all or nothing.' },
    { t: 'Edge cases', piece: 'edge', set: 'b bot.red -5 0 Bots; g gateway 0 0 Door; s server 5 0 Booking', show: '*', sky: 'mint',
      beats: [
        ['Bots want all the tickets. ^ Limit by account, card and address. A puzzle before the waiting room, and a look at patterns before the tickets are confirmed.', 'flood b>g 24; mood g angry', 'bad b>g; big Limits + CAPTCHA + pattern check'],
        ['Single seats are left over between groups? Do not allow gaps of one. ^ The concert is cancelled? A refund job for everybody, with progress, and safe to repeat.', 'big No single gaps', 'big Mass refund: idempotent job; mood s ok'],
      ], won: 'Piece seven. Bots, gaps, and cancelled shows.' },
    { t: 'Hotels and flash sales', piece: 'var', set: 'h house -4.8 0 Hotel; g grid 0 -2 2x3x1.6; r cache 4.8 0 Stock: 1,000; q queue 0 3 Winners', show: 'h',
      beats: [
        ['The same ideas elsewhere. A hotel: you do not book room twelve, but a double room, for three nights. ^ So count per type and day, and add one to each night, in one transaction. ^ Hotels even sell five percent too many, on purpose.', '', 'show g; row g 0 .purple Mon, Tue, Wed; row g 1 41, 48, 50', 'row g 1 .green 42, 49, 51; big booked < total × 1.05'],
        ['A flash sale: a thousand phones, a million buyers. ^ A counter in memory goes down. At zero, everybody else gets sold out at once. ^ The winners go into a queue, and the orders are made calmly.', 'show r; big 1,000 phones, 1M buyers', 'note r 3 … 2 … 1 … 0; bad g>r sold out', 'show q; good r>q; mood q happy; big DB sees 1,000 orders'],
      ], won: 'Piece eight. Same idea: a counter, a condition, a queue.' },
  ],
  finale: [
    ['Ten o’clock again. ^ The crowd waits in a room made of cheap pages. ^ The door lets a few in.', '', 'glow need green; send need>wait; glow wait green', 'pulse wait'],
    ['They see a map that may be a little old, ^ and click. One command decides.', 'send wait>map; glow map green', 'send map>hold; glow hold green'],
    ['They pay while the clock is running, ^ for several seats, in a fixed order.', 'send hold>pay; glow pay green', 'send pay>many; glow many green'],
    ['Bots stay outside, ^ and hotels work almost the same. ^ Hard parts: the fight for one seat, the hold that ends while paying, and fairness.', 'send many>edge; glow edge green', 'send edge>var; glow var green', 'big Contention · expiry while paying · fairness; mood * happy; confetti'],
  ],
  outro: 'That was ticketing. We said: ask the payment provider. Next, we look inside that. The payment system.',
};
