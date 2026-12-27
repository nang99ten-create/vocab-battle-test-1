/* BỘ ĐỀ ĐẤU TỪ VỰNG: soạn và chấm mọi kiểu câu hỏi của một cấp độ (từ vựng, ngữ pháp, câu giao tiếp, bài tập của phòng Tự học, phát âm).
 * game.js gọi soan() lúc bắt đầu trận, guiDe() khi gửi câu hỏi cho người chơi (không lộ đáp án), cham() khi người chơi nộp bài.
 * D: public/hoc/<cấp>.json = { vd: câu ví dụ của từng từ, cau: câu giao tiếp, rieng: số câu riêng của cấp, gt: các bài Tự học }. Thiếu D thì vẫn có các kiểu chỉ cần từ và ngữ pháp.
 *
 * Muốn thêm kiểu câu hỏi: thêm 1 dòng vào KD, 1 hàm vào LAM, tên hiển thị vào KIEU trong public/nha.js. */
'use strict';
const V = require('./tu-vung');
/* them: số giây cộng thêm so với thời gian mỗi câu của phòng. cl: cách trả lời khác trắc nghiệm (go = gõ, xep = xếp các mảnh, noi = nối cặp, mic = nói). may: số giây máy thường nghĩ. chi: chỉ có ở các tiếng này */
const KD = {
  read: { may: 2.4 }, chon: { may: 2.4 }, listen: { may: 3 }, type: { may: 4.2 },
  doc: { cl: 'go', may: 5, chi: ['ja', 'zh'] }, go: { cl: 'go', may: 5, them: 5, chi: ['en'] }, noitu: { cl: 'noi', may: 9, them: 15 },
  dung: { them: 10, may: 5 }, dich: { them: 10, may: 5 }, mau: { them: 10, may: 6, chi: ['ja', 'zh'] },
  dien: { them: 5, may: 5 }, hoan: { cl: 'go', them: 10, may: 8 }, dichv: { cl: 'xep', them: 20, may: 9 }, xep: { cl: 'xep', them: 15, may: 9 },
  gtn: { them: 5, may: 4 }, gtc: { them: 5, may: 4.5 }, noi: { cl: 'mic', them: 10, may: 5 }
};
const TU = ['read', 'chon', 'listen', 'type', 'doc', 'go', 'noitu', 'dien', 'hoan'], NP = ['dung', 'dich', 'mau'], GT = ['gtn', 'gtc'], CAU = ['dichv', 'xep', 'noi'];
const NGUON = { tv: [...TU, ...CAU], np: [...NP, ...CAU], gt: [...GT, ...CAU], cap: Object.keys(KD), bh: Object.keys(KD) };   // mỗi nguồn hỏi được những kiểu nào
const kieuCua = (loai, lang) => (NGUON[loai] || NGUON.tv).filter(k => !KD[k].chi || KD[k].chi.includes(lang));
/* 'tron' hoặc danh sách cách nhau dấu phẩy. Không kiểu nào hợp với nguồn đang chọn thì trộn hết */
const locKieu = (s, loai, lang) => { const A = kieuCua(loai, lang), L = String(s || '').split(',').filter(k => A.includes(k)); return L.length ? L : A; };
const hopLe = s => { if (s === 'tron') return s; const L = [...new Set(String(s || '').split(','))].filter(k => Object.hasOwn(KD, k)); return L.join(','); };

const KS = { chon: 'c', listen: 'l', doc: 'd', go: 'g', dien: 'k', hoan: 'h' };   // tên kỹ năng tương ứng trong phòng Tự học, để ghi vào sổ lỗi
const NOI_DAT = .7;                                   // nói đúng từ 70% số chữ là đạt, như phần Nói theo của Tự học
const xao = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const gonCau = s => s.normalize('NFKC').toLowerCase().replace(/’/g, "'").replace(/[\s。，！？、；：“”…「」『』（）().,!?;:"]/g, '');
const TU9 = { ja: ['を', 'で', 'と', 'から', 'まで', 'か'], zh: ['的', '吗', '也', '都', '没', '在'], en: ['is', 'are', 'does', 'was', 'to', 'of', 'with'] };   // trợ từ gây nhiễu, đã bỏ những cặp thay nhau được
const manhTen = t => t.replace(/[（(][^)）]*[)）]/g, '').split(/[・/／、,]/).map(x => x.replace(/^[〜～~\s…]+|[〜～~\s…]+$/g, '')).filter(x => x.length > 1 && !/[〜～~\s…]/.test(x));
const chon4 = (dung, sai, ten) => { const o = xao([dung, ...sai]); return { o: ten ? o.map(ten) : o, c: o.indexOf(dung) }; };

/* Gom từ, ngữ pháp, câu trong phạm vi trận đấu */
function gom(HOC, D, c) {
  const k = c.set, lang = k.slice(0, 2), vd = (D && D.vd) || {}, seen = new Set(), B = HOC.lay(k), G0 = HOC.np(k).flat().map(g => ({ ...g, mm: 'g' + V.ma(g.ten, 'np') })), les = c.les || [];
  const tu = (w, h = V.ma(w[0], w[2])) => ({ w: w[0], r: w[1] || '', m: w[2], s: w[3] || (lang === 'ja' && w[1] ? w[1] : w[0]), lang, h, vd: vd[h] || null });
  const C0 = ((D && D.cau) || []).slice(0, (D && D.rieng) || undefined).map(([t, f, m]) => { const w = V.cauTron(f, lang); return { t, f, w, m, mm: 'c' + V.ma(w, m) }; });
  const moi = ds => ds.filter(w => { const x = w[0] + w[2]; if (seen.has(x)) return false; seen.add(x); return true; }).map(w => tu(w));
  let W = [], G = [], C = [];
  if (c.loai === 'np') { const N = HOC.np(k); G = (les.length ? les.flatMap(i => N[i] || []) : N.flat()).map(g => ({ ...g, mm: 'g' + V.ma(g.ten, 'np') })); }
  else if (c.loai === 'gt') { const T = [...new Set(C0.map(x => x.t))], L = new Set(les.map(i => T[i])); C = les.length ? C0.filter(x => L.has(x.t)) : C0; }
  else if (c.loai === 'bh' && les.length && D && D.gt) {
    const cat = (s, d = '') => (s.match(/.{4}/g) || []).map(x => d + x), A = D.gt.flatMap(x => x[1]), I = les.map(i => A[i]).filter(Boolean), ds = new Set(I.flatMap(x => cat(x[0]))), g = new Set(I.flatMap(x => cat(x[1], 'g'))), s = new Set(I.flatMap(x => cat(x[2], 'c')));
    W = moi(B.flatMap(b => b.w)).filter(w => ds.has(w.h)); G = G0.filter(x => g.has(x.mm)); C = D.cau.map(([t, f, m]) => { const w = V.cauTron(f, lang); return { t, f, w, m, mm: 'c' + V.ma(w, m) }; }).filter(x => s.has(x.mm));
  } else {
    const ds = c.ds ? new Set(c.ds.match(/.{4}/g)) : null, L = c.loai === 'tv' && !ds ? les.map(i => B[i]).filter(Boolean) : []; W = moi((L.length ? L : B).flatMap(b => b.w)); if (ds) W = W.filter(w => ds.has(w.h));
    if (c.loai !== 'tv') { G = G0; C = C0; }
  }
  return { k, lang, W, G, C, C0, G0 };
}

function soan(HOC, D, c, { mic = true, n = c.n } = {}) {
  const X = gom(HOC, D, c), { k, lang, W, G, C, C0, G0 } = X, both = c.doc === 'both', en = lang === 'en', Q = [], nghia = {}; let K = locKieu(c.kieu, c.loai, lang);
  if (!mic && K.includes('noi')) { K = K.filter(x => x !== 'noi'); if (!K.length) K = ['xep']; }        // máy của một người không nghe được giọng nói: đổi thành nghe rồi xếp câu
  for (const w of HOC.lay(k).flatMap(b => b.w)) (nghia[w[0]] = nghia[w[0]] || []).push(w[2]);           // chữ có nhiều nghĩa (花: hoa / tiêu tiền): nghĩa kia không được làm đáp án sai
  const manh = f => V.manhCau(lang, f), ngan = f => { const m = manh(f).length; return m > 2 && m < 11; }, tat = HOC.lay(k).flatMap(b => b.w);
  const cauQ = (x, o) => ({ w: x.w || V.cauTron(x.f, lang), r: '', f: en ? '' : x.f, m: x.m, s: x.s || x.w || V.cauTron(x.f, lang), lang, ten: x.ten, mm: x.mm, ks: x.mm ? 'y' : undefined, dang: 'cau', ...o });
  /* câu dùng để dịch, xếp, nói: lấy đều từ ngữ pháp, câu giao tiếp, câu ví dụ của từ */
  const S = [G.flatMap(g => g.c.map(x => ({ f: x.f, m: x.m, ten: g.ten, mm: g.mm }))), C.map(x => ({ f: x.f, m: x.m, mm: x.mm, gt: x })), W.filter(w => w.vd).map(w => ({ f: w.vd[0], m: w.vd[1] }))].map(xao).filter(x => x.length), daCau = new Set(); let luotS = Math.floor(Math.random() * 3);
  const layCau = hop => { for (let j = 0; j < S.length; j++) { const A = S[luotS++ % S.length]; for (const x of A) if (!daCau.has(x.f) && hop(x)) { daCau.add(x.f); return x; } } return null; };
  const manhXep = (f, nhieu) => { const M = manh(f), T = M.map(x => gonCau(x[0])), them = []; if (nhieu) { for (let j = 0; j < 60 && them.length < 2; j++) { const w = tat[Math.floor(Math.random() * tat.length)]; if ((en ? !/ /.test(w[0]) : w[0].length < 4) && !T.includes(gonCau(w[0])) && !them.some(y => y[0] === w[0])) them.push([w[0], w[1] && w[1] !== w[0] && !en ? w[1] : '']); } them.push(...xao(TU9[lang].filter(x => !T.includes(x))).slice(0, 1).map(x => [x, ''])); } let o = xao([...M, ...them]); if (o.length === M.length && o.every((x, i) => x[0] === M[i][0])) o.reverse(); return { manh: o, dich: T }; };
  const saiCau = x => { const A = C0.length ? C0 : [], S4 = []; for (const y of xao(A).sort((a, b) => Math.floor(Math.abs(a.m.length - x.m.length) / 8) - Math.floor(Math.abs(b.m.length - x.m.length) / 8))) { if (S4.length > 2) break; if (y.w !== x.w && y.m !== x.m && !V.cungY(y.m, x.m) && !S4.some(z => z.m === y.m || z.w === y.w || V.cungY(z.m, y.m))) S4.push(y); } return S4; };
  const xepQ = (x, kieu) => cauQ(x, { kieu, cl: 'xep', ...manhXep(x.f, kieu === 'dichv') });
  const gtnQ = x => { const y = saiCau(x); return y.length < 3 ? null : cauQ(x, { kieu: 'gtn', ks: 'n', ...chon4(x.m, y.map(z => z.m)) }); };
  const co = (w, d) => (w.r && w.r !== w.w ? d + w.r : '');
  const LAM = {
    read: w => { const x = HOC.saiTu(k, w); return x.length === 3 && { ...w, ...chon4(w.m, x) }; },
    chon: w => { const t = [w.w], them = x => { if (x && t.length < 4 && !t.includes(x[0]) && !V.trungNghia(x[2], w.m) && !nghia[w.w].includes(x[2])) t.push(x[0]); }; for (const x of HOC.saiTu(k, w, true)) them([x.w, x.r, x.m]); for (let j = 0; t.length < 4 && j < 999; j++) them(tat[Math.floor(Math.random() * tat.length)]); return t.length === 4 && { ...w, ...chon4(w.w, t.slice(1)) }; },
    listen: w => LAM.read(w), type: w => LAM.read(w),
    doc: w => (w.r && w.r !== w.w && /[\u4e00-\u9fff]/.test(w.w) ? { ...w } : null),
    go: w => ({ ...w }),
    dien: w => { const g = w.vd && V.khuyet(lang, w.w, w.vd[0]); if (!g) return null; let x = []; for (let j = 0; j < 4 && x.length < 3; j++) for (const y of HOC.saiTu(k, w, true, null, w.vd[1])) if (x.length < 3 && y.w !== w.w && !x.some(z => z.w === y.w || V.ganTrung(z.m, y.m))) x.push(y); return x.length === 3 && { ...w, trong: g, phu: w.vd[1] + (V.canGoi(w.m, w.vd[1]) ? ' Từ cần điền: ' + w.m + '.' : ''), ...chon4({ w: w.w, r: w.r }, x, y => y.w + (both && !en ? co(y, '　') : '')) }; },
    hoan: w => { const g = w.vd && V.khuyet(lang, w.w, w.vd[0]); return g && { ...w, trong: g, phu: w.vd[1] }; },
    noitu: () => { const L = []; for (const w of xao(W)) { if (L.length > 4) break; if (!L.some(y => y.w === w.w || y.r === w.r || V.ganTrung(y.m, w.m) || V.cungY(y.m, w.m))) L.push(w); } if (L.length < 4) return null; const B = xao(L.map(w => w.m)); return { w: L.map(w => w.w).join(en ? ', ' : '、'), r: '', m: L.map(w => w.m).join('; '), s: L.map(w => w.s).join(en ? ', ' : '、'), lang, cap: L.map(w => [w.w, w.r === w.w ? '' : w.r, w.m]), B }; },
    dung: (g, c) => { const x = HOC.saiNP(k, g, c).map(y => y.d); return x.length === 3 && { w: g.ten, r: '', m: c.d, s: '', lang, dang: 'dung', vd: c.f, mm: g.mm, ks: 'm', ...chon4(c.d, x) }; },
    dich: (g, c) => { const w = V.cauTron(c.f, lang); return { w, r: '', f: en ? '' : c.f, m: c.m, s: w, lang, dang: 'dich', ten: g.ten, mm: g.mm, ks: 'm', ...chon4(c.m, c.sai) }; },
    /* điền phần ngữ pháp còn thiếu */
    mau: (g, c) => { const s = V.cauTron(c.f, lang), x = manhTen(g.ten).filter(y => s.split(y).length === 2).sort((a, b) => b.length - a.length)[0], S3 = []; if (!x) return null; for (const h of xao(G0)) { if (S3.length > 2) break; const y = manhTen(h.ten)[0]; if (!y || h.mm === g.mm || h.c.some(d => V.cungY(d.d, c.d)) || x.includes(y) || y.includes(x) || Math.abs(y.length - x.length) > 3 || S3.some(z => z.includes(y) || y.includes(z))) continue; S3.push(y); } return S3.length === 3 && cauQ({ f: c.f, m: c.m, ten: g.ten, mm: g.mm }, { ks: 'v', trong: khoet(c.f, x), phu: c.m, goi: 'Dùng khi: ' + c.d, ...chon4(x, S3) }); },
    gtn: x => gtnQ(x), gtc: x => { const y = saiCau(x); return y.length < 3 ? null : cauQ(x, { ks: 'c', ...chon4(x.w, y.map(z => z.w)) }); },
    dichv: x => xepQ(x, 'dichv'), xep: x => xepQ(x, 'xep'),
    noi: x => { const t = ngan(x.f) ? xepQ(x, 'xep') : x.gt ? gtnQ(x.gt) : null; return t && cauQ(x, { cl: 'mic', thay: t }); }        // thay: câu thế vào khi máy một người không dùng được mic
  };
  const them = (kieu, q) => { if (!q) return false; Q.push({ ks: KS[kieu], ...q, kieu, ...(KD[kieu].cl ? { cl: KD[kieu].cl, c: 0 } : {}) }); return true; };
  /* một bài ngữ pháp: đi hết mọi cách dùng của bài, mỗi cách dùng 2 kiểu câu khác nhau */
  if (c.loai === 'np' && (c.les || []).length) {
    for (const g of G) for (const u of g.c) { let d = 0; for (const kieu of xao(K)) { if (d > 1) break; const x = { f: u.f, m: u.m, ten: g.ten, mm: g.mm }; if (CAU.includes(kieu) ? ngan(u.f) && them(kieu, LAM[kieu](x)) : them(kieu, LAM[kieu](g, u))) d++; } if (!d) for (const kieu of ['dung', 'dich']) them(kieu, LAM[kieu](g, u)); }
    return xao(Q);
  }
  /* còn lại: xoay vòng các kiểu cho đều, mỗi từ mỗi câu ưu tiên chỉ hỏi một lần */
  const W0 = xao(W), dung = new Map(), G1 = xao(G.flatMap(g => g.c.map(u => [g, u]))), C1 = xao(C), daNP = new Set(), daGT = new Set();
  function mot(kieu) {
    if (kieu === 'noitu') return Q.filter(q => q.kieu === 'noitu').length * 5 < W.length && them(kieu, LAM.noitu());
    if (TU.includes(kieu)) { for (let lan = 0; lan < 3; lan++) for (const w of W0) { const u = dung.get(w) || []; if (u.length !== lan || u.includes(kieu)) continue; if (them(kieu, LAM[kieu](w))) { dung.set(w, [...u, kieu]); return true; } } return false; }
    if (NP.includes(kieu)) { for (const [g, u] of G1) { const x = kieu + g.mm + u.f; if (!daNP.has(x) && !(kieu !== 'dung' && daCau.has(u.f)) && them(kieu, LAM[kieu](g, u))) { daNP.add(x); if (kieu !== 'dung') daCau.add(u.f); return true; } } return false; }
    if (GT.includes(kieu)) { for (const x of C1) if (!daGT.has(kieu + x.w) && !daCau.has(x.f) && them(kieu, LAM[kieu](x))) { daGT.add(kieu + x.w); daCau.add(x.f); return true; } return false; }
    for (let j = 0; j < 8; j++) { const x = layCau(y => ngan(y.f) || (kieu === 'noi' && y.gt)); if (!x) return false; if (them(kieu, LAM[kieu](x))) return true; } return false;
  }
  let con = xao(K); while (Q.length < n && con.length) { const het = []; for (const kieu of xao(con)) { if (Q.length >= n) break; if (!mot(kieu)) het.push(kieu); } con = con.filter(x => !het.includes(x)); }
  return xao(Q);
}
/* Bỏ trống phần x trong câu có kèm cách đọc */
function khoet(f, x) {
  const A = V.catTu(f), s = A.map(a => a[0]).join(''), a = s.indexOf(x), b = a + x.length; let i = 0, da = 0; const o = [];
  for (const [w, r] of A) { const j = i + w.length; if (j <= a || i >= b) o.push(r ? w + '[' + r + ']' : w); else { const t = w.slice(0, Math.max(0, a - i)), d = w.slice(Math.max(0, b - i)); if (t) o.push(t); if (!da) { o.push('＿＿＿'); da = 1; } if (d) o.push(d); } i = j; } return o.join(' ');
}

/* Phần đề gửi cho người chơi, thêm vào dữ liệu chung của câu hỏi. Không gửi đáp án */
function guiDe(q, both) {
  const en = q.lang === 'en', doc = r => (both && !en ? r || '' : ''), M = f => (en ? { w: f } : { w: V.cauTron(f, q.lang), ...(both ? { f } : {}) }), an = { s: '', r: undefined };
  const goi = q.lang === 'en' ? q.w.length + ' chữ cái, bắt đầu bằng "' + q.w[0] + '"' : '';
  switch (q.kieu) {
    case 'doc': return { ...an, w: q.w, cl: q.cl };
    case 'go': return { ...an, w: q.m, lw: 'vi', cl: q.cl, goi };
    case 'dien': return { ...an, ...M(q.trong), cau: 1, phu: q.phu, o: q.o, ol: q.lang };
    case 'mau': return { ...an, ...M(q.trong), cau: 1, phu: q.phu, goi: q.goi, o: q.o, ol: q.lang };
    case 'hoan': return { ...an, ...M(q.trong), cau: 1, phu: q.phu, cl: q.cl, goi: 'Từ cần điền: ' + q.m + (en ? ', ' + goi : both && q.r && q.r !== q.w ? ', đọc là ' + q.r : '') };
    case 'dichv': return { ...an, w: q.m, lw: 'vi', cau: 1, cl: q.cl, goi: q.ten ? 'Dùng mẫu: ' + q.ten : '', manh: q.manh.map(x => [x[0], doc(x[1])]) };
    case 'xep': return { ...an, s: q.s, w: '', cl: q.cl, manh: q.manh.map(x => [x[0], doc(x[1])]) };
    case 'gtn': return { s: q.s, ...M(q.f || q.w), cau: 1, o: q.o };
    case 'gtc': return { ...an, w: q.m, lw: 'vi', cau: 1, o: q.o, ol: q.lang };
    case 'noitu': return { ...an, w: '', cl: q.cl, A: q.cap.map(x => [x[0], doc(x[1])]), B: q.B };
    case 'noi': return { s: q.s, ...M(q.f || q.w), cau: 1, phu: q.m, cl: q.cl };
    default: return null;
  }
}
/* Chấm bài nộp của các kiểu không phải trắc nghiệm. a: { t: chữ gõ, x: thứ tự mảnh hoặc cặp nối, a: các câu máy nghe được } */
function cham(q, a) {
  const so = Array.isArray(a.x) ? a.x.slice(0, 40).map(i => (Number.isInteger(i) ? i : -1)) : [];
  if (q.cl === 'go') { const t = String(a.t || '').slice(0, 60); return V.dung(q, t) || (q.kieu !== 'go' && q.lang !== 'en' && V.dungDoc(q, t)) ? { ok: 1 } : { ok: 0, n: q.kieu === 'go' ? '' : 'doc' }; }
  if (q.cl === 'xep') { const T = so.map(i => gonCau((q.manh[i] || [''])[0])); let d = 0; while (d < T.length && T[d] === q.dich[d]) d++; return T.join('') === q.dich.join('') && new Set(so).size === so.length ? { ok: 1 } : { ok: 0, d }; }
  if (q.cl === 'noi') { const sai = q.cap.map((x, i) => (q.B[so[i]] === x[2] ? -1 : i)).filter(i => i >= 0); return sai.length ? { ok: 0, sai } : { ok: 1 }; }
  if (q.cl === 'mic') { const M = V.manhCau(q.lang, q.f || q.w), K = (Array.isArray(a.a) ? a.a : []).filter(x => typeof x === 'string').slice(0, 5).map(x => ({ ...V.soNoi(q.lang, M, x.slice(0, 300)), a: x.slice(0, 120) })).sort((x, y) => y.tl - x.tl)[0] || { tl: 0, o: M.map(() => 0), a: '' }; return { ok: K.tl >= NOI_DAT ? 1 : 0, tl: K.tl, o: K.o, a: K.a, tu: M.map(x => x[0]) }; }
  return { ok: 0 };
}
/* Mic của một người hỏng giữa trận: đổi mọi câu phát âm từ câu thứ i trở đi */
const boMic = (Q, i) => { let n = 0; for (let j = i; j < Q.length; j++) if (Q[j].kieu === 'noi' && Q[j].thay) { Q[j] = { c: 0, ...Q[j].thay }; n++; } return n; };
module.exports = { KD, kieuCua, locKieu, hopLe, soan, guiDe, cham, boMic, NOI_DAT };
