/* 語形成 (N2): từ ghép với tiền tố, hậu tố. [trước, đúng, sau, sai…, nghĩa] */
module.exports = `|未|経験|不 無 非|chưa có kinh nghiệm
|未|完成|不 無 非|chưa hoàn thành
|不|注意|未 無 非|không cẩn thận
|不|完全|未 無 非|không hoàn chỉnh
|無|責任|未 不 非|vô trách nhiệm
|無|関心|未 不 非|không quan tâm
|非|常識|未 不 無|thiếu lẽ thường
|非|公開|未 不 無|không công khai
|再|開発|最 復 改|tái phát triển
|再|放送|最 復 改|phát lại
|最|新式|再 高 超|kiểu mới nhất
|副|社長|準 次 補|phó giám đốc
|準|優勝|副 次 補|á quân
|諸|問題|複 群 総|các vấn đề
|総|売り上げ|諸 合 完|tổng doanh thu
|高|収入|上 良 大|thu nhập cao
|現|段階|今 直 当|giai đoạn hiện tại
|前|社長|先 元々 古|giám đốc trước
|半|透明|不 中 片|bán trong suốt
|来|シーズン|次々 後 明|mùa tới
就職|率||割 度 量|tỉ lệ có việc
進学|率||割 度 量|tỉ lệ học lên
可能|性||化 的 式|khả năng
国際|化||性 的 式|quốc tế hóa
高齢|化||性 的 層|già hóa
電車|賃||費 代金 値|tiền tàu
交通|費||賃 代 値|phí đi lại
電気|代||費用 賃 値|tiền điện
作業|員||者 家 師|nhân viên thao tác
音楽|家||者 員 師|nhạc sĩ
アメリカ|流||的 性 派|kiểu Mỹ
家族|連れ||付き 伴い 込み|đi cùng gia đình
期限|切れ||終わり 止まり 落ち|hết hạn
風邪|気味||性 風 調子|hơi bị cảm
ビジネス|街||町 帯 域|khu văn phòng
文学|賞||杯 証 状|giải văn học
招待|状||証 紙 書類|thiệp mời
会員|証||状 紙 票|thẻ hội viên
使用|済み||終わり 後れ 切り|đã dùng xong
一日|おき||ずつ 置く 間|cách một ngày`.split('\n').map(x => x.split('|'));
