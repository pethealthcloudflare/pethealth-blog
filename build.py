"""Build the PetHealth static website into ./site.

Usage:  python build.py
Input:  src/branches.json, src/posts/*.md, src/static/*
Output: site/ (upload as is to Cloudflare Pages, no build step needed)

A post file is a small header (key: value lines), a line with ---, then the body:
paragraphs separated by blank lines, "## " for a heading, "- " for list items, "> " for a note box.
Standard library only.
"""
from __future__ import annotations

import html
import json
import re
import shutil
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"
OUT = ROOT / "site"

# Public address of the site, used for canonical links, og:image and the sitemap.
# Change it once the real domain is pointed at Cloudflare Pages.
SITE_URL = "https://pethealth-blog.pages.dev"
SITE_NAME = "Bệnh viện thú y PetHealth"
GRAB_LINK = "https://www.pethealth.com.vn/pethealthgrabpet29k"

DATA = json.loads((SRC / "branches.json").read_text(encoding="utf-8"))
HOTLINE = DATA["hotline"]
HOTLINE_TEL = "tel:" + re.sub(r"\D", "", HOTLINE)
BRANCH_COUNT = sum(len(r["branches"]) for r in DATA["regions"])
REGION_COUNT = {r["id"]: len(r["branches"]) for r in DATA["regions"]}

e = html.escape


def tel(phone: str) -> str:
    return "tel:" + re.sub(r"\D", "", phone)


def maps(b: dict) -> str:
    from urllib.parse import quote
    return "https://www.google.com/maps/search/?api=1&query=" + quote(f"PetHealth {b['address']}, {b['city']}")


def slugify(s: str) -> str:
    import unicodedata
    s = unicodedata.normalize("NFD", s.replace("đ", "d").replace("Đ", "D"))
    s = "".join(c for c in s if unicodedata.category(c) != "Mn").lower()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


# ---------- posts ----------

def parse_post(path: Path) -> dict:
    raw = path.read_text(encoding="utf-8-sig")
    head, _, body = raw.partition("\n---\n")
    meta = {}
    for line in head.splitlines():
        if ":" in line:
            k, v = line.split(":", 1)
            meta[k.strip()] = v.strip()
    meta["slug"] = path.stem
    meta["date_obj"] = date.fromisoformat(meta["date"])
    meta["html"] = md_to_html(body)
    return meta


def md_to_html(body: str) -> str:
    out = []
    for block in re.split(r"\n\s*\n", body.strip()):
        lines = [ln.rstrip() for ln in block.splitlines() if ln.strip()]
        if not lines:
            continue
        if lines[0].startswith("## "):
            out.append(f"<h2>{e(lines[0][3:])}</h2>")
            lines = lines[1:]
            if not lines:
                continue
        if all(ln.startswith("- ") for ln in lines):
            out.append("<ul>" + "".join(f"<li>{e(ln[2:])}</li>" for ln in lines) + "</ul>")
        elif all(ln.startswith("> ") for ln in lines):
            out.append("<blockquote>" + e(" ".join(ln[2:] for ln in lines)) + "</blockquote>")
        else:
            out.append("<p>" + e(" ".join(lines)) + "</p>")
    return "\n".join(out)


POSTS = sorted((parse_post(p) for p in (SRC / "posts").glob("*.md")), key=lambda p: p["date_obj"], reverse=True)


def vn_date(d: date) -> str:
    return d.strftime("%d/%m/%Y")


# ---------- layout ----------

LOGO = """<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="32" fill="#2d6a3a"/>
<ellipse cx="32" cy="40" rx="11" ry="9" fill="#fff"/><circle cx="19" cy="27" r="5" fill="#fff"/><circle cx="27" cy="19" r="5" fill="#fff"/>
<circle cx="37" cy="19" r="5" fill="#fff"/><circle cx="45" cy="27" r="5" fill="#fff"/></svg>"""

NAV = [("/", "Trang chủ"), ("/dich-vu/", "Dịch vụ"), ("/chi-nhanh/", "Chi nhánh"), ("/kien-thuc/", "Kiến thức")]


def nav_html(current: str) -> str:
    def cur(href):
        return ' aria-current="page"' if href == current else ""
    desk = "".join(f'<li><a class="title-4" href="{h}"{cur(h)}>{e(t)}</a></li>' for h, t in NAV)
    mob = "".join(f'<a class="heading-4" href="{h}"{cur(h)}>{e(t)}</a>' for h, t in NAV + [("/dat-lich/", "Đặt lịch khám")])
    return f"""<a class="skip-link body-4" href="#main">Bỏ qua, đến nội dung chính</a>
<div class="nav-wrap"><nav class="nav" aria-label="Điều hướng chính">
  <a class="brand title-2" href="/" aria-label="PetHealth, về trang chủ">{LOGO}<span>PetHealth</span></a>
  <ul class="nav-links">{desk}</ul>
  <a class="btn btn--primary button-sm" href="/dat-lich/"{cur('/dat-lich/')}>Đặt lịch khám</a>
  <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-menu" aria-label="Mở menu"><span></span><span></span></button>
</nav></div>
<div class="mobile-menu" id="mobile-menu" aria-hidden="true">{mob}
  <a class="btn btn--primary btn--lg button-md" href="{HOTLINE_TEL}"><i class="ph ph-phone-call"></i>Gọi {HOTLINE}</a>
</div>"""


def footer_html() -> str:
    regions = "".join(f'<li><a href="/chi-nhanh/#{r["id"]}">{e(r["name"])} ({len(r["branches"])})</a></li>' for r in DATA["regions"])
    return f"""<footer class="footer"><div class="container">
  <div class="footer-grid">
    <div style="display:flex;flex-direction:column;gap:12px">
      <a class="brand title-2" href="/">{LOGO}<span>PetHealth</span></a>
      <p class="body-6 muted">Bệnh viện thú y với {BRANCH_COUNT} chi nhánh tại Hà Nội, các tỉnh phía Bắc và TP.HCM.</p>
      <a class="text-link body-1" href="{HOTLINE_TEL}"><i class="ph ph-phone"></i>Hotline {HOTLINE}</a>
    </div>
    <div><p class="caption-3 muted" style="margin-bottom:12px">Chi nhánh</p><ul class="body-6">{regions}</ul></div>
    <div><p class="caption-3 muted" style="margin-bottom:12px">Trang</p><ul class="body-6">
      <li><a href="/dich-vu/">Dịch vụ</a></li><li><a href="/kien-thuc/">Kiến thức chăm sóc</a></li>
      <li><a href="/dat-lich/">Đặt lịch khám</a></li><li><a href="/chinh-sach/">Chính sách bảo mật và điều khoản</a></li></ul></div>
  </div>
  <div class="footer-bottom caption-2 muted"><span>© {date.today().year} {SITE_NAME}</span><a href="/chinh-sach/">Chính sách bảo mật</a></div>
</div></footer>
<div class="call-bar"><a class="btn btn--primary button-md" href="{HOTLINE_TEL}"><i class="ph ph-phone-call"></i>Gọi {HOTLINE} đặt lịch</a></div>"""


def page(path: str, title: str, desc: str, body: str, current: str = "", image: str = "/static/img/og-23-chi-nhanh.png",
         extra_head: str = "", og_type: str = "website", noindex: bool = False) -> None:
    url = SITE_URL + path
    robots = '<meta name="robots" content="noindex">' if noindex else ""
    doc = f"""<!doctype html>
<html lang="vi" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
{robots}<link rel="canonical" href="{url}">
<meta property="og:type" content="{og_type}">
<meta property="og:site_name" content="{SITE_NAME}">
<meta property="og:locale" content="vi_VN">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE_URL}{image}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#2d6a3a">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="https://unpkg.com/@phosphor-icons/web@2.1.1/src/regular/style.css">
<link rel="stylesheet" href="/static/style.css">
{extra_head}
</head>
<body>
{nav_html(current)}
<main id="main">
{body}
</main>
{footer_html()}
<script src="/static/main.js" defer></script>
</body>
</html>
"""
    target = OUT / path.lstrip("/")
    if path.endswith("/"):
        target = target / "index.html"
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(doc, encoding="utf-8")


# ---------- shared blocks ----------

SERVICES = [
    {"id": "kham-benh", "icon": "ph-stethoscope", "name": "Khám và tư vấn",
     "short": "Bác sĩ khám trực tiếp, hỏi kỹ diễn biến và tư vấn phù hợp với từng bé.",
     "points": ["Bác sĩ khám trực tiếp, hỏi kỹ diễn biến và tư vấn phù hợp với từng chó, mèo",
                "Khi đến khám, chủ nuôi kể lại bé có dấu hiệu từ lúc nào, mấy lần, có kèm dấu hiệu gì khác",
                "Bé có dấu hiệu nặng như nôn liên tục, bỏ ăn, lờ đờ, tiêu chảy có máu thì đưa đi khám ngay"]},
    {"id": "tiem-phong", "icon": "ph-syringe", "name": "Tiêm phòng",
     "short": "Khám, đo nhiệt độ và kiểm tra vắc xin cùng chủ nuôi trước mỗi mũi tiêm.",
     "points": ["Khám cho bé, nghe tim phổi, kiểm tra tai",
                "Đo nhiệt độ cho bé trước khi tiêm",
                "Lấy vắc xin ra từ tủ mát ngay trước khi tiêm",
                "Cùng chủ nuôi xác nhận vắc xin phòng bệnh gì, số lô và hạn dùng",
                "Dán tem và số lô vắc xin vào sổ tiêm, kèm ngày nhắc mũi sau"]},
    {"id": "test-nhanh", "icon": "ph-test-tube", "name": "Test nhanh Parvo",
     "short": "Các chi nhánh có test nhanh Parvo, cho kết quả trong khoảng 10 phút.",
     "points": ["Chi nhánh PetHealth có test nhanh Parvo, cho kết quả trong khoảng 10 phút",
                "Chó con bỏ ăn, nôn, tiêu chảy có máu, lờ đờ hoặc sốt: đưa đi khám ngay, không chờ qua đêm",
                "Bác sĩ khám và làm test nhanh khi cần"]},
    {"id": "noi-tru", "icon": "ph-bed", "name": "Nội trú điều trị",
     "short": "Bác sĩ báo rõ chi phí khi lên phác đồ và theo dõi bé suốt thời gian nằm viện.",
     "points": ["Khi lên phác đồ điều trị, bác sĩ báo rõ chi phí với chủ nuôi",
                "Bác sĩ theo dõi và điều trị theo chỉ định trong suốt thời gian nằm viện",
                "Đến bữa, nhân viên cho ăn, vuốt ve để các bé bớt sợ",
                "Ngày đón về, chủ nuôi được dặn kỹ cách chăm sóc tiếp ở nhà"]},
    {"id": "luu-tru", "icon": "ph-house-line", "name": "Lưu trú dịp Tết",
     "short": "Cả 23 chi nhánh nhận gửi chó mèo dịp Tết, mỗi bé một lồng riêng.",
     "points": ["Cả 23 chi nhánh nhận lưu trú dịp Tết, mỗi bé chó, mèo ở một lồng riêng",
                "Điều kiện: sổ tiêm còn hạn, đã phòng ve, không mắc bệnh dễ lây, sức khỏe bình thường",
                "Mỗi chi nhánh có số chỗ có hạn, nên gọi giữ chỗ từ sớm",
                "Ngày nhận, ngày trả mỗi chi nhánh khác nhau, hỏi luôn khi đặt"]},
    {"id": "tam-ve-sinh", "icon": "ph-drop", "name": "Tắm và vệ sinh 6 bước",
     "short": "Ưu đãi cùng GrabCar Thú Cưng: gói tắm và vệ sinh 6 bước đồng giá 29.000đ.",
     "points": ["Gói tắm và vệ sinh 6 bước đồng giá 29.000đ khi đổi 100 GrabXu (giá gốc 150.000đ đến 650.000đ)",
                "Giảm đến 100.000đ khi đặt GrabCar Thú Cưng đến chi nhánh PetHealth tại Hà Nội và TP.HCM",
                "Đặt lịch trước qua hotline hoặc link đăng ký, đưa mã ưu đãi ở quầy lễ tân",
                "Ưu đãi có hiệu lực đến 30/10/2027, số lượng voucher có hạn"],
     "link": (GRAB_LINK, "Đăng ký lịch tắm 29.000đ")},
]

FAQ = [
    ("Đặt lịch khám ở PetHealth thế nào?",
     f"Gọi hotline {HOTLINE} hoặc gọi, nhắn tin cho chi nhánh gần nhà. Trang Đặt lịch khám giúp soạn sẵn thông tin để gọi hoặc nhắn cho chi nhánh nhanh hơn."),
    ("PetHealth có bao nhiêu chi nhánh?",
     f"{BRANCH_COUNT} chi nhánh: {REGION_COUNT['ha-noi']} ở Hà Nội, {REGION_COUNT['cac-tinh']} ở các tỉnh phía Bắc và {REGION_COUNT['tp-hcm']} ở TP.HCM. Địa chỉ và số điện thoại từng nơi có ở trang Chi nhánh."),
    ("Chi nhánh có test nhanh Parvo không?",
     "Có. Chi nhánh PetHealth có test nhanh Parvo, cho kết quả trong khoảng 10 phút. Bác sĩ khám và làm test khi cần."),
    ("Chó mèo con tiêu chảy thì nên chờ bao lâu?",
     "Không nên chờ quá 24 giờ mới đưa đi khám. Nếu phân có máu, bé bỏ ăn hoặc lờ đờ thì đi khám ngay, không chờ qua đêm."),
    ("Có nên cho chó mèo uống thuốc của người không?",
     "Không. Đừng tự cho chó mèo uống thuốc của người, kể cả loại cả nhà vẫn hay dùng. Paracetamol, ibuprofen rất độc với mèo."),
    ("Nằm viện thì chi phí được báo thế nào?",
     "Khi lên phác đồ điều trị, bác sĩ báo rõ chi phí với chủ nuôi trước khi điều trị."),
    ("Gửi chó mèo dịp Tết cần điều kiện gì?",
     "Sổ tiêm còn hạn, đã phòng ve, không mắc bệnh dễ lây như nấm, ve rận và sức khỏe bình thường trước ngày gửi. Số chỗ có hạn nên gọi giữ chỗ sớm."),
    ("Ưu đãi tắm 29.000đ áp dụng ở đâu?",
     "Tại các chi nhánh PetHealth ở Hà Nội và TP.HCM, khi đổi 100 GrabXu trên ứng dụng Grab. Ưu đãi có hiệu lực đến 30/10/2027, số lượng voucher có hạn."),
]


def faq_html(items) -> str:
    return '<div class="faq">' + "".join(
        f'<details><summary class="title-2">{e(q)}<i class="ph ph-plus"></i></summary><p class="body-3">{e(a)}</p></details>'
        for q, a in items) + "</div>"


def faq_schema(items) -> str:
    data = {"@context": "https://schema.org", "@type": "FAQPage",
            "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in items]}
    return '<script type="application/ld+json">' + json.dumps(data, ensure_ascii=False) + "</script>"


def post_card(p: dict) -> str:
    return f"""<a class="card post-card reveal" href="/kien-thuc/{p['slug']}/">
  <div class="thumb"><img src="/static/img/blog/{p['image']}" alt="{e(p['title'])}" loading="lazy" width="1080" height="1350"></div>
  <div class="post-meta"><span class="tag caption-4">{e(p['tag'])}</span>
  <h3 class="title-2">{e(p['title'])}</h3><p class="body-6 muted">{e(p['excerpt'])}</p>
  <span class="caption-2 muted">{vn_date(p['date_obj'])}</span></div></a>"""


def cta_band(title: str, text: str) -> str:
    return f"""<section class="section--tight"><div class="container"><div class="band reveal">
  <div style="display:flex;flex-direction:column;gap:12px"><h2 class="heading-4">{e(title)}</h2><p class="body-3 muted">{e(text)}</p></div>
  <a class="btn btn--ghost btn--lg button-md" href="{HOTLINE_TEL}"><i class="ph ph-phone-call"></i>Gọi {HOTLINE} để đặt lịch</a>
</div></div></section>"""


# ---------- pages ----------

def build_home() -> None:
    services = "".join(f"""<a class="card reveal" href="/dich-vu/#{s['id']}" style="text-decoration:none">
  <div class="icon-badge"><i class="ph {s['icon']}"></i></div><h3 class="title-1">{e(s['name'])}</h3>
  <p class="body-6 muted">{e(s['short'])}</p><span class="card-foot text-link body-4">Xem chi tiết<i class="ph ph-arrow-right"></i></span></a>""" for s in SERVICES)
    posts = "".join(post_card(p) for p in POSTS[:3])
    body = f"""
<section class="hero"><div class="container hero-grid">
  <div class="hero-copy">
    <p class="caption-3 eyebrow">Bệnh viện thú y PetHealth</p>
    <h1 class="heading-1">Khám và tiêm phòng cho chó mèo<br>tại {BRANCH_COUNT} chi nhánh gần nhà</h1>
    <p class="lead title-2">Bác sĩ khám trực tiếp, làm test nhanh khi cần và hẹn lịch tiêm theo từng bé. Có mặt ở Hà Nội, các tỉnh phía Bắc và TP.HCM.</p>
    <div class="hero-actions">
      <a class="btn btn--primary btn--lg button-md" href="{HOTLINE_TEL}"><i class="ph ph-phone-call"></i>Gọi {HOTLINE} để đặt lịch</a>
      <a class="text-link body-1" href="/chi-nhanh/">Tìm chi nhánh gần nhà<i class="ph ph-arrow-right"></i></a>
    </div>
    <ul class="proof caption-1">
      <li><i class="ph ph-map-pin"></i>{REGION_COUNT['ha-noi']} chi nhánh Hà Nội</li>
      <li><i class="ph ph-map-pin"></i>{REGION_COUNT['cac-tinh']} chi nhánh các tỉnh</li>
      <li><i class="ph ph-map-pin"></i>{REGION_COUNT['tp-hcm']} chi nhánh TP.HCM</li>
    </ul>
  </div>
  <div class="hero-visual"><img src="/static/img/og-23-chi-nhanh.png" alt="Bản đồ 23 chi nhánh Bệnh viện thú y PetHealth" width="1080" height="1350" fetchpriority="high"></div>
</div></section>

<section class="section" id="dich-vu"><div class="container">
  <div class="section-head reveal"><p class="caption-3 eyebrow">Dịch vụ</p><h2 class="heading-3">Chăm sóc chó mèo từ mũi tiêm đầu đến ngày nằm viện</h2></div>
  <div class="grid grid--3">{services}</div>
</div></section>

<section class="tagline"><div class="container"><p class="heading-2" data-tagline>Bác sĩ khám kỹ trước mỗi mũi tiêm và báo rõ chi phí trước khi điều trị.</p></div></section>

<section class="section"><div class="container">
  <div class="section-head reveal"><p class="caption-3 eyebrow">Cách đặt lịch</p><h2 class="heading-3">Ba bước để bé được khám</h2></div>
  <div class="grid grid--3 steps">
    <div class="card step reveal"><span class="step-num body-1">1</span><h3 class="title-1">Gọi hoặc nhắn chi nhánh</h3><p class="body-6 muted">Gọi {HOTLINE} hoặc số của chi nhánh gần nhà để hẹn giờ khám, tiêm.</p></div>
    <div class="card step reveal"><span class="step-num body-1">2</span><h3 class="title-1">Đưa bé đến khám</h3><p class="body-6 muted">Mang theo sổ tiêm và kể cho bác sĩ bé có dấu hiệu từ lúc nào, mấy lần.</p></div>
    <div class="card step reveal"><span class="step-num body-1">3</span><h3 class="title-1">Nhận dặn dò chăm ở nhà</h3><p class="body-6 muted">Bác sĩ tư vấn cách chăm sóc tiếp và hẹn ngày nhắc mũi sau trong sổ tiêm.</p></div>
  </div>
</div></section>

<section class="section--tight"><div class="container"><div class="band reveal">
  <div style="display:flex;flex-direction:column;gap:12px"><p class="caption-3" style="color:#cfe3c9">Kiến thức có bác sĩ thẩm định</p>
  <h2 class="heading-4">Mọi bài kiến thức đều được BS.TY Bùi Thị Phượng Liên thẩm định</h2>
  <p class="body-3 muted">Bài viết giúp chủ nuôi biết lúc nào theo dõi ở nhà, lúc nào phải đưa bé đi khám ngay.</p></div>
  <a class="btn btn--ghost btn--lg button-md" href="/kien-thuc/"><i class="ph ph-book-open"></i>Đọc kiến thức</a>
</div></div></section>

<section class="section"><div class="container">
  <div class="section-head reveal"><p class="caption-3 eyebrow">Kiến thức mới</p><h2 class="heading-3">Chủ nuôi nên biết</h2></div>
  <div class="grid grid--3">{posts}</div>
  <p style="margin-top:32px"><a class="text-link body-1" href="/kien-thuc/">Xem tất cả bài viết<i class="ph ph-arrow-right"></i></a></p>
</div></section>

<section class="section"><div class="container">
  <div class="section-head reveal"><p class="caption-3 eyebrow">Câu hỏi thường gặp</p><h2 class="heading-3">Chủ nuôi hay hỏi</h2></div>
  {faq_html(FAQ)}
</div></section>

{cta_band("Bé có dấu hiệu lạ? Gọi bác sĩ ngay", "Chưa biết chi nhánh nào gần nhất, gọi hoặc nhắn tin cho PetHealth để được chỉ chi nhánh gần chủ nuôi nhất.")}
"""
    page("/", f"{SITE_NAME} | Khám, tiêm phòng chó mèo tại {BRANCH_COUNT} chi nhánh",
         f"Khám, tiêm phòng, test nhanh Parvo, nội trú và lưu trú cho chó mèo tại {BRANCH_COUNT} chi nhánh ở Hà Nội, các tỉnh phía Bắc và TP.HCM. Hotline {HOTLINE}.",
         body, "/", extra_head=faq_schema(FAQ))


def build_services() -> None:
    blocks = []
    for s in SERVICES:
        pts = "".join(f"<li>{e(x)}</li>" for x in s["points"])
        link = f'<a class="text-link body-1" href="{s["link"][0]}" target="_blank" rel="noopener">{e(s["link"][1])}<i class="ph ph-arrow-up-right"></i></a>' if s.get("link") else ""
        blocks.append(f"""<article class="card reveal" id="{s['id']}" style="scroll-margin-top:112px">
  <div class="icon-badge"><i class="ph {s['icon']}"></i></div><h2 class="heading-5">{e(s['name'])}</h2>
  <p class="body-3 muted">{e(s['short'])}</p><div class="article-body" style="font-size:1rem;line-height:1.5rem"><ul>{pts}</ul></div>{link}</article>""")
    body = f"""<section class="page-hero"><div class="container">
  <ol class="crumbs caption-2"><li><a href="/">Trang chủ</a></li><li>/</li><li>Dịch vụ</li></ol>
  <h1 class="heading-2">Dịch vụ cho chó mèo<br>tại PetHealth</h1>
  <p class="lead title-2">Khám, tiêm phòng, test nhanh, nội trú, lưu trú và tắm vệ sinh. Gọi chi nhánh trước để được hẹn giờ.</p>
</div></section>
<section class="section" style="padding-top:0"><div class="container"><div class="grid grid--2">{''.join(blocks)}</div></div></section>
{cta_band("Cần hỏi giá hoặc lịch trống?", "Giá và lịch từng dịch vụ khác nhau theo chi nhánh, gọi trước để được báo cụ thể.")}"""
    page("/dich-vu/", f"Dịch vụ | {SITE_NAME}",
         "Khám và tư vấn, tiêm phòng, test nhanh Parvo, nội trú điều trị, lưu trú dịp Tết, tắm vệ sinh 6 bước cho chó mèo tại PetHealth.",
         body, "/dich-vu/")


def build_branches() -> None:
    chips = '<button class="chip body-4" type="button" data-filter="all" aria-pressed="true">Tất cả ({})</button>'.format(BRANCH_COUNT)
    chips += "".join(f'<button class="chip body-4" type="button" data-filter="{r["id"]}" aria-pressed="false">{e(r["name"])} ({len(r["branches"])})</button>' for r in DATA["regions"])
    regions, schema = [], []
    for r in DATA["regions"]:
        cards = []
        for b in r["branches"]:
            key = f"{b['name']} {b['address']} {b['city']}"
            cards.append(f"""<article class="card branch" data-branch="{e(key)}">
  <h3 class="title-1">PetHealth {e(b['name'])}</h3>
  <p class="body-6 muted"><i class="ph ph-map-pin"></i> {e(b['address'])}, {e(b['city'])}</p>
  <p class="body-1"><a class="text-link" href="{tel(b['phone'])}"><i class="ph ph-phone"></i>{e(b['phone'])}</a></p>
  <div class="actions"><a class="btn btn--primary button-sm" href="{tel(b['phone'])}"><i class="ph ph-phone-call"></i>Gọi chi nhánh</a>
  <a class="btn btn--ghost button-sm" href="{maps(b)}" target="_blank" rel="noopener"><i class="ph ph-navigation-arrow"></i>Chỉ đường</a></div>
</article>""")
            schema.append({"@type": "VeterinaryCare", "name": f"PetHealth {b['name']}", "telephone": b["phone"],
                           "address": {"@type": "PostalAddress", "streetAddress": b["address"], "addressLocality": b["city"], "addressCountry": "VN"}})
        regions.append(f"""<section class="region" data-region="{r['id']}" id="{r['id']}" style="scroll-margin-top:112px">
  <h2 class="heading-4">{e(r['name'])}<span class="caption-1 muted">{len(r['branches'])} chi nhánh</span></h2>
  <div class="grid grid--3">{''.join(cards)}</div></section>""")
    body = f"""<section class="page-hero"><div class="container">
  <ol class="crumbs caption-2"><li><a href="/">Trang chủ</a></li><li>/</li><li>Chi nhánh</li></ol>
  <h1 class="heading-2">{BRANCH_COUNT} chi nhánh PetHealth<br>để chủ nuôi chọn nơi gần nhà</h1>
  <p class="lead title-2">Chọn khu vực hoặc gõ tên quận, đường để tìm nhanh. Chưa biết chi nhánh nào gần nhất, gọi {HOTLINE}.</p>
</div></section>
<section class="section" style="padding-top:0"><div class="container">
  <div class="filters" data-branch-finder>{chips}
    <label class="search body-6"><i class="ph ph-magnifying-glass"></i>
    <input type="search" placeholder="Tìm theo quận, đường, tỉnh" aria-label="Tìm chi nhánh theo quận, đường, tỉnh"></label>
  </div>
  {''.join(regions)}
  <div class="empty" id="branch-empty" hidden><i class="ph ph-map-trifold"></i><h2 class="title-1">Chưa thấy chi nhánh khớp</h2>
    <p class="body-6 muted">Thử gõ tên quận hoặc tỉnh khác, hoặc gọi {HOTLINE} để được chỉ chi nhánh gần nhất.</p>
    <button class="btn btn--ghost button-sm" type="button" id="branch-reset">Xem tất cả chi nhánh</button></div>
</div></section>"""
    ld = '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@graph": schema}, ensure_ascii=False) + "</script>"
    page("/chi-nhanh/", f"{BRANCH_COUNT} chi nhánh | {SITE_NAME}",
         f"Địa chỉ, số điện thoại {BRANCH_COUNT} chi nhánh PetHealth tại Hà Nội, các tỉnh phía Bắc và TP.HCM. Gọi chi nhánh hoặc mở chỉ đường.",
         body, "/chi-nhanh/", extra_head=ld)


def build_blog() -> None:
    cards = "".join(post_card(p) for p in POSTS)
    body = f"""<section class="page-hero"><div class="container">
  <ol class="crumbs caption-2"><li><a href="/">Trang chủ</a></li><li>/</li><li>Kiến thức</li></ol>
  <h1 class="heading-2">Kiến thức chăm sóc chó mèo</h1>
  <p class="lead title-2">Lúc nào theo dõi ở nhà, lúc nào phải đưa bé đi khám ngay. Mọi bài đều có bác sĩ thẩm định.</p>
</div></section>
<section class="section" style="padding-top:0"><div class="container"><div class="grid grid--3">{cards}</div></div></section>"""
    page("/kien-thuc/", f"Kiến thức chăm sóc chó mèo | {SITE_NAME}",
         "Bài viết về tiêm phòng, tiêu hóa, sơ cứu tại nhà và lưu trú cho chó mèo, được bác sĩ thú y PetHealth thẩm định.",
         body, "/kien-thuc/")
    for p in POSTS:
        others = "".join(post_card(o) for o in [o for o in POSTS if o is not p][:3])
        ld = {"@context": "https://schema.org", "@type": "Article", "headline": p["title"], "datePublished": p["date"],
              "image": SITE_URL + "/static/img/blog/" + p["image"], "inLanguage": "vi",
              "reviewedBy": {"@type": "Person", "name": p["reviewer"]},
              "publisher": {"@type": "Organization", "name": SITE_NAME}}
        body = f"""<section class="page-hero" style="padding-bottom:32px"><div class="container"><div class="article" style="gap:16px">
  <ol class="crumbs caption-2"><li><a href="/">Trang chủ</a></li><li>/</li><li><a href="/kien-thuc/">Kiến thức</a></li></ol>
  <span class="tag caption-4">{e(p['tag'])}</span>
  <h1 class="heading-3">{e(p['title'])}</h1>
  <p class="caption-2 muted">{vn_date(p['date_obj'])}</p>
</div></div></section>
<section style="padding-bottom:64px"><div class="container"><article class="article">
  <div class="article-cover"><img src="/static/img/blog/{p['image']}" alt="{e(p['title'])}" width="1080" height="1350"></div>
  <div class="article-body body-3">{p['html']}</div>
  <div class="reviewer"><i class="ph ph-seal-check"></i><p class="body-6">Nội dung được <strong>{e(p['reviewer'])}</strong>, PetHealth thẩm định.</p></div>
  <div style="display:flex;flex-wrap:wrap;gap:16px;align-items:center">
    <a class="btn btn--primary btn--lg button-md" href="{HOTLINE_TEL}"><i class="ph ph-phone-call"></i>Gọi {HOTLINE} để đặt lịch</a>
    <a class="text-link body-1" href="/kien-thuc/"><i class="ph ph-arrow-left"></i>Về trang Kiến thức</a></div>
</article></div></section>
<section class="section" style="padding-top:0"><div class="container">
  <div class="section-head"><h2 class="heading-4">Bài viết khác</h2></div><div class="grid grid--3">{others}</div></div></section>"""
        page(f"/kien-thuc/{p['slug']}/", f"{p['title']} | PetHealth", p["excerpt"], body, "/kien-thuc/",
             image="/static/img/blog/" + p["image"], og_type="article",
             extra_head='<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + "</script>")


def build_booking() -> None:
    opts = ""
    for r in DATA["regions"]:
        opts += f'<optgroup label="{e(r["name"])}">' + "".join(
            f'<option value="{slugify(b["name"])}" data-tel="{tel(b["phone"])[4:]}">{e(b["name"])}</option>' for b in r["branches"]) + "</optgroup>"
    needs = ["Khám bệnh", "Tiêm phòng", "Tắm và vệ sinh", "Lưu trú", "Khác"]
    need_opts = "".join(f"<option>{n}</option>" for n in needs)
    body = f"""<section class="page-hero"><div class="container">
  <ol class="crumbs caption-2"><li><a href="/">Trang chủ</a></li><li>/</li><li>Đặt lịch khám</li></ol>
  <h1 class="heading-2">Đặt lịch khám cho bé</h1>
  <p class="lead title-2">Điền vài thông tin, trang sẽ soạn sẵn nội dung và số của chi nhánh để chủ nuôi gọi hoặc nhắn tin xác nhận lịch.</p>
</div></section>
<section class="section" style="padding-top:0"><div class="container" style="max-width:760px">
<form class="form-card" id="booking-form" novalidate>
  <div class="grid grid--2">
    <div class="field" data-field="name"><label class="title-4" for="f-name">Tên chủ nuôi</label>
      <input id="f-name" name="name" autocomplete="name" required><span class="error caption-2">Nhập tên chủ nuôi, ít nhất 2 ký tự.</span></div>
    <div class="field" data-field="phone"><label class="title-4" for="f-phone">Số điện thoại</label>
      <input id="f-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required placeholder="09xx xxx xxx"><span class="error caption-2">Số điện thoại chưa đúng. Nhập 10 số, bắt đầu bằng 0.</span></div>
  </div>
  <div class="field" data-field="pet"><span class="title-4">Bé là</span>
    <div class="radio-row body-6"><label><input type="radio" name="pet" value="Chó"> Chó</label><label><input type="radio" name="pet" value="Mèo"> Mèo</label></div>
    <span class="error caption-2">Chọn bé là chó hay mèo.</span></div>
  <div class="grid grid--2">
    <div class="field"><label class="title-4" for="f-petname">Tên bé (không bắt buộc)</label><input id="f-petname" name="pet_name"></div>
    <div class="field"><label class="title-4" for="f-need">Nhu cầu</label><select id="f-need" name="need">{need_opts}</select></div>
  </div>
  <div class="grid grid--2">
    <div class="field" data-field="branch"><label class="title-4" for="f-branch">Chi nhánh</label>
      <select id="f-branch" name="branch" required><option value="">Chọn chi nhánh</option>{opts}</select><span class="error caption-2">Chọn chi nhánh muốn đến.</span></div>
    <div class="field"><label class="title-4" for="f-date">Ngày mong muốn</label><input id="f-date" name="date" type="date"></div>
  </div>
  <div class="field"><label class="title-4" for="f-note">Ghi chú cho bác sĩ (không bắt buộc)</label>
    <textarea id="f-note" name="note" placeholder="Ví dụ: bé nôn 2 lần từ sáng, vẫn ăn được"></textarea></div>
  <button class="btn btn--primary btn--lg button-md" type="submit"><i class="ph ph-calendar-check"></i>Soạn lịch hẹn</button>
  <p class="caption-2 muted">Trang này không gửi hay lưu thông tin của chủ nuôi. Lịch chỉ được giữ khi chi nhánh xác nhận qua điện thoại hoặc tin nhắn.</p>
</form>
<div class="result" id="booking-result" hidden aria-live="polite" style="margin-top:24px">
  <h2 class="heading-6">Nội dung đã soạn sẵn</h2>
  <pre class="body-6"></pre>
  <div class="actions"><a class="btn btn--primary button-md" data-call href="#"><i class="ph ph-phone-call"></i><span data-call-label>Gọi chi nhánh</span></a>
  <button class="btn btn--ghost button-md" type="button" data-copy><i class="ph ph-copy"></i><span>Sao chép nội dung</span></button></div>
  <p class="caption-2 muted">Gọi chi nhánh để xác nhận giờ khám, hoặc dán nội dung này khi nhắn tin cho fanpage chi nhánh.</p>
</div>
</div></section>"""
    page("/dat-lich/", f"Đặt lịch khám | {SITE_NAME}",
         f"Soạn nhanh lịch hẹn khám, tiêm phòng, tắm vệ sinh hoặc lưu trú cho chó mèo và gọi chi nhánh PetHealth gần nhà. Hotline {HOTLINE}.",
         body, "/dat-lich/")


def build_legal_and_404() -> None:
    body = f"""<section class="page-hero"><div class="container">
  <ol class="crumbs caption-2"><li><a href="/">Trang chủ</a></li><li>/</li><li>Chính sách</li></ol>
  <h1 class="heading-2">Chính sách bảo mật và điều khoản</h1></div></section>
<section class="section" style="padding-top:0"><div class="container"><div class="prose body-3">
  <h2 class="heading-5">Thông tin chủ nuôi</h2>
  <p>Trang web này không thu thập, gửi hay lưu thông tin cá nhân. Biểu mẫu đặt lịch chỉ soạn nội dung ngay trên máy của chủ nuôi để gọi hoặc nhắn cho chi nhánh. Trang không dùng cookie theo dõi.</p>
  <h2 class="heading-5">Nội dung kiến thức</h2>
  <p>Bài viết trên trang giúp chủ nuôi hiểu thêm về chăm sóc chó mèo và không thay thế việc khám trực tiếp. Khi bé có dấu hiệu bất thường, hãy liên hệ bác sĩ.</p>
  <h2 class="heading-5">Giá và ưu đãi</h2>
  <p>Giá dịch vụ, lịch trống và điều kiện ưu đãi có thể khác nhau theo chi nhánh và thời điểm. Thông tin chính xác do chi nhánh báo khi chủ nuôi liên hệ.</p>
  <h2 class="heading-5">Liên hệ</h2>
  <p>Hotline <a class="text-link" href="{HOTLINE_TEL}">{HOTLINE}</a>.</p>
</div></div></section>"""
    page("/chinh-sach/", f"Chính sách bảo mật và điều khoản | {SITE_NAME}", "Cách trang web PetHealth xử lý thông tin của chủ nuôi.", body)
    body404 = f"""<section class="page-hero" style="min-height:70vh"><div class="container" style="align-items:flex-start">
  <div class="icon-badge" style="width:64px;height:64px;font-size:2.25rem"><i class="ph ph-paw-print"></i></div>
  <h1 class="heading-2">Trang này không tồn tại</h1>
  <p class="lead title-2">Có thể đường dẫn đã đổi. Quay về trang chủ hoặc tìm chi nhánh gần nhà.</p>
  <div class="hero-actions"><a class="btn btn--primary btn--lg button-md" href="/"><i class="ph ph-house"></i>Về trang chủ</a>
  <a class="text-link body-1" href="/chi-nhanh/">Xem chi nhánh<i class="ph ph-arrow-right"></i></a></div>
</div></section>"""
    page("/404.html", f"Không tìm thấy trang | {SITE_NAME}", "Trang không tồn tại.", body404, noindex=True)


def build_meta_files() -> None:
    (OUT / "favicon.svg").write_text(LOGO.replace(' aria-hidden="true"', ' xmlns="http://www.w3.org/2000/svg"'), encoding="utf-8")
    paths = ["/", "/dich-vu/", "/chi-nhanh/", "/kien-thuc/", "/dat-lich/", "/chinh-sach/"] + [f"/kien-thuc/{p['slug']}/" for p in POSTS]
    urls = "".join(f"<url><loc>{SITE_URL}{p}</loc></url>" for p in paths)
    (OUT / "sitemap.xml").write_text(f'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{urls}</urlset>', encoding="utf-8")
    (OUT / "robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {SITE_URL}/sitemap.xml\n", encoding="utf-8")


def main() -> None:
    if OUT.exists():
        shutil.rmtree(OUT)
    shutil.copytree(SRC / "static", OUT / "static")
    build_home()
    build_services()
    build_branches()
    build_blog()
    build_booking()
    build_legal_and_404()
    build_meta_files()
    count = sum(1 for _ in OUT.rglob("*.html"))
    print(f"Built {count} pages, {len(POSTS)} posts, {BRANCH_COUNT} branches into {OUT}")


if __name__ == "__main__":
    main()
