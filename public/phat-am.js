/* HỌC PHÁT ÂM TIẾNG TRUNG trước khi học từ: 9 bài ngắn. Mỗi bài: bấm nghe từng âm, so với tiếng Việt, rồi làm bài nghe chọn đúng âm.
 * Mỗi âm: [pinyin, phiên âm quốc tế, chữ để máy đọc, cách đọc của chữ, nghĩa, cách phát âm]. Bài nghe: [chữ để đọc, đáp án, các lựa chọn sai] */
window.PhatAm = (function () {
  'use strict';
  const N = window.__nha, { el, nut } = N, TR = window.TraTu, P = $('#thv');
  const BAI = [
    ['Bốn thanh điệu', 'Tiếng Trung có 4 thanh và 1 thanh nhẹ. Cùng một âm "ma", đổi thanh là đổi nghĩa.', [
      ['mā', '˥', '妈', 'mā', 'mẹ', 'Thanh 1: cao và đều, kéo dài như thanh ngang nhưng cao hơn.'], ['má', '˧˥', '麻', 'má', 'cây gai, tê', 'Thanh 2: đi lên, gần giống dấu sắc.'], ['mǎ', '˨˩˦', '马', 'mǎ', 'con ngựa', 'Thanh 3: xuống thấp rồi lên nhẹ, gần giống dấu hỏi.'], ['mà', '˥˩', '骂', 'mà', 'mắng', 'Thanh 4: rơi nhanh từ cao xuống thấp, dứt khoát như đang ra lệnh.'], ['ma', '', '吗', 'ma', 'không? (để hỏi)', 'Thanh nhẹ: đọc ngắn và nhẹ, không có dấu.']],
      [['妈', 'mā', 'má mǎ mà'], ['马', 'mǎ', 'mā má mà'], ['骂', 'mà', 'mā má mǎ'], ['麻', 'má', 'mā mǎ mà'], ['八', 'bā', 'bá bǎ bà'], ['大', 'dà', 'dā dá dǎ'], ['你', 'nǐ', 'nī ní nì'], ['十', 'shí', 'shī shǐ shì']]],
    ['Nguyên âm đơn', 'Sáu nguyên âm gốc, cộng với âm uốn lưỡi er.', [
      ['a', 'a', '八', 'bā', 'số tám', 'Như "a" tiếng Việt, mở to miệng.'], ['o', 'o', '我', 'wǒ', 'tôi', 'Tròn môi, gần như "ua" đọc nhanh thành "uô".'], ['e', 'ɤ', '喝', 'hē', 'uống', 'Như "ơ" nhưng lưỡi lùi về sau, gần "ưa".'], ['i', 'i', '一', 'yī', 'số một', 'Như "i" tiếng Việt. Đứng một mình thì viết là yi.'], ['u', 'u', '五', 'wǔ', 'số năm', 'Như "u" tiếng Việt. Đứng một mình thì viết là wu.'], ['ü', 'y', '鱼', 'yú', 'con cá', 'Nói "i" rồi chu tròn môi lại, giữ nguyên lưỡi. Gần "uy". Sau j, q, x, y thì viết là u.'], ['er', 'aɚ', '二', 'èr', 'số hai', 'Như "ơ" rồi cong đầu lưỡi lên.']],
      [['鱼', 'yú', 'yí wú é'], ['五', 'wǔ', 'yǔ yǐ wǒ'], ['一', 'yī', 'yū wū ē'], ['喝', 'hē', 'hā hū huā'], ['二', 'èr', 'è à ài'], ['我', 'wǒ', 'wǔ wǎ ě']]],
    ['b p m f', 'Khác nhau ở luồng hơi: b không bật hơi, p bật hơi mạnh. Đặt tờ giấy trước miệng, đọc p thì giấy phải bay.', [
      ['b', 'p', '爸爸', 'bàba', 'bố', 'Như "p" trong "đèn pin" đọc nhẹ, không bật hơi.'], ['p', 'pʰ', '朋友', 'péngyou', 'bạn bè', 'Như "p" nhưng bật hơi thật mạnh.'], ['m', 'm', '猫', 'māo', 'con mèo', 'Như "m" tiếng Việt.'], ['f', 'f', '饭', 'fàn', 'cơm', 'Như "ph" tiếng Việt.']],
      [['爸', 'bà', 'pà mà fà'], ['怕', 'pà', 'bà mà fà'], ['跑', 'pǎo', 'bǎo mǎo pāo'], ['饭', 'fàn', 'bàn pàn màn'], ['不', 'bù', 'pù mù fù'], ['猫', 'māo', 'bāo pāo máo']]],
    ['d t n l', 'Cũng là cặp không bật hơi và bật hơi: d và t.', [
      ['d', 't', '大', 'dà', 'to, lớn', 'Như "t" trong "ta", không phải "đ".'], ['t', 'tʰ', '他', 'tā', 'anh ấy', 'Như "th" tiếng Việt, bật hơi mạnh.'], ['n', 'n', '你', 'nǐ', 'bạn', 'Như "n" tiếng Việt.'], ['l', 'l', '来', 'lái', 'đến', 'Như "l" tiếng Việt.']],
      [['大', 'dà', 'tà nà là'], ['他', 'tā', 'dā nā lā'], ['你', 'nǐ', 'lǐ dǐ tǐ'], ['来', 'lái', 'nái dái tái'], ['听', 'tīng', 'dīng níng līng'], ['冷', 'lěng', 'něng děng téng']]],
    ['g k h', 'g không bật hơi, k bật hơi, h ma sát ở cổ họng.', [
      ['g', 'k', '哥哥', 'gēge', 'anh trai', 'Như "c" trong "cơ", không phải "g".'], ['k', 'kʰ', '看', 'kàn', 'xem, nhìn', 'Như "c" bật hơi mạnh, gần "kh" nhưng có tiếng bật.'], ['h', 'x', '好', 'hǎo', 'tốt', 'Giữa "h" và "kh" của tiếng Việt.']],
      [['看', 'kàn', 'gàn hàn kān'], ['好', 'hǎo', 'kǎo gǎo háo'], ['狗', 'gǒu', 'kǒu hǒu gòu'], ['口', 'kǒu', 'gǒu hǒu kòu'], ['喝', 'hē', 'gē kē hé'], ['哥', 'gē', 'kē hē gé']]],
    ['j q x', 'Mặt lưỡi áp lên vòm miệng, môi kéo sang hai bên như đang cười.', [
      ['j', 'tɕ', '家', 'jiā', 'nhà', 'Như "ch" tiếng Việt, không bật hơi.'], ['q', 'tɕʰ', '七', 'qī', 'số bảy', 'Như "ch" nhưng bật hơi mạnh.'], ['x', 'ɕ', '谢谢', 'xièxie', 'cảm ơn', 'Như "x" tiếng Việt đọc bẹt hơn, lưỡi nằm thấp.']],
      [['七', 'qī', 'jī xī qí'], ['九', 'jiǔ', 'qiǔ xiǔ jiù'], ['小', 'xiǎo', 'jiǎo qiǎo xiào'], ['家', 'jiā', 'qiā xiā jià'], ['去', 'qù', 'jù xù qú'], ['学', 'xué', 'jué qué xuě']]],
    ['zh ch sh r và z c s', 'Nhóm đầu cong lưỡi lên vòm miệng, nhóm sau để đầu lưỡi thẳng chạm răng.', [
      ['zh', 'ʈʂ', '中国', 'Zhōngguó', 'Trung Quốc', 'Như "tr" miền Nam, cong lưỡi, không bật hơi.'], ['ch', 'ʈʂʰ', '吃', 'chī', 'ăn', 'Như "tr" cong lưỡi và bật hơi mạnh.'], ['sh', 'ʂ', '是', 'shì', 'là', 'Như "s" cong lưỡi.'], ['r', 'ʐ', '人', 'rén', 'người', 'Như "r" cong lưỡi nhưng không rung.'], ['z', 'ts', '早', 'zǎo', 'sớm', 'Nói "t" và "x" dính liền nhau, không bật hơi.'], ['c', 'tsʰ', '菜', 'cài', 'món ăn, rau', 'Như "z" nhưng bật hơi mạnh, gần "tx" + hơi.'], ['s', 's', '三', 'sān', 'số ba', 'Như "x" tiếng Việt.']],
      [['吃', 'chī', 'zhī shī cī'], ['是', 'shì', 'sì chì zhì'], ['四', 'sì', 'shì cì zì'], ['菜', 'cài', 'zài sài chài'], ['人', 'rén', 'lén shén zhén'], ['早', 'zǎo', 'cǎo sǎo zhǎo'], ['中', 'zhōng', 'chōng zōng cōng']]],
    ['Vần ghép', 'Ghép các nguyên âm lại, hoặc thêm n, ng ở cuối. Vần có ng thì âm vang lên mũi.', [
      ['ai', 'ai', '爱', 'ài', 'yêu', 'Như "ai".'], ['ei', 'ei', '谁', 'shéi', 'ai', 'Như "ây".'], ['ao', 'au', '好', 'hǎo', 'tốt', 'Như "ao".'], ['ou', 'ou', '狗', 'gǒu', 'con chó', 'Như "âu".'], ['an', 'an', '三', 'sān', 'số ba', 'Như "an".'], ['en', 'ən', '很', 'hěn', 'rất', 'Như "ân".'], ['ang', 'aŋ', '忙', 'máng', 'bận', 'Như "ang".'], ['eng', 'ɤŋ', '冷', 'lěng', 'lạnh', 'Như "âng".'], ['ong', 'ʊŋ', '东西', 'dōngxi', 'đồ vật', 'Như "ung".'], ['ian', 'iɛn', '天', 'tiān', 'trời, ngày', 'Như "iên".'], ['uo', 'uo', '国', 'guó', 'nước, quốc gia', 'Như "ua" đọc thành "uô".'], ['ui', 'uei', '水', 'shuǐ', 'nước uống', 'Như "uây".']],
      [['忙', 'máng', 'mán méng mén'], ['冷', 'lěng', 'lěn lǎng lǎn'], ['狗', 'gǒu', 'gǎo guǒ gǎi'], ['水', 'shuǐ', 'shuǒ shéi shǎi'], ['天', 'tiān', 'tīng tāng tān'], ['国', 'guó', 'gǒu gú guí'], ['爱', 'ài', 'èi ào àn']]],
    ['Khi các thanh đứng cạnh nhau', 'Nói liền nhau thì một vài thanh tự đổi cho dễ đọc. Pinyin vẫn viết như cũ, chỉ cách đọc thay đổi.', [
      ['3 + 3', 'ní hǎo', '你好', 'nǐ hǎo', 'xin chào', 'Hai thanh 3 đứng cạnh nhau: thanh 3 đầu đọc thành thanh 2.'], ['不 + 4', 'bú shì', '不是', 'bù shì', 'không phải', '不 đứng trước thanh 4 thì đọc là bú.'], ['一 + 4', 'yí gè', '一个', 'yī gè', 'một cái', '一 đứng trước thanh 4 thì đọc là yí.'], ['一 + 1, 2, 3', 'yì tiān', '一天', 'yī tiān', 'một ngày', '一 đứng trước thanh 1, 2, 3 thì đọc là yì.'], ['3 + thanh khác', 'lǎoshī', '老师', 'lǎoshī', 'thầy cô', 'Thanh 3 đứng trước thanh khác: chỉ xuống thấp, không lên lại.']],
      [['你好', 'ní hǎo', 'nǐ hào|nì hǎo|nī hǎo'], ['不是', 'bú shì', 'bū shì|bǔ shì|bú shī'], ['一个', 'yí gè', 'yī gè|yǐ gè|yí gē'], ['一天', 'yì tiān', 'yí tiān|yǐ tiān|yì tián'], ['老师', 'lǎoshī', 'láoshī|làoshī|lǎoshì']]]
  ];
  const xao = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let R = null; const lamOn = b => { document.body.classList.toggle('danglam', b); $('#thtab').hidden = $('#thng').hidden = b; };
  const doc = (s, cham) => docTu({ s, w: s, lang: 'zh', on: 1, khong: () => { const e = $('#paloi'); if (e) e.textContent = 'Máy này chưa có giọng đọc tiếng Trung. Vào cài đặt máy, mục Chuyển văn bản thành giọng nói, tải thêm giọng tiếng Trung.'; } }, cham);
  function dau(t, i, n) { P.textContent = ''; $('#thdb').textContent = ''; $('#tht').textContent = 'Phát âm'; const m = el('div', 'meta'), b = el('div', 'pbar'), x = el('i'); m.append(el('span', '', 'Bài ' + (R.i + 1) + ' / ' + BAI.length), el('span', '', t)); x.style.width = i / n * 100 + '%'; b.append(x); P.append(m, b); scrollTo(0, 0); }
  function hoc(i, xong) {
    R = { i, xong, d: 0 }; lamOn(true); const [t, mo, A] = BAI[i]; dau('Nghe từng âm', 0, 1); P.append(el('h2', '', t), el('p', '', mo)); const o = el('div', 'pads'); P.append(o);
    for (const [py, ipa, chu, pyc, nghia, cach] of A) { const d = el('div', 'pa1'), a = el('b', '', py), c = el('p', 'pavd'), z = el('b', '', chu), k = el('div', 'pahang'); z.lang = 'zh'; a.lang = 'zh-Latn'; k.append(a); if (ipa) k.append(el('span', 'doc', '[' + ipa + ']')); k.append(nut('Chậm', false, () => doc(chu, .45), 'chu'), TR.nutNghe(chu, 'zh')); c.append(z, ' ' + pyc + ', ' + nghia); d.append(k, el('p', '', cach), c); o.append(d); }
    const l = el('p', 'loi', ''); l.id = 'paloi'; const h = el('div', 'hang'); h.append(nut('Làm bài nghe', false, () => { R.q = xao(BAI[i][3]).slice(0, 6); R.n = 0; hoi(); }, 'nut chinh'), nut('Về Hôm nay', false, thoat, 'nut')); P.append(l, h);
  }
  function hoi() {
    if (!R) return; if (R.n >= R.q.length) return ket(); const [chu, dung, sai] = R.q[R.n]; dau('Câu ' + (R.n + 1) + ' / ' + R.q.length, R.n, R.q.length); const O = el('div', 'thq'), a = el('div', 'hang giua'), o = el('div', 'opts'); let khoa = false; O.append(el('h2', '', 'Nghe rồi chọn đúng âm'));
    a.append(nut('Nghe', false, () => doc(chu), 'nut chinh'), nut('Nghe chậm', false, () => doc(chu, .45), 'nut')); O.append(a);
    xao([dung, ...sai.split(sai.includes('|') ? '|' : ' ')]).forEach((x, i) => { const b = el('button', 'opt'); b.type = 'button'; const s = el('span', '', x); s.lang = 'zh-Latn'; b.append(el('b', '', i + 1), s); b.onclick = () => {
      if (khoa) return; khoa = true; const ok = x === dung; if (ok && !R.q[R.n].lai) R.d++; if (!ok) { const l = [chu, dung, sai]; l.lai = 1; if (!R.q[R.n].lai) R.q.push(l); } (ok ? SFX.ok : SFX.bad)(); [...o.children].forEach(y => { if (y.lastChild.textContent === dung) y.classList.add('ok'); else if (y === b) y.classList.add('no'); y.disabled = true; });
      const r = el('div', 'thkq ' + (ok ? 'dung' : 'sai')), z = el('div', 'thchu'), c = el('b', '', chu), k = el('div', 'hang'), t = nut('Tiếp', false, () => { R.n++; hoi(); }, 'nut chinh'); c.lang = 'zh'; z.append(c, el('span', '', dung)); r.append(el('b', '', ok ? 'Đúng rồi' : 'Bạn chọn ' + x + ', đáp án là ' + dung), z); k.append(t, nut('Nghe lại', false, () => doc(chu, .6), 'nut')); r.append(k); P.append(r); t.focus({ preventScroll: true }); r.scrollIntoView({ block: 'nearest' }); doc(chu);
    }; o.append(b); }); const l = el('p', 'loi', ''); l.id = 'paloi'; O.append(o, l, nut('Bỏ qua bài nghe', false, ket, 'chu')); P.append(O); setTimeout(() => { if (R && !khoa) doc(chu); }, 350);
  }
  function ket() {
    const i = R.i, tong = Math.min(6, BAI[i][3].length); if (R.xong) R.xong(i); dau('Xong', 1, 1); const o = el('div', 'thuong'); o.append(el('div', 'big2', R.d + ' / ' + tong), el('p', '', 'câu nghe đúng ngay lần đầu'), el('p', '', i + 1 < BAI.length ? 'Bài sau: ' + BAI[i + 1][0] : 'Bạn đã học hết phần phát âm. Giờ học từ mới sẽ dễ hơn nhiều.')); const h = el('div', 'hang giua'), x = R.xong; if (i + 1 < BAI.length) h.append(nut('Học bài tiếp', false, () => hoc(i + 1, x), 'nut chinh')); h.append(nut('Về Hôm nay', false, thoat, i + 1 < BAI.length ? 'nut' : 'nut chinh')); P.append(o, h);
  }
  function thoat() { R = null; lamOn(false); window.__th.ve('nay'); scrollTo(0, 0); }
  $('#thve').addEventListener('click', () => { if (R) { R = null; lamOn(false); } }, true);
  return { SO: BAI.length, ten: i => BAI[i][0], hoc };
})();
