# Gumayusi Fan Hub

Trang fan không chính thức về tuyển thủ Gumayusi (Lee Min-hyeong, ADC Hanwha Life Esports).

- Xem trang: https://boolun1211dn-tech.github.io/gumayusi-fan-hub/
- Số liệu: gol.gg, Wikipedia, Inven Global, Sheep Esports (tổng hợp đến 24/11/2026).
- Ảnh tướng: Riot Games Data Dragon. Video: kênh YouTube Hanwha Life Esports.

## Chạy thử trên máy

Cần Node.js 20 trở lên, không phải cài thêm thư viện nào.

```
npm run dev            # mở http://localhost:5173, lưu file là trang tự tải lại
npm run update-stats   # đọc lại số liệu từ gol.gg vào data/stats.json
```

## Sửa ở đâu

| Muốn sửa | File |
|---|---|
| Chữ, bố cục, tin "Mới cập nhật", đội hình 2027 | `index.html` |
| Màu, font, khoảng cách | `css/style.css` |
| Hiệu ứng chuyển động | `css/motion.css`, `js/motion.js` |
| Trận đấu 2026, pentakill, debut, từng năm sự nghiệp | `js/data.js` |
| Chú thích ảnh, ảnh của từng ô, tình trạng 2027 | `js/content.js` (ảnh nằm trong `media/`) |
| Video đầu trang | `js/video.js` |
| Nền đêm, thẻ kính, vòng chỉ số | `css/night.css`, `js/sky.js` (bỏ dòng nạp `night.css` là về giao diện sáng) |
| Video mới, trận tiếp theo | không sửa tay, GitHub tự chạy 3 giờ một lần hoặc `npm run update-official` |
| Chỉ số sự nghiệp, 6 ván gần nhất | không sửa tay, chạy `npm run update-stats` |

Đẩy lên nhánh `main` là GitHub Pages tự cập nhật sau khoảng một phút.

Gumayusi Fan Hub was created under Riot Games' Legal Jibber Jabber policy using assets owned by Riot Games. Riot Games does not endorse or sponsor this project.
