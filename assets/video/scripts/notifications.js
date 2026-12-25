export default {
  id: 'notifications', title: 'Design a notification system', tag: 'The right message, once, at the right time',
  board: [['need', 'search', 'What we need'], ['pipe', 'queue', 'The pipeline'], ['prio', 'rocket', 'Priorities'], ['camp', 'crowd', '50 million at once'], ['once', 'ticket', 'Exactly once?'], ['prov', 'tower', 'Bad providers'], ['edge', 'bug', 'Edge cases'], ['inbox', 'bell', 'The bell']],
  intro: [
    ['Ding! Your code is four seven one one. Ding! Twenty percent off all shoes. Two messages, and very different ones.', ''],
    ['Little data, but much coordination: wishes, priorities, and providers that fail. Eight pieces.', 'pulse prio; @.8 pulse camp; @1.6 pulse once'],
  ],
  chapters: [
    { t: 'What we need', piece: 'need', set: 's server -5 0 All our services; n bell -0.4 0 Notifications; a phone 4.4 -3 Push; b mail 5.4 0.2 Email; c phone.gray 4.4 3.4 SMS', show: '*',
      beats: [
        ['Many services want to tell people something. By push, by email, by text message. ^ One system does it for all of them.', 'send s>n', 'good n>a; good n>b; good n>c'],
        ['A login code must arrive within seconds. Advertising may take hours. ^ Nothing is lost, doubles are rare, and people can say: not this, and not at night.', 'big Codes: seconds · Ads: hours', 'big No loss · preferences · quiet hours'],
        ['One billion a day is twelve thousand per second. ^ The real limit is usually not us, but the provider.', 'big 1 bn / day ≈ 12,000/s', 'mood a sleep; big The provider sets the pace'],
      ], won: 'Piece one. Many senders, many channels, one place.' },
    { t: 'The pipeline', piece: 'pipe', set: 's server -6 0 Shop; a gateway -3.2 0 API; p db -3.2 3.8 Preferences; q queue 0 0 Queue; w worker 3 0 Worker; v tower 6 0 Provider; l log 3 3.8 Delivery log', show: 's a',
      beats: [
        ['The shop says: order shipped, for user seven. ^ The API looks up what she wants: push yes, email no. ^ And it fills the text into a template, in her language.', 'send s>a order shipped', 'show p; send a>p; @.8 good p>a push only', 'note a “Dein Paket …”'],
        ['Then it goes into a queue. ^ A worker takes it, and calls the provider, Apple or Google for example. ^ And writes down what happened.', 'show q; send a>q', 'show w v; good q>w>v', 'show l; send w>l sent'],
        ['The queue protects both sides. The shop never waits, ^ and the provider gets only as much as it can take.', 'mood s happy', 'mood v happy; big Queue = decoupled'],
      ], won: 'Piece two. Ask the wishes, fill the text, queue it, send it, note it.' },
    { t: 'Priorities', piece: 'prio', set: 'c key -5.4 -1.8 Login code; m mail -5.4 2.4 50M coupons; q queue 0 -1.8 Fast queue; r queue 0 2.4 Slow queue; w worker 5 -1.8 Fast workers; x worker.pink 5 2.4 Slow workers', show: 'c m r x', sky: 'mint',
      beats: [
        ['Fifty million coupons are waiting in the queue. ^ Now somebody needs a login code. The code stands at the very end. That takes an hour!', 'flood m>r 20', 'send c>r code; mood c sad; big Behind 50 million coupons'],
        ['So the fast ones get their own queue, ^ and their own workers. Not only the queue! Otherwise all workers are busy with coupons.', 'show q; good c>q; mood c ok', 'show w; good q>w; mood c happy; big Own queue + own workers'],
      ], won: 'Piece three. The ambulance needs its own lane.' },
    { t: 'Fifty million at once', piece: 'camp', set: 'c user -5.6 0 Marketing; o worker.purple -2 0 Coordinator; d db -2 3.8 All users; q queue 2 0 Queue; w worker 5.6 0 Workers', show: '*',
      beats: [
        ['Send this to fifty million people, please. ^ Do not throw fifty million entries into the queue at once. ^ A coordinator walks through the users, a thousand at a time, and makes one small job for each page.', 'send c>o 50 million', 'mood q wow', 'mood q ok; send d>o 1,000; @.8 send o>q>w page 1; @1.8 send d>o 1,000; @2.6 send o>q>w page 2'],
        ['It goes only as fast as the provider allows. ^ It remembers its page, so after a crash, it simply goes on. ^ And there is a big red button to stop.', 'big At the provider’s pace', 'mood o dead; @1 mood o ok; note o page 812; big Continue from page 812', 'bad o>q STOP; big Emergency stop'],
      ], won: 'Piece four. Page by page, with a bookmark and a brake.' },
    { t: 'Exactly once?', piece: 'once', set: 'w worker -5 0 Worker; v tower 0 0 Provider; u phone 5 0 User; l log -5 3.8 Delivery log', show: '*', sky: 'dusk',
      beats: [
        ['The worker sends, the provider delivers. ^ And before the worker can write it down, it dies. ^ Was it sent? Nobody knows. So exactly once is impossible.', 'good w>v>u ding', 'boom w; mood w dead', 'mood w wow; note l ???; big Exactly once: impossible'],
        ['So decide for each kind. ^ A login code: send it again. Better twice than never. ^ Advertising: do not. Better never than twice.', '', 'good w>v>u code again; big Code: better twice', 'bad w>v; big Ad: better never'],
        ['All other doubles are caught by a unique key: event, user and channel. ^ If this row exists already, we skip it.', 'big UNIQUE (event, user, channel)', 'note l 81, user 7, push ✓; bad w>l 81 again'],
      ], won: 'Piece five. Twice or never? Choose for each kind of message.' },
    { t: 'Unreliable providers', piece: 'prov', set: 'w worker -4.8 0 Worker; a tower.blue 1 -2.4 Provider A; b tower.pink 1 2.4 Provider B; u phone 5.4 0 User', show: 'w a u',
      beats: [
        ['The provider is down. Try again, with growing pauses. ^ Still down? The breaker opens, and we switch to a second provider. ^ Is the message too old by now? Then drop it. Nobody needs yesterday’s code.', 'mood a dead; bad w>a; @1 bad w>a', 'show b; good w>b>u; big Breaker + second provider', 'big Every message has an expiry'],
        ['The sneaky case: the provider says okay, but nothing arrives. ^ So measure for each provider: sent, delivered, opened. ^ And sound the alarm when a rate drops.', 'mood a ok; good w>a ok!; mood u sleep', 'big Sent · delivered · opened', 'big Alert on the delivery rate'],
      ], won: 'Piece six. Trust the numbers, not the okay.' },
    { t: 'Edge cases', piece: 'edge', set: 'u user -5 0 Ann; w worker 0 0 Worker; p db 0 3.8 Preferences; v phone 5 0 Phone', show: '*', sky: 'mint',
      beats: [
        ['She switched it off a second ago, but it is already in the queue. ^ So check the wishes again, right before sending.', 'send u>p off!', 'send w>p still ok?; @1 bad p>w no; big Check just before sending'],
        ['Thirty people like one photo. Thirty dings? ^ Wait a few minutes, and bundle: Ann, and twenty-nine others.', 'flood w>v 16; mood v angry', 'good w>v Ann and 29 others; mood v happy; big Bundle'],
        ['It is three at night where she lives? Wait for the morning, in her time zone. ^ Except for security alerts. ^ And a token that is no longer valid gets deleted.', 'sky night; mood u sleep; note w wait until 8:00', 'big Security: always at once', 'sky day; mood u ok; big Dead token? Delete it'],
        ['And the nightmare: a bug sends the same thing to everybody, again and again. ^ An emergency stop, a limit per person and day, ^ and always test with one percent first.', 'flood w>v 24; mood v wow; shake', 'big Stop button + daily limit', 'big 1% first'],
      ], won: 'Piece seven. Bundle, wait for the morning, and keep a brake.' },
    { t: 'The bell in the app', piece: 'inbox', set: 'd db -5 0 Inbox, by user; a server 0 0 App; b bell 5 0 The red number', show: '*',
      beats: [
        ['The little bell with the red number. How does it work? ^ Store the messages by user, newest first. ^ And keep just one mark: last seen here.', '', 'good d>a newest 20', 'note d last seen: 9:41'],
        ['The red number is simply: everything after that mark. ^ No read flag on every row. ^ If the app is open, new ones arrive over server-sent events.', 'good a>b 3; mood b happy', 'big One mark, not 1,000 flags', 'good a>b 4; big Live: SSE'],
      ], won: 'Piece eight. One mark is enough for the red number.' },
  ],
  finale: [
    ['From the event to the ding. ^ All services use one door. ^ Wishes, template, queue, worker, log.', '', 'glow need green; pulse need', 'send need>pipe; glow pipe green'],
    ['Codes overtake coupons, ^ and fifty million go out page by page.', 'send pipe>prio; glow prio green', 'send prio>camp; glow camp green'],
    ['Twice or never is decided per kind. ^ A second provider stands ready.', 'send camp>once; glow once green', 'send once>prov; glow prov green'],
    ['Nights are quiet, likes are bundled, ^ and the bell knows what is new. ^ Hard parts: priorities, mass sending, and uncertain delivery.', 'send prov>edge; glow edge green', 'send edge>inbox; glow inbox green', 'big Priorities · campaigns · twice or never; mood * happy; confetti'],
  ],
  outro: 'That was notifications. Next, something that must be faster than your fingers: search autocomplete.',
};
