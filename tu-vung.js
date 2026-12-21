/* Kho từ theo cấp độ và bài học (data/hoc/*.txt), và cách chấm từ người chơi gõ.
 * Mỗi file: dòng "# Bài 1: Chủ đề", rồi mỗi dòng "từ<TAB>cách đọc<TAB>nghĩa[<TAB>chữ đưa cho máy đọc]".
 * Cách đọc: Hiragana/Katakana (Nhật), pinyin (Trung), phiên âm (Anh). Cột 4 chỉ có khi chữ Hán nhiều âm và máy hay đọc sai. */
'use strict';
const TEN = {
  'en-t1': ['TOEIC 1', 'Cơ bản'], 'en-t2': ['TOEIC 2', 'Dễ'], 'en-t3': ['TOEIC 3', 'Trung bình'], 'en-t4': ['TOEIC 4', 'Khá'], 'en-t5': ['TOEIC 5', 'Khó'], 'en-t6': ['TOEIC 6', 'Chuyên đề công việc'],
  'zh-1': ['HSK 1', 'Mới bắt đầu'], 'zh-2': ['HSK 2', 'Sơ cấp'], 'zh-3': ['HSK 3', 'Sơ trung cấp'], 'zh-4': ['HSK 4', 'Trung cấp'], 'zh-5': ['HSK 5', 'Trung cao cấp'], 'zh-6': ['HSK 6', 'Cao cấp'],
  'ja-n5': ['N5', 'Mới bắt đầu'], 'ja-n4': ['N4', 'Sơ cấp'], 'ja-n3': ['N3', 'Trung cấp'], 'ja-n2': ['N2', 'Trung cao cấp'], 'ja-n1': ['N1', 'Cao cấp']
};
function doc(text) {                                 // -> [{t:'Chủ đề', w:[[từ, cách đọc, nghĩa, chữ để đọc]]}]
  const B = [];
  for (const l of String(text).replace(/^\uFEFF/, '').split(/\r?\n/)) {
    if (l[0] === '#') { B.push({ t: l.replace(/^#\s*(Bài\s*\d+\s*:\s*)?/, '').trim(), w: [] }); continue; }
    const p = l.split('\t'); if (p.length < 3 || !p[0] || !p[2]) continue; if (!B.length) B.push({ t: 'Từ vựng', w: [] }); B[B.length - 1].w.push(p);
  }
  return B.filter(b => b.w.length);
}
function kho(files) {                                // files: {'ja-n5.txt': nội dung}; chỉ đọc khi cần, nhớ lại
  const nho = {}, F = k => files[k + '.txt'], K = Object.keys(TEN).filter(F); let ml = null;
  const lay = k => (nho[k] = nho[k] || (F(k) ? doc(F(k)) : null));
  return { co: k => K.includes(k), lay, mucLuc: () => (ml = ml || K.map(k => ({ k, ten: TEN[k][0], ghi: TEN[k][1], bai: lay(k).map(b => [b.t, b.w.length]) }))) };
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
function dung(q, t) {                                // t: chữ người chơi gõ
  const a = gon(t).slice(0, 60); if (!a) return false; if (a === gon(q.w)) return true;
  if (q.lang === 'zh') { if (/[\u4e00-\u9fff]/.test(a)) return a.replace(/ /g, '') === gon(q.w).replace(/ /g, ''); return gapPinyin(a) !== '' && gapPinyin(a) === gapPinyin(q.r); }
  if (q.lang === 'ja') {
    const k = q.r || q.w, h = hira(a.replace(/[\s～~]/g, '')); if (h === hira(k)) return true; if (/[\u4e00-\u9fff]/.test(a)) return false;
    const x = gapRomaji(/[ぁ-ゖ]/.test(h) ? romaji(h) : a), y = gapRomaji(romaji(k)); return x !== '' && (x === y || (/は$/.test(k) && x === y.replace(/ha$/, 'wa')));
  }
  return false;
}
/* Hai từ có nghĩa trùng nhau (ví dụ cùng là "đẹp") thì không để chung trong 4 đáp án */
const yNghia = m => gon(m).replace(/\([^)]*\)/g, ' ').split(/[,;/]/).map(x => x.trim()).filter(Boolean);
const trungNghia = (a, b) => { const A = yNghia(a), B = yNghia(b); return !A.length || !B.length || A.some(x => B.includes(x)); };
module.exports = { kho, dung, trungNghia, romaji, gapRomaji, gapPinyin };
