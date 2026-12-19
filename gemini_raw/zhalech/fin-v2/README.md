# Zhalech – đòn kết liễu HẮC NHẬT PHÁN QUYẾT (48 khung thân + 48 khung hiệu ứng)

- `Zhalech-KL-*.webp`: 8 tấm thân 1536×768, lưới 3×2 (ô 512×384), khung 01–48 theo tên tệp.
- `Hac-Nhat-FX-*.webp`: hiệu ứng; tấm 3 ô 512×512 hoặc ảnh đơn 1920×960 (khung 34–42).
  Mọi ảnh hiệu ứng đặt tâm đối thủ ở giữa ô.

Dựng lại: `python3 tools/build_zhalech_fin2.py` → `public/sprites/zhalech/f01..f48`,
`fx/ffx01..ffx48`, cập nhật `public/zhdata.js`.
