import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { SITE_NAME } from "../consts";
import { getPosts, postUrl } from "../lib/posts";

export async function GET(context: APIContext) {
	const posts = await getPosts();
	return rss({
		title: `Kiến thức | ${SITE_NAME}`,
		description: "Bài viết chăm sóc chó mèo được bác sĩ thú y PetHealth thẩm định.",
		site: context.site ?? "",
		items: posts.map((post) => ({
			title: post.data.title,
			description: post.data.description,
			pubDate: post.data.pubDate,
			categories: [post.data.tag],
			link: postUrl(post),
		})),
		customData: "<language>vi</language>",
	});
}
