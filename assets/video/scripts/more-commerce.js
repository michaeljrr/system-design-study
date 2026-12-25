export default {
  id: 'more-commerce', title: 'More designs: commerce and finance', tag: 'Carts, bids, trades and pizza',
  board: [['shop', 'shop', 'Online shop'], ['auction', 'hand', 'Auction'], ['stock', 'screen', 'Stock exchange'], ['broker', 'phone', 'Broker app'], ['food', 'truck', 'Food delivery'], ['split', 'coin', 'Splitwise'], ['park', 'car', 'Car park, calendar']],
  intro: [
    ['When money and goods move, a small mistake is expensive. But the reading side must still be fast for millions.', ''],
    ['Seven designs, and in each one, the same question: what must be exact, and what may be a little old?', 'pulse shop; @.6 pulse auction; @1.2 pulse stock; @1.8 pulse food'],
  ],
  chapters: [
    { t: 'An online shop', piece: 'shop', set: 'u user -5.6 0 Customer; c cache -1.8 -2.4 Catalogue; k db.teal -1.8 2.4 Cart; o gear 1.8 0 Order; s box 5.4 -2.4 Stock; p coin 5.4 2.4 Payment', show: '*',
      beats: [
        ['The catalogue is read by millions. So it is cached, and may be a little old. ^ The checkout must be exact. ^ Say this one sentence, and half of the question is answered.', 'flood c>u 10; mood u happy; big Catalogue: AP, cached', 'pulse o; big Checkout: CP, exact', 'mood * happy'],
        ['The cart is a simple key-value entry. Guest cart and account cart? After the login, put both together. ^ The order is a chain: order, pay, take from stock, ship. With a way back for each step. A saga.', 'good u>k; big Cart: union after login', 'send k>o; @.8 send o>p; @1.6 send o>s; big Saga'],
        ['When do you reserve the last item? Not when it goes into the cart, or carts would block the shop. At the checkout. ^ The price changed meanwhile? Show it, and ask.', 'note s reserve at checkout', 'say u €12 → €14?; big Changed price: show and ask'],
      ], won: 'Design one. Loose in the window, strict at the till.' },
    { t: 'An auction', piece: 'auction', set: 'a user -5 -1.8 Anna: 105; b user.teal -5 2.4 Ben: 110; d db 0 0 Price: 100; l log 5 -1.8 All bids; c clock 5 2.4 Ends 20:00', show: '*', sky: 'dusk',
      beats: [
        ['Everybody bids on one thing. ^ One command decides: set the new price, only if it is higher than the current one, and the auction is still running.', 'send a>d 105; send b>d 110', 'big … WHERE price < :bid AND ends_at > now()'],
        ['Anna’s hundred and five comes a moment too late? Refused, politely. ^ Every bid is written into a list that is never changed. If somebody complains, you can prove it.', 'label d Price: 110; good d>b leading; bad d>a too low; mood b happy', 'good d>l; big Append-only bid history'],
        ['And the famous last second! Someone bids at nineteen fifty-nine fifty-nine. ^ Then extend by two minutes. ^ Only the time of the server counts.', 'send a>d 120; label d Price: 120', 'label c Ends 20:02; pulse c; big Extend by 2 min', 'big Server time decides; mood a happy'],
      ], won: 'Design two. Higher, and in time, or not at all.' },
    { t: 'A stock exchange', piece: 'stock', set: 'a user -5.8 -1.8 Buy; b user.teal -5.8 2.4 Sell; q ticket -2.6 0 Sequencer; l log 0.4 3 Log; m chip 1.6 -1 Matching engine; t screen 5.6 -1 Trades; n chip.blue 4.4 3 Second engine', show: 'a b q l m t',
      beats: [
        ['Microseconds count here, and fairness. Surprise: the heart is one single thread. No locks, no database. ^ First, a sequencer gives each order a number, and writes it to a log. ^ Then the engine matches: best price first, then who came first.', 'pulse m; big One thread per share', 'send a>q 41; @.4 send b>q 42; @1.2 good q>l', 'send q>m; @1 good m>t €10.02; big Price, then time'],
        ['The engine is only memory, and the same input always gives the same result. ^ So a second engine reads the same log. ^ The first one dies? The second one knows everything, and goes on at once.', 'big Deterministic', 'show n; good l>n', 'mood m dead; boom m; crown n; good n>t; big Instant takeover'],
        ['Cancel and match at the same moment? The number decides. ^ And if the prices go crazy: trading stops for a while.', 'mood m ok; big Sequence number decides', 'big Trading halt'],
      ], won: 'Design three. One line, one thread, one log.' },
    { t: 'A broker app', piece: 'broker', set: 'u crowd -5.2 0 Millions of phones; s server 0 0 Broker; e building 5.2 0 Exchange', show: '*', sky: 'mint',
      beats: [
        ['The app on your phone has other problems than the exchange. ^ Your order must reach the exchange exactly once. So it is saved first, with a key, and its state is followed.', '', 'send u>s buy 1; @1 good s>e key 9; @1.8 bad s>e key 9; big Save, key, state'],
        ['And prices must reach millions. ^ Not each change, but a few per second, and only for the shares you are looking at.', 'flood e>s 14', 'good s>u; @.5 good s>u; big Throttle + only watched shares; mood u happy'],
      ], won: 'Design four. One order exactly, and prices for everybody.' },
    { t: 'Food delivery', piece: 'food', set: 'u user -5.6 0 Hungry; o gear -1.4 0 Order state; r shop 2.4 -2.4 Restaurant; c car 2.4 2.6 Courier; d house 6 0 Door', show: '*',
      beats: [
        ['Three parties, one order. A state machine leads through it: placed, confirmed, cooking, picked up, delivered. ^ Finding a courier works as for ride hailing. ^ But the timing is different: do not send one now, if the pizza needs twenty minutes.', 'send u>o; @.8 send o>r; note o confirmed', 'send o>c', 'mood c sleep; note r ready in 20 min; big Match for when the food is ready'],
        ['The restaurant does not answer? Cancel after a few minutes, and refund. ^ The courier falls out? Find another one. ^ One dish is sold out after paying? Give back a part.', 'mood r sleep; bad o>r; good o>u refund', 'mood r ok; mood c dead; @1 mood c ok; good o>c reassign', 'big Partial refund'],
        ['And at noon, everybody is hungry at once. ^ One courier may carry several orders on the same way.', 'flood u>o 18', 'good r>c 3 orders; @1 good c>d; mood u happy; confetti'],
      ], won: 'Design five. A state machine with three players, and a clock.' },
    { t: 'Splitwise', piece: 'split', set: 'a user -4.8 -1.6 Ann; b user.teal -4.8 2.6 Bob; g grid 2.2 0 4x3x2', show: '*', sky: 'mint',
      beats: [
        ['Ann pays the dinner: ten euros for three. ^ Keep a ledger for each group. Never a stored balance that someone overwrites. Compute it from the entries.', 'good a>g €10; row g 0 .purple who, for, cents', 'row g 1 Ann, Ann, 334; row g 2 Ann, Bob, 333; row g 3 Ann, Cleo, 333; big Balance = sum of entries'],
        ['Ten divided by three? Three thirty-three, three times, is one cent short. ^ So use whole cents, and give the missing cent to somebody.', 'big 333 + 333 + 333 = 999', 'tint g 1,2 yellow; big 334 + 333 + 333 = 1000'],
        ['And at the end, simplify. Bob owes Ann, Ann owes Cleo? ^ Then Bob pays Cleo directly.', 'send b>a; @1 mood a wow', 'big Fewest transfers; mood * happy'],
      ], won: 'Design six. A small ledger, and one fair cent.' },
    { t: 'Car park and calendar', piece: 'park', set: 'c car -5 0 Car; p building -1.4 0 Car park; k book.blue 2.6 0 Every Monday, 9:00; u user 5.8 0 You', show: 'c p',
      beats: [
        ['A car park? Contention for spaces, like tickets, but tiny. ^ One database, one conditional update. ^ The trap is to build too much. Say that it is small!', 'send c>p', 'good p>c space 12; big One database is enough', 'big Don’t over-engineer'],
        ['A calendar: a meeting every Monday, for ever. Store a thousand entries? ^ No. Store the rule, and compute the days that you show. ^ Only exceptions get their own entry: not on Easter Monday.', 'show k u; big ∞ rows?', 'good k>u; big Store the rule', 'note k except 6 April'],
        ['And as always with time: keep the name of the time zone.', 'big "Europe/Paris"; mood * happy'],
      ], won: 'Design seven. Small stays small, and rules beat rows.' },
  ],
  finale: [
    ['What must be exact here? ^ The checkout, the highest bid, the order book, the cents.', '', 'glow shop green; glow auction green; glow stock green; glow split green; big Exact'],
    ['And what may be a little old? ^ The catalogue, the price ticker, the dot on the map.', '', 'glow broker green; glow food green; pulse broker; pulse food; big A little old is fine'],
    ['One command with a condition, a log that never changes, and a state for each step. ^ With these three, you can move money.', 'glow park green; big Condition · log · state machine', 'mood * happy; confetti'],
  ],
  outro: 'One group of designs is left: maps, mail and wallets.',
};
