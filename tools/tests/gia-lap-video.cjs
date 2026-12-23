// Giả lập AI, Supadata, Gemini, Google, Facebook để kiểm thử. Dùng: THU_VIDEO=tools/tests/gia-lap-video.cjs node server.js
const C = require('node:crypto'), fs = require('fs'), F = require('path').join(require('os').tmpdir(), 'vb-khoa-thu.pem'); if (!fs.existsSync(F)) fs.writeFileSync(F, C.generateKeyPairSync('rsa', { modulusLength: 2048 }).privateKey.export({ type: 'pkcs8', format: 'pem' }));   // khóa thử, máy chủ và bài kiểm tra dùng chung
const K = { privateKey: C.createPrivateKey(fs.readFileSync(F)) }; K.publicKey = C.createPublicKey(K.privateKey); const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json' } });
const JA = ['今日は市場へ行きます。', '新しい野菜を買いました。', '約束は守ってください。', 'この料理はとてもおいしいです。', '友達と一緒に食べましょう。', '明日は雨が降るでしょう。', '駅の前で待っています。', '電車が遅れています。', '仕事が終わったら電話します。', '日本語を毎日勉強しています。', '本を読むのが好きです。', '図書館は静かです。'];
const goi = { ai: 0, supa: 0, gem: 0 }, b = x => Buffer.from(JSON.stringify(x)).toString('base64url');
const the = (d, k = K) => { const a = b({ alg: 'RS256', kid: 'k1' }) + '.' + b({ iss: 'https://accounts.google.com', aud: 'gg-id', sub: '1234567890', given_name: 'Lan', iat: Date.now() / 1000, exp: Date.now() / 1000 + 600, ...d }); return a + '.' + C.sign('RSA-SHA256', Buffer.from(a), k.privateKey).toString('base64url'); };
module.exports = {
  SUPADATA_KEY: 'x', GEMINI_KEY: 'y', GOOGLE_CLIENT_ID: 'gg-id', FB_APP_ID: 'fb-id', FB_APP_SECRET: 'fb-mat', goi, the, JA, K2: () => C.generateKeyPairSync('rsa', { modulusLength: 2048 }),
  AI: { async run(m, o) { goi.ai++; const q = o.messages[1].content, s = o.messages[0].content; if (/từ điển/.test(s)) return { response: 'thử | ためし | nghĩa thử' }; if (/dịch lại/.test(s)) return { response: 'Câu đã sửa' }; return { response: q.split('\n').filter(x => /^\d+\| /.test(x)).map(x => x.split('| ')[0] + '| Nghĩa của ' + x.split('| ')[1]).join('\n') }; } },
  async fetch(u) {
    u = String(u);
    if (u.includes('oembed')) return u.includes('riengtu') ? J({}, 401) : J({ title: 'Đi chợ ở Nhật <b>', author_name: 'Kênh thử' });
    if (u.includes('supadata')) { goi.supa++; return u.includes('khongcoPD') ? J({ error: 'transcript-unavailable' }, 206) : J({ lang: 'ja', content: Array.from({ length: 45 }, (_, i) => ({ text: JA[i % 12], offset: i * 5000, duration: 4800 })) }); }
    if (u.includes('/interactions')) { goi.gem++; return J({ steps: [{ type: 'model_output', content: [{ type: 'text', text: JA.map((x, i) => `00:${String(i * 4).padStart(2, '0')}-00:${String(i * 4 + 3).padStart(2, '0')} | ${x} | Nghĩa ${i}`).join('\n') }] }] }); }
    if (u.includes('/certs')) return J({ keys: [{ ...K.publicKey.export({ format: 'jwk' }), kid: 'k1' }] });
    if (u.includes('oauth/access_token')) return u.includes('code=dung') ? J({ access_token: 'T' }) : J({}, 400); if (u.includes('graph.facebook')) return J({ id: '998877', first_name: 'Minh', name: 'Minh Trần' });
    throw new Error('gọi lạ ' + u);
  }
};
