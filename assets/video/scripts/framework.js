export default {
  id: 'framework', title: 'The interview method', tag: '45 minutes, 6 steps, no panic',
  board: [['score', 'scale', 'What they score'], ['req', 'search', '1 Requirements'], ['num', 'coin', '2 Numbers'], ['api', 'gateway', '3 API and data'], ['high', 'building', '4 High level'], ['deep', 'pin', '5 Deep dives'], ['wrap', 'flag', '6 Wrap up'], ['stuck', 'hand', 'When stuck']],
  intro: [
    ['Design Twitter. You have forty-five minutes. Go!', ''],
    ['It sounds impossible, and that is the point. Nobody wants the perfect answer. They want to see how you get there. So here is a path you can walk every time.', 'pulse req; @.5 pulse num; @1 pulse api; @1.5 pulse high; @2 pulse deep; @2.5 pulse wrap'],
  ],
  chapters: [
    { t: 'What they score', piece: 'score', set: 'i user.teal -5 0.4 Interviewer; g grid 1.4 0 4x2x3.6', show: '*',
      beats: [
        ['The interviewer usually looks at four things. ^ Do you explore the problem before you draw? ^ Is your design complete, from end to end?', '', 'row g 0 .blue Explore, asks 3 to 5 good questions', 'row g 1 .teal Design, works end to end'],
        ['Can you go deep in two or three places? ^ And do you talk about trade-offs, or only drop names?', 'row g 2 .purple Depth, knows how it works inside', 'row g 3 .pink Trade-offs, A over B because…'],
        ['One sentence brings all of it together. ^ I would use X, because we need Y. ^ The downside is Z, and that is fine here, because of W. ^ Say it for every box you draw.', 'mood i happy', 'big I’d use X, because we need Y', 'big The downside is Z, fine here because W', 'say i Nice!'],
      ], won: 'Piece one. They score how you think, not what you memorised.' },
    { t: 'Step 1: requirements', piece: 'req', set: 'y user -5 0 You; i user.teal 5 0 Interviewer; b sign 0 -1.4 Post / Follow / Home feed; x sign.gray 0 2.4 Later: search, ads, chat', show: 'y i', sky: 'mint',
      beats: [
        ['Five minutes. First: what can users do? ^ Choose the three most important things. ^ And say aloud what you leave out.', 'say y Can I ask a few things?', 'show b; good y>b', 'show x; big Say what you leave out'],
        ['Then: how well must it work? Ask only what changes the design. ^ How many users? More reads or more writes? How fast? ^ May the data be a little old? What is worse, an error or something wrong?', 'big ', 'send y>i how many?; @1 good i>y 200 million a day', 'send y>i may it be old?; @1 good i>y a few seconds'],
        ['And decide it per feature. ^ Booking a seat must be exact. The seat map may be one second old. ^ Said early, that earns a lot of credit.', 'big Consistency: per feature', 'big Booking: strict · Seat map: 1 s old', 'mood i happy'],
      ], won: 'Piece two. Three features, a few numbers, and what is out.' },
    { t: 'Step 2: numbers', piece: 'num', set: 'b bars 0.6 0 2 Requests per second; c coin -4.6 0.4 Estimate', show: '*',
      beats: [
        ['Three minutes. Calculate only what leads to a decision. ^ Two hundred million users read, and a few post. ^ That is far more reads than writes.', '', 'names b reads, writes; bars b 9 1; barcolor b 1 pink', 'big Read-heavy!'],
        ['And now say the conclusion: so I will cache the reads. ^ A number without a conclusion is wasted time.', 'mood c happy; big … so I’ll cache reads', 'big No conclusion = wasted time'],
      ], won: 'Piece three. A number is only good if it decides something.' },
    { t: 'Step 3: API and data', piece: 'api', set: 'g grid 0 0 4x3x3.1', show: '*',
      beats: [
        ['Five minutes. One endpoint per feature. ^ Post something. Read the feed, page by page. Follow somebody.', '', 'row g 0 .purple call, input, output; row g 1 POST /posts, text, post id; row g 2 GET /feed, cursor, posts + next; row g 3 POST /follow, user id, ok'],
        ['Then the data. List the main things, and above all: how will they be read? ^ The latest twenty posts of a user. ^ That question chooses the database, not the other way round.', 'big Which questions will we ask?', 'row g 0 .purple table, key, sorted by; row g 1 posts, user id, time; row g 2 follows, user id, followee; row g 3 feed, user id, time', 'big Access patterns choose the database'],
        ['A common slip: taking the user id from the request. ^ Then anybody can post as anybody. Take it from the login token.', 'tint g 1,1 red; big user_id in the body?; shake', 'tint g 1,1 green; big Identity from the token'],
      ], won: 'Piece four. Small API, and data shaped by its questions.' },
    { t: 'Step 4: high-level design', piece: 'high', set: 'u user -5.8 0 User; l lb -3 0 Load balancer; a server 0 -1.8 App; b server 0 2.2 App 2; d db 3.6 -1.8 Database; c cache 3.6 2.2 Cache; r db.teal 6.6 -1.8 Replica', show: 'u a d',
      beats: [
        ['Twelve minutes. Draw the simplest thing that works. ^ And walk one request through it, from left to right. ^ Then the second feature, then the third.', '', 'send u>a>d post; @1.8 good d>a>u done', 'send u>a>d feed; @1.8 good d>a>u 20 posts'],
        ['Only then let it grow, and give a reason each time. ^ One server is not enough, and might die: a second one, with a load balancer. ^ The reads are heavy: a cache. ^ The database may die: a replica.', 'big Every box needs a reason', 'show l b; good u>l>a; @.6 good u>l>b; big Too much for one', 'show c; good a>c; good b>c; big Read-heavy', 'show r; good d>r; big May not be lost'],
        ['Do not start with twenty boxes. ^ Sharding for a thousand users is a red flag, not a bonus.', 'mood * wow', 'mood * ok; big Simple first'],
      ], won: 'Piece five. Simple, complete, and then grown for a reason.' },
    { t: 'Step 5: deep dives', piece: 'deep', set: 'y user -5.4 0 You; s star -1.2 -2.2 Celebrity; h fire 2.8 -2.2 Hot key; d skull -1.2 2.6 A box dies; t box.pink 2.8 2.6 Same twice', show: 'y', sky: 'dusk',
      beats: [
        ['Fifteen minutes, and here the level is decided. ^ Do not wait for questions. Choose the hard parts yourself. ^ The most interesting risk is the celebrity. I would like to start there.', '', 'big You choose the hard parts', 'show s; good y>s; say y Let’s start here'],
        ['How do you find them? Attack your own design. ^ Ten times the traffic: what breaks first? One key gets everything? ^ Each box dies: what does the user see? ^ The same request twice, or two people at once?', 'big ', 'show h; send y>h; big 10×? Hot key?', 'show d; send y>d; big Each box dies?', 'show t; send y>t; big Twice? At once?'],
        ['And the sneaky one: slow, but not dead. ^ What if a helper takes thirty seconds to answer?', 'mood h sleep', 'big Slow, not dead?; mood y wow'],
      ], won: 'Piece six. Break your own design before they do.' },
    { t: 'Step 6: wrap up', piece: 'wrap', set: 'g grid -1.4 0 4x2x3.2 What is expected; m medal 5 0.4 You', show: 'm',
      beats: [
        ['The last five minutes. Three sentences to sum up. ^ Name the weakest point of your own design. That is strength, not weakness. ^ And say what comes next: monitoring, cost, security, rollout.', '', 'big My weakest point is…', 'big Next: monitoring, cost, security'],
        ['What is expected depends on the level. ^ Junior: a working design, with a little help. ^ Mid: you drive most of it, with one or two good deep dives.', 'show g; big ', 'row g 0 .green Junior, works with some help', 'row g 1 .teal Mid, drives most of it'],
        ['Senior: you find the hard parts yourself, and handle failures. ^ Staff: all of that quickly, plus migration, operations, and what not to build.', 'row g 2 .purple Senior, finds the hard parts', 'row g 3 .pink Staff, what not to build; mood m happy'],
      ], won: 'Piece seven. End on purpose, and not because time is over.' },
    { t: 'When you are stuck', piece: 'stuck', set: 'y user -4.4 0 You; i user.teal 4.4 0 Interviewer', show: '*', sky: 'mint',
      beats: [
        ['You do not know the product? Ask how people use it. That is allowed. ^ You do not know a technology? Say so, and reason: I understand it as a kind of queue.', 'say y How would people use it?; good y>i', 'say y I understand it as…; mood i happy'],
        ['Your mind is blank? Think aloud. ^ I am deciding between X and Y. Now they can help you.', 'mood y wow', 'say y I’m between X and Y…; @1 good i>y hint'],
        ['They push back? Often it is only a test. ^ Did you miss a requirement? Then change your mind, and say why. If not, defend it calmly. ^ You find your own mistake? Say it. This breaks if two click at once, let me fix it. That is a plus.', 'say i Are you sure?', 'mood y ok; big Change it, or defend it calmly', 'say y Let me fix that; mood i happy; @1 confetti'],
      ], won: 'Piece eight. Silence is the only wrong answer.' },
  ],
  finale: [
    ['The path once more, with the clock. ^ Five minutes of requirements. ^ Three minutes of numbers.', '', 'glow req green; pulse req; big 5 min', 'send req>num; glow num green; big 3 min'],
    ['Five for the API and the data. ^ Twelve for a simple design that works.', 'send num>api; glow api green; big 5 min', 'send api>high; glow high green; big 12 min'],
    ['Fifteen for the hard parts. ^ Five to wrap up.', 'send high>deep; glow deep green; big 15 min', 'send deep>wrap; glow wrap green; big 5 min'],
    ['You know what they score, and what to do when you are stuck. ^ Now practise it, aloud, with a real clock.', 'glow score green; glow stuck green; big ', 'big Practise aloud, with a clock; mood * happy; confetti'],
  ],
  outro: 'That was the method. The next video shows step two in detail: how to estimate with numbers you can do in your head.',
};
