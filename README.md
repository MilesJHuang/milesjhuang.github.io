# Miles 的手记

这个博客使用 GitHub Pages 内置的 Jekyll 发布。在仓库的 Settings → Pages 中选择从 `main` 分支的 `/(root)` 发布。

## 写文章

在 `_posts` 中创建 `YYYY-MM-DD-short-title.md`，可以复制已有文章的开头，保留 `layout: post`，替换标题、摘要和正文。提交到 `main` 后，GitHub Pages 会自动更新首页和文章列表。

博客名称和简介在 `_config.yml`，样式在 `assets/blog.css`。

## 海鸥港

未配置 `harbor_api` 时，普通静态站点使用浏览器本地记录。共享模式按北京时间统计，每个匿名浏览器每天最多贡献 10 次。清除浏览器存储会重置匿名身份和个人记录。服务端保留累计数和里程碑日期，新一天首次成功投喂时清理旧的请求记录。匿名限频只能缓解刷量。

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

打开 http://127.0.0.1:4173/ 。此地址固定连接本机 8787 端口。预览脚本用当前首页场景替换已有构建的首页头部，不会更新文章列表。港口日志可预览全部阶段，预览期间禁止投喂。

正式启用共享计数时，在 `_harbor` 目录创建 Cloudflare D1 数据库 `miles-harbor`，将 `wrangler.toml` 的占位 ID 替换为实际 ID。首次用 `wrangler d1 execute miles-harbor --remote --file schema.sql` 初始化后运行 `wrangler deploy`。在 `_config.yml` 中将 `harbor_api` 设为部署返回的 HTTPS 地址，再发布博客。服务端允许的线上来源为 `https://mileshuang.me`。本地试玩数据不会自动迁移。
