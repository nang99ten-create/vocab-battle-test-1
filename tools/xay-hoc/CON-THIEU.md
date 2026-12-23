# Câu ví dụ: đang làm tới đâu (24/12/2026)

Xong, từ nào cũng có câu: N5, N4, N3, N2, HSK cả 6 cấp, TOEIC cả 6 cấp.

Còn thiếu câu ví dụ:

| Cấp | Còn thiếu |
| --- | --- |
| N1 | 2.716 từ |

Làm tiếp: chạy `node tools/xay-hoc/vi-du-them.cjs ja-n1` để in danh sách từ còn thiếu,
viết câu vào `data/vi-du/them-ja-n1a.txt` (b, c, …) theo dạng `câu|nghĩa|từ nhắm tới|từ=cách đọc`,
rồi chạy lại với `--ghi`. Từ lạ máy báo "chưa có nghĩa" thì thêm vào `data/bai-moi/nghia.txt`.
Từ một chữ hoặc có nhiều cách đọc phải ghi rõ ở cột 3. Riêng 火傷 (かしょう) và 物好き của N1 phải viết câu riêng.

Việc sau đó (chưa làm):
- Thêm mẫu hội thoại, bài đọc cho N1 và HSK 6 (hiện còn lặp nhiều).
- Prompt giọng nói, âm thanh cho Bác Sĩ Duy, Lux Slight, Voltra; âm thanh chiêu cho Hùng HUST.
