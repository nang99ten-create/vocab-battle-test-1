/* KỸ SƯ ĐIỆN: hồ sơ sự cố, tập 1: nhà dân và tòa nhà (sn). Cách ghi: đầu tệp kd-benh.js */
(function () {
  'use strict';
  window.KD.SC.L.push(...window.KD.docBenh('sn', String.raw`
#sn1|1|nha|Đèn cả nhà lúc sáng lúc mờ|家中の照明が明暗を繰り返す
?Đèn nhà tôi lúc sáng chói lúc mờ tịt. Bật bình nóng lạnh thì đèn phòng ngủ sáng rực, còn tivi vừa cháy xong!|照明がまぶしくなったり暗くなったり。給湯器を入れると寝室が異常に明るく、テレビが壊れました!
HOI:Nhà dùng điện 3 pha 4 dây, mỗi tầng một pha. Bị từ sáng nay sau trận gió to.|三相4線、各階1相。今朝の強風の後から。
V:Tầng 1: 148 V. Tầng 2: 291 V. Tầng 3: 262 V. Pha với pha vẫn đủ 395 V.|1階148V、2階291V、3階262V。線間は395Vで正常。
IN:Dòng trung tính trước công tơ gần như bằng 0 dù ba pha lệch tải nhiều.|負荷が不平衡なのに引込の中性線電流はほぼ0。
+Đứt dây trung tính ở đầu vào nhà|引込部の中性線断線|Mất trung tính, ba pha thành nối tiếp nhau qua tải: pha tải nhẹ bị đẩy lên gần 300 V, pha tải nặng sụt xuống.|中性線を失うと負荷の軽い相が300V近くまで上昇します。
-Điện lực cấp áp cao|電力会社の電圧が高い|Không. Nếu vậy cả ba pha phải cùng cao, và áp dây cũng cao.|違います。全相が高くなるはずです。
-Ổn áp hỏng|安定器の故障|Không có ổn áp nào ở đầu nguồn cả.|該当機器はありません。
*Cắt aptomat tổng ngay, báo điện lực nối lại trung tính, lắp thêm bảo vệ quá áp, thấp áp|すぐ主幹を切り電力会社へ連絡、過電圧・不足電圧保護を追加|Cắt trước để cứu đồ còn lại. Đầu vào công tơ là của điện lực.|まず切って残りの機器を守ります。
/Chuyển hết đồ sang pha đang thấp áp|電圧の低い相に移す|Tải dồn vào càng làm pha kia vọt cao hơn.|さらに不平衡が悪化します。
/Bật thêm nhiều đèn cho cân pha|照明を増やして平衡させる|Chỉ che triệu chứng, tắt một cái là cháy tiếp.|一時しのぎです。
=Điện áp pha này thấp, pha kia cao mà áp dây vẫn đủ: nghĩ ngay tới mất trung tính.|相電圧が上下に分かれ線間が正常なら、まず中性線断線を疑う。
#sn2|1|nha|Aptomat bếp nhảy mỗi trưa|昼になると台所のブレーカが落ちる
?Cứ 11 giờ trưa nấu cơm là aptomat bếp nhảy. Tôi bật lên được, nấu tiếp mười phút lại nhảy.|毎日11時の調理中にブレーカが落ちます。入れ直すと10分でまた落ちます。
HOI:Lúc đó chạy cùng lúc nồi cơm, bếp từ, lò vi sóng, ấm nước.|炊飯器、IH、電子レンジ、ケトルを同時使用。
I:27 A chạy qua aptomat C20.|C20に27A流れている。
NH:Aptomat 68 °C, dây 2,5 mm² nóng đều cả đoạn, không có điểm nóng riêng.|遮断器68℃、2.5mm²の線も均一に熱い。局所発熱なし。
+Quá tải thật|本当の過負荷|27 A trên aptomat 20 A: bảo vệ nhiệt cắt sau vài phút, đúng như thiết kế.|20Aに27A:熱動要素が数分で遮断。設計どおりです。
-Aptomat bị già yếu|遮断器の劣化|Dòng vượt thật, nó nhảy là đúng.|実際に超過しています。
-Chập mạch|短絡|Chập thì nhảy tức thì, không chờ 10 phút.|短絡なら瞬時に落ちます。
*Kéo thêm một nhánh riêng dây 4 hoặc 6 mm² cho bếp từ|IH専用に4〜6mm²の回路を新設|Chia tải ra hai nhánh, không nhánh nào quá sức.|負荷を2回路に分けます。
/Thay aptomat 32 A|32Aに交換|Dây 2,5 mm² chịu khoảng 21 A trong ống. Dây cháy, aptomat im.|電線の許容を超え、火災になります。
/Thay aptomat loại xịn hơn cùng 20 A|高級な20Aに交換|Cùng 20 A thì vẫn nhảy như cũ.|同じ20Aなので同じ結果です。
=Nhảy sau vài phút là quá tải, nhảy tức thì là chập. Kẹp dòng một cái là biết.|数分後なら過負荷、瞬時なら短絡。電流を測れば分かる。
#sn3|2|nha|Chống giật nhảy lúc trời mưa|雨の日だけ漏電遮断器が落ちる
?Trời mưa là chống giật nhảy, nắng lên lại bình thường cả tuần. Thợ trước bảo hỏng chống giật, thay rồi vẫn vậy.|雨が降ると漏電遮断器が落ち、晴れると1週間正常。交換しても同じです。
HOI:Có đèn sân vườn và một ổ cắm ngoài ban công.|庭園灯とベランダのコンセントがある。
MG:Trong nhà trên 100 MΩ. Nhánh đèn sân vườn: 0,02 MΩ.|屋内は100MΩ以上。庭園灯回路は0.02MΩ。
NHIN:Hộp nối đèn sân vườn nằm trong bồn cây, nước đọng bên trong.|庭園灯の接続箱が植込みにあり、水が溜まっている。
+Nước vào hộp nối đèn sân vườn|庭園灯の接続箱に浸水|Cách điện 0,02 MΩ cho dòng rò cỡ 11 mA, mưa thêm là quá ngưỡng cắt.|0.02MΩで約11mA漏れ、雨でしきい値を超えます。
-Chống giật quá nhạy|遮断器が敏感すぎる|Đã thay mà vẫn vậy, và số đo cách điện chỉ rõ chỗ rò.|交換済みで、絶縁値が原因を示しています。
-Sét đánh|落雷|Không có dông, và hiện tượng lặp mỗi lần mưa.|雷はなく、雨ごとに再現します。
*Thay hộp nối IP67 đặt cao hơn mặt đất, dùng mối nối bơm keo|IP67の箱を地面より高く設置し、樹脂充填コネクタを使う|Nước không vào được nữa.|浸水しなくなります。
/Đấu đèn sân ra ngoài chống giật|庭園灯を遮断器の外に移す|Sân ướt có người đi chân trần: đó là chỗ cần chống giật nhất.|濡れた庭こそ保護が必要です。
/Khoan lỗ dưới hộp cho nước chảy|箱の下に穴をあける|Hơi ẩm và kiến vẫn vào, mối nối vẫn mục.|湿気と虫で接続が腐食します。
=Hỏng theo thời tiết: nghĩ tới nước. Đo cách điện từng nhánh để khoanh vùng.|天候で変わる故障は水を疑い、回路ごとに絶縁を測る。
#sn4|2|nha|Chạm vòi nước bị tê tay|蛇口に触れるとピリピリする
?Sáng nay chạm vòi sen thấy tê tê. Hàng xóm tầng dưới cũng bị!|シャワーの蛇口がピリピリします。下の階の人も同じです!
HOI:Cả tòa dùng chung ống nước sắt. Mới bị từ hôm qua, lúc tầng 5 lắp bình nóng lạnh.|共用の鋼管。昨日5階が給湯器を付けてから。
V:Vòi nước với tiếp địa nhà: 64 V. Ngắt điện tầng 5 thì về 0.|蛇口と接地間64V。5階を停電すると0V。
BV:Tầng 5 đấu dây tiếp địa của bình vào ống nước, và không có chống giật.|5階は給湯器の接地を水道管に接続、漏電遮断器なし。
+Bình nóng lạnh tầng 5 rò điện, tiếp địa lại nối vào ống nước chung|5階の給湯器が漏電し、接地が共用水道管に接続|Điện rò đi theo ống sắt tới mọi vòi trong tòa nhà.|漏電が鋼管を通じ全戸の蛇口へ。
-Tĩnh điện|静電気|Tĩnh điện không cho 64 V ổn định trên đồng hồ.|静電気なら安定した64Vにはなりません。
-Dây tiếp địa nhà này bị đứt|自宅の接地線断線|Ngắt tầng 5 là hết, nguồn rò nằm ở đó.|原因は5階です。
*Cắt điện tầng 5 ngay, thay thanh đốt, lắp chống giật 30 mA, kéo tiếp địa riêng về tủ|直ちに5階を停電、ヒーター交換、30mA漏電遮断器、専用接地線|Cấm dùng ống nước làm tiếp địa.|水道管を接地に使ってはいけません。
/Dặn mọi người đi dép khi tắm|サンダルを履くよう伝える|Người tắm ướt vẫn chết như thường.|濡れた体では防げません。
/Bọc cao su vòi nước|蛇口をゴムで覆う|Nước cũng dẫn điện.|水も電気を通します。
=Ống nước, ống gas không phải tiếp địa. Một nhà làm sai, cả tòa lãnh.|水道管・ガス管は接地ではない。一戸のミスが全戸に及ぶ。
#sn5|1|nha|Đèn LED tắt rồi vẫn sáng mờ|消灯してもLEDがぼんやり光る
?Thay hết đèn LED xong thì tắt công tắc rồi mà đèn vẫn sáng mờ cả đêm.|LEDに替えたら、消しても一晩中うっすら光ります。
HOI:Công tắc loại có đèn báo nhỏ.|スイッチはホタル(表示灯付き)。
V:Tắt công tắc, đui còn 86 V đo bằng đồng hồ số, cắm bóng sợi đốt vào thì về 0.|消灯時ソケットに86V(デジタル計)。白熱球を付けると0V。
BV:Công tắc đang cắt đúng dây nóng.|スイッチは電圧側を切っている。
+Dòng rất nhỏ qua đèn báo của công tắc nuôi bóng LED|スイッチ表示灯の微小電流でLEDが光る|Vài phần mười miliampe không đủ làm sáng sợi đốt nhưng đủ cho LED.|0.数mAでもLEDは光ります。
-Công tắc cắt nhầm dây nguội|中性線側スイッチ|Đúng là nguyên nhân hay gặp, nhưng ở đây đã kiểm là đúng dây nóng.|よくある原因ですが、ここは正しい配線です。
-Bóng LED kém chất lượng|LEDの品質不良|Bóng nào cũng vậy khi có dòng rò này.|どの製品でも起こります。
*Dùng công tắc không đèn báo, hoặc gắn tụ/điện trở xả song song với đèn|表示灯なしのスイッチ、または負荷側にブリーダを追加|Dòng nhỏ đi đường khác, đèn tắt hẳn.|微小電流を逃がします。
/Đổi dây nóng với dây nguội|電圧側と中性線を入替え|Làm vậy đui đèn có điện cả lúc tắt, nguy hiểm.|消灯時もソケットが充電し危険です。
/Nối tiếp địa vào đui|ソケットに接地をつなぐ|Không liên quan và sai.|無関係で誤りです。
=Đồng hồ số trở kháng cao hay báo "áp ma". Thử lại bằng một tải nhỏ.|高インピーダンス計は「幽霊電圧」を示す。小負荷で確認する。
#sn6|2|nha|Hóa đơn điện gấp đôi|電気代が倍になった
?Tháng này tiền điện gấp đôi dù nhà đi vắng nửa tháng!|半月留守だったのに電気代が倍です!
HOI:Có máy bơm tự động đặt ngoài vườn. Mấy hôm nay nghe nó chạy suốt.|庭に自動ポンプ。最近ずっと動いている音がする。
I:Tắt hết thiết bị mà dây vào nhà vẫn 3,4 A.|全機器を切っても引込3.4A。
CO:Bơm chạy liên tục 40 phút không dừng. Van bồn cầu tầng 2 rò nước âm ỉ.|ポンプが40分連続運転。2階トイレの弁が漏れている。
+Rò nước làm bơm tăng áp chạy suốt ngày đêm|水漏れで加圧ポンプが昼夜運転|750 W × 24 giờ × 30 ngày = 540 kWh.|750W×24h×30日=540kWh。
-Công tơ chạy sai|メーター不良|Kẹp dòng thấy 3,4 A thật đang chạy vào nhà.|実際に3.4A流れています。
-Bị câu trộm điện|盗電|Dòng mất hẳn khi tắt bơm.|ポンプ停止で電流は消えます。
*Sửa van rò, thêm rơ le báo bơm chạy quá lâu|弁を修理し、連続運転警報を追加|Chữa gốc, và lần sau biết sớm.|根本対策と早期発見。
/Thay máy bơm mới|ポンプ交換|Bơm mới cũng chạy suốt.|新品でも回り続けます。
/Gắn thiết bị "tiết kiệm điện" cắm ổ|「節電器」を差す|Mấy hộp đó chỉ có cái tụ nhỏ, không giảm được đồng nào.|小さなコンデンサだけで効果はありません。
=Tắt hết rồi kẹp dòng tổng: còn bao nhiêu là thứ đang ăn điện lén.|全部切って主幹電流を測れば、隠れた消費が分かる。
#sn7|2|nha|Ổ cắm có điện mà không dùng được|電圧はあるのに使えないコンセント
?Ổ cắm đo đủ 220 V, nhưng cắm quạt vào thì không chạy!|コンセントは電圧があるのに扇風機が回りません!
V:Chưa cắm gì: 218 V. Cắm bàn ủi 1000 W vào: tụt còn 9 V.|無負荷218V、1000Wアイロンを差すと9V。
NH:Hộp nối trên trần nóng 54 °C khi có tải.|天井の接続箱が負荷時54℃。
OM:Từ hộp nối tới ổ cắm, dây nóng có điện trở 180 Ω.|接続箱からコンセントまでの電圧側が180Ω。
+Mối nối trên trần tiếp xúc rất kém|天井裏の接続不良|Không tải thì vẫn đo được áp, có dòng là áp rơi hết ở mối nối.|無負荷では電圧が出て、負荷時は接続部で降下します。
-Điện lực yếu|供給電圧低下|Các ổ khác vẫn đủ áp khi có tải.|他は正常です。
-Ổ cắm hỏng|コンセント不良|Điện trở cao nằm trên đường dây, không ở ổ.|抵抗は配線側です。
*Cắt điện, làm lại mối nối bằng cút lò xo trong hộp|停電し、コネクタで接続し直す|Hết nóng, hết sụt áp.|発熱も降下も解消。
/Thay ổ cắm|コンセント交換|Vẫn nguyên bệnh.|直りません。
/Kéo ổ nối dài từ phòng khác|延長コードで代用|Mối nối kia vẫn nóng và chờ cháy.|発熱部が残ります。
=Đo áp phải đo lúc CÓ TẢI. Áp không tải che giấu mối nối xấu.|電圧は負荷時に測る。無負荷では接触不良が見えない。
#sn8|3|nha|Cáp ngầm vào nhà bị rò|引込地中ケーブルの漏電
?Chống giật tổng cứ nhảy dù tôi đã tắt hết aptomat nhánh.|分岐を全部切っても主の漏電遮断器が落ちます。
BV:Chống giật đặt ở cổng, cáp ngầm 25 m chạy vào tủ trong nhà.|漏電遮断器は門に、25mの地中ケーブルで屋内盤へ。
MG:Cáp ngầm lõi L với đất: 0,008 MΩ. Trong nhà tốt.|地中ケーブルL–大地0.008MΩ。屋内は良好。
HOI:Tuần trước có thợ đào trồng cây dọc lối đi.|先週、通路沿いに植樹のため掘削。
+Cáp ngầm bị xẻng chém xước vỏ|掘削でケーブル被覆が損傷|Nước ngấm vào vết chém, rò xuống đất.|傷口から浸水し大地へ漏電。
-Tủ trong nhà chập|屋内盤の短絡|Trong nhà cách điện tốt.|屋内は正常です。
-Chống giật hỏng|遮断器不良|Cách điện cáp đã tụt thật.|実際に絶縁が低下しています。
*Dò vị trí, đào lên, nối bằng hộp nối đổ keo hoặc thay cả đoạn trong ống, đặt băng cảnh báo phía trên|位置を特定して掘り、樹脂接続か管入りで更新、標識シートを敷設|Cáp ngầm phải có ống và băng báo để lần sau không ai đào trúng.|管と標識シートで再発防止。
/Quấn băng keo chỗ trầy rồi lấp|テープを巻いて埋め戻す|Băng keo thường không kín nước, vài tháng lại rò.|数か月で再発します。
/Dời chống giật vào trong nhà|漏電遮断器を屋内に移す|Đoạn cáp rò ngoài vườn mất luôn bảo vệ.|漏電区間が無保護になります。
=Tắt hết nhánh mà vẫn nhảy: chỗ rò nằm giữa chống giật và tủ nhánh.|分岐を全部切っても落ちるなら、その間の配線が原因。
#sn9|2|nha|Máy lạnh làm chớp đèn|エアコン起動で照明がちらつく
?Mỗi lần máy lạnh khởi động là đèn cả nhà chớp một cái.|エアコンが起動するたび家中の照明が瞬きます。
V:Lúc thường 224 V. Lúc máy lạnh đề: tụt còn 189 V trong nửa giây.|通常224V、起動時0.5秒間189V。
I:Máy lạnh đề 38 A, chạy 7 A.|起動38A、運転7A。
BV:Dây từ công tơ vào nhà 2,5 mm² dài 40 m.|引込線2.5mm²、40m。
+Dây vào nhà quá nhỏ so với chiều dài|引込線が細く長い|Điện trở hai sợi 40 m dây 2,5 khoảng 0,57 Ω, nhân 38 A là sụt hơn 20 V riêng đoạn này.|往復約0.57Ω×38Aでここだけで20V超の降下。
-Máy lạnh hỏng|エアコン故障|Dòng đề gấp 5 lần dòng chạy là bình thường với máy thường (không inverter).|非インバータ機では正常な始動電流です。
-Aptomat yếu|遮断器不良|Aptomat không gây sụt 35 V.|遮断器が原因ではありません。
*Thay dây vào nhà bằng 10 mm²|引込線を10mm²に更新|Sụt áp giảm bốn lần, đèn hết chớp.|電圧降下が4分の1に。
/Lắp ổn áp cho đèn|照明用に安定器|Tốn tiền mà dây vẫn nóng khi tải lớn.|電線の過熱は残ります。
/Chỉnh máy lạnh 30 độ|設定温度を30度に|Máy vẫn phải đề.|起動は変わりません。
=Sụt áp = dòng × điện trở dây. Dây dài thì phải tăng cỡ dù dòng chưa quá sức.|電圧降下=電流×線抵抗。長い線は太くする。
#sn10|2|nha|Cửa cuốn tự chạy lúc nửa đêm|夜中に勝手に開くシャッター
?Hai giờ sáng cửa cuốn tự mở! Tôi tưởng ma.|午前2時にシャッターが勝手に開きました!
HOI:Nhà bên cạnh mới lắp cửa cuốn cùng loại tuần trước.|隣が先週同じ型を付けた。
CB:Bấm remote nhà bên thì cửa nhà này cũng nhận lệnh.|隣のリモコンでこちらも動作する。
CT:Hộp điều khiển dùng mã cố định, 8 công tắc gạt để nguyên mặc định.|固定コード式、8ビットDIPが初期設定のまま。
+Trùng mã điều khiển từ xa|リモコンコードの重複|Hai nhà cùng để mã xuất xưởng.|両家とも出荷時のコード。
-Chập mạch nút bấm|押しボタンの短絡|Nút bấm đo thì hở, và remote nhà bên lặp lại được hiện tượng.|ボタンは正常で、隣のリモコンで再現します。
-Mất pha|欠相|Mất pha thì cửa không chạy.|欠相なら動きません。
*Đổi sang bộ thu mã nhảy (rolling code) và học lại remote|ローリングコード式に交換し再登録|Mã đổi mỗi lần bấm, không trùng và không bị sao chép.|毎回コードが変わります。
/Rút điện cửa mỗi đêm|毎晩電源を抜く|Lúc cháy nhà không mở được cửa thoát.|火災時に避難できません。
/Cắt dây ăng ten|アンテナを切る|Remote của mình cũng mất.|自分のリモコンも使えません。
=Thiết bị "tự chạy": hỏi xem ai khác đang ra lệnh cho nó.|「勝手に動く」なら、他から命令が来ていないか疑う。
#sn11|3|ktdien|Thang máy chung cư dừng giữa tầng|マンションのエレベーターが階間停止
?Thang máy kẹt giữa tầng 7 và 8, có hai người bên trong!|エレベーターが7階と8階の間で停止、中に2人います!
HOI:Gọi qua bộ đàm trong cabin: hai người bình tĩnh, có đèn, có quạt.|インターホンで確認:2人とも落ち着いている。照明・換気あり。
V:Nguồn vào tủ thang đủ ba pha.|盤の電源は三相正常。
LOG:Lỗi "DOOR LOCK OPEN" ngay trước khi dừng.|停止直前に「DOOR LOCK OPEN」。
CB:Tiếp điểm khóa cửa tầng 5 chập chờn.|5階ドアロック接点が接触不良。
+Mạch an toàn hở do tiếp điểm khóa cửa tầng 5|5階ドアロック接点による安全回路の開放|Chuỗi an toàn hở là thang phải dừng ngay, đúng thiết kế.|安全回路が開けば即停止する設計です。
-Mất điện|停電|Nguồn vẫn đủ ba pha.|電源は正常です。
-Đứt cáp thang|ロープ切断|Mã lỗi nói rõ khóa cửa, và cáp thang luôn có nhiều sợi.|エラーはドアロックです。
*Trấn an người bên trong, cắt nguồn chính, để người có chứng chỉ cứu hộ thang máy quay về tầng, rồi mới sửa tiếp điểm|声をかけ安心させ、主電源を切り、有資格者が救出、その後接点を修理|Cabin không hết oxy. Cứu hộ sai quy trình mới gây chết người.|窒息はしません。誤った救出が死亡事故の原因です。
/Nối tắt tiếp điểm cửa cho thang chạy|接点を短絡して動かす|Thang sẽ chạy cả khi cửa tầng đang mở, người rơi xuống giếng.|扉が開いたまま動き、転落事故になります。
/Cạy cửa cho họ trèo ra|扉をこじ開けて出す|Thang có thể chạy lại lúc họ đang trèo.|脱出中に動く恐れがあります。
=Không bao giờ nối tắt mạch an toàn để "chạy tạm".|安全回路の短絡は絶対禁止。
#sn12|2|ktdien|Đèn hành lang chung cư cháy bóng liên tục|共用廊下の球が頻繁に切れる
?Đèn hành lang tháng nào cũng thay, thay loại xịn vẫn cháy.|廊下の照明を毎月交換しています。
V:Ban ngày 231 V. Lúc 2 giờ sáng: 254 V.|昼231V、午前2時254V。
BV:Trạm biến áp riêng của tòa nhà, nấc phân áp đang để số cao nhất từ lúc mới xây.|専用変圧器のタップが建設時から最高電圧側。
CL:Áp vượt 242 V (+10 %) gần như suốt đêm.|夜間はほぼ常に242V(+10%)超。
+Điện áp quá cao ban đêm do nấc phân áp đặt sai|タップ設定による夜間過電圧|Đêm tải nhẹ, không còn sụt áp, áp nhô lên 254 V.|夜は軽負荷で電圧が上がります。
-Bóng đèn giả|粗悪な電球|Loại xịn cũng cháy.|良品でも切れます。
-Sét lan truyền|雷サージ|Không có sét mà vẫn cháy đều mỗi tháng.|雷がなくても切れます。
*Cắt điện trạm theo phiếu, chuyển nấc phân áp xuống một nấc, đo lại cả lúc cao điểm|作業票により停電しタップを1段下げ、ピーク時も測定|Mỗi nấc 2,5 %: 254 về khoảng 248, xuống hai nấc về 241. Phải kiểm cả lúc tải nặng để không bị thấp áp.|1段2.5%。ピーク時に低くなりすぎないか確認。
/Lắp ổn áp cho từng tầng|各階に安定器|Đắt gấp trăm lần vặn một cái núm.|タップ変更の百倍の費用です。
/Chuyển nấc khi máy biến áp đang có điện|通電のままタップ切替|Bộ đổi nấc không tải mà vặn lúc có điện là phóng hồ quang nổ máy.|無電圧タップ切替器は通電中操作で爆発します。
=Đồ điện chết đều đều: đặt máy ghi áp qua đêm.|機器が定期的に壊れるなら、一晩電圧を記録する。
#sn13|2|nha|Sạc xe điện làm nhảy aptomat tổng|EV充電で主幹が落ちる
?Từ ngày mua xe điện, đêm nào sạc cũng nhảy tổng.|EVを買ってから、充電のたびに主幹が落ちます。
HOI:Sạc 7 kW lúc 10 giờ tối, lúc đó hai máy lạnh và bình nóng lạnh cùng chạy.|22時に7kW充電、エアコン2台と給湯器も同時。
I:Tổng 57 A trên aptomat 50 A.|主幹50Aに57A。
CT:Bộ sạc có chức năng hẹn giờ và giới hạn dòng, chưa bật.|充電器に予約・電流制限機能あり(未使用)。
+Quá tải do sạc trùng giờ cao điểm trong nhà|家庭内ピークと充電の重複|7 kW ăn 32 A, cộng 25 A đồ khác.|7kW=32A+他25A。
-Bộ sạc rò điện|充電器の漏電|Rò thì chống giật nhảy, không phải aptomat tổng.|漏電なら漏電遮断器が落ちます。
-Aptomat tổng hỏng|主幹の故障|57 A trên 50 A nhảy là đúng.|正しい動作です。
*Hẹn giờ sạc sau 23 giờ và đặt giới hạn 20 A, hoặc lắp bộ cân bằng tải|23時以降に予約し20Aに制限、または負荷調整装置|Đêm khuya tải nhà thấp, vẫn đủ đầy pin tới sáng.|朝までに十分充電できます。
/Thay aptomat tổng 80 A|主幹を80Aに|Dây vào nhà và công tơ không chịu được.|引込線とメーターが耐えません。
/Cắm sạc bằng ổ bếp|台所コンセントで充電|Ổ thường không chịu 32 A suốt tám tiếng, chảy ổ.|一般コンセントは連続32Aに耐えません。
=Tải chạy nhiều giờ liền như sạc xe phải tính hệ số đồng thời bằng 1.|長時間負荷は同時率1で計算する。
#sn14|2|nha|Camera, modem cháy sau dông|雷雨の後に通信機器が故障
?Sau trận dông, modem, đầu ghi camera và tivi chết hết, còn tủ lạnh, quạt không sao.|雷雨の後、モデム、録画機、テレビが全滅。冷蔵庫や扇風機は無事。
HOI:Không có sét đánh trúng nhà. Dây camera chạy ngoài trời 60 m.|直撃はない。屋外に60mのカメラ線。
NHIN:Cổng mạng của đầu ghi cháy đen, cổng nguồn còn nguyên.|録画機のLAN端子が焦げ、電源部は無傷。
BV:Tủ điện có chống sét lan truyền loại 2. Đường mạng, đường camera không có gì.|電源にはクラス2 SPDあり。通信線は無保護。
+Xung sét cảm ứng vào dây camera và dây mạng ngoài trời|屋外通信線への誘導雷|Xung đi đường tín hiệu, chống sét nguồn không đỡ được.|信号線から侵入し、電源側SPDでは防げません。
-Điện lưới tăng áp|電源の過電圧|Cổng nguồn không hỏng, tủ lạnh vẫn sống.|電源部は無事です。
-Chống sét nguồn hỏng|電源SPDの故障|Nó làm đúng phần của nó.|電源側は機能しました。
*Lắp chống sét cho từng đường tín hiệu đi ngoài trời, nối chung về một điểm tiếp địa|屋外信号線すべてにSPDを付け、接地を一点に集約|Mọi dây vào nhà phải qua chống sét tại cùng một chỗ.|家に入る全線を同じ場所で保護。
/Lắp thêm chống sét nguồn to hơn|電源SPDを大きくする|Xung không đi đường đó.|侵入経路が違います。
/Đóng cọc tiếp địa riêng cho camera|カメラ用に別の接地極|Hai cọc riêng tạo chênh áp giữa hai hệ, hỏng nhiều hơn.|接地間の電位差で被害が増えます。
=Chống sét phải bịt MỌI đường vào: nguồn, mạng, ăng ten, camera.|雷対策は全ての侵入経路(電源・LAN・アンテナ)に。
#sn15|3|nha|Mùi khét không tìm ra|原因不明の焦げ臭
?Nhà tôi thỉnh thoảng có mùi khét nhựa, buổi tối rõ hơn, mà nhìn đâu cũng không thấy cháy.|時々、特に夜に樹脂の焦げた臭いがしますが、見つかりません。
HOI:Mùi rõ nhất gần tủ điện, lúc bật bếp từ và máy lạnh.|分電盤付近、IHとエアコン使用時に強い。
NH:Aptomat bếp từ: cọc dưới 118 °C, các cọc khác 35 °C.|IH用遮断器の下端子118℃、他は35℃。
TX:Ốc cọc dưới vặn thêm được gần một vòng. Nhựa quanh cọc đã nâu.|端子ねじがほぼ1回転締まる。樹脂が変色。
+Cọc aptomat lỏng, tiếp xúc nóng đỏ|端子の緩みによる過熱|Nhiệt tỉ lệ với bình phương dòng, nên chỉ khét khi tải lớn.|発熱は電流の2乗なので大負荷時だけ臭います。
-Aptomat quá tải|過負荷|Dòng dưới định mức, chỉ một cọc nóng.|定格以下で、1端子だけ熱い。
-Dây âm tường chập|壁内短絡|Chập thì aptomat nhảy.|短絡なら遮断します。
*Cắt điện, cắt bỏ đoạn dây cháy, thay aptomat, siết bằng tua vít lực|停電し、焦げた線を切り、遮断器を交換、トルク管理で締付|Cọc đã nung nóng mất độ đàn hồi, siết lại cũng lỏng tiếp.|熱で弱った端子は再締付しても緩みます。
/Siết chặt lại là xong|締め直すだけ|Nhựa đã lão hóa, vài tuần sau khét lại.|数週間で再発します。
/Lắp quạt thổi tủ điện|盤にファンを付ける|Giấu triệu chứng trong khi mối nối tiếp tục cháy.|症状を隠すだけです。
=Một cọc nóng, các cọc khác nguội: lỏng. Cả ba cùng nóng: quá tải.|1端子だけ熱い=緩み。全部熱い=過負荷。
#sn16|2|ktdien|Máy bơm chữa cháy không chạy khi thử|消防ポンプが試験で起動しない
?Hôm nay diễn tập chữa cháy, bơm điện không chịu chạy!|消防訓練で電動ポンプが起動しません!
NHIN:Công tắc chế độ để ở MAN, không phải AUTO.|切替スイッチが手動になっている。
CB:Công tắc áp suất đóng tốt khi tụt áp.|圧力スイッチは低圧で正常に閉じる。
LOG:Sổ trực: 3 tuần trước bơm chạy ồn nên bảo vệ vặn sang MAN.|日誌:3週間前、騒音のため警備員が手動に。
+Công tắc bị để ở chế độ tay|手動位置のまま放置|Ở MAN thì công tắc áp suất không ra lệnh được.|手動では圧力スイッチが効きません。
-Cháy động cơ bơm|モーター焼損|Bấm tay thì bơm chạy tốt.|手動起動では正常です。
-Công tắc áp suất hỏng|圧力スイッチ不良|Đã thử, đóng tốt.|正常です。
*Trả về AUTO, niêm phong công tắc, báo đèn lỗi khi không ở AUTO, thử hằng tuần|自動に戻し封印、自動以外で警報、毎週試験|Hệ chữa cháy phải báo động ngay khi bị tắt tự động.|自動解除時に警報が出る設計に。
/Dặn bảo vệ nhớ vặn lại|警備員に注意するだけ|Người ta sẽ lại quên.|また忘れます。
/Bỏ luôn công tắc chế độ|切替スイッチを撤去|Lúc bảo trì không cô lập được bơm.|保守ができなくなります。
=Lỗi của người cũng là lỗi kỹ thuật: thiết kế để không ai quên được.|人のミスも設計で防ぐ。
#sn17|3|ktdien|Dây trung tính tòa văn phòng nóng đỏ|オフィスビルの中性線が過熱
?Dây trung tính ở tủ tầng 9 nóng đến mức chảy nhãn, trong khi dây pha chỉ ấm.|9階盤の中性線が熱くラベルが溶けました。相線はぬるい程度。
I:Ba pha: 62, 65, 60 A, khá cân.|三相62・65・60Aでほぼ平衡。
IN:Trung tính: 104 A!|中性線104A!
SO:Dòng trung tính toàn tần số 150 Hz, sóng hài bậc 3.|中性線電流は150Hz(第3高調波)が主。
+Sóng hài bậc 3 từ máy tính và đèn LED cộng dồn ở trung tính|PC・LEDの第3高調波が中性線で加算|Sóng bậc 3 của ba pha cùng pha nhau nên không triệt tiêu mà cộng lại.|三相の第3高調波は同相なので加算されます。
-Lệch pha|不平衡|Ba pha gần bằng nhau, lệch pha chỉ cho vài ampe.|ほぼ平衡しています。
-Trung tính bị chập đất|中性線の地絡|Tần số 150 Hz chỉ rõ là sóng hài.|150Hzが高調波を示しています。
*Tăng cỡ trung tính gấp đôi, thêm bộ lọc bậc 3, chia tải điện tử ra nhiều nhánh|中性線を2倍に、第3次フィルタ、電子負荷を分散|Tiêu chuẩn cho phép trung tính phải LỚN hơn pha khi sóng hài bậc 3 cao.|第3高調波が多いと中性線は相線より太くします。
/Lắp aptomat cho riêng dây trung tính|中性線だけに遮断器|Trung tính nhảy một mình là mất trung tính, cháy hết máy tính.|中性線だけ切れると過電圧で全滅します。
/Lắp tụ bù|力率改善コンデンサを追加|Tụ có thể cộng hưởng làm sóng hài tệ hơn.|共振で悪化する恐れ。
=Trung tính nóng hơn pha: đo sóng hài bậc 3.|中性線が相より熱いなら第3高調波を測る。
#sn18|2|nha|Chuông cửa reo liên tục|ドアベルが鳴り続ける
?Chuông cửa không dây reo cả ngày, thay pin rồi vẫn reo.|ワイヤレスチャイムが一日中鳴ります。電池交換済み。
NHIN:Nút bấm ngoài cổng đọng nước, lá tiếp điểm rỉ xanh.|門のボタンに水、接点が緑青。
OM:Nút không nhấn mà đo được 800 Ω.|押していないのに800Ω。
+Nước và rỉ làm nút bấm dính mạch|水と錆でボタンが導通|800 Ω đủ cho mạch phát tưởng là đang nhấn.|800Ωでも押下と判定されます。
-Trùng sóng nhà bên|隣と混信|Tháo pin nút nhà mình là hết reo.|自宅ボタンの電池を外すと止まります。
-Pin yếu|電池切れ|Pin mới mà vẫn vậy.|新品でも同じです。
*Thay nút loại kín nước, gắn dưới mái che, lỗ thoát nước quay xuống|防水ボタンを庇の下に設置|Dứt điểm.|再発防止。
/Xịt dầu chống rỉ rồi dùng tiếp|防錆油を吹く|Vài tuần sau rỉ lại.|すぐ錆びます。
/Bọc nilon|ビニールで包む|Hơi nước ngưng bên trong còn tệ hơn.|結露で悪化します。
=Tiếp điểm ngoài trời: 90 % là nước và rỉ.|屋外接点の故障は9割が水と錆。
#sn19|3|mai|Điện mặt trời mái nhà báo lỗi buổi sáng|屋根の太陽光が朝だけエラー
?Inverter mặt trời sáng nào cũng báo "ISO FAULT", tới 10 giờ thì tự chạy lại.|毎朝「ISO FAULT」、10時ごろ自然復帰します。
LOG:Điện trở cách điện lúc 6 giờ: 0,18 MΩ, 10 giờ: 2,6 MΩ. Ngưỡng 1 MΩ.|絶縁抵抗6時0.18MΩ、10時2.6MΩ。しきい値1MΩ。
MG:Chuỗi 1: 30 MΩ. Chuỗi 2: 0,2 MΩ lúc còn sương.|ストリング1:30MΩ、2:0.2MΩ(朝露時)。
NHIN:Dây chuỗi 2 cọ vào cạnh khung nhôm, tróc vỏ một chỗ.|ストリング2の線が架台の角で擦れ被覆損傷。
+Dây DC chuỗi 2 tróc vỏ, sương đêm làm rò ra khung|ストリング2のDC線損傷、朝露で架台へ漏電|Nắng lên khô sương thì cách điện phục hồi.|乾くと絶縁が回復します。
-Inverter hỏng|PCS故障|Nó đo đúng, chuỗi 2 rò thật.|正しく検出しています。
-Tấm pin bẩn|パネルの汚れ|Bẩn làm giảm công suất, không làm tụt cách điện.|絶縁低下の原因ではありません。
*Che pin hoặc chờ tối, ngắt công tắc DC, thay đoạn dây, luồn ống và kẹp tránh cạnh sắc|日没後か遮光しDC開閉器を切り、線を交換、保護管と固定|Dây DC có nắng là có điện, cắt aptomat AC không làm nó chết.|日光があればDCは常に充電。ACを切っても無意味です。
/Hạ ngưỡng báo lỗi trong inverter|しきい値を下げる|Tắt còi báo cháy trong khi dây đang rò trên mái tôn.|警報を消すだけで危険が残ります。
/Chờ 10 giờ tự hết, kệ nó|放置する|Chỗ tróc rộng dần, tới ngày phóng hồ quang DC cháy mái.|やがてDCアークで火災に。
=Điện một chiều của pin mặt trời không tắt được bằng aptomat, chỉ tắt bằng bóng tối.|太陽光のDCは暗闇でしか止まらない。
#sn20|2|nha|Bếp từ báo lỗi, aptomat không nhảy|IHがエラー、ブレーカは正常
?Bếp từ mới mua đặt ở nhà cũ thì báo lỗi E3, mang qua nhà con thì chạy ngon.|新しいIHが古い家でE3エラー、子供の家では正常です。
LOG:E3 là điện áp thấp.|E3は低電圧。
V:Chưa nấu 216 V. Bật mức cao nhất: 176 V.|待機216V、最大出力時176V。
BV:Ổ bếp nối ké từ ổ phòng khách bằng dây 1,5 mm² dài 25 m.|台所は居間から1.5mm²・25mで延長。
+Dây cấp bếp quá nhỏ và dài, sụt áp nặng|給電線が細く長く電圧降下|2 × 25 m dây 1,5 có khoảng 0,58 Ω. Dòng 15 A sụt gần 9 V, cộng đoạn trước và các mối nối mới ra 40 V.|往復0.58Ω、さらに手前の配線と接続部の降下が加わります。
-Bếp lỗi|IH不良|Sang nhà khác chạy tốt.|別の家では正常。
-Điện lực yếu|供給電圧低下|Lúc không tải đủ 216 V, chỉ sụt khi bếp chạy.|無負荷では正常です。
*Kéo đường riêng 4 mm² từ tủ tổng, aptomat 20–25 A|分電盤から4mm²の専用線、20〜25A|Sụt áp còn vài vôn.|降下は数Vに。
/Mua ổn áp 5 kVA|5kVA安定器を買う|Ổn áp kéo dòng lớn hơn qua đúng sợi dây bé, cháy dây.|細い線にさらに電流が流れ危険です。
/Chỉ nấu mức nhỏ|弱火だけで使う|Dây vẫn nóng và ngày nào đó có người bật to.|根本解決になりません。
=Máy tốt ở chỗ này, lỗi ở chỗ kia: đi đo nguồn, đừng sửa máy.|場所で変わる故障は機器でなく電源を測る。
#sn21|3|ktdien|Máy phát chung cư chạy mà không có điện|発電機は回るが給電されない
?Mất điện lưới, máy phát nổ máy rồi mà cả tòa vẫn tối om!|停電、発電機は運転中なのに建物は真っ暗です!
V:Đầu ra máy phát 401 V, 50 Hz. Đầu ra ATS: 0 V.|発電機401V・50Hz、ATS出力0V。
LOG:ATS báo "GEN FREQ LOW" lúc đầu, nay đã hết nhưng vẫn chờ.|ATSに「GEN FREQ LOW」、現在は解消し待機中。
CT:Bộ điều khiển ATS đặt thời gian chờ máy phát ổn định 600 giây.|ATSの安定待ち時間が600秒。
+Thời gian chờ chuyển nguồn đặt quá dài|切替待ち時間の設定過大|Thông thường 5–10 giây, ai đó đặt 600.|通常5〜10秒のところ600秒。
-Máy phát hỏng|発電機故障|Áp và tần số đều tốt.|電圧・周波数とも正常。
-Công tắc tơ ATS cháy|ATS接触器焼損|Bấm tay thì đóng được.|手動では投入できます。
*Chuyển tay theo quy trình để có điện ngay, rồi đặt lại 10 giây và thử có tải hằng tháng|手順に従い手動切替、設定を10秒に戻し毎月負荷試験|Có điện trước, chỉnh sau. Thử không tải thì không phát hiện được lỗi này.|無負荷試験では発見できません。
/Đấu thẳng máy phát vào thanh cái|発電機を母線に直結|Lưới có lại là hai nguồn đâm nhau, và điện ngược ra lưới giết thợ điện lực.|復電時に衝突し、逆送電で作業員が感電します。
/Tắt máy đề lại|再始動する|Vẫn chờ 600 giây.|同じ結果です。
=Nguồn dự phòng phải thử CÓ TẢI và thử cả chuỗi, không chỉ nổ máy.|非常電源は負荷をかけて一連で試験する。
#sn22|2|nha|Tê tay khi chạm laptop, tủ lạnh|ノートPCや冷蔵庫でピリッとする
?Chạm vỏ laptop đang sạc thấy rần rần, chạm tủ lạnh cũng vậy.|充電中のPCや冷蔵庫に触れるとピリピリします。
HOI:Nhà cũ, ổ cắm hai lỗ, không có dây tiếp địa.|古い家で接地なし2極コンセント。
V:Vỏ tủ lạnh với nền: 105 V (đồng hồ số). Chạm bóng thử 15 W thì về 1 V.|冷蔵庫筐体と床105V(デジタル)、15W試験灯で1V。
MG:Cách điện tủ lạnh và laptop đều tốt.|絶縁はどちらも良好。
+Dòng rò nhỏ qua tụ lọc nhiễu, không có tiếp địa để thoát|ノイズフィルタの微小電流が接地なしで残る|Hai tụ lọc chia đôi áp nguồn nên vỏ nổi lên khoảng một nửa. Dòng chỉ cỡ dưới 1 mA.|フィルタで電源の約半分が筐体に現れます。電流は1mA未満。
-Tủ lạnh chập vỏ|冷蔵庫の漏電|Cách điện tốt, và có tải nhỏ là áp mất ngay.|絶縁良好で、小負荷で電圧が消えます。
-Điện lưới nhiễm vào nền|床への漏電|Hiện tượng chỉ ở máy có lọc nhiễu.|フィルタ付き機器だけです。
*Kéo dây tiếp địa, thay ổ ba lỗ, lắp chống giật 30 mA|接地線を敷設し3極コンセントと漏電遮断器|Chưa nguy hiểm ngay, nhưng nếu máy rò thật thì vỏ sẽ có đủ 220 V.|今は危険でなくても、本当の漏電時に致命的です。
/Đảo đầu phích cắm|プラグを逆に差す|Đôi khi đỡ tê nhưng không tạo ra tiếp địa.|接地にはなりません。
/Nối vỏ máy vào dây nguội ở ổ cắm|筐体を中性線につなぐ|Đứt dây nguội là vỏ thành 220 V. Cấm.|中性線断線で筐体が充電します。禁止。
=Phân biệt "áp ma" và rò thật bằng cách cho một tải nhỏ ăn thử.|幽霊電圧と漏電は小負荷で見分ける。
#sn23|3|ktdien|Aptomat tổng nhảy thay vì aptomat nhánh|分岐でなく主幹が先に落ちる
?Một ổ cắm tầng 3 chập mà cả tòa nhà mất điện!|3階のコンセント1つの短絡で全館停電しました!
BV:Nhánh C16. Tổng tầng C63. Tổng tòa: MCCB 160 A, phần cắt nhanh chỉnh 5 × In, trễ 0.|分岐C16、階主幹C63、全館MCCB160A・瞬時5倍・遅延0。
LOG:MCCB ghi dòng cắt 1,9 kA.|MCCBの遮断電流記録1.9kA。
CT:Đường cong cắt của MCCB chồng lên C63 và C16 ở vùng trên 800 A.|800A超でMCCB・C63・C16の特性が重なる。
+Phối hợp bảo vệ không chọn lọc|保護協調の不備|Dòng 1,9 kA vượt ngưỡng nhanh của cả ba cấp, ai nhanh hơn thì cắt trước.|1.9kAは3段すべての瞬時域に入ります。
-MCCB hỏng|MCCB故障|Nó cắt đúng theo cài đặt.|設定どおりです。
-Ổ cắm đấu sai pha|コンセントの誤配線|Chập là chập, vấn đề là sao lan lên tổng.|問題は停電範囲です。
*Nâng ngưỡng nhanh MCCB lên 10–12 × In và đặt trễ ngắn 0,1–0,2 s, kiểm lại sức chịu của thanh cái, tra bảng chọn lọc của hãng|瞬時を10〜12倍、短限時0.1〜0.2秒に。母線耐量とメーカー協調表を確認|Cấp dưới có thời gian cắt trước.|下位が先に遮断します。
/Thay aptomat nhánh bằng 6 A|分岐を6Aに|Ổ cắm không dùng được gì, mà chập vẫn lan lên.|短絡時は変わりません。
/Bỏ bảo vệ nhanh của MCCB|MCCBの瞬時を無効化|Chập ngay thanh cái tổng thì nổ cả phòng điện.|母線短絡時に大事故になります。
=Chọn lọc: chỗ gần sự cố nhất phải cắt trước. Vẽ đường cong chồng lên nhau mà xem.|選択遮断:事故点に最も近い所が先に切れること。特性曲線を重ねて確認。
#sn24|2|nha|Máy giặt giật tay khi trời nồm|湿気の多い日に洗濯機で感電
?Hôm nào trời nồm là chạm máy giặt bị giật nhẹ, hôm khô thì không.|湿気の多い日だけ洗濯機に触るとピリッとします。
V:Vỏ máy với nền nhà tắm: 41 V khi có tải thử.|筐体と浴室床:負荷をかけても41V。
OM:Chấu tiếp địa ổ cắm với thanh PE trong tủ: OL.|コンセント接地極と盤PE間:OL。
MG:Máy giặt với vỏ: 0,3 MΩ, hôm khô 20 MΩ.|洗濯機の絶縁0.3MΩ、乾燥時20MΩ。
+Máy ẩm rò nhẹ, cộng với dây tiếp địa bị đứt|湿気による漏電と接地線断線の重複|Một lỗi thì chưa giật, hai lỗi cùng lúc mới giật.|2つの故障が重なって感電します。
-Chỉ do trời ẩm|湿気だけが原因|Tiếp địa tốt thì vỏ không thể có 41 V.|接地が正常なら41Vは出ません。
-Ổ cắm đấu ngược|極性逆|Không gây ra áp trên vỏ.|筐体電圧の原因ではありません。
*Nối lại dây tiếp địa, lắp chống giật 30 mA, sấy và vệ sinh máy, kê cao khỏi nền ướt|接地線を復旧、30mA漏電遮断器、乾燥・清掃、床から上げる|Sửa cả hai lỗi.|両方を直します。
/Lót thảm cao su trước máy|ゴムマットを敷く|Trẻ con đứng ngoài thảm thì sao?|マットの外では感電します。
/Rút phích mỗi khi trời nồm|湿気の日は抜いておく|Quên một lần là đủ.|一度忘れたら終わりです。
=Tai nạn thường là hai lỗi nhỏ gặp nhau. Tìm được một lỗi thì tìm tiếp lỗi thứ hai.|事故は小さな故障の重なり。1つ見つけても2つ目を探す。
#sn25|3|ktdien|Phòng máy chủ nhảy chống giật ngẫu nhiên|サーバー室の漏電遮断器が不定期に落ちる
?Chống giật 30 mA của phòng máy chủ nhảy bất chợt, tuần một hai lần, không theo giờ nào.|サーバー室の30mA漏電遮断器が週1〜2回、不規則に落ちます。
IN:Dòng rò thường trực đo trên dây tiếp địa: 21 mA.|接地線の常時漏れ電流21mA。
MG:Từng máy đều trên 50 MΩ.|各機器とも50MΩ以上。
BV:Một chống giật nuôi 14 máy chủ, mỗi máy có lọc nhiễu rò khoảng 1,5 mA.|1台の遮断器で14台、各フィルタ漏れ約1.5mA。
+Tổng dòng rò của nhiều bộ lọc nhiễu sát ngưỡng cắt|多数のノイズフィルタ漏れ電流の合計がしきい値に接近|21 mA thường trực, chống giật 30 mA được phép cắt từ 15 mA, thêm xung nhỏ là nhảy.|30mA形は15mAから動作し得るため、小さなサージで落ちます。
-Một máy chủ bị rò|1台の漏電|Từng máy cách điện đều tốt.|全台の絶縁は良好です。
-Chống giật hỏng|遮断器不良|Thử 15–30 mA cắt đúng.|特性は正常です。
*Chia ra 4 nhánh chống giật riêng, loại A chống nhiễu, mỗi nhánh rò dưới 9 mA|4回路に分けA形・耐サージ形を使い各9mA未満に|Quy tắc: rò thường trực không quá 30 % ngưỡng.|常時漏れはしきい値の30%以下に。
/Thay bằng loại 300 mA|300mA形に交換|Mất bảo vệ người ở ổ cắm.|人の保護が失われます。
/Cắt bỏ dây tiếp địa máy chủ cho hết rò|サーバーの接地を外す|Vỏ 14 máy nổi áp, và bộ lọc mất tác dụng.|筐体が充電し、フィルタも無効になります。
=Chống giật nhảy ngẫu nhiên: cộng dòng rò thường trực của mọi thiết bị lại.|不規則な動作は常時漏れ電流の合計を疑う。
`));
})();
