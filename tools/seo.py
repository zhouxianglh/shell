#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""tools/seo.py —— 站点元信息同步器（仅标准库，无第三方依赖）

把「可以由文件本身推导出来的东西」一次写进仓库文件：

  1. 每页 <head> 的 SEO 块（canonical / OG / Twitter / JSON-LD），夹在
     <!-- seo:start --> 与 <!-- seo:end --> 之间；
  2. robots.txt 与 sitemap.xml；
  3. 样式与脚本引用的内容哈希（?v=xxxxxxxx）。

设计取向：**产物入库，工具不参与部署**。
  - 站点仍是纯静态、零构建：部署时把仓库文件原样丢给 Nginx 即可；
  - 工具的职责只是「批量改元信息时不至于手改十几个文件」；
  - 输出完全确定（同一份输入 → 同一份输出），重复执行不会产生 diff。

用法：
    python tools/seo.py            # 同步（幂等）
    python tools/seo.py --dry-run  # 只报告会改什么，不落盘

页面标题与描述由各页自己维护，本工具不生成文案。
"""

import glob
import hashlib
import html
import io
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CFG_PATH = os.path.join(ROOT, "site.json")

BS, BE = "<!-- seo:start -->", "<!-- seo:end -->"
MARK_RE = re.compile(re.escape(BS) + r".*?" + re.escape(BE) + r"[ \t]*\n?", re.S)
HEAD_END = "</head>"

# 页面 → (og:type, schema.org 主类型, 面包屑层级)
PAGE_KINDS = {
    "index.html": ("website", "WebSite", False),
    "library.html": ("website", "CollectionPage", False),
    "tetris.html": ("website", "WebApplication", False),
    "guide.html": ("article", "Article", True),
    "surfskate.html": ("article", "Article", True),
    "404.html": ("website", "WebPage", False),
}
DEFAULT_KIND = ("article", "CreativeWork", True)


def load_cfg():
    with io.open(CFG_PATH, encoding="utf-8") as f:
        return json.load(f)


def read(path):
    with io.open(path, encoding="utf-8") as f:
        return f.read()


def write(path, text, dry_run):
    if dry_run:
        return
    with io.open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(text)


def page_files():
    """仓库根目录下的页面，按名字排序；不含 tools 等子目录。"""
    return sorted(
        os.path.basename(p)
        for p in glob.glob(os.path.join(ROOT, "*.html"))
        if os.path.isfile(p)
    )


def meta_of(text):
    t = re.search(r"<title[^>]*>(.*?)</title>", text, re.S)
    d = re.search(r'<meta\s+name="description"\s+content="([^"]*)"', text)
    return (
        html.unescape(t.group(1).strip()) if t else "",
        html.unescape(d.group(1).strip()) if d else "",
    )


def library_parts():
    """从 library.html 的目录条目推导 CollectionPage.hasPart，避免再维护一份清单。"""
    path = os.path.join(ROOT, "library.html")
    if not os.path.exists(path):
        return []
    text = read(path)
    parts = []
    for m in re.finditer(
        r'<a\s+class="lib-row"\s+href="([^"#?]+\.html)"(.*?)</a>', text, re.S
    ):
        href, inner = m.group(1), m.group(2)
        title = re.search(r'class="lib-title"[^>]*>(.*?)<', inner, re.S)
        if not title:
            continue
        name = re.sub(r"<[^>]+>", "", title.group(1)).strip()
        if name:
            parts.append((html.unescape(name), "/" + href))
    return parts


def jsonld(cfg, page, title, desc, canonical, parts):
    _, ld_type, _ = PAGE_KINDS.get(page, DEFAULT_KIND)
    site = cfg["url"]
    author = {"@type": "Person", "name": cfg["author"]}
    site_ref = {"@type": "WebSite", "name": cfg["name"], "url": site + "/"}
    graph = []

    if ld_type == "WebSite":
        graph.append({
            "@type": "WebSite",
            "@id": site + "/#website",
            "name": cfg["name"],
            "alternateName": cfg["name"] + " 个人静态站点",
            "url": site + "/",
            "description": desc,
            "inLanguage": cfg["lang"],
            "publisher": author,
        })
    elif ld_type == "CollectionPage":
        graph.append({
            "@type": "CollectionPage",
            "name": title,
            "url": canonical,
            "description": desc,
            "inLanguage": cfg["lang"],
            "isPartOf": site_ref,
            "hasPart": [
                {"@type": "CreativeWork", "name": n, "url": site + u} for n, u in parts
            ],
        })
    elif ld_type == "WebApplication":
        graph.append({
            "@type": "WebApplication",
            "name": title.split(" | ")[0],
            "url": canonical,
            "description": desc,
            "applicationCategory": "GameApplication",
            "operatingSystem": "Any (浏览器)",
            "inLanguage": cfg["lang"],
            "isPartOf": site_ref,
            "offers": {"@type": "Offer", "price": "0", "priceCurrency": "CNY"},
        })
    elif ld_type == "Article":
        graph.append({
            "@type": "Article",
            "headline": title,
            "name": title,
            "url": canonical,
            "description": desc,
            "inLanguage": cfg["lang"],
            "author": author,
            "publisher": author,
            "mainEntityOfPage": {"@type": "WebPage", "@id": canonical},
            "isPartOf": site_ref,
        })
    else:
        graph.append({
            "@type": "CreativeWork",
            "name": title,
            "headline": title,
            "url": canonical,
            "description": desc,
            "inLanguage": cfg["lang"],
            "isPartOf": site_ref,
        })

    if PAGE_KINDS.get(page, DEFAULT_KIND)[2]:
        graph.append({
            "@type": "BreadcrumbList",
            "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": cfg["name"], "item": site + "/"},
                {"@type": "ListItem", "position": 2, "name": "文库", "item": site + "/library.html"},
                {"@type": "ListItem", "position": 3, "name": title, "item": canonical},
            ],
        })

    blob = json.dumps(
        {"@context": "https://schema.org", "@graph": graph},
        ensure_ascii=False,
        separators=(",", ":"),
    )
    return blob.replace("</", "<\\/")


def build_block(cfg, page, title, desc, parts):
    og_type = PAGE_KINDS.get(page, DEFAULT_KIND)[0]
    noindex = page in cfg.get("noindex", [])
    canonical = cfg["url"] + "/" if page == "index.html" else cfg["url"] + "/" + page
    esc = lambda v: html.escape(v, quote=True)
    img = cfg["url"] + cfg["ogImage"]

    lines = [BS]
    if noindex:
        lines.append('<meta name="robots" content="noindex,follow">')
    else:
        lines.append('<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">')
        lines.append('<link rel="canonical" href="%s">' % esc(canonical))
    lines += [
        '<meta name="author" content="%s">' % esc(cfg["author"]),
        '<meta name="theme-color" content="%s">' % esc(cfg["themeColor"]),
        '<link rel="icon" href="/favicon.svg" type="image/svg+xml">',
        '<link rel="apple-touch-icon" href="/apple-touch-icon.png">',
        '<link rel="sitemap" type="application/xml" href="/sitemap.xml">',
        '<meta property="og:type" content="%s">' % og_type,
        '<meta property="og:site_name" content="%s">' % esc(cfg["name"]),
        '<meta property="og:locale" content="%s">' % esc(cfg["locale"]),
        '<meta property="og:title" content="%s">' % esc(title),
        '<meta property="og:description" content="%s">' % esc(desc),
    ]
    if not noindex:
        lines.append('<meta property="og:url" content="%s">' % esc(canonical))
    lines += [
        '<meta property="og:image" content="%s">' % esc(img),
        '<meta property="og:image:type" content="image/png">',
        '<meta property="og:image:width" content="1200">',
        '<meta property="og:image:height" content="630">',
        '<meta property="og:image:alt" content="%s">' % esc(cfg["ogImageAlt"]),
        '<meta name="twitter:card" content="summary_large_image">',
        '<meta name="twitter:title" content="%s">' % esc(title),
        '<meta name="twitter:description" content="%s">' % esc(desc),
        '<meta name="twitter:image" content="%s">' % esc(img),
    ]
    if not noindex:
        lines.append(
            '<script type="application/ld+json">%s</script>'
            % jsonld(cfg, page, title, desc, canonical, parts)
        )
    lines.append(BE)

    # 与页面 head 其它标签保持一致：顶格，不缩进
    return "\n".join(lines) + "\n"


def write_robots(cfg, dry_run, changed):
    path = os.path.join(ROOT, "robots.txt")
    text = (
        "# %s/robots.txt\n"
        "User-agent: *\n"
        "Allow: /\n"
        "\n"
        "Sitemap: %s/sitemap.xml\n" % (cfg["url"], cfg["url"])
    )
    if not os.path.exists(path) or read(path) != text:
        write(path, text, dry_run)
        changed.append("robots.txt")


def write_sitemap(cfg, pages, dry_run, changed):
    """不写 <lastmod>：静态站没法可靠给出「内容变更时间」，
    宁可省略也不要写一个每天变的假日期（Google 只在可信时才用 lastmod）。"""
    overrides = cfg.get("sitemap", {})
    default = cfg.get("sitemapDefaults", ["0.6", "yearly"])
    noindex = set(cfg.get("noindex", []))

    ordered = [p for p in overrides if p in pages]
    ordered += [p for p in pages if p not in ordered and p not in noindex]

    rows = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ]
    for page in ordered:
        pri, freq = overrides.get(page, default)
        loc = cfg["url"] + "/" if page == "index.html" else cfg["url"] + "/" + page
        rows += [
            "  <url>",
            "    <loc>%s</loc>" % html.escape(loc),
            "    <changefreq>%s</changefreq>" % freq,
            "    <priority>%s</priority>" % pri,
            "  </url>",
        ]
    rows.append("</urlset>")
    text = "\n".join(rows) + "\n"

    path = os.path.join(ROOT, "sitemap.xml")
    if not os.path.exists(path) or read(path) != text:
        write(path, text, dry_run)
        changed.append("sitemap.xml")


def asset_hashes(cfg):
    out = {}
    for pattern in cfg.get("assetGlobs", []):
        for path in sorted(glob.glob(os.path.join(ROOT, pattern))):
            rel = os.path.relpath(path, ROOT).replace(os.sep, "/")
            with open(path, "rb") as f:
                out[rel] = hashlib.md5(f.read()).hexdigest()[:8]
    return out


def version_assets(text, hashes):
    text = re.sub(r"(assets/(?:css|js)/[A-Za-z0-9._-]+)\?v=[A-Za-z0-9]+", r"\1", text)
    for rel, digest in hashes.items():
        text = text.replace('"' + rel + '"', '"%s?v=%s"' % (rel, digest))
        text = text.replace("'" + rel + "'", "'%s?v=%s'" % (rel, digest))
    return text


def main(argv):
    dry_run = "--dry-run" in argv
    cfg = load_cfg()
    pages = page_files()
    parts = library_parts()
    hashes = asset_hashes(cfg)
    changed = []

    for page in pages:
        path = os.path.join(ROOT, page)
        orig = read(path)
        if HEAD_END not in orig:
            print("跳过（没有 </head>）: " + page, file=sys.stderr)
            continue

        text = MARK_RE.sub("", orig)
        anchor = text.find(HEAD_END)
        title, desc = meta_of(text)
        block = build_block(cfg, page, title, desc, parts)
        text = text[:anchor] + block + text[anchor:]

        # 版本号放在最后：先清掉旧的，再按当前文件内容重写
        text = version_assets(text, hashes)

        if text != orig:
            write(path, text, dry_run)
            changed.append(page)

    write_robots(cfg, dry_run, changed)
    write_sitemap(cfg, pages, dry_run, changed)

    verb = "将更新" if dry_run else "已更新"
    if changed:
        print("%s %d 个文件：" % (verb, len(changed)))
        for name in changed:
            print("  · " + name)
    else:
        print("已是最新，无需改动。")
    print("资源版本：" + "  ".join("%s=%s" % (k, v) for k, v in hashes.items()))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
