# PetHealth website

Static website for Bệnh viện thú y PetHealth: home page, services, 23 branches, health articles, booking page, policy page and 404.

## Build

```
python build.py
```

Needs Python 3.9 or newer, standard library only. The script reads `src/` and writes the finished site to `site/`.

## Edit content

- **Branches, hotline:** `src/branches.json`. Rebuild and every page updates (branch count, footer, booking dropdown, branch finder).
- **Add an article:** drop a new file into `src/posts/<slug>.md` and its cover image into `src/static/img/blog/`. Header format:

```
title: Article title
date: 2026-12-20
tag: Tiêm phòng
image: file-name.png
excerpt: One or two sentences shown on the card
reviewer: BS.TY Bùi Thị Phượng Liên (bác sĩ chuyên khoa)
source: where the approved text came from
---
Body. Blank line between paragraphs.
## A heading
- a list item
> a note box
```

- **Services, FAQ:** the `SERVICES` and `FAQ` lists near the top of `build.py`.
- **Domain:** change `SITE_URL` in `build.py` once the real domain is set.

## Deploy on Cloudflare Pages

Connect this repo in Cloudflare Pages, leave the build command empty, set the output directory to `site`. Commit `site/` after each rebuild.

## Booking page

The booking form does not send or store anything. It composes the message in the browser and gives a call button for the chosen branch, so no server or database is needed.
