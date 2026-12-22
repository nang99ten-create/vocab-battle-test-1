# Richter: đưa vào đối kháng online

**Lối đánh:** Đất đá, giữ sân.

**Kỹ năng riêng.** Cát Lún: U1 trúng hay hụt đều để lại một vũng cát 4 giây. Đối thủ đứng trong đó đi chậm và nhảy thấp.

**Cần vẽ:** 7 tờ dáng (34 dáng) và 2 tờ hiệu ứng. Prompt nằm trong `PROMPT.txt`. Về kho hình cũ: dáng cũ đa số đứng thẳng giơ tay; chỉ dùng lại được vài dáng. Dáng giậm và ném cũ có vệt hiệu ứng dính trong ảnh.

## Bộ chiêu

| Nút | Tên | Đánh thế nào | Hình cần dùng |
|---|---|---|---|
| J1 | Cùi Chỏ | Thúc cùi chỏ gọn | vẽ mới: thu tay (tờ 5, ô 1), thúc cùi chỏ (lúc trúng) (tờ 5, ô 2) |
| J2 | Đá Thấp | Đá ngang ống chân | vẽ mới: nhấc gối (tờ 5, ô 3), đá thấp (lúc trúng) (tờ 5, ô 4) |
| J3 | Quyền Đá | Đấm thẳng, đá vụn bọc nắm tay | vẽ mới: kéo nắm tay (tờ 5, ô 5), đấm (lúc trúng) (tờ 5, ô 6) |
| S+J | Cột Đá (hất) | Móc tay lên, cột đá bật dưới chân | vẽ mới: vỗ đất (tờ 6, ô 1), móc tay lên (lúc trúng) (tờ 6, ô 2) |
| Lướt+J | Trượt Cát | Trượt người qua cát, đạp | vẽ mới: trượt đạp (lúc trúng) (tờ 6, ô 3) |
| Nhảy+J | Giậm Gót | Giậm từ trên xuống | vẽ mới: giậm xuống (lúc trúng) (tờ 6, ô 4) |
| U | Địa Chấn / Thạch Cầu | Giữ hai đòn cũ, cần dáng sạch không dính vệt | dùng lại 2 dáng cũ; vẽ mới: giậm chân (bản sạch) (tờ 6, ô 5), ném (bản sạch) (tờ 7, ô 1) |
| I | Sa Mạc Bách Quyền | SỬA phần mở: một bàn tay cát chạy ngầm dưới đất theo sát đối thủ rồi trồi lên tóm chân, nên đứng xa vẫn trúng. Phần cổng cát đấm liên hồi giữ nguyên | dùng lại 1 dáng cũ; vẽ mới: cắm tay xuống đất (tờ 7, ô 2), nắm chặt (lúc bắt trúng) (tờ 7, ô 3) |
| O | Cự Nhân Sa Mạc | SỬA phần mở: chỉ tay là đối thủ bị nhấc bổng ở bất cứ đâu. Phần người cát khổng lồ giữ nguyên | dùng lại 2 dáng cũ |

## Combo mẫu

- **Cơ bản:** J J J → U1 → I
- **Giữ sân:** U1 đặt cát lún → U2 ném đá → I khi đối thủ còn trong cát
- **Hất:** Lướt + J → S+J → U2 → O

## Số đo dự kiến

60 nhịp là một giây. Sân rộng 1720, người cao 330.

| Tốc độ đi | J ra đòn | Tầm J | I ra đòn | Tầm I | I trúng bằng cách | O ra đòn | Tầm O |
|---|---|---|---|---|---|---|---|
| 4.4 | 7 nhịp | 190 | 14 nhịp | 1400 | tay cát bám theo vị trí đối thủ | 20 nhịp | cả sân |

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
| 5 | 1 | j1a | J1: thu tay |
| 5 | 2 | j1b | J1: thúc cùi chỏ (lúc trúng) |
| 5 | 3 | j2a | J2: nhấc gối |
| 5 | 4 | j2b | J2: đá thấp (lúc trúng) |
| 5 | 5 | j3a | J3: kéo nắm tay |
| 5 | 6 | j3b | J3: đấm (lúc trúng) |
| 6 | 1 | hat1 | S+J: vỗ đất |
| 6 | 2 | hat2 | S+J: móc tay lên (lúc trúng) |
| 6 | 3 | luotj1 | Lướt+J: trượt đạp (lúc trúng) |
| 6 | 4 | khongj | Nhảy+J: giậm xuống (lúc trúng) |
| 6 | 5 | giam | U: giậm chân (bản sạch) |
| 7 | 1 | nem | U: ném (bản sạch) |
| 7 | 2 | bat1 | I: cắm tay xuống đất |
| 7 | 3 | bat2 | I: nắm chặt (lúc bắt trúng) |
| hiệu ứng 1 |  | richter-hieu-ung-1.png | Vệt đánh thường (3 phần) |
| hiệu ứng 2 |  | richter-hieu-ung-2.png | Tay cát tóm chân (3 phần) |

## Ảnh trong thư mục `anh`

- `00-chuan.png`: hình chuẩn, đính kèm ở mọi tin nhắn.
- `dang-tham-chieu.jpg`, `to-N-tham-chieu.jpg`: các dáng đang có trong game gần nhất với tờ cần vẽ, để giữ nét vẽ và cỡ người. Dòng `===` của mỗi tờ ghi rõ dùng ảnh nào.
- `chieu-cu-I.jpg`, `chieu-cu-O.jpg`: ảnh chụp liên kích và kết liễu đang chạy trong game. Phần diễn sau khi trúng giữ nguyên như ảnh này, chỉ đổi phần mở đầu.
- `dang-dung-lai.jpg`: các dáng cũ sẽ dùng lại, không cần vẽ.
