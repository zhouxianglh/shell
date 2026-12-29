#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""tools/check.py —— 提交前自检（仅标准库）

只查「机器能判定对错」的事，不查审美：

  · 结构：DOCTYPE / lang / viewport / title / description / 闭合标签
  · 元信息：SEO 块、canonical、JSON-LD 可解析
  · 链接：站内 href/src 指向的文件存在，页内锚点存在，无重复 id
  · 索引：sitemap 与页面集合一致（noindex 页不得入 sitemap），robots 有效
  · 缓存：样式脚本引用的 ?v= 与文件内容哈希一致
  · 可达性：除 404 外每页都能从首页点进去
  · 样式纪律：style.css 的 :root 之外不出现硬编码色值（警告级）

用法：
    python tools/check.py

退出码：有 error → 1；只有 warning 或无问题 → 0。
"""

import glob
import hashlib
import io
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CFG = json.load(io.open(os.path.join(ROOT, "site.json"), encoding="utf-8"))

ERROR, WARN = "error", "warn"
issues = []

BS, BE = "<!-- seo:start -->", "<!-- seo:end -->"

# 只查这些「必须成对」的容器标签；br/hr/img/path 之类自闭合标签不在此列
CONTAINER_TAGS = [
    "html", "head", "body", "main", "header", "footer", "nav", "section",
    "div", "span", "p", "a", "h1", "h2", "h3", "h4", "blockquote", "figure",
    "figcaption", "button", "table", "tr", "td", "th", "ul", "ol", "li",
    "strong", "em", "code", "pre", "svg", "g", "defs", "text", "tspan",
]

VOID_ATTRS = ("http://", "https://", "//", "mailto:", "tel:", "data:", "javascript:")
# 资源由 Cloudflare R2 的 /r2/* Worker 提供，仓库里不再保存本地副本。
R2_MANAGED_PREFIXES = ("/r2/text/", "/r2/audio/", "/r2/software/")


def add(level, page, msg):
    issues.append((level, page, msg))


def read(path):
    with io.open(path, encoding="utf-8") as f:
        return f.read()


def pages():
    return sorted(
        os.path.basename(p)
        for p in glob.glob(os.path.join(ROOT, "*.html"))
        if os.path.isfile(p)
    )


def expected_url(page):
    return CFG["url"] + "/" if page == "index.html" else CFG["url"] + "/" + page


def strip_comments(text):
    return re.sub(r"<!--.*?-->", "", text, flags=re.S)


def check_structure(page, text):
    if not text.lstrip().lower().startswith("<!doctype html>"):
        add(ERROR, page, "缺少 <!DOCTYPE html>")
    if '<html lang="%s"' % CFG["lang"] not in text:
        add(ERROR, page, '根元素缺少 lang="%s"' % CFG["lang"])
    if 'name="viewport"' not in text:
        add(ERROR, page, "缺少 viewport")
    if "<title>" not in text:
        add(ERROR, page, "缺少 <title>")
    if 'name="description"' not in text:
        add(ERROR, page, "缺少 meta description")
    if "<style" in text:
        add(ERROR, page, "出现内联 <style>，样式应写入 assets/css/style.css")

    clean = strip_comments(text)
    for tag in CONTAINER_TAGS:
        opened = len(re.findall(r"<%s[\s>]" % tag, clean, re.I))
        closed = len(re.findall(r"</%s>" % tag, clean, re.I))
        if opened != closed:
            add(ERROR, page, "<%s> 未闭合：开 %d / 闭 %d" % (tag, opened, closed))


def check_meta(page, text):
    title = re.search(r"<title[^>]*>(.*?)</title>", text, re.S)
    desc = re.search(r'<meta\s+name="description"\s+content="([^"]*)"', text)
    t = title.group(1).strip() if title else ""
    d = desc.group(1).strip() if desc else ""

    if len(t) > 60:
        add(WARN, page, "title 偏长（%d 字），搜索结果会被截断" % len(t))
    if len(d) < 30:
        add(WARN, page, "description 偏短（%d 字）" % len(d))
    if len(d) > 130:
        add(WARN, page, "description 偏长（%d 字）" % len(d))

    if BS not in text or BE not in text:
        add(ERROR, page, "缺少 seo:start/seo:end 标记块，先跑 tools/seo.py")
        return

    noindex = page in CFG.get("noindex", [])
    canonical = re.search(r'<link rel="canonical" href="([^"]+)"', text)
    if noindex:
        if canonical:
            add(ERROR, page, "noindex 页面不应有 canonical")
        if 'name="robots" content="noindex' not in text:
            add(ERROR, page, "应声明 robots noindex")
    else:
        if not canonical:
            add(ERROR, page, "缺少 canonical")
        elif canonical.group(1) != expected_url(page):
            add(ERROR, page, "canonical 与页面不符：%s" % canonical.group(1))

    for blob in re.findall(r'<script type="application/ld\+json">(.*?)</script>', text, re.S):
        try:
            data = json.loads(blob)
        except ValueError as exc:
            add(ERROR, page, "JSON-LD 无法解析：%s" % exc)
            continue
        if "@context" not in data or "@graph" not in data:
            add(ERROR, page, "JSON-LD 缺少 @context/@graph")


def check_links(page, text):
    clean = strip_comments(text)
    for m in re.finditer(r'(?:href|src)="([^"]+)"', clean):
        url = m.group(1).strip()
        if not url or url.startswith(VOID_ATTRS):
            continue
        if url.startswith("#"):
            anchor = url[1:]
            if anchor and not re.search(r'id="%s"' % re.escape(anchor), clean):
                add(ERROR, page, "页内锚点不存在：#%s" % anchor)
            continue

        path = url.split("?")[0].split("#")[0]
        if not path:
            continue
        if path.startswith(R2_MANAGED_PREFIXES):
            # 由 /r2/* Worker 代理到 R2，不检查本地文件；但禁止路径穿越。
            if "/../" in path or path.endswith("/.."):
                add(ERROR, page, "R2 链接包含路径穿越：%s" % url)
            continue
        if path.startswith("/"):
            # 站点根相对路径：仓库根目录就是站点根目录
            path = path[1:]
        target = os.path.normpath(os.path.join(ROOT, path))
        if not target.startswith(os.path.normpath(ROOT)):
            add(ERROR, page, "链接跳出站点目录：%s" % url)
            continue
        if not os.path.exists(target):
            add(ERROR, page, "链接目标不存在：%s" % url)

    ids = re.findall(r'\sid="([^"]+)"', clean)
    dup = sorted({i for i in ids if ids.count(i) > 1})
    if dup:
        add(ERROR, page, "重复 id：%s" % ", ".join(dup))


def check_assets(page, text):
    hashed = dict(
        (m.group(1), m.group(2))
        for m in re.finditer(r'(assets/(?:css|js)/[\w.\-]+)\?v=(\w+)', text)
    )
    bare = [
        m.group(1)
        for m in re.finditer(r'(assets/(?:css|js)/[\w.\-]+)(?!\?v=)["\']', text)
    ]
    for rel in sorted(set(bare)):
        add(ERROR, page, "资源未加版本号：%s" % rel)

    for rel, digest in hashed.items():
        path = os.path.join(ROOT, rel)
        if not os.path.exists(path):
            add(ERROR, page, "引用了不存在的资源：%s" % rel)
            continue
        with open(path, "rb") as f:
            actual = hashlib.md5(f.read()).hexdigest()[:8]
        if actual != digest:
            add(ERROR, page, "资源版本过期：%s（应为 %s），跑 tools/seo.py" % (rel, actual))


def check_index_files(all_pages):
    sm_path = os.path.join(ROOT, "sitemap.xml")
    if not os.path.exists(sm_path):
        add(ERROR, "sitemap.xml", "文件不存在")
        return
    locs = re.findall(r"<loc>(.*?)</loc>", read(sm_path))
    if len(locs) != len(set(locs)):
        add(ERROR, "sitemap.xml", "存在重复条目")
    noindex = set(CFG.get("noindex", []))
    listed = set(u[len(CFG["url"]):].lstrip("/") or "index.html" for u in locs)
    expected = set(p for p in all_pages if p not in noindex)
    for page in sorted(expected - listed):
        add(ERROR, "sitemap.xml", "漏收页面：%s" % page)
    for page in sorted(listed - expected):
        add(ERROR, "sitemap.xml", "多收页面（不存在或已 noindex）：%s" % page)

    rb_path = os.path.join(ROOT, "robots.txt")
    if not os.path.exists(rb_path):
        add(ERROR, "robots.txt", "文件不存在")
    else:
        rb = read(rb_path)
        if "Sitemap: %s/sitemap.xml" % CFG["url"] not in rb:
            add(ERROR, "robots.txt", "缺少 sitemap 声明")
        if "Allow: /" not in rb:
            add(ERROR, "robots.txt", "缺少 Allow: /")


def check_reachable(all_pages):
    """从首页出发能否点到每个页面；404 只靠 error_page 进入，不参与。"""
    skip = set(CFG.get("noindex", []))
    graph = {}
    for page in all_pages:
        text = strip_comments(read(os.path.join(ROOT, page)))
        graph[page] = set(
            m.group(1)
            for m in re.finditer(r'href="([^"#?]+\.html)"', text)
            if os.path.exists(os.path.join(ROOT, m.group(1)))
        )
    seen, queue = {"index.html"}, ["index.html"]
    while queue:
        cur = queue.pop()
        for nxt in graph.get(cur, ()):
            if nxt not in seen:
                seen.add(nxt)
                queue.append(nxt)
    for page in all_pages:
        if page not in seen and page not in skip:
            add(ERROR, page, "从首页点不进来（孤立页面）")


def check_css_discipline():
    # 检查人工维护的源文件 src/css/style.css，而非构建产物 assets/css/style.css。
    # 产物经 esbuild 压缩会把 rgba() 优化成 8 位 hex（如 #58a6ff59），
    # 那是合法的压缩表示，不应按「手写硬编码色值」来判。
    path = os.path.join(ROOT, "src/css/style.css")
    if not os.path.exists(path):
        add(ERROR, "src/css/style.css", "文件不存在")
        return
    css = re.sub(r"/\*.*?\*/", "", read(path), flags=re.S)
    body = re.sub(r":root\{.*?\}", "", css, flags=re.S)
    hexes = re.findall(r"#[0-9a-fA-F]{3,8}\b", body)
    if hexes:
        add(
            WARN,
            "src/css/style.css",
            ":root 之外有 %d 处硬编码色值（如 %s），应改用变量"
            % (len(hexes), hexes[0]),
        )


def main():
    all_pages = pages()
    if not all_pages:
        print("没有找到页面文件")
        return 1

    for page in all_pages:
        text = read(os.path.join(ROOT, page))
        check_structure(page, text)
        check_meta(page, text)
        check_links(page, text)
        check_assets(page, text)

    check_index_files(all_pages)
    check_reachable(all_pages)
    check_css_discipline()

    errors = [i for i in issues if i[0] == ERROR]
    warns = [i for i in issues if i[0] == WARN]

    for level, page, msg in issues:
        mark = "✗" if level == ERROR else "!"
        print("%s %-26s %s" % (mark, page, msg))

    print("-" * 56)
    print("页面 %d 个 · 错误 %d · 警告 %d" % (len(all_pages), len(errors), len(warns)))
    if errors:
        print("自检未通过。")
        return 1
    print("自检通过。")
    return 0


if __name__ == "__main__":
    sys.exit(main())
