/* Mở rộng kho từ và ngữ pháp (02/01/2027): data/mo-rong/  ->  node tools/xay-hoc/mo-rong.cjs, rồi giao-trinh.cjs, tim.cjs, hinh.cjs, bai-moi.cjs, on-them.cjs, loai.cjs
 * - <tiếng>-nghia.txt   từ nhiều nghĩa, mỗi dòng 1 nghĩa: từ|cách đọc (trống = như từ đã có)|nghĩa|câu|nghĩa câu   (tiếng Anh: từ|nghĩa|câu|nghĩa câu)
 *                       Nghĩa đã nằm chung trong một từ cũ thì được tách ra thành từ riêng, từ cũ giữ mã cũ nên tiến độ học không mất.
 * - <tiếng>-tu.txt      từ mới. "@cấp chủ đề" rồi: từ|cách đọc|nghĩa|câu|nghĩa câu   (tiếng Anh: từ|nghĩa|câu|nghĩa câu). Từ đã có ở cấp nào đó thì bỏ qua
 * - np-<tiếng>.txt      ngữ pháp: "@cấp", "# tên", dùng khi nào|câu|dịch đúng|sai|sai|sai  (câu Trung, Nhật viết trơn, máy tự ghi cách đọc)
 * Từ mới nằm trong các chương "Mở rộng" đứng cuối mỗi cấp, nên số thứ tự các bài cũ không đổi. Chạy lại nhiều lần không thêm trùng. */
const fs = require('fs'), path = require('path'), cp = require('child_process'), R = path.join(__dirname, '../../'), V = require(R + 'tu-vung.js');
const DS = { ja: ['n5', 'n4', 'n3', 'n2', 'n1'], zh: ['1', '2', '3', '4', '5', '6'], en: ['t1', 't2', 't3', 't4', 't5', 't6'] }, M = R + 'data/mo-rong/', CD = k => R + 'data/giao-trinh/chu-de/' + k + '.txt', GT = k => R + 'data/giao-trinh/' + k + '.txt', KQ = k => R + 'public/hoc/' + k + '.json', NP = k => R + 'data/ngu-phap/' + k + '.txt';
const NHOM = 'Nhiều nghĩa', dong = f => (fs.existsSync(M + f) ? fs.readFileSync(M + f, 'utf8').split('\n').filter(Boolean) : []);
/* nghĩa mới hoàn toàn của từ dễ thì học ở cấp sau một chút; nghĩa hiếm thì lên hẳn cấp cao */
const SAU = { t1: 't2', t2: 't3', 1: '2', 2: '3', n5: 'n4', n4: 'n3' };
const HIEM = { 'minute|biên bản cuộc họp': 't5', 'bill|dự luật': 't4', 'long|mong mỏi, khao khát': 't4', 'state|phát biểu, nêu rõ': 't3', 'wear|mòn, làm mòn': 't5', 'company|sự bầu bạn': 't5', 'game|con mồi, thú săn': 't5', 'ground|lý do, căn cứ': 't5', 'level|bằng phẳng': 't4', 'lead|chì': 't5', 'pool|góp chung': 't5', 'practice|phòng khám, văn phòng luật': 't5', 'press|nhấn, ấn': 't2', 'respect|phương diện, khía cạnh': 't5', 'return|lợi nhuận, tiền lời': 't5', 'scale|cái cân': 't3', 'school|đàn cá': 't5', 'season|nêm gia vị': 't4', 'sentence|kết án, bản án': 't4', 'shape|định hình': 't4', 'slip|mảnh giấy nhỏ': 't3', 'sound|vững chắc, hợp lý': 't5', 'trade|nghề (thủ công)': 't5', 'will|di chúc, ý chí': 't4', 'wind|quấn, uốn quanh': 't4', 'yard|thước Anh (0,91 m)': 't4', 'appreciate|tăng giá trị': 't6', 'appointment|sự bổ nhiệm': 't5', 'attend|chăm sóc, lo liệu': 't5', 'channel|eo biển, kênh nước': 't5', 'chair|chủ trì, chủ tịch': 't4', 'conduct|dẫn điện': 't4', 'content|hài lòng, mãn nguyện': 't4', 'contract|co lại': 't5', 'desert|bỏ rơi, rời bỏ': 't5', 'deliver|đọc (diễn văn)': 't4', 'engage|thuê, tuyển dụng': 't5', 'even|số chẵn': 't3', 'fast|nhịn ăn': 't4', 'foreign|lạ lẫm, xa lạ': 't4', 'lean|nạc, ít mỡ': 't4', 'maintain|khẳng định, quả quyết': 't5', 'mass|thánh lễ': 't5', 'net|ròng, thực (sau khi trừ)': 't4', 'novel|mới lạ': 't5', 'project|chiếu, dự phóng': 't4', 'property|đặc tính, tính chất': 't4', 'solution|dung dịch': 't4', 'vehicle|phương tiện truyền tải': 't6', 'firm|chắc, rắn chắc': 't4', 'firm|kiên quyết': 't4', 'address|phát biểu trước, nói với': 't4', 'address|giải quyết, xử lý': 't4', 'account|lời kể, bản tường thuật': 't5', 'subject|phải chịu, tùy thuộc': 't5', 'subject|chủ ngữ': 't3', 'pitch|sân bóng': 't3', '和|nhào (bột)': '5', '老|luôn, hay': '4', '怪|trách': '5', '可|thật là, lắm': '4', '便宜|lợi nhỏ, hời': '5', '方便|đi vệ sinh (nói tránh)': '5', '回|lần (đếm việc)': '4', '起|vụ, lượt (đếm sự việc)': '5', '若い|ít (số), nhỏ hơn': 'n2', '寒い|nhạt nhẽo (trò đùa)': 'n2', '厚い|nồng hậu': 'n2', '手|cách, chiêu': 'n3', '甘い|dễ dãi, nuông chiều': 'n3', '目|thứ (số thứ tự)': 'n4' };
/* tiếng Anh: từ đọc khác đi khi đổi nghĩa */
const DOC = { 'close|gần, thân thiết': 'kloʊs', 'tear|nước mắt': 'tɪr', 'lead|chì': 'led', 'wind|quấn, uốn quanh': 'waɪnd', 'present|trình bày': 'prɪˈzent', 'record|ghi âm, thu âm': 'rɪˈkɔːrd', 'object|phản đối': 'əbˈdʒekt', 'produce|nông sản': 'ˈproʊduːs', 'project|chiếu, dự phóng': 'prəˈdʒekt', 'desert|bỏ rơi, rời bỏ': 'dɪˈzɜːrt', 'content|hài lòng, mãn nguyện': 'kənˈtent', 'contract|co lại': 'kənˈtrækt', 'conduct|dẫn điện': 'kənˈdʌkt' };
/* chữ đưa cho máy đọc khi chữ Hán đọc khác thường */
const TIENG = { '和|huó': '活', '看|kān': '刊', '种|zhòng': '众', '着|zháo': '着火' };
/* chữ viết giống hệt nhau ở tiếng Trung và tiếng Nhật, nghĩa cũng giống: ghi khác đi một chút ở tiếng Trung để không dùng chung mã */
const KHAC = { '新人|người mới': 'người mới, lính mới', '土|đất': 'đất, đất cát', '光|ánh sáng': 'ánh sáng, tia sáng', '分|phút': 'phút (thời gian)', '口|miệng': 'cái miệng' };
const tachN = m => m.split(/[,;]/).map(x => x.trim()).filter(Boolean), tron = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\s’']/g, '').toLowerCase();
(async () => {
  const T = await require('./tach.cjs')(), bao = { them: {}, tach: 0, trung: [], boTu: [], rong: [], kenh: [] }, W = {}, KJ = {}, moi = {};
  for (const l in DS) for (const c of DS[l]) { const k = l + '-' + c, L = []; let t = ''; for (const d of fs.readFileSync(CD(k), 'utf8').trimEnd().split('\n')) { if (d[0] === '#') L.push({ h: d, t: t = d.replace(/^# (Bài \d+: )?| \(\d+\)$/g, '').trim() }); else L.push({ p: d.split('\t'), t }); } W[k] = L; KJ[k] = JSON.parse(fs.readFileSync(KQ(k))); moi[k] = new Map; }
  const ma = p => p[4] || V.ma(p[0], p[2]), ds = l => DS[l].flatMap(c => W[l + '-' + c].filter(x => x.p).map(x => ({ k: l + '-' + c, x, p: x.p }))), kh = (l, w) => (l === 'en' ? w.toLowerCase() : w);
  const phanN = (a, b) => tachN(a).some(x => tachN(b).some(y => V.trungNghia(x, y) || V.ganTrung(x, y)));
  const doiN = (p, n) => { const m = ma(p); p[2] = KHAC[p[0] + '|' + n] && p[1] !== '' && /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/.test(p[1]) ? KHAC[p[0] + '|' + n] : n; while (p.length < 4) p.push(''); p[4] = m; }, CAU = { ja: [], zh: [], en: [] };
  const themTu = (k, t, p, s, n) => { const g = moi[k]; (g.get(t) || g.set(t, []).get(t)).push(p); CAU[k.slice(0, 2)].push([k, p, s, n]); bao.them[k] = (bao.them[k] || 0) + 1; };
  const IPA = {}; { const E = dong('en-tu.txt').filter(x => x[0] !== '@').map(x => x.split('|')[0]), o = cp.execFileSync('python3', ['-W', 'ignore', '-c', 'import sys,json;sys.path.insert(0,' + JSON.stringify(__dirname) + ');import ipa;print(json.dumps({w:ipa.lay(w) for w in json.load(sys.stdin)}))'], { input: JSON.stringify(E) }); Object.assign(IPA, JSON.parse(o)); }
  for (const l of ['en', 'zh', 'ja']) {
    /* 1. từ nhiều nghĩa */
    const N = new Map; for (const d of dong(l + '-nghia.txt')) { const x = d.split('|'); const [w, r, m, s, n] = l === 'en' ? [x[0], '', ...x.slice(1)] : x; if (!n) throw new Error('dòng lỗi ' + d); (N.get(w) || N.set(w, []).get(w)).push({ r, m, s, n }); }
    const TAT = new Map; for (const y of ds(l)) (TAT.get(kh(l, y.p[0])) || TAT.set(kh(l, y.p[0]), []).get(kh(l, y.p[0]))).push(y);
    for (const [w, A] of N) {
      const E = TAT.get(kh(l, w)); if (!E) { bao.trung.push(l + ' không có ' + w); continue; }
      const nhom = new Map; for (const a of A) { let y = a.r ? E.find(e => e.p[1] === a.r) || E.find(e => w.length > 1 && tron(e.p[1]) === tron(a.r)) : E[0]; if (y) a.r = y.p[1]; const q = y || E[0]; (nhom.get(q) || nhom.set(q, []).get(q)).push({ ...a, rieng: !y }); }
      for (const [e, B] of nhom) {
        const G = tachN(e.p[2]), vd = KJ[e.k].vd[ma(e.p)], dich = vd ? vd[1] : '', trongCau = g => dich && V.coY(g, dich);
        let giu = G.find(trongCau) || G[0]; const cuaE = B.filter(b => !b.rieng && phanN(b.m, giu)).sort((a, b) => (phanN(b.m, giu) ? 1 : 0) - (phanN(a.m, giu) ? 1 : 0))[0]; let con = G.slice();
        for (const b of B) { if (b === cuaE) continue; if (!b.rieng) { const c2 = con.filter(g => g === giu || !phanN(b.m, g)); if (c2.length < con.length) { con = c2; b.cu = 1; } } }
        if (cuaE) con = con.filter(g => g === giu || phanN(g, cuaE.m) || phanN(g, giu) || !B.some(b => b !== cuaE && phanN(b.m, g)));
        for (const b of B) {
          if (b === cuaE) continue; if (!b.rieng && phanN(b.m, giu)) { bao.trung.push(w + ': ' + b.m + ' ~ ' + giu); continue; }
          if (E.some(o => o !== e && phanN(o.p[2], b.m) && (!b.r || o.p[1] === b.r)) || [...moi[e.k].values()].flat().some(p => p[0] === w && phanN(p[2], b.m))) { bao.trung.push(w + ': ' + b.m + ' (đã có từ riêng)'); continue; }
          const c = e.k.slice(3), c2 = HIEM[w + '|' + b.m] || (b.cu ? c : SAU[c] || c), k = l + '-' + (DS[l].indexOf(c2) < DS[l].indexOf(c) ? c : c2), p = [e.p[0], DOC[w + '|' + b.m] || b.r || e.p[1], b.m]; const tg = TIENG[w + '|' + p[1]] || (p[1] === e.p[1] ? e.p[3] : (E.find(o => o.p[1] === p[1]) || e).p[1] === p[1] ? (E.find(o => o.p[1] === p[1]) || { p: [] }).p[3] : ''); if (tg) p.push(tg); if (ds(l).some(o => ma(o.p) === V.ma(p[0], p[2]))) { while (p.length < 4) p.push(''); p[4] = V.ma(p[0], p[2] + ' 2'); }   // mã cũ của từ gốc vốn đặt theo đúng nghĩa này: dùng mã khác
          if (b.cu) bao.tach++; themTu(k, NHOM, p, b.s, b.n);
        }
        const sau = con.join(', '); if (con.length < G.length && sau) { const ngoac = /\(([^)]*)\)\s*$/.exec(e.p[2]); doiN(e.p, sau + (ngoac && !sau.includes('(') && con.includes(G[G.length - 1]) ? '' : '')); }
      }
    }
    /* 2. từ mới */
    const coTu = new Map; for (const y of ds(l)) coTu.set(kh(l, y.p[0]), y.p); const coDoc = l === 'ja' ? new Map(ds(l).map(y => [y.p[1] || y.p[0], y.p])) : null, seen = new Set; let k = '', t = '';
    for (const d of dong(l + '-tu.txt')) { if (d[0] === '@') { const i = d.indexOf(' '); k = l + '-' + d.slice(1, i); t = d.slice(i + 1).trim(); continue; } const x = d.split('|'), [w, r, m, s, n] = l === 'en' ? [x[0], IPA[x[0]] || '', ...x.slice(1)] : x; if (!n) throw new Error('dòng lỗi ' + d); if (coTu.has(kh(l, w)) || seen.has(kh(l, w))) { bao.boTu.push(w); continue; } if (coDoc) { const q = coDoc.get(r || w); if (q && phanN(q[2], m)) { bao.boTu.push(w + '=' + q[0]); continue; } } seen.add(kh(l, w)); if (l === 'en' && !r) bao.kenh.push(w); themTu(k, t, [w, r, m], s, n); }
  }
  /* 3. câu ví dụ */
  T.nap('zh', CAU.zh.map(x => x[2])); const NPZ = dong('np-zh.txt').filter(x => x.includes('|')).map(x => x.split('|')[1]); T.nap('zh', NPZ);
  for (const l of ['en', 'zh', 'ja']) for (const [k, p, s, n] of CAU[l]) { let f = T.cau(l, s); if (l !== 'en') { const w = p[0], r = p[1]; let co = 0; f = f.split(' ').map(z => { if (z.replace(/\[.*/, '') === w) { co = 1; return r && r !== w ? w + '[' + r + ']' : z; } return z; }).join(' '); if (!co && l === 'zh') { /* máy gộp mất từ: tách lại ngay tại chỗ của từ */ const z = f.split(' '), j = z.findIndex(y => { const c = y.replace(/\[.*/, ''); return c.includes(w) && c !== w; }); if (j >= 0) { const c = z[j].replace(/\[.*/, ''), i = c.indexOf(w), dau = c.slice(0, i), cuoi = c.slice(i + w.length), P = (/\[(.*)\]/.exec(z[j]) || [])[1] || '', doc = x => { const y = coZh.get(x); return y ? x + '[' + y + ']' : null; }; const a = dau ? doc(dau) : '', b = cuoi ? doc(cuoi) : ''; if (a !== null && b !== null) { z[j] = [a, w + '[' + r + ']', b].filter(Boolean).join(' '); f = z.join(' '); co = 1; } } } if (!co) bao.rong.push(k + ' ' + w + ': ' + f); } KJ[k].vd[ma(p)] = [f, n]; }
  /* 4. ghi: nhóm mới nối cuối chu-de, chương mới nối cuối giáo trình, ngữ pháp chia vào các chương mới */
  const G = {}; { let k = '', c = null; for (const l of ['en', 'zh', 'ja']) for (const d of dong('np-' + l + '.txt')) { if (d[0] === '@') k = d.slice(1).trim(); else if (d.startsWith('# ')) { c = { ten: d.slice(2).trim(), c: [] }; (G[k] = G[k] || []).push(c); } else { const x = d.split('|'); if (x.length !== 6) throw new Error('ngữ pháp lỗi ' + d); if (l !== 'en') x[1] = T.cau(l, x[1]); c.c.push(x.join('|')); } } }
  for (const l in DS) for (const c of DS[l]) {
    const k = l + '-' + c, o = W[k].map(x => x.h || x.p.join('\t').replace(/\t+$/, '')); let n = W[k].filter(x => x.h).length; const C = [];
    for (const [t, P] of moi[k]) { o.push('# Bài ' + ++n + ': Mở rộng: ' + t, ...P.map(p => p.join('\t'))); C.push(['Mở rộng: ' + t, P.length]); }
    fs.writeFileSync(CD(k), o.join('\n') + '\n'); fs.writeFileSync(KQ(k), JSON.stringify(KJ[k]));
    const cu = fs.readFileSync(NP(k), 'utf8'), coNP = new Set(cu.split('\n').filter(x => x.startsWith('# ')).map(x => x.slice(2).trim())), g = (G[k] || []).filter(x => !coNP.has(x.ten)); fs.writeFileSync(NP(k), cu.trimEnd() + '\n' + g.map(x => '# ' + x.ten + '\n' + x.c.join('\n') + '\n').join(''));
    const tong = C.reduce((a, x) => a + x[1], 0); let i = 0, da = 0; const S = C.map(([t, m], j) => { da += m; const e = j === C.length - 1 ? g.length : Math.round(da * g.length / tong), q = g.slice(i, e); i = e; return '# ' + t + '\nmoi: 1\nchude: ' + t + '\ncau: ~\n' + (q.length ? 'np: ' + q.map(x => x.ten).join(' ;; ') + '\n' : ''); }); if (S.length) fs.writeFileSync(GT(k), fs.readFileSync(GT(k), 'utf8').trimEnd() + '\n' + S.join(''));
    console.log(k, 'từ mới', tong, 'ngữ pháp mới', g.length);
  }
  T.luu(); console.log('tách nghĩa từ từ cũ:', bao.tach, '\nbỏ vì trùng nghĩa:', bao.trung.length, bao.trung.join(' | '), '\nbỏ vì đã có:', bao.boTu.length, bao.boTu.join(' '), '\nthiếu IPA:', bao.kenh.join(' '), '\ntừ không đứng riêng trong câu:', bao.rong.length, '\n' + bao.rong.join('\n'));
})();
const coZh = new Map; for (const c of DS.zh) for (const d of fs.readFileSync(CD('zh-' + c), 'utf8').split('\n')) { const p = d.split('\t'); if (p.length > 2 && !coZh.has(p[0])) coZh.set(p[0], p[1]); }
