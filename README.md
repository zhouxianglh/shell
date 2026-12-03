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
| 交互 | 仅站名动效与卡片悬浮反馈；遵循 `prefers-reduced-motion`，用户关闭动效时自动静止 |

### 目录结构

```
shell/
├── index.html              # 首页：shell 站名 + 声明 + 功能卡（跳转）
├── guide.html              # 功能页：双截棍棍花教学
├── assets/
│   ├── css/
│   │   └── style.css       # 全站唯一样式表（01–07 教学页，08–12 框架 / 首页 / 站尾）
│   └── js/
│       ├── main.js         # 章节导航滚动高亮（仅教学页生效）
│       └── site-footer.js  # 站尾与声明组件（全站共用，声明唯一数据源）
├── LICENSE                 # Apache License 2.0
└── README.md
```

### 页面清单

| 页面 | 文件 | 说明 |
|---|---|---|
| 首页 | `index.html` | 站名 `shell`、站点声明、功能卡入口 |
| 双截棍棍花 | `guide.html` | 8 节正文：表演型思路、器材、力学要点、单圈基本功、九个花式、编排流程、舞台呈现、训练计划与答疑 |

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

其他约定：

- 类名用短横线连接（`.jump-card`），状态修饰用 `is-` 前缀（`.is-featured`）；
- 新板块优先复用既有类，不足时再加，避免为一个页面单独写一套；
- 断点统一为 `860px`，动效需在 `@media (prefers-reduced-motion:reduce)` 中关闭；
- 页面骨架固定为 `body` 纵向 flex + `min-height:100vh`，`main` 撑满剩余高度，站尾因此始终贴底。

### 2. 组件规范

**站尾与声明**由 `assets/js/site-footer.js` 统一注入，声明文案只在该文件的 `SITE_DECL` 中维护一处，页面不得另写一份。

| 使用场景 | 页面写法 | 结果 |
|---|---|---|
| 首页（声明在正文） | `<div id="site-decl"></div>` + `<div id="site-footer"></div>` | 声明注入正文，站尾只保留仓库与状态 |
| 内容页（声明在站尾） | `<div id="site-footer" data-safety></div>` | 站尾带声明，并追加内容级安全提示 |

`SITE_DECL` 存站点级声明（与页面内容无关）；`CONTENT_NOTES` 存内容级提示（如练习安全），**只在带 `data-safety` 的页面出现，首页不得引入**。

**章节导航高亮**由 `assets/js/main.js` 提供，页面存在 `.nav-inner` 时自动生效，无则直接退出，可安全引用。

### 3. 新增页面

1. 复制 `guide.html` 作为骨架，改 `<title>`（格式：`页面名 | shell`）与 `<meta name="description">`；
2. 保留 `<link rel="stylesheet" href="assets/css/style.css">`，新页面不另写样式，直接复用现有组件类；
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

7. 同步更新本 README 的「页面清单」。

### 4. 交付前自检

- 标签闭合完整（`section`/`div`/`a`/`p`/`h3` 等成对），无遗留内联 `<style>`；
- 430 / 800 / 1400 三档宽度下 `documentElement.scrollWidth ≤ innerWidth`，无横向滚动；
- 站尾与声明注入正常，首页不出现内容级提示；
- 页面引用路径均为相对路径，`file://` 直接打开可用；
- 新增文案不涉及对抗、击打等内容。

---

## 三、本地预览与部署

```bash
# 方式一：直接双击 index.html
# 方式二：本地 HTTP 服务
python -m http.server 8000   # 访问 http://localhost:8000
```

纯静态站点，把仓库文件原样放入任意静态托管（GitHub Pages、Netlify、Vercel、Nginx 目录）即可，无需编译。
