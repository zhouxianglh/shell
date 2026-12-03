# shell

个人静态站点。首页为极简跳转页，每个功能对应一张卡片，点击进入独立页面。

技术形态：HTML + CSS + 原生 JS，**无框架、无构建步骤、无外部依赖**，双击 `index.html` 即可运行。

---

## 一、网站介绍

### 定位与风格

| 项 | 说明 |
|---|---|
| 站名 | `shell` |
| 形态 | 纯静态跳转站 + 功能页 |
| 视觉 | GitHub 深色风格：深底、细边框、单色强调，等宽字体承担元信息（编号、标签、代码） |
| 首页 | 极简：站名动效 + 站点声明 + 功能卡，不放任何具体页面的内容介绍或内容级提示 |
| 交互 | 首页仅站名动效与卡片悬浮反馈；页面内交互（如游戏操作）由各自脚本实现，CSS 动效统一遵循 `prefers-reduced-motion` |

### 目录结构

```
shell/
├── index.html              # 首页：shell 站名 + 声明 + 功能卡（跳转）
├── library.html            # 目录页：文库三分部（歌词 / 文章 / 诗词）的阅读目录
├── lyrics-baby-blue.html             # 文库正文：Baby Blue（中英对照）
├── lyrics-blowing-in-the-wind.html   # 文库正文：答案在风中飘扬（中英对照）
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
├── assets/
│   ├── css/
│   │   └── style.css       # 全站唯一样式表（01–07 教学页，08–12 框架 / 首页 / 站尾，13 游戏页，14 文库）
│   └── js/
│       ├── main.js         # 章节导航滚动高亮（仅教学页生效）
│       ├── tetris.js       # 俄罗斯方块逻辑与 canvas 渲染（仅游戏页生效）
│       └── site-footer.js  # 站尾与声明组件（全站共用，声明唯一数据源）
├── LICENSE                 # Apache License 2.0
└── README.md
```

### 页面清单

| 页面 | 文件 | 说明 |
|---|---|---|
| 首页 | `index.html` | 站名 `shell`、站点声明、功能卡入口 |
| 文库（目录） | `library.html` | 三段目录：歌词 2 篇 / 文章 4 篇 / 诗词 3 组共 31 首，条目按篇名字典顺序，点击进正文页 |
| 文库 · 歌词 | `lyrics-baby-blue.html` | Badfinger《Baby Blue》，4 段 × 19 组，英文原词在上、中文译句在下 |
| 文库 · 歌词 | `lyrics-blowing-in-the-wind.html` | 鲍勃·迪伦《答案在风中飘扬》，3 段 × 24 组英文原词在上、中文译句在下 |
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

### 站点信息

| 项 | 值 |
|---|---|
| 仓库 | <https://github.com/zhouxianglh/shell> |
| 默认分支 | `main` |
| 许可 | Apache License 2.0（见 `LICENSE`） |
| 部署 | 个人服务器，静态托管，无需编译 |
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

其他约定：

- 类名用短横线连接（`.jump-card`），状态修饰用 `is-` 前缀（`.is-featured`）；
- 新板块优先复用既有类，不足时再加，避免为一个页面单独写一套；
- 游戏页的棋盘与下一个预览由 canvas 绘制，配色在 `assets/js/tetris.js` 里用 `getComputedStyle` 读取 `:root` 变量，脚本中不写死色值；游戏样式统一接在第 13 节；游戏页的面板用 `.board-panel`，不要复用 06 节的通用 `.panel`（内边距不同，会串味）；
- 文库页（01 节之后的 14 节）走另一套排版：`<body class="read">` 时 `--read` 顶替 `--sans` 与 `--mono`，整页字体统一为微软雅黑；正文行距 2.0，诗词 2.25，比教学页松，长文阅读不挤。中文段落首行缩进 2em，诗词不缩进；
- 中英对照一律用 `.bi-pair`：`.bi-en`（斜体、弱化）在上，`.bi-zh` 在下，一组一对，禁止把两种语言塞进同一段；
- 诗词一篇一个 `.poem`，篇内小节用 `.stanza`，篇与篇之间用 `<hr class="poem-sep">` 虚线分隔；译文放 `.poem-note` 块，不混进正文行；
- 示意图在 860px 以下保留 560px 最小宽度，`.figure` 容器内可横向滑动，避免标注缩小到不可读；
- 断点统一为 `860px`，动效需在 `@media (prefers-reduced-motion:reduce)` 中关闭；
- 页面骨架固定为 `body` 纵向 flex + `min-height:100vh`，`main` 撑满剩余高度，站尾因此始终贴底。

### 2. 组件规范

**站尾与声明**由 `assets/js/site-footer.js` 统一注入，声明文案只在该文件的 `SITE_DECL` 中维护一处，页面不得另写一份。

| 使用场景 | 页面写法 | 结果 |
|---|---|---|
| 首页（声明在正文） | `<div id="site-decl"></div>` + `<div id="site-footer"></div>` | 声明注入正文，站尾只保留仓库与状态 |
| 内容页（有内容级提示） | `<div id="site-footer" data-safety></div>` | 站尾带声明，并追加内容级提示 |
| 内容页（无内容级提示） | `<div id="site-footer"></div>` | 站尾带声明，不加内容级提示（游戏页即此写法） |

`SITE_DECL` 存站点级声明（与页面内容无关）；`CONTENT_NOTES` 存内容级提示（如练习安全），**只在带 `data-safety` 的页面出现，首页不得引入**。

**章节导航高亮**由 `assets/js/main.js` 提供，页面存在 `.nav-inner` 时自动生效，无则直接退出，可安全引用。

### 3. 新增页面

1. 复制 `guide.html` 作为骨架，改 `<title>`（格式：`页面名 | shell`）与 `<meta name="description">`；
2. 保留 `<link rel="stylesheet" href="assets/css/style.css">`，优先复用现有组件类；交互页（如游戏）把逻辑收敛到 `assets/js/` 下的独立脚本，样式接在 `style.css` 对应分节，不在 HTML 里写内联 `<style>`；
3. 替换 `<main>` 内容，章节沿用 `.sec-head` + `<span class="sec-no">§ 0X</span>` 结构；
4. 面包屑首项指向首页：`<a class="back" href="index.html">&larr; shell</a>`；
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

7. 同步更新本 README 的「目录结构」与「页面清单」。

游戏页可参考 `tetris.html`：10 × 20 网格、7-bag 随机、落地后 420ms 锁定延迟、每消 10 行升一级（下落间隔 `820 - 78 × (等级 - 1)`，下限 90ms）。新游戏沿用「HTML 只放骨架，状态与渲染放 `assets/js/`，样式放 13 节」的分工，不要把逻辑塞回页面。

文库页可参考 `poetry-shijing.html`：`<body class="read">` 套上阅读模式，骨架仍是「面包屑 + `#` 标题 + 统计条 + 内容 section」，正文从 Markdown 清洗后手工排版——去掉 `<font>` 等 HTML 残留、去掉 Markdown 的 `**`/`###` 与多余空格、统一「·」中点与标点，再分节落地。新加一篇的顺序是：正文页 → 在 `library.html` 里按字典顺序插到对应分部的合适位置 → 回填首页卡片与 README；`poetry-*` 页还要在顶部 `.lib-toc` 补一条本篇锚点（编号 `#p01`、`#p02`…），编号不留空号。

### 4. 交付前自检

- 标签闭合完整（`section`/`div`/`a`/`p`/`h3` 等成对），无遗留内联 `<style>`；
- 430 / 800 / 1400 三档宽度下 `documentElement.scrollWidth ≤ innerWidth`，无横向滚动（示意图在 `.figure` 容器内独立滑动，不计入页面溢出）；
- 站尾与声明注入正常，首页不出现内容级提示；
- 页面引用路径均为相对路径，`file://` 直接打开可用；
- 游戏页键盘与触屏均可操作，暂停 / 重开正常，最高分读写失败时静默降级；
- 文库页检查三条：`getComputedStyle` 里正文 `font-family` 落到微软雅黑；`library.html` 每条链接的文件真实存在、顺序是字典序；诗词页 `.lib-toc` 的锚点全部能在本页命中，篇数与 `poem-sep` 数量对得上（n 篇至少 n-1 条虚线）；
- 新增文案不涉及对抗、击打等内容。

---

## 三、本地预览与部署

```bash
# 方式一：直接双击 index.html
# 方式二：本地 HTTP 服务
python -m http.server 8000   # 访问 http://localhost:8000
```

纯静态站点，把仓库文件原样放入任意静态托管（GitHub Pages、Netlify、Vercel、Nginx 目录）即可，无需编译。
