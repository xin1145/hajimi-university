# 哈基米弓背大学 · 官方网站

学校风格的静态官网，初始界面以校徽为核心，纯 HTML / CSS / JS，无外部依赖，可直接部署到任意静态托管。

> **线上地址（GitHub Pages）**：https://xin1145.github.io/hajimi-university/  
> **GitHub 仓库**：https://github.com/xin1145/hajimi-university

## 校训

**老吴~哦你个你个你个~哈！**

## 目录结构

```
hajimi-university/
├── index.html                       首页（校徽 Hero + 常用链接 + 概况 + 新闻公告 + 院系 + 研究性学习项目 + 招生就业 + 校园生活 + 联系）
├── research.html                    研究性学习项目（含“项目工作台”：项目档案 + 本地文件上传）
├── accreditation.html               认证与评价（985 / 211 工程，创意演示设定）
├── academics.html                   教务通知与公告（支持类别筛选）
├── notice-curriculum.html           通知详情：2027 级本科培养方案及选课安排
├── notice-open-day.html             通知详情：冬雪校园开放日
├── notice-grad-consult.html         通知详情：2028 年首届硕士研究生招生咨询
├── notice-library-trial.html        通知详情：图书馆试运行开放安排
├── notice-admission-charter.html    通知详情：2027 年本科招生章程（首批）
├── undergraduate.html               本科招生（2027 年首届）
├── graduate.html                    研究生招生（2028 年首届，拟）
├── career.html                      就业指导
├── library.html                     图书馆
├── ebooks.html                      电子书库（可上传电子版书籍的本地书架）
├── colleges.html                    全部 18 个学院
├── news.html                        新闻中心
├── news-teaching-conference.html    新闻详情：首届教学工作会议
├── news-unveiling.html              新闻详情：正式揭牌
├── news-cooperation.html            新闻详情：与寒地生态研究院签约
├── news-garden.html                 新闻详情：猫薄荷花园科普基地开放
├── news-forum.html                  新闻详情：首届“弓背学者”学术论坛
├── 404.html                         404 页面
├── CNAME                            自定义域名：hajimi.university（本地保留，域名注册后再上传）
├── robots.txt
├── sitemap.xml
├── en/                              英文版（21 个页面，与中文版一一对应；路径结构同上）
│   ├── index.html                   英文首页
│   ├── research.html / accreditation.html / academics.html / undergraduate.html / graduate.html
│   ├── career.html / library.html / ebooks.html / colleges.html / news.html
│   ├── notice-*.html（5 个通知详情）
│   └── news-*.html（5 个新闻详情）
├── ru/                              俄语版（21 个页面，结构同 en/）
├── ja/                              日语版（21 个页面，结构同 en/）
├── de/                              德语版（21 个页面，结构同 en/）
└── assets/
    ├── css/style.css                全站基础样式
    ├── css/pages.css                子页面与新增内容（研究性学习项目、教务通知、招生等）样式
    ├── js/main.js                   交互脚本（移动端菜单、滚动显现、数字动画、通知类别筛选、返回顶部）
    ├── js/research-workspace.js     研究性学习项目工作台（IndexedDB 本地保存文件、项目信息、导出记录）
    ├── js/ebook-library.js          电子书库（IndexedDB 本地保存电子书、搜索、下载、导出书目）
    ├── js/library-reader.js         图书馆在线阅读器（PDF / 图片 / TXT / MD / 无 DRM 的 EPUB 文本阅读）
    └── img/
        ├── emblem.png               校徽（透明底 1024）
        ├── emblem@2048.png          校徽（透明底 2048）
        ├── emblem-white.png         校徽（白底）
        ├── emblem-512.png           校徽（512 网页用）
        └── favicon.png              网站图标
```

## 首页分区

1. **首屏 Hero**：校徽居中展示 + 校名 + 校训「老吴~哦你个你个你个~哈！」+ 按钮
2. **常用链接**：本科招生 / 研究生招生 / 教务系统 / 图书馆 / 校园邮箱 / 校园地图（分别链接到对应子页面或联系区）
3. **学校概况**：介绍文字、数据统计（2026 年 12 月 19 日建校 / 18 学院 / 56 本科专业 / 2027 首届本科招生）、校训释义
4. **认证与评价**：“985 工程”“211 工程”认证通过（评价优秀）+ 链接到 `accreditation.html`；首屏另有认证徽章条
5. **新闻动态**：头条卡片 + 新闻列表 + 通知公告（均可跳转详情页）
6. **院系设置**：8 个学院精选卡片 + 链接到 `colleges.html` 查看全部 18 个学院
7. **研究性学习项目**：项目简介 + 3 个亮点 + 进入 `research.html`
8. **招生就业**：本科招生 / 研究生招生 / 就业指导（链接到独立页面）
9. **校园生活**：4 张校园场景卡片 + 数据条
10. **联系我们**：联系方式 + 示意地图
11. **页脚** + 返回顶部按钮
12. 响应式适配（桌面 / 平板 / 手机），移动端为汉堡菜单

## 日期与事实口径

> 站内所有校名、数据、地址、电话、邮箱、新闻均为**虚构的创意演示内容**，页脚有注明。
>
> **建校日期：2026 年 12 月 19 日**。全站不出现早于建校日的日期或事件。

| 时间 | 事件 |
|---|---|
| 2026-12-19 | 建校日；全部新闻、公告的发布日；首届教学工作会议、揭牌、签约、科普基地开放、首届“弓背学者”学术论坛 |
| 2026-12-20 起 | 图书馆试运行开放（周一至周日 8:30–21:30） |
| 2026-12-24 17:00 | “冬雪校园开放日”预约截止 |
| 2026-12-26 09:00–16:00 | “冬雪校园开放日” |
| 2027 年 6 月 | 全国统一高考（首届本科招生） |
| 2027 年 6 月下旬–7 月 | 志愿填报与录取 |
| 2027 年 8 月下旬–9 月初 | 2027 级新生第一轮选课 / 补退选 |
| 2027 年 9 月 | 2027 级首届本科新生入学；研究性学习项目首批启动（申报 9 月 6–20 日） |
| 2027 年 9 月（拟） | 发布 2028 年硕士研究生招生简章及专业目录 |
| 2027 年 9–10 月 | 2028 年硕士网上报名 |
| 2027 年 12 月 | 2028 年硕士全国统考初试 |
| 2028 年 3–4 月 | 2028 年硕士复试与录取 |
| 2028 年 9 月 | 首届硕士研究生入学 |
| 2028 年 4 月 / 10 月 | 研究性学习项目中期检查 / 结题验收 |
| 2031 年 | 首届本科生（2027 级）预计毕业 |

- 研究生招生为 **2028 年首届**（2027 年发布简章并报名、初试），不写“2027 年推免”等早于建校日的已发生事项。
- 就业、社团、国家级一流专业建设点等均使用“规划建设 / 规划”等未来时态表述，不写历史就业率、已入驻项目数等新建院校不可能有的历史数据。
- “985 工程”“211 工程”认证与评价为本站**虚构创意演示设定**（认证时间 2026-12-19），页面与首屏徽章均已标注说明，不代表真实院校或真实工程名单。

## 本地预览（已部署）

站点已在本机部署为常驻服务，访问地址：**http://127.0.0.1:4173/**

服务器与开机自启（Windows 登录后自动启动）由 `tools\hajimi-server\` 管理：

```powershell
cd C:\Users\xinch\Documents\deepseek-harness\default-workspace\tools\hajimi-server
.\manage.cmd status      # 查看运行状态
.\manage.cmd restart     # 重启服务器
.\manage.cmd stop        # 停止
```

也可以手动用 Python 启动：

```powershell
& 'C:\Users\xinch\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\python\python.exe' `
  'C:\Users\xinch\Documents\deepseek-harness\default-workspace\tools\hajimi-server\server.py'
```

详细说明见 `tools\hajimi-server\README.md`。

也可以直接用任意静态服务器（nginx、`npx serve` 等）指向本目录。

## 修改与重新生成

- 文案：直接改 `index.html` 或对应子页面 HTML 里的文字
- 子页面模板：`tools\build_site_pages.py`（生成 `research.html`、`academics.html`、通知/新闻详情、招生、就业、图书馆、学院、新闻中心等 18 个静态子页面；改模板后重新运行即可重新生成）
- 颜色：`assets/css/style.css` 顶部 `:root` 中的变量（`--primary: #00527c` 等）
- 校徽：替换 `assets/img/emblem.png`（建议同名覆盖）
- 年份/联系方式等占位数据：搜索 `index.html` 中的 `0451-8888`、`hajimi.university` 等

## 绑定域名 hajimi.university

**当前状态**：`hajimi.university` 目前 DNS 无记录（NXDOMAIN），RDAP 查询返回 404 —— 该域名**尚未注册/未解析**。需要先由域名持有者去注册商处购买并付费，才能把站点绑定到这个地址。

> 当前线上使用 GitHub Pages 默认地址 `https://xin1145.github.io/hajimi-university/`，所有页面的 canonical / og:url / sitemap 均指向该地址。域名注册并完成 DNS 后，可再统一改回 `hajimi.university` 并上传 `CNAME`。

注册完成后，任选一种托管即可上线：

### 方案 A：GitHub Pages（免费，已启用）
1. 把本目录文件上传到 GitHub 仓库（暂不上传 `CNAME`，否则 github.io 地址会被重定向到未注册域名）
2. 仓库 Settings → Pages → Build and deployment：Source 选 `Deploy from a branch`，分支 `main` / 根目录
3. 域名注册完成后：Settings → Pages → Custom domain 填 `hajimi.university`，勾选 Enforce HTTPS
4. 在域名注册商处配置 DNS：
   - A 记录（根域名 `@`）：`185.199.108.153`、`185.199.109.153`、`185.199.110.153`、`185.199.111.153`
   - CNAME 记录（`www`）：`<你的用户名>.github.io`

### 方案 B：Cloudflare Pages（免费）
1. Cloudflare Dashboard → Workers & Pages → Create → Pages → 连接 Git 仓库或直接上传本目录
2. 项目 Custom domains 添加 `hajimi.university`
3. 若域名 DNS 托管在 Cloudflare，会自动添加记录；否则按提示在注册商处把 NS 指向 Cloudflare 或添加 CNAME

### 方案 C：Vercel / Netlify（免费）
- 导入本目录或 Git 仓库，添加自定义域名 `hajimi.university`，按向导配置 DNS 即可

### DNS 生效后检查
```powershell
Resolve-DnsName hajimi.university
```
解析成功后打开 https://hajimi.university/ 即可（首次部署请等待 HTTPS 证书自动签发）。

## 已做的基础 SEO / 分享配置

- 每个页面独立的 `<title>`、`meta description`、canonical、Open Graph（og:title / og:description / og:image / og:url）
- 多语言页面互相声明 `hreflang`（zh-CN / en / ru / ja / de）；顶部栏语言菜单可一键切换，并保持当前页面
- `robots.txt`、`sitemap.xml`（已收录 5 种语言共 105 个页面：每种语言 21 个）
- `theme-color`、favicon

## 多语言版本（中文 / English / Русский / 日本語 / Deutsch）

- 语言目录：中文在根目录，英文 `en/`，俄语 `ru/`，日语 `ja/`，德语 `de/`；每种语言 21 个页面，一一对应
- 顶部栏的 **◎ 语言菜单**（中文 / English / Русский / 日本語 / Deutsch）可切换语言，并保持在同一页（例如 `research.html` ↔ `en/research.html` ↔ `ru/research.html` ↔ `ja/research.html` ↔ `de/research.html`）
- 中文子页面由 `tools\build_site_pages.py` 生成；英文版由 `tools\build_en_site.py` 生成
- 俄语、日语、德语版由 `tools\i18n_extract.py` 提取英文站点字符串 → 翻译为 `tools\i18n\{lang}_part*.json` → `tools\i18n_build.py` 生成（复用同一套 CSS/JS；JS 界面提示也已内置 5 种语言）
- 五种语言的日期、事实口径一致（建校 2026-12-19，首届本科 2027，首届研究生 2028，研究性学习项目 2027-09 启动，985/211 为虚构创意设定）
- 俄语、德语的长单词在窄屏自动换行；导航栏为各语言配置了精简标签，桌面端保持一行

## 研究性学习项目 · 项目工作台

`research.html` 与 `en/research.html` 顶部为「项目工作台」：

- **项目信息**：项目名称、研究方向、项目成员、指导教师、项目简介，自动保存到浏览器 `localStorage`
- **上传文件**：点击或拖拽文件上传，显示文件大小与时间，可下载、删除单个文件；支持一次选择多个文件
- **限制**：单个文件不超过 50 MB，工作台总容量 200 MB
- **项目完整度**：根据已填写信息与是否上传文件自动计算
- **导出项目记录**：导出 JSON（项目信息 + 文件清单，不含文件内容）
- **清空文件 / 清空工作台**：带确认提示的本地清理
- **重要限制**：这是纯静态站点，没有后端服务器。项目信息和文件只保存在**当前浏览器本机**的 IndexedDB 中，不会上传到任何服务器；清除浏览器数据或换设备/浏览器后无法恢复。正式提交请通过邮件发送至 `research@hajimi.university` 或 `xinchen2421@163.com`（保留原邮箱，新增 163 邮箱；五种语言的工作台提交链接均已同步）。页面内已有显著的“本地保存提示”。

### 全站项目资料库 · GitHub 仓库上传（`assets/js/research-library.js`）

`research.html` 及四种语言版本在工作台下方新增「全站项目资料库 · GitHub 仓库」区域，可把项目资料**真实上传到 GitHub 仓库**并在全站共享：

- **仓库资料**：读取仓库中的 `research/index.json` 清单，列出 `research/` 目录下的全部项目资料，任何访客都可在线下载（`https://xin1145.github.io/hajimi-university/research/文件名`）。
- **站长上传**：在「站长上传 · 写入 GitHub 仓库」面板中填入 GitHub **Fine-grained Token**（与电子书库共用同一 Token 输入，会话内一处填写另一处也可用），点击或拖拽文件即可上传；支持研究计划、调查问卷、实验数据、阶段报告、图片等常见格式。
- **安全限制**：为避免上传文件在站点同源下执行脚本，前端拒绝 HTML/HTM/XHTML/SVG/JS/MJS/CJS/CSS 扩展名，也不允许覆盖保留文件名 `index.json`。
- Token 要求：Repository access 只选 `xin1145/hajimi-university`，Repository permissions 的 **Contents: Read and write**；Token 只保存在当前标签页的 `sessionStorage`，关闭标签页即失效，绝不写入站点文件或仓库。
- 上传通过 GitHub REST API（Git Data API）：`POST /git/blobs` → `POST /git/trees` → `POST /git/commits` → `PATCH /git/refs/heads/main`，同时更新 `research/index.json`，全部文件合并为一次提交；单文件 ≤ 100 MB（GitHub 硬限制），同名文件上传前会确认覆盖，ref 冲突自动重试最多 3 次。
- 提交成功后 GitHub Pages 通常约 1 分钟自动重新发布。普通访客没有 Token，无法写入仓库。
- 文件结构：GitHub 仓库的 `research/` 存项目资料文件，`research/index.json` 存清单（`{ version, updated, books: [{ name, title, path, size, type, uploadedAt, visibility }] }`）。
- **可见范围（站长）**：验证 Token 后进入「管理员视图」，仓库资料每条右侧多出一个可见范围下拉框（公开 · 所有人 / 仅链接可见 / 仅站长可见），修改后立即提交更新 `research/index.json` 的 `visibility` 字段；上传前也可在左栏「新上传文件的可见范围」选择新文件的默认范围（新文件默认公开；覆盖同名文件时保留原可见范围）。普通访客只能看到 `visibility: "public"` 的资料；「仅链接可见」不出现在列表但可用直接链接访问；「仅站长可见」只在站长解锁的视图显示。
- 重要：GitHub 仓库是公开仓库，文件本体仍保存在公开仓库中，可见范围只控制本站列表展示，不是加密或真正的访问权限控制。
- **删除（站长）**：验证 Token 后在管理员视图，每条资料旁出现「删除」按钮；确认后通过 GitHub Git Data API 同时删除 `research/` 中的文件与 `research/index.json` 中的目录记录并提交，取消则不会改动仓库；提交冲突自动重试，删除后约 1 分钟由 GitHub Pages 同步。普通访客不显示删除按钮。

## 图书馆 · 电子书库

- 图书馆页面 `library.html` 顶部新增「电子书库」入口，首页「校园生活」的图书馆卡片也可直接点击进入
- 独立页面 `ebooks.html`（英文 `en/ebooks.html`）：上传电子版书籍、搜索书架、下载、删除、导出书目清单
- 支持格式：PDF、EPUB、MOBI、AZW3、TXT、DOC/DOCX、PPT/PPTX、RTF、ODT、DJVU、FB2、CBZ、CBR 等；单个文件 ≤ 100 MB，总容量 ≤ 500 MB
- 与工作台相同的本地限制：电子书只保存在当前浏览器 IndexedDB 中，不会上传到服务器或进入学校馆藏；清除浏览器数据或更换设备后丢失
- 正式捐赠或推荐电子书请联系 `info@hajimi.university` 或 `xinchen2421@163.com`（保留原邮箱，新增 163 邮箱；五种语言页面均已同步）

### 线上阅览（`assets/js/library-reader.js`）

- 图书馆页面的电子书库入口已突出「线上阅览 / Online Reading」；`ebooks.html` 本地书架与「仓库书库」（GitHub `ebooks/`）每本书旁都有 **在线阅读** 按钮（五种语言的按钮文字已本地化）
- 支持在线阅读：
  - **PDF**：浏览器内置 PDF 阅读器（iframe），可点「在新标签页打开」
  - **图片**：PNG / JPG / WebP / GIF / BMP / AVIF
  - **TXT / MD**：UTF-8 文本（兼容 UTF-16 LE/BE），支持 A− / A+ 调整字号
  - **EPUB**：纯 JS 解析无 DRM 的文本类 EPUB（读取 ZIP 中央目录 → `container.xml` → OPF 清单与 spine → 章节 XHTML 提取文本）；**按章节按需解压显示**，阅读器底部提供「上一章 / 下一章」和输入章号跳转，大型书（例如两千多章）不再一次性解压全书导致页面卡死；支持字号调整；不保留原书排版和图片，DRM 加密 EPUB 不支持
  - **TXT / MD 大文件**会自动分页（超过 15 万字符时约每 8 万字符一页），底部提供上一页/下一页和输入页码跳转；短文本直接显示
  - 其余格式（MOBI、AZW3、DOC/DOCX、PPT/PPTX 等）会提示暂不支持在线阅读，请下载后用专用阅读器打开
- 阅读器可点右上角 ✕、遮罩或按 Esc 关闭；手机竖屏下全屏显示
- 注：线上阅览的电子书仍是本地书架（IndexedDB）或 GitHub 仓库中的文件，不会上传到第三方阅读服务

### 全站书库 · GitHub 仓库上传（`assets/js/github-library.js`）

`ebooks.html` 及四种语言版本在本地书架下方新增「仓库书库」区域，可把电子书**真实上传到 GitHub 仓库**并在全站共享：

- **仓库书库**：读取仓库中的 `ebooks/index.json` 书目，列出 `ebooks/` 目录下的全部电子书，任何访客都可在线下载（`https://xin1145.github.io/hajimi-university/ebooks/文件名`）。
- **站长上传**：在「站长上传 · 写入 GitHub 仓库」面板中填入一个 GitHub **Fine-grained Token**，然后点击或拖拽电子书文件即可上传。
  - Token 要求：Repository access 只选 `xin1145/hajimi-university`，Repository permissions 的 **Contents: Read and write**；可到 [fine-grained tokens](https://github.com/settings/personal-access-tokens/new) 创建。
  - Token 只保存在当前标签页的 `sessionStorage`，关闭标签页即失效，绝不写入站点文件或仓库。
  - 上传过程通过浏览器直接调用 GitHub REST API（Git Data API）：`POST /git/blobs` → `POST /git/trees` → `POST /git/commits` → `PATCH /git/refs/heads/main`，并把文件登记进 `ebooks/index.json`，全部文件合并为一次提交。
  - 支持 PDF、EPUB、MOBI、AZW3、TXT、DOC/DOCX、PPT/PPTX、RTF、ODT、DJVU、FB2、CBZ、CBR；单文件 ≤ 100 MB（GitHub 硬限制），同名文件上传前会确认覆盖。
  - 提交成功后 GitHub Pages 通常约 1 分钟自动重新发布；若仓库有其他新提交导致 ref 冲突，会自动重试（最多 3 次）。
  - 操作人是站长；普通访客没有 Token，无法写入仓库。Token 丢失或泄露时，可在 GitHub 设置中随时撤销。
- 文件结构：GitHub 仓库的 `ebooks/` 存电子书文件，`ebooks/index.json` 存书目（`{ version, updated, books: [{ name, title, path, size, type, uploadedAt, visibility }] }`）。
- **可见范围（站长）**：验证 Token 后进入「管理员视图」，仓库书库每条右侧多出一个可见范围下拉框（公开 · 所有人 / 仅链接可见 / 仅站长可见），修改后立即提交更新 `ebooks/index.json` 的 `visibility` 字段；上传前也可在左栏「新上传文件的可见范围」选择新文件的默认范围（新文件默认公开；覆盖同名文件时保留原可见范围）。普通访客只能看到 `visibility: "public"` 的电子书；「仅链接可见」不出现在列表但可用直接链接访问；「仅站长可见」只在站长解锁的视图显示。
  - 重要：GitHub 仓库是公开仓库，文件本体仍保存在公开仓库中，可见范围只控制本站列表展示，不是加密或真正的访问权限控制。
- **删除（站长）**：验证 Token 后在管理员视图，每本电子书旁出现「删除」按钮；确认后通过 GitHub Git Data API 同时删除 `ebooks/` 中的文件与 `ebooks/index.json` 中的书目记录并提交，取消则不会改动仓库；提交冲突自动重试，删除后约 1 分钟由 GitHub Pages 同步。普通访客不显示删除按钮。
