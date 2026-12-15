# OmniAi · DSH 第二轮

侧栏 OmniAi 打开 17 站点工作台。站点定义、图标、44px 顶栏和市场设计来自当前 OmniAi 0.6.4；WebView 租约接入参考 SeedAI。

新增站点统一在 `sites.js` 的 `sites` 注册 id、名称、入口 URL 和 icon，并在 `icons` 提供 14px、`currentColor` 图标。市场、固定顶栏、排序、专注／协作模式和独立浏览器分区均按站点定义自动接入；`globalIds` 仅控制海外站点标记，默认固定列表在 `client.js` 的 `normalizePrefs` 中单独维护。静态资源路由和打包清单已包含 `sites.js`，新增普通站点无需修改 Host 或浏览器生命周期。

千问办公（https://qwenwork.cn/signin）和 WorkBuddy（https://www.workbuddy.cn/login）在市场中按需固定，不改动已有固定列表。官方 SVG 原件及来源记录见 `assets/sites/README.md`；界面版本保留官方主体轮廓，去除背景和渐变，以单色遮罩适配明暗主题。第三方登录和登录后的页面仍需用户实测。

右上角站点市场可固定/取消站点，顶栏拖动排序。专注模式单站显示；协作最多选择三个站点，点击顶栏切焦点，拖动调整左右顺序。窄窗口按每屏 420px 暂时减少显示数量。两种模式分别保存普通偏好。帮助面板包含登录、布局和快捷键说明。页面不显示加载状态条；网页右键菜单支持刷新。

需 DSH Desktop 浏览器租约能力。每站点独立进程期分区。工作台首次打开后驻留在 root-scoped shell.overlay，main 插槽仅提供本插件的布局占位。切回对话只隐藏驻留面板，不移除或重挂 WebView，不释放租约，因此保留网页 DOM、滚动和未发送输入；GUI 重载、插件禁用或完整退出 DSH 仍会销毁页面。完整退出 DSH 后不承诺登录保持。Google 登录、验证码及第三方登录需用户实测。没有代理、授权、Agent 工具或灵动岛。

## macOS 全局显示／隐藏 DSH

点击 OmniAi 右上角帮助图标，在“快捷键”页录制组合键，勾选启用并保存。默认关闭，建议组合为 Option+Space；如果已被其他软件占用会提示注册失败并保留旧配置。辅助程序随插件提供，不需要单独安装。快捷键配置保存不重建网页工作台。

DSH 前台时触发会隐藏整个应用；DSH 在后台时通过官方 dsh://open 协议显示并聚焦。仅在 DSH 运行、插件启用期间有效。禁用功能或插件后注销热键并退出辅助程序；不会安装开机启动项。使用 macOS 指定热键和应用管理 API，不请求输入监控或辅助功能权限。系统仍可能拒绝某些保留键或应用激活请求，请以设置中的状态及实际按键结果为准。

目前提供 macOS 12+ arm64 与 x86_64 二进制。Intel 仅交叉编译；本机已验证 arm64 原生热键注册、冲突和退出清理。辅助程序尚未做 Developer ID 签名／公证，发布给其他用户前需补齐这一步；首次下载可能被 macOS 安全策略阻止。源码及构建说明见 native/README.md。

右键定位依据：当前运行 Electron 44.7.0 / Chromium 152.0.7977.130。Chromium 的 RenderFrameHostImpl::ShowContextMenu 已将点转换到 root 坐标，Electron converter 和 guest-view-manager 原样转发，因此不得再次叠加 WebView 左上角。源码参考：https://github.com/chromium/chromium/blob/152.0.7977.130/content/browser/renderer_host/render_frame_host_impl.cc#L9922 及 https://github.com/electron/electron/blob/v44.7.0/shell/common/gin_converters/content_converter.cc 。菜单转换根 DIP 到宿主 CSS 像素后，按实际菜单尺寸避让边界。
