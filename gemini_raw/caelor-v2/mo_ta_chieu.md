# Caelor · Bốn chiêu cung thủ

Phát ở **12 khung/giây**. Nếu game chạy 24 nhịp/giây, giữ mỗi PNG trong hai nhịp. Các mốc dưới đây tính từ 1 và tính cả hai đầu. Khung trúng đòn là mốc gợi ý để gọi xử lý sát thương.

## Ghép lớp

Caelor đứng bên trái, khoảng 20% chiều ngang sân. Mốc chân của ảnh 768 × 640 là (384, 606) từ góc trên trái. Ảnh riêng `caelor_dang_dung.png` có mốc (960, 1515). Khi đưa vào game, đặt ảnh đứng ở 40% kích thước để khớp khung chiến đấu. Ác ma vào ở giữa sân. Đặt địch ở khoảng 78%.

Dùng lớp hiệu ứng riêng. Căn theo tâm phần có hình, lấy đầu bên phải làm điểm va chạm của tên bay ngang. Với tơ đỏ, nối hai đầu vào hai điểm neo. Cổng, hào quang và tim vỡ nằm sau người. Vệt roi, lông vũ, mũi tên và tia chạm nằm trước. Mỗi ảnh hiệu ứng nhỏ đã tách thành PNG riêng. Ảnh gốc ba khung nằm trong `anh_goc`.

Trong `frames.json`, phần tử đầu của `frames` ứng với khung 1 trên trục thời gian chung. Số lặp lại là giữ nguyên tư thế. Giá trị null là không hiện nhân vật. Các bộ ba `motion` ghi khung chung, độ dời ngang và độ cao tính theo chiều cao nhân vật. Chỉ di chuyển điểm đặt giữa các mốc. Không pha trộn hai ảnh.

Mỗi chiêu có thêm bảng `playback` trong JSON. Mỗi dòng ghi khung chung, thời điểm bắt đầu tính bằng mili giây, số tư thế và số ảnh của từng hiệu ứng đang hiện. Tra theo số ảnh từ 1 trong từng nhóm. Dùng `events` để lấy gợi ý âm thanh. Dùng `cutins` để lấy đường dẫn cận mặt.

Các điểm đặt trên ảnh Caelor 768 × 640 tính bằng pixel từ góc trái trên, chiều dọc tăng xuống dưới. `actor_points_px` ghi cặp x, y theo thứ tự ảnh hiệu ứng. `launch_points` và `caelor_points` ghi khung chung, x, y. Đây là các điểm ước lượng bằng mắt. Với tên đang bay, giữ điểm xuất phát lúc buông dây để đường tên không bị kéo lùi theo bước giật của Caelor.

Kích thước trong JSON là gợi ý khi ráp trên sân 16∶9. `width_in_body_heights` là độ rộng phần có hình tính theo chiều cao người đứng. `flight_fraction` là phần quãng đường đầu tên đã bay. Giá trị 1 là vừa chạm đích. Tâm ảnh tính theo vùng có hình, riêng lốc và gai neo ở giữa mép dưới. Khi tư thế đổi, giữ mốc chân và điều chỉnh tay cung theo nét vẽ.

## 1. Tâm Tiễn

21 khung thời gian · 1.75 giây. Trúng đòn ở 16.

Caelor có 18/18 tư thế.

| Khung | Diễn biến | Âm thanh gợi ý |
|---|---|---|
| 1–6 | Xoay cung, lấy tên rồi lắp vào dây. | Vút nhẹ, tiếng móc kim loại. |
| 7–11 | Kéo dây về má, cánh dần mở. | Dây căng lên cao dần. |
| 12–15 | Nhả tên, giật lùi nửa bước, lụa bung ra sau tên. | Bật dây gọn, tiếng gió lướt. |
| 16–21 | Đầu tên nở thành trái tim. Caelor về thủ ở khung 18, lông vũ rơi thêm ba khung. | Một tiếng chuông thủy tinh, âm ngân ngắn. |

| Hiệu ứng | Ảnh có / cần | Khung chung | Vị trí đặt |
|---|---:|---|---|
| `tu_sang` | 12/12 | 1–12 | Đầu tên, tăng dần kích thước |
| `tam_tien` | 3/3 | 13–15 | Bay từ cung tới ngực địch |
| `tim_no` | 3/3 | 16–18 | Tâm ngực địch |
| `canh_hoa` | 3/3 | 19–21 | Rơi quanh địch |

## 2. Song Dực Họa Tâm

24 khung thời gian · 2.00 giây. Trúng đòn ở 21.

Caelor có 24/24 tư thế.

| Khung | Diễn biến | Âm thanh gợi ý |
|---|---|---|
| 1–8 | Lùi một bước và khép cánh che người. | Lông vũ cọ nhau, hạ âm lượng dần. |
| 9–14 | Mở hai cánh, kéo ba tên cùng lúc. | Cánh đập trầm, ba nốt đàn đi lên. |
| 15–20 | Bắn một loạt. Hai mũi ngoài vẽ hai cung cong, mũi giữa đi thẳng. | Ba luồng gió tách ra hai bên rồi hội tụ. |
| 21–24 | Ba mũi cùng trúng. Trái tim nổ. Caelor gạt tóc và về chỗ cũ. | Hợp âm sáng, tiếng nổ ngắn và rơi lách tách. |

| Hiệu ứng | Ảnh có / cần | Khung chung | Vị trí đặt |
|---|---:|---|---|
| `khep_canh` | 6/6 | 1–6 | Hai vai Caelor |
| `bung_canh` | 6/6 | 8–13 | Trước cung |
| `song_duc` | 9/9 | 14–22 | Kéo từ tay cung tới ngực địch |
| `du_am` | 3/3 | 22–24 | Quanh điểm trúng |

## 3. Thiên Nga Vũ Khúc

55 khung thời gian · 4.58 giây. Trúng đòn ở 5, 9, 13, 16, 20, 23, 24, 35, 36, 37, 48.

Caelor có 54/54 tư thế.

| Khung | Diễn biến | Âm thanh gợi ý |
|---|---|---|
| 1–12 | Bắn đứng, quỳ rồi xoay lưng bắn qua vai. Ba mũi ghim lụa lần lượt chạm ở 5, 9 và 13. | Ba tiếng bật dây với cao độ khác nhau. |
| 13–24 | Lùi hai bước, dùng ba nhịp cánh cuốn địch lên. | Quạt gió ba nhịp, tiếng lốc dâng. |
| 25–36 | Ngả người, bắn thẳng lên và mở hào quang. Mưa tên còn chạm ở khung 37. | Âm chuông xa rồi mưa kim loại. |
| 37–48 | Dựng cung lớn, lặng ở 43. Nhả tên ở 44, thiên nga lướt thấp xuyên địch ở 48. | Tắt nhạc một nhịp, tiếng xé gió và trống lớn. |
| 49–55 | Đôi cánh sáng mở ra. Caelor hạ cung, tiến hai bước. Giữ tư thế 54 thêm một nhịp. | Tiếng cánh khép và lông vũ lướt xuống. |

| Hiệu ứng | Ảnh có / cần | Khung chung | Vị trí đặt |
|---|---:|---|---|
| `lua_ghim` | 9/9 | 3–5, 7–9, 11–13 | Bay tới vai, eo và ngực địch |
| `troi` | 3/3 | 13–15 | Quanh thân địch |
| `quat_canh` | 9/9 | 14–16, 18–23 | Cánh Caelor tới chân địch |
| `bao_long_vu` | 3/3 | 22–24 | Từ chân địch cuốn lên cao |
| `tien_thien` | 3/3 | 31–33 | Từ cung bay thẳng lên |
| `hao_quang` | 3/3 | 32–34 | Cao trên đầu địch |
| `mua_ten` | 3/3 | 35–37 | Từ hào quang xuống sàn |
| `tia_cham` | 3/3 | 37–39 | Mặt đất dưới địch |
| `tu_cung` | 3/3 | 37–39 | Giữa hai cánh Caelor |
| `dai_cung` | 5/5 | 40–44 | Tay cầm cung, cao gần hết màn hình |
| `thien_nga` | 6/6 | 44–49 | Lướt sát đất sang phải, nở cánh phía sau địch |
| `long_roi` | 6/6 | 50–55 | Trên sàn quanh địch |

## 4. Khế Ước Tim Đen

130 khung thời gian · 10.83 giây. Trúng đòn ở 45, 56, 59, 63, 67, 70, 73, 76, 84, 110.

Caelor có 60/60 tư thế.

Ác ma có 60/60 tư thế.

| Khung | Diễn biến | Âm thanh gợi ý |
|---|---|---|
| 1–18 | Caelor chạm tên vào trán, tách hai màu. Bắn mũi đen lên ở 15. | Chuông cao tách thành hai nốt đối nghịch. |
| 19–36 | Khe tim mở. Tên đen phá xích, mắt ác ma đổi màu. Cô bước ra, rơi và chống gối giữa sân. | Kính rạn từ giữa, xích đứt, tiếp đất trầm. |
| 37–50 | Caelor bắn tên hồng ở 43, chạm ở 45. Tơ đỏ nối ngực ác ma với địch, hai tim cùng đập. | Một tiếng bật dây rồi hai nhịp tim đồng bộ. |
| 51–84 | Ác ma lướt thấp, đánh ngang, chéo lên, bổ xuống. Dậm gót cho gai mọc, kéo địch vào đóa hồng rồi ngoái lại. | Ba tiếng roi sắc, gót nện, gai răng rắc và tiếng cánh hoa khép. |
| 85–111 | Caelor bắt sợi tơ, mắc lên cung và bay cao nửa thân người. Nhắm mắt rồi mở ở 103, thả dây ở 104. Tên đốt tơ và xuyên hoa ở 110. | Rút dần nhạc nền. Chỉ để hai nhịp tim ở 100 và 102, sau đó là tiếng tên rít. |
| 112–130 | Tim vỡ đôi, ác ma tan vào cổng. Caelor hạ xuống đỡ cánh hoa đen hóa lông trắng. Địch khuỵu từ 124. Game hiện K.O. ở 130. | Kính vỡ, gió hút vào cổng, một nốt đàn đơn. Chờ địch quỵ mới phát âm K.O. |

Caelor giữ tư thế 18 trong lúc triệu hồi, 30 lúc ác ma tấn công và 54 tới lúc tim vỡ. Ác ma xuất hiện ở khung chung 19, đứng dậy ở 45, lướt ở 51 và rời sân sau 120. Giữ đóa hồng cuối tới lúc tên xuyên qua. Đặt sợi tơ từ hoa tới tay cung sau khung 85. Phát lại nhịp tim ở 99 và 101 để hai đỉnh rơi vào 100 và 102. Ở 115–122, phát ngược 8 ảnh khe tim để đóng cổng. Tư thế 58 đỡ cánh hoa ở 120–121, tư thế 59 nhìn lông vũ ở 122. Địch và chữ K.O. do game hiển thị.

- Cận A ở 23–27 · Mắt ác ma hiện đồng tử trái tim.
- Cận B ở 80–84 · Nụ cười sau sợi chỉ.
- Cận C ở 101–103 · Mũi tên trong mắt Caelor.

| Hiệu ứng | Ảnh có / cần | Khung chung | Vị trí đặt |
|---|---:|---|---|
| `tach_ten` | 3/3 | 7–9 | Viên đá trên trán Caelor |
| `ten_den` | 3/3 | 15, 18, 24 | Cung, khe nứt rồi ngực ác ma |
| `khe_tim` | 8/8 | 18–25 | Giữa sân trên cao, sau ác ma |
| `dau_tim` | 3/3 | 43–45 | Từ cung đến ngực địch |
| `to_do` | 4/4 | 45–48 | Nối ngực ác ma với ngực địch, sau đó nối hoa với cung |
| `nhip_tim` | 3/3 | 48–50 | Đồng thời ở hai đầu tơ |
| `vet_roi` | 9/9 | 55–60, 62–64 | Từ đầu roi đến địch |
| `gai_den` | 10/10 | 67–76 | Từ dưới chân địch lên |
| `hong_den` | 8/8 | 77–84 | Bao quanh địch đang bị nâng lên |
| `cung_sang` | 5/5 | 90, 93, 96, 99, 102 | Trùng tay cầm cung, đi cùng độ cao Caelor |
| `tien_cuoi` | 8/8 | 104–111 | Dọc sợi tơ vào lõi hoa |
| `tim_vo` | 8/8 | 112–119 | Sau đóa hồng |
| `khoi_tim` | 3/3 | 116–118 | Từ ác ma về khe nứt |
| `hoa_long` | 3/3 | 120–122 | Trên lòng tay Caelor |

## Ảnh nguồn

Trong `anh_goc`, mỗi tờ nhân vật có sáu tư thế. Đọc hàng trên từ trái qua phải rồi đọc hàng dưới. Tờ 001 chứa tư thế 1–6, tờ 002 chứa 7–12 và tiếp tục như vậy. Mỗi tờ hiệu ứng nhỏ có ba hình từ trái sang phải, tên tờ lấy số của hình đầu. Với hiệu ứng lớn và cận mặt, dùng trực tiếp từng PNG riêng ở thư mục chiêu.


## Lưu ý khi ráp

Các tư thế được vẽ riêng. Kiểm tra lại độ lớn nhân vật, chi tiết bàn tay, dây cung và độ liền mạch khi chạy thử trong game. Các mốc âm thanh là gợi ý, không kèm tệp âm thanh.
