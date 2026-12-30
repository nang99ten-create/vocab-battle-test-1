/* Năm đầu tại Hinata. Mỗi tuần một chuyện, diễn biến theo ngày trong sổ tay. */
window.NhatNam=(()=>{
  const diem=[
    ['dien',128,-10,0,'ひなた電設','Công ty điện','でんせつ','lắp đặt điện','#205371'],
    ['kho',180,-12,0,'東資材倉庫','Kho vật tư','そうこ','nhà kho','#735741'],
    ['uy',129,12,Math.PI,'市役所東出張所','Hành chính','しゅっちょうじょ','văn phòng chi nhánh','#306155'],
    ['kham',180,9,Math.PI,'東口クリニック','Phòng khám','くりにっく','phòng khám','#277b84'],
    ['hoi',129,61,0,'東公民館','Nhà văn hóa','こうみんかん','nhà văn hóa','#8b4535'],
    ['vien',180,62,0,'ひなた図書館','Thư viện','としょかん','thư viện','#35435d']
  ];
  const tu=['電設','倉庫','出張所','クリニック','公民館','図書館'];
  const chuong=['Chìa khóa phòng trọ','Ca trực mùa lạnh','Chuyển nhà cuối năm tài chính','Đồng nghiệp mới','Tuần lễ vàng','Mùa mưa','Đèn hội Tanabata','Những ngày nghỉ Obon','Sau cơn bão','Con phố mở cửa lại','Đón mùa lạnh','Chuyến tàu cuối năm'];
  // Nơi nhận, từ, cách đọc, nghĩa, tình huống, câu nghe, bản dịch, câu đáp, bản dịch.
  const tuan=`
uy|転入届|てんにゅうとどけ|tờ khai chuyển đến|Vừa nhận chìa khóa, Hùng tới quầy cư trú. Máy lấy số đã hết giấy.|転入届はお持ちですか。|Anh có mang tờ khai chuyển đến không?|はい、こちらです。|Vâng, đây ạ.
dien|社員証|しゃいんしょう|thẻ nhân viên|Ngày đầu đến công ty, cổng từ không mở. Chị lễ tân gọi Hùng lại.|社員証、もう受け取りましたか。|Anh đã nhận thẻ nhân viên chưa?|いえ、まだなんです。|Dạ, tôi chưa nhận.
hoi|回覧板|かいらんばん|sổ thông báo chuyền tay|Trước cửa phòng có một bìa kẹp. Bác hàng xóm chỉ vào danh sách trên bìa.|回覧板、次はお隣にお願いします。|Đọc xong nhờ cháu chuyển sổ thông báo sang nhà bên nhé.|読んだら持っていきます。|Đọc xong cháu sẽ mang sang.
kho|作業着|さぎょうぎ|quần áo làm việc|Áo đồng phục đầu tiên hơi chật ở vai. Người thủ kho lấy bảng kích cỡ.|作業着のサイズ、どうですか。|Cỡ áo làm việc thế nào rồi?|もう一つ大きいのはありますか。|Có cỡ lớn hơn một số không ạ?
dien|当番|とうばん|người trực theo lượt|Đợt rét đầu tiên. Satō cần về sớm đón con.|明日の当番、代わってもらえる？|Mai trực thay anh được không?|午前中なら大丈夫です。|Buổi sáng thì em được ạ.
kham|保険証|ほけんしょう|thẻ bảo hiểm y tế|Sau ca trực Hùng bị đau họng. Quầy tiếp nhận hỏi giấy tờ bảo hiểm.|マイナ保険証はお持ちですか。|Anh có mang thẻ My Number dùng cho bảo hiểm y tế không?|資格確認書でもいいですか。|Dùng giấy xác nhận tư cách bảo hiểm được không ạ?
vien|返却|へんきゃく|trả lại đồ đã mượn|Đang nghỉ ốm thì sách kỹ thuật sắp quá hạn. Hùng gọi thư viện.|返却は来週でも大丈夫ですよ。|Tuần tới trả cũng được nhé.|助かります。ありがとうございます。|May quá, cảm ơn chị.
kho|納期|のうき|hạn giao hàng|Tuyết làm xe tải đến trễ. Satō cần câu trả lời trước giờ họp.|納期、確認できた？|Em xác nhận được hạn giao chưa?|今、先方に確認中です。|Em đang xác nhận với phía bên kia ạ.
uy|粗大ごみ|そだいごみ|rác cồng kềnh|Người ở phòng bên chuyển đi, để lại một chiếc ghế gãy.|粗大ごみは予約が必要です。|Rác cồng kềnh cần đặt lịch trước.|ネットでも申し込めますか。|Đăng ký trên mạng được không ạ?
hoi|引っ越し|ひっこし|chuyển nhà|Hàng xóm mời Hùng tới buổi đổi đồ trước đợt chuyển nhà.|引っ越しで、この棚が余ってね。|Tôi chuyển nhà nên thừa cái kệ này.|よかったら、譲っていただけませんか。|Nếu tiện, bác có thể nhượng lại cho cháu không?
dien|年度末|ねんどまつ|cuối năm tài chính|Hồ sơ bảo trì chưa đóng dấu. Phòng kế toán sắp chốt sổ.|年度末までに間に合いそう？|Liệu có kịp trước cuối năm tài chính không?|金曜までには出せます。|Chậm nhất thứ Sáu em nộp được.
kho|棚卸し|たなおろし|kiểm kê|Một kiện hàng đặt nhầm kệ khiến số lượng bị lệch.|棚卸しの数が合わないんです。|Số kiểm kê không khớp.|もう一度、一緒に数えましょう。|Mình cùng đếm lại nhé.
dien|異動|いどう|điều chuyển công tác|Satō báo tin anh chuyển sang tổ khác. Hùng sẽ phụ trách bàn giao.|来月から異動になってね。|Tháng sau anh chuyển bộ phận rồi.|今まで本当にお世話になりました。|Suốt thời gian qua em cảm ơn anh rất nhiều.
dien|新人|しんじん|nhân viên mới|Aoki đến tổ bảo trì, loay hoay với máy chấm công.|今日から入った新人の青木です。|Tôi là Aoki, nhân viên mới bắt đầu từ hôm nay.|フンです。よろしくお願いします。|Tôi là Hùng, mong được bạn giúp đỡ.
hoi|花見|はなみ|ngắm hoa|Aoki rủ Hùng nhập nhóm trải bạt dưới hàng anh đào.|花見、途中からでも来ない？|Đến ngắm hoa giữa buổi cũng được, bạn đi chứ?|仕事が終わったら行くよ。|Tan làm mình sẽ tới.
vien|利用者カード|りようしゃカード|thẻ bạn đọc|Hùng tìm giáo trình đọc bản vẽ cho Aoki.|利用者カードをお作りしますか。|Anh muốn làm thẻ bạn đọc không?|はい。何が必要ですか。|Vâng. Cần những gì ạ?
kho|品番|ひんばん|mã sản phẩm|Aoki đặt hai hộp giống hệt nhau lên bàn. Ký tự cuối trên nhãn khác nhau.|品番、これで合ってますか。|Đúng mã sản phẩm này chưa anh?|最後の数字が違いますね。|Chữ số cuối khác đấy.
dien|連休|れんきゅう|kỳ nghỉ liên tiếp|Cả tổ lên lịch trực Tuần lễ vàng.|連休中、一日だけ出られる？|Trong kỳ nghỉ em đi làm một ngày được không?|三日なら出られます。|Ngày mùng ba em đi được.
hoi|忘れ物|わすれもの|đồ bỏ quên|Tan buổi dã ngoại, một chiếc ví nằm trên băng ghế.|忘れ物ですか。どんな財布ですか。|Anh tìm đồ bỏ quên à? Ví trông thế nào?|茶色で、小さい財布です。|Ví nhỏ màu nâu ạ.
uy|証明書|しょうめいしょ|giấy chứng nhận|Công ty yêu cầu bổ sung hồ sơ. Hùng không chắc cần mấy bản.|証明書は何通必要ですか。|Anh cần mấy bản giấy chứng nhận?|一通お願いします。|Cho tôi một bản ạ.
kham|健診|けんしん|khám sức khỏe định kỳ|Đến lịch khám của công ty nhưng trùng ca sáng.|健診の日程を変更しますか。|Anh muốn đổi lịch khám sức khỏe à?|午後に空きはありますか。|Buổi chiều còn chỗ không ạ?
vien|延長|えんちょう|gia hạn|Sách luyện nghe có người đặt trước. Hùng hỏi thêm một tuần.|こちらは延長できないんです。|Cuốn này không gia hạn được ạ.|じゃあ、今日返します。|Vậy hôm nay tôi trả.
hoi|雨漏り|あまもり|dột nước mưa|Mưa đầu mùa làm trần phòng sinh hoạt nhỏ nước. Hùng gọi quản lý.|雨漏りはどこですか。|Chỗ nào bị dột vậy?|入口のすぐ横です。|Ngay cạnh lối vào ạ.
dien|立入禁止|たちいりきんし|cấm vào|Khu hành lang ướt đã được chắn lại. Một khách tìm lối khác.|ここ、立入禁止ですか。|Chỗ này cấm vào à?|はい、反対側からお願いします。|Vâng, xin đi từ phía đối diện.
kho|欠品|けっぴん|thiếu hàng|Vật tư sửa mái bị thiếu trong chuyến giao sáng nay.|一部、欠品しています。|Có vài món đang thiếu hàng.|次の入荷はいつですか。|Khi nào có đợt hàng tiếp theo ạ?
uy|申請|しんせい|nộp đơn đề nghị|Tổ dân phố muốn xin phép dựng quầy ngoài trời.|申請はもうお済みですか。|Anh nộp đơn xong chưa?|書き方を教えていただけますか。|Chị hướng dẫn tôi cách điền được không?
hoi|短冊|たんざく|mảnh giấy ghi điều ước|Tanabata. Aoki đưa Hùng một mảnh giấy xanh.|短冊に何て書いたの？|Bạn viết gì lên giấy ước thế?|もっと自然に話せますように。|Mong mình nói chuyện tự nhiên hơn.
dien|照明|しょうめい|hệ thống chiếu sáng|Sau hội, ban tổ chức muốn đổi giờ tắt đèn sân.|照明は何時まで必要ですか。|Cần đèn đến mấy giờ?|片付けが終わる九時までです。|Đến chín giờ khi dọn xong ạ.
kham|熱中症|ねっちゅうしょう|sốc nhiệt|Tổ bảo trì tham dự buổi trao đổi về nắng nóng.|熱中症が心配ですね。|Đáng lo chuyện sốc nhiệt nhỉ.|休憩場所を確認しておきます。|Tôi sẽ kiểm tra trước chỗ nghỉ.
vien|自習室|じしゅうしつ|phòng tự học|Máy lạnh ở nhà hỏng. Hùng cần chỗ yên tĩnh để học.|自習室は満席です。|Phòng tự học đã kín chỗ.|何時ごろ空きそうですか。|Khoảng mấy giờ thì có chỗ ạ?
kho|配送|はいそう|vận chuyển|Trước kỳ nghỉ Obon, nhà cung cấp gọi lại.|お盆の間は配送が止まります。|Trong kỳ Obon sẽ tạm ngừng giao hàng.|休み前にお願いできますか。|Có thể giao trước kỳ nghỉ không ạ?
dien|有給|ゆうきゅう|nghỉ phép có lương|Hùng muốn gọi video về nhà đúng ngày giỗ ông.|来週、有給を取るんだって？|Nghe nói tuần sau em nghỉ phép à?|はい、一日だけです。|Vâng, chỉ một ngày thôi ạ.
hoi|盆踊り|ぼんおどり|điệu múa Bon|Hàng xóm mời Hùng vào vòng múa trong sân.|盆踊り、初めて？|Lần đầu múa Bon à?|うん、まねしてみるね。|Ừ, mình sẽ thử bắt chước nhé.
kham|休診|きゅうしん|nghỉ khám|Hùng đưa bạn tới phòng khám, thấy lịch nghỉ dán ở cửa.|明日は休診なんです。|Ngày mai bên tôi nghỉ khám.|次はいつ開いていますか。|Lần tới mở cửa khi nào ạ?
uy|避難所|ひなんじょ|nơi sơ tán|Bản tin dự báo bão. Hùng xem bản đồ phòng thiên tai ở quầy.|避難所の場所は分かりますか。|Anh biết nơi sơ tán ở đâu chưa?|地図で確認してもいいですか。|Tôi xem lại trên bản đồ được không?
dien|停電|ていでん|mất điện|Sau bão, ban quản lý hỏi tình trạng khu phía đông.|そちらも停電していますか。|Bên anh cũng đang mất điện à?|はい、通り全体が暗いです。|Vâng, cả phố tối om.
kho|懐中電灯|かいちゅうでんとう|đèn pin|Đội hỗ trợ khu phố kiểm đếm đồ dự phòng.|懐中電灯、あと何本ある？|Còn bao nhiêu chiếc đèn pin?|箱に三本残っています。|Trong hộp còn ba chiếc.
hoi|炊き出し|たきだし|nấu ăn cứu trợ|Nhà văn hóa phát cơm cho các hộ đang mất điện.|炊き出しを手伝ってくれる？|Bạn giúp phát cơm được không?|はい、何をすればいいですか。|Vâng, tôi cần làm gì ạ?
dien|復旧|ふっきゅう|khôi phục hoạt động|Đèn phố đã sáng. Satō gọi hỏi thăm tiến độ.|復旧の見込みは？|Dự kiến khi nào hoạt động trở lại?|先ほど復旧しました。|Vừa khôi phục xong ạ.
uy|相談窓口|そうだんまどぐち|quầy tư vấn|Chủ tiệm sách nhờ Hùng tìm nơi hỏi về hỗ trợ sau bão.|相談窓口は二階です。|Quầy tư vấn ở tầng hai.|階段はどちらですか。|Cầu thang ở phía nào ạ?
vien|寄付|きふ|quyên góp|Thư viện đang thay số sách bị ngấm nước.|本の寄付を受け付けています。|Chúng tôi đang nhận sách quyên góp.|古い本でもいいですか。|Sách cũ có được không ạ?
hoi|出店|しゅってん|mở gian hàng|Aoki muốn có gian hàng tại ngày hội mở lại phố mua sắm.|一緒に出店しない？|Cùng mở gian hàng nhé?|いいね。何を売ろうか。|Hay đấy. Mình bán gì nhỉ?
kho|領収書|りょうしゅうしょ|biên nhận thanh toán|Quỹ hội phố cần chứng từ mua vật tư.|領収書の宛名はどうしますか。|Ghi tên ai trên biên nhận ạ?|町内会でお願いします。|Ghi tên hội khu phố giúp tôi.
dien|暖房|だんぼう|hệ thống sưởi|Đợt lạnh tới sớm. Ban quản lý nhờ tổ bảo trì kiểm tra.|暖房が効かないんですが。|Máy sưởi không ấm anh ạ.|いつからですか。|Từ khi nào vậy ạ?
kham|問診票|もんしんひょう|phiếu hỏi bệnh|Đến khám lại, Hùng không biết điền mục tiền sử.|問診票の記入はお済みですか。|Anh điền phiếu hỏi bệnh xong chưa?|ここだけ分からなくて…。|Tôi chưa hiểu mỗi chỗ này…
vien|過去問|かこもん|đề thi các năm trước|Hùng cùng Aoki luyện nghe chuẩn bị cho kỳ thi tháng mười hai.|過去問、もう解いた？|Bạn giải đề cũ chưa?|聴解だけまだだよ。|Còn mỗi phần nghe thôi.
uy|年末調整|ねんまつちょうせい|quyết toán thuế cuối năm|Công ty nhờ bổ sung một giấy tờ. Hùng gọi lại phòng nhân sự từ sảnh.|年末調整の書類、届きましたか。|Anh nhận được giấy tờ quyết toán thuế chưa?|はい、今日受け取りました。|Vâng, hôm nay tôi đã nhận.
hoi|受験票|じゅけんひょう|phiếu dự thi|Nhóm học hẹn kiểm tra giấy tờ trước hôm thi.|受験票、忘れてない？|Không quên phiếu dự thi đấy chứ?|うん、かばんに入れたよ。|Ừ, mình cho vào cặp rồi.
kho|大掃除|おおそうじ|tổng vệ sinh|Cả kho chia nhau dọn trước kỳ nghỉ cuối năm.|大掃除、どこから始めようか。|Tổng vệ sinh thì bắt đầu từ đâu nhỉ?|棚の上からにしましょう。|Bắt đầu từ trên kệ nhé.
dien|引き継ぎ|ひきつぎ|bàn giao|Năm nay đến lượt Hùng hướng dẫn Aoki nhận ca.|引き継ぎは終わった？|Bàn giao xong chưa em?|はい、青木さんに伝えました。|Vâng, em đã dặn Aoki rồi.
hoi|忘年会|ぼうねんかい|tiệc cuối năm|Những người cùng hỗ trợ sau bão mời Hùng dự tiệc.|忘年会、来られそう？|Bạn đến tiệc cuối năm được không?|少し遅れてもいい？|Mình đến hơi muộn được chứ?
vien|年越し|としこし|đón năm mới|Trước khi thư viện đóng cửa, Satō nhắn hỏi về giao thừa.|年越しはどうするの？|Em định đón năm mới thế nào?|家族に電話するつもりです。|Em định gọi điện về cho gia đình.
`.trim().split('\n').map(row=>row.split('|'));
  const viec=['Nhận tin nhắn','Tìm địa điểm','Nghe tại quầy','Đáp lời','Đọc từ trong ngữ cảnh','Chọn cách xử lý','Ôn cuối tuần'];
  function ngay(d){
    if(d>=365) return {d:365,ket:true,ten:'Đêm giao thừa'};
    const i=Math.floor((d-1)/7),k=(d-1)%7;
    const a=tuan[i],noi=diem.find(x=>x[0]===a[0]);
    return {d,i,k,a,noi,ten:viec[k],chuong:chuong[window.NhatDien.lich(d).m-1]};
  }
  function ket(s){
    const ds=Object.values(s);
    const nghe=ds.filter(x=>x===2).length,pho=ds.filter(x=>x===3).length;
    if(ds.length<7) return 'Trong phòng trọ, Hùng gọi về nhà. Một năm qua vẫn còn nhiều điều chưa kịp thử. Sáng mai, anh định đi bộ sang phía đông.';
    if(nghe>pho) return 'Satō để lại trên bàn một chiếc thẻ hướng dẫn viên nội bộ. Năm tới, chính Hùng sẽ đón những kỹ sư mới như ngày anh từng được đón.';
    if(pho>nghe) return 'Giữa tiếng chuông giao thừa, điện thoại reo liên tục. Cả tổ dân phố đang chờ Hùng ở đền. Năm nay anh đã có người rủ đi lễ cùng.';
    return 'Aoki mang mì soba tới tận cửa. Hai người vừa ăn vừa nhớ lại những ngày đầu lúng túng. Căn phòng nhỏ đã trở thành nhà.';
  }
  // Mỗi tuần có hai lời mời theo tháng. Hôm sau nhật ký phản ánh lựa chọn.
  const hen=[
    ['kiểm tra thẻ ra vào','mang sổ thông báo sang nhà bên','社員証を確認します。','回覧板を届けます。'],
    ['đổi ca cho Satō','giúp xúc tuyết trước cửa','当番を代わります。','雪かきを手伝います。'],
    ['phụ kiểm kê cuối năm tài chính','giúp người bên cạnh chuyển nhà','棚卸しを手伝います。','引っ越しを手伝います。'],
    ['chỉ việc cho Aoki','chuẩn bị chỗ ngắm hoa','新人を案内します。','花見の準備をします。'],
    ['trực một buổi dịp nghỉ lễ','tham gia dọn phố','連休中に出勤します。','町の掃除に参加します。'],
    ['báo cáo chỗ dột','mang ô đến nhà văn hóa','雨漏りを報告します。','傘を届けます。'],
    ['xác nhận lịch chiếu sáng','trang trí cây tre Tanabata','照明の時間を確認します。','短冊を飾ります。'],
    ['sắp xếp giao hàng trước Obon','tập múa cùng hàng xóm','配送の手配をします。','盆踊りの練習に行きます。'],
    ['kiểm kê đèn pin dự phòng','phát cơm ở nơi sơ tán','懐中電灯を数えます。','炊き出しを手伝います。'],
    ['tổng hợp biên nhận','phụ gian hàng khu phố','領収書をまとめます。','お店を手伝います。'],
    ['nộp hồ sơ cho phòng nhân sự','luyện nghe với nhóm học','書類を提出します。','みんなと聴解の練習をします。'],
    ['bàn giao trước kỳ nghỉ','tới tiệc cuối năm','引き継ぎをします。','忘年会に行きます。']
  ];
  function quyet(d){
    const [a,b,j,k]=hen[window.NhatDien.lich(d).m-1];
    return [
      ['v','Bạn chỉ còn một buổi trống. Tổ bảo trì nhờ bạn '+a+', còn nhóm hàng xóm rủ bạn '+b+'.'],
      ['r','Hùng sẽ nhắn lại thế nào?',
        [j,'Tôi sẽ '+a+'.',[['n','助かるよ。よろしくね。','May quá, nhờ em nhé.'],['chonNam',2]]],
        [k,'Tôi sẽ '+b+'.',[['n','じゃあ、入口で待ってるね。','Vậy mình đợi ở lối vào nhé.'],['chonNam',3]]]]
    ];
  }
  const cum=`
受け取りました|うけとりました|đã nhận
午前中|ごぜんちゅう|trong buổi sáng
マイナ|まいな|viết tắt của My Number
資格確認書|しかくかくにんしょ|giấy xác nhận tư cách bảo hiểm
助かります|たすかります|may quá, cảm ơn bạn đã giúp
ありがとうございます|ありがとうございます|xin cảm ơn
先方|せんぽう|phía đối tác
確認中|かくにんちゅう|đang xác nhận
確認|かくにん|xác nhận
ネット|ねっと|mạng Internet
申し込めます|もうしこめます|có thể đăng ký
余って|あまって|còn thừa
譲っていただけませんか|ゆずっていただけませんか|có thể nhượng lại cho tôi được không
間に合いそう|まにあいそう|có vẻ sẽ kịp
金曜|きんよう|thứ Sáu
出せます|だせます|có thể nộp
数|かず|số lượng
合わない|あわない|không khớp
数えましょう|かぞえましょう|cùng đếm nhé
お世話になりました|おせわになりました|cảm ơn vì đã giúp đỡ tôi thời gian qua
入った|はいった|đã vào làm
途中|とちゅう|giữa chừng
来ない|こない|đến không
お作りします|おつくりします|tôi làm cho anh chị
合ってます|あってます|đúng, khớp
数字|すうじ|chữ số
出られる|でられる|có thể đi làm
出られます|でられます|có thể đi làm
何通|なんつう|mấy bản
一通|いっつう|một bản
日程|にってい|lịch trình
変更|へんこう|thay đổi
空き|あき|chỗ trống
できない|できない|không thể
入口|いりぐち|lối vào
反対側|はんたいがわ|phía đối diện
一部|いちぶ|một phần
入荷|にゅうか|nhập hàng
いつ|いつ|khi nào
お済み|おすみ|đã hoàn tất
書き方|かきかた|cách viết
書いた|かいた|đã viết
片付け|かたづけ|dọn dẹp
しておきます|しておきます|sẽ làm trước
休憩場所|きゅうけいばしょ|chỗ nghỉ
満席|まんせき|hết chỗ
ごろ|ごろ|khoảng lúc
お盆|おぼん|lễ Obon
開いています|あいています|đang mở cửa
分かります|わかります|hiểu, biết
そちら|そちら|phía anh chị
全体|ぜんたい|toàn bộ
残っています|のこっています|vẫn còn
手伝って|てつだって|giúp một tay
見込み|みこみ|dự kiến
先ほど|さきほど|vừa nãy
受け付けています|うけつけています|đang tiếp nhận
宛名|あてな|tên người nhận
効かない|きかない|không hiệu quả
記入|きにゅう|điền thông tin
分からなくて|わからなくて|vì chưa hiểu
解いた|といた|đã giải
聴解|ちょうかい|nghe hiểu
書類|しょるい|giấy tờ
届きました|とどきました|đã được chuyển đến
かばん|かばん|cặp, túi
入れた|いれた|đã cho vào
始めよう|はじめよう|cùng bắt đầu
伝えました|つたえました|đã báo lại
来られそう|こられそう|có vẻ đến được
遅れて|おくれて|trễ
つもり|つもり|dự định
`.trim().split('\n').map(s=>s.split('|'));
  return {diem,tu,ngay,ket,tuan,cum,hen,quyet};
})();
