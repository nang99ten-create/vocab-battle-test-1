/* Học qua biển ngoài phố và phiếu công việc của tổ bảo trì. */
window.NhatDien = (() => {
  const thang = [31,28,31,30,31,30,31,31,30,31,30,31];
  function lich(n) {
    let d = (n-1)%365+1, m = 0;
    while (d > thang[m]) d -= thang[m++];
    return { d, m:m+1, mua: ['dong','xuan','ha','thu','dong'][Math.floor((m+1)/3)] };
  }
  const bien = {
    mart:'Siêu thị Hinata', ramen:'Quán mì ramen Gen', sach:'Hiệu sách Sakura',
    toc:'Tiệm cắt tóc Yamato', cafe:'Quán cà phê Komorebi', buu:'Bưu điện Hinata',
    thuoc:'Nhà thuốc Midori', hoa:'Tiệm hoa Sumire', game:'Khu trò chơi Popo',
    rau:'Hàng rau quả Maruyama', ca:'Cửa hàng cá tươi Maruhachi', banh:'Lò bánh mì Komugi',
    nhau:'Quán nhậu Hotaru', tam:'Nhà tắm công cộng Hinata', koban:'Bốt cảnh sát',
    ao:'Cửa hàng quần áo Aoi', tram:'Cửa hàng đồng giá 100 yên Pokke',
    sushi:'Quán sushi Nami', nganhang:'Ngân hàng Hinata', ga:'Ga Hinata'
  };
  const chuBien = {
    mart:['マート','まーと','siêu thị'], ramen:['らーめん','らーめん','mì ramen'], sach:['書店','しょてん','hiệu sách'],
    toc:['理容','りよう','cắt tóc nam'], cafe:['喫茶','きっさ','dịch vụ trà, cà phê'], buu:['郵便局','ゆうびんきょく','bưu điện'],
    thuoc:['薬局','やっきょく','nhà thuốc'], hoa:['花屋','はなや','tiệm hoa'], game:['ゲームセンター','げーむせんたー','khu trò chơi'],
    rau:['八百屋','やおや','cửa hàng rau quả'], ca:['鮮魚','せんぎょ','cá tươi'], banh:['パン工房','ぱんこうぼう','lò bánh mì'],
    nhau:['居酒屋','いざかや','quán nhậu'], tam:['湯','ゆ','nước nóng, nhà tắm'], koban:['交番','こうばん','bốt cảnh sát'],
    ao:['洋服','ようふく','quần áo kiểu Tây'], tram:['百円ショップ','ひゃくえんしょっぷ','cửa hàng đồng giá 100 yên'],
    sushi:['すし処','すしどころ','quán sushi'], nganhang:['銀行','ぎんこう','ngân hàng'], ga:['駅','えき','nhà ga']
  };
  // Từ chính, cách đọc, nghĩa, phiếu, lời đồng nghiệp, nghĩa, phản hồi đúng, nghĩa, nhầm lẫn.
  const ca = [
    ['停電','ていでん','mất điện','計画停電　午後二時から三時まで','停電は何時からですか。','Mấy giờ bắt đầu cắt điện?','午後二時からです。','Từ hai giờ chiều.','午後三時からです。','Từ ba giờ chiều.','三時 là lúc có điện trở lại.'],
    ['点検','てんけん','kiểm tra định kỳ','照明点検　場所：二階の廊下','今日はどこの照明を点検しますか。','Hôm nay kiểm tra đèn ở đâu?','二階の廊下です。','Hành lang tầng hai.','一階の廊下です。','Hành lang tầng một.','二階 là tầng hai.'],
    ['異音','いおん','tiếng động bất thường','モーターから異音あり','何か気になることはありますか。','Có điều gì đáng chú ý không?','モーターから変な音がします。','Động cơ phát ra tiếng lạ.','特にありません。','Không có gì đặc biệt.','異音あり nghĩa là đã ghi nhận âm thanh lạ.'],
    ['配電盤','はいでんばん','tủ phân phối điện','配電盤の前に荷物を置かないでください','この箱、ここに置いてもいいですか。','Để hộp này ở đây được không?','通路を空けてください。','Vui lòng để lối đi thông thoáng.','はい、ここで大丈夫です。','Vâng, ở đây được.','置かないでください là yêu cầu không đặt đồ.'],
    ['交換','こうかん','thay thế','部品交換は明日に延期','今日、部品を交換しますか。','Hôm nay có thay linh kiện không?','明日に延期になりました。','Đã hoãn sang ngày mai.','もう終わりました。','Đã xong rồi.','延期 là hoãn lại.'],
    ['漏電','ろうでん','rò điện','漏電の疑い　立入禁止','中に入れますか。','Vào trong được không?','今は入れません。','Hiện giờ không vào được.','どうぞ、お入りください。','Xin mời vào.','立入禁止 là cấm vào.'],
    ['図面','ずめん','bản vẽ kỹ thuật','図面は最新版を使用','どの図面を使いますか。','Dùng bản vẽ nào?','最新版を使います。','Tôi dùng bản mới nhất.','古い方を使います。','Tôi dùng bản cũ.','最新版 là bản cập nhật mới nhất.'],
    ['在庫','ざいこ','hàng tồn kho','予備のヒューズ　在庫なし','予備はまだありますか。','Còn cầu chì dự phòng không?','いいえ、発注が必要です。','Không, cần đặt hàng.','はい、まだあります。','Vâng, vẫn còn.','なし nghĩa là không có.'],
    ['故障','こしょう','hỏng hóc','エレベーター故障中','上の階にはどうやって行きますか。','Lên tầng trên bằng cách nào?','階段を使います。','Tôi đi cầu thang bộ.','エレベーターを使います。','Tôi đi thang máy.','故障中 nghĩa là đang hỏng.'],
    ['報告書','ほうこくしょ','báo cáo','報告書の提出期限　金曜日','提出はいつまでですか。','Hạn nộp là khi nào?','金曜日までです。','Hạn là thứ Sáu.','月曜日までです。','Hạn là thứ Hai.','金曜日 là thứ Sáu.'],
    ['復旧','ふっきゅう','khôi phục hoạt động','電源復旧　動作確認中','今の状況を教えてください。','Cho tôi biết tình hình hiện tại.','電源は復旧しました。','Đã có điện trở lại.','まだ停電中です。','Vẫn đang mất điện.','復旧 nghĩa là đã khôi phục.'],
    ['引き継ぎ','ひきつぎ','bàn giao','夜勤への引き継ぎ　午後五時','次は誰に伝えますか。','Tiếp theo thông báo cho ai?','夜勤の担当者です。','Người phụ trách ca đêm.','お客様です。','Khách hàng.','夜勤 là ca đêm.']
  ];
  const tu = ca.map(a=>a.slice(0,3)).concat([
    ['特に','とくに','đặc biệt'],['箱','はこ','hộp'],['置いて','おいて','đặt, để'],['空けて','あけて','chừa trống'],
    ['入れますか','はいれますか','có vào được không'],['入れません','はいれません','không vào được'],['お入りください','おはいりください','xin mời vào'],
    ['使います','つかいます','sử dụng'],['階','かい','tầng'],['提出','ていしゅつ','nộp'],['いつまで','いつまで','đến khi nào'],['伝えます','つたえます','truyền đạt'],
    ['電気技術者','でんきぎじゅつしゃ','kỹ sư điện'],['計画','けいかく','kế hoạch'],['午後','ごご','buổi chiều'],
    ['二時','にじ','hai giờ'],['三時','さんじ','ba giờ'],['五時','ごじ','năm giờ'],['照明','しょうめい','chiếu sáng'],['場所','ばしょ','địa điểm'],
    ['廊下','ろうか','hành lang'],['二階','にかい','tầng hai'],['モーター','モーター','động cơ'],['荷物','にもつ','đồ đạc'],
    ['通路','つうろ','lối đi'],['部品','ぶひん','linh kiện'],['延期','えんき','hoãn lại'],['疑い','うたがい','nghi ngờ'],
    ['立入禁止','たちいりきんし','cấm vào'],['最新版','さいしんばん','bản mới nhất'],['使用','しよう','sử dụng'],
    ['予備','よび','dự phòng'],['ヒューズ','ヒューズ','cầu chì'],['発注','はっちゅう','đặt hàng'],['故障中','こしょうちゅう','đang hỏng'],
    ['エレベーター','エレベーター','thang máy'],['階段','かいだん','cầu thang bộ'],['提出期限','ていしゅつきげん','hạn nộp'],
    ['電源','でんげん','nguồn điện'],['動作確認中','どうさかくにんちゅう','đang kiểm tra hoạt động'],['夜勤','やきん','ca đêm'],
    ['担当者','たんとうしゃ','người phụ trách'],['状況','じょうきょう','tình hình'],['置かないでください','おかないでください','xin đừng đặt'],
    ['金曜日','きんようび','thứ Sáu'],['明日','あした','ngày mai'],['前','まえ','phía trước'],['なし','なし','không có'],['あり','あり','có']
  ]).concat(Object.values(chuBien)).sort((a,b)=>b[0].length-a[0].length);
  function gan(T) {
    const nam=window.NhatNam;
    if(nam){
      nam.diem.forEach(([id,,,,,title,r,n],i)=>{bien[id]=title;chuBien[id]=[nam.tu[i],r,n];tu.push(chuBien[id]);});
      tu.push(...nam.cum);
      for(const q of nam.tuan) tu.push(q.slice(1,4));
      tu.sort((a,b)=>b[0].length-a[0].length);
    }
    const old = T.cat, map = new Map();
    for (const [w,r,n] of tu) {
      let i = T.T.findIndex(t=>t.w===w && t.r===r && t.n===n);
      if(i<0) i=T.T.push({w,r,n})-1;
      map.set(w,i);
    }
    // Chỉ thay cách tách từ cho câu nghề nghiệp. Giữ nguyên dữ liệu sinh sẵn.
    const cau = new Set(ca.flatMap(a=>[a[3],a[4],a[6],a[8]]));
    if(nam)for(const q of nam.tuan){cau.add(q[5]);cau.add(q[7]);}
    T.cat = (s,ranh,ten) => {
      if(!cau.has(s)) return old(s,ranh,ten);
      let i=0, start=0, out=[];
      const flush=()=>{ if(start<i) out.push(...old(s.slice(start,i),null,ten)); };
      while(i<s.length){
        const t=tu.find(([w])=>s.startsWith(w,i));
        if(!t){ i++; continue; }
        flush(); const w=t[0]; out.push([w.length,map.get(w),-1]); i+=w.length; start=i;
      }
      flush(); return out;
    };
  }
  return { lich,bien,chuBien,ca,gan };
})();
