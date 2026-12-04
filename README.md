# 桃花源（Peach Blossom Land）

个人静态站点。首页为极简跳转页，每个功能对应一张卡片，点击进入独立页面；找不到的地址落到一张带随机诗句的 404。

技术形态：HTML + CSS + 原生 JS，**无框架、无构建步骤、无外部依赖**，双击 `index.html` 即可运行。

元信息（canonical / Open Graph / JSON-LD / sitemap / 资源版本号）以**文件形式存放在仓库里**，不在部署时生成，见「二 · 4 元信息与 SEO」。

---

## 一、网站介绍

### 定位与风格

| 项 | 说明 |
|---|---|
| 站名 | `桃花源 Peach Blossom Land`（简称「桃花源」，GitHub 仓库名沿用 `shell`） |
| 形态 | 纯静态跳转站 + 功能页 + 404 |
| 视觉 | GitHub 深色风格：深底、细边框、单色强调，等宽字体承担元信息（编号、标签、代码） |
| 首页 | 极简：站名动效 + 站点声明 + 功能卡，不放任何具体页面的内容介绍或内容级提示 |
| 404 | 同一套壳层：终端光标式的 `404` 顶替站名，功能卡的位置换成一句随机古诗词 |
| 交互 | 首页仅站名动效与卡片悬浮反馈；页面内交互（如游戏操作）由各自脚本实现，CSS 动效统一遵循 `prefers-reduced-motion` |

### 目录结构

```
shell/
├── index.html              # 首页：桃花源站名 + 声明 + 功能卡（跳转）
├── 404.html                # 404：大号 404 + 随机诗句（由 Nginx error_page 接管）
├── library.html            # 目录页：文库三分部（歌词 / 文章 / 诗词）的阅读目录
├── lyrics-baby-blue.html             # 文库正文：Baby Blue（中英对照）
├── lyrics-blowing-in-the-wind.html   # 文库正文：答案在风中飘扬（中英对照）
├── lyrics-dont-look-at-me.html       # 文库正文：你不要那样看着我的眼睛（中文，附音乐播放器）
├── prose-corpse-bride-vow.html       # 文库正文：僵尸新娘·求婚词（中英对照）
├── prose-kitchen-slogans.html        # 文库正文：下厨房用过的那些 slogan（107 条）
├── prose-little-prince.html          # 文库正文：小王子·节选（第 XX / XXI 章）
├── prose-letter-to-wife.html         # 文库正文：与妻书
├── poetry-shijing.html               # 文库正文：诗经 15 首
├── poetry-sushi.html                 # 文库正文：苏轼 5 篇（4 词 + 后赤壁赋）
├── poetry-xinqiji.html               # 文库正文：辛弃疾 11 首
├── guide.html              # 功能页：双截棍棍花教学
├── surfskate.html          # 功能页：陆地冲浪板结构、选桥与保养
├── tetris.html             # 功能页：俄罗斯方块小游戏
├── site.json               # 站点常量：域名、站点名、作者、OG 封面、sitemap 优先级、noindex
├── robots.txt              # 由 tools/seo.py 生成，勿手改
├── sitemap.xml             # 由 tools/seo.py 生成，勿手改
├── favicon.svg             # 站点图标（SVG，随系统缩放不糊）
├── apple-touch-icon.png    # iOS 主屏图标 180×180
├── icon-512.png            # PWA / 通用大图标 512×512
├── manifest.json           # PWA 清单（站名 / 图标 / 主题色 / 启动方式），由各页 <head> 引用
├── tools/
│   ├── seo.py              # 元信息同步：head SEO 块 / robots / sitemap / 资源版本号
│   └── check.py            # 提交前自检：结构 / 链接 / 索引 / 缓存 / 可达性
├── assets/
│   ├── css/
│   │   └── style.css       # 全站唯一样式表（01–07 教学页，08–12 框架 / 首页 / 站尾，13 游戏页，14 文库，15 404，16 音乐播放器）
│   ├── js/
│   │   ├── main.js         # 章节导航滚动高亮（仅教学页生效）
│   │   ├── music-player.js # 歌词页悬浮音乐播放器（单曲循环、不可拖动进度）
│   │   ├── notfound.js     # 404 随机诗句（仅 404 生效）
│   │   ├── tetris.js       # 俄罗斯方块逻辑与 canvas 渲染（仅游戏页生效）
│   │   └── site-footer.js  # 站尾与声明组件（全站共用，声明唯一数据源）
│   ├── audio/              # 歌词页音频（m4a / mp3，按需加载）
│   └── og-cover.png        # 社交分享封面 1200×630
├── .editorconfig           # 统一 UTF-8 / LF / 2 空格缩进
├── .gitattributes          # 强制 LF 存储，二进制文件不参与换行转换
├── LICENSE                 # Apache License 2.0
└── README.md
```

### 页面清单

| 页面 | 文件 | 说明 |
|---|---|---|
| 首页 | `index.html` | 站名 `桃花源 Peach Blossom Land`、站点声明、功能卡入口 |
| 404 | `404.html` | 大号 `404` + 六句古诗词随机显示，附回首页与文库的出口；`noindex`，不进 sitemap |
| 文库（目录） | `library.html` | 三段目录：歌词 3 篇 / 文章 4 篇 / 诗词 3 组共 31 首，条目按篇名字典顺序，点击进正文页 |
| 文库 · 歌词 | `lyrics-baby-blue.html` | Badfinger《Baby Blue》，4 段 × 19 组，英文原词在上、中文译句在下，附悬浮音乐播放器 |
| 文库 · 歌词 | `lyrics-blowing-in-the-wind.html` | 鲍勃·迪伦《答案在风中飘扬》，3 段 × 24 组英文原词在上、中文译句在下，附悬浮音乐播放器 |
| 文库 · 歌词 | `lyrics-dont-look-at-me.html` | 蔡琴《你不要那样看着我的眼睛》，2 段中文歌词，附悬浮音乐播放器 |
| 文库 · 文章 | `prose-corpse-bride-vow.html` | 电影《僵尸新娘》婚礼誓词，4 组中英对照 |
| 文库 · 文章 | `prose-kitchen-slogans.html` | 下厨房品牌文案 52 条 + 周刊标题 55 条，共 107 条 |
| 文库 · 文章 | `prose-little-prince.html` | 《小王子》第 XX、XXI 章（玫瑰园与狐狸），对话体 |
| 文库 · 文章 | `prose-letter-to-wife.html` | 林觉民《与妻书》，6 段正文 + 附言 |
| 文库 · 诗词 | `poetry-shijing.html` | 《诗经》15 首（国风 13 + 小雅 2），每首带译文 |
| 文库 · 诗词 | `poetry-sushi.html` | 苏轼 4 首词 + 《后赤壁赋》 |
| 文库 · 诗词 | `poetry-xinqiji.html` | 辛弃疾 11 首 |
| 双截棍棍花 | `guide.html` | 8 节正文：表演型思路、器材、力学要点、单圈基本功、九个花式、编排流程、舞台呈现、训练计划与答疑 |
| 陆地冲浪板 | `surfskate.html` | 7 节正文：认识陆冲、结构拆解、弹簧桥与 PU 桥、按身高与玩法选购、上手与调校、保养周期、常见问题 |
| 俄罗斯方块 | `tetris.html` | 10 × 20 棋盘小游戏：七袋随机、幽灵落点、等级提速、本机最高分，键盘与触屏双输入 |

共 16 个页面，其中 15 个进 sitemap（`404.html` 除外）。

### 站点信息

| 项 | 值 |
|---|---|
| 仓库 | <https://github.com/zhouxianglh/shell> |
| 默认分支 | `main` |
| 许可 | Apache License 2.0（见 `LICENSE`） |
| 部署 | 个人服务器 + Nginx + Cloudflare，静态托管，无需编译 |
| 状态 | 开发中，功能与内容可能随时调整 |

---

## 二、开发规范

### 1. 样式规范

所有样式集中在 `assets/css/style.css`，文件首部有分节目录，新增代码请接在对应分节下并同步目录。

**颜色、字体、圆角一律使用 CSS 变量**（定义在 `:root`），禁止硬编码色值：

| 变量 | 用途 |
|---|---|
| `--bg` / `--bg-elev` / `--bg-elev-2` | 页面底色 / 卡片 / 卡片悬浮层 |
| `--border` / `--border-soft` / `--border-strong` | 边框 / 分隔线 / 悬浮态描边 |
| `--divider` | 弱分隔符（如站尾竖线） |
| `--text` / `--text-strong` / `--muted` | 正文 / 标题 / 次要文字 |
| `--text-dim` / `--text-faint` / `--text-ghost` | 三级递减的弱化文字，用于元信息与占位 |
| `--text-invert` | 反白文字（选区等） |
| `--blue` / `--green` / `--yellow` / `--red` / `--purple` / `--accent-orange` | 强调色（链接、状态、警示、代码） |
| `--mono` / `--sans` | 等宽字体 / 正文字体 |
| `--read` | 阅读字体（微软雅黑优先），仅 `body.read` 的文库正文页使用 |

允许 `rgba()` 派生半透明层，但**色相必须与变量同源**，且只在需要透明度时使用（例如 `rgba(88,166,255,.12)` 对应 `--blue`）。`tools/check.py` 会把 `:root` 之外的十六进制色值报为警告。

其他约定：

- 类名用短横线连接（`.jump-card`），状态修饰用 `is-` 前缀（`.is-featured`）；404 页的类统一用 `nf-` 前缀（not found），不与首页壳层混用；
- 新板块优先复用既有类，不足时再加，避免为一个页面单独写一套；
- 游戏页的棋盘与下一个预览由 canvas 绘制，配色在 `assets/js/tetris.js` 里用 `getComputedStyle` 读取 `:root` 变量，脚本中不写死色值；游戏样式统一接在第 13 节；游戏页的面板用 `.board-panel`，不要复用 06 节的通用 `.panel`（内边距不同，会串味）；
- 文库页（14 节）走另一套排版：`<body class="read">` 时 `--read` 顶替 `--sans` 与 `--mono`，整页字体统一为微软雅黑；正文行距 2.0，诗词 2.25，比教学页松，长文阅读不挤。中文段落首行缩进 2em，诗词不缩进；
- 中英对照一律用 `.bi-pair`：`.bi-en`（斜体、弱化）在上，`.bi-zh` 在下，一组一对，禁止把两种语言塞进同一段；
- 诗词一篇一个 `.poem`，篇内小节用 `.stanza`，篇与篇之间用 `<hr class="poem-sep">` 虚线分隔；译文放 `.poem-note` 块，不混进正文行；
- 示意图在 860px 以下保留 560px 最小宽度，`.figure` 容器内可横向滑动，避免标注缩小到不可读；
- 断点统一为 `860px`，动效需在 `@media (prefers-reduced-motion:reduce)` 中关闭；`html` 的 `scroll-behavior:smooth` 也算动效，同块内改回 `auto`；
- 页面骨架固定为 `body` 纵向 flex + `min-height:100vh`，`main` 撑满剩余高度，站尾因此始终贴底；
- `:root` 声明 `color-scheme:dark`，让滚动条、表单控件等 UA 部件跟着深色走，避免白底闪烁；
- `.sr-only` 是站内唯一的「视觉隐藏」类（不用 `display:none`，那会连屏幕阅读器一起丢掉）；键盘焦点由 11 节的全局 `:focus-visible` 兜底，组件只在需要不同轮廓时覆盖。

### 2. 组件规范

**站尾与声明**由 `assets/js/site-footer.js` 统一注入，声明文案只在该文件的 `SITE_DECL` 中维护一处，页面不得另写一份。

| 使用场景 | 页面写法 | 结果 |
|---|---|---|
| 首页（声明在正文） | `<div id="site-decl"></div>` + `<div id="site-footer"></div>` | 声明注入正文，站尾只保留仓库与状态 |
| 内容页（有内容级提示） | `<div id="site-footer" data-safety></div>` | 站尾带声明，并追加内容级提示 |
| 内容页（无内容级提示） | `<div id="site-footer"></div>` | 站尾带声明，不加内容级提示（游戏页、404 即此写法） |

`SITE_DECL` 存站点级声明（与页面内容无关）；`CONTENT_NOTES` 存内容级提示（如练习安全），**只在带 `data-safety` 的页面出现，首页与 404 不得引入**。

**章节导航高亮**由 `assets/js/main.js` 提供，页面存在 `.nav-inner` 时自动生效，无则直接退出，可安全引用。

**404 随机诗句**由 `assets/js/notfound.js` 提供，数据在文件顶部的 `VERSES` 数组里，改文案只改这个数组：

```js
{ text: '众里寻他千百度。蓦然回首，那人却在，灯火阑珊处。', by: '辛弃疾《青玉案 · 元夕》' }
```

- `by` 一律写「作者《篇名》」，作者与篇名之间用「 · 」分隔，标点用全角；
- HTML 里那句是**无脚本兜底**，必须与 `VERSES[0]` 一致，脚本加载后立刻随机替换；
- 「换一句」不会连续抽到同一条；
- 页面上没有 `#nf-verse` / `#nf-line` / `#nf-by` 时脚本直接退出，不会报错。

**歌词页音乐播放器**由 `assets/js/music-player.js` 提供。音频路径按页面映射在脚本顶部的 `SONGS` 常量里（不塞进 HTML 的 `data-*`），页面只在 `</body>` 前写：

```html
<div id="music-player"></div>
<script src="assets/js/music-player.js"></script>
```

- 音频单曲循环（`audio.loop`）、`preload="none"`（点播放才拉取，不拖慢首屏）、不提供进度条 / 拖动，右侧悬浮一个播放 / 暂停圆形按钮；
- 新增歌词页带音频时：音频文件放 `assets/audio/`（文件名用 ASCII，如 `baby-blue.m4a`），在 `SONGS` 里加一条 `'页面名.html': { title, src }`；
- 不是歌词页 / 没有 `#music-player` 时脚本直接退出，不报错。

### 3. 新增页面

1. 复制 `guide.html` 作为骨架，改 `<title>`（格式：`页面名 | 桃花源`）与 `<meta name="description">`；
2. 保留 `<link rel="stylesheet" href="assets/css/style.css">`，优先复用现有组件类；交互页（如游戏）把逻辑收敛到 `assets/js/` 下的独立脚本，样式接在 `style.css` 对应分节，不在 HTML 里写内联 `<style>`；
3. 替换 `<main>` 内容，章节沿用 `.sec-head` + `<span class="sec-no">§ 0X</span>` 结构；页面必须有且只有一个 `<h1>`（视觉上不需要时用 `.sr-only`）；
4. 面包屑首项指向首页：`<a class="back" href="index.html">&larr; 桃花源</a>`；
5. 页尾按上文「组件规范」二选一写法；
6. 在 `index.html` 的 `.jump-list` 中加一张功能卡：

```html
<a class="jump-card" href="basics.html">
  <span class="jc-icon">基</span>
  <div class="jc-body">
    <h3>页面标题</h3>
    <p>一句话说明这个页面是什么。</p>
  </div>
  <span class="jc-arrow">→</span>
</a>
```

7. 跑 `python tools/seo.py`，生成该页的 head 元信息、把它收进 sitemap、刷新资源版本号；要单独调优先级就在 `site.json` 的 `sitemap` 里加一行（不写则按 `0.6 / yearly`）；
8. 跑 `python tools/check.py`，确认链接、锚点、索引、版本号全部通过；
9. 同步更新本 README 的「目录结构」与「页面清单」。

游戏页可参考 `tetris.html`：10 × 20 网格、7-bag 随机、落地后 420ms 锁定延迟、每消 10 行升一级（下落间隔 `820 - 78 × (等级 - 1)`，下限 90ms）。新游戏沿用「HTML 只放骨架，状态与渲染放 `assets/js/`，样式放 13 节」的分工，不要把逻辑塞回页面。

文库页可参考 `poetry-shijing.html`：`<body class="read">` 套上阅读模式，骨架仍是「面包屑 + `#` 标题 + 统计条 + 内容 section」，正文从 Markdown 清洗后手工排版——去掉 `<font>` 等 HTML 残留、去掉 Markdown 的 `**`/`###` 与多余空格、统一「·」中点与标点，再分节落地。新加一篇的顺序是：正文页 → 在 `library.html` 里按字典顺序插到对应分部的合适位置 → 回填首页卡片与 README → 跑 `tools/seo.py`（`CollectionPage` 的 `hasPart` 直接从 `library.html` 的 `.lib-row` 解析，不另外维护清单）；`poetry-*` 页还要在顶部 `.lib-toc` 补一条本篇锚点（编号 `#p01`、`#p02`…），编号不留空号。

### 4. 元信息与 SEO（持久化）

**原则：线上能看到的东西，仓库里必须也有。** 只在服务器上改出来的东西（插件注入的 meta、临时生成的 sitemap），下一次部署就被覆盖，而且 clone 下来复现不了。所以本站的元信息是**仓库内的文件**，部署只做「把文件放上去」。

组成部分：

| 来源 | 内容 | 谁维护 |
|---|---|---|
| 页面自身 | `<title>`、`meta description`、正文、`<h1>` | 手写 |
| `site.json` | 域名、站点名、作者、`lang`/`locale`、OG 封面、`noindex` 列表、sitemap 优先级 | 手写 |
| `manifest.json` | PWA 清单（站名、图标、主题色、启动方式） | 手写（静态文件，复用 `icon-512.png` / `apple-touch-icon.png`） |
| 生成物 | 每页 `<!-- seo:start -->` 块（canonical / OG / Twitter / JSON-LD / manifest 链接）、`robots.txt`、`sitemap.xml`、`?v=` 版本号 | `tools/seo.py` |

规则：

- **标记块只读**：`<!-- seo:start -->` 到 `<!-- seo:end -->` 之间是生成物，手改会在下次同步时被覆盖。要改就改 `site.json` 或页面自己的 `title` / `description`，然后重跑工具。
- **工具不写文案**：标题与描述永远由页面自己决定，工具只做派生（canonical = 域名 + 页面名），避免同一句话散落在脚本和 HTML 两处。
- **不写 `<lastmod>`**：静态站没有可信的内容变更时间，写 `date.today()` 只会让 sitemap 每天产生一次无意义 diff，写 git 提交时间则会在提交后立刻过期。宁可省略——搜索引擎只在 `lastmod` 可信时才采用它。
- **`noindex` 页面**（当前只有 `404.html`）：不进 sitemap、不写 canonical、`robots` 为 `noindex,follow`。列表在 `site.json` 的 `noindex` 里，工具与自检都以此为准。
- **资源版本号**用内容哈希（md5 前 8 位），不是时间戳：内容不变则版本不变，内容一变 URL 就变；配合 Cloudflare 的长缓存也不会出现「改了样式但用户还看旧的」。
- **新增静态资源**（`assets/css/*.css`、`assets/js/*.js`）自动进入版本号池（`site.json` 的 `assetGlobs`），不需要改脚本。

结构化数据约定（JSON-LD）：

- 面包屑分三种模式（`PAGE_KINDS` 第三元）：首页 / 文库 / 游戏 / 404 不生成；文库正文页生成「桃花源 > 文库 > 页面」三级；双截棍 / 陆地冲浪板这类独立功能页生成「桃花源 > 页面」两级——独立功能页不属于文库，不能再挂「文库」这一级；
- Article / CreativeWork 附带 `image`（社交封面）与 `articleSection`（文库正文 → 文库，双截棍 / 陆地冲浪板 → 各自栏目），`Person` 带 `url`；
- 面包屑末级用不含站名后缀的页面标题（如「诗经 · 十五首」而非「诗经 · 十五首 | 桃花源」）。

命令：

```bash
python tools/seo.py            # 同步（幂等，内容没变就不落盘）
python tools/seo.py --dry-run  # 只报告会改哪些文件
python tools/check.py          # 提交前自检，有 error 时退出码 1
```

典型工作流：改页面 → `seo.py` → `check.py` → 提交。改了 `style.css` 或任一带 `?v=` 的资源却忘了跑 `seo.py`，`check.py` 会以「资源版本过期」拦住。

部署端：服务器上保留 `/usr/local/bin/seo-optimize.py` 作为**兜底**（给没有元信息的旧仓库用），它检测到 `index.html` 里已有 `seo:start` 就整段跳过，不会与仓库产物打架。仓库是唯一真相。

### 5. 代码规范（JS 与工具脚本）

前端脚本（`assets/js/`）：

1. 原生 ES5 写法（`var` / `function`），IIFE 包裹并 `'use strict'`，不引第三方库、不用打包器；
2. 一个脚本只服务一类页面，开头写清「在哪些页面生效、没有目标元素时怎么退出」，例如 `main.js` 找不到 `.nav-inner` 就直接 `return`；
3. 脚本放在 `</body>` 前，不用内联 `<script>` 写逻辑；页面数据（如诗句）放在脚本顶部的常量里，不塞进 HTML 的 `data-*` 再解析；
4. 高频事件必须节流：`scroll` 用 `requestAnimationFrame` 合并，并缓存布局读数（`getBoundingClientRect` 只在初始化 / resize / load 时量），避免滚动时逐帧强制重排；`resize` 同样按帧合并，`fitBoard()` 这种要重设 canvas 尺寸的操作不能跟着事件连发；
5. 滚动、pointer 等监听一律带 `{ passive: true }`；
6. 写文本用 `textContent`，不拼 `innerHTML`；站尾组件是唯一例外（内容全在本文件内的静态常量，且需要一次成型）；
7. 本地存储读写一律 `try/catch` 静默降级（无痕模式会抛异常）；
8. 页面切到后台时释放资源：停掉按住连发的定时器，重置帧计时（`visibilitychange`）；
9. 交互元素用 `<a>` / `<button>`（`<button>` 必须写 `type="button"`），不拿 `<div>` 加点击事件骗键盘用户。

工具脚本（`tools/`）：

1. 只用 Python 标准库，3.8+ 可直接跑；不引 node、不引构建链，站点本身保持零构建；
2. 输出必须确定：同一份输入跑两次结果完全一致。所以不写时间戳、目录遍历用 `sorted()`、文件统一 UTF-8 + `\n` 换行；
3. 幂等：重复执行不产生 diff（`seo.py` 先删旧块再写新块，内容相同则不落盘）；
4. 有错就非零退出，方便挂 CI 或 git hook；
5. 只改自己负责的文件，不顺手格式化别人的代码；
6. 中文文案统一全角标点，作者与篇名之间用「 · 」。

### 6. 交付前自检

```bash
python tools/check.py
```

覆盖：DOCTYPE / `lang` / viewport / title / description、`seo:start` 标记与 canonical、JSON-LD 可解析、容器标签闭合、站内链接与页内锚点、重复 `id`、资源版本号是否与文件哈希一致、sitemap 与页面集合是否一致、robots 是否声明 sitemap、除 404 外每页能否从首页点进来、`style.css` 是否有硬编码色值。

人工再补几条机器不好判的：

- 430 / 800 / 1400 三档宽度下 `documentElement.scrollWidth ≤ innerWidth`，无横向滚动（示意图在 `.figure` 容器内独立滑动，不计入页面溢出）；
- 站尾与声明注入正常，首页与 404 不出现内容级提示；窄屏下站尾的 `|` 已隐藏，不留孤零零的竖线；
- 页面引用路径均为相对路径（`file://` 直接打开可用）；`favicon` / `apple-touch-icon` / `sitemap` 这类站点级资源用根路径 `/`，只在 HTTP 下有效，属正常；
- 游戏页键盘与触屏均可操作，暂停 / 重开正常，最高分读写失败时静默降级；
- 文库页检查三条：`getComputedStyle` 里正文 `font-family` 落到微软雅黑；`library.html` 每条链接的文件真实存在、顺序是字典序；诗词页 `.lib-toc` 的锚点全部能在本页命中，篇数与 `poem-sep` 数量对得上（n 篇至少 n-1 条虚线）；
- 404 页：随机诗句不连续重复、「换一句」可用、`prefers-reduced-motion` 下不淡入；
- 新增文案不涉及对抗、击打等内容。

### 7. 上线必备：域名与 HTTPS 收敛（避免重复收录）

canonical 统一指向 `https://www.zhouxianglh.bond/`，因此线上必须满足三点，否则同一内容会被搜索引擎按多个 URL 重复抓取、权重被摊薄：

1. **HTTP 一律 301 到 HTTPS**——`http://www.zhouxianglh.bond/` 不得直接返回 200；
2. **裸域 301 到 www**——`https://zhouxianglh.bond/` 必须跳到 `https://www.zhouxianglh.bond/`；
3. **建议开启 HSTS**，让浏览器记住只走 HTTPS。

Cloudflare 端（推荐，改完即时生效）：

- SSL/TLS → 边缘证书 → **Always Use HTTPS** 置为 `On`（解决第 1 条）；
- Rules → Redirect Rules 新增一条 301：`Hostname equals zhouxianglh.bond` → 动态重写到 `https://www.zhouxianglh.bond${uri}`（解决第 2 条）；
- SSL/TLS → 边缘证书 → **HSTS** 开启（可选，但需先确认第 1、2 条已生效，否则会把访客锁在裸域）。

源站 Nginx 兜底（Cloudflare 关掉代理时仍有效）：

```nginx
# 1) HTTP → HTTPS
server {
    listen 80;
    server_name zhouxianglh.bond www.zhouxianglh.bond;
    return 301 https://www.zhouxianglh.bond$request_uri;
}

# 2) 裸域 → www（HTTPS）
server {
    listen 443 ssl;
    server_name zhouxianglh.bond;
    # ssl_certificate ...（证书配置略）
    return 301 https://www.zhouxianglh.bond$request_uri;
}

# 3) 主站点（www）
server {
    listen 443 ssl;
    server_name www.zhouxianglh.bond;
    # ... 站点配置
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    error_page 404 /404.html;
    location = /404.html { internal; }
    location / { try_files $uri $uri/ =404; }
}
```

验证：

```bash
curl -sI http://www.zhouxianglh.bond/   # 期望 301 + Location: https://www.zhouxianglh.bond/
curl -sI https://zhouxianglh.bond/      # 期望 301 + Location: https://www.zhouxianglh.bond/
```

### 8. 性能：为什么不用构建工具

本站**刻意保持零构建**（无框架、无打包器），在现有规模下构建工具的收益不成立：

- 单页资源量小：`style.css` 35.9 KB（Brotli 后约 11 KB），页面级 JS 各 2–19 KB，图片仅站点级图标。构建工具（Vite / Webpack / esbuild）能省下的体积在 10 KB 量级，却要引入依赖、构建步骤与产物管理，得不偿失；
- 实测瓶颈在**源站回源延迟**：`https://www.zhouxianglh.bond/` 的 TTFB 约 1.5 s，而 DNS / 建连几乎为 0；Brotli 压缩（`Content-Encoding: br`）已正常开启。也就是说「慢」来自 Cloudflare 边缘到源站 VPS 的网络往返，不是资源体积——构建工具解决不了 TTFB。

真正有效的提速手段（服务器 / Cloudflare 端，仓库无需改动）：

1. **缓存 HTML**：当前 `cf-cache-status: DYNAMIC` 表示每次都回源。用 Cloudflare Cache Rules 给 `.html` 设短缓存（如 1 小时）或全站缓存，命中后 TTFB 可降到约 50 ms；
2. **保持 Brotli 与长缓存**：静态资源已带 `?v=<hash>`，可放心长缓存；HTML 短缓存或不缓存；
3. **音频按需加载**：歌词页音频 `preload="none"`，不点播放不下发，不影响首屏与其它页面。

若日后页面或脚本体积明显膨胀，再考虑引入最小化构建（只做 minify），当前没有必要。

---

## 三、本地预览与部署

```bash
# 方式一：直接双击 index.html
# 方式二：本地 HTTP 服务（相对路径与根路径资源都正常）
python -m http.server 8000   # 访问 http://localhost:8000
```

纯静态站点，把仓库文件原样放入任意静态托管（GitHub Pages、Netlify、Vercel、Nginx 目录）即可，无需编译。

本站在自己服务器上的部署方式（Nginx + Cloudflare）：

```nginx
# 站点 server 块内
error_page 404 /404.html;

location = /404.html {
    internal;          # 只允许 error_page 内部跳转进入，直接访问不生效
}

location / {
    try_files $uri $uri/ =404;
}
```

- 404 页返回的仍是 **404 状态码**（内容是给人看的，状态码是给爬虫和监控看的），不要为了让页面「正常显示」而改成 200；
- Cloudflare 默认不缓存 4xx，改完即生效；
- 服务器上的 `deploy-site.sh` 只负责「下载 tarball → 备份 → 清空 → 铺文件 → 验证」，不再负责 SEO 注入（仓库已自带），并排除 `README.md` / `LICENSE` / `tools/` / `site.json` / `.editorconfig` / `.gitattributes` 这些不该公开的开发文件；
- 资源带 `?v=<hash>`，静态资源可以放心给长缓存；HTML 保持短缓存或不缓存。

---

## 四、变更记录

### 2026-12-04 · 站名更名桃花源 + 歌词页音乐播放器

- 站名由 `shell` 更名为 `桃花源 Peach Blossom Land`（简称「桃花源」）：首页标题 / h1 / 站名、全站标题后缀 `| 桃花源`、`og:site_name`、`apple-mobile-web-app-title`、JSON-LD 与 `manifest.json` 同步更新；GitHub 仓库名沿用 `shell` 不变；
- 新增歌词页 `lyrics-dont-look-at-me.html`（蔡琴《你不要那样看着我的眼睛》，2 段中文歌词），并在 `library.html` 歌词分部插入为第 3 条（条目序号整体重排为 01–10）；
- 新增 `assets/js/music-player.js` 与 `style.css` 第 16 节：歌词页右侧悬浮播放器，单曲循环、不可拖动进度、`preload="none"` 按需加载；三个歌词页各接入对应音频（`assets/audio/`，m4a / mp3）；
- 修正 `site-footer.js` 中 `zhouxlianglh` 拼写为 `zhouxianglh`；
- 性能结论写入 README「二 · 8」：保持零构建，瓶颈在源站回源延迟（TTFB 约 1.5 s），给出 Cloudflare 缓存 / Brotli / 长缓存建议。

### 2026-12-03 · SEO 增强：结构化数据修正 + PWA 清单

- 修正 `guide.html`（双截棍）与 `surfskate.html`（陆地冲浪板）的 BreadcrumbList 语义错误：这两页此前被生成「shell > 文库 > 页面」的面包屑，但它们不属于文库，现改为「shell > 页面」两级；文库正文页保持「shell > 文库 > 页面」三级不变；
- 为 Article / CreativeWork 结构化数据补充 `image`（社交封面）与 `articleSection`（文库正文 → 文库，双截棍 / 陆地冲浪板 → 各自栏目），`Person` 增加 `url`，面包屑末级改用不含站名后缀的页面标题；
- 新增 `manifest.json`（PWA 清单）并在每页 `<head>` 增加 `manifest` 链接与 iOS 桌面图标元信息，复用既有 `icon-512.png` / `apple-touch-icon.png`；
- `tools/seo.py` 升级：`PAGE_KINDS` 第三元由布尔改为面包屑模式（`None` / `direct` / `library`），新增第四元 `articleSection`；
- README 新增「上线必备：域名与 HTTPS 收敛」一节，说明 Cloudflare 与 Nginx 两套 301 方案（HTTP→HTTPS、裸域→www），避免重复收录。

### 2026-12-03 · 元信息持久化 + 404

**持久化改造**

- 新增 `site.json` 与 `tools/seo.py`：canonical / OG / Twitter / JSON-LD / `robots.txt` / `sitemap.xml` / 资源版本号全部由仓库文件承载，15 个页面的 head 已写入实体内容，不再依赖部署后注入；
- 服务器端 `seo-optimize.py` 降级为兜底：`index.html` 已带 `seo:start` 时整段跳过；
- 新增 `tools/check.py` 自检脚本，新增 `.editorconfig`、`.gitattributes`（统一 UTF-8 / LF）。

**404 页**

- 新增 `404.html`：站名位置换成终端光标风格的 `404`，功能卡位置换成随机诗句卡片，附「换一句」「回到首页」「去文库转转」；
- 新增 `assets/js/notfound.js`（6 句诗，随机且不与上一条重复）与 `style.css` 第 15 节；
- 修正给定诗句中的两处：「我醉欲眠卿且去，明朝有意抱琴來」的「來」统一为简体「来」；「此情无计可消除，才下眉头，却上心头」出自李清照《一剪梅》，原稿标注的李煜有误，已改为李清照。同时给每句补了篇名（《青玉案 · 元夕》《声声慢》等）。

**代码优化（顺手修的）**

| 位置 | 问题 | 处理 |
|---|---|---|
| `guide.html` | `<th>表面</td>` 开始与结束标签不一致（器材对比表第 4 行） | 改为 `<td class="mono">表面</td>`，与同表其它行的行首单元格一致 |
| `assets/css/style.css` | `:root` 之外 3 处硬编码色值：`.mini` 背景 `#0d1117`、`.svg-t` / `.svg-h` 的 `fill` | 改为 `var(--bg)` / `var(--muted)` / `var(--text)` |
| `assets/css/style.css` | 无 `.sr-only`（原先靠服务器脚本追加，仓库里没有）；无全局键盘焦点样式；未声明 `color-scheme` | `.sr-only` 与 `:focus-visible` 落入 11 节，`:root` 加 `color-scheme:dark` |
| `assets/css/style.css` | `scroll-behavior:smooth` 未受 `prefers-reduced-motion` 约束 | 在该媒体查询内改回 `auto` |
| `assets/css/style.css` | 窄屏站尾的竖线分隔符会孤零零留在行尾 | 860px 以下隐藏 `.sf-sep` |
| `assets/js/main.js` | 每次 scroll 都读 `offsetTop`，且逐事件执行，滚动时反复强制重排 | 锚点位置缓存 + `requestAnimationFrame` 合帧 + `load` 后重新量一次 |
| `assets/js/tetris.js` | `resize` 连发时每次都重设 canvas 尺寸 | 按帧合并；切后台时停掉按住连发的定时器并重置帧计时 |
| `assets/js/notfound.js` | 新增；随机诗句在无脚本时没有内容 | HTML 内置兜底句，脚本只在宿主元素存在时接管 |
