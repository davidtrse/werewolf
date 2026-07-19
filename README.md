# 🐺 Ma Sói — Trợ lý Quản trò

Webapp hỗ trợ quản trò (MC) dẫn dắt ván Ma Sói (Werewolf) chơi offline: chia vai linh hoạt ngay trong Đêm 1, dẫn dắt qua từng đêm/ngày với engine tự tính toán kết quả, và tạo chuyện kể tổng kết cuối ván. Chạy hoàn toàn trên trình duyệt, không cần server — dữ liệu lưu trên máy quản trò (localStorage), dùng được cả khi không có mạng sau lần tải đầu (PWA).

**Link chơi:** https://davidtrse.github.io/werewolf/

## Tính năng

- **Quản lý vai trò**: bộ vai mặc định (Sói, Sói Chúa, Sói Trắng, Dân làng, Tiên tri, Bảo vệ, Phù thủy, Thợ săn, Cupid, Bán Sói/Người bị nguyền, Gái điếm, Lực Sỹ, Con Bệnh, Trưởng Làng, Cô Bé Tí Hí, Già Làng) — sửa/thêm/xoá tuỳ ý.
- **Đêm 1** gộp "gán vai" và "hành động" vào một lần thức dậy cho mỗi vai, không cần đánh thức từng người hai lần.
- **Engine đêm/ngày** tự tính chết/sống: bảo vệ, cứu/độc của phù thủy, Sói Chúa hoá Sói, Người bị nguyền, chết theo người yêu (Cupid), Thợ săn bắn trả, Lực Sỹ chết trễ 1 đêm, Con Bệnh phong ấn Sói, Cô Bé Tí Hí bị phát hiện, Già Làng miễn nhiễm 1 lần...
- **Tra cứu vai trò nhanh** ngay trong lúc chơi, không cần thoát màn hình hiện tại.
- **Dừng ván** bất kỳ lúc nào và xem lại tổng kết.
- **Kể chuyện cuối ván** tự sinh theo mẫu câu, không cần mạng.

## Phát triển

```bash
npm install
npm run dev      # chạy dev server
npm run build    # build production vào dist/
```

## Deploy

Đẩy lên nhánh `main` sẽ tự động build và deploy qua GitHub Actions (`.github/workflows/deploy.yml`) lên GitHub Pages. Cần bật **Settings → Pages → Source: GitHub Actions** một lần cho repo.
