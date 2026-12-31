# 颜色怎样到达屏幕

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

## 验证矩阵

**端到端检查。** 先在宿主自带配置中试，适用时再用 [kitty、Ghostty、Alacritty 和 WezTerm 配色](TERMINAL.zh-CN.md#试用终端配色)复测。每条路径先试普通 shell，再分别试 [Neovim](NEOVIM.zh-CN.md) 和 [Pi](PI.zh-CN.md)。早期单元格探针、存下来的转义序列和屏幕上可读的字形分别记录。

| 路径 | 改变的条件 | 保留的证据 |
| --- | --- | --- |
| 本地直连 | 两套外观，先自动判断，再测已确认可用的真彩和 256 色。另选一种自带底色。 | 对照 ANSI、索引和 RGB 单元格，检查光标、选区和复位。分别看 Lua 修复和 Pi 对话。 |
| 本地 → tmux、本地 → Zellij | 每条单独复测。分窗、转移焦点、选字、分离，再从另一个试用窗口重连。 | 逐客户端记录能力、底色、原有任务、状态栏、活动边框和实际输出。检查明暗通知能否到达内层客户端。 |
| 分配 PTY 的 SSH → 远端 shell，再进入远端 tmux 或 Zellij | 对照直接 SSH 和先进入本地复用器再 SSH。重连一次临时远端会话。 | [OpenSSH](https://man.openbsd.org/ssh_config.5#SendEnv) 请求 PTY 时传递 `TERM`。`COLORTERM` 等变量的转发取决于客户端和服务端策略。逐层核对远端 terminfo。`TERM` 不携带配色文件，也不保证真彩可用。 |
| 16 色、8 色、单色或能力未知 | 用真实受限宿主或可控测试界面。对照默认文字、带样式输出和无色输出。 | 保留宿主默认色、标签、符号、指针和可用字形。仍难辨时选择纯文本或恢复客户端原主题。低色适配仍是提案。 |

在临时 POSIX shell 的仓库根目录运行 `sh scripts/terminal-cells.sh`。[色条](../scripts/terminal-cells.sh)依次显示 16 个色块、带编号的前景、几种红色、夹在两处普通计数之间的弱化计数、[函数色索引](#编辑器配色与回退)及对应 RGB 值、供混色选中的一行和纯文本退出状态。两组蓝色只在各自适用的底色上判断。用鼠标跨色选中差异行，复位后试输入。这些序列只改变输出样式。

ANSI 30–37 和 90–97 使用前 16 个色槽。[SGR](https://invisible-island.net/xterm/ctlseqs/ctlseqs.html) 的 `38;5;n` 选择前景索引，低位仍指向这些色槽。标准 xterm 布局中，16–231 为色立方，232–255 为灰阶。`38;2;r;g;b` 直接请求 RGB。设背景时把 38 换成 48。复用器可能降色，宿主也可能重映射或修正。若真彩传递失败，先在试用会话中显式测 256 色，再考虑更少的颜色。不要为通过探针而导出猜测的 `TERM`、改 SSH 策略或重配运行中的服务。

**窗口渲染。** 见 [终端配色实测](TERMINAL.zh-CN.md#证据和下一步)、[跨语言试读](NEOVIM.zh-CN.md#跨语言试读)和 [Pi 启动与渲染检查](PI.zh-CN.md#客户端实测与待测项)。Pi 对 RGB 的近似可能不同。[显式索引版](PI.zh-CN.md#只有-256-色可用时)把 Moon 工具成功底色改为 238，Neovim 仍用 236。

**与 WezTerm 同色试读及弱化文字（SGR 2）。** 在 Linux 的 Xvfb 下用独立的 90 × 36 窗口，分别在 Neovim 0.13.0 打开 Lua 示例，在 Pi 1.12.0 打开[模拟会话](PI.zh-CN.md#试读模拟会话)。使用直连真彩，各端固定选择同一套外观，沿用 [WezTerm 实测字体](TERMINAL.zh-CN.md#证据和下一步)。日月两版的两个窗口都采到与 `canvas`、`ink` 完全一致的像素。Pi 的 `1/11` 计数中，最接近 `ink` 的像素每通道相差不超过 3 级。相比之下，kitty 0.45.0 的 `SGR 2` 会向底色混合（纯白底 `#CBCBCB` 1.62∶1，Alola Sun 配色也只有 `#BEBBB6` 1.58∶1；Alola Moon 为 `#ADA598` 4.65∶1），Alacritty 0.16.1 则向黑色缩放（Alola Sun `#091F31` 13.86∶1；Alola Moon `#A89F8E` 4.33∶1）。改主题字段前先核对宿主如何绘制弱化文字。

**单客户端与多客户端冲突。** 在 Xvfb 下用普通 kitty 0.45.0 逐次连接单个真彩客户端时，Pi 1.12.0 经 tmux 3.6 正常重连能跟随新底色并保留搜索位置；在 [Zellij 0.46.2](TERMINAL.zh-CN.md#试用-zellij) 中，标签栏与 [Pi 语法色](PI.zh-CN.md#pi-内部的代码高亮)均随白 → 黑 → 白及重连黑底切换。但白底与黑底两个客户端**同时**连入时，tmux 3.6 会让 Pi 留在 `alola-sun`（黑底端难读），Zellij 0.46.2 会把配对标签栏与状态栏对整个会话切到 `alola-moon`（黑底端退出后白底端仍停在 Moon），且共享 Pi 窗格总与其中一端错配。共享会话请保持底色一致或固定为单套主题。

**本机回环 OpenSSH 隔离试验。** 在 Linux Xvfb 下使用临时无特权 `sshd`（`127.0.0.1`）配合 kitty 0.45.0（Alola 日月配色）与 OpenSSH PTY 转发：

- *直连 SSH，默认 `AcceptEnv LANG LC_*`（不转发 `COLORTERM`）。* `sh scripts/terminal-cells.sh` 保留全部 16 色槽、256 色索引（24／117）和 RGB 探针。Neovim 0.13.0 在 `TERM=xterm-kitty` 和 `TERM=xterm-256color` 下均自动识别 `termguicolors=true` 和 `background=light`/`dark`。Pi 1.12.0 能识别明暗，但在两种 `TERM` 下都静默降级为 256 色近似；配置 `SendEnv COLORTERM` 与 `AcceptEnv COLORTERM` 或设置 `PI_TRUE_COLOR=1` 均可恢复准确 RGB，改用 `--pi-256 moon` 则将工具成功底色从近似索引 23 换为显式 238。
- *本地 tmux 3.6 → SSH（默认 `AcceptEnv`）。* 外层 tmux 报告 `xterm-kitty` 含 `RGB`；SSH 内 `TERM=tmux-256color`、`COLORTERM` 未设置、`tput colors` 为 256。Neovim 0.13.0 识别出 `background` 并干净地回退到 Alola 显式 256 色索引（`termguicolors=false`）；Pi 1.12.0 降为 256 色近似，设置 `PI_TRUE_COLOR=1` 可恢复准确 RGB。
- *直连 SSH → 远端 tmux 3.6 或 Zellij 0.46.2。* 远端 tmux 3.6 在默认 `AcceptEnv` 下 `client_termfeatures` 不含 `RGB`（转发 `COLORTERM` 后出现 `RGB`），但仍在窗格内设置了 `COLORTERM=truecolor`；两种情况下 Neovim 0.13.0 均渲染 RGB。正常执行 `tmux detach-client` 后，Pi 经 SSH 重连以 RGB 从 Alola Sun 切到 Alola Moon。若前一个客户端强行关闭尚未分离，tmux 与 Zellij 都会留下错配；远端 Zellij 未收到 `COLORTERM` 时也会让 Pi 降到 256 色。不同主机与缺失 terminfo 的真实跨机 SSH 仍待测。

**早期窗格捕获。** 在独立且未连接外层客户端的 tmux 3.6 测试服务中，色条保留了 16 个色槽、两个高位索引和两组 RGB 请求。Neovim 0.13.0（`TERM=tmux-256color`）依次显示日月两版真彩属性、当前搜索命中，再显示带朱印的 Moon 和 Sun 索引色属性。切回 `quiet` 后朱印消失。此项没有经过外层终端渲染。

每次记录版本、路径、初始配置、外观、字体、窗口尺寸、能力声明、请求色和实测色、对比度、仍可辨认的非颜色线索及恢复结果。区分不支持与未测试。某一层失败时，只对通过的路径声明支持。

## Pi 搜索计数太淡

运行 `sh scripts/terminal-cells.sh`，对照三处 `1/11`。中间一处使用 SGR 2 弱化文字。若几乎看不见，按下表选择对应命令，在新窗口里用一项临时设置复测[同一次 Pi 搜索](PI.zh-CN.md#试读模拟会话)。退出试用窗口即可撤销。

**kitty · Sun**

```sh
(
  trial=$(mktemp -d) || exit 1
  trap 'rm -rf -- "$trial"' EXIT
  KITTY_CONFIG_DIRECTORY="$trial" kitty --config "$PWD/ports/terminal/kitty/alola-sun.conf" -o dim_opacity=0.9 sh
)
```

**Alacritty · Moon**

```sh
alacritty --config-file "$PWD/ports/terminal/alacritty/alola-moon.toml" -o 'colors.primary.dim_foreground="#C6C1B1"' -e sh
```

在 Linux Xvfb 的 82 × 32 窗口中，使用 Pi 1.12.0 的同一份离线会话搜索 `sheets`，在搜索框数字的笔画内部取样，与实际底色计算对比度。

| 宿主与外观 | 默认计数 | 临时设置 |
| --- | --- | --- |
| kitty 0.45.0 · Sun | `#BEBBB6` · 1.58∶1 | `#555C68` · 5.57∶1 |
| Alacritty 0.16.1 · Moon | `#A89F8E` · 4.33∶1 | `#C6C1B1` · 6.30∶1 |

[kitty 的透明度选项](https://sw.kovidgoyal.net/kitty/conf/#opt-kitty.dim_opacity)会影响所有弱化文字。[Alacritty 的弱化前景](https://alacritty.org/config-alacritty.html#colors)在此取 Moon 的 `muted`，仅用于 Moon 的默认前景。请复查其他命令中的弱化文字是否仍有主次。分发的配色文件保留原有行为。

## 下一轮实机检查

先复现干净配置下的基准。固定字形、字体、缩放、窗格宽度和壁纸，每次只改变一个设置，对照同一区域。若宿主会修正前景对比度，还要检查真实文字。仅测反色填充的空白格可能漏掉这类修正。

- macOS 对照 [iTerm2](https://iterm2.com/documentation-preferences-profiles-colors.html) 和 [Terminal.app](https://support.apple.com/guide/terminal/change-profiles-text-settings-trmltxt/mac)。记录最低对比度、粗体、色彩空间，以及 iTerm2 是否重映射 256 色。Windows 用 [Windows Terminal](https://learn.microsoft.com/en-us/windows/terminal/customize-settings/profile-appearance) 分测 PowerShell 和 WSL，记录配置覆盖和颜色修正。单独检查 [VS Code](https://code.visualstudio.com/docs/terminal/appearance) 集成终端的最低对比度规则。
- 在 [GNOME Terminal](https://help.gnome.org/users/gnome-terminal/stable/app-colors.html.en)、Konsole 和 [foot](https://manpages.debian.org/testing/foot/foot.ini.5.en.html) 复测。对照不透明和半透明单元格、失焦窗格、字重、中文宽度、波浪线、选区和光标。保留用户的辅助功能设置。
- 对照本地和 [SSH](https://man.openbsd.org/ssh_config.5#SendEnv)，包括重连已有复用会话。记录版本、内外层 `TERM`、`COLORTERM`、`infocmp`、`tput colors`、`:set termguicolors?` 和 `:set background?`。在 tmux 中记录 `tmux display-message -p '#{client_termname} #{client_termfeatures}'`。重连后逐个客户端检查。
- 在个人提示符和交互分页器中复测[命令行工作流](TERMINAL.zh-CN.md#试读命令行工作流)。单独检查 tmux 状态栏和失焦窗格。最后恢复原配置和主题。
