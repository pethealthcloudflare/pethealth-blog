// Làm ảnh bìa cho một bài viết từ ảnh gốc (chưa chỉnh sửa).
//
//   node scripts/anh-bia.mjs <slug> <ảnh gốc> [ảnh gốc thứ hai] [--y=0.5]
//
// Một ảnh: cắt ngang 4:3. Hai ảnh: ghép đôi cạnh nhau, ví dụ một chó một mèo.
// --y chọn phần giữ lại theo chiều dọc: 0 là mép trên, 1 là mép dưới.
// Ra ba file trong public/static/img/blog/:
//   <slug>.jpg           1200x900, ghi vào heroImage của bài
//   <slug>.webp          1200x900, bản nhẹ để hiển thị
//   <slug>-chia-se.jpg   1200x630, có khung và logo, dùng khi chia sẻ lên Facebook, Zalo
import sharp from "sharp";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const args = process.argv.slice(2);
const focus = Number((args.find((a) => a.startsWith("--y=")) ?? "--y=0.5").slice(4));
const [slug, ...photos] = args.filter((a) => !a.startsWith("--"));
if (!slug || photos.length < 1 || photos.length > 2 || !(focus >= 0 && focus <= 1)) {
	console.error("Cách dùng: node scripts/anh-bia.mjs <slug> <ảnh gốc> [ảnh gốc thứ hai] [--y=0.5]");
	process.exit(1);
}

const OUT = join("public", "static", "img", "blog");
const LOGO = join("public", "static", "img", "logo-pethealth-384.png");
const W = 1200;
const H = 900;
const GUTTER = 12;

/** Crop a photo to w x h, keeping the part at `focus` vertically and the center horizontally. */
async function crop(file, w, h) {
	const upright = await sharp(file).rotate().toBuffer({ resolveWithObject: true });
	const { width, height } = upright.info;
	let cw = width;
	let ch = Math.round((width * h) / w);
	if (ch > height) {
		ch = height;
		cw = Math.round((height * w) / h);
	}
	const left = Math.round((width - cw) / 2);
	const top = Math.round((height - ch) * focus);
	return sharp(upright.data).extract({ left, top, width: cw, height: ch }).resize(w, h).toBuffer();
}

async function cover() {
	if (photos.length === 1) return crop(photos[0], W, H);
	const half = (W - GUTTER) / 2;
	const [a, b] = await Promise.all(photos.map((p) => crop(p, half, H)));
	return sharp({ create: { width: W, height: H, channels: 3, background: "#ffffff" } })
		.composite([
			{ input: a, left: 0, top: 0 },
			{ input: b, left: half + GUTTER, top: 0 },
		])
		.png()
		.toBuffer();
}

/** Share image: the photo in a green frame with rounded corners and the logo on a white disc. */
async function share(photo) {
	const SW = 1200;
	const SH = 630;
	const PAD = 32;
	const pw = SW - PAD * 2;
	const ph = SH - PAD * 2;
	const mask = Buffer.from(`<svg width="${pw}" height="${ph}"><rect width="${pw}" height="${ph}" rx="24" ry="24"/></svg>`);
	const inner = await sharp(photo)
		.resize(pw, ph, { fit: "cover", position: "centre" })
		.composite([{ input: mask, blend: "dest-in" }])
		.png()
		.toBuffer();
	const D = 128;
	const disc = Buffer.from(`<svg width="${D}" height="${D}"><circle cx="${D / 2}" cy="${D / 2}" r="${D / 2}" fill="#ffffff"/></svg>`);
	const logo = await sharp(LOGO).resize(D - 16, D - 16).toBuffer();
	const x = SW - PAD - 24 - D;
	const y = SH - PAD - 24 - D;
	return sharp({ create: { width: SW, height: SH, channels: 3, background: "#186418" } })
		.composite([
			{ input: inner, left: PAD, top: PAD },
			{ input: disc, left: x, top: y },
			{ input: logo, left: x + 8, top: y + 8 },
		])
		.jpeg({ quality: 84, mozjpeg: true })
		.toBuffer();
}

mkdirSync(OUT, { recursive: true });
const photo = await cover();
await sharp(photo).jpeg({ quality: 82, mozjpeg: true }).toFile(join(OUT, `${slug}.jpg`));
await sharp(photo).webp({ quality: 78 }).toFile(join(OUT, `${slug}.webp`));
await sharp(await share(photo)).toFile(join(OUT, `${slug}-chia-se.jpg`));
console.log(`Đã tạo ${slug}.jpg, ${slug}.webp, ${slug}-chia-se.jpg. Nhớ đặt heroImage: "/static/img/blog/${slug}.jpg"`);
