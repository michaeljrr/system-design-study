export default {
  id: 'networking', title: 'Networking', tag: 'The road from a tap on the screen to your server',
  board: [['trip', 'mail', 'The first trip'], ['proto', 'truck', 'TCP, UDP, HTTP'], ['lb', 'lb', 'Load balancer'], ['pick', 'scale', 'Choosing a server'], ['health', 'shield', 'Health checks'], ['cdn', 'cdn', 'CDN'], ['dns', 'dns', 'DNS tricks'], ['gate', 'gateway', 'Gateways']],
  intro: [
    ['You tap a link, and half a second later a page appears. In between, your request crosses half the world.', ''],
    ['Let us follow it, and collect every piece of the road. At the end you can draw the front half of any system design.', 'pulse trip; @.5 pulse lb; @1 pulse cdn; @1.5 pulse gate'],
  ],
  chapters: [
    { t: 'The first trip', piece: 'trip', set: 'u laptop -4.8 0.4 Browser; d dns -0.6 -2 DNS; s server 4.2 0.6 Server', show: 'u',
      beats: [
        ['Your browser knows a name, shop dot com. It needs a number. ^ So it asks DNS, the phone book of the internet. ^ Here you go: the address.', 'say u shop.com?', 'send u>d shop.com?', 'good d>u 203.0.113.7'],
        ['Now it shakes hands with the server. ^ TCP says hello, hello back. That is one round trip. ^ TLS agrees on secret keys. Another round trip or two. ^ Only now does the first real question leave.', 'show s', 'send u>s>u TCP hello', 'send u>s>u TLS keys; note s encrypted', 'good u>s GET /; mood s happy'],
        ['So a new connection costs two to three round trips before the first byte. ^ Across an ocean, that is half a second of nothing. ^ The lesson: reuse connections, finish TLS close to the user, and avoid long chains of calls.', 'big New connection = 2 to 3 round trips', 'note u waiting…; mood u sad', 'big Reuse connections, end TLS near the user; mood u happy; note u'],
      ], won: 'Piece one. Every round trip costs time, so make fewer of them.' },
    { t: 'TCP, UDP and HTTP', piece: 'proto', set: 'a user -5 -1.4 TCP sender; b user.teal 5 -1.4 TCP receiver; c camera -5 2.4 Video call; d screen 5 2.4 UDP viewer', show: 'a b',
      beats: [
        ['TCP is the careful courier. Parcels arrive complete and in order. ^ Lose one, ^ and it is sent again, while everything behind it waits.', 'send a>b 1; @.6 send a>b 2', 'bad a>b 3', 'note b waiting for 3; @.4 good a>b 3 again; @1.7 note b'],
        ['UDP just throws. ^ No promises, almost no cost. ^ In a video call that is perfect: a frame from two seconds ago is worthless anyway.', 'show c d', 'flood c>d 10', 'bad c>d late frame; note d who cares?; mood b wow'],
        ['HTTP sits on top, and it has grown up. ^ Version one point one does one request at a time per connection. ^ Version two sends many over one connection, but one lost TCP packet stops them all. ^ Version three runs on UDP, so a lost packet only delays its own stream.', 'note d ; mood b ok', 'big HTTP/1.1: one at a time', 'big HTTP/2: many at once, one loss blocks all', 'big HTTP/3: over UDP, no shared blocking'],
      ], won: 'Piece two. TCP for correctness, UDP for speed, and newer HTTP to waste less waiting.' },
    { t: 'The load balancer', piece: 'lb', set: 'c crowd -5 0 Users; l lb -1.2 0 Load balancer; s1 server 3 -3 Server 1; s2 server 5.4 0 Server 2; s3 server 3 3 Server 3', show: 'c s2',
      beats: [
        ['One server, many visitors. ^ It works until it does not.', 'flood c>s2 14', 'mood s2 dead; boom s2; mood c sad'],
        ['So we put a friendly octopus in front, the load balancer. ^ Behind it, as many equal servers as we need. ^ Every request goes to one of them.', 'show l; mood s2 ok; mood c ok', 'show s1 s3; link l-s1,l-s2,l-s3', 'send c>l>s1; @.5 send c>l>s2; @1 send c>l>s3; mood c happy'],
        ['There are two kinds. ^ Layer four only sees addresses and ports. Very fast, and it can carry anything. ^ Layer seven reads the request: the path, the headers, the cookies. So it can send images here and API calls there, end TLS, retry and limit.', '', 'big L4: sees IP and port, very fast', 'big L7: reads the URL, routes smartly; send c>l>s1 /img; @.8 send c>l>s3 /api'],
        ['A trap that interviewers love: gRPC keeps one long connection. ^ A layer four balancer then sends everything to the same server. ^ Use layer seven, or balance in the client.', 'big gRPC + L4 = one tired server', 'flood c>l>s2 9; mood s2 sad', 'big gRPC needs L7; mood s2 ok; send c>l>s1; @.4 send c>l>s2; @.8 send c>l>s3'],
      ], won: 'Piece three. One door in front, many equal servers behind.' },
    { t: 'Choosing a server', piece: 'pick', set: 'l lb -4.6 0 Load balancer; b bars 1.4 0 4 Requests in progress', show: '*',
      beats: [
        ['Which server gets the next request? ^ Round robin simply takes turns. Good, when all requests are alike.', 'names b S1, S2, S3, S4', 'big Round robin; bars b 1 0 0 0; @.5 bars b 1 1 0 0; @1 bars b 1 1 1 0; @1.5 bars b 1 1 1 1'],
        ['But if some requests take much longer, one server fills up. ^ So count: least connections picks the one with the least work.', 'bars b 8 3 2 4; barcolor b 0 red', 'big Least connections; barcolor b 2 green; send l>b; @.8 bars b 8 3 3 4'],
        ['With many balancers, nobody knows the full count. ^ Then use a lovely trick: look at two random servers, and take the less busy one. Almost as good as knowing everything. ^ And hashing the user sends the same person to the same server, handy for a local cache.', '', 'big Two random choices; barcolor b 1 yellow; barcolor b 3 yellow; @1.4 barcolor b 1 green; bars b 6 4 3 4', 'big Hash of the user: same server every time'],
        ['What about sticky sessions, where a user belongs to one server? ^ When it dies, their session dies too. ^ Better: keep servers stateless, and put sessions in a shared store.', '', 'big Sticky: server dies, session lost; bars b 0 4 3 4', 'big Stateless servers + shared session store'],
      ], won: 'Piece four. Take turns, or better, pick the less busy one.' },
    { t: 'Health checks', piece: 'health', set: 'l lb -4.8 0 Load balancer; s1 server -0.6 -2.6 Server 1; s2 server 1.4 0.4 Server 2; s3 server -0.6 3 Server 3; d db 5.4 0 Database', show: 'l s1 s2 s3',
      beats: [
        ['How does the balancer know who is alive? It asks, every few seconds. ^ Are you well? ^ Server two stays silent, three times in a row. ^ So it gets no more traffic, until it answers again.', '', 'send l>s1>l ok?; @.3 send l>s2 ok?; @.6 send l>s3>l ok?', 'mood s2 dead; bad l>s2 ok?', 'note s2 out of rotation; glow s1 green; glow s3 green; good l>s1; @.4 good l>s3'],
        ['Now the check that kills everything. ^ Suppose each server also tests the database when asked. ^ The database hiccups for a second, ^ all servers say unwell, and the balancer removes every one of them.', 'mood s2 ok; note s2 ; glow s1 off; glow s3 off; show d', 'send s1>d; send s2>d; send s3>d; link s1-d,s2-d,s3-d', 'mood d sad; note d 1 s hiccup; sky storm', 'mood s1 dead; mood s2 dead; mood s3 dead; big Nobody left!; shake'],
        ['Keep the check shallow. Can I serve? Not: is the whole world fine? ^ And good balancers fail open. If everybody looks dead, they send traffic to all of them anyway.', 'sky day; mood s1 ok; mood s2 ok; mood s3 ok; mood d ok; note d ; big Shallow check: can I serve?', 'big Fail open; good l>s1; good l>s2; good l>s3'],
      ], won: 'Piece five. Check shallow, fail open.' },
    { t: 'The CDN', piece: 'cdn', set: 'o server -5 0 Origin, Virginia; c cdn 1 0 CDN, Sydney; u crowd 5 0 Users in Sydney', show: 'o u',
      beats: [
        ['Users in Sydney say the site is slow. The server is in Virginia, and bored. ^ The problem is distance: two hundred milliseconds per round trip.', 'mood u sad; say u So slow…', 'slow u>o 200 ms'],
        ['A CDN puts copies near the user. ^ The first visitor misses, so the edge fetches the picture once, ^ and everybody after that gets it from around the corner.', 'show c', 'send u>c>o logo.png; note c first time: miss', 'good o>c copy; @1 flood c>u 8 5 ms; @1 mood u happy; @1 note c logo.png'],
        ['Pull means fetch on first use. Push means you upload in advance, for a big release for example. ^ What may be cached? Anything that is the same for many people. ^ Never private pages. In a classic accident, a CDN cached Anna’s account page and showed it to Ben.', 'big Pull = on first use, push = in advance', 'big Same for everyone? Cache it', 'big Private? Cache-Control: private, no-store; mood u wow'],
        ['When a file changes, change its name, for example logo version two. ^ Nobody will ever see the old one under the new name.', 'big logo.v2.png', 'good o>c logo.v2.png; @1 note c logo.v2.png'],
      ], won: 'Piece six. Distance is latency, so bring the copy closer.' },
    { t: 'DNS tricks', piece: 'dns', set: 'u user -5 0 User; d dns -1.4 -1.6 DNS; e building.blue 4.4 -2.4 Europe; a building.orange 4.4 2 Asia', show: '*', sky: 'mint',
      beats: [
        ['DNS can do more than look up names. ^ GeoDNS gives each region a different address: users in Asia are sent to Asia. ^ Anycast gives everyone the same address, and the network itself finds the closest site.', '', 'big GeoDNS: a different address per region; send u>d>a', 'big Anycast: one address, nearest site wins; good u>a'],
        ['But answers are remembered, for the TTL and sometimes longer. ^ So if Asia goes down, ^ some users keep knocking on a dead door for minutes. ^ For fast failover, use anycast or a floating IP address instead of DNS.', 'note u remembers: Asia', 'mood a dead; boom a', 'bad u>a hello?; mood u sad', 'big Fast failover: anycast or floating IP; good u>e; mood u happy; note u'],
      ], won: 'Piece seven. DNS chooses the region, but it forgets slowly.' },
    { t: 'Proxies and gateways', piece: 'gate', set: 'u user -5.4 0 Client; g gateway -1.6 0 API gateway; a server.blue 2.6 -3 Orders; b server.pink 5 0 Users; c server.teal 2.6 3 Search; g2 gateway.gray -1.6 3.6 Spare gateway', show: 'u g a b c',
      beats: [
        ['Three names that people mix up. ^ A forward proxy stands in front of clients, like a company filter. ^ A reverse proxy stands in front of servers: it ends TLS, compresses, caches and balances.', '', 'big Forward proxy: in front of clients', 'big Reverse proxy: in front of servers'],
        ['An API gateway is a reverse proxy with extra jobs. ^ It checks who you are, ^ limits how much you may ask, ^ and sends each call to the right service.', 'big API gateway', 'note g login ok?', 'note g 100 per minute', 'good u>g>a /orders; @.6 good u>g>b /users; @1.2 good u>g>c /search; note g'],
        ['Is that one box not a single point of failure? ^ Yes! So run at least two, in different zones, with an address that moves over when one dies. ^ Say that sentence before the interviewer does.', 'mood g wow', 'show g2; mood g dead; @.6 good u>g2>b', 'big Never just one of anything; mood g2 happy'],
      ], won: 'Piece eight. One smart door, and a spare next to it.' },
  ],
  finale: [
    ['Now follow one tap through everything. ^ DNS finds the closest region. ^ The CDN answers for pictures and scripts, right there.', '', 'glow dns green; pulse dns', 'send dns>cdn; glow cdn green'],
    ['Everything personal goes on to the gateway, over a warm, reused connection. ^ The load balancer picks a server that is healthy, ^ and not too busy.', 'send cdn>gate; glow gate green; glow trip green; glow proto green', 'send gate>lb; glow lb green', 'send lb>health>pick; glow health green; glow pick green'],
    ['And at each box you can now answer the two questions that always come: ^ what if it dies, and what if it gets ten times more traffic?', '', 'big What if it dies? What if traffic × 10?; mood * happy; confetti'],
  ],
  outro: 'That was networking, the front door of every design. Behind the door, the servers have to agree on a language. That is the next video: APIs.',
};
