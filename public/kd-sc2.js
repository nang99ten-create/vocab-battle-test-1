/* KỸ SƯ ĐIỆN: hồ sơ sự cố, tập 2: nhà máy, tủ điện, động cơ (sx). Cách ghi: đầu tệp kd-benh.js */
(function () {
  'use strict';
  window.KD.SC.L.push(...window.KD.docBenh('sx', String.raw`
#sx1|1|nhamay|Động cơ băng tải cứ nhảy nhiệt|コンベヤのモーターがサーマルトリップ
?Băng tải 3 chạy chừng 15 phút là rơ le nhiệt nhảy. Thợ ca trước vặn núm lên cao hơn, giờ máy nóng khét.|コンベヤ3が15分でサーマル動作。前の担当が設定を上げたら焦げ臭くなりました。
I:5,9 – 5,8 – 6,0 A. Biển máy ghi 4,9 A.|5.9・5.8・6.0A。銘板4.9A。
CO:Con lăn cuối kẹt cứng vì bao bì cuốn vào.|末端ローラに包材が巻き付き固着。
NH:Vỏ động cơ 104 °C, bạc đạn bình thường.|モーター104℃、軸受は正常。
+Băng tải bị kẹt cơ khí, động cơ kéo quá tải|機械的な固着による過負荷|Ba pha cùng cao và đều nhau: lỗi nằm ở tải, không ở điện.|三相均等に高い=負荷側の問題。
-Mất một pha|欠相|Mất pha thì một dây bằng 0, hai dây kia vọt cao.|欠相なら1相が0になります。
-Rơ le nhiệt hỏng|サーマル不良|Dòng vượt thật, nó cắt đúng.|正しく動作しています。
*Gỡ kẹt, thay con lăn, trả núm về 4,9 A|異物除去、ローラ交換、設定を4.9Aに戻す|Sửa gốc và trả lại lớp bảo vệ.|原因を除き保護を戻す。
/Lắp động cơ 4 kW|4kWに交換|Con lăn kẹt thì đứt dây băng.|ベルトが切れます。
/Giữ núm ở 7 A và thêm quạt thổi|7Aのまま送風|Động cơ cháy trong vài tuần.|数週間で焼損します。
=Ba pha cao đều là cơ khí. Một pha khác hai pha kia là điện.|三相均等に高ければ機械、不揃いなら電気。
#sx2|2|nhamay|Động cơ gầm, không quay|モーターがうなって回らない
?Bơm số 2 bật lên kêu ù rất to rồi nhảy. Hôm qua còn chạy.|ポンプ2が大きくうなってトリップ。昨日は正常でした。
I:31 A – 0 A – 31 A trong vài giây rồi nhảy.|31A・0A・31A、数秒でトリップ。
V:Trước công tắc tơ đủ ba pha. Sau công tắc tơ: pha L2 mất.|接触器一次は三相正常、二次のL2が0。
OM:Cực 3–4 của KM2 hở khi ấn tay.|KM2の3–4が手動投入でも開。
+Mất một pha do cực 3–4 của công tắc tơ cháy|接触器3–4極の焼損による欠相|Hai pha không tạo được từ trường quay lúc đứng yên, động cơ chỉ rung và hút dòng khóa.|2相では回転磁界ができず拘束電流が流れます。
-Bơm kẹt|ポンプ固着|Kẹt thì cả ba pha đều có dòng lớn.|固着なら三相とも大電流。
-Đấu sai sao tam giác|Y/Δ誤配線|Hôm qua còn chạy, không ai đấu lại.|昨日まで正常です。
*Cắt, khóa, thay công tắc tơ, đo lại dòng ba pha, xem vì sao cực cháy|施錠し接触器交換、三相電流を再測定、焼損原因を調査|Cực cháy thường vì dây lỏng hoặc đóng cắt quá dày.|緩みか高頻度開閉が原因です。
/Bấm chạy lại vài lần xem được không|何度か再始動|Mỗi lần là 31 A nung cuộn dây, chưa tới 1 phút là cháy.|巻線が1分足らずで焼けます。
/Nối tắt cực cháy bằng dây|焼けた極を短絡|Pha đó sẽ có điện mãi mãi, kể cả khi bấm dừng.|停止しても1相が充電し続けます。
=Ù mà không quay: kẹp dòng ba pha trước tiên.|うなって回らない時はまず三相電流。
#sx3|2|nhamay|Bạc đạn động cơ biến tần hỏng liên tục|インバータ駆動モーターの軸受が何度も壊れる
?Quạt 45 kW chạy biến tần, cứ 4 tháng lại thay bạc đạn. Thợ cơ khí thề là lắp đúng.|45kWファン、4か月ごとに軸受交換。機械担当は正しく組んだと言います。
CO:Mặt lăn bạc đạn có vằn đều như bàn giặt.|軸受軌道面に洗濯板状の縞模様。
SO:Điện áp giữa trục và vỏ: xung tới 24 V.|軸–筐体間に最大24Vのパルス。
BV:Cáp động cơ dài 60 m, không phải cáp chống nhiễu, tiếp địa bằng dây tròn mảnh.|モーターケーブル60m、非シールド、接地は細い丸線。
+Dòng điện trục do xung biến tần phóng qua bạc đạn|インバータのパルスによる軸電流(電食)|Mỗi xung bắn một tia lửa li ti qua màng mỡ, lâu ngày thành vằn.|油膜を貫く微小放電が縞を作ります。
-Mỡ kém|グリス不良|Mỡ kém làm tróc, không tạo vằn đều.|均一な縞にはなりません。
-Lệch tâm khớp nối|芯ずれ|Lệch tâm mòn một phía.|片側だけ摩耗します。
*Lắp chổi tiếp địa trục, bạc đạn cách điện phía không tải, cáp chống nhiễu nối đất hai đầu 360°|軸接地ブラシ、反負荷側に絶縁軸受、シールドケーブル両端360°接地|Cho dòng đường khác để đi, và chặn đường qua bạc đạn.|電流の逃げ道を作り軸受経路を断つ。
/Bơm mỡ nhiều hơn|グリス増量|Mỡ nhiều quá còn làm nóng.|過熱の原因になります。
/Tăng tần số đóng cắt cho êm|キャリア周波数を上げる|Nhiều xung hơn, hỏng nhanh hơn.|パルスが増え悪化します。
=Bạc đạn vằn bàn giặt: dòng điện trục, không phải lỗi thợ cơ khí.|洗濯板状の縞は軸電流の証拠。
#sx4|3|nhamay|PLC chạy loạn khi bật máy hàn|溶接機を使うとPLCが誤動作
?Cứ xưởng bên bật máy hàn là PLC dây chuyền đếm sai, có lúc tự nhảy bước.|隣で溶接するとPLCのカウントが狂い、勝手に工程が進みます。
CB:Đầu vào I3 nhấp nháy khi hàn, dù cảm biến không có vật.|溶接時、物がないのに入力I3が点滅。
BV:Cáp cảm biến đi chung máng với cáp động lực máy hàn 30 m.|センサ線が溶接機の動力線と同じダクトで30m。
SO:Xung nhiễu 18–20 V, rộng 2 ms trên dây tín hiệu.|信号線に18〜20V、2msのノイズ。
+Nhiễu cảm ứng từ cáp hàn sang cáp tín hiệu|溶接ケーブルから信号線への誘導ノイズ|Xung vượt ngưỡng 15 V của đầu vào 24 V là PLC thấy mức 1.|15Vを超えるとPLCはONと判断します。
-PLC hỏng|PLC故障|Không hàn thì chạy tốt cả ngày.|溶接しなければ正常です。
-Lỗi chương trình|プログラム不良|Đầu vào nhấp nháy thật, chương trình chỉ làm theo.|入力が実際に変化しています。
*Tách máng, dùng cáp chống nhiễu xoắn đôi nối đất một đầu, đặt lọc đầu vào 10 ms|ダクト分離、シールド付ツイスト線(片端接地)、入力フィルタ10ms|Cách ly nguồn nhiễu rồi mới lọc.|まず離し、次に除去する。
/Thay PLC đời mới|新型PLCに交換|PLC mới cũng đọc 20 V là mức 1.|同じく誤読します。
/Cấm hàn trong giờ chạy máy|運転中は溶接禁止|Không giữ được lâu, và lần tới là nguồn nhiễu khác.|根本対策ではありません。
=Tín hiệu và động lực đi riêng, cắt nhau thì cắt vuông góc.|信号線と動力線は分離、交差は直角に。
#sx5|3|nhamay|Cả dây chuyền dừng vì chớp áp 0,1 giây|0.1秒の瞬低でライン全停止
?Một tháng bốn lần cả dây chuyền dừng cùng lúc, đèn chỉ chớp nhẹ. Mỗi lần mất 2 tiếng khởi động lại.|月4回、照明が一瞬ちらつくだけでライン全体が停止。復旧に毎回2時間。
CL:Áp tụt còn 52 % trong 90 ms, trùng giờ sét quanh lưới 110 kV.|90msの間52%に低下、110kV系の落雷と一致。
LOG:Biến tần báo thấp áp thanh cái DC. PLC không dừng.|インバータがDC母線低電圧。PLCは停止せず。
CT:Công tắc tơ 230 VAC nhả khi áp dưới khoảng 55 %. Biến tần cài dừng ngay khi thấp áp.|230V接触器は約55%以下で開放。インバータは低電圧で即停止設定。
+Sụt áp ngắn từ lưới làm công tắc tơ nhả và biến tần dừng|系統の瞬低で接触器開放・インバータ停止|90 ms là đủ để công tắc tơ rơi ra.|90msで接触器は落ちます。
-Máy biến áp nhà máy yếu|工場変圧器の容量不足|Sự kiện trùng với sét trên lưới, không trùng tải.|負荷でなく落雷と一致します。
-PLC lỗi nguồn|PLC電源不良|PLC vẫn chạy.|PLCは動作しています。
*Nuôi mạch điều khiển bằng UPS hoặc nguồn 24 VDC có tụ, bật chức năng vượt sụt áp và tự bắt tốc độ của biến tần|制御電源をUPS/DC24V化、インバータの瞬低継続・速度サーチを有効化|Vài triệu cho điều khiển, thay vì UPS cho cả 400 kW động lực.|制御だけ守れば安価です。
/Mua UPS cho toàn nhà máy|工場全体のUPS|Đắt khủng khiếp và không cần.|過大投資です。
/Kiện điện lực đòi không bao giờ sụt áp|電力会社に瞬低ゼロを要求|Sét đánh thì không ai tránh được sụt áp ngắn.|落雷による瞬低は避けられません。
=Sụt áp ngắn: chỉ cần giữ phần điều khiển sống qua 0,2 giây.|瞬低対策は制御回路を0.2秒保たせること。
#sx6|3|ktdien|Tủ tụ bù nổ|力率改善コンデンサの爆発
?Tủ tụ bù nổ hai bình trong tháng, vỏ phồng như lon nước ngọt!|コンデンサが月に2本破裂、缶のように膨らみました!
I:Dòng mỗi bình 50 kVAr: 98 A, định mức 72 A.|50kvarあたり98A、定格72A。
SO:Bậc 7 chiếm 38 % trong dòng tụ. Méo điện áp 9 %.|コンデンサ電流に第7次38%。電圧歪み9%。
BV:Xưởng vừa lắp 300 kW biến tần. Tụ không có cuộn kháng.|300kWのインバータを増設。直列リアクトルなし。
+Cộng hưởng giữa tụ và máy biến áp ở gần bậc 7|コンデンサと変圧器が第7次付近で共振|Tần số cộng hưởng ≈ 50 × √(Sn.m / Qtụ). Sóng hài biến tần trúng vào đó được khuếch đại.|共振次数=√(短絡容量/コンデンサ容量)。インバータの高調波を増幅します。
-Tụ giả|粗悪品|Dòng đo thật đã vượt định mức 36 %, tụ nào cũng chết.|実電流が36%超過しています。
-Quá áp lưới|過電圧|Áp cơ bản bình thường, méo mới là vấn đề.|基本波は正常です。
*Thay bằng bộ tụ có cuộn kháng 7 %, tụ chịu áp 480–525 V, tính lại tần số cộng hưởng|7%直列リアクトル付き、480〜525V品に交換し再計算|Cuộn kháng 7 % kéo cộng hưởng xuống 189 Hz, dưới bậc 5.|7%で共振点は189Hz、第5次より下に。
/Thay tụ cùng loại, to hơn|同型で容量を増やす|Cộng hưởng dời sang bậc 5 còn nặng hơn.|第5次に近づき悪化します。
/Bỏ hẳn tụ bù|撤去|Chịu phạt cosφ hằng tháng, và sóng hài vẫn còn.|力率の割増料金が発生します。
=Có biến tần thì tụ bù phải có cuộn kháng.|インバータがあるならリアクトル付きコンデンサ。
#sx7|2|nhamay|Công tắc tơ rung bần bật|接触器がガタガタ鳴る
?Công tắc tơ máy nén kêu rè như súng máy, tiếp điểm bắn lửa.|コンプレッサの接触器が激しく振動し火花が出ます。
V:Áp cuộn hút lúc hút: 231 tụt còn 158 V.|コイル電圧:投入時231V→158V。
OM:Từ nguồn điều khiển tới A1 có 340 Ω.|制御電源からA1まで340Ω。
TX:Đầu cos ở cầu đấu X1:12 lỏng, cháy nâu.|端子台X1:12が緩み変色。
+Mối nối lỏng trong mạch điều khiển làm sụt áp cuộn hút|制御回路の緩みによる電圧降下|Hút thì dòng tăng, áp tụt, nhả ra, dòng giảm, áp lên, hút lại.|吸引→電流増→電圧低下→開放の繰返し。
-Cuộn hút cháy|コイル焼損|Cháy thì không hút được lần nào.|焼損なら全く動きません。
-Lõi sắt bẩn|鉄心の汚れ|Bẩn thì kêu ù đều, không rung bật nhả. Và ở đây áp tụt đo được.|汚れなら一定のうなりになります。
*Cắt dây cháy, bấm cos mới, siết đúng lực, kiểm cả hàng cầu đấu, thay tiếp điểm rỗ|端子を作り直し適正トルクで締付、端子台全体を点検、接点も交換|Một con lỏng thường có bạn.|一つ緩いなら他も緩い。
/Lót giấy vào lõi cho êm|鉄心に紙を挟む|Hở lõi làm cuộn nóng và cháy.|コイルが過熱します。
/Tăng cầu chì điều khiển|制御ヒューズを大きくする|Không liên quan tới sụt áp.|無関係です。
=Rung bật nhả: đo áp cuộn hút ĐÚNG LÚC nó đang rung.|振動中にコイル電圧を測る。
#sx8|3|ktdien|Aptomat tổng nhà máy nhảy không lý do|工場の主幹が原因なく落ちる
?Máy cắt tổng 1600 A nhảy lúc 3 giờ sáng khi chỉ chạy nửa tải!|1600A主幹が午前3時、半負荷で遮断しました!
LOG:Nguyên nhân cắt: "G – ground fault", 380 A, 0,4 s.|要因「G–地絡」、380A、0.4秒。
IN:Trung tính 410 A do tải một pha và sóng hài.|単相負荷と高調波で中性線410A。
BV:Máy cắt 3 cực, biến dòng trung tính ngoài chưa được đấu vào bộ cắt.|3極遮断器で外部中性線CTが未接続。
+Thiếu biến dòng trung tính nên bộ cắt hiểu nhầm dòng trung tính là dòng chạm đất|中性線CT未接続で中性線電流を地絡と誤認|Bộ cắt cộng ba pha, không thấy trung tính nên tưởng 380 A chạy xuống đất.|3相だけを合計し、残りを地絡と判断します。
-Chạm đất thật|実際の地絡|Cách điện tốt và dòng trùng với trung tính.|絶縁は良好で中性線電流と一致します。
-Quá tải|過負荷|Chỉ nửa tải, và mã là G.|半負荷で要因はGです。
*Lắp và đấu biến dòng trung tính đúng chiều, thử bằng bơm dòng|中性線CTを正しい極性で接続し注入試験|Lúc đó tổng bốn dây mới bằng 0 khi không có chạm đất.|4線の合計が0になります。
/Tắt chức năng G|G機能を切る|Chạm đất thật sẽ cháy thanh cái mà không ai cắt.|本当の地絡時に母線が焼損します。
/Tăng G lên 1200 A|Gを1200Aに|Che lỗi đấu, mất độ nhạy.|誤配線を隠すだけです。
=Đọc mã cắt L S I G trước khi đoán.|まず遮断要因(L/S/I/G)を読む。
#sx9|2|xuong|Cảm biến tiệm cận báo liên tục|近接センサがONのまま
?Cảm biến báo có vật hoài dù trống trơn, máy không chạy được.|物がないのにセンサがONのままで機械が動きません。
CB:Đèn cảm biến sáng mãi. Đưa xa ra khỏi giá đỡ thì tắt.|表示灯が常時点灯。ブラケットから離すと消灯。
NHIN:Giá đỡ vừa thay bằng thép, cảm biến lắp chìm sát mép.|ブラケットを鉄製に交換、面一に取付け。
BV:Cảm biến loại không lắp chìm được (non-flush), khoảng phát hiện 8 mm.|非シールド形、検出距離8mm。
+Cảm biến loại không chìm bị lắp sát kim loại|非シールド形を金属に埋め込んだ|Nó phát hiện chính cái giá đỡ.|ブラケット自体を検出しています。
-Cảm biến chập đầu ra|出力短絡|Đưa ra xa thì tắt bình thường.|離せば正常に消えます。
-PLC hỏng đầu vào|PLC入力不良|Đèn trên cảm biến sáng, chưa liên quan PLC.|センサ自体が点灯しています。
*Dùng loại lắp chìm (flush), hoặc khoét quanh đầu cảm biến khoảng trống gấp 3 lần đường kính|シールド形を使うか、周囲に直径の3倍の空間を確保|Theo đúng tờ dữ liệu của hãng.|データシートに従う。
/Giảm độ nhạy trong PLC|PLCで感度を下げる|PLC chỉ nhận 0 hoặc 1.|PLCは0/1しか見ません。
/Nối tắt tín hiệu cho máy chạy|信号を短絡|Máy mất mắt, kẹp nát sản phẩm.|機械が見えなくなります。
=Đèn trên cảm biến là manh mối đầu tiên: nó sáng thì lỗi trước PLC.|センサの表示灯を最初に見る。
#sx10|3|nhamay|Động cơ 110 kW hỏng khi chuyển sao–tam giác|110kWがY–Δ切替時に大電流
?Lúc chuyển từ sao sang tam giác là "rầm" một cái, aptomat nhảy. Khởi động sao thì êm.|YからΔに切り替わる瞬間「ドン」と鳴り遮断器が落ちます。
SO:Dòng đỉnh lúc chuyển: 14 lần định mức trong 20 ms.|切替時に定格の14倍が20ms。
CT:Rơ le thời gian: sao 3 giây. Khoảng nghỉ giữa hai bậc: 0.|Y時間3秒、切替休止0。
CO:Máy nghiền nặng, sau 3 giây mới đạt 45 % tốc độ.|重負荷で3秒後に速度45%。
+Chuyển quá sớm khi máy chưa đủ tốc độ|速度が上がる前に切替えている|Ở 45 % tốc độ mà đóng tam giác thì gần như khởi động trực tiếp, cộng thêm xung lệch pha.|45%速度でのΔ投入はほぼ直入れと同じです。
-Động cơ chập vòng dây|層間短絡|Khởi động sao êm và chạy tam giác bình thường nếu qua được.|Y始動は正常です。
-Aptomat yếu|遮断器不良|Dòng 14 lần thì aptomat nào cũng cắt.|14倍なら当然動作します。
*Tăng thời gian sao tới khi đạt trên 80–90 % tốc độ, thêm nghỉ 50–100 ms, hoặc đổi sang khởi động mềm|速度80〜90%まで延長、50〜100msの休止、またはソフトスタータ|Tải quán tính lớn thì khởi động mềm hợp hơn.|慣性負荷にはソフトスタータが適します。
/Rút thời gian sao còn 1 giây|Yを1秒に|Còn tệ hơn.|さらに悪化します。
/Bỏ sao, khởi động trực tiếp|直入れに変更|110 kW kéo sụt áp cả xưởng.|工場全体の電圧が下がります。
=Sao–tam giác chỉ tốt khi tải nhẹ lúc đề và chuyển đúng lúc.|Y–Δは軽負荷始動と適切な切替時が条件。
#sx11|2|nhamay|Máy chạy ngược sau khi sửa điện|復旧後に逆回転
?Hôm qua điện lực sửa đường dây, sáng nay mọi máy trong xưởng quay ngược!|昨日電力会社が工事をし、今朝は全機械が逆回転です!
HOI:Tất cả động cơ đều ngược, không riêng máy nào.|全モーターが逆回転。
V:Áp ba pha đủ. Đồng hồ thứ tự pha: nghịch.|電圧は正常。検相器:逆相。
+Đảo thứ tự pha từ phía nguồn|電源側の相順逆転|Cả xưởng cùng ngược thì lỗi ở nguồn chung.|全機なら共通電源側の問題。
-Đấu sai động cơ|モーター誤配線|Không ai đấu lại cả chục máy trong một đêm.|一晩で全台は変わりません。
-Biến tần đảo chiều|インバータの逆転指令|Máy khởi động trực tiếp cũng ngược.|直入れ機も逆です。
*Dừng hết máy, báo điện lực đổi lại hai pha, lắp rơ le thứ tự pha cho tủ tổng|全機停止、電力会社に相入替えを依頼、主幹に相順リレー|Bơm, máy nén trục vít quay ngược vài phút là hỏng.|スクリュー圧縮機は数分の逆転で壊れます。
/Đổi hai pha ở từng máy|各モーターで2相入替え|Mai điện lực sửa lại là ngược hết lần nữa.|復旧時にまた逆になります。
/Cứ chạy tạm|そのまま運転|Máy nén, thang máy, băng tải ngược chiều gây tai nạn.|事故につながります。
=Sau mỗi lần sửa lưới hoặc máy phát: thử thứ tự pha trước khi chạy máy.|工事後は必ず検相してから運転。
#sx12|3|nhamay|Biến tần báo quá áp khi dừng máy ly tâm|遠心分離機の減速時に過電圧
?Cứ nhấn dừng là biến tần báo OV, máy trôi tự do 8 phút mới dừng.|停止させるとOV表示、8分間惰走します。
LOG:Lỗi OV-dec: áp DC 812 V lúc giảm tốc.|OV-dec:減速時DC母線812V。
CT:Thời gian giảm tốc 10 s. Không có điện trở hãm.|減速時間10秒。制動抵抗なし。
CO:Lồng ly tâm nặng 900 kg, quán tính rất lớn.|ドラム900kg、慣性が大きい。
+Năng lượng quán tính trả ngược về thanh cái DC|慣性エネルギーがDC母線に回生|Giảm tốc nhanh, động cơ thành máy phát, tụ DC dâng áp quá ngưỡng.|急減速でモーターが発電機になります。
-Điện lưới quá áp|電源過電圧|Lỗi chỉ có lúc giảm tốc.|減速時だけ発生します。
-Biến tần hỏng|インバータ故障|Nó tự bảo vệ đúng.|正常な保護動作です。
*Lắp bộ hãm và điện trở hãm đúng công suất, hoặc biến tần trả điện về lưới, giảm tốc theo năng lượng tính được|容量計算した制動ユニット・抵抗、または回生コンバータ|E = ½Jω² phải đốt ở đâu đó.|エネルギーの行き先を用意する。
/Nâng ngưỡng bảo vệ quá áp|過電圧しきい値を上げる|Nổ tụ và IGBT.|コンデンサとIGBTが破損します。
/Tháo điện dừng đột ngột bằng nút khẩn|非常停止で止める|Vẫn trôi 8 phút, mất luôn kiểm soát.|惰走したままです。
=Giảm tốc là lúc động cơ phát điện. Phải có chỗ cho năng lượng đó đi.|減速中のモーターは発電機。
#sx13|2|nhamay|Cầu chì nổ mỗi lần đóng máy biến áp nhỏ|小型変圧器の投入でヒューズが切れる
?Máy biến áp cách ly 10 kVA cứ đóng điện là 3 lần nổ cầu chì 1 lần, còn lại chạy tốt.|10kVA絶縁変圧器、投入3回に1回ヒューズが切れます。
I:Chạy bình thường 18 A, tốt.|運転中18A、正常。
MG:Cách điện trên 200 MΩ.|絶縁200MΩ以上。
SO:Lúc đóng có xung 310 A, tắt dần sau 5 chu kỳ. Có lần chỉ 40 A.|投入時310A、5サイクルで減衰。40Aの時もある。
+Dòng từ hóa xung kích khi đóng máy biến áp|変圧器の励磁突入電流|Lớn hay nhỏ tùy đóng đúng lúc nào của sóng điện áp, nên lúc nổ lúc không.|投入位相により大きさが変わります。
-Máy biến áp chập vòng|層間短絡|Chập thì chạy không tải đã nóng và nổ mọi lần.|毎回切れるはずです。
-Cầu chì giả|不良ヒューズ|Nó cắt đúng với dòng xung đó.|突入電流で正しく溶断します。
*Dùng cầu chì aM hoặc aptomat cong D, hoặc mạch đóng qua điện trở|aMヒューズかD特性遮断器、または突入抑制回路|Chịu được xung ngắn mà vẫn bảo vệ chập.|短時間に耐え短絡は保護します。
/Lắp cầu chì to gấp ba|3倍のヒューズ|Dây và cuộn dây mất bảo vệ quá tải.|過負荷保護を失います。
/Đóng thật nhanh tay|素早く投入|Không ai chọn được góc pha bằng tay.|位相は選べません。
=Hỏng lúc có lúc không khi đóng điện: nghĩ tới xung từ hóa.|投入時だけ不規則なら励磁突入電流。
#sx14|3|nhamay|Rô bốt hàn dừng vì lỗi encoder|溶接ロボットのエンコーダ異常
?Rô bốt số 4 mỗi ngày dừng vài lần, báo mất xung encoder trục 3.|ロボット4が日に数回、軸3エンコーダ異常で停止。
LOG:Lỗi luôn xảy ra khi tay vươn hết sang trái.|腕を左に伸ばした時に必ず発生。
CO:Cáp encoder trong xích dẫn có chỗ gập, vỏ rạn.|ケーブルベア内の線に折れと亀裂。
OM:Lắc đoạn đó, kênh B đứt nối liên tục.|揺らすとB相が断続。
+Cáp encoder gãy ngầm do uốn lặp|屈曲疲労によるケーブル断線|Lỗi theo vị trí chuyển động là dấu hiệu gãy ngầm điển hình.|位置依存の故障は断線の典型です。
-Encoder hỏng|エンコーダ故障|Hỏng thì lỗi ở mọi vị trí.|全位置で発生するはずです。
-Nhiễu do hàn|溶接ノイズ|Không hàn vẫn lỗi khi vươn trái.|溶接しなくても発生します。
*Thay cáp loại chịu uốn cho xích, bán kính uốn từ 7,5–10 lần đường kính, lên lịch thay định kỳ|可動用ケーブルに交換、曲げ半径7.5〜10倍、定期交換|Cáp thường trong xích chỉ sống vài tháng.|一般ケーブルは数か月で切れます。
/Quấn băng chỗ gập|折れ部にテープ|Sợi đồng bên trong đã gãy.|中の銅線が切れています。
/Tắt giám sát encoder|監視を無効化|Rô bốt không biết tay mình ở đâu, đập vào người.|腕の位置が分からず衝突します。
=Lỗi lặp lại ở cùng một vị trí: tìm cáp gãy ngầm.|同じ位置で再現するならケーブル断線。
#sx15|2|ktdien|Phòng điện nóng 46 độ, biến tần dừng hàng loạt|電気室46℃でインバータが一斉停止
?Trưa nào cũng có ba bốn biến tần báo quá nhiệt.|毎日昼に3〜4台が過熱停止します。
LOG:Lỗi OH, nhiệt tản nhiệt 91 °C.|OH、ヒートシンク91℃。
NHIN:Lọc gió tủ bịt kín bụi vải. Máy lạnh phòng điện đặt 28 °C nhưng đo được 46.|フィルターが綿ぼこりで目詰まり。エアコン28℃設定だが室温46℃。
BV:Năm ngoái lắp thêm 6 biến tần, tổng tổn hao khoảng 9 kW. Máy lạnh 5 kW.|昨年6台増設、損失計約9kW。エアコン能力5kW。
+Nhiệt sinh ra vượt sức làm mát, thêm lọc gió tắc|発熱が冷却能力を超過、フィルター詰まりも|Biến tần thải 2–4 % công suất thành nhiệt.|インバータは容量の2〜4%が熱になります。
-Biến tần già|インバータの経年劣化|Ba bốn cái cùng lúc, đúng trưa: do môi trường.|同時・昼だけなら環境要因。
-Điện áp thấp|低電圧|Mã lỗi là nhiệt.|エラーは過熱です。
*Vệ sinh lọc, tính lại tải lạnh và thêm máy lạnh hoặc hút gió nóng thẳng ra ngoài|清掃し、熱負荷を再計算して冷房増強か排熱ダクト|9 kW nhiệt cần ít nhất 9 kW lạnh, chưa kể nắng mái.|9kWの熱には9kW以上の冷却が必要。
/Mở toang cửa tủ và đặt quạt|扉を開けて扇風機|Mất bảo vệ chạm điện, bụi vải vào gây chập.|感電と短絡の危険。
/Nâng ngưỡng báo nhiệt|しきい値を上げる|IGBT nổ.|IGBTが破損します。
=Thêm thiết bị vào phòng điện là phải tính lại làm mát.|機器を増やしたら冷却も再計算。
#sx16|3|ktdien|Mở mạch biến dòng, tóe lửa|CT二次を開放して火花
?Thợ tháo đồng hồ ampe ở tủ tổng để thay, tóe lửa dài cả gang tay, may chưa chết!|主幹の電流計を外したら大きな火花が出ました!
BV:Biến dòng 1000/5 A, thứ cấp đi tới đồng hồ qua cầu đấu thử. Lúc tháo tủ đang mang 720 A.|CT1000/5A、試験端子経由。作業時720A通電中。
HOI:Thợ nghĩ 5 A là nhỏ nên không cắt điện và không chập thứ cấp.|5Aだから安全と思い、停電も二次短絡もせず。
+Hở mạch thứ cấp biến dòng khi sơ cấp đang có dòng|一次通電中のCT二次開放|Không còn dòng thứ cấp cân bằng, toàn bộ dòng sơ cấp từ hóa lõi, đầu hở vọt lên hàng nghìn vôn.|一次電流がすべて励磁に使われ、数千Vが発生します。
-Đồng hồ chập|電流計の短絡|Biến dòng chập thứ cấp thì an toàn, hở mới nguy.|CTは短絡が安全、開放が危険です。
-Rò điện cao thế sang|高圧の侵入|Đây là biến dòng hạ thế.|低圧のCTです。
*Chập thứ cấp bằng khóa thử ở cầu đấu TRƯỚC khi tháo đồng hồ, thử lại biến dòng xem có bị từ hóa dư không|計器を外す前に試験端子で短絡。CTの残留磁化も確認|Lõi bị bão hòa có thể đo sai về sau.|飽和後は誤差が出ることがあります。
/Lần sau đeo găng rồi tháo|次は手袋をして外す|Hàng nghìn vôn vượt găng hạ thế, và lõi vẫn cháy.|低圧手袋では防げず、CTも焼けます。
/Lắp cầu chì cho thứ cấp biến dòng|CT二次にヒューズ|Cầu chì đứt là hở mạch: tự tạo ra tai nạn.|切れると開放になります。
=Biến dòng: KHÔNG BAO GIỜ hở thứ cấp, không đặt cầu chì. Biến áp đo lường thì ngược lại.|CT二次は絶対に開放しない。VTは短絡しない。
#sx17|2|nhamay|Ánh sáng xưởng làm máy tiện trông như đứng yên|照明で旋盤が止まって見える
?Công nhân nói dưới đèn mới, mâm cặp đang quay nhìn như đứng yên, suýt thò tay vào!|新照明の下で回転中のチャックが止まって見え、手を出しかけました!
HOI:Mới thay toàn bộ đèn bằng LED rẻ tiền tuần trước.|先週、安いLEDに総交換。
SO:Ánh sáng nhấp nháy 100 Hz, độ sâu 92 %.|光が100Hzで92%変動。
CO:Mâm cặp quay 1500 vòng/phút, 4 chấu.|チャック1500rpm、4爪。
+Hiện tượng hoạt nghiệm do đèn nhấp nháy|ストロボ効果|1500 vòng/phút × 4 chấu = 100 lần mỗi giây, trùng đúng nhịp đèn.|1500rpm×4爪=100回/秒で照明と一致。
-Mắt công nhân mệt|目の疲れ|Nhiều người cùng thấy, và số liệu trùng khớp.|複数人が同様で数値も一致します。
-Máy tiện sai tốc độ|回転数異常|Tốc độ đúng.|正常です。
*Đổi driver chống nhấp nháy, chia đèn ra ba pha xen kẽ, thêm đèn chỗ làm việc dùng nguồn DC|フリッカフリー電源、三相に分散配置、局部照明をDC点灯に|Ba pha lệch nhau thì ánh sáng tổng gần như đều.|三相分散で光がほぼ一定になります。
/Dán bảng cảnh báo|警告表示だけ|Người quen việc không đọc bảng.|慣れると見ません。
/Giảm độ sáng|減光する|Nhấp nháy vẫn còn.|変動は残ります。
=Đèn xưởng có máy quay phải chọn loại không nhấp nháy.|回転機のある場所はフリッカフリー照明。
#sx18|3|nhamay|Servo rung ở tốc độ thấp|サーボが低速で振動
?Trục X máy phay CNC rung tạo gợn trên sản phẩm khi chạy chậm.|CNCのX軸が低速で振動し加工面に模様が出ます。
LOG:Không báo lỗi. Sai lệch vị trí dao động ±18 µm.|エラーなし。位置偏差±18µmで振動。
CT:Hệ số vòng tốc độ vừa được tăng gấp đôi để "chạy nhanh hơn".|速度ゲインを2倍に上げたばかり。
CO:Khớp nối và vít me không rơ, gối đỡ tốt.|カップリング・ボールねじ・軸受は正常。
+Chỉnh độ lợi vòng tốc độ quá cao|速度ループのゲイン過大|Độ lợi cao quá, hệ phản ứng thái quá và tự dao động.|ゲインが高すぎると自励振動します。
-Vít me mòn|ボールねじ摩耗|Đã kiểm, không rơ.|ガタはありません。
-Encoder lỗi|エンコーダ不良|Không có lỗi xung, sai lệch đều đặn theo chu kỳ.|パルス異常はありません。
*Trả độ lợi cũ, chạy tự chỉnh khi có tải thật, đặt bộ lọc tần số cộng hưởng cơ khí|ゲインを戻し、実負荷でオートチューニング、ノッチフィルタ設定|Nhanh tới đâu là do cơ khí cho phép.|応答性は機械剛性で決まります。
/Tăng độ lợi thêm nữa|さらに上げる|Rung mạnh tới báo quá tải.|振動が増し過負荷になります。
/Siết chặt đai vít me|ねじを締め込む|Không liên quan, tăng ma sát.|無関係です。
=Vừa đổi gì trước khi hỏng thì nghi cái đó đầu tiên.|直前に変えたものを最初に疑う。
#sx19|3|ktdien|Cáp động lực cháy dù chưa quá tải|過負荷でないのにケーブルが焼損
?Cáp 3 × 95 mm² cháy ở máng, trong khi đồng hồ chỉ 170 A, cáp chịu 207 A!|ラック上の95mm²が焼損。電流は170A、許容207Aのはずです!
BV:Trong máng có 9 mạch cáp xếp hai lớp chồng nhau. Trần xưởng 48 °C.|ラックに9回路が2段積み、天井温度48℃。
NH:Cáp lớp dưới 94 °C, lớp trên 71 °C.|下段94℃、上段71℃。
+Quên hệ số giảm do đi chung nhiều cáp và nhiệt độ môi trường|多条敷設と周囲温度の低減率を見落とし|207 × 0,5 (9 mạch) × 0,76 (48 °C PVC) ≈ 79 A. Chạy 170 A là gấp đôi.|207×0.5×0.76≒79Aしか流せません。
-Cáp rởm|不良ケーブル|Cáp lớp trên cùng loại vẫn ổn.|上段の同型は正常です。
-Chập mạch|短絡|Vết cháy kéo dài đều, không có điểm nổ.|均一に焼けており短絡点はありません。
*Tách máng, trải một lớp có khe hở, tăng lên 185–240 mm² hoặc chạy hai cáp song song, dùng vỏ XLPE|ラックを分け1段で間隔を空け、太線・並列・XLPE化|Tính lại từng hệ số rồi mới chọn cỡ.|低減率を再計算して選定。
/Thay cáp 95 mới|95mm²を新品に|Cháy lại sau vài tháng.|再び焼けます。
/Hạ aptomat xuống 160 A|遮断器を160Aに|Vẫn gấp đôi sức chịu thật.|実許容の2倍のままです。
=Sức chịu trong bảng chỉ đúng với điều kiện của bảng. Phải nhân hệ số.|許容電流表は条件付き。低減率を必ず掛ける。
#sx20|2|xuong|Nút dừng khẩn không dừng máy|非常停止ボタンが効かない
?Kiểm tra an toàn: nhấn dừng khẩn ở cuối chuyền, máy vẫn chạy!|安全点検で末端の非常停止を押しても止まりません!
OM:Nút nhấn vào mà tiếp điểm NC vẫn thông.|押してもNC接点が閉じたまま。
NHIN:Khối tiếp điểm tuột khỏi đầu nút, rơi xuống đáy hộp.|接点ブロックが外れて箱の底に。
BV:Mạch dừng khẩn một kênh, nối thẳng vào PLC.|非常停止は1系統でPLCに直結。
+Khối tiếp điểm rời khỏi nút, và mạch một kênh không tự phát hiện|接点ブロック脱落を1系統回路では検出できない|Nút chỉ nhấn vào không khí.|押しても接点が動きません。
-PLC treo|PLCハング|PLC thấy tiếp điểm vẫn đóng nên chạy đúng.|PLCは正常です。
-Chương trình sai|プログラム誤り|Các nút khác vẫn dừng được.|他のボタンは有効です。
*Thay nút loại tự giám sát, mạch hai kênh qua rơ le an toàn cắt trực tiếp động lực, thử mọi nút mỗi tháng|自己監視形ボタン、2系統+安全リレーで動力を直接遮断、毎月試験|Theo ISO 13850 và ISO 13849, dừng khẩn không được phụ thuộc một tiếp điểm.|ISO 13850・13849に従う。
/Gắn khối lại rồi chạy tiếp|付け直すだけ|Lần sau tuột vẫn không ai biết.|次も気づけません。
/Bỏ nút này vì có nút khác gần đó|このボタンを撤去|Người đứng đây sẽ nhấn vào cái không còn nữa.|必要な場所に無くなります。
=Dừng khẩn chỉ đáng tin khi được thử định kỳ.|非常停止は定期試験して初めて信頼できる。
#sx21|3|nhamay|Hai biến tần kéo chung một băng đánh nhau|1本のコンベヤを2台で駆動、負荷が偏る
?Băng tải dài có động cơ hai đầu, một cái 120 % tải, cái kia 20 %, hay nhảy.|両端駆動の長いコンベヤで片方120%、片方20%、よく落ちます。
I:Động cơ A 41 A, động cơ B 9 A.|A:41A、B:9A。
CT:Cả hai chạy theo tốc độ, cùng đặt 50 Hz.|両方とも速度制御、50Hz設定。
CO:Tang trống B mòn, nhỏ hơn A 4 mm.|Bドラムが摩耗し4mm小さい。
+Hai máy cùng giữ tốc độ nên không chia tải được|両方が速度制御のため負荷分担できない|Tang khác đường kính, tốc độ mặt băng lệch chút là một máy gánh hết.|径の差で片方が全負荷を負います。
-Động cơ B yếu|Bの故障|Đo riêng B tốt.|単体では正常です。
-Biến tần A cài sai|Aの設定誤り|Cài giống nhau, và đó chính là vấn đề.|同じ設定だから問題です。
*Cho A giữ tốc độ, B chạy theo mô men của A (chủ – tớ), hoặc đặt độ trượt mềm droop 3–5 %|Aを速度、Bをトルク追従(マスタ・フォロワ)、またはドループ3〜5%|Tớ chỉ góp sức, không cãi tốc độ.|従機はトルクだけを分担します。
/Tăng tần số B lên 52 Hz dò tay|Bを52Hzに手動調整|Tải đổi là lệch lại ngay.|負荷が変わるとまた偏ります。
/Lắp động cơ A to hơn|Aを大型化|A gánh nhiều hơn, B thành cục sắt.|偏りが増すだけです。
=Hai máy nối cứng nhau: chỉ một máy được quyết định tốc độ.|機械的に直結した2台は、速度を決めるのは1台だけ。
#sx22|2|nhamay|Đèn báo pha trong tủ chập chờn rồi cháy tủ|相表示灯のちらつきから盤火災
?Tủ MCC vừa bốc khói. Cả tuần trước đèn báo pha L3 cứ chớp mà không ai để ý.|MCC盤から煙。先週からL3表示灯が点滅していましたが放置していました。
NH:Ảnh chụp tháng trước: thanh cái L3 chỗ nối 96 °C, L1 L2 41 °C.|先月の画像:L3母線接続部96℃、L1・L2は41℃。
TX:Bu lông nối thanh cái L3 lỏng, mặt tiếp xúc rỗ đen.|L3母線ボルトが緩み、接触面が黒く荒れている。
LOG:Ảnh nhiệt tháng trước nằm trong máy tính, không ai mở.|先月の画像は誰も見ていない。
+Mối nối thanh cái L3 lỏng, nung nóng dần tới phóng điện|L3母線接続の緩みが進行しアーク|Chênh 55 °C giữa các pha cùng tải là mức phải dừng sửa ngay.|同負荷で55℃差は即時停止レベルです。
-Quá tải|過負荷|L1, L2 mát.|他相は正常温度です。
-Đèn báo hỏng|表示灯不良|Đèn chính là tín hiệu cảnh báo.|灯が異常を知らせていました。
*Cắt điện, mài và mạ lại mặt tiếp xúc hoặc thay đoạn thanh cái, siết đúng lực, đánh dấu bu lông, quy định ai phải đọc ảnh nhiệt|停電し接触面を再処理か母線交換、規定トルク、合マーク、点検責任者を決める|Chụp mà không đọc thì bằng không.|撮るだけで見なければ無意味。
/Siết lại rồi đóng điện|締め直して投入|Mặt đã rỗ, tiếp xúc vẫn kém, tuần sau cháy tiếp.|荒れた面は再発します。
/Thay đèn báo|表示灯交換|Giết người đưa tin.|警告を消すだけです。
=Cùng tải, một pha nóng hơn hai pha kia trên 15 °C là phải lên lịch sửa, trên 40 °C là dừng.|同負荷で15℃差なら計画修理、40℃超なら即停止。
#sx23|3|xuong|Cân đóng bao nhảy số lung tung|計量機の値が不安定
?Cân đóng bao sai cả trăm gram, nhảy loạn mỗi khi máy khác chạy.|袋詰め計量が百グラム単位で狂い、他機の運転時に乱れます。
CB:Tín hiệu loadcell 2 mV/V, đo thấy dao động 0,4 mV theo nhịp 50 Hz.|ロードセル2mV/V、50Hzで0.4mV変動。
BV:Dây chống nhiễu nối đất ở CẢ hai đầu, hai tủ cách nhau 40 m.|シールドを両端接地、盤間40m。
IN:Trên lớp lưới chống nhiễu có dòng 0,8 A.|シールドに0.8A流れている。
+Vòng đất: lưới chống nhiễu nối hai đầu thành đường cho dòng chạy|グランドループ|Hai đất lệch nhau vài vôn, dòng chạy trong lưới cảm ứng vào tín hiệu mV.|接地電位差で流れた電流がmV信号に誘導します。
-Loadcell hỏng|ロードセル不良|Đo tại chỗ bằng pin thì ổn định.|単体測定では安定です。
-Bao hàng rung|袋の振動|Dao động đúng 50 Hz, không phải nhịp cơ khí.|正確に50Hzなので電気的です。
*Nối đất lưới ở MỘT đầu phía bộ khuếch đại, dùng dây bù 6 sợi, đặt bộ chuyển đổi ngay cạnh loadcell|シールドは増幅器側のみ接地、6線式、変換器をセル近くに|Tín hiệu mV đi càng ngắn càng tốt.|mV信号は短く。
/Lấy trung bình 10 giây|10秒平均|Đóng bao chậm đi 10 lần, sai số vẫn còn.|速度が落ち誤差も残ります。
/Nối thêm đất ở giữa cáp|途中にも接地|Thêm một vòng đất nữa.|ループが増えます。
=Tín hiệu mV: lưới chống nhiễu nối đất một đầu. Cáp biến tần thì ngược lại, nối cả hai đầu.|mV信号は片端接地、インバータ出力は両端接地。
#sx24|3|nhamay|Máy cắt thủy lực sập dù có rèm quang|ライトカーテンがあるのにプレスが作動
?Rèm an toàn sáng đèn đỏ mà máy ép vẫn sập xuống. Suýt mất tay!|ライトカーテンが遮光表示なのにプレスが下降、手を失うところでした!
CB:Hai đầu ra an toàn của rèm về 0 đúng.|カーテンの安全出力2系統は正しくOFF。
OM:Công tắc tơ an toàn KS1 dính, KS2 đã dính từ trước.|安全接触器KS1溶着、KS2は以前から溶着。
BV:Không có tiếp điểm phản hồi (EDM) về rơ le an toàn.|外部機器監視(EDM)の帰還接点なし。
+Hai công tắc tơ lần lượt dính, và không có mạch giám sát để phát hiện cái đầu tiên|2台が順に溶着、監視がなく1台目を検出できず|Hai kênh chỉ có ích khi biết được kênh nào đã hỏng.|2重化は故障検出があって初めて有効です。
-Rèm quang hỏng|ライトカーテン故障|Rèm đã làm đúng.|正しく動作しています。
-Công nhân vượt rèm|作業者が回避|Rèm đã báo bị chắn.|遮光を検出しています。
*Khóa máy, thay cả hai công tắc tơ loại tiếp điểm cưỡng bức, đấu phản hồi EDM, đánh giá lại mức an toàn|施錠し、強制ガイド接点形に両方交換、EDM接続、性能レベル再評価|Một cái dính là rơ le an toàn không cho chạy lại.|1台溶着で再始動を禁止できます。
/Thay KS1 rồi chạy|KS1だけ交換|KS2 vẫn dính, còn đúng một lớp mong manh.|KS2が溶着したままです。
/Thêm một rèm quang nữa|カーテンを追加|Rèm không phải chỗ hỏng.|故障箇所が違います。
=Hai lớp bảo vệ mà không giám sát thì chỉ là một lớp bị trễ.|監視のない二重化は、遅れて壊れる一重。
#sx25|3|ktdien|Aptomat MCCB nổ khi chập|短絡でMCCBが破裂
?Chập ở tủ phụ, cái MCCB 250 A nổ tung cánh tủ thay vì cắt!|分電盤の短絡で250AのMCCBが遮断せず破裂しました!
BV:MCCB ghi Icu 18 kA. Năm ngoái đổi máy biến áp từ 630 lên 2000 kVA.|Icu 18kA。昨年変圧器を630→2000kVAに更新。
CT:Tính lại dòng ngắn mạch tại tủ: 38 kA.|盤の短絡電流を再計算:38kA。
+Khả năng cắt của MCCB nhỏ hơn dòng ngắn mạch mới|遮断容量が新しい短絡電流より小さい|630 kVA (uk 4 %) cho khoảng 23 kA ở thanh cái, 2000 kVA (uk 6 %) cho khoảng 48 kA: hơn gấp đôi.|630kVA(4%)で約23kA、2000kVA(6%)で約48kA、2倍以上です。
-MCCB lỗi sản xuất|製造不良|Dòng 38 kA vượt 18 kA, nó không thể cắt.|定格外です。
-Cài đặt cắt sai|整定誤り|Cài thế nào cũng không tăng được sức cắt.|整定では遮断容量は変わりません。
*Tính lại ngắn mạch mọi tủ, thay MCCB Icu từ 50 kA hoặc đặt aptomat hạn dòng phía trước theo bảng phối hợp|全盤を再計算し50kA以上に交換、または限流遮断器でバックアップ|Mỗi lần đổi nguồn là phải rà lại toàn bộ khả năng cắt.|電源更新時は全遮断容量を見直す。
/Thay MCCB cùng loại|同型に交換|Nổ lần nữa.|再び破裂します。
/Chỉnh cắt nhanh hơn|瞬時を下げる|Vẫn phải cắt 38 kA.|遮断電流は同じです。
=Icu của aptomat phải lớn hơn dòng ngắn mạch tại chỗ đặt. Đổi máy biến áp là phải tính lại.|遮断容量>設置点の短絡電流。
`));
})();
