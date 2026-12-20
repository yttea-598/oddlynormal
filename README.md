# oddlynormal·见怪不怪

[开始游戏](https://oddlynormal.fun/)

## 在另一台电脑继续开发

1. 在 GitHub Desktop 中克隆 `yttea-598/oddlynormal`，用 Codex 打开包含 `AGENTS.md` 的项目根目录。
2. 已有副本时，先在 GitHub Desktop 点击 Fetch origin，再按需点击 Pull origin。
3. 先看 `AGENTS.md` 和 `使用说明.txt`。运行离线版本可直接打开 `打开游戏.html`。
4. 开发中的修改推送到单独的分支，换电脑时选择同一个分支。准备上线后再合并到 `main`。

## 项目入口

- 游戏源码、图片、字体和音乐在 `public/`。新画稿以 `public/seaside/clinic2.png` 为首张画风参考。
- 入口模板在 `tools/index.source.html`，素材映射在 `tools/seaside.json`。
- 使用 Node.js 在项目根目录执行以下命令重建并核对启动文件。构建脚本只用 Node.js 内置模块。

```sh
node tools/build-startup.cjs
node tools/build-startup.cjs --check
```

请在源文件中修改内容。构建会重新生成 `public/index.html`、`public/oddly-start.js` 和 `public/oddly-start.css`，提交时一同带上这三个文件。

## 发布与存档

**推送到 `main` 会触发 Cloudflare 自动构建和发布。** 在 GitHub 这次提交旁查看 `Workers Builds: oddlynormal`，成功后用 Chrome 打开 [正式网站](https://oddlynormal.fun/) 检查封面、开始游戏和读取存档。

Cloudflare Worker 为 `oddlynormal`，绑定 `oddlynormal.fun`。使用 Node.js 22 或更高版本，在项目根目录运行 `node tools/build-web.cjs` 可以只在本地构建。

仅在需要手动发布时使用以下命令。发布前核对账号、域名和构建结果，避免和自动部署同时运行。

```sh
node tools/build-web.cjs
npx wrangler@4 login
npx wrangler@4 deploy --dry-run --keep-vars
npx wrangler@4 deploy --keep-vars
```

- Wrangler 会自动生成并发布 `dist/`。只改源码，避免直接修改生成目录。
- `tools/web-media/` 里的 WebP 与原始 PNG 尺寸一致，采用有损编码，透明通道无损。原图、原始字体与音频随源码保存。更新 PNG 后，构建会核对校验值，缺少匹配版本就用新原图。
- 可选维护步骤。安装 sharp 后运行 `node tools/encode-web.cjs` 更新 WebP。安装 fonttools 和 brotli 后运行 `python3 tools/pack-font.py` 更新网页字体。重新构建并测试，再提交对应文件。
- 网页主菜单只加载书页、题字和网站图标。安装 sharp 后运行 `node tools/encode-entry.cjs` 可从原画更新同尺寸 AVIF 封面和小图标。旧浏览器仍可使用 WebP 封面和普通脚本、样式。首次点击菜单时才下载压缩后的游戏程序，读档和回放直接进入原流程。
- 在本机启动 `dist/` 静态服务后，安装 Playwright 并运行 `node tools/check-startup.cjs http://127.0.0.1:4173/` 可检查首次加载体积、菜单、存档和四章入口。测试使用独立的 Chrome 配置。
- 对比首屏时用同样的网络和空缓存分别测试书页可点击、首段动画出现的时间。测试旧存档请用独立的浏览器配置。

个人游戏存档保存在浏览器内。换设备前在「存档与读取」导出文件，另一台设备在「读取存档」导入。导入会覆盖目标浏览器中的现有进度，请先备份。
