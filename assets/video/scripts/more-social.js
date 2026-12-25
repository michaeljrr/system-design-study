export default {
  id: 'more-social', title: 'More designs: social and media', tag: 'Hearts, swipes, scores and songs',
  board: [['live', 'camera', 'Live comments'], ['date', 'user', 'Dating app'], ['score', 'medal', 'Leaderboard'], ['photo', 'photo', 'Photo library'], ['music', 'bell', 'Spotify'], ['reddit', 'crowd', 'Reddit'], ['zoom', 'video', 'Video calls']],
  intro: [
    ['A million people cheer in one chat. Two people like each other in the same second. A player reaches number one.', ''],
    ['Seven designs from your phone. For each: the core, the parts, and the case that makes it difficult.', 'pulse live; @.6 pulse date; @1.2 pulse score; @1.8 pulse zoom'],
  ],
  chapters: [
    { t: 'Live comments', piece: 'live', set: 'a user -5.6 0 Writer; s server -2.4 0 Comments; p tower 0.6 0 Pub/sub, per stream; g gateway.blue 3.4 -2.4 Gateway 1; h gateway.pink 3.4 2.4 Gateway 2; v crowd 6.4 -2.4 Viewers; w crowd 6.4 2.4 Viewers', show: '*',
      beats: [
        ['One stream, a million viewers, and everybody writes. ^ A comment is checked, and goes to a channel for this stream. ^ Each gateway listens once, and hands it on to all its viewers. So the crowd is served in two steps.', '', 'send a>s>p', 'send p>g; send p>h; @.8 flood g>v 10; @.8 flood h>w 10; big Two-stage fan-out'],
        ['A thousand comments a second? No human can read that. ^ So show a sample, and send bundles, five times a second.', 'flood a>s 20; mood v wow', 'mood v ok; big Sample + bundle every 200 ms'],
        ['You join late? You get the last fifty from a cache. ^ A gateway fails? Reconnect to another one, with the number of your last comment.', 'big Late joiner: last 50', 'mood g dead; boom g; @1 good h>v; big Reconnect with last ID'],
      ], won: 'Design one. Once per gateway, then to everybody.' },
    { t: 'A dating app', piece: 'date', set: 'a user -5 -1.8 Anna; b user.teal -5 2.4 Ben; g pin 0 -2.4 Nearby + filters; f filter 0 2.6 Already seen; d db 5 0 Pair (Anna, Ben)', show: '*', sky: 'rose',
      beats: [
        ['Show people nearby who fit, and never the same one twice. ^ A geo index prepares a stack of about two hundred profiles. ^ And a Bloom filter remembers everybody you have seen.', 'send a>g', 'good g>a 200 profiles', 'good g>f; big Bloom filter per user'],
        ['Now the tricky second. Anna likes Ben, and Ben likes Anna, at the same moment. ^ Both check: did the other one like me? Not yet. Nobody gets a match! How sad.', 'send a>d like; send b>d like', 'bad d>a not yet; bad d>b not yet; mood a sad; mood b sad'],
        ['The cure: one row for the pair, always sorted, the smaller name first. ^ Both likes go to the same row, in one step each. The second one sees the first. ^ It’s a match!', 'big Key = (min, max)', 'good a>d; @.6 good b>d; note d both liked', 'mood a happy; mood b happy; confetti; big Match!'],
        ['And very popular people? ^ Do not show them to everybody, or all likes go to a few.', '', 'big Spread the attention'],
      ], won: 'Design two. One row for two hearts.' },
    { t: 'A leaderboard', piece: 'score', set: 'g server -5.4 0 Game server; d db -1.6 2.4 Scores (truth); z grid 2.4 0 4x3x1.7; p phone -5.4 3.8 Player', show: 'g d z p', sky: 'mint',
      beats: [
        ['Who is on top, and what is my rank? ^ A sorted set in Redis answers both immediately. ^ But scores come only from the game server. A phone can lie.', 'row z 0 .purple rank, name, points; row z 1 1, Ada, 950; row z 2 2, Bo, 900; row z 3 3, Zoe, 870', 'send g>z +60; @1 row z 2 .yellow 2, Zoe, 930; @1 row z 3 3, Bo, 900; big Sorted set', 'bad p>z 999,999!; big Never trust the client'],
        ['The database holds the truth, so Redis can be rebuilt. ^ One set for each day, week and season, and it simply expires.', 'good g>d; good d>z', 'big One key per season'],
        ['Two with the same points? The earlier one wins. Add the time behind the decimal point. ^ Half a billion players? Split by score range, and tell them: you are in the top three percent.', 'big Tie: 930.0417', 'big “Top 3%” is enough; confetti'],
      ], won: 'Design three. Always sorted, always rebuildable.' },
    { t: 'A photo library', piece: 'photo', set: 'u phone -5.4 0 Your phone; s bucket -1.4 0 Object store; w worker 2.2 0 Processing; i search 5.8 0 Search index', show: '*',
      beats: [
        ['Upload directly to the store. ^ Then workers make small previews, and read time and place from the photo. ^ A model finds faces and things, and writes them into an index. ^ So you can search for: beach, twenty twenty-four.', 'send u>s #photo', 'send s>w', 'good w>i beach, dog', 'send u>i beach 2024; @1.4 mood u happy'],
        ['The camera clock is wrong? Compare with the place and the other photos. ^ The same photo twice? Its hash says so.', 'big Wrong clocks: correct them', 'big Same hash = stored once'],
        ['And if you delete your account, the faces go as well. ^ Shared albums: rights per album, with signed links.', 'big Delete derived data, too', 'big Signed links'],
      ], won: 'Design four. Store, describe, and find.' },
    { t: 'Spotify', piece: 'music', set: 'p phone -5 0 Your phone; c cdn 0 0 CDN; b bucket 5 0 All songs', show: '*', sky: 'mint',
      beats: [
        ['Say this early: like video, but with small files. ^ A song is a few megabytes. So the phone itself keeps the ones you love. ^ And it loads the next song before this one ends.', 'send b>c>p', 'note p 500 songs here; mood p happy', 'good c>p next song; big Prefetch: no gap'],
        ['No network in the underground? The music goes on. ^ And plays are counted later, when you are back. In a stream, like the ad clicks.', 'mood c sleep; mood p happy; big Heavy caching on the device', 'mood c ok; send p>c 12 plays; big Count in a stream'],
      ], won: 'Design five. Small files, and a big cache in your pocket.' },
    { t: 'Reddit', piece: 'reddit', set: 'u crowd -5.4 0 Votes; s gear -1 0 Hot score; g grid 4 0 4x2x2', show: '*', sky: 'dusk',
      beats: [
        ['Which post is hot? Not the one with the most votes of all time. ^ The score grows with votes, and falls with age. So new things get a chance.', 'flood u>s 12', 'big Hot = votes, minus age; row g 0 .purple post, score; row g 1 .red cat, 98; row g 2 .orange news, 71; row g 3 .yellow meme, 60'],
        ['Do not sort when somebody opens the page. ^ Prepare the hot list for each community, every minute or so, and put it in the cache.', 'mood s sleep', 'mood s ok; good s>g; big Precompute per community'],
        ['One vote per person and post: a unique key. ^ And the counter may be a few seconds late.', 'bad u>s vote again; big UNIQUE (user, post)', 'mood u happy'],
      ], won: 'Design six. A score that melts, computed in advance.' },
    { t: 'Video calls', piece: 'zoom', set: 'a laptop.blue -4.6 -2 Ann; b laptop.pink 4.6 -2 Bob; c laptop.teal -4.6 3 Cleo; d laptop.orange 4.6 3 Dan; s server 0 0.4 Forwarding server', show: 'a b c d',
      beats: [
        ['In a call, late is worse than lost. So we use UDP, with WebRTC. A lost picture? Never mind, here comes the next one.', 'flood a>b 12; big UDP: late is worse than lost'],
        ['Four people: everybody sends to everybody? Then each laptop uploads three times. ^ With twenty people, it melts.', 'flood a>b 4; flood a>c 4; flood a>d 4; flood b>c 4; flood b>d 4; flood c>d 4', 'mood * dead; shake; big 20 people = 19 uploads each'],
        ['So put a server in the middle. Each one sends once, and the server passes it on. ^ It only forwards, it does not mix. Mixing would cost a lot of computing. ^ And it sends the big picture only of the one who is speaking.', 'mood * ok; show s; good a>s; @.6 send s>b; @.6 send s>c; @.6 send s>d; big SFU: forward, don’t mix', 'mood s happy', 'crown b; big Big for the speaker, small for the rest'],
      ], won: 'Design seven. Send once, and let the server hand it around.' },
  ],
  finale: [
    ['Look for the patterns. ^ Fan-out: live comments, and video calls.', '', 'glow live green; glow zoom green; send live>zoom; big Fan-out'],
    ['Contention, in one tiny row: the match. ^ Always sorted: the leaderboard. Computed in advance: Reddit.', 'glow date green; pulse date; big Contention', 'glow score green; glow reddit green; send score>reddit; big Precompute'],
    ['Large files, close to you: photos and songs. ^ Seven apps, and you knew all the parts already.', 'glow photo green; glow music green; send photo>music; big Large files + cache', 'big You knew all the parts; mood * happy; confetti'],
  ],
  outro: 'Next: designs where money moves. Shops, auctions, and the stock exchange.',
};
