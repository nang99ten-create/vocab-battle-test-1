/* KỸ SƯ ĐIỆN: hồ sơ sự cố, tập 4: tự động hóa (sg) và máy điện, nguồn điện (sm). Cách ghi: đầu tệp kd-benh.js */
(function () {
  'use strict';
  const KD = window.KD;
  KD.SC.L.push(...KD.docBenh('sg', String.raw`
#sg1|2|xuong|PLC đèn đỏ sau khi mất điện|停電後にPLCがSTOPのまま
?Có điện lại nhưng PLC đèn SF đỏ, cả chuyền đứng.|復電したのにPLCのSFランプが赤、ライン停止。
LOG:"Battery low – retentive data lost", chế độ STOP.|「電池低下・保持データ消失」、STOPモード。
V:Pin nhớ 2,1 V, chuẩn 3,6 V. Nguồn 24 V tốt.|電池2.1V(規格3.6V)、24Vは正常。
BV:Pin lắp từ 7 năm trước. Có bản sao chương trình trong USB ở tủ.|電池は7年前。バックアップUSBあり。
+Pin nhớ của PLC hết, mất chương trình và số liệu khi mất điện|メモリ電池切れでプログラム消失|Lúc có điện thì RAM được nuôi bằng nguồn, nên không ai biết pin đã chết.|通電中は気づけません。
-PLC cháy|PLC焼損|Vẫn giao tiếp được với máy tính.|通信できます。
-Nguồn 24 V hỏng|24V電源不良|Đo đủ 24 V.|正常です。
*Nạp lại chương trình từ bản sao ĐÚNG phiên bản, kiểm thông số, thay pin khi PLC ĐANG có điện, đặt lịch thay 2–3 năm|正しい版を書込み、設定確認、通電中に電池交換、2〜3年ごとに更新|Thay pin lúc mất điện là mất sạch lần nữa.|停電中の交換は再消失します。
/Nạp bản mới nhất tìm thấy trên mạng nội bộ|社内で見つけた最新版を書込む|Chưa chắc đúng máy này, chạy sai là tai nạn.|この機械の版とは限りません。
/Gạt sang RUN cho chạy|RUNに切替える|Chương trình trống.|プログラムが空です。
=PLC nào cũng phải có bản sao, ghi ngày, và thử nạp lại được.|PLCは日付入りバックアップと復元テストを。
#sg2|2|xuong|Xi lanh đẩy rồi không về|シリンダが戻らない
?Xi lanh đẩy thùng ra rồi đứng luôn, chương trình chờ mãi.|シリンダが出たまま戻らず、プログラムが待ち続けます。
LOG:PLC đang chờ tín hiệu I5 "đã duỗi hết".|PLCは入力I5「伸端」待ち。
CB:Công tắc từ trên xi lanh không sáng dù đã duỗi hết.|伸端なのに磁気スイッチが消灯。
NHIN:Công tắc từ bị xê 12 mm, ốc kẹp lỏng.|スイッチが12mmずれ、止めねじ緩み。
+Công tắc từ hành trình bị xê dịch|磁気スイッチの位置ずれ|PLC không biết xi lanh đã tới nơi.|PLCが到達を認識できません。
-Van khí hỏng|電磁弁故障|Xi lanh đã đẩy ra được.|前進は正常です。
-Chương trình lỗi|プログラム不良|Chương trình chạy đúng, đang chờ.|正しく待機しています。
*Chỉnh lại vị trí, siết ốc, đánh dấu sơn, thêm cảnh báo "quá thời gian duỗi" vào chương trình|位置調整・締付・マーキング、タイムアウト警報を追加|Lần sau máy tự nói nó đang kẹt ở đâu.|次回は機械が停止箇所を知らせます。
/Ép I5 bằng 1 trong PLC|I5を強制ON|Xi lanh kẹt giữa chừng cũng tưởng xong, kẹp nát hàng.|途中で止まっても完了と誤認します。
/Thay xi lanh|シリンダ交換|Không hỏng.|故障していません。
=Máy "đứng" thường là đang chờ một tín hiệu. Xem PLC đang chờ gì.|停止中の機械は信号待ち。PLCが何を待っているか見る。
#sg3|3|nhamay|Mức bồn dao động mãi không yên|タンク水位が振動し続ける
?Mức nước bồn cân bằng cứ lên xuống 20 cm, van mở đóng suốt ngày.|タンク水位が20cm上下し、弁が一日中開閉します。
CT:PID: P = 8, I = 5 giây, D = 0. Chu kỳ dao động 90 giây.|PID:P=8、I=5秒、D=0。振動周期90秒。
CO:Van điều khiển dính, phải lệnh thay đổi 6 % mới nhúc nhích.|調節弁が固着気味、6%動かさないと反応しない。
CB:Cảm biến mức tốt, tín hiệu êm.|レベル計は正常。
+Độ lợi và tích phân quá mạnh, cộng với van bị dính|ゲイン・積分過大と弁のスティック|Van dính tạo vùng chết, khâu I cứ cộng dồn rồi bật quá đà.|不感帯で積分が溜まり行き過ぎます。
-Cảm biến nhiễu|センサノイズ|Tín hiệu êm.|信号は滑らかです。
-Bơm yếu|ポンプ能力不足|Mức vẫn lên được.|水位は上がります。
*Sửa van trước (siết lại đệm trục, lắp bộ định vị), rồi chỉnh P còn khoảng 2, I khoảng 60–90 giây|まず弁を整備(パッキン・ポジショナ)、次にP≒2、I≒60〜90秒|Chỉnh PID không chữa được cái van hỏng.|弁の不良はPIDでは直りません。
/Tăng D lên thật cao|Dを大きくする|Van rung bần bật và mòn nhanh.|弁が振動し摩耗します。
/Chuyển tay luôn|手動にする|Ca đêm ngủ gật là tràn bồn.|夜勤で溢れます。
=Chỉnh PID sau cùng: van và cảm biến phải tốt trước đã.|PID調整は弁とセンサを整備してから。
#sg4|2|xuong|Tín hiệu 4–20 mA luôn báo 0|4–20mA信号が常に0
?Màn hình báo áp suất –25 % suốt, trong khi đồng hồ cơ vẫn 6 bar.|画面の圧力が常に–25%、機械式圧力計は6bar。
I:Dòng vòng lặp 0,0 mA.|ループ電流0.0mA。
V:Hai cọc cảm biến 0,3 V (phải trên 12 V). Nguồn ở tủ 24 V.|発信器端子0.3V(12V以上必要)、盤側24V。
OM:Một dây đứt ở hộp nối ngoài trời.|屋外の接続箱で1本断線。
+Đứt dây vòng 4–20 mA|4–20mAループの断線|4 mA là số 0 sống. 0 mA nghĩa là mất mạch, màn hình quy ra –25 %.|4mAが「生きたゼロ」。0mAは断線で–25%表示。
-Áp suất thật bằng 0|実際に圧力0|Áp 0 thì dòng là 4 mA.|圧力0なら4mAです。
-Cảm biến hỏng|発信器故障|Nó không được cấp nguồn.|給電されていません。
*Nối lại dây, thay hộp kín nước, cài cảnh báo đứt dây khi dưới 3,6 mA|断線修理、防水箱、3.6mA未満で断線警報|Đây là lý do người ta dùng 4–20 thay vì 0–20.|これが0–20でなく4–20を使う理由です。
/Chỉnh dải màn hình cho ra 6 bar|表示範囲を調整して6barに|Giả mạo số liệu, sẽ nổ bồn.|値の偽装で破裂事故に。
/Thay cảm biến mới|発信器交換|Dây vẫn đứt.|断線したままです。
=Dưới 4 mA là lỗi dây, trên 20,5 mA là quá thang hoặc chập.|4mA未満は断線、20.5mA超は振切れか短絡。
#sg5|3|xuong|Mạng Profinet rớt từng cơn|Profinet通信が時々切れる
?Chuyền dừng ngẫu nhiên, báo mất trạm IO số 7 rồi tự có lại.|IO局7の通信断と自然復帰を繰り返します。
LOG:Trạm 7 mất 12 lần hôm qua, lỗi CRC tăng đều ở cổng 2 của switch.|局7は昨日12回切断、スイッチ2番ポートのCRCエラー増加。
BV:Dây mạng trạm 7 là dây văn phòng, đi chung máng với cáp servo.|局7の線は事務用LAN、サーボ線と同一ダクト。
NHIN:Đầu RJ45 bấm tay không có vỏ kim loại.|RJ45はシールドなしの手作り。
+Cáp và đầu mạng không đạt loại công nghiệp, bị nhiễu servo|産業用でないケーブル・コネクタがサーボノイズを受ける|Lỗi CRC là bit bị bẩn trên đường dây.|CRCエラーは線路上のビット化けです。
-Trạm IO hỏng|IO局故障|Đổi dây tạm là hết lỗi.|線を替えると直ります。
-PLC quá tải|PLC過負荷|Chỉ một trạm rớt.|1局だけです。
*Thay cáp công nghiệp chống nhiễu, đầu RJ45 vỏ kim loại, tách máng, nối đất đẳng thế|産業用シールドケーブルと金属コネクタ、ダクト分離、等電位接続|Kiểm lại bộ đếm CRC sau một ngày phải bằng 0.|翌日CRCが0のままか確認。
/Tăng thời gian chờ mất kết nối|通信タイムアウトを延ばす|Máy chạy mù thêm vài trăm mili giây.|その間、機械は盲目です。
/Khởi động lại switch mỗi ca|毎交替でスイッチ再起動|Không sửa gì.|何も直りません。
=Mạng lỗi: xem bộ đếm CRC từng cổng trước khi thay thiết bị.|通信障害はポート別CRCカウンタを見る。
#sg6|2|xuong|Encoder đếm thiếu, sản phẩm cắt ngắn|エンコーダ計数不足で製品が短い
?Máy cắt tôn cắt ngắn dần: đầu ca đúng 2000 mm, cuối ca còn 1994.|切断長が始業時2000mm、終業時1994mmと短くなります。
CO:Con lăn đo trơn bóng, đường kính mòn từ 100,0 còn 99,7 mm, ép nhẹ.|測長ローラが摩耗(100.0→99.7mm)、押付け弱。
SO:Xung A, B sạch, đủ số.|A・B相パルスは正常。
CT:Hệ số xung/mm nhập từ lúc con lăn còn mới.|パルス係数は新品時の値。
+Con lăn đo mòn và trượt|測長ローラの摩耗と滑り|Mòn 0,3 % cho sai 6 mm trên 2 m, đúng bằng sai số đo được.|0.3%の摩耗で2mあたり6mm。
-Encoder hỏng|エンコーダ故障|Xung đủ.|パルスは正常です。
-PLC đếm sót|PLCの取りこぼし|Bộ đếm tốc độ cao nhận đủ.|高速カウンタは正常です。
*Thay con lăn bọc nhám, chỉnh lực ép, hiệu chuẩn hệ số bằng đo thực tế, lên lịch kiểm|滑り止めローラに交換、押付け調整、実測で係数校正|Máy đo nào cũng phải hiệu chuẩn định kỳ.|測定器は定期校正が必要。
/Cộng thêm 6 mm vào chương trình|プログラムで6mm加算|Đầu ca sẽ dài, cuối ca vẫn ngắn dần.|始業時に長くなります。
/Giảm tốc độ máy|速度を落とす|Giảm năng suất mà con lăn vẫn mòn.|摩耗は変わりません。
=Sai số trôi dần là cơ khí mòn. Sai số nhảy lung tung là nhiễu.|徐々にずれる=摩耗、不規則=ノイズ。
#sg7|3|nhamay|Hai tín hiệu đến cùng lúc, chương trình kẹt|同時入力で工程が止まる
?Một tuần một lần máy đứng, tắt mở lại thì chạy. Không có cảnh báo nào.|週1回停止、再起動で復旧。警報なし。
CT:Bước 4 chờ cạnh lên của I2, nhưng I2 có thể lên ngay trong bước 3.|工程4はI2の立上りを待つが、I2は工程3中にONになり得る。
LOG:Ghi lại được: I2 lên trước khi sang bước 4 đúng 30 ms.|記録:I2は工程4移行の30ms前にON。
CB:Cảm biến tốt.|センサは正常。
+Lỗi tranh chấp thời gian trong chương trình (bắt hụt cạnh lên)|タイミング競合(立上りの取り逃し)|Cạnh lên đã trôi qua, bước 4 chờ một sự kiện không bao giờ tới nữa.|エッジは過ぎており二度と来ません。
-PLC chập chờn|PLC不安定|Lặp đúng theo thời gian, có bằng chứng.|再現性があります。
-Nguồn yếu|電源不良|Không có dấu hiệu.|兆候なし。
*Sửa chương trình: kiểm trạng thái I2 thay vì cạnh, hoặc chốt sự kiện lại, thêm giám sát thời gian mỗi bước|状態判定かラッチに変更、各工程にタイムアウト監視|Mỗi bước phải có lối thoát và báo lỗi.|全工程に異常脱出を。
/Chèn trễ 1 giây vào bước 3|工程3に1秒遅延|Đẩy lỗi sang lúc khác.|別のタイミングで再発します。
/Dạy công nhân tắt mở máy|再起動を教える|Một tuần mất một lần hàng hỏng.|毎週不良が出ます。
=Máy lỗi ngẫu nhiên mà phần cứng tốt: tìm chỗ bắt cạnh.|不規則停止でハード正常なら、エッジ処理を疑う。
#sg8|2|xuong|Màn hình HMI đơ|HMIが固まる
?Màn hình cảm ứng đơ, nhưng máy vẫn chạy. Công nhân không biết dừng thế nào.|タッチパネルが固まりましたが機械は動いています。停止方法が分かりません。
NHIN:Nút dừng cứng trên bàn vẫn có, nhưng bị thùng hàng che.|物理停止ボタンはあるが荷物で隠れている。
LOG:HMI báo thẻ nhớ đầy 100 %.|メモリカード100%使用。
CT:Ghi dữ liệu mỗi 100 ms, không xóa cũ.|100msごとに記録、削除設定なし。
+Thẻ nhớ đầy vì ghi dữ liệu không giới hạn|無制限のロギングでメモリ満杯|PLC chạy độc lập với màn hình nên máy vẫn quay.|PLCはHMIと独立しています。
-PLC chết|PLC停止|Máy vẫn chạy thì PLC sống.|動いているので正常です。
-Màn cảm ứng vỡ|パネル破損|Sau khi xóa thẻ là dùng lại bình thường.|消去後は正常です。
*Dừng máy bằng nút cứng, dọn lối tới nút, đổi sang ghi vòng có giới hạn, ghi 1 giây, chuyển dữ liệu lên máy chủ|物理ボタンで停止、通路確保、リングバッファ化、1秒周期、サーバ保存|Nút dừng không bao giờ được chỉ nằm trên màn hình.|停止は必ず物理ボタンで。
/Rút nguồn cả tủ|盤の電源を切る|Máy dừng giữa chừng có thể rơi hàng, kẹt tay.|途中停止で危険です。
/Mua màn hình đắt hơn|高価なHMIに交換|Cũng sẽ đầy thẻ.|同じく満杯になります。
=Màn hình chết thì máy vẫn phải dừng được.|HMIが死んでも止められる設計に。
#sg9|3|nhamay|Lò nhiệt vọt quá nhiệt độ|炉の温度が行き過ぎる
?Lò đặt 200 °C mà vọt tới 236 rồi mới xuống, hàng cháy mẻ đầu.|200℃設定で236℃まで上がり、最初の製品が焦げます。
CT:PID chạy từ lúc lò nguội, khâu tích phân cộng dồn suốt 25 phút gia nhiệt.|冷間時からPID動作、昇温25分間に積分が蓄積。
CB:Can nhiệt K, đặt sâu 3 cm, trễ khoảng 40 giây.|K熱電対、挿入3cm、遅れ約40秒。
SO:SSR đóng cắt tốt.|SSRは正常。
+Tích phân bị dồn (windup) lúc gia nhiệt|積分ワインドアップ|Ngõ ra đã 100 % mà khâu I vẫn cộng, tới 200 độ nó không kịp nhả.|出力飽和中も積分が進みます。
-Thanh nhiệt quá to|ヒーター過大|Góp phần, nhưng lỗi chính là thuật toán.|主因は制御です。
-Can nhiệt sai loại|熱電対の種類違い|Đo so sánh đúng.|比較測定で正常です。
*Bật chống bão hòa tích phân, chỉ cho I chạy khi còn cách 10–20 °C, hoặc cài tốc độ tăng nhiệt theo dốc|アンチワインドアップ有効化、設定値の10〜20℃手前から積分、またはランプ昇温|Giới hạn khâu I khi ngõ ra đã kịch.|出力飽和時は積分を止める。
/Đặt 170 cho nó vọt lên 200|170℃に設定|Mẻ sau ổn định ở 170.|以降170℃で安定してしまいます。
/Tắt khâu I hẳn|積分を切る|Còn sai lệch tĩnh, không bao giờ tới 200.|定常偏差が残ります。
=Vọt lố lần đầu, các lần sau êm: windup.|初回だけ行き過ぎるならワインドアップ。
#sg10|2|xuong|Cảm biến NPN đấu vào PLC loại PNP|NPNセンサをPNP入力に接続
?Thay cảm biến mới, đèn cảm biến sáng đúng mà PLC không nhận.|新しいセンサに交換、表示灯は正常なのにPLCが反応しません。
CB:Đèn trên cảm biến sáng khi có vật.|物を検出すると点灯。
V:Chân tín hiệu: có vật 0,8 V, không vật 24 V.|信号線:検出時0.8V、非検出時24V。
BV:Cảm biến cũ mã ...P, cái mới mã ...N. Đầu vào PLC chung âm 0 V.|旧品は末尾P、新品はN。PLCはコモン0V。
+Cảm biến NPN kéo tín hiệu về 0 V, không hợp với đầu vào cần +24 V|NPN出力はPNP用入力に合わない|PNP đẩy 24 V ra, NPN kéo xuống 0 V.|PNPは24Vを出し、NPNは0Vに引く。
-Cảm biến hỏng|センサ不良|Nó phát hiện đúng.|検出は正常です。
-Đầu vào PLC cháy|PLC入力故障|Chạm 24 V vào thì đầu vào sáng.|24Vを入れると点灯します。
*Đổi cảm biến PNP, hoặc dùng rơ le trung gian, sửa danh mục vật tư|PNP品に交換、または中継リレー、部品表を修正|Ở Việt Nam và châu Âu hay dùng PNP, máy Nhật hay dùng NPN.|日本機はNPN、欧州・ベトナムの盤はPNPが多い。
/Đảo dây nâu với xanh|茶と青を入替え|Cháy cảm biến.|センサが壊れます。
/Đảo logic trong PLC|PLCで反転する|Đầu vào không bao giờ nhận mức, đảo cũng vô ích.|入力自体が変化しません。
=Đọc mã cảm biến: P hay N, NO hay NC, mấy dây.|型式で確認:P/N、NO/NC、線数。
#sg11|3|nhamay|Biến tần không nhận lệnh từ PLC|PLCの指令にインバータが応答しない
?Lắp biến tần mới, chạy bằng nút trên mặt thì được, PLC ra lệnh thì không.|新しいインバータ、パネルでは動くがPLC指令では動きません。
CT:Nguồn lệnh: bàn phím. Nguồn tần số: biến trở trên mặt.|運転指令:パネル、周波数指令:本体ボリューム。
V:Chân DI1 có 24 V khi PLC ra lệnh. AI1 có 6,8 V.|PLC指令時DI1に24V、AI1に6.8V。
CB:Dây và tín hiệu PLC tốt.|配線・信号は正常。
+Chưa cài nguồn lệnh và nguồn tần số sang cọc đấu ngoài|指令元が外部端子に設定されていない|Tín hiệu đã tới, biến tần cố ý lờ đi.|信号は届いていますが無視されています。
-PLC hỏng ngõ ra|PLC出力不良|24 V đã có ở chân DI1.|DI1に24V来ています。
-Biến tần lỗi|インバータ不良|Chạy bằng phím tốt.|パネルで正常です。
*Cài nguồn lệnh: terminal, tần số: AI1 0–10 V, kiểm tần số lớn nhất, chiều quay, thời gian tăng giảm, lưu thông số ra file|運転指令=端子、周波数=AI1 0–10V、最高周波数・回転方向・加減速を確認し保存|Cài đủ bộ thông số động cơ trước khi chạy.|モーター定数も設定すること。
/Nối tắt DI1 với 24 V|DI1を24Vに直結|Nếu đổi cài đặt sau này máy tự chạy ngay khi có điện.|後で設定を変えると突然起動します。
/Thay biến tần khác hãng|別メーカーに交換|Cũng phải cài như vậy.|同じ設定が必要です。
=Biến tần mới: 90 % "hỏng" là chưa cài đặt.|新品インバータの不動作は9割が設定。
#sg12|3|xuong|Rơ le an toàn không chịu reset|安全リレーがリセットできない
?Nhả nút dừng khẩn rồi, nhấn reset hoài rơ le an toàn không lên.|非常停止を解除しリセットしても安全リレーが復帰しません。
LOG:Đèn kênh 1 sáng, kênh 2 tắt.|CH1点灯、CH2消灯。
OM:Nút dừng khẩn 2: kênh 1 thông, kênh 2 còn hở dù đã nhả.|非常停止2:CH1導通、CH2は解除しても開。
+Một kênh của nút dừng khẩn không đóng lại|非常停止の片チャンネルが復帰しない|Rơ le thấy hai kênh không khớp nên khóa lại, đúng thiết kế.|不一致を検出してロックします。正常な動作です。
-Rơ le an toàn hỏng|安全リレー故障|Nó đang làm đúng việc.|正常に働いています。
-Nút reset hỏng|リセットボタン故障|Nhấn có tín hiệu.|信号は来ています。
*Thay khối tiếp điểm nút số 2, thử từng nút, kiểm cả hai kênh|2番の接点ブロック交換、全ボタンを両チャンネル試験|Đừng thay rơ le, hãy cảm ơn nó.|リレーは交換不要です。
/Nối hai kênh chung một tiếp điểm tốt|良い接点に両CHを並列|Phá hai lớp thành một, lại giấu được lỗi.|二重化が無意味になります。
/Gạt tắt mở vài lần|電源を入れ直す|Kênh 2 vẫn hở.|CH2は開いたままです。
=Rơ le an toàn từ chối chạy là đang cứu người. Tìm xem nó thấy gì.|安全リレーの拒否には理由がある。
`));
  KD.SC.L.push(...KD.docBenh('sm', String.raw`
#sm1|2|xuong|Động cơ quấn lại chạy nóng hơn trước|巻き直したモーターが以前より熱い
?Gửi quấn lại động cơ 7,5 kW, lắp về chạy không tải đã 9 A và nóng ran.|7.5kWを巻き直し、無負荷で9A流れ熱くなります。
I:Không tải 9,1 A đều ba pha. Trước khi cháy là 5,4 A.|無負荷9.1A(三相均等)、以前は5.4A。
OM:Điện trở cuộn 0,71 Ω, lý lịch máy ghi 1,02 Ω.|巻線抵抗0.71Ω、履歴では1.02Ω。
BV:Thợ quấn báo "quấn bớt vài vòng cho dễ nhét".|業者「入れやすいよう巻数を減らした」。
+Quấn thiếu vòng dây|巻数不足|Ít vòng thì từ thông cao, lõi bão hòa, dòng không tải tăng vọt.|磁束が増え鉄心が飽和し無負荷電流が増大。
-Bạc đạn chặt|軸受がきつい|Chặt thì dòng tăng nhẹ và có tiếng, không tới 1,7 lần.|1.7倍にはなりません。
-Điện áp cao|過電圧|Máy khác cùng nguồn vẫn bình thường.|他機は正常です。
*Trả lại quấn đúng số vòng, đúng cỡ dây, đòi biên bản thử: điện trở, không tải, cách điện, chịu áp|正しい巻数・線径でやり直し、試験成績書を要求|Nhận máy phải có số đo, không nhận bằng lời.|口頭でなく数値で受領。
/Chạy giảm tải cho đỡ nóng|負荷を下げて使う|Không tải đã nóng thì giảm tải cũng vô ích.|無負荷でも過熱します。
/Lắp quạt phụ|補助ファン|Lãng phí điện suốt đời máy.|一生電力を浪費します。
=Nghiệm thu động cơ quấn lại: dòng không tải phải bằng máy gốc.|巻き直し品は無負荷電流を元と比較。
#sm2|3|xuong|Cách điện động cơ tụt sau kỳ nghỉ Tết|長期休止後にモーターの絶縁低下
?Nghỉ Tết 10 ngày, hôm nay định chạy lại mà đo cách điện động cơ 55 kW chỉ 0,4 MΩ.|10日休止後、55kWモーターの絶縁が0.4MΩです。
MG:0,4 MΩ ở 500 V sau 1 phút, 0,5 MΩ sau 10 phút: PI = 1,25.|500V・1分0.4MΩ、10分0.5MΩ、PI=1.25。
HOI:Xưởng ẩm, sát sông, tắt hết điện kể cả sấy.|川沿いで湿度が高く、ヒーターも停止。
NHIN:Có giọt nước trong hộp cực.|端子箱に結露。
+Cuộn dây hút ẩm trong thời gian nghỉ|休止中の吸湿|PI gần 1 và có nước ngưng là ẩm, chưa phải hỏng.|PIが1に近く結露あり=湿気。
-Cháy cuộn dây|巻線焼損|Cháy thì gần 0 và có mùi khét.|焼損ならほぼ0で臭いがあります。
-Đồng hồ sai|計器誤差|Đo máy khác vẫn trên 100 MΩ.|他機は正常です。
*Sấy bằng đèn hoặc bơm dòng thấp, giữ cuộn dưới 80–90 °C, đo mỗi giờ tới khi ổn định trên 5–10 MΩ và PI trên 2; từ nay để bộ sấy chạy lúc nghỉ|ヒーターか低電流で80〜90℃以下で乾燥、毎時測定、PI>2まで。今後は休止中もスペースヒーターを使用|Cứ đóng điện lúc ẩm là phóng giữa các vòng dây.|湿ったまま投入すると層間放電します。
/Đóng điện chạy cho nó tự khô|通電して乾かす|Nổ cuộn dây, mất 55 kW.|巻線が破壊します。
/Phun RP7 vào cuộn|防錆スプレーを吹く|Dung môi làm hỏng vecni và dễ cháy.|ワニスを傷め引火します。
=Sau nghỉ dài: đo cách điện trước khi đóng bất cứ động cơ nào.|長期休止後は必ず絶縁測定。
#sm3|3|ktdien|Máy phát không lên áp|発電機が電圧を発生しない
?Máy phát 100 kVA để lâu không chạy, nay nổ máy đủ vòng mà áp chỉ 6 V.|長期放置の100kVA発電機、定格回転でも6Vしか出ません。
V:Đầu ra 6 V, 50 Hz. Chân kích từ: 0 V.|出力6V、50Hz、励磁0V。
OM:Cuộn kích từ 19 Ω, tốt. Điốt quay tốt.|界磁19Ω、回転整流器とも正常。
HOI:Để không 3 năm.|3年間未使用。
+Mất từ dư nên bộ điều áp không khởi động được|残留磁気の消失で自己励磁できない|Máy tự kích cần chút từ dư để bắt đầu.|自励式は残留磁気が必要です。
-Bộ điều áp cháy|AVR焼損|Có thể, nhưng phải mồi từ trước khi kết luận. Mồi xong nó chạy tốt.|初期励磁後は正常でした。
-Động cơ dầu yếu|エンジン出力不足|Tần số đủ 50 Hz.|50Hz出ています。
*Mồi từ bằng ắc quy 12 V qua điốt vào cuộn kích đúng cực vài giây, và chạy có tải 30 % mỗi tháng|12V電池をダイオード経由で正しい極性に数秒印加、毎月30%負荷運転|Đúng cực F+ F–, tháo dây bộ điều áp trước khi mồi.|F+/F–の極性に注意、AVR線を外して行う。
/Tăng ga cho nhanh hơn|回転数を上げる|Quá tốc, tần số sai.|過回転になります。
/Mua bộ điều áp mới ngay|すぐAVRを買う|Thay vào vẫn không lên vì không có từ dư.|交換しても立ち上がりません。
=Máy phát dự phòng chết vì nằm không, không phải vì chạy nhiều.|予備発電機は使わないことで壊れる。
#sm4|3|ktdien|Hai máy phát hòa xong thì giằng nhau|並列した発電機の負荷が偏る
?Hai máy phát chạy song song, máy 1 ôm hết tải rồi máy 2 báo công suất ngược, nhảy.|並列運転で1号が全負荷、2号が逆電力でトリップ。
LOG:Máy 2: –8 % kW trong 5 giây, bảo vệ 32R tác động.|2号:–8%kWが5秒、32R動作。
CT:Điều tốc máy 1 chế độ giữ cứng (isochronous), máy 2 có độ dốc 4 %.|1号はアイソクロナス、2号はドループ4%。
V:Áp và góc pha lúc hòa tốt.|同期時の電圧・位相は良好。
+Hai bộ điều tốc đặt khác chế độ nên không chia kW|ガバナの運転モード不一致|Máy giữ cứng tần số ôm mọi thay đổi tải, máy có dốc bị đẩy ra.|アイソクロナス機が全変動を負担します。
-Hòa sai góc|同期位相ずれ|Lúc hòa êm.|投入は正常でした。
-Máy 2 yếu|2号の出力不足|Chạy riêng đủ tải.|単独では正常です。
*Đặt cả hai cùng độ dốc, hoặc dùng bộ chia tải nối hai máy; chia kVAr bằng dốc điện áp|両機をドループに統一、または負荷分担装置。無効電力は電圧ドループで|kW do ga, kVAr do kích từ.|有効電力=燃料、無効電力=励磁。
/Tắt bảo vệ công suất ngược|逆電力保護を切る|Máy 2 thành động cơ, hỏng máy dầu.|エンジンが損傷します。
/Tăng kích từ máy 2|2号の励磁を上げる|Chỉ đổi kVAr, không đổi kW.|無効電力しか変わりません。
=Song song máy phát: kW chỉnh bằng điều tốc, kVAr chỉnh bằng kích từ.|有効電力はガバナ、無効電力は励磁で調整。
#sm5|2|ktdien|UPS báo bình tốt mà mất điện là sập|UPSは正常表示なのに停電で落ちる
?UPS báo pin 100 %, mất điện phát là cả phòng máy tắt ngay.|UPSはバッテリ100%表示、停電した瞬間に全停止。
LOG:Áp dàn bình: 219 V lúc sạc, tụt còn 148 V sau 2 giây có tải.|組電圧:浮動219V、負荷2秒後148V。
OM:Nội trở bình số 7 và 12: 38 và 44 mΩ, bình khác 6 mΩ.|7番38mΩ、12番44mΩ、他6mΩ。
BV:Bình lắp 5 năm trước, phòng 33 °C.|5年前設置、室温33℃。
+Hai bình trong dãy đã chết, kéo sập cả dãy|直列中の2個が劣化|Dãy nối tiếp khỏe bằng bình yếu nhất.|直列は最弱セルで決まります。
-UPS hỏng|UPS本体故障|Mạch chuyển đúng, chỉ thiếu năng lượng.|切替は正常です。
-Quá tải|過負荷|Tải 40 %.|負荷40%です。
*Thay cả dãy cùng lô, hạ phòng về 20–25 °C, thử phóng mỗi 6 tháng, đo nội trở mỗi quý|全数を同一ロットで交換、20〜25℃、半年ごと放電試験|Trên 25 °C, cứ thêm 8–10 °C là tuổi thọ bình giảm một nửa.|25℃を超え8〜10℃ごとに寿命半減。
/Chỉ thay hai bình chết|2個だけ交換|Bình mới lẫn bình cũ thì bình mới chết theo.|新旧混在は早期劣化を招きます。
/Tin vào phần trăm trên màn hình|表示を信じる|Số đó tính từ áp lúc không tải.|無負荷電圧からの推定値です。
=Chỉ thử phóng có tải mới biết ắc quy còn sống.|蓄電池は放電試験でしか分からない。
#sm6|3|mai|Mái pin mặt trời bốc cháy ở giắc cắm|太陽光のコネクタから出火
?Có lửa nhỏ trên mái, chỗ giắc nối tấm pin! Trời đang nắng to.|屋根のパネル接続部から火が!快晴です。
NHIN:Giắc MC4 chảy, một đầu hãng A cắm với đầu hãng B.|MC4が溶融、異なるメーカー同士を嵌合。
NH:Ba giắc khác 70–85 °C, giắc cùng hãng 41 °C.|他の異種嵌合3か所70〜85℃、同種41℃。
LOG:Inverter báo dòng chuỗi chập chờn từ 2 tuần trước.|2週間前からストリング電流が不安定。
+Cắm lẫn giắc khác hãng, tiếp xúc kém sinh hồ quang một chiều|異種コネクタ嵌合による直流アーク|Hồ quang DC không tự tắt vì không có điểm về 0 như AC.|直流はゼロ点がなくアークが消えません。
-Sét|雷|Trời nắng, và có dấu hiệu từ trước.|晴天で、前兆がありました。
-Tấm pin lỗi|パネル不良|Cháy ở giắc.|コネクタからの発火です。
*Ngắt AC và công tắc DC, không rút giắc đang có tải, gọi cứu hỏa 114 và nói rõ có điện mặt trời, sau đó thay toàn bộ giắc cùng hãng|ACとDC開閉器を切り、負荷中のコネクタを抜かない、消防に太陽光ありと通報、全て同一メーカーに交換|Rút giắc đang mang dòng DC là kéo hồ quang vào tay.|通電中に抜くとアークを引きます。
/Trèo lên rút giắc ra ngay|屋根に上りコネクタを抜く|Bỏng hồ quang và ngã mái.|アーク火傷と転落。
/Tạt nước|水をかける|Chuỗi pin có thể 800–1000 V.|最大1000Vあります。
=Giắc "cắm vừa" chưa chắc "cùng loại". Cấm lẫn hãng.|はまる=適合ではない。混用禁止。
#sm7|3|mai|Chuỗi pin phát ít hơn chuỗi bên cạnh 30 %|隣のストリングより30%低い
?Hai chuỗi y hệt nhau mà chuỗi 2 phát ít hơn 30 %.|同じ構成なのにストリング2が30%低いです。
V:Áp hở mạch: chuỗi 1 738 V, chuỗi 2 701 V.|開放電圧:1=738V、2=701V。
NH:Chuỗi 2: một tấm có dải nóng 82 °C chạy dọc một phần ba tấm.|ストリング2の1枚に3分の1が82℃の帯。
NHIN:Bóng ăng ten nhà bên quét qua 2 tấm từ 10 đến 14 giờ.|10〜14時に隣のアンテナの影が2枚にかかる。
+Một tấm hỏng điốt bypass, thêm bóng che|バイパスダイオード故障と影|Mỗi tấm chia 3 nhóm tế bào. Một điốt chập làm mất một phần ba tấm, bóng che làm dòng cả chuỗi bị bóp lại.|1/3の面が失われ、影で全体の電流が制限されます。
-Bụi|汚れ|Bụi phủ đều hai chuỗi.|両方同じです。
-Inverter lệch MPPT|MPPT不良|Đổi chuỗi sang MPPT kia vẫn thấp.|入替えても低いままです。
*Thay tấm hỏng, dời ăng ten hoặc dùng bộ tối ưu cho các tấm bị bóng|パネル交換、アンテナ移設かオプティマイザ|Bóng nhỏ trên một tấm làm cả chuỗi yếu theo.|小さな影でも直列全体に影響します。
/Thêm tấm vào chuỗi 2 cho đủ|ストリング2に枚数を追加|Áp có thể vượt mức inverter lúc trời lạnh.|低温時に過電圧になります。
/Rửa tấm pin mỗi tuần|毎週洗浄|Không chữa được điốt.|ダイオードは直りません。
=So chuỗi với chuỗi, rồi dùng camera nhiệt tìm tấm.|ストリング同士を比較し、サーモで特定。
#sm8|3|nhamay|Động cơ rung mạnh đúng 2 lần tần số lưới|電源周波数の2倍で振動
?Động cơ 200 kW rung, cắt điện phát là hết rung ngay dù trục còn quay.|200kWが振動、電源を切ると回転中でも瞬時に止まります。
SO:Phổ rung đỉnh ở 100 Hz, không ở 25 Hz (tốc độ quay).|振動ピーク100Hz、回転成分25Hzは小。
CO:Chân máy số 3 kênh 0,4 mm (chân mềm).|脚3番に0.4mmの浮き(ソフトフット)。
I:Ba pha cân.|三相平衡。
+Khe hở không khí lệch do chân máy kênh làm méo vỏ|ソフトフットによる空隙偏心|Rung tắt ngay khi cắt điện là rung do từ, không do cơ.|電源を切って止まるなら電磁的振動。
-Mất cân bằng rô to|ロータ不釣合い|Thì rung ở 25 Hz và còn rung khi cắt điện.|25Hzで、停電後も続くはずです。
-Bạc đạn hỏng|軸受不良|Thì ở tần số cao hơn và có tiếng.|高周波で異音があります。
*Nới từng chân đo bằng đồng hồ so, chêm lá thép, siết lại, canh tâm laser|脚を順に緩めダイヤルゲージで測り、シム調整、レーザ芯出し|Chân mềm phải dưới 0,05 mm.|ソフトフットは0.05mm未満に。
/Cân bằng động rô to|動バランスを取る|Không phải nguyên nhân.|原因ではありません。
/Siết chết cả bốn chân|全ての脚を強く締める|Siết càng chặt vỏ càng méo.|さらに歪みます。
=Cắt điện mà hết rung ngay: lỗi điện từ. Còn rung: lỗi cơ khí.|切って即停止=電磁的、続く=機械的。
#sm9|3|nhamay|Khởi động mềm cháy thyristor|ソフトスタータのサイリスタ焼損
?Khởi động mềm 90 kW cháy lần thứ hai trong năm.|90kWソフトスタータが年2回焼損。
LOG:Mỗi giờ khởi động 14 lần. Hãng cho phép 6.|1時間に14回始動、許容6回。
BV:Không có công tắc tơ nối tắt sau khi chạy xong.|始動後のバイパス接触器なし。
NH:Tản nhiệt 88 °C khi chạy đều.|定常運転で放熱器88℃。
+Khởi động quá dày và không có nối tắt nên thyristor quá nhiệt|始動頻度過多とバイパスなしによる過熱|Thyristor rơi khoảng 1 V mỗi pha: 170 A là hơn 500 W nhiệt liên tục.|1相約1V降下、170Aで500W超の発熱。
-Sét lan truyền|雷サージ|Không trùng ngày dông.|雷の日と一致しません。
-Động cơ chập|モーター短絡|Động cơ đo tốt.|正常です。
*Đổi quy trình để không khởi động quá 6 lần/giờ, hoặc dùng biến tần; lắp công tắc tơ nối tắt|始動を毎時6回以下に、またはインバータ化、バイパス追加|Máy cần chạy dừng liên tục thì biến tần hợp hơn.|頻繁な発停にはインバータ。
/Lắp khởi động mềm to gấp đôi|2倍容量に交換|Đắt mà vẫn thiếu nối tắt.|バイパスなしでは不十分。
/Thêm quạt|ファン追加|Đỡ chút, không đủ cho 14 lần/giờ.|14回/時には足りません。
=Mọi thiết bị khởi động đều có số lần đóng mỗi giờ. Đọc nó trước khi mua.|始動頻度の定格を必ず確認。
#sm10|3|tram|Nhà máy bị phạt cosφ dù có tủ tụ bù|コンデンサがあるのに力率割増
?Có tụ bù 300 kVAr mà tháng nào cũng bị phạt cosφ 0,82.|300kvarあるのに毎月力率0.82で割増です。
I:Chỉ 2 trong 6 cấp tụ có dòng.|6段中2段しか電流がない。
CT:Bộ điều khiển đọc cosφ 0,97 trong khi công tơ 0,82.|コントローラ表示0.97、電力量計0.82。
BV:Biến dòng của bộ điều khiển đặt ở pha L1 nhưng đấu áp L1–L2 thay vì L2–L3.|CTはL1、電圧はL2–L3のはずがL1–L2に接続。
+Đấu sai cặp áp–dòng làm bộ điều khiển tính sai góc|電圧と電流の組合せ誤りで位相計算が狂う|Sai pha 90° thì số cosφ vô nghĩa, nó tưởng đã đủ.|位相がずれ正しく演算できません。
-Tụ hỏng hết|全コンデンサ故障|Đóng tay thì 6 cấp đều có dòng.|手動では全段正常です。
-Thiếu tụ|容量不足|Đóng đủ 300 kVAr thì cosφ lên 0,96.|全投入で0.96になります。
*Đấu lại áp L2–L3 với dòng L1 đúng hướng dẫn, kiểm chiều biến dòng, so với công tơ|説明書どおりL2–L3とL1電流に結線し直し、CT極性確認|Đóng thêm một cấp thì cosφ phải tăng, đó là phép thử nhanh.|1段入れて力率が上がるか確認。
/Mua thêm 200 kVAr|200kvar追加|Bộ điều khiển vẫn không gọi chúng.|制御されなければ無意味です。
/Đóng tay cả 6 cấp suốt ngày đêm|全段を常時投入|Đêm không tải là bù dư, áp tăng, tụ nổ.|軽負荷時に過補償となります。
=Bộ điều khiển tụ bù báo đẹp mà vẫn bị phạt: nghi dây đo.|表示が良いのに割増なら計測配線を疑う。
#sm11|3|nhamay|Cầu trục 10 tấn tuột hàng|10トンクレーンの荷が滑り落ちる
?Cẩu đang treo cuộn thép thì hàng tự tuột xuống một đoạn rồi mới giữ lại!|鋼材コイルが一瞬ずり落ちてから止まりました!
CO:Khe hở phanh 1,9 mm, chuẩn 0,5. Má phanh mòn gần hết.|ブレーキ隙間1.9mm(標準0.5)、ライニング摩耗。
CT:Biến tần nhả phanh ngay khi có lệnh, chưa có mô men.|運転指令と同時にブレーキ開放、トルク確立前。
LOG:Kiểm định cầu trục quá hạn 5 tháng.|法定検査が5か月超過。
+Phanh mòn, và nhả phanh trước khi động cơ có mô men|ブレーキ摩耗とトルク確立前の開放|Có vài phần mười giây không ai giữ hàng.|瞬間的に保持力がなくなります。
-Cáp trượt tang|ロープ滑り|Cáp kẹp chắc.|正常です。
-Quá tải|過荷重|Cuộn 7 tấn trên cẩu 10 tấn.|定格内です。
*Ngừng cẩu ngay, khóa, thay má phanh, chỉnh khe, cài "chỉ nhả phanh khi đã có dòng/mô men", kiểm định lại rồi mới dùng|即使用停止・施錠、ライニング交換と隙間調整、トルク確認後に開放する設定、再検査|Thiết bị nâng không được dùng khi quá hạn kiểm định.|検査切れの揚重機は使用禁止。
/Dặn không ai đứng dưới rồi cẩu tiếp|下に立つなと言って継続|Lần sau tuột không dừng lại.|次は止まりません。
/Tăng mô men biến tần|トルク設定を上げる|Không thay được phanh.|ブレーキの代わりになりません。
=Cẩu, thang máy: phanh và trình tự nhả phanh là mạng người.|揚重機はブレーキとその順序が命。
#sm12|2|xuong|Động cơ một pha quay ngược|単相モーターが逆転
?Máy xay lắp động cơ một pha mới, quay ngược chiều, lưỡi không ăn.|単相モーターを交換した粉砕機が逆回転します。
BV:Động cơ có cuộn chạy U1–U2 và cuộn đề Z1–Z2 có tụ.|主巻線U1–U2、補助巻線Z1–Z2(コンデンサ付)。
OM:Cuộn chạy 2,1 Ω, cuộn đề 5,8 Ω, tốt.|主2.1Ω、補助5.8Ω、正常。
HOI:Thợ thử đảo phích cắm mà không đổi chiều.|プラグを逆にしても変わらなかった。
+Cuộn đề đang đấu ngược so với chiều cần|補助巻線の極性が逆|Chiều quay do cuộn đề lệch trước hay sau cuộn chạy.|回転方向は補助巻線の位相で決まります。
-Đảo L với N|LとNの逆接続|Đảo phích đổi cả hai cuộn cùng lúc nên chiều không đổi.|両巻線が同時に反転するので変わりません。
-Tụ sai|コンデンサ不良|Tụ sai thì yếu hoặc không đề.|始動力の問題です。
*Cắt điện, xả tụ, đảo hai đầu cuộn đề Z1 và Z2 trong hộp cực theo sơ đồ|停電・放電し、銘板図に従いZ1とZ2を入替え|Chỉ đảo MỘT trong hai cuộn.|片方の巻線だけ反転させる。
/Đảo phích cắm lần nữa|もう一度プラグを逆に|Không bao giờ đổi chiều được.|変わりません。
/Đổi hai dây của tụ|コンデンサの線を入替え|Tụ xoay chiều không phân cực, vô tác dụng.|交流用は無極性です。
=Một pha: đảo một cuộn. Ba pha: đổi hai dây bất kỳ.|単相は片巻線、三相は任意の2線を入替え。
#sm13|3|ktdien|Biến áp cách ly phòng mổ báo động|手術室の絶縁監視が警報
?Phòng mổ đang có ca, bảng báo cách điện kêu "INSULATION FAULT"!|手術中に「INSULATION FAULT」警報!
LOG:Cách điện hệ IT còn 38 kΩ, ngưỡng 50 kΩ.|IT系統の絶縁38kΩ、しきい値50kΩ。
HOI:Vừa cắm thêm dao mổ điện dự phòng.|予備の電気メスを接続した直後。
V:Các ổ vẫn đủ 230 V, mọi máy vẫn chạy.|全コンセント230V、機器は正常動作。
+Máy vừa cắm bị rò, hệ IT báo lỗi đầu tiên nhưng vẫn cho chạy tiếp|接続した機器の漏電、IT系統の第1故障|Hệ IT cách ly: một điểm chạm đất không tạo dòng lớn, nên không được phép cắt giữa ca mổ.|1点地絡では電流が流れず、手術中は止めません。
-Bảng báo hỏng|監視装置故障|Rút dao mổ ra thì hết báo.|外すと解消します。
-Mất điện sắp xảy ra|停電の前兆|Điện vẫn đủ.|給電は正常です。
*Rút máy vừa cắm và dán "hỏng", xác nhận cách điện phục hồi, không cắt điện phòng mổ, kiểm tra sau ca|その機器を外し使用禁止表示、絶縁回復を確認、停電させず術後に点検|Lỗi thứ hai mới nguy hiểm, nên phải xử lý lỗi thứ nhất sớm.|第2故障が起きる前に除去。
/Cắt điện phòng mổ để kiểm tra|手術室を停電して調査|Bệnh nhân đang sống nhờ máy.|患者の命に関わります。
/Tắt còi rồi thôi|警報を止めるだけ|Lỗi thứ hai tới là mất điện đúng lúc mổ.|第2故障で電源を失います。
=Phòng mổ dùng hệ IT để lỗi đầu tiên không làm mất điện.|手術室がITなのは第1故障で止めないため。
`));
})();
