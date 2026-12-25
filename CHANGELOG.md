# 陽だまり · 深秋 0.4.0 · 2026-12-25

- 单独保存设置。首次启动使用「疏叶」，内置视频校验失败时回退到静景。
- 壁纸、预览和帧率由一份清单管理。视频分块解码，减少长对话中屏幕外气泡的特效计算。
- 适配新版聊天区背景层，增加离线自检和运行时遮挡检查。

以下记录属于上游 Codex Prism，安装、修复和更新步骤不适用于深秋。

# 更新日志 · Changelog

## [v0.3.3](https://github.com/XiGuaOhh/codex-prism/releases/tag/v0.3.3) · 2026-12-16

**开始菜单里的 Codex (Prism) 变成了白纸图标？** 下载并双击 [Repair-Prism-Icon.cmd](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.3/Repair-Prism-Icon.cmd)，运行一次后重新打开开始菜单。无需重装 Prism，也无需管理员权限。

### 已安装 Prism

- **只修图标**　可直接使用上面的独立工具。它从本机商店版 Codex 读取图标，保留快捷方式名称、启动参数和自定义图标。只处理当前用户的开始菜单入口，不改动官方应用、桌面副本或任务栏固定项。
- **v0.2.0 至 v0.3.2 热更新**　按 **Alt + Shift + P → 系统 → 界面热更新 → 检查更新**，选择 **更新到 v0.3.3** 并确认。已热更新过的用户也可继续升级。原后台保留，**系统 → 开始菜单图标** 会提供独立工具的下载入口。需要修复白纸图标时，请额外运行一次工具。
- **回退**　签名界面包会同时更新主窗口和独立窗口，保留设置和壁纸。面板支持一次离线回退，已修好的图标会保留。如果面板打不开，在原安装目录运行 `npm.cmd run update:reset` 可备份更新缓存并恢复自带界面。

### 首次安装或完整升级

下载 [Windows 完整包](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.3/Codex-Prism-v0.3.3-Windows.zip)（[SHA-256 校验值](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.3/SHA256SUMS.txt)）。适用于 Windows 商店版 Codex Desktop，需要 Node.js 22 或更高版本。完整安装会把图标保存在 `%USERPROFILE%\.codex-prism\CodexPrism.ico`。商店清理旧版本目录后仍可使用这份副本。需要刷新时，选择 **系统 → 开始菜单图标 → 修复图标**。

解压到长期保留的新目录，在包含 `package.json` 的目录打开 PowerShell，依次运行以下命令。无需先卸载。

```powershell
npm.cmd run install:codex
npm.cmd run status
```

**使用 Git 升级**　以下命令适用于原仓库的 `main` 分支，且 `git status --short` 没有输出。有本地改动请保留原目录并使用完整包。任一步骤失败时请停止后续操作。

```powershell
git fetch origin tag v0.3.3
npm.cmd run stop
git merge --ff-only v0.3.3
npm.cmd run install:codex
npm.cmd run status
```

从开始菜单打开 **Codex (Prism)**，按 **Alt + Shift + P → 系统** 确认版本。保留新安装目录，不要从旧目录再次卸载。

### English

**Blank Start menu icon?** Download and double-click [Repair-Prism-Icon.cmd](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.3/Repair-Prism-Icon.cmd) once, then reopen Start. It uses the installed app icon and preserves custom icons. No reinstall or administrator account is required.

**On v0.2.0 through v0.3.2**, open **Alt + Shift + P → System → Live UI updates → Check for updates**. Choose **Install v0.3.3** and confirm. The signed UI keeps your existing service, settings and wallpapers. Run the separate tool from **System → Start menu icon** to repair a blank shortcut. One offline UI rollback is available and keeps the repaired icon.

**Full installations** save an independent icon and support **System → Start menu icon → Repair icon** directly. Use the [Windows ZIP](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.3/Codex-Prism-v0.3.3-Windows.zip) for new installations or the updated service.

[中文使用说明](https://github.com/XiGuaOhh/codex-prism/blob/v0.3.3/README.zh-CN.md) · [English guide](https://github.com/XiGuaOhh/codex-prism/blob/v0.3.3/README.md) · [对比 v0.3.2](https://github.com/XiGuaOhh/codex-prism/compare/v0.3.2...v0.3.3)

## [v0.3.2](https://github.com/XiGuaOhh/codex-prism/releases/tag/v0.3.2) · 2026-12-15

**v0.2.0 至 v0.3.1 均可直接热更新。** 按 **Alt + Shift + P → 系统 → 界面热更新 → 检查更新**，选择 **更新到 v0.3.2** 并确认。已经热更新过的用户也可以继续升级，无需手动下载 JSON。

### 新对话字符波纹

- 打字、中文选词、划过左栏或静置时，新对话的背景字符仍会缓慢变化。鼠标回到对话区时，字符会继续跟随指针。
- 滚动期间暂缓绘制，停稳后自动恢复。已有对话保留原来的按需绘制方式。
- 在 **外观 → 字符波纹** 选择「新对话」或「全部」。使用「顺滑」或「灵动」模式，保持光效强度大于 0，并关闭 Prism 轻量模式。系统的减少动态效果设置仍然有效。

### 更清楚的开关说明

- 「输入优先」改为「打字时暂停视频」，「滚动冻结壁纸」改为「滚动时暂停视频」。动效页会说明触发条件和恢复时机。原有设置及视频暂停策略保持不变。
- 五个页签的开关都增加了悬停说明和屏幕阅读器描述，支持中英文。

### 热更新与回退

先完成正在进行的壁纸导入。确认更新后，Prism 会验证签名、版本和文件清单，再切换主窗口和独立对话窗口。看到界面版本 **v0.3.2** 即完成。设置和壁纸保留，后台仍显示原版本。

可以在同一面板离线回退一次，恢复更新前的界面。若面板无法打开，在原安装目录运行 `npm.cmd run update:reset` 可备份更新缓存并恢复该安装包自带的界面。

### 首次安装或完整升级

首次安装、v0.1.x 及更早版本，或需要新版后台和诊断工具时，请下载 [Windows 完整包](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.2/Codex-Prism-v0.3.2-Windows.zip)（[SHA-256 校验值](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.2/SHA256SUMS.txt)）。适用于 Windows 版 Codex Desktop（MSIX），需要 Node.js 22 或更高版本。

解压到长期保留的新目录，在包含 `package.json` 的目录打开 PowerShell，依次运行以下命令。无需先卸载。

```powershell
npm.cmd run install:codex
npm.cmd run status
```

**使用 Git 升级**　仅在原仓库的 `main` 分支且 `git status --short` 没有输出时使用以下方式。有本地改动请保留原目录并使用完整包。任一步骤失败时请停止后续操作。

```powershell
git fetch origin tag v0.3.2
npm.cmd run stop
git merge --ff-only v0.3.2
npm.cmd run install:codex
npm.cmd run status
```

从开始菜单打开 **Codex (Prism)**，按 **Alt + Shift + P → 系统** 确认版本。请保留新安装目录，不要从旧目录再次卸载。

### English

On v0.2.0 through v0.3.1, press **Alt + Shift + P → System → Live UI updates → Check for updates**, choose **Install v0.3.2** and confirm. The signed UI update includes both changes. Settings and wallpapers are preserved. One offline rollback is available. New installations and versions earlier than v0.2.0 need the Windows ZIP.

New chat characters keep moving slowly while you type, compose text, move over the sidebar or pause to read. They resume automatically after scrolling. Select **Look → Character ripples → New chat** or **All** in Smooth or Ultra mode with Lightweight Prism off.

Hover over any switch for an explanation. The Motion tab now spells out when video pauses and resumes. Video preferences are unchanged.

[中文使用说明](https://github.com/XiGuaOhh/codex-prism/blob/v0.3.2/README.zh-CN.md) · [English guide](https://github.com/XiGuaOhh/codex-prism/blob/v0.3.2/README.md) · [对比 v0.3.1](https://github.com/XiGuaOhh/codex-prism/compare/v0.3.1...v0.3.2)

## [v0.3.1](https://github.com/XiGuaOhh/codex-prism/releases/tag/v0.3.1) · 2026-12-15

**v0.2.0 至 v0.3.0 均可直接热更新。** 按 **Alt + Shift + P → 系统 → 界面热更新 → 检查更新**，选择 **更新到 v0.3.1** 并确认。已经热更新过的用户也可以继续升级，无需手动下载 JSON。

### 侧栏与对话滚动

- **侧栏**　快速划过列表时，暂缓桌宠常规动画，保留悬停和选中高亮、毛玻璃及输入框折射。划过列表不会唤醒静置中的桌宠。
- **对话**　从滚轮输入开始合并连续滚动。视频壁纸保持当前帧，停稳后继续播放，减少在左栏与正文之间切换时的反复启停。正文滚动时保留输入框底色、透明度与基础模糊。
- **长对话**　滚动中减少对新加载消息的重复检查，合并用量胶囊的布局计算，停下后显示最新数据。

以上优化沿用原有设置。**动效 → 自适应帧率** 控制快速划过左栏时的保护和滚动时的桌宠动画。**动效 → 智能节能 → 滚动冻结壁纸** 控制视频定格。输入框内部滚动不会单独触发。

### 热更新与回退

先完成正在进行的壁纸导入。确认更新后，Prism 会验证签名、版本和文件清单，再切换主窗口和独立对话窗口。看到界面版本 **v0.3.1** 即完成。设置和壁纸保留，后台仍显示原版本。

可以在同一面板离线回退一次，恢复更新前的界面。若面板无法打开，在原安装目录运行 `npm.cmd run update:reset` 可备份更新缓存并恢复该安装包自带的界面。

### 首次安装或完整升级

首次安装、v0.1.x 及更早版本，或需要新版后台和诊断工具时，请下载 [Windows 完整包](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.1/Codex-Prism-v0.3.1-Windows.zip)（[SHA-256 校验值](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.1/SHA256SUMS.txt)）。适用于 Windows 版 Codex Desktop（MSIX），需要 Node.js 22 或更高版本。

解压到长期保留的新目录，在包含 `package.json` 的目录打开 PowerShell，依次运行以下命令。无需先卸载。

```powershell
npm.cmd run install:codex
npm.cmd run status
```

**使用 Git 升级**　仅在原仓库的 `main` 分支且 `git status --short` 没有输出时使用以下方式。有本地改动请保留原目录并使用完整包。任一步骤失败时请停止后续操作。

```powershell
git fetch origin tag v0.3.1
npm.cmd run stop
git merge --ff-only v0.3.1
npm.cmd run install:codex
npm.cmd run status
```

从开始菜单打开 **Codex (Prism)**，按 **Alt + Shift + P → 系统** 确认版本。请保留新安装目录，不要从旧目录再次卸载。

### English

On v0.2.0 through v0.3.0, press **Alt + Shift + P → System → Live UI updates → Check for updates**, choose **Install v0.3.1** and confirm. The signed UI update includes all performance changes. Settings and wallpapers are preserved. You can restore the previous UI once offline. New installations and versions earlier than v0.2.0 need the Windows ZIP.

Prism now groups rapid sidebar and thread scrolling into one pause for video wallpaper. It defers routine pet animation, repeated message checks and usage layout work while you scroll. Sidebar highlights and base glass blur stay visible. The existing **Adaptive frame rate** and **Freeze while scrolling** switches control this behavior.

[中文使用说明](https://github.com/XiGuaOhh/codex-prism/blob/v0.3.1/README.zh-CN.md) · [English guide](https://github.com/XiGuaOhh/codex-prism/blob/v0.3.1/README.md) · [对比 v0.3.0](https://github.com/XiGuaOhh/codex-prism/compare/v0.3.0...v0.3.1)

## [v0.3.0](https://github.com/XiGuaOhh/codex-prism/releases/tag/v0.3.0) · 2026-12-15

**v0.2.0、v0.2.1、v0.2.2、v0.2.3 均可直接热更新。** 按 **Alt + Shift + P → 系统 → 界面热更新 → 检查更新**，选择 **更新到 v0.3.0** 并确认。已热更新过的用户也可以继续升级，无需手动下载 JSON。

### 新增对话用量

- **对话用量**　在原生上下文圆环旁显示上下文占比、缓存命中率和区间输出速度。三项可在「外观」中独立开关。
- **缓存详情**　默认显示会话累计命中率，可切换到本次请求。悬停或聚焦「缓存」可对照两项命中率、已缓存和总输入 token 数。
- **窄窗口**　空间不足时，用量胶囊移到输入框底部，避免遮挡模型和发送按钮。
- **数据范围**　只使用当前窗口已有的用量回报。TPS 包含工具与等待时间，样本不足时显示「—」。用量不落盘。

三项默认开启。按 **Alt + Shift + P → 外观 → 对话用量** 可分别关闭，或将缓存统计范围改成「本次请求」。会话累计按 Codex 回报的累计缓存输入 token 数除以累计输入 token 数计算。首次打开、切换对话或从休眠恢复后，请等待新的用量回报。

### 热更新与回退

先完成正在进行的壁纸导入。确认更新后，Prism 会验证签名、版本和文件清单，再切换主窗口和独立对话窗口。看到界面版本 **v0.3.0** 即完成。设置和壁纸保留，后台仍显示原版本。

可以在同一面板离线回退一次，恢复更新前的界面。若面板无法打开，在原安装目录运行 `npm.cmd run update:reset` 可备份更新缓存并恢复该安装包自带的界面。

### 首次安装或完整升级

首次安装、v0.1.x 及更早版本，或需要新版后台和诊断工具时，请下载 [Windows 完整包](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.0/Codex-Prism-v0.3.0-Windows.zip)（[SHA-256 校验值](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.0/SHA256SUMS.txt)）。适用于 Windows 版 Codex Desktop（MSIX），需要 Node.js 22 或更高版本。

解压到长期保留的新目录，在包含 `package.json` 的目录打开 PowerShell，依次运行以下命令。无需先卸载。

```powershell
npm.cmd run install:codex
npm.cmd run status
```

**使用 Git 升级**　仅在原仓库的 `main` 分支且 `git status --short` 没有输出时使用以下方式。有本地改动请保留原目录并使用完整包。任一步骤失败时请停止后续操作。

```powershell
git fetch origin tag v0.3.0
npm.cmd run stop
git merge --ff-only v0.3.0
npm.cmd run install:codex
npm.cmd run status
```

从开始菜单打开 **Codex (Prism)**，按 **Alt + Shift + P → 系统** 确认版本。请保留新安装目录，不要从旧目录再次卸载。

### English

On v0.2.0 through v0.2.3, press **Alt + Shift + P → System → Live UI updates → Check for updates**, choose **Install v0.3.0** and confirm. All new features are available through the signed UI update. You can restore the previous UI once offline. New installations and earlier versions need the Windows ZIP.

Open **Appearance → Conversation usage** to customize the context capsule, cache hit rate and output speed. Cache defaults to the session total. Hover or focus Cache for both session and latest request counts. TPS includes waits between usage reports. A dash means insufficient data. Usage samples stay in memory.

[中文使用说明](https://github.com/XiGuaOhh/codex-prism/blob/v0.3.0/README.zh-CN.md) · [English guide](https://github.com/XiGuaOhh/codex-prism/blob/v0.3.0/README.md) · [对比 v0.2.3](https://github.com/XiGuaOhh/codex-prism/compare/v0.2.3...v0.3.0)

## [v0.2.3](https://github.com/XiGuaOhh/codex-prism/releases/tag/v0.2.3) · 2026-12-15

**v0.2.0、v0.2.1、v0.2.2 均可直接热更新。** 按 **Alt + Shift + P → 系统 → 界面热更新 → 检查更新**，选择 **更新到 v0.2.3** 并确认。之前已热更新过的用户也可继续升级，无需手动下载 JSON。

### 界面更新

- **左侧栏**　划过列表时跳过桌宠位置测量和输入框光效更新。对话高亮短暂淡入，移开后立即清除。开启「滚动冻结壁纸」时，左栏滚动也会暂停视频壁纸。
- **桌宠**　从后台深度休眠恢复时，先把伙伴放到编队位置，再开启行走过渡。保留拖动、编队和休眠节能。
- **布局**　隐藏的旧侧栏不再挤掉当前导航的磨砂。新版侧栏单独绘制背景，避免改变固定浮层的位置。固定面板持续跟踪延迟显示的标题栏，并忽略透明缓存页。
- **更新提示**　补充网络、下载和回退提示。检查更新仍由用户手动发起，安装前需确认并通过签名校验。

### 完整包新增功能

- **更新服务**　区分本机版本领先、连接超时和访问被拒。手动检查或确认下载时，遇到 HTTP 502、503、504 且服务器未指定重试时间，会在原超时内最多重试一次。
- **完整包工具**　兼容检查覆盖主窗口和独立对话窗口，检查无效模糊、缺失底色和未知侧栏结构。修复通过 Windows 联接目录运行文件检查时静默跳过的问题。

界面热更新不替换后台或命令行工具。v0.2.2 的旧版检查工具不识别独立磨砂层，更新界面后可能误报 `sidebarBlur`。请使用对应版本完整包中的检查工具复核。

### 热更新与回退

先完成正在进行的壁纸导入。确认更新后，Prism 会验证签名、版本和文件清单，再切换主窗口和独立对话窗口。看到界面版本 **v0.2.3** 即完成。设置和壁纸保留，后台仍显示原版本。

可以在同一面板离线回退一次，恢复更新前的界面。若面板无法打开，在原安装目录运行 `npm.cmd run update:reset` 可备份更新缓存并恢复该安装包自带的界面。

### 首次安装或完整升级

首次安装、v0.1.x 及更早版本，或需要新版后台和诊断工具时，请下载 [Windows 完整包](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.2.3/Codex-Prism-v0.2.3-Windows.zip)（[SHA-256 校验值](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.2.3/SHA256SUMS.txt)）。适用于 Windows 版 Codex Desktop（MSIX），需要 Node.js 22 或更高版本。

解压到长期保留的新目录，在包含 `package.json` 的目录打开 PowerShell，依次运行以下命令。无需先卸载。

```powershell
npm.cmd run install:codex
npm.cmd run status
```

**使用 Git 升级**　仅在原仓库的 `main` 分支且 `git status --short` 没有输出时使用以下方式。有本地改动请保留原目录并使用完整包。任一步骤失败时请停止后续操作。

```powershell
git fetch origin tag v0.2.3
npm.cmd run stop
git merge --ff-only v0.2.3
npm.cmd run install:codex
npm.cmd run status
```

从开始菜单打开 **Codex (Prism)**，按 **Alt + Shift + P → 系统** 确认版本。请保留新安装目录，不要从旧目录再次卸载。

### English

Smoother sidebar hover and scrolling, stable companion placement after wake, and better pinned Dock alignment when a header reappears. Sidebar glass now renders on a separate layer to keep popovers in place.

On v0.2.0, v0.2.1 or v0.2.2, press **Alt + Shift + P → System → Live UI updates → Check for updates**, choose **Install v0.2.3** and confirm. Existing settings and wallpapers stay in place. You can restore the previous UI once offline.

New installations, earlier versions, network retries, detailed error reporting and multi-window diagnostics require the full Windows ZIP. The v0.2.2 probe can report a false `sidebarBlur` warning after a live UI update.

[中文使用说明](https://github.com/XiGuaOhh/codex-prism/blob/v0.2.3/README.zh-CN.md) · [English guide](https://github.com/XiGuaOhh/codex-prism/blob/v0.2.3/README.md) · [对比 v0.2.2](https://github.com/XiGuaOhh/codex-prism/compare/v0.2.2...v0.2.3)

## [v0.2.2](https://github.com/XiGuaOhh/codex-prism/releases/tag/v0.2.2) · 2026-12-15

**v0.2.0 和 v0.2.1 均可直接热更新。** 按 **Alt + Shift + P → 系统 → 界面热更新 → 检查更新**，选择 **更新到 v0.2.2** 并确认。已经从 v0.2.0 热更新到 v0.2.1 的用户也可继续升级，无需重装或手动下载 JSON。

### 这次更新了什么

- **左侧栏**　适配 Codex Desktop 26.1212 的新布局。启用壁纸时，侧栏恢复设定的面板透明度和磨砂效果。轻量模式仍会关闭模糊，旧版布局不会重复叠加背景。
- **对话高亮**　鼠标移入左栏的普通对话时整行微亮。选中对话在两种标记下都保留渐变和左侧光条，悬停时不重复叠色。
- **固定面板**　切换对话时跟随可见标题栏，避免右侧按钮被 Prism 面板遮挡。窄窗口仍使用浮层。
- **兼容性检查（完整包）**　`npm run probe` 现在会报告展开的侧栏缺少磨砂、侧栏结构无法识别或固定面板与标题栏重叠。

### 热更新与回退

先完成正在进行的壁纸导入。确认更新后，Prism 会下载 `codex-prism-ui.json`，验证维护者签名、版本和文件清单，再切换主窗口与独立对话窗口。看到界面版本 **v0.2.2** 即完成。原有设置、壁纸和后台版本保持不变。

同一面板支持一次离线回退，可恢复到更新前的界面。若面板无法打开，在原安装目录运行 `npm.cmd run update:reset` 可备份更新缓存并恢复该安装包自带的界面。

### 首次安装、v0.1.x 及更早版本

下载 [Windows 完整包](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.2.2/Codex-Prism-v0.2.2-Windows.zip)（[SHA-256 校验值](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.2.2/SHA256SUMS.txt)），解压到长期保留的新目录。适用于 Windows 版 Codex Desktop（MSIX），需要 Node.js 22 或更高版本。在包含 `package.json` 的目录打开 PowerShell，依次运行以下命令，无需先卸载。

```powershell
npm.cmd run install:codex
npm.cmd run status
```

**使用 Git 升级**　仅在原仓库的 `main` 分支且 `git status --short` 没有输出时执行以下命令。若有本地改动，请保留原目录并使用完整包。若某一步失败，请停止后续步骤。

```powershell
git fetch origin tag v0.2.2
npm.cmd run stop
git merge --ff-only v0.2.2
npm.cmd run install:codex
npm.cmd run status
```

从开始菜单打开 **Codex (Prism)**，按 **Alt + Shift + P → 系统** 确认版本。请保留新安装目录，不要从旧目录再次卸载。

### English

Restores the sidebar tint and blur on Codex Desktop 26.1212. Hovering a chat highlights the row. Selected chats keep their gradient and accent stripe with either selection marker. Pinned panels now leave room for the visible header when switching chats.

On v0.2.0 or v0.2.1, press **Alt + Shift + P → System → Live UI updates → Check for updates**, choose **Install v0.2.2** and confirm. You can restore the previous UI once offline. New installations, earlier versions and the updated read-only compatibility probe require the full Windows ZIP.

[中文使用说明](https://github.com/XiGuaOhh/codex-prism/blob/v0.2.2/README.zh-CN.md) · [English guide](https://github.com/XiGuaOhh/codex-prism/blob/v0.2.2/README.md) · [对比 v0.2.1](https://github.com/XiGuaOhh/codex-prism/compare/v0.2.1...v0.2.2)

## [v0.2.1](https://github.com/XiGuaOhh/codex-prism/releases/tag/v0.2.1) · 2026-12-14

**正在用 v0.2.0？** 按 **Alt + Shift + P → 系统 → 界面热更新 → 检查更新**，选择 **更新到 v0.2.1** 并确认。看到界面版本 **v0.2.1** 就完成了。无需重装、退出 Codex 或手动下载 JSON。

首次安装、v0.1.x 及更早版本，或面板没有「界面热更新」时，请下载 [Windows 完整包](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.2.1/Codex-Prism-v0.2.1-Windows.zip)。适用于 Windows 版 Codex Desktop（MSIX），完整安装需要 Node.js 22 或更高版本。

### 这次更新了什么

- **Dot 背景适配**　修复深浅色主题下聊天区盖住壁纸、头像下方出现黑色渐变、输入框底部出现实色横条的问题。保留底部 16 像素间距，头像名牌改用半透明主题色。Dot 与主聊天区共用壁纸，不会多开一路视频。
- **沉浸式标题栏**　在「外观」中选择通透、磨砂或沉浸。沉浸模式下菜单常驻，鼠标移入或键盘聚焦时提亮。磨砂只处理菜单区域，开启轻量模式时停用这层模糊。开启「失焦自动节能」后，切到其他窗口时也会暂停模糊。
- **桌宠自由编队**　在「伙伴」里点头像任选 1～4 只。拖动名字或用左右方向键调整出场顺序，点名字设为领队。领队负责任务动作，互动图鉴显示它的经验。可以只选紫猫和小龙，也可以让蓝鲸单独出场。关闭后恢复原来的单只、双宠或全员预设。
- **全员冬装**　紫猫有粉色耳罩，小龙有金色风镜和绿色围巾，蓝鲸有针织帽，Clawd 保留红色套装。可逐只选择冬装。「打字落雪」独立开关，关掉落雪也能穿冬装。

「外观」里的 Dot 背景适配和沉浸式标题栏默认开启，均可单独关闭。不会自动打开壁纸或更换原有阵容。自由编队默认关闭。旧版已开启「冬装与打字落雪」的用户会保留两项效果。

### v0.2.0 如何热更新与回退

1. 先完成正在进行的壁纸导入。只有手动点击「检查更新」才会访问 GitHub。确认后，Prism 会下载签名界面包，核对版本、文件清单和维护者签名，再切换已连接的主窗口和独立对话窗口。壁纸可能短暂重新加载。
2. 在「系统 → 界面热更新」查看 **v0.2.1**。热更新只替换界面，安装目录和后台仍显示 **v0.2.0** 属于正常现象。原有主题、壁纸和常规设置保留。新增外观、编队和冬装选项由 Prism 在本机窗口存储中保存，回退后不影响旧版的冬装开关。以后改用 v0.2.1 完整包，在面板首次保存设置时会一并迁入本机配置。
3. 想恢复旧界面，可在同一位置点 **回退到 v0.2.0** 并确认，支持一次离线回退。面板无法打开时，在原安装目录运行 `npm.cmd run update:reset`，将更新缓存移到备份，恢复该安装包自带的界面。完整安装 v0.2.1 后，这条命令恢复的是 v0.2.1。
4. 如果 GitHub 暂时限流或下载失败，稍后再检查，或使用下方完整包。校验失败时请保留原版，勿手动替换缓存。

### 新装或从更早版本升级

**使用 ZIP**　将完整包解压到一个新的、长期保留的目录。在解压后的 `codex-prism` 文件夹中确认能看到 `package.json`，打开 PowerShell，依次运行以下命令。无需先卸载，也无需运行 `npm install`。

```powershell
npm.cmd run install:codex
npm.cmd run status
```

**使用 Git**　仅在原仓库的 `main` 分支且 `git status --short` 没有输出时使用以下方式。如有本地改动，保留原目录并使用 ZIP。若某一步失败，请停止后续步骤。

```powershell
git fetch origin tag v0.2.1
npm.cmd run stop
git merge --ff-only v0.2.1
npm.cmd run install:codex
npm.cmd run status
```

从开始菜单打开 **Codex (Prism)**，按 **Alt + Shift + P → 系统** 确认版本。若仍看不到面板，先保存工作，从系统托盘完全退出 Codex，再用此入口启动。仍有问题可在新安装目录运行 `npm.cmd run doctor`。

请保留新安装目录。升级前可备份 `%USERPROFILE%\.codex-prism\config.json` 和同目录下的 `wallpapers`。不要运行 `--purge` 或从旧目录再次卸载，以免清除数据或移除新的启动入口。

### 附件怎么选

| 文件 | 用途 |
| --- | --- |
| [Codex-Prism-v0.2.1-Windows.zip](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.2.1/Codex-Prism-v0.2.1-Windows.zip) | 完整安装，包含界面、后台和内置资源 |
| `codex-prism-ui.json` | 供面板自动下载并验签，普通用户无需手动打开或导入 |
| [SHA256SUMS.txt](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.2.1/SHA256SUMS.txt) | 完整包和签名界面包的 SHA-256 校验值 |

[中文使用说明](https://github.com/XiGuaOhh/codex-prism/blob/v0.2.1/README.zh-CN.md) · [English guide](https://github.com/XiGuaOhh/codex-prism/blob/v0.2.1/README.md) · [对比 v0.2.0](https://github.com/XiGuaOhh/codex-prism/compare/v0.2.0...v0.2.1)

### English

**On v0.2.0**, open **Alt + Shift + P → System → Live UI updates → Check for updates**. Choose **Install v0.2.1** and confirm. The UI version changes to v0.2.1 while the installed service stays at v0.2.0. Use **Restore v0.2.0** for one offline rollback. If the Dock fails to open, run `npm.cmd run update:reset` in your installation folder to restore the bundled UI.

This release fixes wallpaper coverage at the top and bottom of Dot, adds three title bar styles, lets you choose and reorder one to four pets, and adds individual winter outfits and a separate typing snow switch. Dot background and Immersive title bar start enabled. Your current lineup and winter preference are preserved. The v0.2.0 service keeps its existing configuration. New UI preferences stay in local window storage until your first settings save after a full v0.2.1 installation.

**New installations and v0.1.x or earlier** need the Windows ZIP and Node.js 22+. Extract it into a permanent folder, open PowerShell next to `package.json`, and run `npm.cmd run install:codex` followed by `npm.cmd run status`. Launch **Codex (Prism)** from Start. Keep the new folder. No uninstall or purge is needed.

## [v0.2.0](https://github.com/XiGuaOhh/codex-prism/releases/tag/v0.2.0) · 2026-12-14

**从 v0.1.x 或更早的源码版升级，请先完整安装一次。** 旧版没有新版更新器，无法从面板直接升级。已用 Git 安装的用户可以更新原目录。两种方式都保留原有配置和壁纸图库。

[下载 Windows 完整包](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.2.0/Codex-Prism-v0.2.0-Windows.zip) · [中文说明](https://github.com/XiGuaOhh/codex-prism/blob/v0.2.0/README.zh-CN.md) · [English guide](https://github.com/XiGuaOhh/codex-prism/blob/v0.2.0/README.md)

适用于 Windows 版 Codex Desktop（MSIX），需要 Node.js 22 或更高版本。安装无需额外执行 `npm install`。

### 本版更新

- **手动热更新与离线回退**。在「系统」里检查 GitHub 正式版，确认后下载。Prism 会核对发布签名、版本和文件清单，待各窗口通过检查后再保存。启动和空闲时不自动检查。
- **减少菜单开合时的停顿**。修复模型、完全访问和额度等菜单展开时，输入框、玻璃光效和桌宠可能被误判为已移除并反复重建的问题。鼠标移入菜单时，暂停背后的跟随绘制。
- **五项智能节能开关**。「动效 → 智能节能」新增按需渲染、智能视频降帧、滚动冻结壁纸、失焦自动节能和输入优先。默认开启，可分别关闭。内置「极光流光」静读时可切到 30 帧，交互后恢复 60 帧，播放速度不变。
- **原生主题导出**。在「外观 → 原生主题导出」复制配色。只想用配色也可以直接打开完整包中的 `native-themes.html`，离线选择主题，无需安装 Prism。
- **安装和恢复更稳妥**。改进中文路径兼容性，停止守护进程超时时中止操作，避免误关其他程序。加强本机连接校验，并跳过宠物和扩展子窗口。

### 旧用户怎么升级

先完成正在进行的壁纸导入。无需卸载旧版，也不用清空配置。建议先备份 `%USERPROFILE%\.codex-prism\config.json` 和同目录下的 `wallpapers` 文件夹。**请勿使用 `--purge`，它会清除本地数据。**

#### 方式一 · 之前下载了 ZIP，或不确定自己怎么安装的

1. 下载 [Codex-Prism-v0.2.0-Windows.zip](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.2.0/Codex-Prism-v0.2.0-Windows.zip)，完整解压到一个新的长期保留目录。首次安装也使用这套步骤。
2. 打开解压后的 `codex-prism` 文件夹，确认能看到 `package.json`，在这里打开 PowerShell。
3. 运行下方两条命令。第一条会停止旧版 Prism 后台并把启动入口指向新目录，第二条查看状态。

```powershell
npm.cmd run install:codex
npm.cmd run status
```

**请保留新目录。** 确认新版正常后再整理旧目录。此时无需从旧目录运行卸载命令，以免移除新版使用的启动入口。

#### 方式二 · 之前通过 Git 克隆了仓库

在原仓库打开 PowerShell，先确认 `git branch --show-current` 输出 `main`，且 `git status --short` 没有输出。若有本地改动、分支不同或下面的命令报错，请停止后续步骤，改用方式一并保留原目录。

```powershell
git fetch origin tag v0.2.0
git merge --ff-only v0.2.0
npm.cmd run install:codex
npm.cmd run status
```

### 怎么确认升级成功

- 从开始菜单打开 **Codex (Prism)**，按 **Alt + Shift + P → 系统**。看到「界面热更新」和 **v0.2.0** 即表示新版已加载。
- 如果状态是 `waiting-for-codex`，请从上述入口启动。如果状态是 `bare-codex-running` 或面板没有出现，请先保存工作，从系统托盘彻底退出 Codex，再从 **Codex (Prism)** 重开。仍有问题可在新目录运行 `npm.cmd run doctor`。

### 以后如何更新和回退

后续兼容的界面版本可在 **系统 → 界面热更新 → 检查更新** 中手动确认安装。首次成功热更新后才会出现回退按钮，可离线恢复上一版。涉及后台程序、配置格式或资源变更的版本仍需完整安装。

若后续热更新导致面板打不开，在安装目录运行 `npm.cmd run update:reset` 可恢复当前安装包自带的界面，并保留设置与壁纸。此命令不会将 v0.2.0 降级到 v0.1.x。

Codex Prism 是非官方扩展，完整版使用本机调试接口。手动检查和下载会访问 GitHub，更新请求不包含聊天内容、个人配置、壁纸文件或账户凭证。

<details>
<summary>English · What changed and how to upgrade</summary>

#### One full installation is required

This release introduces the updater. Existing installations need the complete v0.2.0 package once. It supports Codex Desktop for Windows (MSIX) and Node.js 22 or newer.

Download the [Windows ZIP](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.2.0/Codex-Prism-v0.2.0-Windows.zip), extract it into a new permanent folder, and open PowerShell in the `codex-prism` folder containing `package.json`. Run the following commands.

```powershell
npm.cmd run install:codex
npm.cmd run status
```

If you installed with Git, start in a clean `main` checkout. Run `git fetch origin tag v0.2.0` and `git merge --ff-only v0.2.0` before the two commands above. If your checkout has local changes or cannot fast-forward, keep it intact and use the ZIP in a separate folder.

Keep the new folder in place. The installer reuses your settings and wallpapers. Back up `config.json` and `wallpapers` under `%USERPROFILE%\.codex-prism` first. Skip the old uninstaller and avoid `--purge`.

Launch **Codex (Prism)** from Start and check **Alt + Shift + P → System → Live UI updates** for **v0.2.0**. If the dock is missing, save your work, quit Codex from the system tray and reopen it from that shortcut.

#### Highlights

- Manual GitHub checks, publisher signatures, multi-window health checks and one offline rollback after a successful live update.
- Fewer redraws when opening and closing model, permission and usage menus.
- Five independent power controls and a 30 fps reading mode for Prism Spectrum.
- Native theme export and an offline palette picker in `native-themes.html`.
- Safer service shutdown, stricter local endpoint checks and improved support for Chinese installation paths.

Future compatible UI releases can be installed from the dock. Changes to the daemon, assets or configuration format still require a full installation. If a live update breaks the dock, run `npm.cmd run update:reset` from the installation folder to restore its bundled interface. This does not downgrade the installation.

</details>
