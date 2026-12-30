# Neovim 颜色怎样到达屏幕

[English](DISPLAY.md) · **简体中文**

[配套终端主题](TERMINAL.zh-CN.md) · [Neovim](NEOVIM.zh-CN.md) · [路线图](ROADMAP.zh-CN.md)

从 Neovim 的单元格出发，经过可选的复用器，观察终端模拟器最终画出的字。对照时固定[代码](../examples/theme.lua)、字体、缩放和不透明底色。编辑器、shell 和复用器各自控制颜色。`:terminal` 是编辑器里运行的另一层终端。

## Neovim 实测

在 Linux 上用 Neovim 0.13.0 加载 `alola`。kitty、Ghostty、Alacritty、GNOME Console 和 xterm 各测直连及经过 tmux 3.6 的情况，版本见下表。针对 Sun 和 Moon，分别用真彩和显式 256 色，在 Xvfb 画面中核对主背景、当前行、面板、朱印和示例的八种字色，最后切回 `quiet`。字形抗锯齿会影响单个像素。抽样字色与目标值相差最大的通道为 4 个色阶，范围为 0–255。

在 kitty 中还核对了编辑、长代码、搜索、原生补全、诊断和补丁六个场景。两种外观分别开关朱印，用 IBM Plex Mono 常规和中等字重、DejaVu Sans Mono 真彩及 DejaVu Sans Mono 256 色，共 96 张画面，与精修样本逐张一致。候选项和诊断由测试程序提供。画面比对无法衡量实际显示器的亮度和阅读舒适度。

## 早期单元格探针实测

以下为 Linux 隔离环境中的**实色单元格测量**。Neovim 0.13.0 通过真实 TUI 绘制 30 个测试底色，每套外观各 15 个角色。在 24 位 Xvfb 虚拟显示器上读取空白单元格中心像素。每个测试组都指定了 RGB 和索引色属性。依次检查启动后的自动选择、强制 RGB、显式 256 色索引，另测 0–15 号色槽。两轮结果相同。早期探针测试时没有安装 Alola 主题。

| 终端模拟器 | 直连自动 | tmux 3.6 自动 | Zellij 0.46.2 自动 | 4 号蓝 / 默认背景 | 蓝字 | 8 号亮黑 |
| --- | --- | --- | --- | --- | ---: | ---: |
| [kitty](https://sw.kovidgoyal.net/kitty/conf/) 0.45.0 | RGB | RGB | RGB | `#0D73CC / #000000` | 4.34 | 4.62 |
| [Ghostty](https://ghostty.org/docs/config/reference) 1.3.0-dev (GTK) | RGB | RGB | RGB | `#81A2BE / #282C34` | 5.23 | 2.44 |
| [WezTerm](https://wezterm.org/config/lua/config/bold_brightens_ansi_colors.html) 20240203-110809 | RGB | RGB | RGB | `#5455CB / #000000` | 3.54 | 2.82 |
| [Alacritty](https://alacritty.org/config-alacritty.html) 0.16.1 | RGB | RGB | RGB | `#6A9FB5 / #181818` | 6.12 | 3.33 |
| GNOME Console 49.2 (VTE 0.84.0) | RGB | RGB | RGB | `#1E78E4 / #1C1C1E` | 3.94 | 2.59 |
| [xterm](https://invisible-island.net/xterm/ctlseqs/ctlseqs.html) 407 | RGB | RGB | 256 | `#0000EE / #FFFFFF` | 9.40 | 4.00 |

这 18 条路径在强制 RGB 时都还原了 30 个原色，切到索引模式也都还原了 30 个拟议索引对应的颜色。自动模式的选择见表。[Zellij](https://zellij.dev/documentation/options.html) 使用单窗格，关闭启动提示。末两列是各宿主干净配置下的实色对比度。用反色将 ANSI 前景铺到空白格后取样。在这批样本中，只有 kitty 的 8 号亮黑达到 4.5。这些数据不含字形渲染、显示器色彩配置和个人设置的影响。

### 只看能力标志容易漏掉的情况

- **下游转换。** 在单独一轮 WezTerm 测试中，刻意让 [tmux](https://github.com/tmux/tmux/wiki/FAQ#how-do-i-use-rgb-colour) 看不到外层 RGB 能力。Neovim 的 [`termguicolors`](https://neovim.io/doc/user/options/#%27termguicolors%27) 仍然开启。Sun 的主背景和浮窗都变为 `#EEEEEE`，当前行号降至 3.58∶1。Moon 的函数色和焦点色都变为 `#AFD7FF`。显式指定索引后，这些区别得以恢复。
- **能力声明受限。** kitty 加 GNU Screen 4.9.1，继承 `COLORTERM=truecolor`、内层 `TERM=screen` 时，RGB 探针失败。移除 `COLORTERM` 后，`screen-256color` 还原了全部 30 个索引色。`screen-16color` 下 16 个低位槽与宿主一致，高位索引失效。两次强制 RGB 均失败。
- **粗体。** 在 xterm 中，`38;5;4` 的粗体蓝字直连时为 `#0000EE`，经过 tmux 后为 `#5C5CFF`。普通、粗体和亮色 ANSI 要与 RGB 分开检查。颜色之外保留文字标记。

## 编辑器配色与回退

1. **真彩。** 保留[20 个角色](PALETTE.zh-CN.md)。同时定义 GUI 和 `cterm` 属性，让 Neovim 判断颜色能力和 `background`。不强制指定 `TERM`，不回写宿主色表。
2. **256 色。** 在标准 xterm 色立方和灰阶里为每个角色选索引，避开 0–15。Moon 用中性深底配暖色文字，避免深蓝近似色过饱和。底色接近时保留边框、符号和下划线。
3. **16 或 8 色（仍是提案）。** 沿用宿主前景和背景。选区反色，搜索加下划线，保留 `E/W` 和 `+/-`。仅在用户选用时使用[配套 ANSI 色](TERMINAL.zh-CN.md)。8 号色未必适合注释。若 4 号函数色或 8 号注释色对比不足，回退到默认文字，酌情使用粗体或斜体。单色时依靠标签和字形传达状态。

| 角色按顺序排列 | Sun 索引 | Moon 索引 |
| --- | --- | --- |
| `canvas panel row` | 255 253 254 | 237 236 239 |
| `ink muted accent hit` | 236 240 124 222 | 230 251 153 239 |
| `keyword fn str number` | 125 24 23 58 | 183 117 115 222 |
| `flow field seal paper` | 124 54 124 230 | 217 152 124 230 |
| `add remove plus minus line` | 22 88 194 224 250 | 114 217 236 235 242 |

下表按不透明色值[计算对比度](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)，省略 ∶1。正文目标 7，其他文字目标 4.5。Sun 的赭金用偏橄榄色的 58 号代替，配浮层达到 4.81。Moon 用灰阶还原纸面深浅。`panel` 与 `plus` 共用 236，`row` 与 `hit` 共用 239，因此保留加号和下划线。日月朱印都用 124 号色，暖白字用 230。早期探针的 15 个角色和旧索引只用于说明终端行为。

| 文字 / 底色 | Sun 真彩 → 256 | Moon 真彩 → 256 |
| --- | ---: | ---: |
| 正文 / 主背景 | 11.36 → 11.38 | 10.16 → 11.12 |
| 注释 / 当前行 | 4.88 → 5.60 | 4.77 → 4.87 |
| 活动行号 / 当前行 | 4.93 → 5.85 | 5.63 → 5.54 |
| 普通搜索命中 | 10.13 → 9.63 | 7.45 → 8.14 |
| 朱印文字 | 4.89 → 7.28 | 4.85 → 7.28 |
| 新增 / 新增底色 | 5.23 → 7.27 | 5.94 → 7.60 |
| 删除 / 删除底色 | 5.47 → 7.86 | 5.67 → 8.65 |

示例的八种字色在 `canvas`、`row` 和 `panel` 上的最低对比度，Sun 真彩为 4.83，256 色为 4.81。Moon 分别为 4.77 和 4.54。

## 下一轮实机检查

先复现干净配置下的基准。固定字形、字体、缩放、窗格宽度和壁纸，每次只改变一个设置，对照同一区域。若宿主会修正前景对比度，还要检查真实文字。仅测反色填充的空白格可能漏掉这类修正。

- macOS 对照 [iTerm2](https://iterm2.com/documentation-preferences-profiles-colors.html) 和 [Terminal.app](https://support.apple.com/guide/terminal/change-profiles-text-settings-trmltxt/mac)。记录最低对比度、粗体、色彩空间，以及 iTerm2 是否重映射 256 色。Windows 用 [Windows Terminal](https://learn.microsoft.com/en-us/windows/terminal/customize-settings/profile-appearance) 分测 PowerShell 和 WSL，记录配置覆盖和颜色修正。单独检查 [VS Code](https://code.visualstudio.com/docs/terminal/appearance) 集成终端的最低对比度规则。
- 在 [GNOME Terminal](https://help.gnome.org/users/gnome-terminal/stable/app-colors.html.en)、Konsole 和 [foot](https://manpages.debian.org/testing/foot/foot.ini.5.en.html) 复测。对照不透明和半透明单元格、失焦窗格、字重、中文宽度、波浪线、选区和光标。保留用户的辅助功能设置。
- 对照本地和 [SSH](https://man.openbsd.org/ssh_config.5#SendEnv)，包括重连已有复用会话。记录版本、内外层 `TERM`、`COLORTERM`、`infocmp`、`tput colors`、`:set termguicolors?` 和 `:set background?`。在 tmux 中记录 `tmux display-message -p '#{client_termname} #{client_termfeatures}'`。重连后逐个客户端检查。
- 用同一次修改检查 shell 提示符（原生或 Starship）、`rg` 结果、fzf 选区、Git 差异，以及 delta 或 bat 等分页显示。单独检查 tmux 状态栏和失焦窗格。最后恢复原配置和主题。这些完整工作流仍待验证。
