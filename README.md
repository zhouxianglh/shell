# shell

个人静态站点：首页为极简跳转页，功能页（文库、双截棍、陆地冲浪板、俄罗斯方块）各自独立，找不到的地址落到一张带随机诗句的 404。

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
├── index.html              # 首页：站名 + 声明 + 功能卡（跳转）
├── 404.html                # 404：大号 404 + 随机诗句（Nginx error_page 接管）
├── library.html            # 目录页：文库三分部（歌词 / 文章 / 诗词）
├── lyrics-*.html           # 歌词页：Baby Blue / 答案在风中飘扬 / 你不要那样看着我的眼睛
├── prose-*.html            # 文章页：僵尸新娘·求婚词 / 下厨房 slogan / 小王子 / 与妻书
├── poetry-*.html           # 诗词页：诗经 15 首 / 苏轼 5 篇 / 辛弃疾 11 首
├── guide.html              # 功能页：双截棍棍花教学
├── surfskate.html          # 功能页：陆地冲浪板
├── tetris.html             # 功能页：俄罗斯方块小游戏
├── site.json               # 站点常量：域名、站名、OG 封面、sitemap 优先级、noindex
├── robots.txt / sitemap.xml # 由 tools/seo.py 生成，勿手改
├── manifest.json           # PWA 清单（站名 / 图标 / 主题色 / 启动方式）
├── favicon.svg             # 站点图标
├── apple-touch-icon.png    # iOS 主屏图标 180×180
├── icon-512.png            # PWA / 通用大图标 512×512
├── src/                    # 开发态源码（可读，人工编辑）
│   ├── css/style.css       # 全站唯一样式表
│   └── js/*.js             # 各页面脚本
├── assets/                 # 构建产物 + 静态资源（随仓库部署）
│   ├── css/style.css       # 由 src/css 压缩生成
│   ├── js/*.js             # 由 src/js 压缩生成
│   ├── audio/*.m4a|mp3     # 歌词页音频（必须随部署下发）
│   └── og-cover.png        # 社交分享封面 1200×630
├── tools/
│   ├── build.mjs           # 构建：src → assets（压缩）
│   ├── seo.py              # 元信息同步：SEO 块 / robots / sitemap / 资源版本号
│   └── check.py            # 提交前自检
├── package.json            # 构建脚本与 devDependency（esbuild）
├── .editorconfig           # UTF-8 / LF / 缩进
├── .gitattributes          # 二进制文件规则（含音频）
└── README.md
```

### 页面清单

共 16 个页面，15 个进 sitemap（`404.html` 除外）。

| 页面 | 文件 | 说明 |
|---|---|---|
| 首页 | `index.html` | 站名、站点声明、功能卡入口 |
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
| 双截棍棍花 | `guide.html` | 8 节教学 |
| 陆地冲浪板 | `surfskate.html` | 7 节教学 |
| 俄罗斯方块 | `tetris.html` | 10 × 20 棋盘小游戏 |

---

## 二、开发规范

### 1. 样式规范

样式统一在 `src/css/style.css`，文件首部有分节目录，新增代码接在对应分节下并同步目录。

- 颜色、字体、圆角一律用 CSS 变量（`:root`），禁止硬编码色值；`rgba()` 只允许在需要透明度时派生，色相须与变量同源；
- 类名短横线连接（`.jump-card`），状态修饰用 `is-` 前缀；404 页类统一 `nf-` 前缀；
- `.sr-only` 是唯一「视觉隐藏」类（保留屏幕阅读器可达）；
- 断点统一 `860px`；动效须在 `@media (prefers-reduced-motion:reduce)` 中关闭（含 `scroll-behavior:smooth`）；
- `:root` 声明 `color-scheme:dark`；
- 文库正文页 `<body class="read">` 走阅读排版（微软雅黑、行距 2.0）；中英对照用 `.bi-pair`（`.bi-en` 上、`.bi-zh` 下）；诗词一篇一个 `.poem`。

### 2. 组件规范

- **站尾与声明**：由 `assets/js/site-footer.js` 注入，声明文案只在 `SITE_DECL` 维护一处；页面写法见文件内注释（首页 / 带 `data-safety` 内容页 / 普通内容页三选一）；
- **章节导航高亮**：`main.js`，页面存在 `.nav-inner` 时自动生效；
- **404 随机诗句**：`notfound.js`，数据在文件顶部 `VERSES`；HTML 里的那句是无脚本兜底，须与 `VERSES[0]` 一致；
- **歌词页音乐播放器**：`music-player.js`，内联在歌词标题（h1）旁；音频路径按页面映射在 `SONGS` 常量里。默认不播放，点击后单曲循环（`audio.loop`）、`preload="none"`（点播放才拉取）、无进度条不可拖动，再点一次暂停。新增歌词页带音频时：音频放 `assets/audio/`（ASCII 文件名），在 `SONGS` 加一条映射。

### 3. 新增页面

1. 复制 `guide.html` 为骨架，改 `<title>`（格式：`页面名 | shell`，首页除外）与 `<meta name="description">`；
2. 优先复用现有组件类，不写内联 `<style>`；交互逻辑收敛到 `src/js/` 独立脚本，样式接在 `style.css` 对应分节；
3. 页面必须有且只有一个 `<h1>`（视觉不需要时用 `.sr-only`）；面包屑首项指向首页 `&larr; shell`；
4. 在 `index.html` 的 `.jump-list` 加一张功能卡；文库页还要在 `library.html` 按字典序插入条目；
5. 跑构建与自检（见第 6 节），同步更新 README 的目录结构与页面清单。

### 4. 元信息与 SEO

元信息（canonical / Open Graph / JSON-LD / sitemap / 资源版本号）以文件形式存在仓库，由 `tools/seo.py` 生成。

- **标记块只读**：`<!-- seo:start -->` 到 `<!-- seo:end -->` 之间是生成物，手改会被覆盖；要改就改 `site.json` 或页面自己的 `title` / `description`，再重跑工具；
- **工具不写文案**：标题与描述由页面自己决定，工具只做派生；
- **不写 `<lastmod>`**：静态站无可信变更时间，宁可省略；
- **`noindex` 页面**（当前只有 `404.html`）不进 sitemap、不写 canonical；
- **资源版本号**用内容哈希（md5 前 8 位），内容不变则版本不变；
- **面包屑分三种**：首页 / 文库 / 游戏 / 404 不生成；文库正文「shell > 文库 > 页面」三级；独立功能页「shell > 页面」两级。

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

人工补查：三档宽度无横向滚动；站尾与声明注入正常、首页与 404 不出现内容级提示；游戏页键盘与触屏均可操作；文库页链接真实存在且字典序、诗词页锚点全部命中；404 随机诗句不连续重复；歌词页音乐播放器点击可播放且单曲循环。
