# 陽だまり · 深秋 | Hidamari Prism

**原画 [てい / @WABISABI_pomo](https://x.com/WABISABI_pomo)《ひとくち欲しいの？》**
感谢ていさん授权。原画经 AI 辅助扩景与动画制作，加入了微风、落叶和光尘。

![深秋静景，秋林逆光下戴着格纹围巾的女孩](assets/hidamari/autumn.png)

为 Windows 商店版 Codex 制作的非官方桌面主题。欢迎页有银杏与手写标题，聊天区保留原生输入、项目和权限操作。可在 Prism Dock 中切换静景、无落叶、有落叶、疏叶，也能导入自己的壁纸。

## 使用前请了解

启动器通过本机调试端口（CDP，`127.0.0.1`）向符合条件的 Codex 窗口加载界面脚本，可能同时影响多个窗口。**能访问该端口的本机程序可能读取页面内容或执行操作。** 仅在可信设备上使用，不要转发端口。请自行确认账号和工作环境允许使用第三方界面脚本。项目未获 OpenAI 或上游开发者背书，客户端更新后部分效果可能失效。

## 启动和恢复

1. 准备 Windows 商店版 Codex 与已加入 PATH 的 Node.js 22 或更高版本。[下载源码压缩包](https://github.com/HiShimmer/Hidamari-Prism/archive/refs/heads/main.zip) 并完整解压，无需安装 npm 依赖。
2. 保存工作，从托盘完全退出 Codex。双击 **启动陽だまり.cmd**。手动入口不修改官方安装文件，不注册开机自启，也不在线更新。
3. 初次启动默认使用 **深秋 · 疏叶**。按 **Alt + Shift + P** 打开 Prism Dock。想降低负载可切到 **静景**。配置与导入的壁纸保存在 `%USERPROFILE%\.hidamari-prism`，与原版 Prism 分开。请勿同时运行两份 Prism。
4. 双击 **停止陽だまり.cmd**，再从托盘完全退出 Codex，关闭本次调试端口。下次从官方入口启动即可恢复原界面。

用量面板读取客户端已收到的事件，速度按回报间隔估算，缺失时显示横线。窗口按钮附近的跟随光效由本机助手传递指针相对位置。不同客户端版本提供的控件和数据可能不同。

## 检查与扩展

- **排查背景问题**　解压后在项目目录运行 `node bin/hidamari.mjs check`，可离线检查素材和主题编译。主题运行时可用 `npm run check:ui` 核对窗口结构与背景遮挡。反馈时请隐去窗口标识和个人内容。
- **增加内置壁纸**　把素材和 JPG 预览图放入 `assets/hidamari/`，在 [gallery.json](assets/hidamari/gallery.json) 追加一项，保留首项静景作为回退。使用唯一的英文标识，如  `@autumn-sunset`，填入字节数、SHA-256 小写值和视频实际帧率。支持 PNG ≤ 25 MiB、MP4 ≤ 50 MiB、JPG 预览 ≤ 128 KiB。新增素材后再跑离线检查。
- **测试**　`npm test` 运行单元测试，`npm run test:gates` 检查已知素材、署名与常见敏感信息。界面测试 `npm run test:renderer` 另需 playwright-core 和浏览器。自动检查不能代替安全审计或真机测试。

## 来源与许可

基于 [XiGuaOhh 的 Codex Prism](https://github.com/XiGuaOhh/codex-prism/tree/8f3d274271ccafbf7032c648c96abb7355f7b30b) 修改，光效、平滑光标与像素伙伴源自 [RMvdesi 的 Obsidian Prism](https://github.com/RMvdesi/obsidian-prism)。

代码按 [GPL-3.0-only](LICENSE) 开源。详见 [修改与版权声明](NOTICE)、[第三方致谢](THIRD_PARTY_NOTICES.md) 及 [更新日志](CHANGELOG.md)。原画和深秋衍生壁纸、动画、缩略图按画师授权署名使用，代码许可不授予单独提取、再分发这些美术素材的权利。其他用途请先联系画师。
