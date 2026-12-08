// @ts-check
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import cloudflare from "@astrojs/cloudflare";

// Public address of the site, used for canonical links, og:image, RSS and the sitemap.
// Free Cloudflare address for now. When a custom domain is attached, change it here and redeploy.
const SITE_URL = "https://pethealth-blog.pethealth-blog.workers.dev";

// https://astro.build/config
export default defineConfig({
	site: SITE_URL,
	integrations: [mdx(), sitemap()],
	adapter: cloudflare({
		platformProxy: {
			enabled: true,
		},
	}),
});
