# 哈基米弓背大学 · 官方网站

学校风格的静态官网，初始界面以校徽为核心，纯 HTML / CSS / JS，无外部依赖，可直接部署到任意静态托管。

> **线上地址（GitHub Pages）**：https://xin1145.github.io/hajimi-university/  
> **GitHub 仓库**：https://github.com/xin1145/hajimi-university

## 目录结构

```
hajimi-university/
├── index.html               首页（单页，含锚点分区）
├── 404.html                 404 页面
├── CNAME                    自定义域名：hajimi.university（GitHub Pages 用）
├── robots.txt
├── sitemap.xml
└── assets/
    ├── css/style.css        全部样式
    ├── js/main.js           交互脚本（移动端菜单、滚动显现、数字动画、导航高亮、返回顶部）
    └── img/
        ├── emblem.png       校徽（透明底 1024）
        ├── emblem@2048.png  校徽（透明底 2048）
        ├── emblem-white.png 校徽（白底）
        ├── emblem-512.png   校徽（512 网页用）
        └── favicon.png      网站图标
```

## 页面分区

1. **首屏 Hero**：校徽居中展示 + 校名 + 校训「明德 · 博学 · 弓背 · 致远」+ 按钮
2. **常用链接**：本科招生 / 研究生招生 / 教务系统 / 图书馆 / 校园邮箱 / 校园地图
3. **学校概况**：介绍文字、数据统计（2026 年 12 月 19 日建校 / 18 学院 / 56 专业 / 21,000+ 学生）、校训释义
4. **新闻动态**：头条卡片 + 新闻列表 + 通知公告
5. **院系设置**：8 个学院卡片
6. **招生就业**：本科招生 / 研究生招生 / 就业指导 + 咨询横幅
7. **校园生活**：4 张校园场景卡片 + 数据条
8. **联系我们**：联系方式 + 示意地图
9. **页脚** + 返回顶部按钮
10. 响应式适配（桌面 / 平板 / 手机），移动端为汉堡菜单

> 站内所有校名、数据、地址、电话、邮箱、新闻均为**虚构的创意演示内容**，页脚有注明。
>
> **日期设定**：学校成立于 **2026 年 12 月 19 日**；站内新闻与公告均发布于建校当日（2026-12-19），招生信息对应 **2027 年首届招生**，不使用任何早于建校日的日期。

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

## 自定义

- 文案：直接改 `index.html` 里的文字
- 颜色：`assets/css/style.css` 顶部 `:root` 中的变量（`--primary: #00527c` 等）
- 校徽：替换 `assets/img/emblem.png`（建议同名覆盖）
- 年份/联系方式等占位数据：搜索 `index.html` 中的 `0451-8888`、`hajimi.university` 等

## 绑定域名 hajimi.university

**当前状态**：`hajimi.university` 目前 DNS 无记录（NXDOMAIN），RDAP 查询返回 404 —— 该域名**尚未注册/未解析**。需要先由域名持有者去注册商处购买并付费，才能把站点绑定到这个地址。

注册完成后，任选一种托管即可上线：

### 方案 A：GitHub Pages（免费）
1. 新建 GitHub 仓库，上传本目录全部文件（保留 `CNAME`）
2. 仓库 Settings → Pages → Build and deployment：Source 选 `Deploy from a branch`，分支 `main` / 根目录
3. Settings → Pages → Custom domain 填 `hajimi.university`，勾选 Enforce HTTPS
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

- `<title>`、`meta description`、canonical、Open Graph（og:title / og:description / og:image）
- `robots.txt`、`sitemap.xml`
- `theme-color`、favicon
