/* Sửa cách đọc (pinyin, hiragana) bị máy gán sai theo ngữ cảnh. Chạy sau khi dựng câu mới: node tools/xay-hoc/sua-doc.cjs
 * Mỗi luật: [chữ, cách đọc đúng, trước (chữ đứng ngay trước), sau (chữ đứng ngay sau)]; trước và sau là biểu thức chính quy trên chữ trơn, bỏ trống là không xét.
 * Luật áp cho đúng một ô "chữ[cách đọc]". bai-moi.cjs cũng gọi hàm sua() cho câu mới. */
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '../../');
const ZH = `的|de ;; 了|le|[低明绍映道动一原述]$|^[事。当电件地国] ;; 得|de|[大慢]$|^多 ;; 得|dé|却$|^出
得|děi|[就店了门厅修水]，?$|^[乘排充找提绕抓] ;; 得|děi|餐厅$ ;; 得|děi|[你我这]$|^[注查看给] ;; 得|děi|，$|^[充找绕抓]
和|hé|饮用水$ ;; 只|zhǐ||^[想不说抄觉迁] ;; 地|de|(渐渐|短暂)$ ;; 为|wéi|此大$ ;; 为|wéi|(任命|他|提拔|周期约|评选|先干|被选)$|^(部门|人正|英雄|二十|最佳|敬|班长)
长|cháng|[很太更米尺]$ ;; 长|cháng||^(一米|时间) ;; 长|cháng|尺$ ;; 长|zhǎng|(妹妹|孙子|局|孩子)$
种|zhòng|(阳台上|两岸|北方|南方|院子里|爷爷)$ ;; 当|dàng||^(古董|借口|真。|我没说) ;; 重|zhòng|太$ ;; 重|chóng|默默$|^算
场|chǎng||^(比赛|漂亮|免费|排球|关于|演出) ;; 场|cháng|[一这]$|^(火灾|可怕|生活|大病)
处|chù|(此|住|高)$ ;; 倒|dǎo|[摔晕]$ ;; 假|jià|(请一个月的|请一个星期的|请三天的|请一天|请两天|批了我的)$ ;; 待|dāi||^(两个|三天|一个|几|一会儿) ;; 待|dài|[有管]$
落|là|被$|^在后面 ;; 干|gān|得$|^干净 ;; 空|kòng|会$|^一块 ;; 量|liàng|丝$ ;; 背|bèi|硬$ ;; 系|xì|我$|^的学生 ;; 切|qiē|刀$ ;; 切|qiē|经常$|^到手 ;; 喷|pēn ;; 脏|zāng|有点儿$ ;; 薄|bó|一层$|^雾
过|guo|([你去见看作]|当)$|^(中国|三次|他。|他|好几遍|。|两次|老师) ;; 一家|yìjiā ;; 一杯|yìbēi ;; 一次|yícì ;; 一对|yíduì ;; 不太好|bútàihǎo ;; 过不去|guòbúqù ;; 不在|búzài ;; 第一|dì-yī ;; 十一|shíyī
早点儿|zǎodiǎnr ;; 玩儿|wánr ;; 学生|xuésheng ;; 精神|jīngshen ;; 抽屉|chōuti ;; 做生意|zuòshēngyi ;; 不见得|bújiàndé ;; 报酬|bàochou ;; 处在|chǔzài||^破产 ;; 首尔|Shǒu'ěr ;; 北京|Běijīng ;; 长城|Chángchéng ;; 春节|Chūnjié ;; 英语|Yīngyǔ ;; 一天|yìtiān ;; 画儿|huàr ;; 小学生|xiǎoxuésheng ;; 大学生|dàxuésheng ;; 广州|Guǎngzhōu ;; 小白|Xiǎobái ;; 第一名|dì-yīmíng ;; 十二月|shí'èryuè`;
const JA = `四時|よじ ;; 三日目|みっかめ ;; 十日|とおか ;; 一階|いっかい ;; 台|だい||^の上 ;; 三十分間|さんじゅっぷんかん ;; 端|はな||^から要 ;; 深々|ふかぶか ;; 金|きん||^(を施|継) ;; 放っておけば|ほうっておけば ;; 止めて|やめて|友達に$ ;; 御礼|おんれい ;; 五日付|いつかづけ ;; 一袋|ひとふくろ ;; 二〇〇〇年|にせんねん ;; 一九〇一年|せんきゅうひゃくいちねん ;; 一九二〇年代|せんきゅうひゃくにじゅうねんだい
十分|じゅっぷん||^遅れ ;; 方|かた|(出し|描き|覚え|作り)$ ;; 間|あいだ|ている$ ;; 七時|しちじ ;; 九時|くじ ;; 十歳|じゅっさい ;; 毎月|まいつき ;; 一日|ついたち|月$ ;; 金|きん|沈黙は$ ;; 金|かね|(方法で|手元に|競馬に|汚らわしい|彼は)$ ;; 金|かね||^(のために|を悉く)
方|かた||^(もいらっしゃ|はいますか|が浅い|だった。|はこの学校|ならどう|です。) ;; 十分|じゅうぶん||^足りる ;; 十分|じゅっぷん||^(ほど蒸す|前に来て)
主|おも|つの$|^な ;; 的|まと|(注目の|矢が)$ ;; 角|かど|(机は|あの)$ ;; 市場|いちば||^で魚 ;; 市場|しじょう||^の変化 ;; 後|あと||^(で、|、湖) ;; 他|ほか||^の ;; 開いた|あいた|ひとりでに$ ;; 開く|あく|「$|^」は自動詞 ;; 何|なん||^(て言|曜日) ;; 四十分|よんじゅっぷん ;; パン屋|パンや ;; ビニール袋|ビニールぶくろ`;
const cat = s => { const o = ['']; let d = 0; for (const c of s) { if (c === '(') d++; if (c === ')') d--; if (c === '|' && !d) o.push(''); else o[o.length - 1] += c; } return o; };   // dấu | nằm trong ngoặc là của biểu thức
const doc = s => s.split(/\n| ;; /).filter(x => x.trim()).map(x => { const [w, to, t, sau] = cat(x.trim()).map((y, i) => (i < 2 ? y.trim() : y)); return { w, to, t: t && t.trim() ? RegExp(t) : null, sau: sau && sau.trim() ? RegExp(sau) : null }; });
const LUAT = { zh: doc(ZH), ja: doc(JA) }, bo = s => s.replace(/\[[^\]]*\]/g, '').replace(/ /g, '');
function sua(l, s) {
  const L = LUAT[l]; if (!L || !s.includes('[')) return s;
  s = s.replace(/([^\s\[\]]+)\[([^\]]+)\]/g, (m, w, r, i) => { let k = r; const t = bo(s.slice(0, i)), q = bo(s.slice(i + m.length)); for (const x of L) if (x.w === w && (!x.t || x.t.test(t)) && (!x.sau || x.sau.test(q))) k = x.to; return k === r ? m : w + '[' + k + ']'; });
  if (l === 'zh') s = s.replace(/星期\[xīngqī\] 天才\[tiāncái\]/g, '星期天[xīngqītiān] 才[cái]');
  return l === 'zh' ? s.replace(/之[^\s]* 处在\[chǔzài\] 哪里/, m => m.replace('处在[chǔzài]', '处[chù] 在[zài]')) : s;
}
module.exports = sua;
if (require.main === module) {
  let n = 0; const in9 = process.argv.includes('--xem'), di = (l, o) => { for (const k in o) { if (typeof o[k] === 'string') { const m = sua(l, o[k]); if (m !== o[k]) { n++; if (in9) console.log(o[k] + '\n  > ' + m); o[k] = m; } } else if (o[k] && typeof o[k] === 'object') di(l, o[k]); } };
  for (const f of fs.readdirSync(R + 'public/hoc')) { const l = (f.match(/(?:^|-)(ja|zh)(?=-|\.)/) || [])[1]; if (!l || /^(nghia|am-|tim)/.test(f)) continue; const D = JSON.parse(fs.readFileSync(R + 'public/hoc/' + f)); di(l, D); if (!in9) fs.writeFileSync(R + 'public/hoc/' + f, JSON.stringify(D)); }
  for (const d of ['truyen', 'hoi-thoai', 'ngu-phap', 'on-tap', 'giao-tiep']) if (fs.existsSync(R + 'data/' + d)) for (const f of fs.readdirSync(R + 'data/' + d)) { const l = (f.match(/^(ja|zh)/) || [])[1]; if (!l || !f.endsWith('.txt')) continue; const s = fs.readFileSync(R + 'data/' + d + '/' + f, 'utf8').split('\n').map(x => x.split('|').map(y => sua(l, y)).join('|')).join('\n'); if (!in9) fs.writeFileSync(R + 'data/' + d + '/' + f, s); }
  console.log('sửa', n, 'câu');
}
