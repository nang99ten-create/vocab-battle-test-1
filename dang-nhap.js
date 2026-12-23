/* ĐĂNG NHẬP BẰNG GOOGLE, FACEBOOK (máy chủ). Dùng chung cho worker/index.js và server.js. Nút chỉ hiện khi đã gắn khóa:
 *   GOOGLE_CLIENT_ID            mã công khai của ứng dụng Google
 *   FB_APP_ID, FB_APP_SECRET    mã và khóa bí mật của ứng dụng Facebook
 * Google: trang web nhận thẻ có chữ ký của Google, máy chủ tự kiểm tra chữ ký, đúng ứng dụng, còn hạn và đúng mã dùng một lần (nonce).
 * Facebook: chuyển sang trang Facebook rồi quay về /dn/fb/ve. Máy bấm nút giữ mã bí mật v, máy chủ chỉ biết bản băm h của v, và h nằm trong cookie HttpOnly,
 * nên người khác gửi link đăng nhập cho bạn cũng không vào được tài khoản của bạn, và ngược lại. Không lưu mã truy cập, không lấy email. */
'use strict';
const FB = 'v25.0', C = globalThis.crypto || require('node:crypto').webcrypto, E = new TextEncoder();
const b64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
let khoaG = null, hanG = 0;
async function layKhoa(fet, ep) { if (!khoaG || Date.now() > hanG || ep) { const r = await fet('https://www.googleapis.com/oauth2/v3/certs', { signal: AbortSignal.timeout(8000) }); if (!r.ok) throw new Error('certs ' + r.status); khoaG = (await r.json()).keys || []; hanG = Date.now() + 36e5; } return khoaG; }
/* Thẻ Google hợp lệ -> { id, ten }, sai bất cứ điểm nào -> null */
async function xacGoogle(the, ung, nonce, fet = fetch) {
  try {
    if (!ung || !nonce || typeof the !== 'string' || the.length > 4096) return null; const p = the.split('.'); if (p.length !== 3) return null; const D = x => JSON.parse(new TextDecoder().decode(b64(x))), h = D(p[0]), d = D(p[1]); if (h.alg !== 'RS256') return null;
    let k = (await layKhoa(fet)).find(x => x.kid === h.kid); if (!k) k = (await layKhoa(fet, true)).find(x => x.kid === h.kid); if (!k) return null;
    const K = await C.subtle.importKey('jwk', { kty: 'RSA', n: k.n, e: k.e, alg: 'RS256', ext: true }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']); if (!await C.subtle.verify('RSASSA-PKCS1-v1_5', K, b64(p[2]), E.encode(p[0] + '.' + p[1]))) return null;
    const t = Date.now() / 1000; if (d.aud !== ung || !['accounts.google.com', 'https://accounts.google.com'].includes(d.iss) || !(d.exp > t - 30) || !(d.iat < t + 300) || d.nonce !== nonce || !/^\d{5,40}$/.test(d.sub || '')) return null; return { id: d.sub, ten: String(d.given_name || d.name || '') };
  } catch (e) { console.log('google', String(e).slice(0, 160)); return null; }
}
/* Đường dẫn /dn/... . luu(h, id, ten): báo cho phần tài khoản biết mã h đã đăng nhập xong */
async function duong(req, env, luu) {
  const u = new URL(req.url), fet = env.fetch || fetch, bat = !!(env.FB_APP_ID && env.FB_APP_SECRET), ve = u.origin + '/dn/fb/ve', an = u.protocol === 'https:' ? '; Secure' : '', J = (o, s = 200, H = {}) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...H } });
  if (u.pathname === '/dn/fb' && req.method === 'POST') {
    const o = req.headers.get('Origin'); if (!o || o !== u.origin) return J({ loi: 1 }, 403); if (!bat) return J({ loi: 1 }, 503); let h = ''; try { h = String((await req.json()).h || ''); } catch (_) { /* thiếu mã */ } if (!/^[0-9a-f]{64}$/.test(h)) return J({ loi: 1 }, 400);
    return J({ url: `https://www.facebook.com/${FB}/dialog/oauth?` + new URLSearchParams({ client_id: env.FB_APP_ID, redirect_uri: ve, state: h, response_type: 'code', scope: 'public_profile' }) }, 200, { 'set-cookie': `dnfb=${h}; Path=/dn/fb; Max-Age=600; HttpOnly; SameSite=Lax${an}` });
  }
  if (u.pathname === '/dn/fb/ve' && req.method === 'GET') {
    const xong = x => new Response(null, { status: 302, headers: { location: '/?dn=' + x, 'cache-control': 'no-store', 'referrer-policy': 'no-referrer', 'set-cookie': `dnfb=; Path=/dn/fb; Max-Age=0; HttpOnly; SameSite=Lax${an}` } });
    const h = u.searchParams.get('state') || '', code = u.searchParams.get('code') || '', ck = (/(?:^|;\s*)dnfb=([0-9a-f]{64})/.exec(req.headers.get('cookie') || '') || [])[1]; if (!bat || !code || !ck || ck !== h) return xong(u.searchParams.get('error') ? 'huy' : 'loi');
    try {
      const G = `https://graph.facebook.com/${FB}/`, r = await fet(G + 'oauth/access_token?' + new URLSearchParams({ client_id: env.FB_APP_ID, client_secret: env.FB_APP_SECRET, redirect_uri: ve, code }), { signal: AbortSignal.timeout(10000) }); if (!r.ok) { console.log('facebook đổi mã', r.status); return xong('loi'); } const t = (await r.json()).access_token; if (!t) return xong('loi');
      const k = await C.subtle.importKey('raw', E.encode(env.FB_APP_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), proof = hex(await C.subtle.sign('HMAC', k, E.encode(t))), m = await fet(G + 'me?' + new URLSearchParams({ fields: 'id,first_name,name', access_token: t, appsecret_proof: proof }), { signal: AbortSignal.timeout(10000) }); if (!m.ok) { console.log('facebook hồ sơ', m.status); return xong('loi'); }
      const d = await m.json(); if (!/^\d{3,40}$/.test(d.id || '')) return xong('loi'); await luu(h, d.id, String(d.first_name || d.name || '')); return xong('fb');
    } catch (e) { console.log('facebook', String(e).slice(0, 120)); return xong('loi'); }
  }
  return new Response('Không có trang này', { status: 404 });
}
module.exports = { xacGoogle, duong };
