# 国标麻将 · 切牌实验室（GitHub Pages 版）

纯静态网站。和牌、听牌、切牌及偶然条件算番在浏览器本地完成，使用 Web Worker，不依赖 ChatGPT、Plus、Sites、服务器接口或在线 CDN。保留原网站的三种模式、牌图、手牌本地保存及 JSON 结果导出。

## 最简单的发布方法（不用安装 Node.js）

1. 登录 GitHub，创建一个 Public 仓库，例如 `matrix-mcr`。可以勾选创建 README，以便生成 main 分支。
2. 在电脑上解压本压缩包。进入 `matrix-mcr-github-pages` 文件夹。
3. 仓库中选择 **Add file → Upload files**，将文件夹里面的全部内容拖入上传区域。必须保留 `docs`、`src`、`scripts` 的目录结构；不要直接上传 ZIP，也不要把外层 `matrix-mcr-github-pages` 文件夹整个嵌套上传。点击 **Commit changes**。
4. 打开仓库 **Settings → Pages**。
5. **Build and deployment → Source** 选择 **Deploy from a branch**。
6. **Branch** 选择 `main`，文件夹选择 **`/docs`**，点击 **Save**。
7. 等 GitHub 部署完成，在同一页面查看 **Visit site** 链接。普通项目仓库网址一般为 `https://你的用户名.github.io/matrix-mcr/`，以 GitHub 显示的链接为准。

`docs/index.html` 已经可以直接发布，无需先构建。资源均使用相对路径，兼容仓库子目录、用户主页和自定义域名。GitHub 的发布队列可能需要几分钟；失败时查看仓库 Actions 中的 Pages 构建记录。

### 只想上传网页文件

也可以只把 `docs` 里面的全部内容放到仓库根目录（让根目录直接出现 `index.html`、`app.js`、`worker.js`、`style.css`、`tiles` 等），然后在 Pages 中选择 `main` + `/(root)`。此方式能运行，但仓库中不会保留未打包的源码；建议采用上面的完整上传方法。

## 日后修改和重新构建

需要 Node.js 22 或更新版本。在项目根目录运行：

```sh
npm ci
npm run build
npm test
node scripts/check-fixtures.mjs
```

- `src/app.js`：交互逻辑；`src/core.js`：分析逻辑；`src/worker.js`：后台计算。
- `docs/index.html`、`docs/style.css`：页面及样式；`docs/tiles`：牌图。
- `npm run build` 会对算番库应用已有修复，并更新 `docs/app.js`、`docs/worker.js`。保留 HTML、CSS 和牌图。
- 修改后，将变更提交到 main，GitHub Pages 会自动更新。

## 本地查看

不要直接双击 index.html；Web Worker 需要通过 HTTP(S) 访问。有 Python 3 时，在项目根目录运行：

```sh
python3 -m http.server 8000
```

然后打开 `http://localhost:8000/docs/`。

## 以后绑定自己的域名

先让 github.io 地址正常运行，再在仓库 Settings → Pages → Custom domain 中填写已购买的域名，按 GitHub 文档配置域名商的 DNS，验证成功后启用 Enforce HTTPS。无需修改算番代码。

官方操作说明：
- https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
- https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site

## 数据和许可

手牌保存在当前浏览器、当前域名的 localStorage 中。迁移到 github.io 或新域名后，旧域名下保存的手牌不会自动转移，需要重新录入。原 Sites 网站不受这个导出包影响。

保留算番库 MIT 许可 `docs/ENGINE-LICENSE.txt` 和麻将牌图 CC0 说明 `docs/tiles/LICENSE.md`。具体计算口径、已有补丁和独立对照说明见 `TECHNICAL.md`。迁移不改变算番规则，也不代表对全部国标争议口径重新完成了穷尽验证。
