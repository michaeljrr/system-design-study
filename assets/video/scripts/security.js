export default {
  id: 'security', title: 'Security and privacy', tag: 'Two good sentences in every interview',
  board: [['who', 'user', 'Who are you?'], ['oauth', 'key', 'Sign in with…'], ['may', 'gateway', 'What may you do?'], ['protect', 'lock', 'Protecting data'], ['attack', 'bug', 'Attacks'], ['share', 'photo', 'Sharing safely'], ['privacy', 'shield', 'Privacy']],
  intro: [
    ['Few interviews are only about security. But a missing login check is noticed at once.', ''],
    ['With these seven pieces you can close the most common holes, and say it in one or two sentences.', 'pulse who; @.8 pulse protect; @1.6 pulse privacy'],
  ],
  chapters: [
    { t: 'Who are you?', piece: 'who', set: 'u phone.pink -5 0 Phone; s server 0.4 0 App; r cache 5 0 Session store', show: 'u s',
      beats: [
        ['You log in once. How does the server remember you? ^ Way one: a session. The server keeps the data, and you get only a number. ^ To log you out, it deletes the entry. That works at once. But each request needs a lookup.', '', 'show r; good u>s>r log in; @1.6 good s>u no. 4711', 'big Session: lookup, easy to end'],
        ['Way two: a signed token, called a {JWT|J W T}. ^ Everything is written on it, and the signature proves it is real. No lookup. ^ But like a printed ticket, it stays valid until it expires. Even if it was stolen.', 'hide r; big JWT: a signed ticket', 'good u>s #ticket; mood s happy', 'mood u wow; big Cannot be taken back'],
        ['So combine them. An access token that lives fifteen minutes, ^ and a refresh token, stored on the server, that can be revoked. ^ Change the refresh token at each use. If an old one shows up, somebody stole it. End the whole session.', 'note u access: 15 min; big Short access token', 'show r; note r refresh token; big + refresh token', 'bad u>r old token!; @1 mood r angry; big Reused? Revoke everything'],
      ], won: 'Piece one. Short tickets, and one that you can take back.' },
    { t: 'Sign in with Google', piece: 'oauth', set: 'u user -5 0 You; a server.pink 0.4 -2.4 Photo app; g building.blue 5 0.4 Google; s bucket 0.4 3 Your photos', show: 'u a g',
      beats: [
        ['An app wants to know who you are. You must never give it your Google password. ^ So the app sends you to Google. ^ You log in there, and say yes.', 'bad u>a #key password', 'send u>a; @1 send a>g', 'mood a ok; good u>g log in, allow'],
        ['Google sends back a short code, through your browser. ^ The app swaps it for tokens, directly from server to server, where nobody can watch. ^ The token opens only what you allowed, and only for a while.', 'send g>u>a code', 'good a>g code + proof; @1.6 good g>a #key token', 'show s; good a>s photos only; big Limited and temporary'],
        ['The code alone is useless to a thief, because the app must also prove that it started the request. That is called {PKCE|pixie}. ^ And the names: OAuth is about access. {OpenID|open I D} Connect, on top of it, is about who you are.', 'big Code + PKCE', 'big OAuth: may do · OpenID Connect: who'],
      ], won: 'Piece two. Lend a key for one room, never the whole key ring.' },
    { t: 'What may you do?', piece: 'may', set: 'u user -5.2 0 Mia; a gateway -0.8 0 App; x doc.blue 4.4 -2.6 Invoice 1234, Mia; y doc.pink 4.4 2.2 Invoice 1235, Ben', show: '*', sky: 'mint',
      beats: [
        ['Knowing who you are is not enough. Here is the most common hole of all. ^ Mia opens invoice one two three four. Fine. ^ Then she changes the number in the address. ^ And she sees Ben’s invoice!', '', 'good u>a>x /invoices/1234', 'say u What if … 1235?', 'send u>a>y /invoices/1235; @1.6 mood y wow; shake'],
        ['The app only checked that she is logged in. ^ It must also check: does this invoice belong to her? For every single object.', 'big Logged in ≠ allowed', 'bad u>a>y; mood y ok; big Check the owner of every object'],
        ['How do you write down permissions? ^ By role: admins may edit. ^ By attributes: same department, during office hours. ^ Or by relation: she may see it, because she is in the group that owns the folder. Google Drive works like that.', 'big ', 'big Roles (RBAC)', 'big Attributes (ABAC)', 'big Relations (ReBAC)'],
      ], won: 'Piece three. Check the person, and check the object.' },
    { t: 'Protecting data', piece: 'protect', set: 'c server -5 0 App; d db 0.2 -1.6 Encrypted data; k key.yellow 0.2 2.8 Data key; m lock 5 2.8 Master key in KMS', show: 'c d',
      beats: [
        ['On the road: TLS, also between your own services. ^ At rest: encrypted disks. ^ And passwords? Never store them. Store a slow, salted hash, such as {Argon2id|argon two i d}. Fast hashes can be guessed billions of times per second.', 'good c>d #lock TLS', 'glow d green', 'big Passwords: slow hash + salt; bad c>d SHA-256'],
        ['Now a clever trick: envelope encryption. ^ Each object is locked with its own small data key. ^ And that key is locked with a master key, which never leaves its safe. ^ Want to change the master key? Re-lock the small keys, and not petabytes of data.', 'big Envelope encryption', 'show k; send k>d', 'show m; send m>k', 'pulse m; @.6 pulse k; big Rotate only the small keys'],
        ['Secrets belong in a vault, never in code, and never in logs. ^ With end to end encryption, only the devices have the keys. Then even the server cannot read, search or moderate.', 'big Secrets: vault, not code', 'big End-to-end: the server is blind; mood c sleep'],
      ], won: 'Piece four. Lock the data, then lock the key.' },
    { t: 'Attacks and answers', piece: 'attack', set: 'h skull -5.4 0 Attacker; w shield -0.6 0 Your answer; s server 4.6 0 App', show: '*', sky: 'dusk',
      beats: [
        ['A quick tour of the classics. ^ SQL injection: a command hidden in a text field. Answer: prepared statements. ^ {XSS|cross site scripting}: a script hidden in a comment. Answer: escape the output, and set a content policy.', '', 'bad h>w " OR 1=1; big Prepared statements', 'bad h>w <script>; big Escape output + CSP'],
        ['{CSRF|cross site request forgery}: another website clicks in your name. Answer: SameSite cookies. ^ {SSRF|server side request forgery}: your server is tricked into opening an internal address. Answer: block those addresses.', 'bad h>w fake click; big SameSite cookies', 'bad h>w http://10.0.0.1; big Block internal addresses'],
        ['Guessing passwords: limit per account and per address, and ask for a second factor. ^ A flood of traffic: absorb it at the edge, and do the cheap checks before the expensive ones. ^ A bad upload: scan it, and serve it from another domain.', 'flood h>w 10; big Limits + second factor', 'flood h>w 18; big CDN absorbs, cheap checks first; shake', 'bad h>w #bug cat.jpg?; big Scan, other domain; mood s happy'],
        ['And a recorded request, sent again? ^ Put the time and a one-time number inside the signature.', 'bad h>w pay again', 'big Time + nonce, signed; mood h sad'],
      ], won: 'Piece five. Each classic attack has one classic answer.' },
    { t: 'Sharing safely', piece: 'share', set: 'u user -5.2 0 Owner; a server 0 -2 App; s bucket 5 0 Private store; f user.teal 0 3.2 Friend', show: '*',
      beats: [
        ['Share a private photo by link. ^ The store itself stays closed. Nobody gets in directly. ^ The app checks the permission, and signs a link that works for a few minutes.', '', 'bad f>s', 'send f>a may I?; @1 good a>f signed link; @2.2 good f>s #photo'],
        ['A share link needs a long random name, with a hundred and twenty-eight bits, so nobody can guess it. ^ It can expire, and it can be revoked.', 'big /s/9fK2xQ… (128 random bits)', 'bad f>a revoked; big Expiry + revoke; mood u happy'],
        ['And your phone is stolen? ^ Revoke all refresh tokens. ^ The access tokens still live for some minutes. So for sensitive actions, also check a time stamp per user: only tokens issued after this moment are valid.', 'mood u wow; big Phone stolen!', 'bad f>a; big Revoke refresh tokens', 'big Tokens valid after 14:05; mood u ok'],
      ], won: 'Piece six. Keep the store closed, and hand out tickets that expire.' },
    { t: 'Privacy', piece: 'privacy', set: 'u user -5 0 Ada; k key 0 -2.4 Ada’s own key; d db 5 -2.4 Database; b bucket 5 2.4 Backups; t trash 0 2.6 Trash', show: 'u d b', sky: 'mint',
      beats: [
        ['The best protection: what you do not store cannot leak. ^ Use data only for its purpose, and decide on the first day when it will be deleted.', 'big Collect less', 'big Purpose + expiry date'],
        ['Ada wants all her data deleted. Also from last year’s backups, on tapes? ^ Here is the trick. Encrypt her data with her own key. ^ Then throw the key away. ^ All copies, everywhere, are now just noise. That is crypto-shredding.', 'say u Delete me, please; send u>d; @.6 send u>b', 'show k; good k>d; good k>b', 'show t; send k>t #key; @1 hide k', 'note d ▒▒▒▒; note b ▒▒▒▒; big Crypto-shredding; mood u happy'],
        ['Do not forget the copies: search indexes, caches, analytics, training data. ^ Must European data stay in Europe? Then the region belongs into the shard key. ^ And never put personal data into logs or addresses.', 'big Copies count, too', 'big Region in the shard key', 'big No personal data in logs or URLs'],
      ], won: 'Piece seven. Store less, and be able to forget.' },
  ],
  finale: [
    ['One request, all the checks. ^ Who are you? A short token says so, ^ perhaps from another company that you trust.', '', 'glow who green; pulse who', 'send who>oauth; glow oauth green'],
    ['May you see this object? ^ The data is locked, and so is its key.', 'send oauth>may; glow may green', 'send may>protect; glow protect green'],
    ['The classic attacks meet their classic answers, ^ files are shared with links that expire, ^ and people can be forgotten.', 'send protect>attack; glow attack green', 'send attack>share; glow share green', 'send share>privacy; glow privacy green'],
    ['A good sentence for any design: ^ the identity comes from the token, and I check the owner of every object.', '', 'big Identity from the token, owner check on every object; mood * happy; confetti'],
  ],
  outro: 'That was security. One building block is left, and it is the newest one: systems around machine learning and language models.',
};
