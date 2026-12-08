import data from "./data/branches.json";

export const SITE_NAME = "Bệnh viện thú y PetHealth";
export const GRAB_LINK = "https://www.pethealth.com.vn/pethealthgrabpet29k";
export const DEFAULT_OG_IMAGE = "/static/img/og-23-chi-nhanh.png";
export const LOGO = {
	small: "/static/img/logo-pethealth-96.png",
	medium: "/static/img/logo-pethealth-192.png",
	large: "/static/img/logo-pethealth-384.png",
};

/** Official PetHealth channels, shown in the footer and listed as sameAs in structured data. */
export const SOCIAL = [
	{ href: "https://www.facebook.com/pethealth.fb/", label: "Facebook", icon: "ph-facebook-logo" },
	{ href: "https://www.tiktok.com/@benhvienthuypethealth.vn", label: "TikTok", icon: "ph-tiktok-logo" },
	{ href: "https://pethealth.vn/", label: "pethealth.vn", icon: "ph-globe-simple" },
];

export type Branch = { name: string; address: string; city: string; phone: string };
export type Region = { id: string; name: string; branches: Branch[] };

export const HOTLINE: string = data.hotline;
export const REGIONS: Region[] = data.regions;
export const BRANCH_COUNT = REGIONS.reduce((n, r) => n + r.branches.length, 0);
export const REGION_COUNT: Record<string, number> = Object.fromEntries(REGIONS.map((r) => [r.id, r.branches.length]));

export const NAV = [
	{ href: "/", label: "Trang chủ" },
	{ href: "/kien-thuc/", label: "Kiến thức" },
	{ href: "/dich-vu/", label: "Dịch vụ" },
	{ href: "/chi-nhanh/", label: "Chi nhánh" },
];

/** How each region reads in the middle of a sentence ("10 ở Hà Nội, 9 ở các tỉnh phía Bắc"). */
const REGION_IN_SENTENCE: Record<string, string> = { "cac-tinh": "các tỉnh phía Bắc" };

/** "10 ở Hà Nội, 9 ở các tỉnh phía Bắc, 4 ở TP.HCM", always in step with branches.json. */
export const BRANCH_SPLIT = REGIONS.map((r) => `${r.branches.length} ở ${REGION_IN_SENTENCE[r.id] ?? r.name}`).join(", ");

export function tel(phone: string): string {
	return "tel:" + phone.replace(/\D/g, "");
}

export const HOTLINE_TEL = tel(HOTLINE);

export function mapsUrl(b: Branch): string {
	return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(`PetHealth ${b.address}, ${b.city}`);
}

export function slugify(s: string): string {
	return s
		.replace(/đ/g, "d")
		.replace(/Đ/g, "D")
		.normalize("NFD")
		.replace(/\p{Mn}/gu, "")
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "");
}

/** dd/mm/yyyy, read in UTC so the date in the file never shifts by a day. */
export function vnDate(d: Date): string {
	const p = (n: number) => String(n).padStart(2, "0");
	return `${p(d.getUTCDate())}/${p(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`;
}

/** JSON for a <script type="application/ld+json"> tag, safe against a stray "</script>". */
export function jsonLd(value: unknown): string {
	return JSON.stringify(value).replace(/</g, "\\u003c");
}
