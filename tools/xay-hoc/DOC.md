# Dữ liệu trang Tự học (`public/hoc/`)

- `<cấp>.json`: `vd` là câu ví dụ theo mã từ `[câu có cách đọc, nghĩa]`, `tt` là thứ tự học `[chủ đề, mã 4 ký tự của từng từ]` (đúng theo thứ tự bài trong `data/hoc/`), `cau` là câu giao tiếp `[chủ đề, câu có cách đọc, nghĩa]` lấy từ `data/giao-tiep/`, trong đó `rieng` câu đầu là của chính cấp đó, phần sau mượn của cấp gần nhất cho đủ mỗi ngày 1 đến 2 câu ở cả 3 nhịp học.
- `nghia-ja|zh|en.json`: bảng nghĩa từng từ trong câu, dạng `gốc|cách đọc|nghĩa|ghi chú`, nhiều mảnh nối bằng `~`.
- `han-viet.json`: âm Hán Việt từng chữ và những từ đọc khác âm chính.

Sửa một câu ví dụ thì sửa thẳng trong file json. Câu tự viết nằm ở `data/vi-du/` (`từ|câu|nghĩa`).
Từ chưa có câu ví dụ: viết câu vào `data/vi-du/them-<tiếng>-*.txt` (`câu|nghĩa|từ nhắm tới|từ=cách đọc`, hai cột sau có thể bỏ) rồi chạy `node tools/xay-hoc/vi-du-them.cjs <cấp> --ghi`. Máy tự ghép câu với từ, báo từ nào còn thiếu. Nghĩa của từ lạ trong câu ghi vào `data/bai-moi/nghia.txt`.
Các script ở đây là bản lưu để tham khảo, cần tải thêm kuromoji, jieba, pypinyin, Tatoeba, TALPCo và CVDICT nên không chạy trong lúc deploy.
Đổi nghĩa hoặc chữ của một từ trong `data/hoc/` làm mã của từ đó đổi, khi đó phải đổi mã trong hai file json.

## Đổi thứ tự bài, thêm câu giao tiếp
1. `node tools/xay-hoc/xay-cau.cjs`: ghi câu giao tiếp vào `public/hoc/`.
2. `node tools/xay-hoc/giao-trinh.cjs`: chia chương, chia bài theo `data/giao-trinh/<cấp>.txt`, ghi lại `data/hoc/`, `data/ngu-phap/` và phần `gt` trong `public/hoc/`. Đổi số bài thì sửa `SOBAI` trong `public/tu-hoc.js` (bộ kiểm thử sẽ báo). `tools/xep-bai.py` là bản cũ, không chạy nữa.
   `node tools/xay-hoc/hinh.cjs`: hình minh họa từ `tools/xay-hoc/hinh.txt`.
3. `python3 tools/xay-hoc/ipa.py` rồi `node tools/xay-hoc/tim.cjs`: phiên âm IPA cho tiếng Anh, bảng tra của Tiểu Khô Lâu.
`python3 tools/xay-hoc/net.py` dựng nét mẫu tập viết.

## Bổ sung từ còn thiếu
`data/bo-sung/<cấp>.txt` (cách ghi nằm ở đầu `tools/xay-hoc/bo-sung.cjs`), rồi chạy lần lượt `bo-sung.cjs`, `giao-trinh.cjs`, `ipa.py`, `tim.cjs`, `hinh.cjs`; số bài đổi thì sửa `SOBAI` trong `public/tu-hoc.js`.
`am-zh.py`: chữ mẫu cho mục Luyện phát âm tiếng Trung.

## Hội thoại, bài đọc cho đủ số bài
`node tools/xay-hoc/bai-moi.cjs [cấp…]` ghi `public/hoc/ht-<cấp>.json` và `tr-<cấp>.json`, mục thứ i là của bài học thứ i, số mục = `SOBAI`. Đổi số bài hoặc sửa mẫu thì chạy lại.
- Mẫu nằm ở `data/bai-moi/` (`ht-thap`, `ht-vua`, `ht-cao`, `tr-vua`, `tr-cao`; `ht-sau`, `tr-sau` chỉ dùng cho N1 và HSK 6), từ thay vào chỗ trống ở `ds.txt`, nghĩa từ mới ở `nghia.txt` (`tiếng|từ|cách đọc|nghĩa`). Thêm mẫu mới là các bài bớt lặp ngay.
- Bài viết riêng ở `data/hoi-thoai`, `data/truyen` vẫn được dùng trước. `0` trong `tr-*` là bài "câu lẻ", trang web tự ghép từ câu ví dụ của bài đó.
- Trò chuyện theo bài không có dữ liệu riêng: cảnh và từ lấy trong `public/tro-chuyen.js` (`canhCua`, `tuCua`).
- Kiểm tra: `node tools/tests/bai-moi-test.cjs`.

- `don-ja.cjs [--ghi]`: áp lại bảng sửa cách đọc `SUA` (tach.cjs) cho mọi câu tiếng Nhật đã ghi trong bài học, hội thoại, truyện; báo từ nào chưa có nghĩa. Chạy sau khi thêm dòng vào `SUA` hoặc `data/bai-moi/nghia.txt`.

## Sửa nghĩa, sửa chữ, bỏ từ trùng
Viết vào `data/bai-moi/sua-nghia.txt` (`cấp|từ|nghĩa mới|chữ mới|cách đọc mới`, nghĩa `x` = bỏ từ) rồi chạy `sua-nghia.cjs`, `tim.cjs`. Đổi nghĩa thì từ giữ mã cũ ở cột 5 của `data/hoc/*.txt`, nên tiến độ, câu ví dụ và hình của người học không mất.
Bỏ một từ trùng: thêm mã cũ -> mã từ còn lại vào `DOI` trong `public/tu-hoc.js` để tiến độ chuyển sang. Tên từ còn nằm trong `data/thu-tu/*` thì sửa ở đó, chạy lại `giao-trinh.cjs`, xem lại `SOBAI`.
Thay câu ví dụ quá khó hoặc sai nghĩa: thêm dòng vào `data/vi-du/thay.txt` rồi chạy `vi-du-them.cjs --thay`.

## Bài đọc theo cấp và sửa cách đọc (25/12/2026)
- Đoạn văn viết riêng cho từng cấp: `data/truyen/theo-cap/<cấp>.txt` (khuôn ghi ở đầu `bai-moi.cjs`). Sửa xong chạy `node tools/xay-hoc/bai-moi.cjs <cấp>`.
- Hội thoại viết riêng cho từng cấp: `data/hoi-thoai/theo-cap/<cấp>.txt` (hiện có en-t5, en-t6). Giọng A trầm, giọng B cao, nên trong câu hỏi "the man" luôn là A, "the woman" luôn là B. Hội thoại rơi vào nhiệm vụ hằng ngày rút mẫu từ túi riêng để ít lặp nhất.
- Đoạn văn chỉ nằm ở bài 2, 5, 8… (đúng bài mà nhiệm vụ hằng ngày giao đọc). Mẫu `tr-vua`, `tr-cao`, `tr-sau` mỗi mẫu chỉ thuộc một cấp của mỗi thứ tiếng, không dùng lại ở cấp khác.
- Cách đọc bị máy gán sai (了 liǎo, 很长 zhǎng, 七時 ななじ…): thêm luật vào `tools/xay-hoc/sua-doc.cjs` rồi chạy nó, đừng sửa tay trong `public/hoc`.
- Từ dễ nằm nhầm cấp cao: chuyển bằng dòng `<từ` trong `data/bo-sung/<cấp thấp>.txt`, rồi thêm mã từ vào `XUONG` ở `public/tu-hoc.js` để tiến độ cũ không bị kẹt mục ôn.

## Xếp từ đúng cấp TOEIC, hội thoại đúng cấp (28/12/2026)
- `data/bai-moi/doi-cap.txt` (`cấp|từ đang đứng ở đó|từ đứng thay`) là bảng đã đổi chỗ 702 từ TOEIC theo độ khó CEFR. `node tools/xay-hoc/doi-cap.cjs` áp bảng này. **Đã áp rồi, không chạy lại.** Từ mới đứng đúng vị trí từ cũ nên số bài, số từ mỗi cấp không đổi.
- Lần sau xếp nữa: ghi bảng mới, chạy `doi-cap.cjs`, `giao-trinh.cjs` (phải ra y như cũ), `hinh.cjs`, `tim.cjs`, rồi thêm mã trong `/tmp/chuyen.json` vào `CHUYEN`, `DOICHO` của `public/tu-hoc.js` và tăng `DOT`.
- Tiến độ người học: từ đã thuộc đi theo sang cấp mới, giữ nguyên lịch ôn (`nhanTu`; tài khoản thì máy chủ làm, khách thì trình duyệt làm). Người học từ trước hôm đổi có `s.nv = 1`: bài đã xong vẫn tính là xong, từ mới chuyển tới học bù mỗi ngày 2 từ, học hết cấp rồi thì mỗi ngày 8 từ. Kiểm tra: `node tools/tests/xep-lai-tu-test.cjs`.
- Mẫu hội thoại riêng: `ht-zh1` (HSK 1), `ht-n4` (N4), `ht-n2` (N2), `ht-trung` (HSK 4 và N3). Mẫu dùng chung bị bỏ khỏi cấp nào thì ghi trong `bo(...)` ở `bai-moi.cjs`.
- Câu ví dụ của từ xuống TOEIC 1, 2 đã viết lại bằng từ cùng cấp (`data/vi-du/thay.txt`).

## Thêm kho từ: từ nhiều nghĩa, từ mới, ngữ pháp mới (02/01/2027)
- Luật của người dùng: một từ có nhiều nghĩa thì tách ra, mỗi mục chỉ giữ 1 nghĩa (tối đa 2 cách nói giống nhau). Từ thêm vào phải có luôn trong phòng Tự học, có câu ví dụ, bài luyện tập và dùng được ở mọi chế độ.
- Dữ liệu: `data/mo-rong/` (khuôn ghi ở đầu `mo-rong.cjs`). KHÔNG có chương riêng: người dùng không muốn học thêm ngày nào. `giao-trinh.cjs` (hàm `raiDeu`) rải từ và ngữ pháp mới vào các bài có sẵn, số bài và từ cũ của từng bài giữ nguyên, bài nào cũng dày gần bằng nhau. Nghĩa khác của một từ nằm ở bài sau bài dạy nghĩa đầu. Nhóm "Mở rộng: …" chỉ có trong `chu-de/<cấp>.txt` để phân loại, khối `moi: 1` cuối `data/giao-trinh/<cấp>.txt` ghi ngữ pháp cần rải.
- Thêm đợt nữa: ghi thêm dòng vào `data/mo-rong/`, lấy lại bản gốc (commit d0cb74d) của `data/giao-trinh`, `data/ngu-phap`, `data/hoc`, `data/on-tap`, `public/hoc`, rồi chạy lần lượt `mo-rong.cjs`, `giao-trinh.cjs`, sửa `SOBAI` trong `public/tu-hoc.js`, `xay-cau.cjs`, `giao-trinh.cjs`, `bu-nghia.cjs`, `tim.cjs`, `hinh.cjs`, `bai-moi.cjs`, `on-mo-rong.cjs`, `thoi-gian.cjs --ghi`.
- Cần có `/tmp/unrar` (kuromoji), `/tmp/hinh` (`@iconify-json/fluent-emoji-flat`), `/tmp/dl/hv.json`, `/tmp/dl/xue-hanzi/public/data/dictionary.json` (dựng từ CVDICT), `/tmp/vd/pool.json` (`[]`), `/tmp/vd/tay/*.txt` (trống), pip `jieba pypinyin eng_to_ipa`.
- Chọn từ trong game: `public/ban-sung-tu.js` (săn đêm, đua xe), kiểm tra bằng `node tools/tests/chon-tu-test.cjs`.
