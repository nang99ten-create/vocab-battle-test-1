# Selina: đưa vào đối kháng online

**Lối đánh:** Bay lơ lửng, trọng lực.

**Kỹ năng riêng.** Nhẹ như lông: giữ W khi đang rơi thì rơi chậm bằng nửa. Mỗi U trúng gắn một chiếc lông; đủ 3 lông thì I có thêm một cú nện.

**Cần vẽ:** 6 tờ dáng (30 dáng) và 2 tờ hiệu ứng. Prompt nằm trong `PROMPT.txt`. Về kho hình cũ: các dáng cũ đều đứng lơ lửng; dáng xoay cánh, nhấc chân, bung cánh dùng lại được.

## Bộ chiêu

| Nút | Tên | Đánh thế nào | Hình cần dùng |
|---|---|---|---|
| J1 | Cánh Tát | Cánh gần quạt ngang | dùng lại 1 dáng cũ; vẽ mới: cánh quạt (lúc trúng) (tờ 5, ô 1) |
| J2 | Hào Quang Trảm | Vòng hào quang trượt xuống tay chém ngang | vẽ mới: kéo hào quang (tờ 5, ô 2), chém (lúc trúng) (tờ 5, ô 3) |
| J3 | Gót Sao | Xoay người đá gót | dùng lại 1 dáng cũ; vẽ mới: gót xoay (lúc trúng) (tờ 5, ô 4) |
| S+J | Đảo Trọng Lực (hất) | Ngửa hai lòng tay, đối thủ rơi ngược lên trời | vẽ mới: hạ tay (tờ 5, ô 5), nâng tay (lúc trúng) (tờ 5, ô 6) |
| Lướt+J | Dực Phong | Khép cánh lao, xoè cánh cắt | vẽ mới: khép cánh lao (tờ 6, ô 1), xòe cánh (lúc trúng) (tờ 6, ô 2) |
| Nhảy+J | Lông Rơi | Rải lông xuống chéo | vẽ mới: rải lông (lúc trúng) (tờ 6, ô 3), xoay nhát hai (lúc trúng) (tờ 6, ô 4) |
| U | Nhất Vũ / Dực Nhận | Giữ hai đòn cũ, rút ngắn | dùng lại 2 dáng cũ |
| I | Thất Âm Thiên Giai | SỬA phần mở: bảy phím đàn sáng lần lượt trên mặt sàn chạy về phía đối thủ, chạm phím nào cũng bị nhấc. Phần bảy bậc giữ nguyên | dùng lại 2 dáng cũ; vẽ mới: gõ phím đầu (tờ 6, ô 5) |
| O | Cán Cân Khải Huyền | SỬA phần mở: một chiếc lông rơi thẳng xuống đầu đối thủ ở bất cứ đâu, rồi vào cảnh cán cân. Phần sau giữ nguyên | dùng lại 3 dáng cũ |

## Combo mẫu

- **Cơ bản:** J J J → U2 → I
- **Trên không:** S+J → W → J → J (được đánh hai lần trên không) → U1
- **Giữ khoảng cách:** U1 đặt hố → Lướt + J → I

## Số đo dự kiến

60 nhịp là một giây. Sân rộng 1720, người cao 330.

| Tốc độ đi | J ra đòn | Tầm J | I ra đòn | Tầm I | I trúng bằng cách | O ra đòn | Tầm O |
|---|---|---|---|---|---|---|---|
| 4.6 | 7 nhịp | 205 | 12 nhịp | 900 | phím đàn chạy trên sàn | 20 nhịp | cả sân |

## Từng ô cần vẽ

| Tờ | Ô | Mã | Dáng |
|---|---|---|---|
| 1 | 1 | di1 | đi 1 |
| 1 | 2 | di2 | đi 2 |
| 1 | 3 | di3 | đi 3 |
| 1 | 4 | di4 | đi 4 |
| 1 | 5 | luot | lướt tới |
| 1 | 6 | lui | lướt lùi |
| 2 | 1 | nhay1 | bật nhảy |
| 2 | 2 | nhay2 | trên không |
| 2 | 3 | nhay3 | rơi xuống |
| 2 | 4 | dap | đáp đất |
| 2 | 5 | do | đỡ đòn |
| 2 | 6 | mat | trúng mặt |
| 3 | 1 | bung | trúng bụng |
| 3 | 2 | choang | choáng |
| 3 | 3 | bay | bay ngửa |
| 3 | 4 | roi | rơi ngửa |
| 4 | 1 | nam | nằm |
| 4 | 2 | day | gượng dậy |
| 4 | 3 | thua | thua |
| 5 | 1 | j1b | J1: cánh quạt (lúc trúng) |
| 5 | 2 | j2a | J2: kéo hào quang |
| 5 | 3 | j2b | J2: chém (lúc trúng) |
| 5 | 4 | j3b | J3: gót xoay (lúc trúng) |
| 5 | 5 | hat1 | S+J: hạ tay |
| 5 | 6 | hat2 | S+J: nâng tay (lúc trúng) |
| 6 | 1 | luotj1 | Lướt+J: khép cánh lao |
| 6 | 2 | luotj2 | Lướt+J: xòe cánh (lúc trúng) |
| 6 | 3 | khongj1 | Nhảy+J: rải lông (lúc trúng) |
| 6 | 4 | khongj2 | Nhảy+J: xoay nhát hai (lúc trúng) |
| 6 | 5 | bat1 | I: gõ phím đầu |
| hiệu ứng 1 |  | selina-hieu-ung-1.png | Vệt đánh thường (3 phần) |
| hiệu ứng 2 |  | selina-hieu-ung-2.png | Phím đàn trên sàn (2 phần) |

## Ảnh trong thư mục `anh`

- `00-chuan.png`: hình chuẩn, đính kèm ở mọi tin nhắn.
- `dang-tham-chieu.jpg`, `to-N-tham-chieu.jpg`: các dáng đang có trong game gần nhất với tờ cần vẽ, để giữ nét vẽ và cỡ người. Dòng `===` của mỗi tờ ghi rõ dùng ảnh nào.
- `chieu-cu-I.jpg`, `chieu-cu-O.jpg`: ảnh chụp liên kích và kết liễu đang chạy trong game. Phần diễn sau khi trúng giữ nguyên như ảnh này, chỉ đổi phần mở đầu.
- `dang-dung-lai.jpg`: các dáng cũ sẽ dùng lại, không cần vẽ.
