# Nguồn từ vựng trong thư mục này

- HSK 1 đến 6 (chuẩn HSK 3.0): complete-hsk-vocabulary của Yanis Zafirópulos (MIT), bổ sung cho đủ 5.400 từ của đại cương HSK 2025 theo danh sách ofou/hsk. Nghĩa đối chiếu với CC-CEDICT và CVDICT (CC BY-SA 4.0).
- JLPT N5 đến N1: OpenJLPT (CC BY-SA 4.0), dựa trên danh sách của Jonathan Waller và từ điển JMdict của EDRDG. Từ bổ sung lấy từ open-anki-jlpt-decks (MIT). JLPT không công bố danh sách chính thức.
- TOEIC 1 đến 6: New General Service List 1.2 TOEIC Service List 1.2 và Business Service List của Browne, C. và Culligan, B. (CC BY-SA 4.0). Phiên âm và một phần nghĩa đối chiếu với english-vietnamese-dictionary (CC BY-SA 4.0).

Nghĩa tiếng Việt, cách chia bài, ngữ pháp (`data/ngu-phap`) và đề ôn tập (`data/on-tap`) do game tự soạn, chia sẻ theo CC BY-SA 4.0.

Sửa từ: mỗi dòng là `từ<TAB>cách đọc<TAB>nghĩa`, cột thứ 4 (nếu có) là chữ đưa cho máy đọc khi chữ Hán có nhiều âm.

Câu ví dụ trong trang Tự học (`public/hoc/`, `data/vi-du/`): một phần do game tự soạn, một phần lấy từ Tatoeba (CC BY 2.0, qua Tatoeba-Challenge và chinese-example-sentences của krmanik) và TUFS Asian Language Parallel Corpus, TALPCo (CC BY 4.0). Câu Trung và Anh ghép với bản dịch tiếng Việt của cùng câu trong Tatoeba. Bảng nghĩa từng từ có dùng CVDICT (CC BY-SA 4.0).
Nét mẫu chữ Hán để tập viết và chấm chữ vẽ (`public/hoc/net-*.json`), đã nắn thẳng bằng `tools/xay-hoc/net.py`: chữ Nhật từ KanjiVG của Ulrich Apel (CC BY-SA 3.0), chữ Trung từ Make Me a Hanzi và hanzi-writer-data (phông Arphic PL KaitiM, Arphic Public License).
Thứ tự bài từ dễ đến khó (`tools/xep-bai.py`): 7 cấp soạn tay trong `data/thu-tu/`, các cấp còn lại xếp theo độ hay gặp của từ (wordfreq của Robyn Speer, dữ liệu CC BY-SA 4.0) và cấp HSK bản cũ (complete-hsk-vocabulary, MIT).
Câu giao tiếp (`data/giao-tiep/`) do game tự soạn. Phiên âm tiếng Anh theo IPA, một phần từ CMU Pronouncing Dictionary.
Nét Hiragana, Katakana (`public/hoc/net-kana.json`): KanjiVG của Ulrich Apel (CC BY-SA 3.0). Bài học đọc (`data/nen-tang`) và hội thoại (`data/hoi-thoai`) do game tự soạn: sửa file .txt rồi chạy `python3 tools/xay-hoc/nen.py`.
Lộ trình học (`data/giao-trinh/`) do game tự soạn theo trình tự chung của giáo trình sơ cấp đến cao cấp, không chép bài của cuốn nào. Hình minh họa từ (`public/hinh/`): Fluent Emoji của Microsoft (MIT).
