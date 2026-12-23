# Câu ví dụ: đã xong (24/12/2026)

Cả 17 cấp (N5-N1, HSK 1-6, TOEIC 1-6): từ nào cũng có câu ví dụ.

Thêm từ mới thì chạy `node tools/xay-hoc/vi-du-them.cjs <cấp>` để in từ còn thiếu câu, viết câu vào `data/vi-du/them-<cấp>….txt`
(`câu|nghĩa|từ nhắm tới|từ=cách đọc` hoặc cột 4 `=cả câu đã ghi cách đọc`), chạy lại với `--ghi`.
Từ báo "chưa có nghĩa" thì thêm vào `data/bai-moi/nghia.txt`. Tiếng Nhật chạy thêm `node tools/xay-hoc/don-ja.cjs --ghi`.

Việc sau đó (chưa làm):
- Thêm mẫu hội thoại, bài đọc cho N1 và HSK 6 (hiện còn lặp nhiều).
- Prompt giọng nói, âm thanh cho Bác Sĩ Duy, Lux Slight, Voltra; âm thanh chiêu cho Hùng HUST.
