# Amanzo: đưa vào đối kháng online

**Lối đánh:** Đặt bẫy cây, giữ khoảng cách.

**Kỹ năng riêng.** Vườn Bẫy: U1 hụt thì hạt rơi xuống sàn, 1 giây sau thành nụ. Đối thủ giẫm vào thì nở nổ. Tối đa 2 nụ trên sân.

**Cần vẽ:** 6 tờ dáng (30 dáng) và 2 tờ hiệu ứng. Prompt nằm trong `PROMPT.txt`. Về kho hình cũ: dáng gieo hạt, chỉ gậy, quỳ dùng lại được, nhưng nhiều ảnh cũ có đốm sáng dính ở đầu gậy.

## Bộ chiêu

| Nút | Tên | Đánh thế nào | Hình cần dùng |
|---|---|---|---|
| J1 | Gõ Gậy | Gõ đầu gậy | vẽ mới: giơ gậy (tờ 5, ô 1), gõ (lúc trúng) (tờ 5, ô 2) |
| J2 | Dây Leo Quất | Dây leo từ tay áo quất ngang | vẽ mới: vung tay áo (tờ 5, ô 3), quất (lúc trúng) (tờ 5, ô 4) |
| J3 | Nấm Đá | Đá quả nấm vào người đối thủ | vẽ mới: đá (lúc trúng) (tờ 5, ô 5) |
| S+J | Mầm Bật (hất) | Chọc gậy xuống đất, mầm cây bật lên | dùng lại 1 dáng cũ; vẽ mới: kéo gậy lên (lúc trúng) (tờ 5, ô 6) |
| Lướt+J | Lăn Lá | Lộn người trong áo choàng rồi quét chân | vẽ mới: lăn (tờ 6, ô 1), quét chân (lúc trúng) (tờ 6, ô 2) |
| Nhảy+J | Dù Lá | Bám cuống lá, đạp xuống | vẽ mới: đạp xuống (lúc trúng) (tờ 6, ô 3) |
| U | Gieo Hoa / Nấm Bật | Giữ hai đòn cũ, rút ngắn | dùng lại 2 dáng cũ |
| I | Một Đời Cây | SỬA phần mở: rễ cây chạy theo mặt đất đuổi theo đối thủ cả sân, chạm là quấn chân, bắt được cả người đang đỡ. Phần bốn mùa giữ nguyên | dùng lại 2 dáng cũ; vẽ mới: siết rễ (lúc bắt trúng) (tờ 6, ô 4) |
| O | Vườn Đói | SỬA phần mở: rắc một nắm hạt, cả sàn mọc răng cây trong 1/3 giây nên đứng đâu cũng trúng. Phần quái cây giữ nguyên | dùng lại 1 dáng cũ; vẽ mới: rắc hạt (tờ 6, ô 5) |

## Combo mẫu

- **Cơ bản:** J J J → U2 → I
- **Hẹn giờ:** U1 (hạt bám ngực, nổ sau 1 giây) → J J → S+J đúng lúc hoa nổ → I
- **Bẫy:** U1 đặt nụ dưới đất → lùi lại → đối thủ giẫm → O

## Số đo dự kiến

60 nhịp là một giây. Sân rộng 1720, người cao 330.

| Tốc độ đi | J ra đòn | Tầm J | I ra đòn | Tầm I | I trúng bằng cách | O ra đòn | Tầm O |
|---|---|---|---|---|---|---|---|
| 4.6 | 7 nhịp | 200 | 14 nhịp | 1300 | rễ đuổi theo sát đất | 20 nhịp | cả sân |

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
| 5 | 1 | j1a | J1: giơ gậy |
| 5 | 2 | j1b | J1: gõ (lúc trúng) |
| 5 | 3 | j2a | J2: vung tay áo |
| 5 | 4 | j2b | J2: quất (lúc trúng) |
| 5 | 5 | j3b | J3: đá (lúc trúng) |
| 5 | 6 | hat2 | S+J: kéo gậy lên (lúc trúng) |
| 6 | 1 | luotj1 | Lướt+J: lăn |
| 6 | 2 | luotj2 | Lướt+J: quét chân (lúc trúng) |
| 6 | 3 | khongj | Nhảy+J: đạp xuống (lúc trúng) |
| 6 | 4 | bat2 | I: siết rễ (lúc bắt trúng) |
| 6 | 5 | rac | O: rắc hạt |
| hiệu ứng 1 |  | amanzo-hieu-ung-1.png | Vệt đánh thường (3 phần) |
| hiệu ứng 2 |  | amanzo-hieu-ung-2.png | Rễ chạy sát đất (3 phần) |

## Ảnh trong thư mục `anh`

- `00-chuan.png`: hình chuẩn, đính kèm ở mọi tin nhắn.
- `dang-tham-chieu.jpg`, `to-N-tham-chieu.jpg`: các dáng đang có trong game gần nhất với tờ cần vẽ, để giữ nét vẽ và cỡ người. Dòng `===` của mỗi tờ ghi rõ dùng ảnh nào.
- `chieu-cu-I.jpg`, `chieu-cu-O.jpg`: ảnh chụp liên kích và kết liễu đang chạy trong game. Phần diễn sau khi trúng giữ nguyên như ảnh này, chỉ đổi phần mở đầu.
- `dang-dung-lai.jpg`: các dáng cũ sẽ dùng lại, không cần vẽ.
