import { getCollection, type CollectionEntry } from "astro:content";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { slugify } from "../consts";
import { TOPICS, topicOf, type Topic } from "../data/topics";

export type Post = CollectionEntry<"blog">;

/** Published articles, newest first. Files with `draft: true` stay off the site. */
export async function getPosts(): Promise<Post[]> {
	const posts = await getCollection("blog", ({ data }) => !data.draft);
	return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export function postUrl(post: Post): string {
	return `/kien-thuc/${post.id}/`;
}

/** The article marked `featured: true`, or the newest one when none is marked. */
export function featuredPost(posts: Post[]): Post | undefined {
	return posts.find((p) => p.data.featured) ?? posts[0];
}

/** Body text without Markdown marks, for word counts and search. */
function plainBody(post: Post): string {
	return (post.body ?? "")
		.replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
		.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
		.replace(/[#>*_`|]/g, " ");
}

/** Reading time at about 200 words a minute, never under 1 minute. */
export function readMinutes(post: Post): number {
	const words = plainBody(post).split(/\s+/).filter(Boolean).length;
	return Math.max(1, Math.round(words / 200));
}

/**
 * Same folding as the search box in main.js: lower case, no Vietnamese marks, "đ" as "d",
 * anything else that is not a letter or digit becomes a space.
 */
export function fold(s: string): string {
	return s
		.toLowerCase()
		.normalize("NFD")
		.replace(/[̀-ͯ]/g, "")
		.replace(/đ/g, "d")
		.replace(/[^a-z0-9]+/g, " ")
		.trim();
}

/** Folded title, summary, topic and body: what the search box matches against. */
export function searchIndex(post: Post): string {
	return fold([post.data.title, post.data.description, post.data.tag, plainBody(post)].join(" "));
}

/** A .webp next to the cover file (same name) is served first to browsers that support it. */
export function coverWebp(src?: string): string | undefined {
	if (!src || !/\.(png|jpe?g)$/i.test(src)) return undefined;
	const webp = src.replace(/\.(png|jpe?g)$/i, ".webp");
	return existsSync(join(process.cwd(), "public", webp)) ? webp : undefined;
}

/** The framed 1200x630 picture made by scripts/anh-bia.mjs (`<name>-chia-se.jpg`), used when the post is shared. */
export function shareImage(src?: string): string | undefined {
	if (!src) return undefined;
	const share = src.replace(/\.(png|jpe?g|webp)$/i, "-chia-se.jpg");
	return share !== src && existsSync(join(process.cwd(), "public", share)) ? share : undefined;
}

export type TopicCount = Topic & { count: number };

/** Topics that have at least one article, in the order of TOPICS, then any other tags by name. */
export function topicCounts(posts: Post[]): TopicCount[] {
	const counts = new Map<string, number>();
	for (const p of posts) counts.set(p.data.tag, (counts.get(p.data.tag) ?? 0) + 1);
	const known = TOPICS.filter((t) => counts.has(t.tag));
	const others = [...counts.keys()]
		.filter((tag) => !TOPICS.some((t) => t.tag === tag))
		.sort((a, b) => a.localeCompare(b, "vi"))
		.map((tag) => ({ ...topicOf(tag), slug: slugify(tag) }));
	return [...known, ...others].map((t) => ({ ...t, count: counts.get(t.tag) ?? 0 }));
}
