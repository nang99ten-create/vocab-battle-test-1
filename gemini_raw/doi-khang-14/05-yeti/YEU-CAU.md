# Yeti Hydrosmind: đưa vào đối kháng online

**Lối đánh:** To khỏe, áp sát, vật.

**Kỹ năng riêng.** Tê Cóng: đánh trúng 4 lần thì đối thủ đi chậm 3 giây. J3 và Lướt+J có giáp, chịu được một đòn.

**Cần vẽ:** 6 tờ dáng (33 dáng) và 1 tờ hiệu ứng. Prompt nằm trong `PROMPT.txt`. Về kho hình cũ: dáng nhảy và giậm chân dùng lại được. Dáng ném giáo và giậm chân cũ có hiệu ứng dính trong ảnh nên cần bản sạch.

## Bộ chiêu

| Nút | Tên | Đánh thế nào | Hình cần dùng |
|---|---|---|---|
| J1 | Tát Gấu | Bàn tay gấu tát ngang | vẽ mới: vung tay ra sau (tờ 4, ô 1), tát (lúc trúng) (tờ 4, ô 2) |
| J2 | Húc Vai | Bước tới húc vai | vẽ mới: hạ vai (tờ 4, ô 3), húc (lúc trúng) (tờ 4, ô 4) |
| J3 | Đập Hai Tay | Nhấc hai tay đập xuống | dùng lại 1 dáng cũ; vẽ mới: đập xuống (lúc trúng) (tờ 4, ô 5) |
| S+J | Móc Gấu (hất) | Móc từ dưới lên | vẽ mới: thu thấp (tờ 5, ô 1), móc lên (lúc trúng) (tờ 5, ô 2) |
| Lướt+J | Trượt Băng | Trượt bụng như gấu trên băng | vẽ mới: trượt bụng (lúc trúng) (tờ 5, ô 3), chống dậy (tờ 5, ô 4) |
| Nhảy+J | Ngồi Đè | Rơi xuống ngồi đè | dùng lại 1 dáng cũ; vẽ mới: ngồi đè (lúc trúng) (tờ 5, ô 5) |
| U | Băng Sơn Đột Thích / Giáo Băng | U1 mỏm băng như cũ. U2 tách từ liên kích cũ: ném giáo băng, bay xa, trúng thì ghim lại | dùng lại 1 dáng cũ; vẽ mới: giậm chân (bản sạch) (tờ 6, ô 1), giơ giáo (bản sạch) (tờ 6, ô 2), ném giáo (bản sạch) (tờ 6, ô 3) |
| I | Liên Kích Băng Giá | THIẾT KẾ LẠI phần mở: chạy tới dang tay ôm (vật), thế đỡ không chặn được. Ôm chặt làm đối thủ đóng băng, ném lên rồi giáo băng nở hoa tuyết như cũ | vẽ mới: dang tay chạy tới (tờ 6, ô 4), ôm chặt (tờ 6, ô 5), ném lên (tờ 6, ô 6) |
| O | Tuyệt Đối Không Độ | SỬA phần mở: giậm chân, băng lan hết sân trong 1/3 giây, chạm đất là bị đông cứng; đang nhảy thì cột băng mọc lên đón. Phần búa giữ nguyên | dùng lại 4 dáng cũ |

## Combo mẫu

- **Cơ bản:** J J → I (ôm gấu)
- **Băng:** U1 (mỏm băng) → Lướt + J → S+J → U2
- **Lớn:** J J J → O

## Số đo dự kiến

60 nhịp là một giây. Sân rộng 1720, người cao 330.

| Tốc độ đi | J ra đòn | Tầm J | I ra đòn | Tầm I | I trúng bằng cách | O ra đòn | Tầm O |
|---|---|---|---|---|---|---|---|
| 4.0 | 8 nhịp | 185 | 8 nhịp | 380 | vật, đỡ không được | 20 nhịp | cả sân |

## Từng ô cần vẽ

| Tờ | Ô | Mã | Dáng |
|---|---|---|---|
| 1 | 1 | di1 | đi 1 |
| 1 | 2 | di2 | đi 2 |
| 1 | 3 | di3 | đi 3 |
| 1 | 4 | di4 | đi 4 |
| 1 | 5 | luot | lướt tới |
| 1 | 6 | lui | lướt lùi |
| 2 | 1 | nhay3 | rơi xuống |
| 2 | 2 | do | đỡ đòn |
| 2 | 3 | thang | thắng |
| 2 | 4 | mat | trúng mặt |
| 2 | 5 | bung | trúng bụng |
| 2 | 6 | choang | choáng |
| 3 | 1 | bay | bay ngửa |
| 3 | 2 | roi | rơi ngửa |
| 3 | 3 | nam | nằm |
| 3 | 4 | day | gượng dậy |
| 3 | 5 | thua | thua |
| 4 | 1 | j1a | J1: vung tay ra sau |
| 4 | 2 | j1b | J1: tát (lúc trúng) |
| 4 | 3 | j2a | J2: hạ vai |
| 4 | 4 | j2b | J2: húc (lúc trúng) |
| 4 | 5 | j3b | J3: đập xuống (lúc trúng) |
| 5 | 1 | hat1 | S+J: thu thấp |
| 5 | 2 | hat2 | S+J: móc lên (lúc trúng) |
| 5 | 3 | luotj1 | Lướt+J: trượt bụng (lúc trúng) |
| 5 | 4 | luotj2 | Lướt+J: chống dậy |
| 5 | 5 | khongj | Nhảy+J: ngồi đè (lúc trúng) |
| 6 | 1 | giam | U: giậm chân (bản sạch) |
| 6 | 2 | nem1 | U: giơ giáo (bản sạch) |
| 6 | 3 | nem2 | U: ném giáo (bản sạch) |
| 6 | 4 | om1 | I: dang tay chạy tới |
| 6 | 5 | om2 | I: ôm chặt |
| 6 | 6 | om3 | I: ném lên |
| hiệu ứng 1 |  | yeti-hieu-ung-1.png | Vệt đánh thường (3 phần) |

## Ảnh trong thư mục `anh`

- `00-chuan.png`: hình chuẩn, đính kèm ở mọi tin nhắn.
- `dang-tham-chieu.jpg`, `to-N-tham-chieu.jpg`: các dáng đang có trong game gần nhất với tờ cần vẽ, để giữ nét vẽ và cỡ người. Dòng `===` của mỗi tờ ghi rõ dùng ảnh nào.
- `chieu-cu-I.jpg`, `chieu-cu-O.jpg`: ảnh chụp liên kích và kết liễu đang chạy trong game. Phần diễn sau khi trúng giữ nguyên như ảnh này, chỉ đổi phần mở đầu.
- `dang-dung-lai.jpg`: các dáng cũ sẽ dùng lại, không cần vẽ.
