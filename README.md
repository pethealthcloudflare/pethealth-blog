# PetHealth website và blog

Website của Bệnh viện thú y PetHealth: trang chủ, dịch vụ, 23 chi nhánh, blog kiến thức, đặt lịch khám, chính sách và trang 404.

Mã nguồn dựng trên [Astro blog starter của Cloudflare](https://github.com/cloudflare/templates/tree/main/astro-blog-starter-template) (Astro 5, adapter `@astrojs/cloudflare`), chạy trên Cloudflare Workers. Có sẵn RSS (`/rss.xml`) và sitemap (`/sitemap-index.xml`).

## Chạy thử trên máy

Cần Node.js 22 trở lên.

```
npm install
npm run dev       # xem trước tại http://localhost:4321
npm run build     # dựng site vào dist/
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

- Bắt buộc: `title`, `description`, `pubDate`, `tag`. Không bắt buộc: `heroImage`, `reviewer`, `updatedDate`, `source`.
- Thêm `draft: true` để giữ bài ở dạng nháp, chưa hiện lên site.
- Giá trị có dấu hai chấm hoặc dấu hỏi thì để trong ngoặc kép như ví dụ.
- Muốn chèn thành phần đặc biệt vào bài thì dùng file `.mdx`.

## Sửa nội dung khác

- **Chi nhánh, hotline:** `src/data/branches.json`. Số chi nhánh, footer, danh sách đặt lịch và bộ lọc chi nhánh tự cập nhật theo file này.
- **Dịch vụ:** `src/data/services.ts`. **Câu hỏi thường gặp:** `src/data/faq.ts`.
- **Giao diện:** `src/styles/global.css`, `src/components/`, `src/layouts/Base.astro`. **Các trang:** `src/pages/`.
- **Địa chỉ website:** `SITE_URL` trong `astro.config.mjs`, dùng cho link chuẩn, ảnh chia sẻ, RSS và sitemap. Đổi khi gắn tên miền riêng.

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
