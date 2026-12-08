import data from "./data/branches.json";

export const SITE_NAME = "Bệnh viện thú y PetHealth";
export const GRAB_LINK = "https://www.pethealth.com.vn/pethealthgrabpet29k";
export const DEFAULT_OG_IMAGE = "/static/img/og-23-chi-nhanh.png";

export type Branch = { name: string; address: string; city: string; phone: string };
export type Region = { id: string; name: string; branches: Branch[] };

export const HOTLINE: string = data.hotline;
export const REGIONS: Region[] = data.regions;
export const BRANCH_COUNT = REGIONS.reduce((n, r) => n + r.branches.length, 0);
export const REGION_COUNT: Record<string, number> = Object.fromEntries(REGIONS.map((r) => [r.id, r.branches.length]));

export const NAV = [
	{ href: "/", label: "Trang chủ" },
	{ href: "/dich-vu/", label: "Dịch vụ" },
	{ href: "/chi-nhanh/", label: "Chi nhánh" },
	{ href: "/kien-thuc/", label: "Kiến thức" },
];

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
