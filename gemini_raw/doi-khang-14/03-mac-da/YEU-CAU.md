# Mặc Dạ: đưa vào đối kháng online

**Lối đánh:** Pháp sư gọi thú, tầm trung và xa.

**Kỹ năng riêng.** Bầy Đêm: mỗi con thú đánh trúng thì cộng một mắt đêm (tối đa 4, hiện dưới thanh máu). Đủ 4 thì đòn U kế tiếp gọi cả mèo lẫn dơi.

**Cần vẽ:** 7 tờ dáng (33 dáng) và 2 tờ hiệu ứng. Prompt nằm trong `PROMPT.txt`. Về kho hình cũ: gần như mọi dáng cũ đều là đứng thẳng giơ tay, nên đây là người cần vẽ dáng thân nhiều nhất.

## Bộ chiêu

| Nút | Tên | Đánh thế nào | Hình cần dùng |
|---|---|---|---|
| J1 | Vuốt Tay Áo | Quạt tay áo, móng cào ngang | vẽ mới: lấy đà (tờ 5, ô 1), cào (lúc trúng) (tờ 5, ô 2) |
| J2 | Miêu Trảo | Mèo phóng khỏi vai cào rồi quay về | vẽ mới: nghiêng vai (tờ 5, ô 3), mèo đã phóng (lúc trúng) (tờ 5, ô 4) |
| J3 | Lang Phệ | Ấn tay xuống, đầu sói bật từ bóng cắn | vẽ mới: ấn tay (tờ 5, ô 5), kéo lên (lúc trúng) (tờ 5, ô 6) |
| S+J | Gai Đêm (hất) | Gai bóng tối mọc lên dưới chân đối thủ | vẽ mới: quỳ chạm đất (tờ 6, ô 1), giật tay lên (lúc trúng) (tờ 6, ô 2) |
| Lướt+J | Hóa Bóng | Tan thành bóng lướt sát đất rồi trồi lên cào | vẽ mới: lướt (tờ 6, ô 3), trồi lên cào (lúc trúng) (tờ 6, ô 4) |
| Nhảy+J | Quạ Bổ | Quạ lao chéo xuống từ tay áo | vẽ mới: vung tay xuống (lúc trúng) (tờ 7, ô 1) |
| U | Ảnh Miêu / Dạ Dực | U1 mèo đen ba nhát, U2 đàn dơi. Rút ngắn còn khoảng 1 giây, lấy hai nhát đẹp nhất | dùng lại 2 dáng cũ |
| I | Bách Thú Dạ Hành | SỬA phần mở: con báo đen chạy sát đất cả sân, chạm là vồ dính, nên không cần tự lao tới. Nối tiếp sói, quạ, báo, gai như bản mới | dùng lại 2 dáng cũ; vẽ mới: ra lệnh vồ (tờ 7, ô 2) |
| O | Vạn Thú Dạ Yến | SỬA phần mở: giật khăn bịt mắt trong 1/3 giây rồi màn đêm phủ cả sân, không né bằng nhảy được. Phần rồng giữ nguyên | dùng lại 2 dáng cũ; vẽ mới: nắm khăn (tờ 7, ô 3) |

## Combo mẫu

- **Cơ bản:** J J J → U1 → I
- **Từ xa:** U2 (dơi) → I (báo vồ) khi dơi đang quấn đối thủ
- **Hất:** J J → S+J (gai đêm) → W → J (quạ) → U1

## Số đo dự kiến

60 nhịp là một giây. Sân rộng 1720, người cao 330.

| Tốc độ đi | J ra đòn | Tầm J | I ra đòn | Tầm I | I trúng bằng cách | O ra đòn | Tầm O |
|---|---|---|---|---|---|---|---|
| 4.2 | 7 nhịp | 215 | 10 nhịp | 1300 | báo chạy sát đất, nhảy cao mới né | 20 nhịp | cả sân |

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
| 2 | 6 | thang | thắng |
| 3 | 1 | mat | trúng mặt |
| 3 | 2 | bung | trúng bụng |
| 3 | 3 | choang | choáng |
| 3 | 4 | bay | bay ngửa |
| 3 | 5 | roi | rơi ngửa |
| 4 | 1 | nam | nằm |
| 4 | 2 | day | gượng dậy |
| 4 | 3 | thua | thua |
| 5 | 1 | j1a | J1: lấy đà |
| 5 | 2 | j1b | J1: cào (lúc trúng) |
| 5 | 3 | j2a | J2: nghiêng vai |
| 5 | 4 | j2b | J2: mèo đã phóng (lúc trúng) |
| 5 | 5 | j3a | J3: ấn tay |
| 5 | 6 | j3b | J3: kéo lên (lúc trúng) |
| 6 | 1 | hat1 | S+J: quỳ chạm đất |
| 6 | 2 | hat2 | S+J: giật tay lên (lúc trúng) |
| 6 | 3 | luotj1 | Lướt+J: lướt |
| 6 | 4 | luotj2 | Lướt+J: trồi lên cào (lúc trúng) |
| 7 | 1 | khongj | Nhảy+J: vung tay xuống (lúc trúng) |
| 7 | 2 | bat1 | I: ra lệnh vồ |
| 7 | 3 | khan1 | O: nắm khăn |
| hiệu ứng 1 |  | mac-da-hieu-ung-1.png | Vệt đánh thường (3 phần) |
| hiệu ứng 2 |  | mac-da-hieu-ung-2.png | Báo đen chạy sát đất (3 phần) |

## Ảnh trong thư mục `anh`

- `00-chuan.png`: hình chuẩn, đính kèm ở mọi tin nhắn.
- `dang-tham-chieu.jpg`, `to-N-tham-chieu.jpg`: các dáng đang có trong game gần nhất với tờ cần vẽ, để giữ nét vẽ và cỡ người. Dòng `===` của mỗi tờ ghi rõ dùng ảnh nào.
- `chieu-cu-I.jpg`, `chieu-cu-O.jpg`: ảnh chụp liên kích và kết liễu đang chạy trong game. Phần diễn sau khi trúng giữ nguyên như ảnh này, chỉ đổi phần mở đầu.
- `dang-dung-lai.jpg`: các dáng cũ sẽ dùng lại, không cần vẽ.
