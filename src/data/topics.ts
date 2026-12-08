/** Article topics. `tag` must match the `tag` field in the article frontmatter exactly. */
export type Tone = "green" | "yellow" | "red" | "blue";
export type Topic = { tag: string; slug: string; tone: Tone; icon: string; blurb: string };

export const TOPICS: Topic[] = [
	{ tag: "Tiêu hóa", slug: "tieu-hoa", tone: "green", icon: "ph-bowl-food", blurb: "Nôn, tiêu chảy, khi nào cần đi khám" },
	{ tag: "Chó con", slug: "cho-con", tone: "yellow", icon: "ph-dog", blurb: "Parvo, sổ tiêm, chăm chó con mùa lạnh" },
	{ tag: "Sơ cứu tại nhà", slug: "so-cuu-tai-nha", tone: "red", icon: "ph-first-aid-kit", blurb: "Những việc không nên tự làm ở nhà" },
	{ tag: "Lưu trú", slug: "luu-tru", tone: "blue", icon: "ph-house-line", blurb: "Gửi chó mèo dịp Tết, cần mang gì" },
];

/** A tag without its own entry above still gets a color and an icon. */
export function topicOf(tag: string): Topic {
	return TOPICS.find((t) => t.tag === tag) ?? { tag, slug: "", tone: "green", icon: "ph-paw-print", blurb: "" };
}
