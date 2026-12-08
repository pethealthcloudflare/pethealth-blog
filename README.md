# PetHealth website và blog

Website của Bệnh viện thú y PetHealth: trang chủ, dịch vụ, 23 chi nhánh, blog kiến thức, đặt lịch khám, chính sách và trang 404.

Mã nguồn dựng trên [Astro blog starter của Cloudflare](https://github.com/cloudflare/templates/tree/main/astro-blog-starter-template) (Astro 5, adapter `@astrojs/cloudflare`), chạy trên Cloudflare Workers. Có sẵn RSS (`/rss.xml`) và sitemap (`/sitemap-index.xml`).

## Chạy thử trên máy

Cần Node.js 22 trở lên.

```
npm install
npm run dev       # xem trước tại http://localhost:4321
npm run build     # dựng site vào dist/
npm run check     # dựng site, kiểm tra TypeScript và chạy thử bước deploy
npm run preview   # dựng rồi chạy thử đúng như trên Cloudflare
```

## Viết bài mới

Mỗi bài là một file Markdown trong `src/content/blog/`. Tên file thành đường dẫn: `cho-con-bi-ho.md` hiện ở `/kien-thuc/cho-con-bi-ho/`. Ảnh bìa đặt vào `public/static/img/blog/`.

```
---
title: "Chó con bị ho: khi nào cần đi khám?"
description: "Một hai câu tóm tắt, hiện trên thẻ bài viết và khi chia sẻ."
pubDate: 2026-12-20
tag: "Hô hấp"
heroImage: "/static/img/blog/cho-con-bi-ho.png"
reviewer: "BS.TY Bùi Thị Phượng Liên (bác sĩ chuyên khoa)"
---
Đoạn mở đầu.

## Một tiêu đề nhỏ

- một ý
- một ý khác

> Ô ghi chú màu vàng
```

- Bắt buộc: `title`, `description`, `pubDate`, `tag`. Không bắt buộc: `heroImage`, `reviewer`, `updatedDate`, `source`, `featured`.
- Thêm `featured: true` để bài lên ô "Bài nổi bật" ở đầu trang chủ. Nhiều bài cùng bật thì lấy bài mới nhất trong số đó, không bài nào bật thì lấy bài mới nhất.
- Thêm `draft: true` để giữ bài ở dạng nháp, chưa hiện lên site.
- Giá trị có dấu hai chấm hoặc dấu hỏi thì để trong ngoặc kép như ví dụ.
- Muốn chèn thành phần đặc biệt vào bài thì dùng file `.mdx`.

### Ảnh bìa

- Ảnh bìa dọc tỉ lệ 4:5. Đặt thêm một bản `.webp` cùng tên, cỡ 720x900, cạnh file PNG (ví dụ `cho-con-bi-ho.webp` cạnh `cho-con-bi-ho.png`). Site tự dùng bản webp nhẹ hơn để hiển thị, còn file PNG giữ làm ảnh khi chia sẻ lên Facebook hay Zalo.
- Không có bản webp thì site dùng thẳng file PNG, vẫn chạy bình thường.

### Chủ đề

Chủ đề lấy từ trường `tag`. Màu, biểu tượng và đường dẫn lọc của từng chủ đề nằm ở `src/data/topics.ts`. Một `tag` mới chưa có trong file này vẫn hiện được, chỉ dùng màu xanh và biểu tượng bàn chân mặc định.

## Sửa nội dung khác

- **Chi nhánh, hotline:** `src/data/branches.json`. Số chi nhánh, footer, danh sách đặt lịch và bộ lọc chi nhánh tự cập nhật theo file này.
- **Dịch vụ:** `src/data/services.ts`. **Câu hỏi thường gặp:** `src/data/faq.ts`.
- **Mạng xã hội:** `SOCIAL` trong `src/consts.ts` (Facebook, TikTok, pethealth.vn). Hiện ở footer và trong dữ liệu có cấu trúc cho Google.
- **Logo:** `public/static/img/logo-pethealth-{96,192,384}.png`, khai báo ở `LOGO` trong `src/consts.ts`. Biểu tượng tab là `public/favicon-64.png` và `public/apple-touch-icon.png`.
- **Giao diện:** `src/styles/global.css`, `src/components/`, `src/layouts/Base.astro`, `src/scripts/main.js`. **Các trang:** `src/pages/`.
- **Địa chỉ website:** `SITE_URL` trong `astro.config.mjs`, dùng cho link chuẩn, ảnh chia sẻ, RSS và sitemap. Đổi khi gắn tên miền riêng.

## Phông chữ

- Tiêu đề và chữ nhấn dùng iCiel Cadena, file `public/fonts/icielcadena.woff2`. Đây là phông thương mại của Latinotype, cần giấy phép dùng trên web trước khi chạy chính thức.
- Nội dung dùng SF Pro theo phông hệ thống: máy Apple hiện đúng SF Pro, máy khác dùng Be Vietnam Pro (tải từ Google Fonts). SF Pro không được phép nhúng vào website nên site không kèm file của nó.
- Đổi phông ở `--font-display` và `--font-body` đầu file `src/styles/global.css`.

## Giao diện sáng và tối

- Mặc định tự đổi theo giờ trên máy người xem: sáng từ 06:00, tối từ 18:00.
- Nút ở góc trên bên phải đổi tạm sang giao diện kia đến mốc giờ kế tiếp, sau đó lại tự động.
- Mục "Giao diện" ở footer cho chọn Tự động, cố định Sáng hoặc cố định Tối. Lựa chọn lưu trong trình duyệt của người xem.
- Xem thử theo giờ: thêm `?gio=20` vào cuối đường dẫn để xem như lúc 20:00, `?gio=off` để quay về giờ thật.

## Lưu ảnh ở đâu

Ảnh hiện nằm trong repo ở `public/static/img/` và đi cùng mỗi lần deploy, hợp với số ảnh của một blog. Giới hạn của Cloudflare Workers là 20.000 file và 25 MiB mỗi file. Khi ảnh nhiều lên (album, video ngắn) thì chuyển sang Cloudflare R2 gắn tên miền riêng, xem [bảng giá R2](https://developers.cloudflare.com/r2/pricing/) và [giới hạn Workers](https://developers.cloudflare.com/workers/platform/limits/).

## Đưa lên Cloudflare

Site đang chạy tại https://pethealth-blog.pethealth-blog.workers.dev (Worker `pethealth-blog`, tên miền miễn phí của Cloudflare).

Cách 1, từ máy: `npx wrangler login` một lần, sau đó mỗi lần cập nhật chạy `npm run deploy` (lệnh này tự dựng lại site rồi mới đẩy lên).

Cách 2, tự động mỗi lần có commit: trong Cloudflare vào Workers & Pages, mở Worker `pethealth-blog`, Settings, Build, Connect repository và chọn repo này. Build command `npm run build`, deploy command `npx wrangler deploy`.

## Gắn tên miền riêng

1. Đưa tên miền vào Cloudflare (Add a domain, đổi nameserver theo hướng dẫn).
2. Mở Worker `pethealth-blog`, Settings, Domains & Routes, Add, Custom domain, nhập tên miền.
3. Sửa `SITE_URL` trong `astro.config.mjs` thành tên miền mới rồi deploy lại.

## Trang đặt lịch

Biểu mẫu đặt lịch không gửi hay lưu gì. Nó soạn nội dung ngay trong trình duyệt và đưa nút gọi đúng chi nhánh đã chọn, nên không cần máy chủ hay cơ sở dữ liệu.
