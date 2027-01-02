/* KỸ SƯ ĐIỆN: hồ sơ sự cố, tập 3: trạm biến áp, đường dây, lưới điện (sl). Cách ghi: đầu tệp kd-benh.js */
(function () {
  'use strict';
  window.KD.SC.L.push(...window.KD.docBenh('sl', String.raw`
#sl1|3|tram|Đường dây 22 kV cứ đóng lại là nhảy|22kV線が再閉路のたびに遮断
?Lộ 473 nhảy, tự đóng lại hai lần đều không được. Ba xã mất điện.|473線がトリップ、再閉路2回とも失敗。3村が停電です。
LOG:Rơ le báo I>> pha A–B, 3,1 kA. Bộ định vị: cách trạm 7,4 km.|保護継電器:A–B相I>>、3.1kA。標定器:変電所から7.4km。
TD:Cột 92: cành bạch đàn gãy vắt ngang hai pha.|92号柱:ユーカリの枝が2相に掛かっている。
MG:Sau khi gỡ: cách điện cả tuyến trên 200 MΩ.|除去後:全線200MΩ以上。
+Cành cây vắt ngang hai pha, sự cố vĩnh cửu|枝による相間短絡(永久故障)|Cành nằm đó nên đóng lại bao nhiêu lần cũng chập.|枝が残るため再閉路しても短絡します。
-Sét đánh thoáng qua|一過性の雷|Thoáng qua thì lần đóng lại đầu tiên đã thành công.|一過性なら最初の再閉路で復旧します。
-Rơ le chỉnh sai|整定ミス|Dòng 3,1 kA là thật.|実際の短絡電流です。
*Cắt, khóa, thử hết điện, nối đất hai đầu chỗ làm, gỡ cành, tỉa hành lang tuyến, đo cách điện rồi đóng|停電・施錠・検電・両端接地の上で除去、樹木伐採、絶縁確認後に投入|Nối đất hai phía vì có thể có máy phát của dân phát ngược.|需要家の発電機から逆送電があり得るため両側接地。
/Đóng lại lần thứ ba xem sao|もう一度投入|Mỗi lần 3 kA là dây võng xuống và tiếp điểm máy cắt mòn thêm.|電線と遮断器を痛めます。
/Lấy sào khều cành lúc còn điện|活線のまま棒で除去|Cành ướt dẫn điện, người dưới đất chết.|濡れた枝で感電します。
=Đóng lại thành công là thoáng qua. Không thành công thì phải đi tuyến.|再閉路失敗なら必ず巡視する。
#sl2|3|tram|Dây 22 kV đứt rơi xuống ruộng mà rơ le không cắt|22kV線が断線して田に落下、保護が動作せず
?Có dây điện rơi dưới ruộng đang kêu lách tách, bà con đứng xem đông lắm!|田に電線が落ちてパチパチ鳴り、大勢が見ています!
HOI:Dây rơi trên nền đất khô đầu bờ, có khói nhẹ.|乾いた土の上に落ち、薄い煙。
LOG:Dòng chạm đất chỉ 11 A, ngưỡng bảo vệ 40 A.|地絡電流11A、整定40A。
+Chạm đất tổng trở cao|高抵抗地絡|Đất khô, cát, bê tông nhựa có điện trở lớn nên dòng nhỏ hơn ngưỡng.|乾いた土や舗装は抵抗が大きく電流が小さい。
-Rơ le hỏng|継電器故障|Dòng chưa tới ngưỡng, nó không có lý do cắt.|しきい値未満です。
-Dây đã hết điện|すでに停電|Còn kêu lách tách là đang có điện.|音がするなら充電中です。
*Gọi điều độ cắt ngay bằng tay, giữ mọi người cách trên 10 m, đi ra bằng bước ngắn hai chân sát nhau|給電所に手動遮断を要請、10m以上離れ、足を揃えて小股で退避|Điện áp bước quanh chỗ chạm có thể giết người và trâu bò.|歩幅電圧で人や家畜が死亡します。
/Tới gần rào lại cho an toàn|近づいて囲う|Người rào là người chết đầu tiên.|最初の犠牲者になります。
/Chờ rơ le tự cắt|保護動作を待つ|Nó sẽ không cắt.|動作しません。
=Dây rơi luôn coi là có điện, kể cả khi không có tia lửa.|垂れた電線は必ず充電中とみなす。
#sl3|3|tram|Máy biến áp 1600 kVA nóng bất thường|1600kVA変圧器の異常過熱
?Nhiệt độ dầu 88 °C trong khi chỉ tải 55 %, tháng trước chỉ 61.|負荷55%で油温88℃、先月は61℃でした。
I:Ba pha cân, 55 % định mức.|三相平衡、定格の55%。
DAU:C₂H₄ 320 ppm, CH₄ 190, C₂H₂ 4. Tỉ số chỉ quá nhiệt trên 700 °C.|C₂H₄ 320ppm、CH₄ 190、C₂H₂ 4。700℃超の過熱パターン。
OM:Điện trở một chiều cuộn 22 kV pha B lệch 7 % ở nấc đang dùng, các nấc khác đều.|22kV巻線B相の直流抵抗が現タップだけ7%偏差。
+Tiếp điểm bộ đổi nấc pha B tiếp xúc kém|B相タップ切替器の接触不良|Chỉ lệch ở một nấc nghĩa là hỏng ở tiếp điểm nấc đó, không phải cuộn dây.|1タップだけの偏差は切替器接点の問題。
-Quá tải|過負荷|55 % không thể lên 88 °C.|55%では88℃になりません。
-Cánh tản nhiệt bẩn|放熱器の汚れ|Bẩn không tạo ra khí C₂H₄.|汚れではエチレンは発生しません。
*Cắt điện, xoay nấc qua lại nhiều lần làm sạch tiếp điểm, đo lại điện trở, lấy mẫu khí lại sau một tuần|停電しタップを往復操作して接点を清掃、抵抗再測定、1週間後に再分析|Nếu vẫn lệch phải rút ruột máy.|改善しなければ中身の点検が必要。
/Bơm thêm dầu|油を足す|Không chữa được điểm nóng.|発熱点は直りません。
/Giảm tải còn 30 % rồi cứ chạy|負荷を30%に下げ継続|Điểm nóng tiếp tục ăn mòn tới phóng điện.|進行して放電に至ります。
=Khí trong dầu kể chuyện: C₂H₄ là quá nhiệt, C₂H₂ là hồ quang, H₂ là phóng điện cục bộ.|油中ガス:C₂H₄=過熱、C₂H₂=アーク、H₂=部分放電。
#sl4|3|tram|Rơ le hơi Buchholz báo động|ブッフホルツ継電器が警報
?Rơ le hơi của máy biến áp 25 MVA báo tín hiệu, chưa cắt.|25MVA変圧器のブッフホルツが警報、まだトリップしていません。
NHIN:Có 180 ml khí trong rơ le, màu trắng xám.|ガス180ml、灰白色。
DAU:Khí cháy được. H₂ 900, C₂H₂ 85 ppm, tăng gấp 10 so với tháng trước.|可燃性。H₂ 900、C₂H₂ 85ppm、先月の10倍。
HOI:Không ai lọc dầu hay châm dầu gần đây.|最近、油の補充・ろ過はなし。
+Phóng hồ quang bên trong máy biến áp|内部のアーク放電|C₂H₂ chỉ sinh ra ở nhiệt độ hồ quang trên 700–1000 °C.|アセチレンはアークの証拠です。
-Không khí lọt vào do vừa châm dầu|給油時の空気混入|Không có châm dầu, và khí cháy được.|給油なし、可燃性ガスです。
-Trời nắng|日射|Nắng không tạo ra C₂H₂.|関係ありません。
*Chuyển tải sang máy khác và cắt máy này ra ngay, không đóng lại, rút ruột kiểm tra|負荷を移し直ちに切離し、再投入禁止、内部点検|Từ báo động tới nổ có khi chỉ vài giờ.|警報から爆発まで数時間のことも。
/Xả khí rồi chạy tiếp theo dõi|ガスを抜いて継続監視|Xóa mất bằng chứng và chờ nổ.|証拠を消して爆発を待つだけ。
/Cô lập tín hiệu báo động|警報を切る|Không bao giờ.|絶対にしてはいけません。
=Khí trong rơ le hơi: thử có cháy không. Cháy được là hỏng bên trong.|ガスが燃えるなら内部故障。
#sl5|3|tram|Sứ xuyên bị nứt, rò dầu|ブッシングの亀裂と油漏れ
?Camera thấy vệt ướt chạy dọc sứ xuyên 110 kV pha C.|110kV C相ブッシングに濡れた筋があります。
NHIN:Mức dầu sứ thấp dưới vạch. Có vết nứt ở chân sứ.|油面が下限以下。基部に亀裂。
NH:Đỉnh sứ 74 °C, hai pha kia 46 °C.|頂部74℃、他相46℃。
LOG:tan δ đo năm ngoái 0,45 %, lần trước nữa 0,28 %.|tanδ:昨年0.45%、前回0.28%。
+Sứ xuyên nứt, mất dầu, cách điện đang xuống cấp|ブッシング亀裂・油減少による絶縁劣化|tan δ tăng nhanh cộng rò dầu là chuỗi dẫn tới nổ sứ.|tanδ上昇と油漏れは爆発の前兆。
-Mưa|雨|Vệt là dầu, và mức dầu đã tụt.|油です。
-Quá tải đường dây|線路過負荷|Chỉ một pha nóng.|1相だけです。
*Xin cắt máy khẩn cấp, không đứng dưới, thay sứ, thử tan δ mới trước khi đóng|緊急停止、直下に立たない、交換し新品のtanδを確認|Sứ nổ bắn mảnh xa hàng chục mét và gây cháy.|破片が数十m飛び火災になります。
/Châm dầu khi đang mang điện|活線で給油|Đứng cạnh 110 kV và một quả bom.|極めて危険です。
/Chờ kỳ bảo dưỡng tháng sau|来月の定検まで待つ|Không kịp.|間に合いません。
=Nhìn xu hướng, đừng nhìn một con số: tan δ tăng dần mới là tiếng kêu cứu.|単独値でなく傾向を見る。
#sl6|2|tram|Khách hàng cuối tuyến điện yếu|末端の需要家が電圧低下
?Dân cuối đường dây hạ áp kêu quạt quay không nổi, tối nào cũng vậy.|低圧線末端で夜になると扇風機が回りません。
V:Đầu tuyến 231 V. Cuối tuyến 19 giờ: 171 V.|始端231V、19時の末端171V。
BV:Dây nhôm 50 mm² dài 1,1 km. Nấc máy biến áp đã cao nhất.|アルミ50mm²、1.1km。タップは最高位置。
I:Pha A 118 A, pha B 46 A, pha C 51 A.|A相118A、B相46A、C相51A。
+Đường dây dài, dây nhỏ, lại lệch pha|長く細い線路と負荷不平衡|Pha A gánh gấp đôi, sụt áp trên pha lẫn trung tính.|A相に集中し相線と中性線の両方で降下。
-Máy biến áp hỏng|変圧器故障|Đầu tuyến vẫn 231 V.|始端は正常です。
-Trộm điện|盗電|Không có dấu hiệu, và lệch pha đủ giải thích.|不平衡で説明できます。
*Cân lại pha trước, rồi kéo trung áp tới đặt thêm trạm gần cuối tuyến|まず負荷を平衡させ、末端近くに変圧器を新設|Cân pha không tốn tiền, làm trong một ngày. Trạm mới là giải pháp gốc.|平衡化は即日可能、新設が根本策。
/Tăng nấc nữa|さらにタップを上げる|Hết nấc, và nhà đầu tuyến cháy đồ.|上限で、始端が過電圧になります。
/Khuyên dân mua ổn áp|安定器を勧める|Ổn áp kéo dòng lớn hơn, cuối tuyến tụt thêm.|電流が増えさらに悪化します。
=Hạ áp đi xa quá chừng 500–800 m là khó giữ áp, phải đưa trạm tới gần tải.|低圧線は500〜800mを超えると電圧維持が困難。
#sl7|3|tram|Mất điện cả khu, chỉ vì một con rắn|蛇1匹で地域停電
?Máy cắt tổng 22 kV nhảy, đèn báo chạm đất, cả khu công nghiệp tối.|22kV主遮断器トリップ、地絡表示、工業団地全停電。
LOG:Bảo vệ thanh cái tác động, 9,8 kA, 60 ms.|母線保護動作、9.8kA、60ms。
NHIN:Xác rắn cháy trong tủ lộ 475, lỗ cáp dưới đáy tủ không bịt.|475盤内に焼けた蛇。底部ケーブル穴が未閉塞。
MG:Thanh cái pha A 4 MΩ, muội than bám sứ.|母線A相4MΩ、碍子に煤。
+Động vật chui vào tủ qua lỗ cáp hở gây phóng điện|未閉塞のケーブル穴から小動物侵入|Thân rắn bắc cầu từ thanh cái xuống vỏ.|体が母線と筐体を橋絡。
-Quá tải|過負荷|Dòng 9,8 kA trong 60 ms là ngắn mạch.|短絡電流です。
-Máy cắt hỏng|遮断器故障|Nó cắt đúng.|正常に遮断しました。
*Vệ sinh và sấy, thử cao áp trước khi đóng, bịt kín mọi lỗ cáp bằng keo chống cháy, lắp lưới, đặt bẫy|清掃・乾燥・耐圧試験後に投入、全穴を耐火シールで閉塞、防護網|Muội than dẫn điện, đóng vội là nổ lần hai.|煤は導電性、急いで投入すると再事故。
/Lau sơ rồi đóng cho kịp sản xuất|軽く拭いて投入|4 MΩ ở 22 kV là quá thấp.|4MΩは低すぎます。
/Rải lưu huỳnh quanh trạm|硫黄を撒く|Rắn không sợ lưu huỳnh như người ta đồn, và hơi của nó ăn mòn đồng.|効果がなく銅を腐食します。
=Lỗ cáp không bịt là nguyên nhân mất điện rất phổ biến ở trạm.|ケーブル貫通部の閉塞は基本中の基本。
#sl8|3|tram|Hai lộ cùng nhảy khi một lộ sự cố|1回線の事故で2回線がトリップ
?Lộ 1 bị sét, mà lộ 2 cũng nhảy theo. Năm nay đã ba lần.|1号線の落雷で2号線も遮断。今年3回目です。
LOG:Lộ 2: bảo vệ chạm đất I0> tác động, dòng 46 A, 0,5 s.|2号線:I0>動作、46A、0.5秒。
BV:Lộ 2 toàn cáp ngầm 14 km. I0> lộ 2 không có hướng. Trung tính trạm nối đất qua điện trở.|2号線は地中ケーブル14km、I0>は無方向。中性点は抵抗接地。
+Dòng điện dung của cáp lộ 2 chạy ngược về chỗ sự cố làm rơ le không hướng tác động nhầm|2号線のケーブル充電電流で無方向継電器が誤動作|Cáp ngầm 22 kV góp vài ampe mỗi km khi có chạm đất ở lộ khác.|他回線地絡時、ケーブルから数A/kmが流れます。
-Lộ 2 cũng bị sét|2号線にも落雷|Cáp ngầm không bị sét đánh trực tiếp.|地中線です。
-Máy cắt lộ 2 hỏng|遮断器故障|Nó cắt theo lệnh rơ le.|指令どおりです。
*Thay bằng bảo vệ chạm đất có hướng 67N, hoặc nâng I0> trên dòng điện dung tính được và phối hợp thời gian|方向地絡継電器67Nに変更、または充電電流以上に整定|67N phân biệt dòng chảy ra hay chảy vào.|67Nは電流の向きを判別します。
/Tắt I0> lộ 2|I0>を停止|Dây lộ 2 rò xuống đất sẽ không ai cắt.|地絡が検出できなくなります。
/Thay máy cắt|遮断器交換|Không phải chỗ hỏng.|原因ではありません。
=Lộ lành nhảy theo lộ hỏng: nghĩ tới dòng điện dung và bảo vệ có hướng.|健全回線のもらいトリップは充電電流と方向性を疑う。
#sl9|3|tram|So lệch máy biến áp nhảy khi đóng điện|変圧器投入時に比率差動が動作
?Máy biến áp mới, cứ đóng là 87T nhảy, 5 lần thì 2 lần đóng được.|新しい変圧器、投入すると87Tが動作、5回中2回は成功。
SO:Dòng đóng lệch một phía, hài bậc 2 chiếm 11 %.|投入電流は片寄り、第2調波11%。
CT:Khóa hài bậc 2 đặt 20 %.|第2調波抑制の整定20%。
DAU:Dầu và khí tốt.|油・ガスとも良好。
+Dòng từ hóa xung kích, ngưỡng khóa hài bậc 2 đặt quá cao|励磁突入電流、第2調波抑制の整定が高すぎ|Máy lõi thép đời mới cho hài bậc 2 thấp hơn máy cũ.|新しい鉄心は第2調波が少ない。
-Chập trong máy biến áp|内部短絡|Dầu tốt, và có lần đóng được.|油は良好で投入成功もあります。
-Đấu sai biến dòng|CT誤結線|Sai thì nhảy cả khi mang tải.|負荷時も動作するはずです。
*Hạ ngưỡng khóa còn 10–12 %, bật khóa chéo các pha, hoặc dùng đóng theo góc pha|整定を10〜12%、相間クロスブロック、または位相制御投入|Kiểm lại bằng bản ghi sự cố.|記録波形で確認。
/Tắt 87T lúc đóng|投入時87Tを停止|Nếu đóng vào máy hỏng thật thì nổ.|実故障時に爆発します。
/Nâng ngưỡng so lệch gấp ba|差動整定を3倍|Mất nhạy với chập vòng dây.|層間短絡を検出できません。
=Phân biệt từ hóa và ngắn mạch bằng hài bậc 2.|突入電流と短絡は第2調波で見分ける。
#sl10|3|tram|Máy cắt không mở khi có sự cố|事故時に遮断器が開かない
?Sự cố lộ 471, máy cắt lộ không mở, máy cắt tổng phải cắt thay!|471線事故で遮断器が開かず、主遮断器が切れました!
LOG:Rơ le 471 đã ra lệnh cắt. Bảo vệ hỏng máy cắt 50BF tác động sau 200 ms.|471継電器は指令済み。50BFが200ms後に動作。
V:Nguồn một chiều 110 V: lúc nghỉ 112 V, lúc cắt tụt còn 61 V.|直流110V:待機112V、遮断時61V。
NHIN:Bình ắc quy số 31 phồng, cọc muối trắng.|蓄電池31番が膨張、端子に白い粉。
+Ắc quy trạm hỏng, không đủ áp cho cuộn cắt|直流電源(蓄電池)の劣化|Không tải thì vẫn 112 V, chỉ lộ ra khi có dòng lớn.|無負荷では正常、大電流時に露呈します。
-Rơ le không tác động|継電器不動作|Đã ra lệnh đúng lúc.|正しく指令しました。
-Cơ cấu máy cắt kẹt|機構固着|Cấp đủ 110 V thì mở bình thường.|110Vなら正常に開きます。
*Thay bình hỏng (cả dãy nếu đã già), đo nội trở từng bình mỗi quý, thử phóng có tải mỗi năm, giám sát mạch cắt|不良セル交換(老朽なら全数)、四半期ごとに内部抵抗、年1回放電試験、トリップ回路監視|Một bình hỏng là cả trạm mất khả năng tự vệ.|1セルで変電所全体の保護が失われます。
/Tăng thời gian 50BF|50BFを延長|Sự cố kéo dài, hỏng nhiều hơn.|被害が拡大します。
/Nạp cân bằng ắc quy qua đêm rồi thôi|一晩均等充電だけ|Bình đã phồng không cứu được.|膨張したセルは戻りません。
=Ắc quy là trái tim trạm. Áp không tải đẹp không có nghĩa là còn khỏe.|蓄電池は無負荷電圧では判断できない。
#sl11|3|tram|Cộng hưởng làm nổ máy biến điện áp|鉄共振でVTが破裂
?Sau khi đóng đoạn cáp không tải, máy biến điện áp 35 kV nổ, kêu rú rất to.|無負荷ケーブル投入後、35kVのVTがうなって破裂しました。
LOG:Áp ba pha dao động 1,8 lần, tần số lẫn 16,7 và 50 Hz.|相電圧1.8倍で振動、16.7Hzと50Hzが混在。
BV:Lưới 35 kV trung tính cách ly, biến điện áp đấu Yn/yn/∆ hở, không có điện trở dập.|非接地系統、VTはYn/yn/開放Δで制動抵抗なし。
+Cộng hưởng sắt từ giữa biến điện áp và điện dung cáp|VTとケーブル静電容量の鉄共振|Lõi bão hòa cùng điện dung tạo dao động tự duy trì ở tần số phân số.|鉄心飽和と静電容量が分数調波振動を作ります。
-Sét|雷|Trời quang, xảy ra đúng lúc đóng cáp.|晴天で投入直後に発生。
-VT kém chất lượng|VT不良|Máy tốt cũng nổ khi cộng hưởng kéo dài.|良品でも破壊されます。
*Lắp điện trở dập ở cuộn tam giác hở, dùng biến điện áp chống cộng hưởng, tránh đóng cáp không tải dài với ít biến điện áp|開放Δに制動抵抗、耐鉄共振VT、無負荷長尺ケーブルの投入を避ける|Điện trở đốt năng lượng dao động.|抵抗が振動を吸収します。
/Lắp cầu chì to hơn cho VT|VTヒューズを大きく|VT nổ trước khi cầu chì đứt.|先に破裂します。
/Đóng nhanh hơn|速く投入|Không liên quan.|無関係です。
=Tiếng rú và áp dao động sau khi đóng cắt: cộng hưởng sắt từ.|開閉後のうなりと電圧振動は鉄共振。
#sl12|2|tram|Chống sét van nổ sau dông|雷後に避雷器が破裂
?Sau trận dông, chống sét van pha B cột đầu cáp vỡ tung.|雷雨後、ケーブル立上り柱B相の避雷器が破損。
RD:Điện trở nối đất cột: 38 Ω (quy định 10 Ω).|接地抵抗38Ω(規定10Ω)。
NHIN:Dây xuống đất bị cắt trộm một nửa, mối hàn rỉ.|接地線が半分盗難、溶接部が腐食。
LOG:Bộ đếm sét pha B: 31 lần, pha khác 6.|B相の動作回数31回、他相6回。
+Nối đất kém làm chống sét phải chịu nhiều hơn mức thiết kế|接地不良で避雷器が設計以上の負担|Sét không thoát được xuống đất, áp dư tăng cao và phản lại đường dây.|大地へ逃げず残留電圧が上がります。
-Chống sét hết hạn|寿命|Hai pha kia cùng tuổi vẫn tốt.|同年式の他相は健全です。
-Điện áp lưới cao|系統過電圧|Bộ đếm cho thấy do sét.|動作回数が雷を示しています。
*Thay chống sét, đóng thêm cọc và nối lại dây xuống tới dưới 10 Ω, dùng dây thép bọc đồng khó trộm|避雷器交換、接地極増設で10Ω以下、銅覆鋼線に変更|Không sửa đất thì cái mới cũng vỡ.|接地を直さないと再発します。
/Thay chống sét cấp áp cao hơn|高い定格の避雷器に|Nó sẽ phóng muộn hơn, thiết bị phía sau chết trước.|動作が遅れ機器が先に壊れます。
/Bỏ chống sét vì nó hay nổ|避雷器を撤去|Đầu cáp nổ thay, đắt gấp 50 lần.|ケーブル端末が壊れます。
=Chống sét tốt tới đâu cũng vô dụng nếu đất xấu.|避雷器は接地があって初めて働く。
#sl13|3|tram|Cáp ngầm 22 kV hỏng, không biết ở đâu|22kV地中ケーブルの故障点が不明
?Cáp 3,2 km hỏng, không lẽ đào cả phố?|3.2kmのケーブル故障、全部掘るのですか?
MG:Pha B với đất gần 0 Ω, pha khác trên 5 GΩ.|B相–大地はほぼ0、他相5GΩ以上。
SO:Xung phản hồi TDR: 1 840 m từ đầu trạm, vận tốc 172 m/µs.|TDR:変電所から1840m(伝搬速度172m/µs)。
HOI:Tuần trước có công trình thoát nước ép cừ quanh mét 1 800.|先週、1800m付近で排水工事の矢板打ち。
+Cáp bị cừ thép đâm ở khoảng 1,84 km|1.84km付近で矢板により損傷|TDR, lịch thi công và hiện tượng đều trùng.|TDRと工事箇所が一致。
-Hộp nối giữa bị nổ|中間接続部の故障|Hộp nối ở 1 200 và 2 400 m.|接続部は1200mと2400mです。
-Đầu cáp hỏng|端末不良|TDR chỉ ra điểm nằm giữa tuyến.|TDRは途中を示しています。
*Định vị chính xác bằng xung cao áp và tai nghe đất, xác nhận cáp đúng bằng bắn đinh cắt cáp từ xa, rồi mới đào và làm hộp nối|サージ音響法で精密標定、遠隔切断器で当該ケーブルを確認してから掘削・接続|Dưới phố có nhiều cáp, cắt nhầm cáp sống là chết.|他の充電ケーブルを切ると死亡事故です。
/Đào từ hai đầu vào|両端から掘る|3,2 km đường phố.|現実的ではありません。
/Bơm điện áp cao tới khi cháy lộ ra|高電圧で焼き切る|Đốt thêm nhiều chỗ yếu khác.|他の弱点も壊します。
=Ba bước tìm cáp: TDR khoanh vùng, xung âm định vị, xác nhận rồi mới cắt.|標定3段階:TDR→音響→確認切断。
#sl14|3|tram|Điện mặt trời làm áp vọt giữa trưa|昼に太陽光で電圧上昇
?Trưa nắng, inverter cả xóm tự tắt vì quá áp, mà tối thì điện lại yếu.|晴れた昼に近所のPCSが過電圧で停止、夜は逆に低電圧です。
V:12 giờ: 253 V. 19 giờ: 199 V.|12時253V、19時199V。
I:Trưa công suất chạy ngược từ dân về trạm 180 kW.|昼は180kWが変電所へ逆潮流。
BV:Máy biến áp 250 kVA đổi nấc không tải, dây cuối tuyến 35 mm².|250kVA無電圧タップ、末端35mm²。
+Công suất phát ngược làm áp cuối tuyến dâng cao|逆潮流による電圧上昇|Dòng chạy ngược thì sụt áp đổi dấu thành tăng áp.|逆向きの電流では降下が上昇になります。
-Trạm cấp áp quá cao|送出電圧が高い|Tối vẫn 199 V, không phải do nấc.|夜は低いので単純なタップの問題ではありません。
-Inverter hỏng|PCS故障|Chúng bảo vệ đúng ngưỡng.|正しく保護しています。
*Bật chế độ Volt–VAr và Volt–Watt ở inverter, tăng cỡ dây, lắp máy biến áp tự đổi nấc có tải hoặc pin lưu trữ|PCSのVolt-VAr/Volt-Watt制御、電線増強、自動タップ変圧器や蓄電池|Inverter hút công suất phản kháng để ghìm áp xuống.|無効電力で電圧を抑えます。
/Hạ nấc máy biến áp|タップを下げる|Tối chỉ còn 189 V.|夜がさらに低下します。
/Nâng ngưỡng quá áp của inverter|しきい値を上げる|Đồ điện cả xóm lãnh 260 V.|近所の機器が壊れます。
=Lưới có điện mặt trời chảy hai chiều, chỉnh cho trưa thì hỏng tối.|太陽光のある系統は双方向に流れる。
#sl15|3|tram|Khôi phục sau mất điện, máy cắt lại nhảy|復旧投入で再び遮断
?Mất điện 4 tiếng, đã sửa xong, đóng lại thì quá dòng nhảy ngay dù không còn sự cố.|4時間停電後、修理完了したのに投入すると過電流で遮断。
LOG:I> tác động 640 A sau 3 giây, không có dấu hiệu ngắn mạch.|I>が640A・3秒で動作、短絡の兆候なし。
HOI:Trời 39 °C. Cả nghìn hộ bật máy lạnh, tủ lạnh, bơm cùng lúc.|気温39℃。千戸のエアコン・冷蔵庫・ポンプが同時起動。
CT:Tải thường 290 A, ngưỡng 480 A.|平常290A、整定480A。
+Tải dồn sau mất điện lâu (cold load pickup)|長時間停電後の突入負荷(コールドロードピックアップ)|Máy lạnh, tủ lạnh mất tính xen kẽ, cùng chạy một lúc, tải gấp 2–3 lần.|多様性が失われ2〜3倍になります。
-Còn sự cố ngầm|故障が残存|Dòng 640 A không có tính chất ngắn mạch.|短絡の特徴がありません。
-Rơ le sai|継電器不良|Vượt ngưỡng thật.|実際に超過しています。
*Chia tuyến bằng dao phân đoạn, đóng từng đoạn cách nhau 10–15 phút, hoặc dùng nhóm chỉnh định tạm cho lúc khôi phục|区分開閉器で分割し10〜15分間隔で順次投入、または復旧用整定グループ|Tải giảm dần khi nhà đã mát lại.|冷えるにつれ負荷が下がります。
/Tắt bảo vệ quá dòng rồi đóng|過電流保護を停止|Nếu có sự cố thật thì cháy dây.|実事故時に電線が焼けます。
/Nâng ngưỡng vĩnh viễn 800 A|恒久的に800Aへ|Mất phối hợp với các cấp dưới.|下位との協調が崩れます。
=Khôi phục lưới sau mất điện lâu phải đóng từng phần.|長時間停電後は分割して復旧する。
#sl16|2|tram|Trạm kêu vo vo to hơn bình thường|変圧器のうなりが大きい
?Dân kêu máy biến áp treo kêu to hơn hẳn từ tuần trước.|先週から柱上変圧器の音が大きいと苦情です。
V:Áp thứ cấp 249 V, tuần trước 231 V.|二次249V、先週231V。
HOI:Điện lực vừa tăng nấc trạm nguồn để bù cho khu khác.|電力会社が別地区のため送り出し電圧を上げた。
NH:Vỏ máy tăng 7 °C dù tải không đổi.|負荷同じで7℃上昇。
+Máy biến áp bị quá kích từ do áp cao|過電圧による過励磁|Từ thông tăng, lõi gần bão hòa, rung và nóng hơn.|磁束増で鉄心が飽和に近づきます。
-Ốc lõi lỏng|鉄心ボルトの緩み|Có thể kêu, nhưng ở đây trùng lúc áp tăng.|電圧上昇と時期が一致しています。
-Sắp nổ|爆発の前兆|Dầu và dòng đều bình thường.|油・電流とも正常です。
*Hạ một nấc máy này cho thứ cấp về khoảng 231–235 V, đo lại giờ cao điểm|この変圧器のタップを1段下げ、ピーク時も確認|Cắt điện rồi mới xoay nấc.|必ず停電して操作。
/Nhồi cao su chân máy|脚にゴムを挟む|Giấu tiếng kêu, đồ dân vẫn lãnh 249 V.|過電圧は残ります。
/Thay máy to hơn|大容量に交換|Không liên quan công suất.|容量の問題ではありません。
=Máy biến áp kêu to: đo áp trước.|うなりが増えたらまず電圧を測る。
#sl17|3|tram|Điều độ viên đóng nhầm dao nối đất|接地開閉器の誤投入
?Suýt nữa đóng dao nối đất vào đường dây đang có điện! May mà khóa liên động chặn lại.|充電中の線路に接地開閉器を入れかけました!インターロックで止まりました。
BV:Phiếu ghi dao 473-76, người thao tác đứng trước 475-76.|操作票は473-76、操作者は475-76の前にいた。
HOI:Một người vừa đọc vừa làm, không có người giám sát. Biển tên mờ.|1人で読み上げと操作、監視者なし。名札が薄い。
+Thao tác nhầm vị trí do làm một mình và biển tên mờ|単独作業と不鮮明な名札による誤操作|Khóa liên động là lớp cuối, hai lớp trước đã thủng.|インターロックは最後の砦でした。
-Khóa liên động hỏng|インターロック故障|Chính nó cứu mạng.|正しく機能しました。
-Phiếu viết sai|操作票の誤り|Phiếu đúng.|正しい内容です。
*Dừng việc, lập lại từ đầu với hai người: một đọc, một nhắc lại và chỉ tay vào biển tên, rồi mới thao tác; làm lại biển tên|作業を止め、2人で指差呼称・復唱してやり直し、名札を更新|Đọc, chỉ, nhắc lại, làm, ghi giờ.|読む・指す・復唱・操作・時刻記録。
/Kỷ luật người đó rồi thôi|本人を処分して終わり|Người khác sẽ nhầm đúng như vậy.|別の人が同じ失敗をします。
/Nối tắt khóa liên động cho nhanh|インターロックを解除|Lần sau không còn gì chặn.|次は止まりません。
=Suýt tai nạn phải báo cáo như tai nạn thật.|ヒヤリハットは事故と同じように報告する。
#sl18|3|tram|Máy phát của khách điện ngược ra lưới|需要家の発電機が逆送電
?Thợ đang làm trên đường dây đã cắt điện thì bị giật! Lưới cắt rồi mà!|停電済みの線路で作業員が感電!送電は止めたはずです!
V:Trên đường dây hạ áp đã cắt: 217 V.|停電した低圧線に217V。
TD:Một quán ăn chạy máy phát 15 kVA cắm vào ổ điện trong nhà.|飲食店が15kVA発電機を屋内コンセントに接続。
BV:Quán không có cầu dao đảo.|切替開閉器なし。
+Máy phát tự nối vào hệ thống nhà không qua cầu dao đảo, phát ngược ra lưới|切替器なしで発電機を接続し逆送電|Qua máy biến áp, 220 V ngược lên thành 22 kV ở phía trên.|変圧器を逆に通ると22kVになります。
-Điện cảm ứng|誘導電圧|Cảm ứng không giữ được 217 V ổn định dưới tải.|誘導では安定しません。
-Quên cắt một dao|開閉器の切り忘れ|Các dao đều đã mở và khóa.|全て開・施錠済みです。
*Cứu người, tắt máy phát, lắp cầu dao đảo có khóa liên động, và từ nay nối đất hai phía chỗ làm việc|救助、発電機停止、インターロック付切替器設置、作業点の両側接地を徹底|Nối đất di động đúng chỗ thì điện ngược cũng bị chập xuống đất, không qua người.|作業点の接地があれば逆送電でも人は守られます。
/Chỉ gọi loa nhắc dân|放送で注意するだけ|Không bảo vệ được người trên cột.|柱上の人は守れません。
/Đo một lần đầu giờ là đủ|朝1回検電すれば十分|Máy phát nổ lúc nào không ai biết trước.|いつ始動するか分かりません。
=Đã cắt chưa phải đã an toàn. Nối đất mới là an toàn.|停電≠安全。接地して初めて安全。
#sl19|3|tram|Tần số tụt, sa thải tải|周波数低下と負荷遮断
?Tần số đang 49,2 Hz và vẫn rơi! Phải làm gì trước?|周波数49.2Hz、まだ低下中!何を最初に?
LOG:Một tổ máy 600 MW vừa bung ra 20 giây trước. Tốc độ tụt 0,12 Hz/s.|20秒前に600MW機が脱落。低下率0.12Hz/s。
CT:Sa thải phụ tải theo tần số cấp 1 đặt 49,0 Hz, trễ 0,1 s.|周波数低下リレー1段目49.0Hz、0.1秒。
V:Điện áp các nút bình thường.|各点の電圧は正常。
+Thiếu hụt công suất tác dụng do mất tổ máy|発電機脱落による有効電力不足|Cung nhỏ hơn cầu, cả hệ thống quay chậm lại.|供給不足で系統全体が減速します。
-Thiếu công suất phản kháng|無効電力不足|Thiếu phản kháng thì sụt áp, không sụt tần số.|無効電力不足なら電圧が下がります。
-Đồng hồ sai|計器誤差|Nhiều trạm cùng đo thấy.|複数地点で同じです。
*Để tự động sa thải làm việc, huy động dự phòng quay và thủy điện, phục hồi dần khi trên 49,8 Hz|自動負荷遮断に任せ、瞬動予備力・水力を起動、49.8Hz以上で順次復旧|Cứu cả hệ thống bằng cách hy sinh một phần tải trong vài phút.|一部を切って全体を守ります。
/Khóa bảo vệ tần số để khỏi mất điện|周波数リレーをロック|Tần số rơi tới 47,5 Hz là mọi nhà máy bung ra, rã lưới cả vùng.|47.5Hzで全発電所が脱落し大停電に。
/Giảm điện áp thật thấp|電圧を大きく下げる|Chỉ giảm được chút tải và làm động cơ cháy.|効果は小さく、モーターが焼けます。
=Tần số là nhịp tim của cân bằng công suất tác dụng. Điện áp là của phản kháng.|周波数=有効電力、電圧=無効電力のバランス。
#sl20|3|tram|Đầu cáp 22 kV phóng điện rì rì|22kVケーブル端末の部分放電
?Đêm ẩm nghe tiếng rì rì và thấy ánh tím ở đầu cáp.|湿った夜、端末から「ジー」という音と紫の光。
NHIN:Lớp bán dẫn bị cắt không đều, vết dao ăn vào cách điện.|半導電層の切断が不均一、絶縁体に刃傷。
SO:Phóng điện cục bộ 1 900 pC, mức chấp nhận dưới 10.|部分放電1900pC、許容は10未満。
BV:Đầu cáp do thợ mới làm tháng trước, không thử PD.|先月、新人が施工。PD試験なし。
+Làm đầu cáp sai: cắt bán dẫn không chuẩn gây tập trung điện trường|端末処理不良による電界集中|Khe khí li ti ở vết dao phóng điện liên tục, ăn mòn dần tới thủng.|刃傷の微小空隙が放電し絶縁破壊へ。
-Trời ẩm|湿気|Ẩm làm rõ thêm, gốc là vết cắt.|きっかけであり原因ではありません。
-Cáp kém|ケーブル不良|Phần thân cáp PD bằng 0.|本体は放電なしです。
*Cắt điện làm lại đầu cáp đúng kích thước của hãng, mài nhẵn, lau dung môi một chiều, thử PD và VLF trước khi đóng|停電しメーカー寸法どおり再施工、研磨・一方向清掃、PDとVLF試験|Trung thế: sạch và chính xác từng milimét.|高圧端末は清潔さと寸法精度が命。
/Bôi mỡ silicon bên ngoài|外側にシリコングリス|Chỗ phóng nằm bên trong.|放電は内部です。
/Theo dõi thêm vài tháng|数か月様子を見る|1 900 pC là vài tuần tới nổ.|数週間で破壊します。
=Nghe rì rì, thấy ánh tím là đang hỏng dần.|音と光は絶縁劣化の進行中。
#sl21|2|tram|Công tơ nhà máy đo thiếu một phần ba|電力量計が3分の1少ない
?Sản lượng không đổi mà điện năng giảm đúng một phần ba từ ngày 12.|生産量は同じなのに12日から電力量がちょうど3分の1減りました。
LOG:Công tơ ghi áp pha C bằng 0 từ 12/3 lúc 9:40.|3/12 9:40からC相電圧0を記録。
V:Áp nhị thứ pha C tại cầu đấu công tơ: 0 V, trước cầu chì 57,7 V.|計器端子C相0V、ヒューズ一次57.7V。
HOI:Ngày 12 có thợ vệ sinh tủ đo đếm.|12日に計量盤を清掃。
+Cầu chì nhị thứ biến điện áp pha C đứt|VT二次C相ヒューズ切れ|Mất áp một pha là công tơ mất một phần ba số đo.|1相の電圧を失うと3分の1計量されません。
-Nhà máy trộm điện|盗電|Có nhật ký và có lý do kỹ thuật rõ.|記録と原因が明確です。
-Công tơ hỏng|計器故障|Hai pha kia đo đúng.|他2相は正常です。
*Lập biên bản với điện lực, thay cầu chì, tính truy thu theo nhật ký, niêm phong lại|電力会社立会いで記録、ヒューズ交換、履歴で精算、再封印|Hệ đo đếm không ai được tự ý mở.|計量装置を勝手に開けてはいけません。
/Tự thay cầu chì cho xong|黙って自分で交換|Phá niêm phong là vi phạm, có thể bị coi là trộm điện.|封印破棄は違法です。
/Im lặng vì có lợi|得なので黙っている|Nhật ký công tơ ghi hết, sẽ bị truy thu và phạt.|履歴が残り追徴されます。
=Giảm đúng 1/3: mất một pha áp hoặc dòng của bộ đo.|ちょうど1/3減なら計器の1相欠落。
#sl22|3|tram|Sào thử điện không kêu, thợ tưởng hết điện|検電器が鳴らず無電圧と誤認
?Thợ thử điện 22 kV không thấy kêu, sắp leo lên nối đất thì tổ trưởng chặn lại.|22kVの検電器が鳴らず接地しようとしたところ、班長が止めました。
NHIN:Sào thử ghi dải 50–110 kV.|検電器の表示は50〜110kV用。
HOI:Không thử trước ở chỗ có điện, cũng không bấm nút tự kiểm.|事前確認もセルフテストもしていない。
V:Đồng hồ trạm cho thấy lộ vẫn 22,8 kV.|計器では22.8kV。
+Dùng sào thử sai cấp điện áp và không kiểm trước|電圧階級の違う検電器を使い、事前確認なし|Sào 110 kV không đủ nhạy với 22 kV.|110kV用は22kVに反応しません。
-Lộ hết điện thật|本当に停電|Đồng hồ vẫn 22,8 kV.|22.8kVあります。
-Pin yếu|電池切れ|Có thể, nhưng dải ghi trên sào đã sai.|範囲自体が違います。
*Dừng, lấy sào đúng cấp, thử ở nơi có điện trước và sau, xác nhận dao mở nhìn thấy được, rồi mới nối đất|中止し正しい検電器で前後確認、開放点を目視、その後接地|Quy tắc: thử – đo – thử.|確認→検電→確認。
/Ném dây lên đường dây xem có lửa|線を投げて確かめる|Đó là cách tự tử.|自殺行為です。
/Tin lời người cắt điện qua điện thoại|電話の停電連絡を信じる|Nghe nhầm tên lộ là chuyện thường.|回線名の聞き違いは頻発します。
=Dụng cụ không kêu chỉ có ý nghĩa khi vừa chứng minh nó biết kêu.|鳴らない検電器は、鳴ることを確かめて初めて信用できる。
#sl23|3|tram|Ba pha lệch áp sau khi cầu chì tự rơi đứt|カットアウト1相溶断で電圧不平衡
?Xưởng báo một pha còn nửa điện, động cơ kêu ù, đèn hai pha mờ.|1相が半分の電圧、モーターがうなり、照明が暗いです。
V:Hạ áp: a 231, b 118, c 113 V.|低圧a231、b118、c113V。
TD:Cầu chì tự rơi 22 kV pha B đã rơi xuống.|22kV B相カットアウトが開放。
BV:Máy biến áp ∆/Yn-11, 400 kVA.|Δ/Yn、400kVA。
+Đứt một pha phía cao áp của máy biến áp tam giác – sao|Δ–Y変圧器の一次側1相欠相|Với ∆/Yn, mất một pha cao áp thì hai pha hạ áp còn một nửa, một pha vẫn đủ.|Δ/Ynでは低圧2相が半分、1相が正常になります。
-Mất trung tính hạ áp|低圧中性線断線|Mất trung tính thì có pha vọt cao, ở đây không pha nào cao.|上昇する相がないので違います。
-Máy biến áp cháy|変圧器焼損|Áp có quy luật đúng của mất pha.|欠相の典型的な値です。
*Cắt hạ áp cứu động cơ, tìm lý do đứt (đo cách điện máy, kiểm chống sét, chim thú), thay cả ba dây chảy đúng cỡ rồi đóng|低圧を切りモーター保護、原因調査、3相とも正規ヒューズに交換し投入|Hai dây còn lại đã bị nung, thay cả bộ.|残り2本も劣化しています。
/Lấy dây đồng thay dây chảy|銅線で代用|Lần sau nổ máy biến áp.|次は変圧器が爆発します。
/Cứ cho xưởng chạy chờ sửa|そのまま運転|Động cơ cháy trong vài phút.|数分で焼損します。
=Một đủ, hai còn nửa: mất pha phía cao của máy ∆/Y.|1相正常・2相半分=Δ/Yの一次欠相。
#sl24|3|tram|Hai máy biến áp song song, một cái quá tải|並列変圧器の負荷が偏る
?Hai máy 1000 kVA chạy song song, máy 1 chạy 108 %, máy 2 chỉ 62 %.|1000kVA 2台並列で1号108%、2号62%。
BV:Máy 1 uk 4,5 %, máy 2 uk 6,0 %. Cùng tổ đấu dây, cùng nấc.|1号%Z 4.5、2号6.0。結線・タップは同じ。
I:Tổng 170 % của một máy.|合計は1台分の170%。
+Điện áp ngắn mạch phần trăm khác nhau nên chia tải không đều|%インピーダンスの違い|Tải chia tỉ lệ nghịch với uk: máy uk nhỏ gánh nhiều.|%Zの小さい方が多く負担します。
-Máy 2 hỏng|2号機故障|Đo riêng vẫn tốt.|単体は正常です。
-Dây máy 2 dài hơn|配線長の差|Ảnh hưởng nhỏ so với chênh uk.|影響は小さい。
*Giới hạn tổng tải sao cho máy 1 không quá 100 %, hoặc tách thanh cái chia tải, khi thay máy chọn uk lệch không quá 10 %|1号が100%を超えない範囲に制限、または母線を分割。更新時は%Z差10%以内|Điều kiện song song: cùng tổ đấu, cùng tỉ số, uk gần nhau.|並列条件:結線・変圧比・%Zの一致。
/Nâng nấc máy 2 cho nó gánh nhiều|2号のタップを上げる|Tạo dòng quẩn giữa hai máy, cả hai nóng thêm.|循環電流が流れ両方過熱します。
/Bật quạt cho máy 1 rồi thôi|1号に送風するだけ|Chữa tạm, tuổi thọ giảm nhanh.|一時しのぎです。
=Song song không có nghĩa là chia đều.|並列=均等ではない。
#sl25|3|tram|Đường dây 110 kV nhảy lúc sương mù|霧の朝に110kV線がトリップ
?Sáng sương mù nào đường dây ven biển cũng nhảy, tự đóng lại thì được.|霧の朝だけ沿岸の110kV線が遮断し、再閉路で復旧します。
LOG:Chạm đất một pha, tự đóng lại thành công cả 6 lần.|1線地絡、6回とも再閉路成功。
NHIN:Chuỗi sứ phủ lớp muối bụi trắng, có vết cháy bề mặt.|がいし連に塩と塵、表面に放電跡。
BV:Khoảng cách rò sứ 16 mm/kV. Vùng biển nặng cần 31 mm/kV.|沿面距離16mm/kV。重塩害地域は31mm/kV必要。
+Phóng điện bề mặt sứ do nhiễm mặn khi ẩm|塩害による湿潤時の表面閃絡|Muối khô không dẫn, gặp sương thành dung dịch dẫn điện.|塩は湿ると導電性になります。
-Sét|雷|Sương mù không có sét.|霧で雷はありません。
-Chim đậu|鳥害|Không trùng với thời tiết.|天候と一致しません。
*Rửa sứ định kỳ, thay sứ silicon khoảng cách rò lớn, đo mật độ muối để định lịch rửa|定期洗浄、長沿面のシリコンがいしに交換、塩分付着密度で計画|Silicon đẩy nước nên màng dẫn không liền.|シリコンは撥水性です。
/Tăng thời gian tự đóng lại|再閉路時間を延ばす|Vẫn nhảy, dân vẫn chớp điện.|遮断は続きます。
/Tắt bảo vệ chạm đất lúc sương|霧の時は地絡保護を停止|Hồ quang cháy sứ, rơi dây.|がいしが破壊し断線します。
=Lỗi theo sương và gần biển: nhìn bề mặt sứ.|霧と沿岸なら、がいし表面を見る。
`));
})();
