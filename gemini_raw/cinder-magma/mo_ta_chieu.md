# Cinder Magma

585 trên 585 ảnh dùng trong game · 12 khung/giây · 4 chiêu

## Dùng nhanh

Giải nén hai phần vào cùng một thư mục. Phần 1 chứa tài liệu, ảnh đứng, tranh gốc, khuôn, đạo cụ, hai đòn thường, liên kích và bốn bản xem thử. Phần 2 chứa chiêu kết liễu và ba lớp cảnh của từng tầng lòng đất.

Ảnh đứng riêng là `dang_dung.png`. Tranh chuẩn nằm trong `anh_goc/cinder_magma.png`. Trong `xem_thu` có ảnh WebP động, có thể mở bằng trình duyệt. Ảnh gốc nhiều tư thế và các tờ ba hiệu ứng nhỏ được giữ trong `anh_goc`. Mỗi hiệu ứng lớn dùng một PNG cho một khung, riêng hiệu ứng hai lớp dùng cặp PNG cùng số.

Trong `frames.json`, đọc `moves` rồi chọn chiêu. Dùng `ticks` để phát. Mỗi dòng kéo dài đúng 1/12 giây. `frame` là số khung kịch bản tính từ 1, còn `tick` là nhịp thực tính từ 0. Ví dụ, tư thế 010 của Kéo Nham là khung trúng, được giữ hai nhịp. Không pha mờ, không phát lại sự kiện khi giữ hình.

Mỗi nhịp có đường dẫn nhân vật, số khuôn, chỉ số ảnh hiệu ứng gốc và chỉ số ảnh bổ sung. Chỉ số ảnh bắt đầu từ 1. Lấy đường dẫn tương ứng trong `effects` hoặc `added_effects`. Khi có bản mới, lịch tự bỏ qua bản cũ của rãnh, sợi nham, thân cột, giọt nham trên vai và tro. Ảnh cũ vẫn còn để đối chiếu. Không phát đồng thời hai phiên bản.

Di chuyển gốc nhân vật, camera và các lớp theo tốc độ màn hình. Lấy số giây đã chạy nhân 12, giữ phần thập phân để nội suy `display_tracks`. Chuyển ảnh khi tới nhịp kế tiếp. Nếu máy bỏ qua một số nhịp, duyệt hết các mốc sự kiện đã đi qua đúng một lần. Với sự kiện trúng, kiểm tra va chạm trước khi phát tiếng, rung và trừ máu cùng nhịp. Trừ theo `damage_key` trong bảng cân bằng của game. Không cộng thêm thời gian dừng vì lịch đã giữ sẵn.

## Điểm neo và lớp

Để ghép như bản xem thử, đọc lần lượt từng phần tử trong `ticks[j].draw` từ sau ra trước. Khung tham chiếu là 864 × 486 px. `source_xywh` chỉ vùng lấy trên ảnh, `screen_xywh` chỉ vùng đặt trên màn hình. Mỗi bộ gồm x, y, chiều rộng, chiều cao. Đảo dọc khi `flip_y` bật. Tọa độ âm ở nền cuộn cho phép cảnh đi qua mép màn hình. Thay tệp thuộc `khuon_hinh_nom` bằng đối thủ đang chơi. Nếu tự tính vị trí theo khoảng cách thực, dùng điểm neo bên dưới. Hai cách này dùng chung tranh.

- Khung nhân vật 704 × 672 px. Gốc tọa độ ảnh ở góc trái trên, x sang phải và y xuống dưới. Trừ `pivot_px` khỏi điểm cần dùng, nhân tỉ lệ rồi cộng vị trí nhân vật. `axe_px` là lõi rìu, `grip_px` là tay cầm. Điểm va chạm ưu tiên `contact_px` nếu có.
- Trên sân, đơn vị là một chiều cao đứng, khoảng 440 px ở tỉ lệ gốc. Độ cao tăng lên trên. Mốc di chuyển gồm nhịp, x và độ cao. Mốc camera gồm nhịp, tâm ngang, độ phóng.
- Với ảnh thường, `width_h` là bề rộng phần có hình chia cho chiều cao đối thủ. `rect_px` gồm trái, trên, phải, dưới, không tính hàng và cột cuối. Điểm `anchor_px` tính trên cả ảnh. Kích thước khung trong một nhóm đã được căn bằng lề trong suốt.
- Với lớp ôm người, căn `template_rect_px` theo dáng thực của đối thủ. Dùng cùng một phép đặt cho hai lớp. Ghép `sau`, nhân vật đích, rồi `truoc`. Nếu có tỉ lệ khuôn hoặc điểm nối thì dùng chúng trước `width_h`. Không đưa khuôn xám vào bản chơi.
- Với sợi nham, đưa điểm đầu trái của `endpoints_px` tới lõi rìu, điểm phải tới hông. Căn đoạn nối bằng hai điểm. Giữ độ dày theo chiều cao đối thủ. Sau khi sợi đứt vẫn giữ hai mối cho hai đầu co. Đổi sang vụ bung tròn đúng nhịp chém.
- Tên âm thanh là gợi ý cho game. Gói này không có bản ghi âm, mã chạy game hay thông số cân bằng sát thương.

## 1. Kéo Nham

Giữ 18 ảnh gốc, dùng 12 tư thế trong 22 nhịp, tổng 1.83 giây.

Các ảnh được chọn là `001`, `003`, `004`, `006`, `008`, `009`, `010`, `011`, `012`, `014`, `015`, `018`. Giữ ảnh trước cho tới lúc đổi tư thế trong lịch.

| Khung | Diễn biến | Âm thanh gợi ý |
|---|---|---|
| 1–6 | Trượt tay xuống cán, hạ lưỡi về sau. Dồn trọng lượng qua hai bước, cày rãnh từ khung 4. | Da siết quanh cán, tiếng sắt nghiến đá. |
| 7–11 | Xoay hông, quét từ thấp lên. Màng nham kéo theo lưỡi, chạm ở 10. | Âm trầm tăng dần, bật tiếng sắt nặng ở 10. |
| 12–18 | Ghìm rìu trên cao, tựa lên vai rồi trả về thế thủ. Giọt nham rơi và đóng vỏ. | Tiếng kim loại chạm giáp vai, đá nguội lách tách. |

| Khung chạm | Thời điểm (ms) | Đòn | Giữ tổng (ms) | Rung (px) |
|---|---|---|---|---|
| 10 | 833.3 | Hất rìu | 166.7 | 7 |

| Hiệu ứng | Khung đổi ảnh | Điểm đặt |
|---|---|---|
| Rãnh cày · `ranh` | 4–9 | Theo lưỡi rìu sát sàn phía sau |
| Màng nham · `mang_nham` | 7–12 | Từ dưới chân vung chếch lên phải, bám quỹ đạo lưỡi |
| Giọt nguội · `giot` | 13–18 | Rơi trước vai đối thủ và chạm đất |

### Dáng đối thủ

| Khung | Khuôn | Cách ghép |
|---|---|---|
| 1–9 | 001 | Đứng, vai gần hướng về phía rìu |
| 10–18 | 002 | Ngả sau, giữ hông để nham trượt từ vai xuống |

### Hiệu ứng bổ sung

| Thư mục | Số khung | Đoạn | Điểm ghép |
|---|---|---|---|
| `ranh_nguoi` | 9 | 4–14 | Rãnh kéo dài, đóng đá và tắt đỏ · `floor` |
| `bam_vai` | 10 | 10–18 | Nham bám vai, chảy, cứng và rơi · `target_mid` |

Rãnh mới có bốn khung cày, bốn khung đóng đá và một khung tắt đỏ. Lớp vai có hai khung bám, hai khung chảy, ba khung nguội và ba khung rơi.

## 2. Bập Bênh Địa Tầng

Giữ 24 ảnh gốc, dùng 12 tư thế trong 30 nhịp, tổng 2.50 giây.

Các ảnh được chọn là `001`, `003`, `004`, `008`, `010`, `012`, `013`, `015`, `017`, `020`, `022`, `024`. Giữ ảnh trước cho tới lúc đổi tư thế trong lịch.

| Khung | Diễn biến | Âm thanh gợi ý |
|---|---|---|
| 1–7 | Đưa rìu thẳng đứng, nện đuôi cán ở 4. Tách một phiến dài từ chân trước đến dưới chân đối thủ. | Một tiếng cộc, đá nứt dần từ trái qua phải. |
| 8–12 | Nhấc gối, giữ ở 10. Giẫm lên đầu trái của phiến ở 12, hất đối thủ lên ở đầu phải. | Đế ủng nện xuống, tiếng tảng đá nặng bật lên. |
| 13–18 | Rút rìu, nhìn lên. Chờ đối thủ rơi ngang ngực rồi đánh ngang ở 17. | Ngừng tiếng đá lúc lấy đà, nổ tiếng kim loại ở 17. |
| 19–24 | Hạ đầu phiến, giẫm lại ở 22 cho khít rồi thu rìu. | Đá sập, đá vụn lăn ngắn, bụi tan. |

| Khung chạm | Thời điểm (ms) | Đòn | Giữ tổng (ms) | Rung (px) |
|---|---|---|---|---|
| 12 | 1083.3 | Đạp phiến | 166.7 | 6 |
| 17 | 1666.7 | Quét ngang | 166.7 | 9 |

| Hiệu ứng | Khung đổi ảnh | Điểm đặt |
|---|---|---|
| Đứt tầng · `nut` | 3–5 | Mở từ đuôi cán về chân địch |
| Phiến nâng · `phien` | 6, 8, 10, 12, 13, 15, 19, 21 · giữ giữa các mốc tới 22 | Đầu trái sát chân giẫm, đầu phải nâng địch |
| Trào khe · `trao` | 11–13 | Khe dưới đầu phiến bên phải |
| Sao lửa · `sao` | 17–19 | Ngang thân địch đang rơi |
| Đá vụn · `bui` | 19–24 | Dọc chân phiến khi sập |

### Dáng đối thủ

| Khung | Khuôn | Cách ghép |
|---|---|---|
| 1–11 | 001 | Đứng trên đầu phải của phiến đá |
| 12–19 | 002 | Ngả sau khi bị hất lên và khi đón rìu |
| 20–23 | 005 | Gục ở mép phiến |
| 24–24 | 001 | Trở lại tư thế đứng |

Đầu phải phiến hất lên ở 12, rìu chạm ở 17. Dùng chuỗi phiến đầy đủ hoặc thay bằng phiến rời trong `da_roi` nếu cần thay góc theo khoảng cách thực.

## 3. Lò Rèn Đại Địa

Giữ 66 ảnh gốc, dùng 66 tư thế trong 92 nhịp, tổng 7.67 giây.

| Khung | Diễn biến | Âm thanh gợi ý |
|---|---|---|
| 1–12 | Nung. Tì vai ở 5, móc rìu ở 8. Ghì thấp rồi hất đối thủ lên mặt đe ở 12. | Tiếng giáp va, móc sắt gài, đá đẩy lên từ sâu. |
| 13–28 | Đập. Đổi mặt rìu, nện ba nhát ở 16, 22 và 28. Nhát cuối phải rời mặt đất. | Ba tiếng búa trầm dần. Ngắt nhạc trước nhát thứ ba. |
| 29–38 | Gấp. Tóm cổ áo bằng tay trống, kéo về vai rồi quật qua người ở 36. Đối thủ chạm đá ở 38. | Tiếng vải căng, gió lướt, vỏ đá gãy. |
| 39–52 | Kéo sợi. Gài rìu vào nham ở 41. Lùi ghì gót, kéo sợi căng, giật ngược ở 50 và chém đón ở 52. | Âm kéo dính kéo dài, một tiếng gầm, tiếng đứt khô và tiếng chém. |
| 53–60 | Tôi thép. Giẫm ở 54, nện gáy rìu ở 58. Hơi nước trùm lên cả hai. | Ủng nện trầm. Hơi xì bùng lớn rồi hạ dần. |
| 61–66 | Bước xuyên màn hơi, mắt và khe giáp lộ trước. Đưa cán rìu lên vai. | Hai bước chậm và một tiếng giáp khẽ chạm. |

| Khung chạm | Thời điểm (ms) | Đòn | Giữ tổng (ms) | Rung (px) |
|---|---|---|---|---|
| 5 | 416.7 | Húc vai | 166.7 | 4 |
| 8 | 750.0 | Móc hông | 166.7 | 3 |
| 12 | 1166.7 | Quật lên đe | 166.7 | 5 |
| 16 | 1666.7 | Búa thứ nhất | 166.7 | 5 |
| 22 | 2333.3 | Búa thứ hai | 166.7 | 7 |
| 28 | 3000.0 | Búa trên không | 250.0 | 11 |
| 38 | 4083.3 | Quật xuống | 166.7 | 7 |
| 41 | 4416.7 | Gài lưỡi | 166.7 | 3 |
| 52 | 5916.7 | Chém đón | 166.7 | 8 |
| 54 | 6166.7 | Giẫm | 166.7 | 5 |
| 58 | 6583.3 | Tôi thép | 250.0 | 10 |

| Hiệu ứng | Khung đổi ảnh | Điểm đặt |
|---|---|---|
| Đe bazan · `de` | 5–12 | Ngay sau đối thủ, mặt đe cao ngang đùi |
| Tia rèn · `vong` | 16, 17, 18, 19, 22, 23, 24, 25, 28, 29, 30, 31 | Tỏa ngang từ điểm va chạm trên mặt đe |
| Vỏ nứt · `vo` | 29, 30, 31, 36, 37, 38 | Quanh thân địch, khoét trống giữa |
| Kéo sợi · `soi` | 41–50 | Nối lưỡi rìu với mảng nham trên hông địch |
| Mảnh vỡ · `da` | 5, 6, 7, 38, 39, 40 | Điểm tì vai rồi điểm quật xuống |
| Hơi tôi · `hoi` | 57–64 | Bùng từ sàn che cả hai, tan dần để lộ nhân vật |
| Tàn lửa · `tan` | 52, 53, 54, 64, 65, 66 | Một cụm từ nhát chém, một cụm sau vai |

### Dáng đối thủ

| Khung | Khuôn | Cách ghép |
|---|---|---|
| 1–4 | 001 | Đứng đón vai |
| 5–11 | 002 | Ngả về sau theo lực hất |
| 12–30 | 003 | Nằm ngang trên đe, đầu bên phải |
| 31–37 | 004 | Gập qua vai theo tay tóm |
| 38–40 | 003 | Nằm sau cú quật |
| 41–52 | 002 | Ngả sau khi hông bị giật sang trái |
| 53–60 | 003 | Nằm trong hố, đầu bên phải |
| 61–66 | 005 | Gục sau màn hơi |

### Hiệu ứng bổ sung

| Thư mục | Số khung | Đoạn | Điểm ghép |
|---|---|---|---|
| `bam_keo` | 7 | 41–51 | Nham bám rồi kéo lồi về bên trái · `target_mid` |
| `day_nham` | 18 | 41–51 | Bó sợi từ lõi rìu tới hông địch · `axe_to_target` |
| `bung_nham` | 5 | 52–55 | Va lưỡi rìu và văng tròn · `axe` |
| `quang_nong` | 6 | 15–30 | Hai nhịp ở mỗi mức đỏ, cam và vàng cam · `target_mid` |
| `de_nut` | 4 | 13–37 | Đe nứt lần lượt theo ba nhát gõ · `anvil` |
| `ho_lun` | 4 | 54–61 | Hố lún khi tôi thép · `target_floor` |

Đến khung 13 đổi từ đe đang trồi sang cặp ảnh đe đứng yên trong `da_roi`. Đổi từng cặp theo ba lần đập ở 16, 22 và 28. Quầng nóng nhấp nháy hai ảnh mỗi mức. Chuyển từ đỏ sang cam, rồi vàng cam.

Từ 41 đến hết 51 có 18 nhịp kéo. Hai nhịp dính, hai kéo ngắn, hai vừa, hai dài, ba căng, ba đứt sợi mảnh, bốn co về rìu. Khung 52 chuyển sang bung tròn. Bản bung dọc theo nhát quét được giữ riêng trong `anh_goc/lien_kich/hieu_ung/bung_doc`. Đặt hố lún dưới người ở 54, hơi nước từ 57.

## 4. Ngày Núi Lửa Thức Giấc

Giữ 78 ảnh gốc, dùng 78 tư thế trong 117 nhịp, tổng 9.75 giây.

| Khung | Diễn biến | Âm thanh gợi ý |
|---|---|---|
| 1–12 | Nhịp đập lòng đất. Quỳ gối, áp tay, lắng nghe hai nhịp dưới sàn. Mắt mở ở cuối đoạn. | Hai nhịp trầm ở 6 và 10, ngắt nhạc sau nhịp hai. |
| 13–22 | Vỡ sàn. Đứng lên, nâng rìu quá đầu, giữ rồi bổ xuống ở 21. Mở khoảng trống dưới chân. | Một tiếng đá vỡ rộng dần sang hai phía. |
| 23–38 | Rơi. Cuộn cảnh từ đất đá qua tinh thể xuống sông nham. Cắt xoay, thúc cán rồi nện gót. | Gió rít thấp, âm tinh thể va nhau, ba tiếng va khác chất. |
| 39–50 | Buồng magma. Chìm hẳn ở 41–43. Mặt hồ yên ở 42. Trồi lên chậm, vạt áo và rìu mang thêm lớp nham. | Cắt tiếng gió. Lọc bớt âm cao lúc chìm, tiếng nham sệt kéo nặng khi bước lên. |
| 51–60 | Phun trào. Cắm rìu, vặn cán, khóa hông. Áp lực đẩy cột lên dưới chân cả hai. | Tiếng vặn nặng, tiếng trầm tăng rồi nổ ở 56. |
| 61–70 | Chẻ đôi. Bật khỏi đỉnh cột, xoay rìu. Bổ dọc, chẻ cột thành hai vách và đánh xuyên xuống. | Hạ nền khi tới đỉnh, một tiếng rạn dài sau nhát bổ. |
| 71–79 | Tro nguội. Đáp một gối. Nham đóng đá, tro rơi. Gõ đuôi cán ở 77, quay đi ở 78 và giữ dáng cho tro tan. | Chặn âm sau cú đáp. Chỉ giữ tiếng gõ cán cuối cùng. |

| Khung chạm | Thời điểm (ms) | Đòn | Giữ tổng (ms) | Rung (px) |
|---|---|---|---|---|
| 21 | 2416.7 | Bổ sàn | 250.0 | 10 |
| 28 | 3166.7 | Chém xoay | 166.7 | 6 |
| 32 | 3583.3 | Thúc cán | 166.7 | 5 |
| 36 | 4000.0 | Đạp gót | 166.7 | 7 |
| 56 | 6583.3 | Phun trào | 166.7 | 9 |
| 70 | 8250.0 | Chẻ đôi | 250.0 | 13 |
| 71 | 8500.0 | Đáp đất | 166.7 | 6 |

| Hiệu ứng | Khung đổi ảnh | Điểm đặt |
|---|---|---|
| Nhịp đất · `mach` | 4, 5, 6, 8, 9, 10 | Lan từ bàn tay áp sàn, hai nhịp |
| Sàn sụp · `san` | 18–25 | Gốc ở điểm rìu bổ, kéo cả nền xuống dưới |
| Đá rơi · `vun` | 26, 27, 28, 32, 33, 34 | Theo chân đạp vào vách và cú thúc cán |
| Mặt hồ · `ho` | 39, 40, 42, 44, 47, 50 · giữ giữa các mốc tới 55 | Che chân bằng mép hồ phía trước nhân vật |
| Giọt nham · `giot` | 45–50 | Rơi từ tóc và vai, dừng ở hồ |
| Áp lực · `ap` | 51–56 | Dưới mũi rìu giữa buồng magma |
| Phun trào · `cot` | 56–65 | Dựng dưới chân, theo đỉnh cột |
| Chẻ cột · `che` | 66–73 | Cùng tâm cột, chừa khoảng trống dọc giữa |
| Sóng hai bên · `song` | 69–74 | Chân cột, đổ ra hai bên |
| Đóng đá · `nguoi` | 73–78 · giữ giữa các mốc tới 79 | Phủ nền chân cột, tắt đỏ dần |
| Hơi nóng · `hoi` | 54–56 | Sát mặt dung nham quanh cán |
| Tro rơi · `tro` | 71–79 | Phủ màn hình trước nhân vật |
| Tàn cam · `tan` | 63–65 | Lướt qua vai và lưỡi rìu khi bật nhảy |

### Cận mặt

- Khung 11–12 · Mắt mở, nham phản chiếu trong mắt.
- Khung 45–47 · Nửa mặt trồi lên khỏi hồ.
- Khung 65–67 · Nghiến răng sau lưỡi rìu giữa tro.

### Dáng đối thủ

| Khung | Khuôn | Cách ghép |
|---|---|---|
| 1–20 | 001 | Đứng trên sàn nứt |
| 21–27 | 002 | Ngả khi sàn vỡ |
| 28–31 | 004 | Xoay người sau nhát chém |
| 32–38 | 002 | Ngửa về sau khi rơi |
| 39–50 | 005 | Gục gần hồ |
| 51–55 | 001 | Đứng trên vùng nham dồn áp |
| 56–65 | 002 | Ngả trên đỉnh cột |
| 66–69 | 004 | Bị cuốn xuống theo cột chẻ |
| 70–79 | 005 | Gục giữa hai vách nham, vỏ nguội và rơi |

### Hiệu ứng bổ sung

| Thư mục | Số khung | Đoạn | Điểm ghép |
|---|---|---|---|
| `vo_da_den` | 16 | 70–79 | Nham phủ, hóa đá, đứng yên, nứt rồi rơi · `target_feet` |
| `mep_ho` | 8 | 39–55 | Bốn nhịp sủi rồi bốn gợn quanh chân · `lake` |
| `khi_nong` | 6 | 44–55 | Khí nóng dâng khỏi hồ · `valve` |
| `than_cot` | 6 | 56–65 | Thân nham dâng · `column` |
| `dinh_cot` | 6 | 56–65 | Đỉnh sôi dưới hai người · `column` |
| `giot_da` | 6 | 47–51 | Giọt nham đóng vỏ · `shoulder` |
| `tro_tuyet` | 6 | 71–79 | Tro nguội bay như tuyết · `camera` |
| `khoi_mong` | 6 | 74–79 | Khói mỏng trên người gục · `target_mid` |

Ẩn Cinder dưới mặt hồ trong 41–43. Mép hồ sủi lặp bốn ảnh rồi chuyển qua bốn gợn khi trồi lên. Mặt che đi xuống theo `lake_tick_visible_fraction`. Đặt thân cột ngay dưới đỉnh. Khi cần kéo dài thân cột, ghép dọc và lật xen kẽ theo trục y để hai mép khớp nhau. Ghép mặt sau của đỉnh, hai nhân vật rồi mép trước. Khi tách cột, ưu tiên hai vách từ 66.

Ở 70, chuyển sang khuôn 005. Vỏ có ba khung phủ nham, ba khung nguội, một khung kín, bốn khung nứt, năm khung vỡ. Tro lặp sáu ảnh. Khói lặp bốn ảnh đầu rồi tan qua hai ảnh cuối. Khung kịch bản 79 giữ dáng 078.

## Cuộn lòng đất

Dùng lần lượt đất đá, tinh thể, sông nham và buồng magma. Ghép xa, giữa, hai nhân vật và lớp gần. Hệ số cuộn tương ứng là 0,28, 0,62 và 1,12. Cuộn lên lúc rơi, đổi chiều khi phun. Lặp dọc bằng cách phản chiếu mỗi dải kế tiếp. Chuyển tầng lúc đá, hơi hoặc cột nham che tầm nhìn. Các tranh khác tầng chưa được nối trực tiếp mép trên với mép dưới.

## Lưu ý khi thử trong game

Bản ghép thử dùng kích thước và vị trí mẫu. Các điểm tay, rìu và vùng phản hồi được ước lượng trên tranh. Kiểm tra lại với tầm đánh, tỉ lệ và tư thế của nhân vật đối phương trong game. Nét vẽ và hình khối giữa các khung có thể thay đổi.
