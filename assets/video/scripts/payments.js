export default {
  id: 'payments', title: 'Design a payment system', tag: 'Never twice, never lost, always provable',
  board: [['need', 'search', 'What we need'], ['flow', 'coin', 'One payment'], ['idem', 'key', 'Never twice'], ['unknown', 'ghost', 'Unknown'], ['hook', 'mail', 'Webhooks'], ['ledger', 'book', 'The ledger'], ['recon', 'scale', 'Comparing'], ['edge', 'bug', 'Edge cases']],
  intro: [
    ['A lost like is a pity. A lost payment is a phone call from a lawyer.', ''],
    ['Here, scale is not the problem. Care is. The interviewer wants to see one thing: what do you do when something fails right in the middle?', 'pulse idem; @.8 pulse unknown; @1.6 pulse ledger'],
  ],
  chapters: [
    { t: 'What we need', piece: 'need', set: 'u user -5 0 Customer; s server 0 0 Payment service; b bank 5 0 Card provider', show: '*',
      beats: [
        ['Pay, refund, and show the status. ^ Never charge twice. Never lose a payment. And everything can be proven. ^ Better refuse than be wrong.', 'send u>s>b €50', 'big Never twice · never lost · traceable', 'big Better refuse than be wrong (CP)'],
        ['Ten million payments a day is only a hundred and twenty per second. ^ One relational database is enough. Say that aloud! ^ And card numbers never touch our servers. The provider’s form takes them, and gives us a token.', 'big ~120/s', 'big One relational DB is enough; mood s happy', 'good u>b card; @1 good b>s token'],
      ], won: 'Piece one. Small numbers, high stakes.' },
    { t: 'One payment, step by step', piece: 'flow', set: 'o shop -5.4 0 Shop; s server -1 0 Payment service; d db -1 3.8 Payments; b bank 4.6 0 Card provider', show: '*', sky: 'mint',
      beats: [
        ['The shop asks for fifty euros. ^ Before we do anything, we write it down: created. ^ This is the most important habit. Save the intention first, then act.', 'send o>s €50', 'good s>d CREATED; @1 note d CREATED', 'big Save first, then act'],
        ['Now we call the provider, ^ and it says: paid. ^ We write that down, and tell the shop.', 'note d PROCESSING; send s>b', 'good b>s ok', 'note d SUCCEEDED; good s>o paid; mood o happy'],
        ['Why first? If we crash right after the call, the line in the database says: something is open here. ^ So after the restart, we ask, and finish it.', 'note d PROCESSING; mood s dead; boom s', 'mood s ok; good s>b what about 81?; @1.4 note d SUCCEEDED'],
      ], won: 'Piece two. Write it down before you do it.' },
    { t: 'Never twice', piece: 'idem', set: 'o shop -5.4 0 Shop, key A; s server 0 0 Us, key 81; b bank 5.4 0 Provider, event E5', show: '*', sky: 'dusk',
      beats: [
        ['Networks fail, so everybody repeats. The shop sends the same payment again. ^ But with the same key. We have a unique rule on it, so we see: known already. Here is the old answer.', 'send o>s A; @.9 send o>s A', 'good s>o same answer; big Idempotency key, UNIQUE'],
        ['Between us and the provider, it is the same: our payment number is the key. ^ And back again: each message of theirs has a number, too. ^ Three borders, three keys. Every step may be repeated without harm.', 'send s>b 81; @.7 send s>b 81; @1.6 good b>s once', 'good b>s E5; @.8 bad b>s E5', 'big A key at every border; mood * happy'],
      ], won: 'Piece three. A key at each border.' },
    { t: 'The unknown state', piece: 'unknown', set: 's server -4.6 0 Us; b bank 4.6 0 Provider; c clock 0 3 Ask again: 1 min, 5 min, 1 h', show: 's b',
      beats: [
        ['We ask for the money, and wait. And wait. A timeout. ^ Did it work? Perhaps. ^ If we write failed, and the customer tries again, they pay twice. If we write paid, we may give things away.', 'slow s>b; mood b sleep; @1.8 mood s wow', 'note s ???', 'big FAILED? PAID? Both are guesses'],
        ['So there is a third state: unknown. ^ A job asks again, after one minute, five minutes, an hour. ^ Only a clear answer changes the state. Until then, the customer sees: being processed.', 'note s UNKNOWN; big UNKNOWN is a real state', 'show c; send s>b 81?', 'mood b ok; good b>s paid; note s SUCCEEDED; mood s happy'],
      ], won: 'Piece four. A timeout is not a no.' },
    { t: 'Webhooks', piece: 'hook', set: 'b bank -5 0 Provider; s server 0 0 Us; d db 5 0 State machine; x skull 0 3.8 Faker', show: 'b s d', sky: 'mint',
      beats: [
        ['The provider also calls us: payment eighty-one is done. That is a webhook. ^ It may come twice, too late, or before the answer to our own call. ^ So everything goes through one state machine, which allows only valid steps.', 'good b>s 81 paid', 'send b>s 81; @.4 send b>s 81', 'good s>d SUCCEEDED; note d SUCCEEDED'],
        ['An old message says failed, although we are already at paid? Not allowed. Ignored. ^ And somebody might fake a webhook! Check the signature, and the time.', 'bad s>d FAILED; big Only valid transitions', 'show x; bad x>s 81 paid!; big Check the signature'],
        ['And if webhooks never arrive? ^ The job from before finds it anyway, because it asks.', 'mood b sleep', 'good s>b 81?; mood b ok; big Webhook + polling'],
      ], won: 'Piece five. Listen, check, and still ask yourself.' },
    { t: 'The ledger', piece: 'ledger', set: 'g grid 0 0 5x3x2.8', show: '*',
      beats: [
        ['A balance as one number cannot explain itself. Why is it forty-seven? Nobody knows. ^ So keep a book. Each movement has two lines: here minus, there plus. ^ Together, they are always zero.', 'big Balance: 47. Why?', 'row g 0 .purple txn, account, amount; row g 1 .pink 81, customer, −50; row g 2 .green 81, shop, +50', 'big Sum per transaction = 0'],
        ['A mistake? Never erase. Write a new entry that corrects it. ^ The balance is simply the sum of all lines. ^ This is double-entry bookkeeping. Five hundred years old, and still the best idea.', 'row g 3 .teal 82, shop, −50; row g 4 .teal 82, customer, +50; big Correct, never erase', 'big Balance = sum of entries', 'mood g happy; confetti'],
      ], won: 'Piece six. Two lines for each movement, and no eraser.' },
    { t: 'Comparing every day', piece: 'recon', set: 'a book -4.8 0 Our ledger; m scale 0 0 Compare; b bank 4.8 0 Provider’s report; h user 0 3.8 A human', show: 'a m b', sky: 'mint',
      beats: [
        ['Every night, compare three things: our book, the report of the provider, and the bank statement. ^ There are only three kinds of differences: only we have it, only they have it, or the amount is different.', 'send a>m; send b>m', 'big Only us · only them · other amount; mood m wow'],
        ['Known patterns are fixed automatically. ^ The rest goes to a person. ^ However good your code is, this is the net that catches everything.', 'mood m ok', 'show h; send m>h 3 cases', 'big Reconciliation = the last net; mood m happy'],
      ], won: 'Piece seven. Trust, but compare every night.' },
    { t: 'Edge cases', piece: 'edge', set: 'u user -5 0 Customer; s server 0 0 Us; b bank.blue 5 -2 Provider 1; c bank 5 2.6 Provider 2', show: 'u s b', sky: 'dusk',
      beats: [
        ['Paying in two tabs? At most one successful payment per order. The database enforces it. ^ A refund greater than the payment? Lock the payment, and check the sum of all refunds.', 'send u>s tab 1; send u>s tab 2; @1 bad s>u already paid', 'bad u>s refund €60 of €50; big Sum of refunds ≤ payment'],
        ['Zero point one plus zero point two? For a computer, that is not exactly zero point three. ^ So store whole cents, and the currency. And careful: the yen has no cents at all.', 'big 0.1 + 0.2 = 0.30000000000000004', 'big 5000 + "EUR"; mood s happy'],
        ['Provider one is down? New payments go to provider two. ^ But never send one with an unknown state to the second. It might be paid twice.', 'mood b dead; show c; good s>c new ones', 'bad s>c 81 unknown; big Unknown stays where it is'],
      ], won: 'Piece eight. One per order, whole cents, and no second try elsewhere.' },
  ],
  finale: [
    ['Follow fifty euros. ^ We write down the intention, and call the provider, ^ with a key at each border.', '', 'glow need green; send need>flow; glow flow green', 'send flow>idem; glow idem green'],
    ['No answer? Then it is unknown, and we ask again. ^ Their message comes, perhaps twice, and is checked.', 'send idem>unknown; glow unknown green', 'send unknown>hook; glow hook green'],
    ['Two lines go into the ledger, ^ and at night, everything is compared.', 'send hook>ledger; glow ledger green', 'send ledger>recon; glow recon green'],
    ['Even strange cases have an answer. ^ Hard parts: timeouts, doubles, and proof. Say it calmly. Calm is what they want to see.', 'send recon>edge; glow edge green', 'big Timeouts · duplicates · proof; mood * happy; confetti'],
  ],
  outro: 'That was the careful one. Next, something playful: many people typing in one document.',
};
