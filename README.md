# shell

个人静态站点：首页为极简跳转页，功能页（文库、开源工具、双截棍、陆地冲浪板、俄罗斯方块、银屑病科普）各自独立，找不到的地址落到一张带随机诗句的 404。

技术形态：HTML + CSS + 原生 JS，纯静态。开发态源码在 `src/`，构建时仅做压缩（minify）输出到 `assets/`，产物入库、随仓库部署。

---

## 一、网站相关信息

### 站点信息

| 项 | 值 |
|---|---|
| 站名 | `shell`（首页 `<title>` 为「桃花源 Peach Blossom Land」） |
| 域名 | https://www.zhouxianglh.bond |
| 仓库 | https://github.com/zhouxianglh/shell |
| 许可 | Apache License 2.0（见 `LICENSE`） |
| 部署 | 个人服务器 + Nginx + Cloudflare，静态托管，无需编译 |
| 状态 | 开发中，功能与内容可能随时调整 |

### 目录结构

```
shell/
├── index.html              # 首页：站名 + 功能卡（跳转）
├── 404.html                # 404：大号 404 + 随机诗句（Nginx error_page 接管）
├── library.html            # 目录页：文库三分部（歌词 / 文章 / 诗词）
├── tools.html              # 目录页：开源工具列表（Android / Windows 各一款）
├── tools-image-android.html # 详情页：桃花源 PeachGallery（功能 / 开源地址 / 下载）
├── tools-image-win.html    # 详情页：图片浏览器 ImageBrowser（功能 / 开源地址 / 下载）
├── lyrics-*.html           # 歌词页：Baby Blue / 答案在风中飘扬 / 你不要那样看着我的眼睛
├── prose-*.html            # 文章页：僵尸新娘·求婚词 / 下厨房 slogan / 小王子 / 与妻书
├── poetry-*.html           # 诗词页：诗经 15 首 / 苏轼 5 篇 / 辛弃疾 11 首
├── guide.html              # 功能页：双截棍棍花教学
├── surfskate.html          # 功能页：陆地冲浪板
├── tetris.html             # 功能页：俄罗斯方块小游戏
├── psoriasis.html          # 功能页：银屑病科普（含附件下载）
├── site.json               # 站点常量：域名、站名、OG 封面、sitemap 优先级、noindex
├── robots.txt / sitemap.xml # 由 tools/seo.py 生成，勿手改
├── manifest.json           # PWA 清单（站名 / 图标 / 主题色 / 启动方式）
├── favicon.svg             # 站点图标（b-peach 深色剪影，浅色标签栏用）
├── favicon.ico             # 站点图标（多尺寸 ICO 兜底）
├── favicon-16.png / favicon-32.png # 站点图标 PNG 兜底
├── apple-touch-icon.png    # iOS 主屏图标 180×180
├── icon-512.png            # PWA / 通用大图标 512×512
├── src/                    # 开发态源码（可读，人工编辑）
│   ├── css/style.css       # 全站唯一样式表
│   └── js/*.js             # 各页面脚本
├── assets/                 # 构建产物 + 静态资源（随仓库部署）
│   ├── css/style.css       # 由 src/css 压缩生成
│   ├── js/*.js             # 由 src/js 压缩生成
│   ├── audio/*.m4a|mp3     # 歌词页音频（必须随部署下发）
│   ├── docs/               # 页面附件：指南 PDF / 诊疗记录 MD
│   ├── icons/              # 站点图标源（b-peach）：mark-white.svg（深色主题用）/ mark-*-1024.png / avatar-1024.png / avatar-512.png
│   └── og-cover.png        # 社交分享封面 1200×630
├── tools/
│   ├── build.mjs           # 构建：src → assets（压缩）
│   ├── seo.py              # 元信息同步：SEO 块 / robots / sitemap / 资源版本号
│   └── check.py            # 提交前自检
├── server/                 # 服务器端脚本（不随静态站部署，见「服务器状态监控」）
│   ├── server-status.sh    # 采集服务器 / Nginx / Xray 状态，输出 JSON
│   ├── server-status.service / .timer            # 实时快照，每 30 秒
│   └── server-status-history.service / .timer    # 历史采样，每 2 小时
├── package.json            # 构建脚本与 devDependency（esbuild）
├── .editorconfig           # UTF-8 / LF / 缩进
├── .gitattributes          # 二进制文件规则（含音频）
└── README.md
```

### 页面清单

共 21 个页面，19 个进 sitemap（`404.html` 与 `server-status.html` 除外）。

| 页面 | 文件 | 说明 |
|---|---|---|
| 首页 | `index.html` | 站名、功能卡入口（不展示声明） |
| 404 | `404.html` | 大号 `404` + 六句古诗词随机显示；`noindex` |
| 文库（目录） | `library.html` | 歌词 3 篇 / 文章 4 篇 / 诗词 3 组，按篇名字典序 |
| 文库 · 歌词 | `lyrics-baby-blue.html` | Badfinger《Baby Blue》中英对照，附音乐播放器 |
| 文库 · 歌词 | `lyrics-blowing-in-the-wind.html` | 鲍勃·迪伦《答案在风中飘扬》中英对照，附音乐播放器 |
| 文库 · 歌词 | `lyrics-dont-look-at-me.html` | 蔡琴《你不要那样看着我的眼睛》，附音乐播放器 |
| 文库 · 文章 | `prose-corpse-bride-vow.html` | 电影《僵尸新娘》婚礼誓词 |
| 文库 · 文章 | `prose-kitchen-slogans.html` | 下厨房品牌文案 107 条 |
| 文库 · 文章 | `prose-little-prince.html` | 《小王子》第 XX、XXI 章 |
| 文库 · 文章 | `prose-letter-to-wife.html` | 林觉民《与妻书》 |
| 文库 · 诗词 | `poetry-shijing.html` | 《诗经》15 首 |
| 文库 · 诗词 | `poetry-sushi.html` | 苏轼 4 首词 + 《后赤壁赋》 |
| 文库 · 诗词 | `poetry-xinqiji.html` | 辛弃疾 11 首 |
| 工具（目录） | `tools.html` | 开源工具列表：Android 相册 / Windows 图片浏览器 |
| 工具 · 桃花源 | `tools-image-android.html` | PeachGallery：浏览 / 幻灯片 / 视频 / 找重，附 1.0 版 APK 下载 |
| 工具 · 图片浏览器 | `tools-image-win.html` | ImageBrowser：预览 / 压缩转换 / 找相似 / 整理，附 v2.0 版下载 |
| 双截棍棍花 | `guide.html` | 8 节教学 |
| 陆地冲浪板 | `surfskate.html` | 7 节教学 |
| 俄罗斯方块 | `tetris.html` | 10 × 20 棋盘小游戏 |
| 银屑病科普 | `psoriasis.html` | 依据 2023 版指南：诱因 / 治疗 / 药物 / 副作用，附个案解析与附件下载 |
| 服务器状态 | `server-status.html` | 隐藏页：服务器 / Nginx / Xray 运行状态仪表盘；`noindex` |

---

## 二、开发规范

### 1. 样式规范

样式统一在 `src/css/style.css`，文件首部有分节目录，新增代码接在对应分节下并同步目录。

- 颜色、字体、圆角一律用 CSS 变量（`:root`），禁止硬编码色值；`rgba()` 只允许在需要透明度时派生，色相须与变量同源；
- 类名短横线连接（`.jump-card`），状态修饰用 `is-` 前缀；404 页类统一 `nf-` 前缀；
- 页面内联 SVG 的配色统一用 05 节 `.svg-fill-*` / `.svg-stroke-*` 类，禁止在 HTML 写死 `fill` / `stroke` 色值或内联 `style`；
- `.sr-only` 是唯一「视觉隐藏」类（保留屏幕阅读器可达）；
- 断点统一 `860px`；动效须在 `@media (prefers-reduced-motion:reduce)` 中关闭（含 `scroll-behavior:smooth`）；
- `:root` 声明 `color-scheme:dark`；
- 文库正文页 `<body class="read">` 走阅读排版（微软雅黑、行距 2.0）；中英对照用 `.bi-pair`（`.bi-en` 上、`.bi-zh` 下）；诗词一篇一个 `.poem`；
- 流光品牌图标（18 节）只用新增类：首页 `.shell-logo`；二 / 三级页 `.hero-mark` / `.hero-mark-img`。尺寸取 `--mark-size`、留白取 `--mark-gap`、光晕取 `--mark-glow`（均在 `:root` 声明，色相与 `--blue` / `--text-invert` 同源）；`.shell-logo` 与 `.shell-word` 共用 `shell-sheen` 渐变与 em 位移，相位保持一致；二 / 三级页只展示与首页同源的剪影图标和蓝色柔光，不加圆圈 / 底盘 / 扫光，且 `.hero` 仅补 `display:flow-root` 包住左浮动图标，不得改动其它原有规则；首页流光动效须在 `prefers-reduced-motion:reduce` 下关闭，窄屏（`860px`）下图标缩小并收紧留白。

### 2. 组件规范

- **站尾**：所有页面统一使用首页同款页脚（绿色状态点 + `zhouxianglh/shell` 仓库链接），由 `assets/js/site-footer.js` 注入，宿主固定写 `<div id="site-footer"></div>`；页脚不按页面变化，不展示站点声明或「个人服务器 · 开发中，内容可能随时变更」提示；
- **隐藏入口（服务器状态页）**：在首页连续点击站名 logo（`.shell-mark`）5 次跳转到 `server-status.html`，实现于 `home.js`，不改变视觉、无明示提示；
- **章节导航高亮**：`main.js`，页面存在 `.nav-inner` 时自动生效；
- **404 随机诗句**：`notfound.js`，数据在文件顶部 `VERSES`；HTML 里的那句是无脚本兜底，须与 `VERSES[0]` 一致；
- **歌词页音乐播放器**：`music-player.js`，内联在正文小节标题（h2）旁；音频路径按页面映射在 `SONGS` 常量里。默认不播放，点击后单曲循环（`audio.loop`）、`preload="none"`（点播放才拉取）、无进度条不可拖动，再点一次暂停。新增歌词页带音频时：音频放 `assets/audio/`（ASCII 文件名），在 `SONGS` 加一条映射；
- **首页 logo 流光图标**：图标固定在 `.shell-mark` 内、`shell` 文字之前，写法固定为：
  ```html
  <div class="shell-mark" role="img" aria-label="shell">
    <span class="shell-logo" aria-hidden="true"></span>
    <span class="shell-word">shell</span>
  </div>
  ```
  `.shell-logo` 用 `mask` 引用 `assets/icons/mark-white.svg`（源码中写 `../icons/mark-white.svg`），填充与 `.shell-word` 相同的线性渐变，共用 `shell-sheen 9s linear infinite` 与 em 位移关键帧，保证图标与 logo 文字流光同步、循环无跳变；不改动 `.shell-mark` 原有对齐结构。
- **二 / 三级页头部品牌图标**：**二级 / 三级页面**（凡含 `<header class="hero">` 的页面：文库与工具目录页、各功能页、文库正文页、工具详情页）必须在 `.crumb` 面包屑之后、标题（`<h1>` 或 `.hero-title`）之前插入图标块，位置与写法固定：
  ```html
  <div class="hero-mark">
    <img class="hero-mark-img" src="assets/icons/mark-white.svg" alt="shell 站点图标" width="140" height="140">
  </div>
  ```
  图标源固定为 `assets/icons/mark-white.svg`（与首页 logo 左侧图标同源）；样式参考首页 logo 图标，只保留剪影本体和蓝色柔光，**不加圆圈、底盘、流光环或扫光层**，不写内联样式。`.hero-mark` 左浮动在头部标题块左侧（桌面 `--mark-size:140px`、右侧留白 `--mark-gap:32px`，窄屏缩到 `64px`），不改变标题、描述、指标的字体与配色；`.hero` 仅补 `display:flow-root` 包住浮动。一级页面（`index.html`）与无头部页（`404.html`、`server-status.html`）不加；
- **站点图标**：根目录 `favicon.svg`（深色剪影）/ `favicon.ico` / `favicon-16.png` / `favicon-32.png` / `apple-touch-icon.png` / `icon-512.png` 与 `assets/icons/` 下的图标源同出一套（b-peach），`<link rel="icon">` 与 `manifest.json` 由 `tools/seo.py` / 人工维护，换图时成套替换，勿混用两套图形。

### 3. 新增页面

1. 复制 `guide.html` 为骨架，改 `<title>`（格式：`页面名 | shell`，首页除外）与 `<meta name="description">`；
2. 优先复用现有组件类，不写内联 `<style>`；交互逻辑收敛到 `src/js/` 独立脚本，样式接在 `style.css` 对应分节；
3. 页面必须有且只有一个 `<h1>`（视觉不需要时用 `.sr-only`）；面包屑首项指向首页 `&larr; shell`；有 `<header class="hero">` 的页面按「二 · 2 组件规范」在 `.crumb` 之后插入头部流光图标块；
4. 在 `index.html` 的 `.jump-list` 加一张功能卡；文库页还要在 `library.html` 按字典序插入条目；
5. 跑构建与自检（见第 6 节），同步更新 README 的目录结构与页面清单。

### 4. 元信息与 SEO

元信息（canonical / Open Graph / JSON-LD / sitemap / 资源版本号）以文件形式存在仓库，由 `tools/seo.py` 生成。

- **标记块只读**：`<!-- seo:start -->` 到 `<!-- seo:end -->` 之间是生成物，手改会被覆盖；要改就改 `site.json` 或页面自己的 `title` / `description`，再重跑工具；
- **工具不写文案**：标题与描述由页面自己决定，工具只做派生；
- **不写 `<lastmod>`**：静态站无可信变更时间，宁可省略；
- **`noindex` 页面**（`404.html`、`server-status.html`）不进 sitemap、不写 canonical；
- **资源版本号**用内容哈希（md5 前 8 位），内容不变则版本不变；
- **面包屑分四种**：首页 / 文库 / 工具目录 / 游戏 / 404 不生成；文库正文「shell > 文库 > 页面」、工具详情「shell > 工具 > 页面」三级；独立功能页「shell > 页面」两级。新增三级页面需在 `tools/seo.py` 的 `PAGE_KINDS` 注册对应面包屑模式。

### 5. 代码规范

前端脚本（`src/js/`）：

1. 原生 ES5 写法（`var` / `function`），IIFE 包裹并 `'use strict'`，不引第三方库；
2. 一个脚本只服务一类页面，找不到目标元素就直接退出不报错；
3. 脚本放 `</body>` 前，页面数据放脚本顶部常量，不用内联 `<script>` 或 `data-*`；
4. 高频事件节流：`scroll`/`resize` 用 `requestAnimationFrame` 合并；监听带 `{ passive: true }`；
5. 写文本用 `textContent`（站尾组件是唯一例外）；
6. 本地存储读写 `try/catch` 静默降级；页面切后台释放资源（`visibilitychange`）；
7. 交互元素用 `<a>` / `<button type="button">`，不用 `<div>` 加点击事件。

工具脚本（`tools/`）：

1. 只用 Python / Node 标准库或已声明的 devDependency，输出确定、幂等；
2. 有错就非零退出；只改自己负责的文件；中文全角标点。

### 6. 构建与部署

```bash
npm install           # 首次：安装 devDependency（esbuild）
npm run build         # 压缩 src/ → assets/，并刷新 seo.py 资源版本号
python tools/check.py # 提交前自检（0 error 才可提交）
```

构建只做**压缩**，不打包、不改 HTML：`src/css/*.css` → `assets/css/*.css`、`src/js/*.js` → `assets/js/*.js`。产物入库，服务器无需 Node。

部署：纯静态，把仓库文件放入任意静态托管即可。**应排除的开发文件**：`README.md` / `LICENSE` / `tools/` / `src/` / `site.json` / `package.json` / `package-lock.json` / `.gitignore` / `.editorconfig` / `.gitattributes`（`node_modules/` 已被 `.gitignore` 排除，不进仓库）。`assets/audio/` 必须随部署下发。

速度说明：压缩可减少传输体积；访问延迟的主因在网络路由（Cloudflare 免费版回源），建议在 Cloudflare 对 `.html` 设短缓存（或 CDN 加速）以降低 TTFB。

### 7. 交付前自检

```bash
python tools/check.py
```

覆盖：DOCTYPE / `lang` / viewport / title / description、SEO 块与 canonical、JSON-LD 可解析、容器标签闭合、站内链接与锚点、重复 id、资源版本号与文件哈希一致、sitemap / robots 一致性、可达性、`src/css/style.css` 无硬编码色值。

人工补查：三档宽度无横向滚动；站尾注入正常且全站页脚一致（仅绿色状态点 + 仓库链接，无声明与状态提示文案）；首页与 404 不出现内容级提示；首页 logo 左侧流光图标与文字动画同步；二级 / 三级页面头部左侧品牌图标（剪影 + 柔光，无圆圈特效）显示正常、窄屏不压标题；游戏页键盘与触屏均可操作；文库页链接真实存在且字典序、诗词页锚点全部命中；404 随机诗句不连续重复；歌词页音乐播放器点击可播放且单曲循环；首页连续点击站名 logo 5 次可跳转服务器状态页。

---

## 三、服务器状态监控

站点提供一张**隐藏的服务器状态仪表盘**（`server-status.html`，`noindex`）：展示服务器（CPU / 内存 / 磁盘 / 运行时长 / 最近重启）、Nginx（版本 / 运行时长 / 活跃连接 / 累计请求）、Xray（运行时长 / 入站监听），以及近 7 天每 2 小时采样的 CPU / 内存 / 磁盘趋势曲线。入口见「二 · 2 组件规范」。

### 原理

浏览器无法直接执行 `systemctl` / 读 `/proc`，因此由服务器端脚本采集后写为静态 JSON，前端 `fetch` 读取：

- `server-status.sh` 采集三类状态，输出到 `/var/www/html/`；
- 实时快照 `server-status.json`：`server-status.timer` 每 30 秒刷一次，前端打开页面时读取最近一次采样数据（不自动刷新）；
- 历史点 `server-status-history.json`（数组，最多 84 点 = 7 天）：`server-status-history.timer` 每 2 小时追加一点；
- Nginx 需启用 `stub_status`（仅本机可达，见下）才能采到活跃连接与请求计数；
- 两个 JSON 由 Nginx 设 `Cache-Control: no-store`，保证前端拿到最新值。

**安全边界**：脚本只输出「服务是否运行 / 端口监听 / CPU / 内存 / 磁盘 / 运行时长 / 重启时间 / 请求计数」等非敏感状态，绝不输出 UUID、密钥、REALITY 私钥、配置文件内容。

### 部署

脚本与单元文件位于仓库 `server/` 目录，**不随静态站部署**（不在网站根），需手动放到服务器：

```bash
# 1. 上传脚本与单元文件
scp server/server-status.sh          root@<host>:/tmp/
scp server/server-status.service      root@<host>:/tmp/
scp server/server-status.timer        root@<host>:/tmp/
scp server/server-status-history.service root@<host>:/tmp/
scp server/server-status-history.timer   root@<host>:/tmp/

# 2. 安装并启用（脚本去 CR、装到 /usr/local/bin，单元到 /etc/systemd/system）
ssh root@<host> '
  for f in server-status.sh server-status.service server-status.timer \
           server-status-history.service server-status-history.timer; do
    sed -i "s/\r$//" /tmp/$f
  done
  install -m 755 /tmp/server-status.sh /usr/local/bin/server-status.sh
  install -m 644 /tmp/server-status.{service,timer} \
    /tmp/server-status-history.{service,timer} /etc/systemd/system/
  systemctl daemon-reload
  systemctl enable --now server-status.timer server-status-history.timer
'
```

### Nginx 配置

站点配置需两处配合（见线上 `https-site.conf`）：

1. 状态 JSON 不缓存：

```nginx
location = /server-status.json        { try_files $uri =404; add_header Cache-Control "no-store"; }
location = /server-status-history.json { try_files $uri =404; add_header Cache-Control "no-store"; }
```

2. `stub_status` 仅本机可达，供脚本采集活跃连接与请求计数：

```nginx
location = /nginx_status {
    stub_status;
    allow 127.0.0.1;
    deny all;
}
```

### 依赖

脚本依赖服务器已安装 `jq`（拼 JSON）、`curl`（读 stub_status）、`ss` / `systemctl` / `ps` / `df` / `awk` / `nproc`。历史点上限在 `server-status.sh` 顶部 `KEEP=84`。

---

## 四、服务器与 CDN 配置

以下配置作用于**服务器端 / Cloudflare**，不在仓库的静态文件中，改动需登录服务器或 Cloudflare 控制台（详见线上 `https-site.conf`）。

### 1. 缓存策略

- **源站 Nginx**（`https-site.conf`）：
  - `css|js|svg|ico|webmanifest|woff2` → `max-age=31536000, immutable`（文件名带内容哈希，可安全长缓存）；
  - 内容型资源（`png|jpe?g|gif|webp|avif|m4a|mp3|aac|ogg|wav|flac|pdf|md|docx?|xlsx?|pptx?|zip|txt`）→ `max-age=31536000`；
  - 其余走 `location /`：`max-age=0, s-maxage=300`（HTML 由 CDN 缓存 5 分钟，浏览器不缓存）。
- **Cloudflare 缓存规则**：默认缓存列表不含 `m4a`、`md` 等扩展名，已通过 Cache Rule（`http_request_cache_settings` 阶段）将音乐 / 文档 / 图片扩展名统一设为 `cache: true`。
- **注意**：缓存期 1 年且文件名固定，更新资源后需在 Cloudflare 手动 Purge Cache 才即时生效。

### 2. 防盗链（Hotlink Protection）

双层防护，防止把本站当 OSS 外链：

- **Nginx 源站层**：对内容型资源（图片 / 音频 / 文档）加 `valid_referers none blocked server_names ~\.zhouxianglh\.bond`——第三方域名盗链返回 `403`，空 Referer（直接输 URL、收藏夹、隐私模式、爬虫）放行；CSS / JS 不受影响。
- **Cloudflare 层**：Hotlink Protection 开启（仅保护图片，音频 / 文档靠 Nginx 层兜底）。

### 3. Markdown MIME 映射

Nginx 默认 `mime.types` 不含 `.md`，浏览器会以 `application/octet-stream` 直接下载。已在 `mime.types` 补充：

```nginx
text/markdown                                     md;
```

此后 `assets/docs/` 下的 `.md` 文件返回 `Content-Type: text/markdown`，可在浏览器在线预览。
