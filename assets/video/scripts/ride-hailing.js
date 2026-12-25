export default {
  id: 'ride-hailing', title: 'Design ride hailing', tag: 'Who is near me, right now?',
  board: [['need', 'search', 'What we need'], ['pos', 'pin', 'A million positions'], ['near', 'globe', 'Finding near'], ['match', 'car', 'Matching'], ['trip', 'flag', 'The trip'], ['price', 'coin', 'Price and demand'], ['city', 'building', 'City by city'], ['edge', 'bug', 'Edge cases']],
  intro: [
    ['You press one button, and three minutes later, a car stops in front of you.', ''],
    ['Behind it are two very different worlds. Millions of positions, which nobody will miss. And a few trips, which must be exactly right.', 'pulse pos; @1.2 pulse trip'],
  ],
  chapters: [
    { t: 'What we need', piece: 'need', set: 'u user -5 0 Rider; s cloud 0 0 Service; c car 5 0 Driver', show: '*',
      beats: [
        ['Show a price, find a nearby driver, follow the car live, and finish the trip. ^ A match within thirty seconds. ^ And one driver never gets two trips.', 'send u>s; @.8 good s>c; @1.6 good s>u', 'big Match in ~30 s', 'big 1 driver = 1 trip'],
        ['A million drivers send their position every four seconds: two hundred and fifty thousand writes a second! ^ But trips? Only about a hundred and twenty per second. ^ So: positions into memory, and trips into a normal database.', 'flood c>s 20; big Positions: 250,000/s', 'send s>u; big Trips: ~120/s', 'big Memory for positions, DB for trips'],
      ], won: 'Piece one. A flood of positions, and a trickle of trips.' },
    { t: 'A million positions', piece: 'pos', set: 'c car -5 -1.6 Moving: every 4 s; d car.pink -5 2.4 Parked: every 30 s; g gateway -0.6 0 Gateway; m cache 4 0 Positions in memory', show: '*', sky: 'mint',
      beats: [
        ['Each car keeps a line open, and sends its position. ^ We keep only the last one, in memory. A million times a hundred bytes: a hundred megabytes. Tiny!', 'send c>g>m; @.8 send d>g>m', 'big 1M × 100 B = 100 MB; mood m happy'],
        ['The memory is lost? Do not panic. ^ In a few seconds, all cars have reported again. No backup needed.', 'mood m dead; boom m', 'mood m ok; send c>g>m; send d>g>m; big Refills itself in seconds'],
        ['And a parked car does not need to report every four seconds. ^ That saves battery, and half of our traffic.', 'send c>g; @.5 send c>g; @1 send c>g; @1 send d>g', 'mood d sleep; big Send less when standing still'],
      ], won: 'Piece two. Only the newest position counts, so keep it in memory.' },
    { t: 'Finding who is near', piece: 'near', set: 'g grid -0.6 0 5x5x1.2; u user -5.6 0.4 You; c car 5 0.4 Cars', show: '*',
      beats: [
        ['Comparing you with a million cars? No. ^ Cut the city into cells, and keep a list of cars for each cell. ^ You are here. So look into this cell first.', 'mood c wow', 'row g 0 0, 2, 1, 0, 3; row g 1 1, 0, 2, 1, 0; row g 2 0, 3, 0, 1, 2; row g 3 2, 0, 1, 0, 1; row g 4 0, 1, 0, 4, 0; mood c ok', 'tint g 2,2 blue; send u>g'],
        ['And always the eight neighbours. The nearest car may be just behind the border. ^ Still nobody? Make the ring wider.', 'tint g 1,1 teal; tint g 1,2 teal; tint g 1,3 teal; tint g 2,1 teal; tint g 2,3 teal; tint g 3,1 teal; tint g 3,2 teal; tint g 3,3 teal; big + 8 neighbours', 'tint g 0,* yellow; tint g 4,* yellow; big Widen the ring'],
        ['For cars, which always move, fixed cells are good, because updates are cheap. ^ For restaurants, which never move, a tree that adapts to crowded areas is fine, too.', 'big Cars: fixed cells (H3, geohash)', 'big Restaurants: quadtree, PostGIS'],
      ], won: 'Piece three. Cells, neighbours, and wider rings.' },
    { t: 'Matching', piece: 'match', set: 'u user -5.2 -1.6 Rider 1; v user.teal -5.2 2.6 Rider 2; m server 0 0 Matching; c car 5 -1.6 Car 7; d car.pink 5 2.6 Car 9', show: '*', sky: 'dusk',
      beats: [
        ['Take the ten nearest, and estimate who arrives first by road, not in a straight line. ^ Offer the trip to the best one. Ten seconds to accept. ^ No answer? Then the next one.', 'send m>c eta?; send m>d eta?', 'send m>c trip 1, 10 s', 'mood c sleep; @.4 good m>d trip 1; @1.4 good d>m yes'],
        ['But two riders may want the same car, at the same moment. ^ So first lock the car for a few seconds. ^ And the final word has the database: set the trip, only if the car has none.', 'mood c ok; send u>m car 7; send v>m car 7', 'note c locked 15 s; big 1. Short lock (Redis)', 'big 2. UPDATE … WHERE ride IS NULL; good m>c'],
        ['And a better idea: collect requests for a few seconds, and match them all together. ^ The nearest car for each one is not the best for everybody.', 'big Batch for 2–5 s', 'good u>m>c; good v>m>d; mood u happy; mood v happy'],
      ], won: 'Piece four. Offer, lock, confirm, and match in groups.' },
    { t: 'The trip', piece: 'trip', set: 'g grid 0 -0.6 1x5x2.2; u user -4.4 3 Rider; d db 0 3 Trips; c car 4.4 3 Driver', show: '*',
      beats: [
        ['A trip is a small machine with states. ^ Requested, accepted, arrived, driving, completed. ^ Only certain steps are allowed. You cannot complete a trip that never started.', '', 'row g 0 requested, accepted, arrived, driving, completed; tint g 0,0 green; @.6 tint g 0,1 green; @1.2 tint g 0,2 green; @1.8 tint g 0,3 green', 'big State machine + version'],
        ['Rider and driver both cancel in the same second? The first change wins, the second one sees a new version. ^ And the price comes only from us. The app sends the number of the offer, never the price.', 'send u>d cancel; send c>d cancel; @1 bad d>c already done', 'send u>d fare 88; big Never trust a price from the client'],
        ['How do you see the car move? ^ Its positions are published on a channel for this trip, and your phone listens. ^ The app draws a smooth line between two points.', '', 'good c>d>u #car', 'mood u happy; big Animate between two points'],
      ], won: 'Piece five. Clear states, and one that may win.' },
    { t: 'Price and demand', piece: 'price', set: 'b bars -3 0 2 One cell; h fire 3.4 -0.4 Concert is over', show: 'b', sky: 'mint',
      beats: [
        ['A concert ends. Thousands want a car, and there are few. ^ For each cell, divide the demand of the last minutes by the supply. ^ And the price goes up, so that more drivers come.', 'show h; names b riders, cars; bars b 9 2; barcolor b 0 red', 'big Demand ÷ supply, per cell', 'bars b 6 5; barcolor b 0 orange; mood h ok'],
        ['But smooth it. Over time, and over the neighbouring cells. ^ Otherwise, one street costs double, and the next one nothing.', 'big Smooth over time and neighbours', 'bars b 5 5; barcolor b 0 blue'],
      ], won: 'Piece six. A price for each cell, gently smoothed.' },
    { t: 'City by city', piece: 'city', set: 'a building.blue -4.6 0 Paris; b building.pink 0 0 Singapore; c building.teal 4.6 0 New York', show: '*',
      beats: [
        ['How do we split the data? By city. ^ A trip in Paris never needs New York. ^ And if one shard fails, only one city stands still, and not the world.', 'pulse a; @.3 pulse b; @.6 pulse c', 'big Shard by city', 'mood b dead; boom b; mood a ok; mood c ok; big Small blast radius'],
        ['And at the border of a region? ^ Also ask the neighbour.', 'mood b ok; big ; label a Region west; label b Region east; hide c', 'send a>b anyone near?; @1 good b>a car 3; @1.2 big Border: ask both'],
      ], won: 'Piece seven. The world is a set of cities.' },
    { t: 'Edge cases', piece: 'edge', set: 'u user -5 0 Rider; s server 0 0 Service; c car 5 0 Driver', show: '*', sky: 'dusk',
      beats: [
        ['The driver accepts in the very moment when the offer runs out. ^ The conditional update decides. Too late means: no longer available. ^ You tap twice? One key, and only one active trip per person.', 'send c>s yes!', 'bad s>c too late; big The database decides', 'send u>s; @.3 bad u>s; big Max 1 active trip'],
        ['No network during the ride? The phone keeps the positions, and sends them later. ^ GPS jumps across the river? Ignore impossible speeds, and stick to the road.', 'mood c sleep; @1.4 mood c ok; @1.4 flood c>s 8; big Store and send later', 'big Map matching'],
        ['A stadium empties? One cell is on fire. ^ Use smaller cells, match in groups, and send people to pick-up zones. ^ And if there is no car, say so honestly, after two minutes.', 'flood u>s 24; mood s wow', 'mood s ok; big Smaller cells + batches + zones', 'big Honest after 2 minutes; mood u ok'],
      ], won: 'Piece eight. Late answers, jumping dots, and full stadiums.' },
  ],
  finale: [
    ['Press the button once more. ^ Your request meets a million positions in memory. ^ Cells find the cars around you.', '', 'glow need green; send need>pos; glow pos green', 'send pos>near; glow near green'],
    ['One is locked, offered and confirmed. ^ Your trip walks through its states.', 'send near>match; glow match green', 'send match>trip; glow trip green'],
    ['The price followed the demand, ^ and all of it happened inside your city.', 'send trip>price; glow price green', 'send price>city; glow city green'],
    ['Even with bad GPS. ^ Hard parts to offer: the flood of positions, the double booking, and hot cells.', 'send city>edge; glow edge green', 'big 250k writes/s · double booking · hot cells; mood * happy; confetti'],
  ],
  outro: 'That was ride hailing. Next, everybody wants the same thing at the same second: tickets.',
};
