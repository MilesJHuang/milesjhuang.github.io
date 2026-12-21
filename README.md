# Miles 的手记

这个博客使用 GitHub Pages 内置的 Jekyll 发布。在仓库的 Settings → Pages 中选择从 `main` 分支的 `/(root)` 发布。

## 写文章

在 `_posts` 中创建 `YYYY-MM-DD-short-title.md`，可以复制已有文章的开头，保留 `layout: post`，替换标题、摘要和正文。提交到 `main` 后，GitHub Pages 会自动更新首页和文章列表。

博客名称和简介在 `_config.yml`，样式在 `assets/blog.css`。

## 海鸥港

未配置 `harbor_api` 时，普通静态站点使用浏览器本地记录。共享模式按北京时间统计，每个匿名浏览器每天最多贡献 10 次。清除浏览器存储会重置匿名身份和个人记录。服务端保留累计数和里程碑日期，新一天首次成功投喂时清理旧的请求记录。匿名限频只能缓解刷量。

木桩、栈桥、小屋、码头、灯塔分别在 10、50、100、300、1500 次解锁。连接失败时保留上次同步的进度，浏览器最多暂存当天 10 次投喂。当天再次打开首页或恢复连接时自动重试，过期记录不补记。重试沿用同一个请求编号。

本地试玩需要 Python 3、Wrangler 和已有的 Jekyll 构建产物 `_site/index.html`。在项目根目录用两个终端运行，先启动第一个。

```powershell
Set-Location _harbor
npx wrangler@3.114.15 d1 execute miles-harbor --local --file schema.sql --persist-to .wrangler/trial
npx wrangler@3.114.15 dev --local --port 8787 --persist-to .wrangler/trial
```

```powershell
python _harbor/test.py
python _harbor/preview.py
```

打开 http://127.0.0.1:4173/ 。此地址固定连接本机 8787 端口。预览脚本用当前首页场景替换已有构建的首页头部，不会更新文章列表。港口只展示当前已解锁的建筑。

正式站通过 `https://harbor.mileshuang.me/` 连接 Cloudflare Pages 的 `miles-harbor` 项目，CNAME 指向 `miles-harbor.pages.dev`。接口和旧 Worker 共用原 D1 数据库。在项目根目录执行 `./_harbor/deploy-pages.ps1` 发布接口，需要已登录且有 Pages 权限的 Wrangler。只推送 GitHub 不会更新接口。数据库阶段变化时在 `_harbor` 下复核并执行 `wrangler d1 execute miles-harbor --remote --file schema.sql`，该脚本重建 build 触发器并保留原累计数。服务端允许的线上来源为 `https://mileshuang.me`。
