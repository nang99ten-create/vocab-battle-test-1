/* cụm để nguyên: [cụm, nghĩa] và nghĩa thêm cho từ chưa có trong sổ từ chung */
const CUM = `袋はいりません|không cần túi
いりません|không cần
ベトナム語|tiếng Việt
燃えるゴミ|rác cháy được
燃えないゴミ|rác không cháy
びん・かん|chai thủy tinh và lon
のせ|có để thêm ở trên
抜き|không cho, bỏ ra
もやし|giá đỗ
ねぎ|hành lá
ゴミ|rác
うれしい|vui, mừng
とても|rất
甘め|hơi ngọt
柔らかめ|hơi mềm
本日休業|hôm nay nghỉ bán
ほんじつきゅうぎょう|hôm nay nghỉ bán
ご縁|duyên, cơ duyên
やったー|hoan hô!
やった！|hoan hô!
ミン|Minh (tên bạn)
ラン|Lan (tên bạn)
ドン|"tùng" (đánh vào mặt trống)
カッ|"cắc" (gõ vào vành trống)
足りません|không đủ|足りる
やっほー|chào! (thân mật)
お疲れさまです|bạn vất vả rồi (câu chào ở chỗ làm)
お疲れさま|bạn vất vả rồi
おみくじ|quẻ bói ở đền
ひなた荘|nhà trọ Hinata
ひなた|Hinata (tên phố), chỗ có nắng
お祭り|lễ hội
お客さん|khách hàng
お風呂屋|nhà tắm công cộng
お風呂|bồn tắm
いらっしゃいませ|kính chào quý khách
いらっしゃい|mời vào
らっしゃい|mời vào! (cách rao ở quán)
いただきます|mời cả nhà ăn (nói trước khi ăn)
いただきました|đã nhận, đã ăn
ごちそうさまでした|cảm ơn vì bữa ăn (nói sau khi ăn)
あけましておめでとうございます|chúc mừng năm mới
おめでとうございます|xin chúc mừng
ありがとうございました|xin cảm ơn (chuyện đã xong)
ありがとうございます|xin cảm ơn
ありがとう|cảm ơn
すみません|xin lỗi, làm phiền
しまった|chết rồi, thôi chết
よろしくお願いします|mong được giúp đỡ
お願いします|làm ơn, xin nhờ
お待ちください|xin đợi một chút
お待ち|có ngay, mời đợi
おやすみなさい|chúc ngủ ngon
おかえりなさい|mừng bạn về nhà
おはようございます|chào buổi sáng
はじめまして|rất vui được gặp (lần đầu)
初めまして|rất vui được gặp (lần đầu)
みーつけた|tìm thấy rồi!
お邪魔します|xin phép vào nhà
お大事に|giữ gìn sức khỏe nhé (nói với người ốm)
ごゆっくりどうぞ|xin cứ thong thả
お参り|đi viếng đền
お釣り|tiền thối lại
気にしないで|đừng bận tâm
気をつけて|cẩn thận nhé
気に入った|thích, ưng ý
お知らせ|thông báo
お裾分け|chia bớt đồ cho hàng xóm
お化け|ma
お菓子|bánh kẹo
お土産|quà mua về
お礼|lời cảm ơn, quà cảm ơn
お名前|tên của bạn (lịch sự)
お値段|giá tiền
お金|tiền
お茶|trà
お花|hoa
お店|cửa hàng
お腹|bụng
お前|mày, cháu (người lớn nói thân mật)
おまけ|quà tặng thêm
ペットボトル|chai nhựa
チーズ|phô mai (hô khi chụp ảnh)
うえーん|hu hu (tiếng khóc)
よいしょ|hầy dà (tiếng khi gắng sức)
この通り|như thế này
その通り|đúng như vậy
どのくらい|khoảng bao lâu, bao nhiêu
つまらない物|món quà mọn (nói khiêm tốn)
はると|Haruto (tên bé trai)
あいり|Airi (tên bé gái)
ひまり|Himari (tên người)
さくらさん|chị Sakura
なりたい|muốn trở thành
パリッ|rắc (tiếng giòn)
カブトムシ|bọ hung sừng
コンビニ|cửa hàng tiện lợi
ブンチャー|bún chả
フォー|phở
ミケ|Mike (tên con mèo)
リン|Linh
ようこそ|chào mừng
なるほど|ra vậy
さあさあ|nào nào
ねえねえ|này này
ねえ|này; nhỉ
やあ|chào (đàn ông lớn tuổi)
わあ|ôi, ồ
えー|ơ, hả
えっ|ơ
もう|đã, rồi; trời ạ
いかが|thế nào, có muốn không
たいへん|gay go, vất vả
何日|mấy ngày
どうして|tại sao
こちら|phía này
まいります|đi, đến (rất khiêm nhường)
参ります|đi, đến (rất khiêm nhường)
ツナ|cá ngừ hộp
ドリンク|đồ uống
くず|vụn, mẩu thừa`.split('\n').map(d => d.split('|'));
const THEM = `男|nam, đàn ông
持てる|cầm nổi, xách nổi
上げる|giơ lên, nâng lên
足る|đủ
一月|một tháng; tháng 1
気持ち|cảm giác, tấm lòng
って|nói là, có nghĩa là
行き|đi tới (hướng tàu)
もらえる|nhận được, được làm giúp
みる|thử, xem
おく|để, đặt
たい|muốn
れる|(bị động, khả năng)
て|(nối câu)
う|(ý định)
ですが|nhưng (lịch sự)
千円|1000 yên
三千|3000
八千|8000
三百|300
六百|600
八百|800
だ|là (thân mật)
よ|đấy, đó (nhấn mạnh)
です|là (lịch sự)
の|của; nối hai danh từ
は|nêu chủ đề câu: "về phần..."
けど|nhưng
わかる|hiểu
が|đánh dấu chủ ngữ; nhưng
なあ|nhỉ, ghê (cảm thán)
に|vào, ở, tới (chỉ nơi, giờ, người nhận)
で|ở, bằng (nơi làm việc gì, phương tiện)
も|cũng, tận
全然|hoàn toàn (không)
話せる|nói được
眠れる|ngủ được
ねえ|nhỉ
そうですね|đúng vậy nhỉ
か|không? (câu hỏi)
ゴミ|rác
八時|8 giờ
まで|đến, tới
ご飯|cơm, bữa ăn
ます|(đuôi lịch sự)
ん|(nhấn mạnh, giải thích)
た|(quá khứ)
たつ|trôi qua (thời gian)
わ|đấy (giọng nữ)
みたい|giống như
ううん|không (thân mật)
すごい|tuyệt, giỏi quá
のに|vậy mà
夜勤|ca đêm
を|đánh dấu thứ được tác động
へ|về phía
十二時間|12 tiếng
さ|(từ đệm)
麺|mì sợi
や|và, nào là
ぞ|đấy nhé (giọng nam)
やめる|bỏ, thôi, nghỉ
お客|khách
終わる|kết thúc, xong
何個|mấy cái
五個|năm cái
五人|năm người
五時|5 giờ
お|(tiền tố lịch sự)
ご|(tiền tố lịch sự)
いける|được
おすすめ|món gợi ý, đề xuất
漫画家|họa sĩ truyện tranh
いう|nói, gọi là
ホット|nóng
お願い|lời nhờ vả
鍵|chìa khóa, ổ khóa
百十番|số 110 (gọi cảnh sát)
百十九番|số 119 (gọi cứu hỏa, cấp cứu)
三番線|đường ray số 3
二番線|đường ray số 2
一番線|đường ray số 1
四番線|đường ray số 4
内側|phía trong
買える|mua được
券売機|máy bán vé
十一時半|11 giờ rưỡi
三十年|30 năm
三十円|30 yên
から|từ; vì
トマト|cà chua
一個|một cái
百二十円|120 yên
かぼちゃ|bí đỏ
ほら|này, nhìn này
な|(đừng; nhỉ)
大吉|đại cát (quẻ tốt nhất)
よう|giống như; để
蛇|con rắn
どういう|như thế nào, kiểu gì
巫女|miko, cô gái phụng sự ở đền
バラ|hoa hồng
あげる|cho, tặng; tưới (nước)
ひまわり|hoa hướng dương
航空便|gửi đường hàng không
一週間|một tuần
温かい|ấm, ấm áp
ぼく|em, tớ, tôi (con trai)
がんばる|cố gắng
鯉|cá chép
何匹|mấy con
何本|mấy cây, mấy chai
何人|mấy người
七匹|bảy con
回れる|đi vòng
四十年|40 năm
もの|vật, thứ
ところ|chỗ, lúc
田中|Tanaka (họ)
二号室|phòng số 2
駅前|trước ga
とる|lấy, giữ
バイト|việc làm thêm
健太|Kenta (tên)
三日|ba ngày
三階|tầng ba
日本語学校|trường tiếng Nhật
醤油|xì dầu
硬め|hơi cứng
早め|sớm hơn một chút
厨房|nhà bếp (của quán)
落とす|đánh rơi
何色|màu gì
高橋|Takahashi (họ)
本当に|thật sự
いえいえ|không có gì đâu
表札|biển tên trước nhà
三毛猫|mèo tam thể
すべり台|cầu trượt
恩人|ân nhân
ひる|buổi trưa
チューリップ|hoa tulip
三回|ba lần
食後|sau bữa ăn
かくれんぼ|trốn tìm
邪魔|làm phiền
祭り|lễ hội
かっこよい|ngầu, đẹp trai
値段|giá tiền
くらい|khoảng
ぐらい|khoảng
五分|5 phút
五円|5 yên
荘|nhà trọ
落ち着く|bình tĩnh
半額|nửa giá
いちご|dâu tây
四百円|400 yên
二百円|200 yên
八百円|800 yên
百円|100 yên
分別|phân loại
福引き|quay số trúng thưởng
残り物|đồ thừa
忘れ物|đồ bỏ quên
洗濯物|đồ giặt
なくなる|mất, biến mất
カラス|con quạ
忍者|ninja
さすが|quả là giỏi
名探偵|thám tử đại tài
味見|nếm thử
十五分|15 phút
ため|vì, để
風呂|bồn tắm
やむ|tạnh, ngừng
っけ|nhỉ (cố nhớ lại)
右足|chân phải
左足|chân trái
右手|tay phải
旅行者|khách du lịch
二枚|hai tờ, hai tấm
三枚|ba tờ, ba tấm
四枚|bốn tờ, bốn tấm
まぐろ|cá ngừ
サーモン|cá hồi
えび|tôm
いか|mực
たこ|bạch tuộc
玉子|trứng
はいる|vào
温める|hâm nóng, làm ấm
豚骨|xương heo
柔らか|mềm
チャーシュー|thịt xá xíu
ねぎ|hành lá
のり|rong biển
メンマ|măng ngâm
もやし|giá đỗ
のせる|để lên trên
のせ|có thêm ở trên
ごはん|cơm, bữa ăn
七時|7 giờ
九時|9 giờ
緑山|Midoriyama (tên ga)
中央町|Chuocho (tên ga)
桜川|Sakuragawa (tên ga)
北野|Kitano (tên ga)
南口|Minamiguchi (tên ga)
浜|bãi biển
くる|đến
言う|nói
一回|một lần
一階|tầng một
五円玉|đồng 5 yên
二階|tầng hai
三人|ba người
三つ|ba cái
一つ|một cái
一人|một người, một mình
二人|hai người
何時|mấy giờ
八時まで|đến 8 giờ
美緒|Mio (tên)
源|Gen (tên)
鈴木|Suzuki (họ)
山田|Yamada (họ)
丸山|Maruyama (họ)
木村|Kimura (họ)
渡辺|Watanabe (họ)
先生|thầy cô giáo
魚屋|tiệm cá, người bán cá
薬剤師|dược sĩ
店員|nhân viên cửa hàng
大将|ông chủ quán
歌手|ca sĩ
会社員|nhân viên công ty
放送|phát thanh, loa
今日|hôm nay
昨日|hôm qua
明日|ngày mai
今夜|tối nay
今朝|sáng nay
大通り|phố lớn
通り|con đường, phố
最近|dạo này
変わる|thay đổi
変わりやすい|hay thay đổi
作る|làm, nấu
若い|trẻ
頃|khi, hồi
孫|cháu (của ông bà)
夢|giấc mơ, ước mơ
足|chân; đủ
足りる|đủ
腹|bụng (nói thô mộc)
減る|giảm, vơi
うち|quán mình, nhà mình
うまい|ngon; giỏi
うまさ|vị ngon
昔|ngày xưa
一度|một lần
店|cửa hàng, quán
続けられる|tiếp tục được
間違える|nhầm, làm sai
大切|quan trọng
直す|sửa
上手|giỏi
下手|kém
丈夫|bền chắc
ちゃん|bé, em (gọi thân)
さん|anh, chị, ông, bà (gọi lịch sự)
くん|em, cậu (gọi con trai)
枯れる|héo, khô
実は|thật ra
切手|tem thư
急ぐ|vội, nhanh lên
なきゃ|phải
残る|còn lại
かかる|mất, tốn (thời gian, tiền)
教師|giáo viên
橋|cây cầu
ようだ|giống như
大家|chủ nhà cho thuê
まず|trước hết
新しい|mới
遠い|xa
よく|hay, giỏi; đã có công
くれる|cho mình
もらう|nhận
ついでに|tiện thể
ええ|vâng (nhẹ nhàng)
あら|ồ, ôi chà
まあ|ôi chao
あ|a, à
お|ồ
うん|ừ
おい|này
家賃|tiền thuê nhà
週|tuần
レジ|quầy tính tiền
じゃ|vậy thì
じゃあ|vậy thì
では|vậy thì, nào
すばらしい|tuyệt vời
開く|mở
どうだ|sao, thế nào
はは|ha ha
ははは|ha ha ha
財布|cái ví
拾う|nhặt
交番|bốt cảnh sát
届ける|đem nộp, giao tới
実|sự thật
任せる|giao phó
負ける|thua; bớt giá
命|mạng sống
誕生日|sinh nhật
プレゼント|món quà
捨てる|vứt
最高|tuyệt nhất
熱|sốt, nhiệt
一日|một ngày
だめ|không được
ヒント|gợi ý
間|ở giữa
早すぎる|nhanh quá
終点|ga cuối
太鼓|cái trống
今|bây giờ
この|này
その|đó
あの|kia
どの|nào
どんな|như thế nào
これ|cái này
それ|cái đó
ここ|chỗ này
そこ|chỗ đó
あちら|đằng kia
どこ|ở đâu
どう|thế nào
どっち|hướng nào, cái nào
どちら|phía nào, vị nào
どなた|ai (lịch sự)
いつ|khi nào
いつか|một lúc nào đó
いつも|lúc nào cũng
いくら|bao nhiêu tiền
いくつ|mấy cái, mấy tuổi
とても|rất
ちゃんと|đàng hoàng
ゆっくり|từ từ, thong thả
もっと|hơn nữa
また|lại
まだ|vẫn, chưa
でも|nhưng
それから|sau đó, với lại
だから|vì vậy
だけ|chỉ
たり|nào là
など|vân vân
よかったら|nếu được thì
よかった|may quá, tốt quá
いい|tốt, được
よい|tốt
ない|không có
ある|có (đồ vật)
いる|có, ở (người, động vật)
する|làm
なる|trở thành
できる|có thể, làm được
やる|làm
いく|đi
かな|không biết... nhỉ
こと|việc, chuyện
とき|khi
時|khi
方|phía, hướng
人|người
物|vật, đồ
子|đứa bé, con
犯人|thủ phạm
音|âm thanh
違う|khác, không phải
新鮮|tươi
野菜|rau
愛|tình yêu
友情|tình bạn
意味|ý nghĩa
印|dấu hiệu, điềm
地震|động đất
発生|phát sinh, xảy ra
訓練|diễn tập, luyện tập
避難|sơ tán
全員|tất cả mọi người
集まる|tập trung
机|cái bàn
エレベーター|thang máy
体操|thể dục
ラジオ|đài, radio
喜ぶ|vui mừng
喜んで|rất sẵn lòng
残念|tiếc
危険|nguy hiểm
無料|miễn phí
砂糖|đường
足す|thêm vào
苦い|đắng
遅れる|trễ, muộn
強い|mạnh
風|gió
聞こえる|nghe thấy
びっくり|giật mình
びっくりする|giật mình
風船|bóng bay
届く|với tới, đến nơi
取る|lấy
やった|hoan hô
やったー|hoan hô
紅葉|lá đỏ mùa thu
桜|hoa anh đào
暑い|nóng (trời)
寒い|lạnh (trời)
雨|mưa
首輪|vòng cổ
探す|tìm
逃げる|chạy trốn
腕|cánh tay
横|bên cạnh, ngang
広げる|dang ra, mở rộng
触る|chạm
体|cơ thể
曲げる|gập, uốn cong
しゃがむ|ngồi xổm
ジャンプ|nhảy
振る|vẫy, lắc
回る|xoay, đi vòng
回す|xoay
皮|vỏ
骨|xương
皿|cái đĩa
割れる|vỡ
壊れる|hỏng
包丁|dao bếp
電球|bóng đèn
瓶|chai, lọ thủy tinh
缶|lon, hộp thiếc
缶詰|đồ hộp
袋|túi
普通|bình thường
味噌|tương miso
塩|muối
抜き|không cho, bỏ ra
円|yên
千|nghìn
百|trăm
十|mười
髪|tóc
染める|nhuộm
洗う|rửa, giặt
郵便|bưu điện, thư từ
銀行|ngân hàng
近く|gần
語|tiếng, ngôn ngữ
何|cái gì
日|ngày
いい日|ngày đẹp
大きい|to, lớn
小さい|nhỏ
黒い|đen
白い|trắng
茶色い|nâu
灰色|màu xám
赤い|đỏ
青い|xanh
サイン|chữ ký
女|phụ nữ
おばあさん|bà cụ
なさい|hãy
ください|làm ơn, cho tôi
こんな|thế này
どうも|cảm ơn, xin chào
結構|thôi khỏi; khá là
切符|vé
乗る|lên (tàu, xe)
まもなく|sắp, trong ít phút nữa
大人|người lớn
子供|trẻ em
一枚|một tờ, một tấm`.split('\n').map(d => d.split('|'));
/* câu ghép lúc chơi (việc làm thêm, lớp học) để từ trong đó cũng tra được */
const EXTRA = ['{毎日|まいにち}{学校|がっこう}へ{行|い}きます。', '{朝|あさ}ごはんを{食|た}べます。', '{図書館|としょかん}で{本|ほん}を{読|よ}みます。', '{部屋|へや}に{猫|ねこ}がいます。', '{友達|ともだち}と{映画|えいが}を{見|み}ました。', '{七時|しちじ}に{起|お}きます。', 'バスで{来|き}ました。', '{私|わたし}は{学生|がくせい}です。', '{日本語|にほんご}が{好|す}きです。', '{九時|くじ}から{五時|ごじ}まで{働|はたら}きます。', 'これは{私|わたし}の{傘|かさ}です。', '{電車|でんしゃ}に{乗|の}ります。', '{公園|こうえん}を{散歩|さんぽ}します。', '{母|はは}に{電話|でんわ}をかけます。', '{雨|あめ}が{降|ふ}っています。', 'おにぎりは{温|あたた}めてください。', '{袋|ふくろ}はいりません。', '{袋|ふくろ}もお{願|ねが}いします。', '{醤油|しょうゆ}ラーメン、{麺|めん}は{硬|かた}め、{卵|たまご}とチャーシューのせ、のり{抜|ぬ}き！', '{麺|めん}は{普通|ふつう}！', 'まもなく、{二番線|にばんせん}に、{海|うみ}の{浜|はま}{行|い}きの{電車|でんしゃ}がまいります。', '{燃|も}えるゴミの{日|ひ}です。', '{大人|おとな}{二枚|にまい}と{子供|こども}{一枚|いちまい}お{願|ねが}いします。'];
module.exports = { CUM, THEM, EXTRA };
