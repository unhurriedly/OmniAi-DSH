# OmniAi DSH 插件开发流程索引

本文档是开发入口索引：先说明每个文件负责什么，再按“新增站点、改 UI、改 WebView、改 Host API、改热键、改图标、发版”等常见流程说明应看哪里、改哪里、如何验证。

需要先看用户安装和使用说明时，请先读 [README.md](README.md)。本插件当前版本为 `0.1.2`，声明兼容 DSH `^0.3.0-rc.1`，本机验证版本为 `0.3.0-rc.1`。

## 1. 先看哪里：按任务定位

| 我要做什么 | 先看哪里 | 主要修改文件 |
| --- | --- | --- |
| 安装、升级、卸载插件 | [README.md](README.md) 的“安装” | 无 |
| 新增或修改 AI 站点 | [sites.js](sites.js)、[client.js](client.js) 的 `normalizePrefs` | `sites.js`、可选 `client.js` |
| 修改站点市场、顶栏、专注/协作布局 | [client.js](client.js) 的 `Workbench`、`normalizePrefs` | `client.js` |
| 修改帮助面板和“快捷键”页签 | [client.js](client.js) 的 `HotkeySettings` 与帮助渲染 | `client.js` |
| 修改 WebView 挂载、租约、刷新、右键菜单 | [browser.js](browser.js) 的 `createPage` | `browser.js`，必要时 `client.js` |
| 修改 Host API、静态资源路由 | [index.js](index.js) | `index.js`，必要时 `client.js` |
| 修改 macOS 全局热键 | [native/README.md](native/README.md)、[hotkey-host.js](hotkey-host.js) | `hotkey-host.js`、`client.js`、`index.js`、`native/` |
| 修改侧边栏或插件图标 | [client.js](client.js) 的 `OMNI_LOGO`、[icon.svg](icon.svg) | `client.js`、`icon.svg`，可选 `icon.png`、`package.json` |
| 修改站点图标来源与版权记录 | [assets/sites/README.md](assets/sites/README.md) | `sites.js`、`assets/sites/` |
| 修改插件标题、描述、多语言文案 | [locale/zh.json](locale/zh.json)、[locale/en.json](locale/en.json)、`client.js` 的 `messages` | 对应语言文件 |
| 增加或修改测试 | [test/hotkey-host.test.js](test/hotkey-host.test.js) | `test/` |
| 调整 DSH 兼容版本、导出和打包文件 | [package.json](package.json) | `package.json` |
| 创建版本标签、GitHub Release、从 GitHub 安装 | 本文档第 3.9、3.10 节 | `package.json`、`README.md`、Git 标签 |
| 提交到 DSH 插件市场收录（awesome-dsh-plugin） | 本文档第 7 节、[contributing.md](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/blob/main/contributing.md) | awesome-dsh-plugin 仓库的 `data/plugins/<owner>__<repo>.yml` |
| 排查页面报错、静态资源 401、热键异常 | 本文档第 5 节 | 按故障类型定位 |

**源码阅读顺序建议**

1. `README.md`：用户视角的功能、安装和行为边界。
2. `package.json`：插件名称、版本、DSH 兼容范围、导出、打包列表、Client 注入声明。
3. `cordis.patch.yml`：Bundle 插入的 Host 条目。
4. `index.js`：Host 入口、服务注入、热键 API、静态资源路由。
5. `client.js`：完整前端 UI、偏好持久化、插槽注册。
6. `browser.js`：WebView 生命周期与浏览器租约。
7. `hotkey-host.js`：热键配置事务和原生辅助进程管理。
8. `native/WindowHotkey.swift`、`native/README.md`：原生热键协议、构建与限制。
9. `sites.js`、`assets/sites/README.md`：站点定义、内联图标与来源。
10. `test/hotkey-host.test.js`：当前自动化测试覆盖范围。

## 2. 文件职责与入口

| 文件 | 职责 | 关键符号/入口 |
| --- | --- | --- |
| [package.json](package.json) | 插件清单；DSH Bundle patch、Client 注入、exports、files、版本和兼容范围 | `dsh.bundle.patch`、`dsh.client`、`exports`、`files`、`engines.dsh` |
| [cordis.patch.yml](cordis.patch.yml) | 向 DSH Profile 插入本插件 Host 行 | `id: omni-ai-workbench`、`name: '@local/omni-ai-workbench'` |
| [index.js](index.js) | Host 插件入口；注册热键 API 和页面脚本静态资源 | `inject`、`apply`、`ctx.connection.fetch.register`、`ctx.webServer.register` |
| [client.js](client.js) | Client 入口；全部 UI、文案、CSS、插槽、偏好、热键设置、侧边栏图标 | `HotkeySettings`、`Workbench`、`ResidentPanel`、`PanelSeat`、`Icon`、`normalizePrefs`、`apply` |
| [browser.js](browser.js) | Electron WebView 页面生命周期；租约、导航、刷新、缩放、右键事件 | `createPage`、`mount`、`navigate`、`reload`、`dispose`、`browser.acquire` |
| [sites.js](sites.js) | 站点定义、海外站点标记、内联 SVG 图标 | `window.__OmniAiSites__`、`sites`、`globalIds`、`icons` |
| [hotkey-host.js](hotkey-host.js) | 热键配置 schema、原生辅助进程、注册/保存/回滚、状态与测试 | `Config`、`createHotkeyHost`、`configure`、`toggle`、`dispose` |
| [native/WindowHotkey.swift](native/WindowHotkey.swift) | macOS Carbon 全局热键和应用显示/隐藏辅助程序 | JSONL stdin 协议、`--probe`、`configure`、`toggle`、`quit` |
| [native/build.sh](native/build.sh) | 构建 arm64/x86_64 macOS 辅助程序 | `bash native/build.sh [arm64 x86_64]` |
| [native/README.md](native/README.md) | 原生协议、构建、权限和已知限制说明 | 先读此文件再改原生代码 |
| [icon.svg](icon.svg) | 当前侧边栏单色图标源文件 | 内联到 `client.js` 的 `OMNI_LOGO` |
| [icon.png](icon.png) | `package.json` 的 `./icon` 当前导出文件（128×128） | 插件管理/展示图标；与侧边栏图标当前不共用同一文件 |
| [locale/zh.json](locale/zh.json)、[locale/en.json](locale/en.json) | 插件名称与描述等展示元数据 | `meta.title`、`meta.description` |
| [assets/sites/README.md](assets/sites/README.md) | 千问办公、WorkBuddy 官方图标的来源记录 | 原件：`assets/sites/*.svg` |
| [test/hotkey-host.test.js](test/hotkey-host.test.js) | 热键 Host 的事务、失败回滚、串行化和进程清理测试 | 使用 Node 测试运行器，不依赖真实热键 |
| [README.md](README.md) | 用户安装、使用、页面生命周期、热键说明和基础开发命令 | 安装、使用、页面与登录、macOS 热键、开发 |

### 2.1 Host 与 Client 的分工

- `package.json` 的 `dsh.bundle.patch` 指向 `cordis.patch.yml`，负责把 Host 插件挂入 Profile。
- `package.json` 的 `dsh.client` 声明 Client 模块平台、立即加载和依赖的 UI 包；`exports["./client"]` 指向 `client.js`。
- `index.js` 是 Host 代码：注入 `webServer`、`connection`、`subprocess`、`configEditor`，热键 API 通过 `connection.fetch.register` 注册，脚本资源通过 `webServer.register` 注册。
- `client.js` 是浏览器端代码：注册 `main`、`shell.overlay`、`sidebar.panellist` 三个插槽，工作台页面以常驻面板形式存在。
- `browser.js`、`sites.js` 是普通浏览器脚本，由 `index.js` 以静态资源提供，再由 `client.js` 动态加载；它们不通过 DSH module loader 注册。
- `hotkey-host.js` 由 `index.js` 直接导入，在 Host 进程内管理原生辅助程序。

## 3. 常见开发流程

### 3.1 新增一个站点

主要看 [sites.js](sites.js) 和 [client.js](client.js) 的 `normalizePrefs`。

1. 在 `sites.js` 的 `sites` 数组新增对象：`id`、`name`、`url`、`icon`。
2. 在 `sites.js` 的 `icons` 中为 `icon` 值提供 14×14、`currentColor` 的单色 SVG 字符串，沿用现有图标风格。
3. 若站点属于海外站点，加入 `globalIds`，仅用于市场中的地球标记。
4. 若希望它成为新用户的默认固定站点，修改 `client.js` 的 `normalizePrefs` 默认固定数组；不要直接把“默认固定”写进 `sites.js`。
5. 若更换或新增了需要保留来源记录的官方图标，更新 `assets/sites/README.md` 并保留原始 SVG。
6. 打开 OmniAi 站点市场，确认站点出现、可固定/取消、图标显示正常、顶栏排序和专注/协作模式正常。

注意：工作台渲染会为 `sites` 中的全部内置站点创建 `Page` 和 WebView，包括当前未固定的站点。新增站点会增加首次打开工作台时的网络请求和内存占用；单纯隐藏站点不等于不创建页面。

### 3.2 修改工作台 UI、布局或交互

主要看 [client.js](client.js)。

- `Workbench` 函数负责站点市场、顶栏、专注模式和协作模式。
- `normalizePrefs` 维护偏好数据和默认值；`PREF_KEY` 定义 `localStorage` 键 `omni-ai-workbench.preferences.v1`。
- 偏好字段：`pinned`、`last`、`mode`、`collab`、`focus`。专注和协作分别保存选择与排序。
- 协作模式最多三个分屏；窗口宽度每 420px 显示一屏，窄窗口会暂时减少显示数量。
- 站点市场右上角控制按钮现在只有“站点市场”和“帮助（`?`）”；设置齿轮按钮已经移除，不要无意恢复。
- 帮助面板包含 `shortcuts`、`setup`、`guide` 三页；“快捷键”页内嵌 `HotkeySettings`，其他两页会隐藏热键表单。
- 顶栏标签支持拖拽排序和键盘方向键切换；`⌘/Ctrl + 1–9` 切换站点或协作焦点。
- 文案在 `client.js` 顶部的 `messages.zh` / `messages.en`，不要只改一种语言。
- CSS 位于 `client.js` 的 `navbarCss`、`css` 和局部拼接线中；新增界面时保持现有 `omni-wb-*` 命名风格和窗口拖动区域约定。

**插槽与保活约束**

- `main` 插槽中的 `PanelSeat` 只是一个测量占位，不能把 WebView 直接移到 `main`。
- `ResidentPanel` 通过 `shell.overlay` 常驻；切回对话时只隐藏，不卸载 WebView、不释放租约，因此保留页面 DOM、滚动和未发送输入。
- 只有插件禁用、DSH 页面完整重载或退出应用时才会销毁页面并释放租约。
- 修改 `ResidentPanel` 时保持 `activePanelId === ID` 的判断和定位逻辑，不要把工作台变成普通路由页面。

### 3.3 修改 WebView 生命周期、刷新或右键菜单

主要看 [browser.js](browser.js) 的 `createPage`。

- `mount(host)`：向 DSH Desktop 申请浏览器租约，创建 `<webview>`，设置 `partition` 和 `allowpopups`，挂载到宿主容器。
- `navigate(url)`：仅允许 `http:` 和 `https:`；会在访客未 ready 时记录目标地址，等待后续加载。
- `reload()`：优先使用当前实际 URL，异常时退回记录的 `targetURL`/`currentURL`。
- `dispose()`：移除事件监听、移除 WebView，并通过 `browser.release` 释放租约；不要绕过它重复释放或挂载。
- `dom-ready` 会恢复缩放为 1；`claude`、`chatgpt` 之外使用 Safari User-Agent。
- 右键菜单通过 `context-menu` 事件传给 `client.js`，坐标已经是 root DIP，不要再叠加 WebView 的边界偏移。
- `browser.onOpenRequested` 由 `client.js` 绑定到当前页面的 `navigate`，用于处理打开新窗口请求。
- 日志前缀为 `[OmniAi browser]`；新增监听器必须同时清理，避免卸载后泄漏。

修改后需要实际打开工作台测试：切换站点、拖拽、切换专注/协作、右键刷新、切回对话再返回，确认页面不重载、租约不泄漏。

### 3.4 修改 Host API 或页面静态资源

主要看 [index.js](index.js)。

- Host 插件通过 `ctx.connection.fetch.register` 注册精确 API 路由。当前路由：
  - `/api/omni-ai-workbench/hotkey/status`：GET
  - `/api/omni-ai-workbench/hotkey/configure`：POST
  - `/api/omni-ai-workbench/hotkey/toggle`：POST
- 这些路由通过 DSH 的 `/api` 桥接访问；`/api` 已要求认证并由连接层校验 Owner，处理函数不要再次调用 `ctx.connection.admit()`，否则会访问嵌套服务 `connection.authentication` 并可能触发：
  `cannot get property "connection.authentication" without inject`
- 热键 API 处理函数会校验 JSON Content-Type、请求体上限（4096 字节）、解析 JSON，并返回统一 JSON 错误。
- `sites.js` 和 `browser.js` 由 `ctx.webServer.register` 以精确路径提供：
  `/omni-ai-workbench/assets/sites.js`、`/omni-ai-workbench/assets/browser.js`。
- 页面脚本路由必须保留 `auth: 'anonymous'`。DSH 的 `WebResourceRoute` 默认鉴权是 `required`，缺少该设置时 `<script>` 请求会得到 401，界面显示“浏览器组件加载失败 … sites.js/browser.js”。
- 若新增第三个页面脚本，必须同时修改：
  1. `index.js` 的静态资源文件数组；
  2. `client.js` 的脚本加载数组和剩余计数器 `remaining`。
- 不要通过匿名静态路由暴露凭据或用户数据；所有私有数据接口应放在受认证的 `/api` 路由内。

### 3.5 修改 macOS 全局热键

相关文件：

- UI 和请求：`client.js` 的 `HotkeySettings`。
- Host 路由：`index.js` 的 `/api/omni-ai-workbench/hotkey/*`。
- 进程和事务：`hotkey-host.js` 的 `Config`、`createHotkeyHost`。
- 原生实现：`native/WindowHotkey.swift`、`native/build.sh`、`native/README.md`。

开发要点：

1. 设置入口在 OmniAi 右上角 `?` 帮助面板的“快捷键”页签；录制组合键、启用、保存、刷新状态和测试按钮都在 `HotkeySettings` 中。
2. `Config.hotkey` schema 默认 `enabled: false`、`keyCode: 49`、`modifiers: 2048`（`Option+Space`）；本地 profile 可单独开启。
3. `configure` 的顺序是“先注册，再保存配置”；注册失败或保存失败需要保留/恢复旧绑定，并在失败时显式返回错误。
4. `createHotkeyHost` 会串行化 configure/toggle/dispose，处理辅助程序的超时、异常退出和清理。
5. 原生二进制路径是 `native/bin/dsh-window-hotkey-${arch}`；当前提供 arm64 和 x86_64。修改原生协议或行为时，同时更新 `hotkey-host.js`、测试、`native/README.md` 和相关用户说明。
6. 原生辅助程序未做 Developer ID 签名/公证；Intel 版本目前是交叉编译，不是本机运行验证。不要在被动健康检查中真实触发 toggle 或要求自动化测试操作 GUI。

构建命令（在 macOS 且具备 Swift 命令行工具时）：

```sh
bash native/build.sh
# 或只构建一个架构
bash native/build.sh arm64
```

### 3.6 修改侧边栏、站点或插件图标

**侧边栏图标**

- 当前侧边栏图标由 `client.js` 的 `OMNI_LOGO` 内联 SVG 路径渲染，使用 `currentColor`、透明背景，跟随 DSH 明暗主题。
- 同源文件是 [icon.svg](icon.svg)。修改图标时保持路径数据一致，或同时更新 `OMNI_LOGO` 和内联 `Icon` 的 viewBox。
- `sidebar.panellist` 注册的是 `Icon` 组件；它接收 `size`，调用方决定显示尺寸。

**插件展示图标**

- `package.json` 的 `exports["./icon"]` 当前仍指向 `icon.png`（旧的 128×128 图标）；`icon.svg` 目前不参与插件包元数据导出。
- 若希望插件管理页也使用黑白图标，需要同步替换 `icon.png`，或修改 `./icon` 导出为 `icon.svg`，并把新图标加入 `files`；不要只改 `icon.svg` 就假定插件管理页已经变化。

**站点图标**

- 站点图标在 `sites.js` 的 `icons` 中内联定义，尺寸为 14×14、`currentColor`，不运行时请求官网图片。
- 官方原件和来源记录在 `assets/sites/README.md`，品牌图形归各自权利方所有。

### 3.7 修改文案、多语言和帮助内容

- Client UI 文案：`client.js` 顶部 `messages.zh` / `messages.en`，以及后面补充热键文案的 `Object.assign(...)`。
- 帮助面板：`help.shortcuts`、`help.setup`、`help.guide`，以及 `helpSection` 切换。
- 插件展示元数据：`locale/zh.json`、`locale/en.json` 的 `meta.title`、`meta.description`。
- 用户安装/使用说明：`README.md`。
- 修改站点数量或功能范围时，同时检查文案、locale 描述、README 和默认列表是否一致（当前为 17 个站点）。
- 两种语言都要改；不要只改中文或只改英文。

### 3.8 测试、验证与打包

在 DSH 提供的终端环境中运行。仓库本身没有 `node_modules`，依赖由 DSH 安装提供；普通系统 Node 无法直接解析 `app.asar` 里的 `@deepseek-ai/schemastery`。

```sh
# 语法检查
node --check index.js client.js browser.js sites.js hotkey-host.js

# Host 热键测试（当前 12 个用例）
DSH_INSTALL_DIR="$DSH_INSTALL_DIR" \
ELECTRON_RUN_AS_NODE=1 "$DSH_NODE_EXECUTABLE" --test test/*.js

# 检查实际发布文件列表
npm pack --dry-run --ignore-scripts
```

当前自动化测试只覆盖 `hotkey-host.js`（配置 schema、注册/保存/回滚、超时、串行化、清理等），**不覆盖**真实网页、WebView、站点登录、侧边栏 SVG 或 DOM 布局。UI、站点页面和真实热键按键必须手动验证。

运行时验证建议：

1. 用 `plugin_manager` 的 `install_bundle` 或 `set_plugin` 重新加载当前修改；确认结果为 `application: applied`。
2. 通过 `cordis_inspect` 检查：
   - Host `Config.listConfigs` 中存在 `@local/omni-ai-workbench`；
   - Client `Slots.listSubTree`、`root: "sidebar.panellist"` 中 `omni-ai-workbench` 为 active。
3. 检查页面脚本资源返回 200：
   - `/omni-ai-workbench/assets/sites.js`
   - `/omni-ai-workbench/assets/browser.js`
   如果返回 401，优先检查 `index.js` 是否保留 `auth: 'anonymous'`。
4. 打开 OmniAi，实际验证站点市场、顶栏、专注/协作、切回对话保活、右键刷新和帮助面板。
5. 热键需要用户在设置中手动录制、启用并测试；不要用模拟环境代替真实按键验证。

### 3.9 本地开发安装与从 GitHub 安装

- 本地开发时：在 DSH 插件管理中使用“添加插件”选择当前仓库目录，安装会形成 `link:` 依赖；修改磁盘文件后，通过 `plugin_manager` 的 `set_plugin`（`enabled: true`）触发重新组合。
- 从 GitHub 安装时，使用固定标签或完整提交，例如：
  `github:unhurriedly/OmniAi-DSH#v0.1.2`
  或完整提交 SHA：
  `github:unhurriedly/OmniAi-DSH#712af218f56283781e2955e10cacf8620a88fac5`
- 当前包名是 `@local/omni-ai-workbench`。本地 `link:` 与 GitHub 版本同名，切换来源时先移除旧包，再安装目标版本；只禁用不会改变依赖来源。
- 安装后检查 Profile 的 `package.json`、`node_modules/@local/omni-ai-workbench` 来源和插件版本，不要只看界面是否出现。
- 本地 Profile 中已有的热键配置可能被保留；安装/重装前先记录 `Option+Space` 等设置和未发送的网页输入。

### 3.10 版本、Git 与发布流程

1. 修改代码和文档，完成测试与手动验证。
2. 更新 `package.json` 的 `version`；如运行环境版本变化，按 DSH 当前版本更新 `engines.dsh`。当前使用 `^0.3.0-rc.1`。
3. 确认 `package.json` 的 `files` 覆盖所有运行时文件，包括 `index.js`、`client.js`、`browser.js`、`sites.js`、`assets/sites`、`locale`、`icon.png`、`README.md`、`hotkey-host.js`、`native/bin`、`native/WindowHotkey.swift`、`native/README.md`、`native/build.sh` 和 `cordis.patch.yml`。
4. 检查 `git diff`、`git status`，确认没有 `.DS_Store`、`node_modules`、本地 `.tgz`、日志或 `.build-cache` 被提交；`.gitignore` 已覆盖这些内容。
5. 提交代码，创建版本标签（如 `v0.1.2`）并推送 `main` 和标签：
   ```sh
   git add .
   git commit -m "release: v0.1.2"
   git tag v0.1.2
   git push -u origin main
   git push origin v0.1.2
   ```
6. 如需提供下载包，生成并检查 `npm pack --ignore-scripts`；可在 GitHub Release 附上 `.tgz`。安装说明继续使用 GitHub 固定标签或完整提交，而不是本地路径。
7. 发布新版本后，最好在一个隔离目录重新 clone/checkout 对应标签，运行测试，再执行一次实际插件安装验证。

## 4. 发布前检查清单

- [ ] `package.json` 版本、`engines.dsh` 与实际运行的 DSH 版本匹配
- [ ] `README.md` 安装地址指向正确仓库和版本
- [ ] `files` 包含所有新增运行时文件；`npm pack --dry-run --ignore-scripts` 列表正确
- [ ] `index.js` 服务注入和路由正常，静态资源保留 `auth: 'anonymous'`
- [ ] `client.js` 的 `main`、`shell.overlay`、`sidebar.panellist` 注册正常
- [ ] 站点列表、默认固定列表、站点图标和 locale 文案一致
- [ ] 侧边栏图标和插件展示图标的目标一致（当前两者分别由 `OMNI_LOGO` 与 `icon.png` 提供）
- [ ] 修改原生热键时已构建 arm64/x86_64，并确认 `native/README.md` 的限制说明
- [ ] 自动化测试通过；UI、站点和真实热键有手动验证记录
- [ ] 版本标签、GitHub 分支和 Release 状态正确
- [ ] 首次安装/升级后检查 Profile 来源、版本、插件 active 状态和脚本资源响应

## 5. 常见故障与定位

| 现象 | 优先检查 | 处理 |
| --- | --- | --- |
| 插件页面提示 `浏览器组件加载失败 … sites.js` / `browser.js` | `index.js` 的静态资源路由鉴权 | 保留 `auth: 'anonymous'`；检查资源是否存在并返回 200 |
| 热键页提示 `cannot get property "connection.authentication" without inject` | `index.js` 热键 fetch 路由 | 不要在 `/api` fetch 路由内调用 `ctx.connection.admit()`；认证和 Owner 校验由 DSH 连接层完成 |
| `node --test test/*.js` 报找不到 `@deepseek-ai/schemastery` | 测试 Node 环境 | 使用 Electron Node、`ELECTRON_RUN_AS_NODE=1` 和 DSH 的 `DSH_INSTALL_DIR` |
| 站点图标或新站点没有出现在市场 | `sites.js` 的 `sites`、`icons` | 检查 id、URL、图标 key 和 SVG 内容；重新加载插件 |
| Local 页面切换后全部丢失、重新登录 | 页面生命周期 | 确认仍在同一 DSH 运行期间；完整刷新、禁用插件或退出会销毁 WebView，这是当前设计限制 |
| 热键注册失败或按键无效 | DSH 帮助→快捷键、`native/README.md` | 检查组合是否被占用、辅助程序是否存在且可执行；查看状态提示和 `hotkey-host.js` |
| 插件管理图标与侧边栏图标不一致 | `package.json` 的 `./icon` / `files`、`icon.png`、`icon.svg`、`client.js` 的 `OMNI_LOGO` | 明确只想改侧边栏还是同时改插件展示图标，再同步对应文件 |
| GitHub 安装失败 | 仓库公开状态、标签/提交是否存在、旧同名包是否已移除 | 先移除旧来源，再安装固定标签或完整 SHA；必要时下载标签源码，从本地目录安装 |
| 安装列表出现 `@local/om-platform` 导入警告 | 其他 Profile 插件 | 与 OmniAi 无关，不应阻断本插件安装；不要在本插件内修复它 |

## 6. 官方 DSH 插件规范在哪里看

本仓库按 DSH 运行时的插件规范组织。DSH 安装包内置了 `dsh-doc` 技能，开发前可查看其中的参考文档：

- `plugin-development.md`：插件开发与安装流程。
- `host-plugin.md`：Bundle manifest、locale 元数据、图标、exports/files、Host 入口。
- `ui-plugin.md`：Client manifest、module loader、Slot 注册。
- `dsh-version.md`：如何读取当前 DSH 版本并声明 `engines.dsh`。
- `artwork.md`：插件图标和展示图要求。
- `locate-docs.md`：在 DSH 安装包内定位官方文档和源码。

在本项目内对应关系的快速索引：

| DSH 规范项 | 本项目位置 |
| --- | --- |
| Bundle patch | `package.json` 的 `dsh.bundle.patch` → `cordis.patch.yml` |
| Host 插件入口 | `index.js` 的 `apply`、`inject`、`Config` 导出 |
| Client 入口 | `package.json` 的 `./client` 导出 → `client.js` |
| Client 注入依赖 | `package.json` 的 `dsh.client.inject` |
| 插件元数据 | `locale/zh.json`、`locale/en.json` |
| 插件图标导出 | `package.json` 的 `./icon` → `icon.png` |
| 打包文件白名单 | `package.json` 的 `files` |
| DSH 版本兼容 | `package.json` 的 `engines.dsh` |
| 自动化测试 | `test/hotkey-host.test.js` |

## 7. 提交到 DSH 插件市场（awesome-dsh-plugin）收录

上游贡献指南：
[awesome-dsh-plugin/awesome-dsh-plugin/contributing.md](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/blob/main/contributing.md)。
以下内容按该指南整理，提交前请以链接中的最新版本为准。

### 7.1 本仓库的前置检查

- 仓库必须是包含真实可用代码的公开 GitHub 仓库。本项目仓库为
  [unhurriedly/OmniAi-DSH](https://github.com/unhurriedly/OmniAi-DSH)。
- 仓库的 `package.json` 必须声明 `dsh.bundle` manifest，不能只声明
  `dsh.client`。本项目当前通过 `dsh.bundle.patch` 指向
  `cordis.patch.yml`，已满足这一项。
- 仓库需要添加 `dsh-plugin` topic。可在有权限的终端执行：

  ```sh
  gh repo edit unhurriedly/OmniAi-DSH --add-topic dsh-plugin
  ```

- 仓库创建必须满 1 天，CI 会自动检查。本仓库创建时间为
  `2026-12-15T10:04:42Z`；按此时间计算，约北京时间
  `2026-12-16 18:05` 后满足 24 小时要求，提交前请复核。
- 官方 `@deepseek-ai/*` 依赖应声明在 `peerDependencies`，不要放入
  `dependencies`。本项目的 `@deepseek-ai/schemastery` 已在
  `peerDependencies` 中。
- 功能描述必须准确，不能包含夸大或营销词；插件应处于活跃维护状态，
  仓库中应有真实可运行的代码。

### 7.2 投稿文件

awesome-dsh-plugin 的 README 是由 `data/plugins/*.yml` 自动生成的，**不要
手工编辑 README**。投稿时在 awesome-dsh-plugin 仓库中只新增一个文件：

```text
data/plugins/unhurriedly__OmniAi-DSH.yml
```

本插件的示例条目：

```yaml
url: https://github.com/unhurriedly/OmniAi-DSH
name: unhurriedly/OmniAi-DSH
category: ui
description:
  en: 'Open 17 AI sites in DSH Desktop, show up to three panes side by side, and optionally toggle DSH with a macOS global shortcut.'
  zh: '在 DSH Desktop 中打开 17 个 AI 站点，支持最多三站并排显示，并可选用 macOS 全局快捷键切换 DSH。'
```

字段说明：

- `url`：仓库本身地址，使用 GitHub 展示的 `https://github.com/unhurriedly/OmniAi-DSH`。
- `name`：新投稿使用 `owner/repo`，即 `unhurriedly/OmniAi-DSH`。
- `category`：从上游当前分类列表选择一个最贴合的。本插件包含侧边栏工作台
  和嵌入式网页界面，示例使用 `ui`；如果上游当前对 `browser` 的定义更贴合，
  也可使用 `browser`。分类不贴切通常由维护者调整，不要为了展示位置乱选。
- `description.en`：必填，单行，以英文句号结尾，只写实际功能。
- `description.zh`：可选，一行中文说明；不写维护者会补。
- YAML 文件中不要写注释。描述中如果包含英文冒号加空格（`: `），需要给整个
  字符串加引号；上面示例已加单引号。中文全角冒号不触发这个问题。
- 一个 PR 最多新增 3 条条目；本插件只提交这一条。

可选字段（仅在适用时添加到 YAML 中，不要复制到实际文件里的解释性注释）：

```yaml
icon: https://raw.githubusercontent.com/unhurriedly/OmniAi-DSH/main/icon.png
tarball: https://github.com/unhurriedly/OmniAi-DSH/releases/download/v0.1.2/local-omni-ai-workbench-0.1.2.tgz
```

- `icon` 必须是 GitHub 托管的**位图**（`png`、`jpg`、`jpeg`、`webp`），
  **不接受 SVG**，市场卡片约按 96px 展示。当前仓库的 `icon.png` 是
  128×128 位图，可作为候选；提交前确认它是不是希望展示的图标。
- `tarball` 是可选预构建包，必须是 GitHub Release 托管且以 `.tgz` 结尾。
  当前 Release 的 v0.1.2 附件地址如上；若资产文件名包含版本号，应钉住
  release tag，不要使用 `latest/download/`，否则下次发版后链接可能变为 404。
  没有预构建包时，直接从 Git 仓库源码安装也是受支持的路径。
- 截图是另一种可选展示：在插件仓库根放 `screenshots.json`，列出 1–8 张
  相对路径图片即可，不需要修改 awesome-dsh-plugin。市场会读取该文件，
  未提供时会尝试从 README 提取。

### 7.3 提交流程

1. 在 GitHub fork `awesome-dsh-plugin/awesome-dsh-plugin`，创建分支。
2. 新增 `data/plugins/unhurriedly__OmniAi-DSH.yml`，只提交这一条新增条目；
   不要手工修改生成的 README。文件名必须与 URL 生成的 slug 一致
   （`owner__repo.yml`）。
3. 可选地在上游仓库本地运行校验（会使用上游依赖并重新生成 README）：

   ```sh
   npm ci
   node scripts/generate-readme.mjs
   ```

   该命令会执行与 CI 相同的条目校验；如果重新生成了 README，提交时需保证
   生成结果与数据源一致，不要手工编辑 README。
4. 提交并向上游发起 PR。CI 会检查：文件名、URL 形状、category 取值、
   必填且单行的 `description.en`、`icon`/`tarball` 的 GitHub 托管和类型、
   `dsh.bundle`、仓库年龄、格式和站点构建等。
5. 维护者还会人工核对描述是否属实、分类是否合理、是否与其他条目重复、
   是否是真实代码、是否为纯聚合包、依赖是否指向上游等。
6. 收到 `held: author` 标签时，修改后推送到**同一个分支**，只留一条说明
   已修改内容的评论即可；不要反复催或另开 PR。重新评审通过后标签会移除，
   合并后市场站点会自动重建，不需要修改其他文件。

### 7.4 本仓库提交前待办

- [ ] 给 `unhurriedly/OmniAi-DSH` 添加 `dsh-plugin` topic
- [ ] 确认仓库创建已满 24 小时（参考时间见 7.1）
- [ ] 确认市场展示图标：使用现有 `icon.png`，或准备新的位图图标
- [ ] 在 awesome-dsh-plugin 中新增并提交
  `data/plugins/unhurriedly__OmniAi-DSH.yml`
- [ ] 按需补充 `tarball`、`screenshots.json` 等可选展示信息
