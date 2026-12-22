// tách từ câu tiếng Nhật -> câu kèm cách đọc theo kiểu của game + dạng gốc từng cụm
const fs=require('fs'),K=require('/tmp/unrar/node_modules/kuromoji');
const hira=s=>s.replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)),KJ=/[\u4e00-\u9fff々]/;
module.exports=()=>new Promise(ok=>K.builder({dicPath:'/tmp/unrar/node_modules/kuromoji/dict'}).build((e,T)=>{ok(s=>{
  const t=T.tokenize(s.normalize('NFKC').replace(/ /g,'')),o=[];
  for(const x of t){const p=o[o.length-1],r=hira(x.reading&&x.reading!=='*'?x.reading:x.surface_form),noi=p&&p.v&&(x.pos==='助動詞'&&!(x.basic_form==='です'&&p.pos==='名詞')||(x.pos==='助詞'&&/^(て|で|たり|ば|ちゃ|じゃ)$/.test(x.surface_form)&&x.pos_detail_1==='接続助詞')||(x.pos==='動詞'&&/接尾|非自立/.test(x.pos_detail_1))||(x.pos==='形容詞'&&x.pos_detail_1==='非自立'));
    if(noi){p.s+=x.surface_form;p.r+=r;p.duoi.push(x.basic_form||x.surface_form);continue}
    // số + trợ số từ, tiền tố お/ご + danh từ: gộp
    if(p&&p.pd==='接頭詞'&&x.pos==='名詞'){p.s+=x.surface_form;p.r+=r;p.b=p.s;p.pd=x.pos;p.pos=x.pos;continue}
    if(p&&p.so&&x.pos==='名詞'&&(x.pos_detail_1==='数'||x.pos_detail_2==='助数詞')){p.s+=x.surface_form;p.r+=r;p.b=p.s;p.so=x.pos_detail_1==='数';continue}
    if(p&&p.pos==='名詞'&&x.pos==='名詞'&&x.pos_detail_1==='接尾'&&x.pos_detail_2!=='人名'&&x.surface_form.length===1&&KJ.test(x.surface_form)){p.s+=x.surface_form;p.r+=r;p.b=p.s;continue}
    o.push({s:x.surface_form,r,b:x.basic_form&&x.basic_form!=='*'?x.basic_form:x.surface_form,pos:x.pos,pd:x.pos,v:/動詞|形容詞/.test(x.pos)&&x.pos!=='助動詞',so:x.pos_detail_1==='数',duoi:[]})}
  return o.map(x=>({s:x.s,r:KJ.test(x.s)?x.r:'',b:x.b,pos:x.pos,duoi:x.duoi}))})}));
