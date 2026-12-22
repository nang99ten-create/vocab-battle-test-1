# Cinder Magma: đưa vào đối kháng online

**Lối đánh:** Nặng, chậm, có giáp.

**Kỹ năng riêng.** Nung: mỗi đòn trúng làm rìu nóng thêm (tối đa 5). Đủ 5 thì J3 kế tiếp nổ dung nham, đối thủ đang đỡ cũng mất máu. J3, Lướt+J có giáp.

**Cần vẽ:** 4 tờ dáng (21 dáng) và 1 tờ hiệu ứng. Prompt nằm trong `PROMPT.txt`. Về kho hình cũ: dáng rìu rất nhiều và nặng tay; thiếu đòn ngắn, đòn không dùng rìu và các dáng bị đánh.

## Bộ chiêu

| Nút | Tên | Đánh thế nào | Hình cần dùng |
|---|---|---|---|
| J1 | Cán Rìu | Thúc cán rìu, đòn nhanh nhất của Cinder | vẽ mới: thúc cán (lúc trúng) (tờ 4, ô 1) |
| J2 | Chém Ngang | Quét rìu ngang hông | dùng lại 2 dáng cũ |
| J3 | Bổ Rìu | Bổ từ trên xuống | dùng lại 3 dáng cũ |
| S+J | Hất Rìu | Kéo rìu cày đất rồi hất lên | dùng lại 4 dáng cũ |
| Lướt+J | Húc Giáp | Húc vai, rìu kéo sau lưng | dùng lại 1 dáng cũ; vẽ mới: húc vai (lúc trúng) (tờ 4, ô 2) |
| Nhảy+J | Rìu Trời | Bổ rìu từ trên không | dùng lại 1 dáng cũ; vẽ mới: bổ xuống (lúc trúng) (tờ 4, ô 3) |
| U | Kéo Nham / Bập Bênh | Giữ hai đòn cũ, rút ngắn | dùng lại 2 dáng cũ |
| I | Lò Rèn Đại Địa | SỬA phần mở: bổ rìu xuống sàn, một dòng dung nham chạy nhanh về phía đối thủ, chạm chân là dính chặt rồi kéo về đe. Đi chậm nhưng tầm dài nên không cần chạy theo đối thủ | dùng lại 2 dáng cũ; vẽ mới: giật dòng nham về (lúc bắt trúng) (tờ 4, ô 4) |
| O | Ngày Núi Lửa Thức Giấc | SỬA phần mở: đấm sàn, cả sân sụp xuống nên đứng đâu cũng rơi. Đang nhảy thì cột khói kéo xuống. Phần sau giữ nguyên | dùng lại 3 dáng cũ |

## Combo mẫu

- **Cơ bản:** J J J → U1 → I
- **Bắt trên không:** U2 (bập bênh hất lên) → J3 đón lúc rơi → I
- **Giáp:** Lướt + J (húc qua đòn đối thủ) → S+J → O

## Số đo dự kiến

60 nhịp là một giây. Sân rộng 1720, người cao 330.

| Tốc độ đi | J ra đòn | Tầm J | I ra đòn | Tầm I | I trúng bằng cách | O ra đòn | Tầm O |
|---|---|---|---|---|---|---|---|
| 3.7 | 9 nhịp | 235 | 16 nhịp | 1200 | dòng dung nham sát đất | 20 nhịp | cả sân |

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
| 2 | 2 | nhay3 | rơi xuống |
| 2 | 3 | do | đỡ đòn |
| 2 | 4 | mat | trúng mặt |
| 2 | 5 | bung | trúng bụng |
| 2 | 6 | choang | choáng |
| 3 | 1 | bay | bay ngửa |
| 3 | 2 | roi | rơi ngửa |
| 3 | 3 | nam | nằm |
| 3 | 4 | day | gượng dậy |
| 3 | 5 | thua | thua |
| 4 | 1 | j1b | J1: thúc cán (lúc trúng) |
| 4 | 2 | luotj2 | Lướt+J: húc vai (lúc trúng) |
| 4 | 3 | khongj | Nhảy+J: bổ xuống (lúc trúng) |
| 4 | 4 | bat2 | I: giật dòng nham về (lúc bắt trúng) |
| hiệu ứng 1 |  | cinder-hieu-ung-1.png | Vệt đánh thường (3 phần) |

## Ảnh trong thư mục `anh`

- `00-chuan.png`: hình chuẩn, đính kèm ở mọi tin nhắn.
- `dang-tham-chieu.jpg`, `to-N-tham-chieu.jpg`: các dáng đang có trong game gần nhất với tờ cần vẽ, để giữ nét vẽ và cỡ người. Dòng `===` của mỗi tờ ghi rõ dùng ảnh nào.
- `chieu-cu-I.jpg`, `chieu-cu-O.jpg`: ảnh chụp liên kích và kết liễu đang chạy trong game. Phần diễn sau khi trúng giữ nguyên như ảnh này, chỉ đổi phần mở đầu.
- `dang-dung-lai.jpg`: các dáng cũ sẽ dùng lại, không cần vẽ.
