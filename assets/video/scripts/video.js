export default {
  id: 'video', title: 'Design a video platform', tag: 'Upload once, play everywhere',
  board: [['need', 'search', 'What we need'], ['up', 'phone', 'Uploading'], ['proc', 'gear', 'Processing'], ['stream', 'video', 'Adaptive streaming'], ['cdn', 'cdn', 'The CDN'], ['views', 'screen', 'Counting views'], ['live', 'camera', 'Live streams'], ['edge', 'bug', 'Edge cases']],
  intro: [
    ['You press play on a train. It starts in a second. You enter a tunnel, the picture gets a little softer, and it never stops.', ''],
    ['How does that work, for a billion views a day? Eight pieces, from the camera to your screen.', 'pulse up; @.6 pulse proc; @1.2 pulse stream; @1.8 pulse cdn'],
  ],
  chapters: [
    { t: 'What we need', piece: 'need', set: 'u user -5 0 Creator; v cloud 0 0 Platform; w crowd 5 0 Viewers', show: '*',
      beats: [
        ['People upload videos, and people watch them, on every device and with every connection. ^ It starts in under a second, and hardly ever stops. ^ After an upload, a few minutes of processing are fine.', 'send u>v #video; @1 good v>w #video', 'big Starts < 1 s, rarely stops', 'big Processing: minutes are fine'],
        ['Five hundred hours of video arrive every minute. That is eight gigabytes a second. ^ And going out? About ten terabits per second, on average. ^ So this is above all a delivery problem, and bandwidth is the biggest bill.', 'big In: ~8 GB/s', 'flood v>w 22; big Out: ~10 Tbit/s', 'big Delivery = the biggest cost'],
      ], won: 'Piece one. A little comes in, and an ocean goes out.' },
    { t: 'Uploading', piece: 'up', set: 'u phone.pink -5 0 Creator; a server 0 -2.4 App; d db 5 -2.4 Video: UPLOADING; s bucket 1.4 2.4 Object store', show: '*', sky: 'mint',
      beats: [
        ['The app only writes down: a video is coming. ^ And it gives out signed links, one for each part of the file.', 'send u>a new video; @1 good a>d', 'good a>u links for parts 1–9'],
        ['The parts go straight into the object store. ^ The connection breaks at ninety percent? ^ Then only the missing part is sent again.', 'send u>s part 1; @.4 send u>s part 2; @.8 send u>s part 3', 'bad u>s part 9; mood u wow', 'good u>s part 9; mood u happy; big Resumable upload'],
      ], won: 'Piece two. In parts, straight to the store, and easy to resume.' },
    { t: 'Processing', piece: 'proc', set: 's bucket -5.8 0 Original; c gear -2.8 0 Split; a worker.blue 0 -3.6 4K; b worker.pink 0.8 0.3 720p; d worker.teal 0 4 Sound, thumbs; j box 3.6 0 Join; o video 6.4 0 READY', show: 's c',
      beats: [
        ['One file, but we need many: 4K for the television, small ones for the phone. ^ A long video would take hours. ^ So cut it into short pieces, and let hundreds of workers convert them side by side.', '', 'send s>c; mood c wow', 'show a b d; send c>a; send c>b; send c>d; mood c ok; big Transcode in parallel'],
        ['At the same time: the sound, preview pictures, subtitles, and a check of the content. ^ Then join everything, and publish.', 'pulse d', 'show j; send a>j; send b>j; send d>j; @1 show o; @1 good j>o; confetti'],
        ['A workflow engine remembers which steps are done. ^ If one worker dies, only that small piece is repeated. ^ And we can publish as soon as the small sizes are ready. 4K may come later.', 'note c 412 of 415 done', 'mood b dead; boom b; @1 mood b ok; @1 send c>b again', 'big 360p first, 4K later'],
      ], won: 'Piece three. Cut, convert side by side, join.' },
    { t: 'Adaptive streaming', piece: 'stream', set: 'p phone -5.4 0 Player; g grid 2 0 4x6x1.3', show: '*',
      beats: [
        ['The secret behind the smooth picture: the video lies there as short segments, two to ten seconds each, in every quality. ^ A small list, the manifest, says where they are.', 'row g 0 .purple 4K, 1, 2, 3, 4, 5; row g 1 .blue 1080p, 1, 2, 3, 4, 5; row g 2 .teal 480p, 1, 2, 3, 4, 5', 'row g 3 .gray manifest, , , , , ; big Manifest (HLS, DASH)'],
        ['Now the player decides. Good connection: it takes the big ones. ^ The tunnel comes, the network gets slow. So the next segment is a small one. ^ Outside again, back to the good quality.', 'tint g 0,1 yellow; tint g 0,2 yellow; send g>p', 'tint g 2,3 yellow; slow g>p; mood p wow', 'tint g 1,4 yellow; tint g 0,5 yellow; send g>p; mood p happy'],
        ['The server is only a simple file server. All the cleverness is in the player. ^ Short segments start and switch faster. Long ones compress better.', 'big Smart player, simple server', 'big Short: quick · Long: smaller'],
      ], won: 'Piece four. Small slices, and the player picks the size.' },
    { t: 'The CDN', piece: 'cdn', set: 'o bucket -5.4 0 Origin; s shield -1.8 0 Shield; a cdn.blue 2.4 -3 Edge Paris; b cdn.pink 2.4 2.6 Edge Tokyo; u crowd 6 -3 Viewers; v crowd 6 2.6 Viewers', show: 'o a b u v', sky: 'mint',
      beats: [
        ['Ten terabits per second cannot come from one place. ^ So copies stand close to the viewers, in hundreds of cities.', 'flood o>a 10; flood o>b 10; mood o sad', 'mood o ok; good a>u; good b>v; mood u happy; mood v happy; big CDN'],
        ['A video goes viral? Many edges ask for the same piece at once. ^ A shield in front of the origin turns a thousand questions into one.', 'send a>o; send b>o', 'show s; send a>s>o; send b>s; big Origin shield'],
        ['And to save money: the most popular ten or twenty percent get most of the views. Bring them close, even in advance. ^ Rare ones get fewer versions, and stay at the origin.', 'big Top 10–20%: push to the edge', 'big Long tail: fewer versions'],
      ], won: 'Piece five. Popular near you, rare far away.' },
    { t: 'Counting views', piece: 'views', set: 'u crowd -5.4 0 Views; d db 0 -2 views + 1; l log 0 2.4 Events; s gear.teal 3.4 2.4 Stream job; t screen 6.2 0 412 M views', show: 'u d',
      beats: [
        ['A million people watch at once. Add one to the same row, a million times? ^ That row melts. ^ So write events instead, and add them up every few seconds.', 'flood u>d 24', 'mood d dead; shake; big Hot row', 'hide d; show l s t; flood u>l 12; good l>s>t'],
        ['And filter the bots first. ^ Nobody minds if the counter is a few seconds late.', 'bad u>l #bot bot', 'big A few seconds late is fine'],
      ], won: 'Piece six. Do not count in the row, count in the stream.' },
    { t: 'Live streams', piece: 'live', set: 'c camera -5.4 0 Stadium; i server -1.8 0 Live transcoder; e cdn 2 0 CDN; u crowd 5.8 0 Millions', show: '*', sky: 'dusk',
      beats: [
        ['Live, there is no time to prepare. The camera sends to a server that converts in real time, ^ and writes segments of one or two seconds. ^ Everybody asks for the same new segment at the same moment. The edge fetches it once, and hands it to all.', 'send c>i>e', 'pulse i; big 1–2 s segments', 'flood u>e 20; @1 send e>i one request; big Request coalescing'],
        ['The delay depends on the method. Normal streaming: five to thirty seconds. ^ Low latency: two to five. ^ Under one second, with WebRTC: possible, but much harder for millions.', 'big HLS: 5–30 s', 'big Low-latency HLS: 2–5 s', 'big WebRTC: < 1 s, hard to scale'],
      ], won: 'Piece seven. Live is the same idea, without the time to think.' },
    { t: 'Edge cases', piece: 'edge', set: 'u user -5 0 Creator; s server 0 0 Platform; c cdn 5 0 CDN', show: '*',
      beats: [
        ['The file is broken, or not a video at all? Say so clearly, and stop trying. ^ Someone uploads the same film again? A fingerprint finds it, even in another quality.', 'bad u>s #doc; big FAILED, with a reason', 'big Fingerprint, not only a hash'],
        ['A video must disappear, now. Mark it in the database, sign no new links, and clear the CDN. ^ Private videos? Links that expire quickly.', 'send s>c purge; mood c wow; big Block → no links → purge', 'good s>u signed, 5 min; big Signed URLs'],
        ['And continue watching? ^ The player reports its position every ten seconds. Losing one of them hurts nobody.', 'sky night; mood u sleep', 'sky day; mood u happy; good s>u 41:20; big Last write wins'],
      ], won: 'Piece eight. Broken, copied, forbidden, private, continued.' },
  ],
  finale: [
    ['From the camera to your screen. ^ The file goes up in parts, ^ and is cut and converted by many hands.', '', 'glow need green; send need>up; glow up green', 'send up>proc; glow proc green'],
    ['It lies ready in small segments, ^ close to you, in the CDN.', 'send proc>stream; glow stream green', 'send stream>cdn; glow cdn green'],
    ['Views are counted in a stream, ^ and live is the same path, only faster.', 'send cdn>views; glow views green', 'send views>live; glow live green'],
    ['And broken or forbidden videos are handled. ^ Hard parts to offer: the pipeline, the CDN bill, and viral videos.', 'send live>edge; glow edge green', 'big Pipeline · CDN cost · viral; mood * happy; confetti'],
  ],
  outro: 'That was video. Next: files that are the same on all your devices. File sync.',
};
