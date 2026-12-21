# Đưa game lên Cloudflare (miễn phí)

Code đã sẵn sàng trên nhánh `main`. Bạn chỉ cần làm một lần các bước dưới đây, khoảng 10 phút.
Sau đó mỗi lần code mới được đẩy lên `main`, Cloudflare tự cập nhật game (mất khoảng 3–5 phút).

Render vẫn chạy song song như cũ. Khi đã chơi thử trên Cloudflare thấy ổn, bạn có thể tắt Render.

## Bước 1. Tạo tài khoản Cloudflare
1. Vào https://dash.cloudflare.com/sign-up , đăng ký bằng email (không cần thẻ ngân hàng).
2. Mở email, bấm link xác nhận.

## Bước 2. Nối với GitHub và đưa game lên
1. Trong trang Cloudflare, bên trái chọn **Compute** → **Workers & Pages** (có nơi ghi là **Workers & Pages** ngay ở menu).
2. Bấm **Create** (Tạo) → chọn **Import a repository** (Nhập kho từ Git).
3. Bấm **Connect GitHub**, đăng nhập GitHub, cho phép Cloudflare đọc kho `vocab-battle-test-1`.
4. Chọn kho `nang99ten-create/vocab-battle-test-1`, rồi điền:
   - **Project name**: `vocab-battle` (phải đúng tên này, trùng với file `wrangler.jsonc`)
   - **Build command**: để trống
   - **Deploy command**: `npx wrangler deploy` (thường đã điền sẵn)
   - **Root directory / Path**: để trống (hoặc `/`)
   - **Production branch**: `main`
5. Nếu Cloudflare hỏi chọn tên miền phụ `workers.dev`, gõ một tên bạn thích (ví dụ tên của bạn).
6. Bấm **Deploy**. Lần đầu mất khoảng 5 phút vì phải tải hơn 6.700 ảnh và âm thanh.

Xong, game có địa chỉ dạng: `https://vocab-battle.<tên-bạn-chọn>.workers.dev`

## Bước 3 (nên làm). Tắt bản nháp cho các nhánh khác
Vào Worker `vocab-battle` → **Settings** → **Build** → **Branch control**:
bỏ chọn **Builds for non-production branches**. Như vậy chỉ nhánh `main` mới tốn lượt build (miễn phí 3.000 phút mỗi tháng).

## Chơi thử
Mở địa chỉ trên ở hai máy (hoặc hai cửa sổ), một máy **Tạo phòng**, máy kia nhập mã vào phòng rồi đấu.

## Giới hạn của gói miễn phí (thừa cho một lớp học)
- Ảnh, âm thanh, trang game: tải bao nhiêu cũng miễn phí.
- Máy chủ trận đấu: 100.000 lượt mỗi ngày (mỗi lần vào game là 1 lượt, tin nhắn trong trận tính 1/20 lượt).
- Thời gian máy chủ phòng đấu chạy: khoảng 28 giờ cộng dồn mỗi ngày. Người chơi để máy không quá 30 phút ngoài trận thì máy chủ tự ngắt để tiết kiệm, bấm vào màn hình là nối lại.
- Lỡ vượt giới hạn thì phải chờ đến 7 giờ sáng hôm sau (giờ Việt Nam).

## Các file liên quan (để Claude sau này biết)
| File | Việc |
|---|---|
| `game.js` | Luật trận đấu, dùng chung cho `server.js` (Render, máy) và Cloudflare |
| `worker/index.js` | Máy chủ trên Cloudflare: một Durable Object giữ mọi phòng đấu, nói chuyện bằng WebSocket |
| `public/net.js` | Phía trình duyệt trên Cloudflare: thay socket.io, game gọi `S.on` / `S.emit` như cũ |
| `tools/build_cf.js` | Wrangler tự chạy trước khi đưa lên: gom ảnh và trang vào `dist/`, gói từ vựng `data/` |
| `wrangler.jsonc` | Cấu hình Cloudflare |

Chạy thử trên máy: `npx wrangler dev` rồi mở http://localhost:8787 .
Thêm file từ vựng: bỏ vào `data/` rồi đẩy lên `main` như cũ, Cloudflare tự gói lại.
