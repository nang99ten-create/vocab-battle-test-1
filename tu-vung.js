/* Kho từ theo cấp độ và bài học (data/hoc/*.txt), và cách chấm từ người chơi gõ.
 * Mỗi file: dòng "# Bài 1: Chủ đề", rồi mỗi dòng "từ<TAB>cách đọc<TAB>nghĩa[<TAB>chữ đưa cho máy đọc]".
 * Cách đọc: Hiragana/Katakana (Nhật), pinyin (Trung), phiên âm (Anh). Cột 4 chỉ có khi chữ Hán nhiều âm và máy hay đọc sai.
 * Cột 5: mã của từ, chỉ ghi khi đã sửa nghĩa hoặc sửa chữ, để tiến độ học và câu ví dụ gắn với mã cũ vẫn còn nguyên. */
'use strict';
const TEN = {
  'en-t1': ['TOEIC 1', 'Cơ bản'], 'en-t2': ['TOEIC 2', 'Dễ'], 'en-t3': ['TOEIC 3', 'Trung bình'], 'en-t4': ['TOEIC 4', 'Khá'], 'en-t5': ['TOEIC 5', 'Khó'], 'en-t6': ['TOEIC 6', 'Chuyên đề công việc'],
  'zh-1': ['HSK 1', 'Mới bắt đầu'], 'zh-2': ['HSK 2', 'Sơ cấp'], 'zh-3': ['HSK 3', 'Sơ trung cấp'], 'zh-4': ['HSK 4', 'Trung cấp'], 'zh-5': ['HSK 5', 'Trung cao cấp'], 'zh-6': ['HSK 6', 'Cao cấp'],
  'ja-n5': ['N5', 'Mới bắt đầu'], 'ja-n4': ['N4', 'Sơ cấp'], 'ja-n3': ['N3', 'Trung cấp'], 'ja-n2': ['N2', 'Trung cao cấp'], 'ja-n1': ['N1', 'Cao cấp']
};
const MACU = new Map();                              // từ|nghĩa mới -> mã cũ
function doc(text) {                                 // -> [{t:'Chủ đề', w:[[từ, cách đọc, nghĩa, chữ để đọc]]}]
  const B = [];
  for (const l of String(text).replace(/^\uFEFF/, '').split(/\r?\n/)) {
    if (l[0] === '#') { B.push({ t: l.replace(/^#\s*(Bài\s*\d+\s*:\s*)?/, '').trim(), w: [] }); continue; }
    const p = l.split('\t'); if (p.length < 3 || !p[0] || !p[2]) continue; if (p[4]) MACU.set(p[0] + '|' + p[2], p[4]); if (!B.length) B.push({ t: 'Từ vựng', w: [] }); B[B.length - 1].w.push(p);
  }
  return B.filter(b => b.w.length);
}
/* Câu có kèm cách đọc: "私[わたし] は 学生[がくせい] です 。" -> câu trơn, hoặc danh sách từ [chữ, cách đọc]. Tiếng Anh để nguyên câu. */
const catTu = f => f.split(' ').filter(Boolean).map(x => { const m = /^(.*?)\[([^\]]*)\]$/.exec(x); return m ? [m[1], m[2]] : [x, '']; });
const cauTron = (f, lang) => (lang === 'en' ? f : catTu(f).map(x => x[0]).join(''));
/* Ngữ pháp (data/ngu-phap): "# tên ngữ pháp", rồi mỗi dòng 1 cách dùng: "dùng khi nào|câu ví dụ|dịch đúng|sai|sai|sai" -> 2 câu hỏi */
function docNP(text) {
  const G = []; for (const l of String(text || '').split(/\r?\n/)) { if (l[0] === '#') { G.push({ ten: l.slice(1).trim(), c: [] }); continue; } const p = l.split('|'); if (p.length === 6 && G.length) G[G.length - 1].c.push({ d: p[0], f: p[1], m: p[2], sai: p.slice(3) }); }
  const D = G.filter(g => g.c.length), n = Math.min(20, Math.max(1, Math.round(D.length / 10))), B = [];   // khoảng 10 ngữ pháp mỗi bài, nhiều quá thì gộp để không quá 20 bài
  for (let i = 0; i < n; i++) B.push(D.slice(Math.round(i * D.length / n), Math.round((i + 1) * D.length / n)));
  return B;
}
/* Ôn tập (data/on-tap): "# chủ đề" rồi "câu|nghĩa". Mỗi chủ đề 9 câu, chia đều cho 3 đề nên không đề nào trùng câu nào */
function docOn(text) {
  const D = [[], [], []]; let t = '', i = 0, de = -1; for (const l of String(text || '').split(/\r?\n/)) { if (l[0] === '#') { const x = /^#(\d+) (.*)$/.exec(l); de = x ? +x[1] - 1 : -1; t = (x ? x[2] : l.slice(1)).trim(); i = 0; continue; } const p = l.split('|'); if (p.length === 2) { const d = de < 0 ? Math.min(2, Math.floor(i++ / 3)) : de; (D[d] = D[d] || []).push({ f: p[0], m: p[1], t }); } }   // "#4 chủ đề": câu của riêng đề 4
  return D;
}
const tuVN = s => new Set(gon(s).replace(/[^\p{L}\d ]/gu, ' ').split(' ').filter(x => x.length > 1 && !/^(là|và|của|để|cho|một|các|thì|khi|có|việc|gì|đi|với|nghĩa|dùng|hoặc|câu|từ|đứng|sau|trước|nêu|nói)$/.test(x)));
const giong = (a, b) => { const A = tuVN(a), B = tuVN(b); let n = 0; for (const x of A) if (B.has(x)) n++; return n / Math.max(1, Math.min(A.size, B.size)); };
// Hai cách dùng cùng một ý (vì / do / nguyên nhân...) thì không đặt chung một câu hỏi, kẻo có 2 đáp án đúng
const YNP = ['vì|do|bởi|nhờ|tại|nên|nguyên nhân|lý do|kết quả|hậu quả', 'tuy|mặc dù|dù|dẫu|nhưng|trái ngược|đối lập|ngược lại|tương phản|thế mà|vậy mà', 'nếu|giả sử|giả định|điều kiện|miễn là|chỉ cần|trường hợp|hễ', 'phải|bắt buộc|nghĩa vụ|cần', 'có thể|khả năng|được phép|cho phép|xin phép', 'có lẽ|đoán|phỏng đoán|chắc|hình như|dường như|có vẻ|trông|suy đoán|khả năng cao', 'mục đích|để', 'đang|tiếp diễn|kéo dài|suốt', 'ngay khi|vừa|liền|lập tức|ngay sau', 'không chỉ|mà còn|hơn nữa|thêm|cả|cũng|lại còn|ngoài', 'so sánh|hơn|bằng', 'nhất', 'mời|rủ|đề nghị|kêu gọi', 'yêu cầu|nhờ ai|xin|ra lệnh|mệnh lệnh', 'cấm|đừng|không được', 'muốn|mong|ước|hy vọng', 'chỉ có|chỉ|duy nhất|riêng', 'hoặc|hay', 'từng|đã|quá khứ|trải nghiệm', 'càng', 'trước khi|trước', 'sau khi|sau đó', 'khi|lúc|trong lúc', 'dựa|theo|căn cứ', 'về|liên quan', 'không thể|không sao', 'bị động|bị', 'khiến|bắt|sai khiến|làm cho', 'nhấn mạnh', 'ví dụ|liệt kê|chẳng hạn', 'cứ|mỗi|mỗi lần', 'lịch sự|kính ngữ|tôn kính|khiêm nhường', 'thay vì|thay cho|thà', 'ngoại trừ|trừ', 'nghe nói|truyền đạt|kể lại', 'gần như|suýt|hầu như'].map(x => new RegExp('(^|[^\\p{L}])(' + x + ')(?![\\p{L}])', 'iu'));
const cungY = (a, b) => YNP.some(r => r.test(a) && r.test(b));
const goc = t => t.replace(/[（(].*$/, '').trim();
const tron = (a, rnd = Math.random) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* Trình độ 0 (cấp thấp nhất) đến 1 (cấp cao nhất) của mỗi ngôn ngữ: càng cao thì đáp án sai càng giống đáp án đúng */
const bac = k => { const s = k.slice(3); return k[0] === 'j' ? (5 - +s[1]) / 4 : (+s.replace(/\D/g, '') - 1) / 5; };
/* Các từ tiếng Việt coi như cùng nghĩa: không bao giờ đặt chung một câu hỏi */
const DN = {}, NHOMDN = []; `nhanh,mau,nhanh chóng,mau chóng,cấp tốc|to,lớn,to lớn,khổng lồ,rộng lớn|bé,nhỏ,nhỏ bé|vui,vui vẻ,hạnh phúc,vui mừng,mừng,sung sướng|buồn,đau buồn,buồn bã,u sầu|đẹp,xinh,xinh đẹp,đẹp đẽ|sai,nhầm,lỗi,lỗi sai,sai lầm,nhầm lẫn|đúng,chính xác,đúng đắn|bắt đầu,khởi đầu,mở đầu,khởi động|kết thúc,chấm dứt,hoàn thành,xong,hoàn tất|giúp,giúp đỡ,hỗ trợ,trợ giúp,viện trợ|nói,nói chuyện,trò chuyện,phát biểu,kể|nhìn,xem,ngắm,trông|nghĩ,suy nghĩ,cân nhắc,xem xét|hiểu,biết,nắm rõ|thích,yêu thích,ưa thích|yêu,tình yêu,yêu thương,thương yêu|ghét,căm ghét,không thích|sợ,sợ hãi,lo sợ|lo,lo lắng,bất an,lo ngại|giận,tức giận,nổi giận,phẫn nộ|mệt,mệt mỏi,kiệt sức|khó,khó khăn,gian nan|dễ,đơn giản,dễ dàng|quan trọng,trọng yếu,chủ yếu,then chốt|nổi tiếng,nổi danh,có tiếng|công ty,doanh nghiệp,hãng,xí nghiệp|nhân viên,người làm,người lao động|sếp,cấp trên,quản lý,giám đốc|khách,khách hàng|mua,mua sắm,mua hàng|giá,giá cả,giá tiền|tiền lương,lương|trường,trường học,nhà trường|giáo viên,thầy cô,thầy giáo,cô giáo|học sinh,sinh viên,học trò|bác sĩ,thầy thuốc|bệnh,bệnh tật,ốm|nhà,ngôi nhà,nhà ở,nhà cửa|phòng,căn phòng|đường,con đường,đường phố|phố,thị trấn,thành phố|làng,thôn,làng quê|đất nước,quốc gia,nước nhà|thế giới,toàn cầu|người,con người,nhân loại|trẻ em,đứa trẻ,trẻ con,con nít|bố,cha,ba|mẹ,má|vợ,người vợ,bà xã|chồng,người chồng,ông xã|bạn,bạn bè,người bạn|ngày xưa,hồi xưa,ngày trước|gần đây,dạo này,mới đây|ngay,lập tức,ngay lập tức|luôn luôn,lúc nào cũng,luôn|thường,thường xuyên,hay|đôi khi,thỉnh thoảng,đôi lúc|cuối cùng,sau cùng|tất cả,toàn bộ,mọi,hết thảy,toàn thể|rất,vô cùng,cực kỳ,hết sức,quá|hơi,một chút,một ít|nhiều,rất nhiều,đông|có thể,có lẽ|đột nhiên,bỗng nhiên,bất ngờ|đặc biệt,nhất là|bình thường,thông thường,phổ thông|thay đổi,biến đổi,đổi,thay|tăng,tăng lên,gia tăng|giảm,giảm bớt,cắt giảm,giảm xuống|gửi,gửi đi|nhận,nhận được,tiếp nhận|cho,tặng,biếu|lấy,cầm,nắm|vứt,vứt bỏ,ném đi,bỏ|mở,mở ra|đóng,đóng lại|tìm,tìm kiếm|tìm thấy,phát hiện,phát hiện ra|làm,làm việc,thực hiện,tiến hành|tạo,tạo ra,chế tạo,sản xuất|xây,xây dựng,kiến thiết|dùng,sử dụng|chọn,lựa chọn,chọn lựa|quyết định,quyết|cố gắng,nỗ lực,gắng sức|thành công,thắng lợi|thất bại,hỏng|chết,qua đời,mất|sống,sinh sống,cư trú,ở|đi,đi tới,đi đến|về,trở về,quay về,trở lại|đến,tới|đợi,chờ,chờ đợi|gặp,gặp gỡ,gặp mặt|chia tay,từ biệt|hỏi,đặt câu hỏi|trả lời,đáp,đáp lại,hồi đáp|câu trả lời,đáp án,lời giải|vấn đề,rắc rối|lý do,nguyên nhân|kết quả,thành quả|kế hoạch,dự định,phương án|phương pháp,cách,cách làm,cách thức|kinh nghiệm,trải nghiệm|ý kiến,quan điểm,cách nghĩ|ý nghĩa,nghĩa|luật,pháp luật,luật pháp|quy định,quy tắc,nội quy|cơ hội,dịp|nguy hiểm,hiểm nguy|an toàn,yên ổn|yên tĩnh,yên lặng,im lặng|ồn ào,ầm ĩ|sạch,sạch sẽ|bẩn,dơ|mạnh,khỏe,khỏe mạnh|yếu,yếu ớt|thông minh,khôn ngoan,lanh lợi|ngu ngốc,ngốc,đần|tốt bụng,tử tế,hiền lành,dịu dàng|nghiêm túc,đứng đắn,chăm chỉ,cần cù,siêng năng|tự do,thoải mái|bận,bận rộn|rảnh,rảnh rỗi|đắt,đắt đỏ|rẻ,rẻ tiền|xa,xa xôi|cũ,cũ kỹ|mới,mới mẻ|trẻ,trẻ trung|già,lớn tuổi,cao tuổi|quần áo,trang phục,y phục|đồ ăn,thức ăn,món ăn,thực phẩm|cơm,bữa ăn|ngon,ngon miệng|máy bay,phi cơ|ô tô,xe hơi,xe ô tô|tàu điện,tàu hỏa,xe lửa,tàu|điện thoại di động,di động|máy tính,máy vi tính|sách,quyển sách|báo,tờ báo|tin,tin tức,thời sự|thư,bức thư,lá thư|ảnh,bức ảnh,hình ảnh|tranh,bức tranh|biển,đại dương|núi,ngọn núi|sông,con sông|trời,bầu trời|hợp đồng,khế ước|thỏa thuận,thống nhất,đồng ý,tán thành,chấp thuận|phản đối,chống lại|từ chối,khước từ|cho phép,giấy phép,cấp phép|cung cấp,cấp|yêu cầu,đòi hỏi|đề nghị,đề xuất,kiến nghị|giới thiệu,tiến cử|giải thích,thuyết minh|chứng minh,xác minh|chuẩn bị,sửa soạn|kiểm tra,kiểm nghiệm,xét nghiệm,thanh tra|sửa,sửa chữa,tu sửa|cải thiện,cải tiến,nâng cao|bảo vệ,giữ gìn,bảo quản|tiết kiệm,dè xẻn|lãng phí,phung phí|tham gia,tham dự|phát triển,mở rộng|ảnh hưởng,tác động|quan hệ,mối quan hệ,liên quan|xã hội,cộng đồng|văn hóa,văn minh|chiến tranh,cuộc chiến|hòa bình,thái bình|xin lỗi,tạ lỗi|cảm ơn,cám ơn,biết ơn|khen,khen ngợi,ca ngợi|chê,phê bình,chỉ trích|đánh,đập|ngã,té,đổ|chạy,chạy bộ|nghỉ,nghỉ ngơi,giải lao|ngủ,đi ngủ|dậy,thức dậy,tỉnh dậy`.split('|').forEach((g, i) => (NHOMDN[i] = g.split(',')).forEach(x => { (DN[x] = DN[x] || []).push(i); }));
const donNghia = m => m.replace(/[(（][^)）]*[)）]/g, ' ').toLowerCase().split(/[,;/]/).map(x => x.replace(/\s+/g, ' ').trim()).filter(Boolean);
/* Hai nghĩa có thể coi là một: trùng ý, đồng nghĩa trong bảng trên, hoặc nghĩa này nằm gọn trong nghĩa kia (trường / trường học) */
function ganTrung(a, b) {
  if (a === b || trungNghia(a, b)) return true; const A = donNghia(a), B = donNghia(b);
  return A.some(x => B.some(y => x === y || (DN[x] && DN[y] && DN[x].some(i => DN[y].includes(i))) || (' ' + x + ' ').includes(' ' + y + ' ') || (' ' + y + ' ').includes(' ' + x + ' ')));
}
/* Câu điền chỗ trống: nghĩa m có nằm trong câu dịch không (tính cả từ đồng nghĩa trong bảng trên) */
const BODAU = /^(sự|cái|con|việc|quả|người|chiếc|món|cuộc|nỗi|làm|bị|tính|có|sẽ|được|thuộc|một cách) /, tronDich = s => ' ' + s.normalize('NFC').toLowerCase().replace(/[^\p{L}\d]+/gu, ' ').trim() + ' ';
const coY = (m, dich, rong) => { const v = tronDich(dich); return donNghia(m.normalize('NFC')).some(x => { const y = x.replace(BODAU, ''); return [x, y, ...(rong ? (DN[x] || DN[y] || []).flatMap(i => NHOMDN[i]) : [])].some(z => z.length > 1 && v.includes(' ' + tronDich(z).trim() + ' ')); }); };
/* Câu dịch không nói rõ từ cần điền (vd dịch "chào" mà đáp án là "chào buổi tối") thì phải nói thêm nghĩa của từ, không thì có nhiều đáp án đều đúng */
const canGoi = (m, dich) => !coY(m, dich);
const bang2 = s => { const o = new Set(); for (let i = 0; i < s.length - 1; i++) o.add(s.slice(i, i + 2)); return o; };
const chungNhau = (A, B) => { if (!A.size || !B.size) return 0; let n = 0; for (const x of A) if (B.has(x)) n++; return 2 * n / (A.size + B.size); };
const xao = (dung, sai) => { const o = tron([dung, ...sai]); return { o, c: o.indexOf(dung) }; };
function kho(files) {                                // files: {'ja-n5.txt': từ vựng, 'np/ja-n5.txt': ngữ pháp, 'on/ja-n5.txt': ôn tập}; chỉ đọc khi cần, nhớ lại
  const nho = {}, F = k => files[k + '.txt'], K = Object.keys(TEN).filter(F); let ml = null;
  const nhoLai = (k, f) => (nho[k] = nho[k] || f()), lay = k => nhoLai(k, () => (F(k) ? doc(F(k)) : null)), np = k => nhoLai('np/' + k, () => docNP(F('np/' + k))), on = k => nhoLai('on/' + k, () => docOn(F('on/' + k)));
  // Bảng tra của 1 cấp độ để tìm từ dễ nhầm: cùng chủ đề, chung chữ Hán, viết hoặc đọc gần giống
  const bangTra = k => nhoLai('bt/' + k, () => {
    const [LT, CAP] = String(F('gan/' + k) || '').split('\n'), loai = {}, cap = new Set(); for (let i = 0; i + 4 < (LT || '').length; i += 5) loai[LT.slice(i, i + 4)] = LT[i + 4]; for (let i = 0; i + 7 < (CAP || '').length; i += 8) cap.add(CAP.slice(i, i + 8));   // data/gan: loại từ, cặp từ gần như cùng nghĩa
    const W = [], nhom = {}, chu = {}, them = (o, x, i) => { (o[x] = o[x] || []).push(i); }, lang = k.slice(0, 2);
    for (const b of lay(k)) { const t = b.t.replace(/ \(\d+\)$/, ''); for (const w of b.w) { const i = W.length, doc = lang === 'en' ? w[0].toLowerCase() : lang === 'ja' ? romaji(w[1] || w[0]) : gapPinyin(w[1] || ''), x = { w: w[0], r: w[1] || w[0], m: w[2], t, h: new Set(lang === 'en' ? [] : w[0].match(/[\u4e00-\u9fff]/g) || []), d: bang2(doc), v: tuVN(w[2]), ma: ma(w[0], w[2]) }; x.ket = loai[x.ma] || ''; W.push(x); them(nhom, t, i); if (lang === 'en') them(chu, w[0].slice(0, 2).toLowerCase(), i); else for (const c of x.h) them(chu, c, i); } }
    const theo = {}; W.forEach((x, i) => them(theo, x.w, i)); return { W, nhom, chu, theo, cap };
  });
  /* 3 nghĩa sai cho 1 từ, giống dần theo trình độ. Không lấy: từ cùng nghĩa, nghĩa khác của chính chữ đó, từ đồng âm (nghe thì không phân biệt được) */
  function saiTu(k, q, day, loc, dich) {                     // day: trả cả từ {w, r, m} thay vì chỉ nghĩa. loc: chỉ lấy trong các mã từ này (từ đã học), và chọn sát hơn. dich: câu dịch của câu điền chỗ trống, bỏ những từ mà nghĩa cũng có trong câu đó
    const { W, nhom, chu, theo, cap } = bangTra(k), en = k[0] === 'e', d = bac(k), cung = theo[q.w] || [], X = W[cung.find(i => W[i].m === q.m)] || W[cung[0]]; if (!X) return []; const U = new Set(nhom[X.t]); for (const c of en ? [q.w.slice(0, 2).toLowerCase()] : X.h) for (const i of chu[c] || []) U.add(i); if (loc) W.forEach((y, i) => { if (loc.has(y.ma)) U.add(i); }); else for (let j = 0; j < 120; j++) U.add(Math.floor(Math.random() * W.length));
    const dai = q.m.length, L = []; for (const i of U) {
      const y = W[i]; if ((loc && !loc.has(y.ma)) || y === X || y.w === q.w || y.r === X.r || cap.has(X.ma + y.ma) || cap.has(y.ma + X.ma)) continue; let h = 0; for (const c of X.h) if (y.h.has(c)) h++;
      L.push([(y.t === X.t ? .8 : 0) + Math.min(2, h) * .7 + chungNhau(X.d, y.d) * 1.1 + chungNhau(X.v, y.v) * .9 + (X.ket && y.ket === X.ket ? .6 : 0) - Math.min(.6, Math.abs(y.m.length - dai) / 30) + Math.random() * (loc ? .35 : 1.5 - 1.15 * d), y]);
    }
    L.sort((a, b) => b[0] - a[0]); const o = [], O = [], nghia = cung.map(i => W[i].m), hop = m => !(dich && coY(m, dich, 1)) && !nghia.some(x => ganTrung(m, x)) && !ganTrung(m, q.m) && !o.some(x => ganTrung(m, x));
    const de = d < .15 && !loc ? 1 : 0;                                      // cấp đầu tiên: 2 đáp án gần giống, 1 đáp án khác hẳn cho dễ thở
    for (const [, y] of L) { if (o.length >= 3 - de) break; if (hop(y.m)) { o.push(y.m); O.push(y); } }
    if (loc) return O;
    for (let j = 0; o.length < 3 && j < 400; j++) { const y = W[Math.floor(Math.random() * W.length)]; if (y.r !== X.r && hop(y.m)) { o.push(y.m); O.push(y); } }
    return day ? O : o;
  }
  const maBai = k => nhoLai('ma/' + k, () => lay(k).map(b => b.w.map(w => ma(w[0], w[2])).join('')));   // mã 4 ký tự của từng từ trong mỗi bài, để máy người chơi đếm từ đã thuộc
  const soCau = B => B.reduce((a, g) => a + g.c.length * 2, 0);
  // 3 cách dùng sai cho 1 cách dùng: ưu tiên ngữ pháp dễ nhầm (tên giống nhau, cùng bài, mô tả dài tương đương), không lấy cách dùng cùng ý
  function saiNP(k, g, c, B, kho) {                    // kho: chọn sát hơn
    const all = np(k).flat(), G2 = bang2(g.ten), ung = all.map(h => [chungNhau(G2, bang2(h.ten)) * 1.2 + (B && B.includes(h) ? .5 : 0) - Math.min(.5, Math.abs(h.c[0].d.length - c.d.length) / 50) + Math.random() * (kho ? .35 : 1.3 - .8 * bac(k)), h]).sort((a, b) => b[0] - a[0]).map(x => x[1]), sai = [];
    for (const min of [.34, .5, 1.1]) for (const h of ung) { if (sai.length > 2) break; if (h === g || goc(h.ten) === goc(g.ten)) continue; const x = h.c[Math.floor(Math.random() * h.c.length)].d; if (sai.some(y => y.d === x || giong(x, y.d) >= .8) || (min < 1 && cungY(x, c.d)) || giong(x, c.d) >= min) continue; sai.push({ d: x, ten: h.ten }); }
    return sai;
  }
  // Câu hỏi của 1 bài ngữ pháp: mỗi cách dùng 2 câu (dùng khi nào + dịch câu), số câu cố định
  function deNP(k, i) {
    const lang = k.slice(0, 2), B = np(k)[i], Q = []; if (!B) return Q;
    for (const g of B) for (const c of g.c) {
      const sai = saiNP(k, g, c, B).map(x => x.d);
      Q.push({ w: g.ten, r: '', m: c.d, s: '', lang, dang: 'dung', vd: c.f, ...xao(c.d, sai.slice(0, 3)) });
      const w = cauTron(c.f, lang); Q.push({ w, r: '', f: lang === 'en' ? '' : c.f, m: c.m, s: w, lang, dang: 'dich', ten: g.ten, ...xao(c.m, c.sai) });
    }
    return tron(Q);
  }
  // 1 đề ôn 45 câu, máy tự trộn: khoảng nửa gõ lại câu nghe được, nửa chọn nghĩa câu nghe được
  function deOn(k, i) {
    const lang = k.slice(0, 2), D = on(k)[i]; if (!D || !D.length) return null; const all = on(k).flat(), L = tron(D);
    return tron(L.map((x, j) => { const w = cauTron(x.f, lang), q = { i: D.indexOf(x), s: w, lang, kieu: j % 2 ? 'nghia' : 'go' }; if (q.kieu === 'nghia') { const gan = all.filter(y => y !== x && y.m !== x.m).map(y => [(y.t === x.t ? .35 : 0) + giong(y.m, x.m) - Math.abs(y.m.length - x.m.length) / 60 + Math.random() * .15, y.m]).sort((a, b) => b[0] - a[0]); Object.assign(q, xao(x.m, gan.slice(0, 3).map(y => y[1]))); delete q.c; } return q; }));
  }
  return { co: k => K.includes(k), lay, np, on, deNP, deOn, saiTu, saiNP, maBai, mucLuc: () => (ml = ml || K.map(k => ({ k, ten: TEN[k][0], ghi: TEN[k][1], bai: lay(k).map(b => [b.t, b.w.length]), np: np(k).map(B => [B.map(g => goc(g.ten)).join(', '), soCau(B), B.length]), on: on(k).map(d => d.length).filter(Boolean) }))) };
}

/* ---------- chấm từ gõ ---------- */
const KA = {}; ('あa いi うu えe おo かka きki くku けke こko さsa しsi すsu せse そso たta ちti つtu てte とto なna にni ぬnu ねne のno はha ひhi ふhu へhe ほho まma みmi むmu めme もmo やya ゆyu よyo らra りri るru れre ろro わwa ゐi ゑe をo んn がga ぎgi ぐgu げge ごgo ざza じzi ずzu ぜze ぞzo だda ぢzi づzu でde どdo ばba びbi ぶbu べbe ぼbo ぱpa ぴpi ぷpu ぺpe ぽpo ゔbu').split(' ').forEach(x => { KA[x[0]] = x.slice(1); });
const NH = { ゃ: 'ya', ゅ: 'yu', ょ: 'yo', ぁ: 'a', ぃ: 'i', ぅ: 'u', ぇ: 'e', ぉ: 'o', ゎ: 'wa' };
const hira = s => s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96));
function romaji(k) {
  const s = [...hira(k)]; let o = '', dbl = false;
  for (const c of s) {
    if (c === 'っ') { dbl = true; continue; } if (c === 'ー') continue;
    let r = KA[c];
    if (NH[c]) { const y = NH[c]; if ('ゃゅょ'.includes(c)) { o = o.replace(/i$/, '') + y; } else if (/(^|[aiueon])u$/.test(o)) o = o.slice(0, -1) + 'w' + y; else if (/[a-z]{2}$/.test(o)) o = o.replace(/[aiueo]$/, '') + y; else o += y; continue; }
    if (!r) { o += /[a-z]/.test(c) ? c : ''; continue; }
    if (dbl) { r = r[0] + r; dbl = false; } o += r;
  }
  return o;
}
function gapRomaji(s) {                              // gộp các cách viết romaji (shi/si, tsu/tu, ou/oo/ō...) về một kiểu
  return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]/g, '')
    .replace(/tch/g, 'tty').replace(/cch/g, 'tty').replace(/ssh/g, 'ssy').replace(/sh/g, 'sy').replace(/ch/g, 'ty').replace(/ts/g, 't').replace(/f/g, 'h').replace(/v/g, 'b').replace(/jj/g, 'zzy').replace(/j/g, 'zy').replace(/dz/g, 'z').replace(/cy/g, 'ty').replace(/l/g, 'r')
    .replace(/yy/g, 'y').replace(/([a-z])y([ie])/g, '$1$2').replace(/di/g, 'zi').replace(/du/g, 'zu').replace(/dy/g, 'zy')
    .replace(/hu([aeo])/g, 'h$1').replace(/w([ieo])/g, '$1').replace(/m(?=[pbm])/g, 'n').replace(/n+/g, 'n')
    .replace(/ou/g, 'o').replace(/ei/g, 'e').replace(/([aiueo])\1+/g, '$1');
}
const gapPinyin = s => s.toLowerCase().replace(/ü|u:|v/g, 'u').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]/g, '').replace(/er$/, 'r');
const gon = x => String(x || '').normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ');
function dungDoc(q, t) {                                // gõ đúng CÁCH ĐỌC (romaji, Hiragana, pinyin): chỉ dùng để nhắc người chơi
  const a = gon(t).slice(0, 60); if (!a) return false; if (a === gon(q.w)) return true;
  if (q.lang === 'zh') { if (/[\u4e00-\u9fff]/.test(a)) return a.replace(/ /g, '') === gon(q.w).replace(/ /g, ''); return gapPinyin(a) !== '' && gapPinyin(a) === gapPinyin(q.r); }
  if (q.lang === 'ja') {
    const k = q.r || q.w, h = hira(a.replace(/[\s～~]/g, '')); if (h === hira(k)) return true; if (/[\u4e00-\u9fff]/.test(a)) return false;
    const x = gapRomaji(/[ぁ-ゖ]/.test(h) ? romaji(h) : a), y = gapRomaji(romaji(k)); return x !== '' && (x === y || (/は$/.test(k) && x === y.replace(/ha$/, 'wa')));
  }
  return false;
}
/* Chấm từ gõ. Nhật, Trung: phải gõ ra đúng chữ đang hiện (Kanji, chữ Hán) bằng bàn phím của tiếng đó, không nhận romaji, Hiragana thay Kanji hay pinyin. */
const chuan = x => hira(gon(x).replace(/[\s~～〜…·・。、,.!?()（）]/g, ''));
function dung(q, t) { const a = String(t || '').slice(0, 60); return q.lang === 'en' ? !!gon(a) && gon(a) === gon(q.w) : !!chuan(a) && chuan(a) === chuan(q.w); }
/* Gõ sai kiểu gì để nhắc: 'bp' = đang gõ chữ Latin, 'doc' = đúng cách đọc nhưng chưa đổi ra Kanji / chữ Hán */
const nhac = (q, t) => (q.lang === 'en' ? '' : /[a-z]/i.test(gon(t)) ? 'bp' : dungDoc(q, t) ? 'doc' : '');
/* Chấm câu gõ lại theo từng từ. f: câu kèm cách đọc, t: chữ người chơi gõ. -> { ok, tu: [[từ, cách đọc, đúng/sai]] }
 * Anh: so từng từ, bỏ qua hoa thường và dấu câu. Trung: chữ Hán. Nhật: Kanji hoặc Kana. Gõ chữ Latin thì trả { bp: 1 } để nhắc đổi bàn phím. */
const SO = { 0: 'zero', 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine', 10: 'ten' };
const chuAnh = s => gon(s).replace(/[\u2018\u2019`]/g, "'").replace(/\bo'clock\b/g, 'oclock').replace(/[^a-z0-9' ]/g, ' ').replace(/'/g, '').split(' ').filter(Boolean).map(x => SO[x] || x);
const SOHAN = '〇一二三四五六七八九', DAU = /[\s。、，．！？!?.,;:：；「」『』“”"'’…·・()（）\-]/g;
const soHan = s => s.replace(/\d+/g, d => { const n = +d; if (n > 99 || !n) return [...d].map(c => SOHAN[c]).join(''); const c = Math.floor(n / 10), v = n % 10; return (c > 1 ? SOHAN[c] : '') + (c ? '十' : '') + (v ? SOHAN[v] : ''); });
function lcs(A, B) {                                 // đánh dấu phần tử của A có mặt đúng thứ tự trong B
  const n = A.length, m = B.length, T = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1)), g = new Array(n).fill(false);
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = A[i] === B[j] ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  for (let i = 0, j = 0; i < n && j < m;) if (A[i] === B[j]) { g[i] = true; i++; j++; } else if (T[i + 1][j] >= T[i][j + 1]) i++; else j++; return g;
}
function chamCau(lang, f, t) {
  t = String(t || '').normalize('NFKC').slice(0, 400);
  if (lang === 'en') { const W = f.split(' '), A = [], id = [], B = chuAnh(t); W.forEach((w, i) => { for (const x of chuAnh(w)) { A.push(x); id.push(i); } }); const g = lcs(A, B), o = W.map(() => true); g.forEach((v, i) => { if (!v) o[id[i]] = false; }); return { ok: (g.every(Boolean) && A.length === B.length) || A.join('') === B.join(''), tu: W.map((w, i) => [w, '', o[i] || A.join('') === B.join('')]) }; }
  const W = catTu(f), chu = W.map(w => w[0].replace(DAU, '')), so = (P, x) => {   // P: mỗi từ là 1 chuỗi, x: cả câu người chơi gõ
    const A = [], id = []; P.forEach((p, i) => { for (const c of p) { A.push(c); id.push(i); } }); const B = [...x], g = lcs(A, B), o = P.map(() => true); g.forEach((v, i) => { if (!v) o[id[i]] = false; }); return { ok: g.every(Boolean) && A.length === B.length, o };
  };
  if (/[a-z]/i.test(t) && !/[a-z]/i.test(chu.join(''))) return { bp: 1 };      // phải dùng bàn phím tiếng Nhật / tiếng Trung
  const ta = s => s.replace(/[她它]/g, '他'), T = soHan(t).replace(DAU, ''); let k;       // nghe thì 他 她 它 giống hệt nhau nên chữ nào cũng được
  if (lang === 'zh') k = so(chu.map(ta), ta(T));
  else {                                             // Nhật: nghe nên không biết từ nào viết Kanji, vì vậy từng từ gõ Kanji hay Kana đều được
    const doc = W.map(w => suaKana(hira(w[1] || w[0]).replace(DAU, ''))); k = so(chu.map(hira), hira(T)); let y = T;
    if (!k.ok) { [...W].filter(w => w[1]).sort((p, q) => q[0].length - p[0].length).forEach(w => { y = y.split(w[0]).join(w[1]); }); const k2 = so(doc, suaKana(hira(y))); if (k2.ok || k2.o.filter(Boolean).length > k.o.filter(Boolean).length) k = k2; }
  }
  return { ok: k.ok, tu: W.map((w, i) => [w[0], w[1], k.o[i]]) };
}
const suaKana = s => s.replace(/じっ/g, 'じゅっ').replace(/ー/g, '').replace(/いう|ゆう/g, 'いう');
/* Hai từ có nghĩa trùng nhau (ví dụ cùng là "đẹp") thì không để chung trong 4 đáp án */
const yNghia = m => gon(m).replace(/\([^)]*\)/g, ' ').split(/[,;/]/).map(x => x.trim()).filter(Boolean);
const trungNghia = (a, b) => { const A = yNghia(a), B = yNghia(b); return !A.length || !B.length || A.some(x => B.includes(x)); };
/* Mã ngắn của 1 từ (không đổi khi thêm, bớt từ khác trong kho) */
const CS64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
function ma(w, m) { const cu = MACU.get(w + '|' + m); if (cu) return cu; let h = 2166136261; for (const c of w + '|' + m) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } h = (h ^ (h >>> 15)) >>> 0; let o = ''; for (let i = 0; i < 4; i++) { o += CS64[h & 63]; h >>>= 6; } return o; }
/* Câu ví dụ bỏ trống đúng chỗ của từ. Từ không có trong câu, có 2 lần, hoặc trong câu đã đổi dạng thì trả null */
function khuyet(lang, w, f) {
  if (!f) return null;
  if (lang === 'en') { const r = new RegExp('(^|[^\\w-])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\w-])', 'gi'); return (f.match(r) || []).length === 1 ? f.replace(r, '$1_____') : null; }
  const A = f.split(' ').filter(Boolean), co = A.map((x, i) => (x.replace(/\[[^\]]*\]$/, '') === w ? i : -1)).filter(i => i >= 0); if (co.length !== 1 || A.length < 3) return null; A[co[0]] = '＿＿＿'; return A.join(' ');
}
/* Tách câu thành các từ [chữ, cách đọc], bỏ dấu câu: dùng để xếp câu và chấm nói */
const boDauCau = w => w.replace(/[\s.,!?;:"“”。、，！？：；（）()「」『』…]/g, '');
const manhCau = (lang, f) => (lang === 'en' ? f.split(' ').map(x => [x.replace(/^["“(]+|[.,!?;:"”)]+$/g, ''), '']) : catTu(f)).filter(x => boDauCau(x[0]));
/* Chấm nói: từ nào của câu mẫu có trong câu máy nghe được, theo đúng thứ tự. M: các từ từ manhCau. -> { o: [1/0 từng từ], tl: tỉ lệ đúng 0..1 } */
function soNoi(lang, M, nghe) {
  const en = lang === 'en', chuan9 = s => { let x = s.normalize('NFKC').toLowerCase().replace(/’/g, "'"); if (en) return ' ' + x.replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ').trim() + ' '; x = x.replace(/10/g, '十').replace(/[0-9]/g, c => SOHAN[c]); return hira(boDauCau(x)); };
  const X = chuan9(nghe), so = X.length; let vt = 0, dai = 0, dung = 0; const o = M.map(([w, r]) => { const c = en ? [chuan9(w)] : [chuan9(w), r && lang === 'ja' ? chuan9(r) : ''].filter(Boolean), k = Math.max(1, boDauCau(w).length); dai += k; let tim = -1, n = 0; for (const y of c) { const i = X.indexOf(y, vt); if (i >= 0 && i - vt < Math.max(8, so * .5) && (tim < 0 || i < tim)) { tim = i; n = y.length; } } if (tim < 0) return 0; vt = tim + n - (en ? 1 : 0); dung += k; return 1; }); return { o, tl: dai ? dung / dai : 0 };
}
module.exports = { doc, ma, canGoi, coY, ganTrung, cungY, dungDoc, gon, kho, chamCau, catTu, cauTron, dung, nhac, trungNghia, romaji, gapRomaji, gapPinyin, khuyet, manhCau, soNoi };
