# Alola 终端配色

[English](TERMINAL.md) · **简体中文**

[Neovim 指南](NEOVIM.zh-CN.md) · [配色说明](PALETTE.zh-CN.md) · [路线图](ROADMAP.zh-CN.md)

**可本地试用。** 为 [kitty](#试用-kitty)、[Ghostty](#试用-ghostty)、[Alacritty](#试用-alacritty) 或 [WezTerm](#试用-wezterm) 选用 Sun 或 Moon（已在 Linux Xvfb 实测）。另提供已通过离线校验、待实机验证的 [iTerm2、Windows Terminal、foot 和 Konsole 配色](#其余已生成待实机验证的终端配色)。可选的 [tmux](#试用-tmux) 与 [Zellij](#试用-zellij) 界面、[Neovim 插件](NEOVIM.zh-CN.md)（含默认关闭的 [`g:alola_terminal`](#附项--neovim-内嵌终端实验) 实验）和 [Pi 主题](PI.zh-CN.md)均可独立使用。GNOME Terminal、xterm、Terminal.app、shell 提示符和各 CLI 主题仍是提案。

在[单窗编辑试样](../README.zh-CN.md)旁打开 shell，保持字号相同。Sun 让米灰纸面延伸到分屏另一侧。Moon 的命令和输出正文沿用暖象牙白，路径用蓝色，时间戳再淡一些。成片的蓝色路径和时间戳会让整页偏冷。给小字选择 ANSI 色槽前，先看[真彩、256 色和 ANSI 的显示实测](DISPLAY.zh-CN.md)。

## 试用终端配色

选下方一款终端，在仓库根目录的 POSIX shell 中逐次新开窗口，保留日常窗口。在每个试用窗口中运行 `sh scripts/terminal-cells.sh`，跨色选中同一行文字，复位后试输入。退出空闲 shell，按 Sun → Moon → Sun 的顺序试用。关闭试用窗口后，日常配置保持原样。

[生成器](../scripts/generate-ports.mjs)在宿主格式支持范围内写入默认、光标和选区的六个颜色及 0–15 号色槽。WezTerm 的光标边框复用光标底色。所有格式都把字体、透明度（Konsole 显式写不透明的 `Opacity=1` 除外）、粗体策略、快捷键及高位索引留给宿主。

### 试用 kitty

用 [Sun](../ports/terminal/kitty/alola-sun.conf) 或 [Moon](../ports/terminal/kitty/alola-moon.conf) 文件作为[单次启动配置](https://sw.kovidgoyal.net/kitty/invocation/)。若要长期使用，可在单独的配置里引入一份。

```sh
trial=$(mktemp -d)
KITTY_CONFIG_DIRECTORY="$trial" kitty --config "$PWD/ports/terminal/kitty/alola-sun.conf" sh
KITTY_CONFIG_DIRECTORY="$trial" kitty --config "$PWD/ports/terminal/kitty/alola-moon.conf" sh
```

### 试用 Ghostty

以下 Linux GTK 命令使用绝对[主题路径](https://ghostty.org/docs/features/theme)、临时配置目录和[独立实例](https://ghostty.org/docs/config/reference#gtk-single-instance)。保留文件名中的空格。

```sh
trial=$(mktemp -d)
XDG_CONFIG_HOME="$trial" ghostty --config-default-files=false --gtk-single-instance=false --theme="$PWD/ports/terminal/ghostty/Alola Sun" -e sh
XDG_CONFIG_HOME="$trial" ghostty --config-default-files=false --gtk-single-instance=false --theme="$PWD/ports/terminal/ghostty/Alola Moon" -e sh
```

要按名称选择主题，将 [Alola Sun](../ports/terminal/ghostty/Alola%20Sun) 和 [Alola Moon](../ports/terminal/ghostty/Alola%20Moon) 复制到 Ghostty 配置文件旁的 `themes/` 目录。用 `theme = Alola Sun` 或 `theme = Alola Moon` 固定外观。要跟随桌面明暗，可以设置 `theme = light:Alola Sun,dark:Alola Moon`。显式设置的颜色可能覆盖主题。若 16–255 号色与 xterm 不同，检查 [`palette-generate`](https://ghostty.org/docs/config/reference#palette-generate)。

### 试用 Alacritty

用 [`--config-file`](https://alacritty.org/cmd-alacritty.html) 分别试用 [Sun](../ports/terminal/alacritty/alola-sun.toml) 和 [Moon](../ports/terminal/alacritty/alola-moon.toml)。

```sh
alacritty --config-file "$PWD/ports/terminal/alacritty/alola-sun.toml" -e sh
alacritty --config-file "$PWD/ports/terminal/alacritty/alola-moon.toml" -e sh
```

长期使用时，把两份文件复制到 `alacritty.toml` 旁的 `themes/` 目录。将 `"themes/alola-sun.toml"` 或 `"themes/alola-moon.toml"` 加到 [`general.import` 列表](https://alacritty.org/config-alacritty.html#general)，保留其他导入项。一次只选一套。后续导入项和最后加载的主配置都可能覆盖颜色。关闭了实时重载时，请在新窗口里检查。

### 试用 WezTerm

固定外观可单独使用 [Alola Sun](../ports/terminal/wezterm/Alola%20Sun.toml) 或 [Alola Moon](../ports/terminal/wezterm/Alola%20Moon.toml)。[预览配置](../examples/wezterm.lua)让 WezTerm 从当前仓库读取配色。保留名称两端的内层引号。第三条命令需要两份文件。

```sh
config="$PWD/examples/wezterm.lua"
wezterm --config-file "$config" --config 'color_scheme="Alola Sun"' start --always-new-process --cwd "$PWD" -- sh
wezterm --config-file "$config" --config 'color_scheme="Alola Moon"' start --always-new-process --cwd "$PWD" -- sh
wezterm --config-file "$config" start --always-new-process --cwd "$PWD" -- sh
```

长期使用时，把选用的文件放入 [WezTerm 的配色目录](https://wezterm.org/config/appearance.html)，或将所在目录加入 `color_scheme_dirs`。把 `color_scheme` 设为去掉 `.toml` 的名称。要自动切换，只取预览中的[外观判断](https://wezterm.org/config/lua/wezterm.gui/get_appearance.html)和 `color_scheme` 赋值。相对目录仅适用于当前仓库。浅色外观选 Sun，其余选 Moon，没有图形界面时也回退到 Moon。收不到通知时改用固定选择。若普通配色损失了高对比度模式下的线索，保留原有高对比度设置。

### 其余已生成、待实机验证的终端配色

以下四组配色沿用同一张 [ANSI 色表](#独立终端配色)，已通过离线格式、解析器与对比度校验，但**尚未**在对应真实宿主中实机渲染。试用前请先使用临时配置。

- **iTerm2（macOS）** — [Alola Sun](../ports/terminal/iterm2/Alola%20Sun.itermcolors) 与 [Alola Moon](../ports/terminal/iterm2/Alola%20Moon.itermcolors)。标准 sRGB Apple XML plist，已通过 Python `plistlib` 解析校验（共 23 项：0–15 号色槽、前景、背景、沿用 `ink` 的粗体字色、光标、光标文字、选区与选中文字）。在临时配置的 *Profiles → Colors → Color Presets → Import* 中导入，并在 macOS 核对最低对比度、可选选中文字替换、粗体与 256 色映射。
- **Windows Terminal（Windows／WSL）** — [Alola Sun](../ports/terminal/windows-terminal/alola-sun.json) 与 [Alola Moon](../ports/terminal/windows-terminal/alola-moon.json)。已按微软官方 `profiles.schema.json`（`SchemeList.items`）校验。先备份 `settings.json`，将对象加入 `"schemes"` 数组，在临时配置中设 `"colorScheme": "Alola Sun"`、`"Alola Moon"` 或 `{"light": "Alola Sun", "dark": "Alola Moon"}`。**平台例外。** Windows Terminal 只暴露 `cursorColor`（无光标文字色）和 `selectionBackground`（无 `selectionForeground`）；为避免 `ink` 铺在 `ink` 上降至 1.00∶1，本文件有意省略 `selectionBackground`，保留宿主原生反色选区。
- **foot（Wayland）** — [Alola Sun](../ports/terminal/foot/alola-sun.ini) 与 [Alola Moon](../ports/terminal/foot/alola-moon.ini)。已用 `foot 1.25.0 --check-config` 校验直接加载和 `include=` 加载。可在临时 `foot.ini` 中写 `include=/path/to/alola-sun.ini`，或运行 `foot --config "$PWD/ports/terminal/foot/alola-sun.ini"`。使用 `[colors]` 段和无 `#` 六位十六进制，包含前景、背景、`cursor=文字 填充`、选区和 `regular0`–`bright7`。仍需实机验证 Wayland 渲染和 `SGR 2` 弱化文字。
- **Konsole（KDE）** — [Alola Sun](../ports/terminal/konsole/Alola%20Sun.colorscheme) 与 [Alola Moon](../ports/terminal/konsole/Alola%20Moon.colorscheme)。已对照 KDE Konsole 25.12.3 的 `ColorScheme.cpp` 格式及 Python `configparser` 校验。复制到 `~/.local/share/konsole/` 并在临时配置中选用。**平台例外。** Konsole 的 `.colorscheme` 不控制光标和选区颜色（归 `.profile` 管理）。`[ForegroundFaint]` 显式设为 `muted`（Sun 5.29∶1／Moon 6.30∶1），保证 `SGR 2` 弱化文字易读；省略 `[Color0Faint]`–`[Color7Faint]`，使 Konsole 继承 `[Color0]`–`[Color7]`。

### 验证与恢复

- 单独测 tmux 时，在未进入 tmux 的新试用窗口运行 `tmux -L "alola-$$" -f /dev/null new-session`，在里面运行[色条](DISPLAY.zh-CN.md#验证矩阵)，最后退出测试 shell。
- 使用持久配置前，先记录原主题、导入项及自动规则，避免覆盖同名文件。先恢复这些设置，再仅移除本次新增的文件。重新打开窗口，与未改动的窗口核对。避免全局重载、发送调色转义序列或改动共享服务。

## 试用 tmux

可选的 [Sun](../ports/tmux/alola-sun.conf) 和 [Moon](../ports/tmux/alola-moon.conf) 文件只为 tmux 界面元素上色：状态栏（`ink / panel`）、活动窗口（粗体 `canvas / ink`）、活动／响铃提示、窗格边框（`line` 与粗体 `accent`）、窗格编号、消息栏、复制模式选区与搜索命中、菜单及计时器。文件**不**写入任何快捷键、**不**覆盖 `default-terminal` 或 `terminal-*`、**不**修改 `status-left`/`status-right`/`window-status-format` 文本，也**不**设置 `window-style`/`window-active-style`，因此窗格内容沿用外层终端色表，失焦代码不会被压暗。

在日常 tmux 之外，用隔离服务试用两套外观：

```sh
sock="alola-$$"
tmux -L "$sock" -f /dev/null new-session -d
tmux -L "$sock" source-file "$PWD/ports/tmux/alola-sun.conf"
tmux -L "$sock" attach
```

在试用会话内（子 shell 会继承 `$TMUX`），运行 `tmux source-file "$PWD/ports/tmux/alola-moon.conf"` 切到 Moon，再运行 `tmux source-file "$PWD/ports/tmux/alola-sun.conf"` 切回 Sun。运行 `sh scripts/terminal-cells.sh`，分窗并进入复制模式（`Ctrl+b [`）搜索，核对 `mode-style`、`copy-mode-match-style` 和 `copy-mode-current-match-style`。退出会话内的各 shell（或在外层 shell 中执行 `tmux -L "$sock" kill-server`）即可清理。若要长期使用，先记录当前的 `tmux show-options -g` 与 `tmux show-options -gw` 选项值，再在 `tmux.conf` 中加入 `source-file /path/to/alola-sun.conf`（或 `alola-moon.conf`）。仅移除该 `source-file` 行并重载 `tmux.conf` 时，若 `tmux.conf` 未显式覆盖这些选项，它们仍会留在运行中的服务里；要干净恢复原样式，请移除该行后用 `tmux set -gu` / `tmux set -gwu` 取消 Alola 写入的选项（或按之前记录的 `show-options -g` / `show-options -gw` 值还原），或者重启 tmux 服务。

**无界面检查。** 在隔离的 tmux 3.6（`-f /dev/null`）中依次 `source-file` 加载 `alola-sun.conf` 与 `alola-moon.conf`，18 项界面选项全部生效（通过 `show-options -g` 与 `show-options -gw` 核对），`window-style`、`window-active-style`、`status-left` 与 `status-right` 保持默认。实体显示器视觉复核仍待进行。

## 试用 Zellij

可选的 [Sun](../ports/zellij/alola-sun.kdl) 和 [Moon](../ports/zellij/alola-moon.kdl) 文件为复用器界面上色。当前标签互换纸墨，聚焦边框用蓝色，窗格模式用强调色，退出提示保留状态码。窗格底色与 ANSI 色槽仍由外层模拟器提供。文件省略了仅用于独立宿主 `zellij terminal` 的 [`terminal_colors`](https://zellij.dev/documentation/themes.html)。

在 Zellij 之外，从仓库根目录用 Zellij 0.46.2 启动。试用采用临时[配置目录](https://zellij.dev/documentation/configuration)和套接字目录。若要固定外观，将**两项**主题设置一并替换为 `'theme "alola-sun"'` 或 `'theme "alola-moon"'`。浅深色设置成对出现时优先于固定选择。

```sh
session="alola-$$"
trial=$(mktemp -d) && (
  set -e
  mkdir "$trial/themes"
  cp ports/zellij/alola-*.kdl "$trial/themes/"
  printf '%s\n' 'theme_light "alola-sun"' 'theme_dark "alola-moon"' \
    'show_startup_tips false' 'show_release_notes false' 'show_setup_screen false' \
    'session_serialization false' 'simplified_ui true' > "$trial/config.kdl"
  export ZELLIJ_CONFIG_DIR="$trial" ZELLIJ_SOCKET_DIR="$trial/sockets"
  zellij -s "$session"
)
```

运行 `sh scripts/terminal-cells.sh`，再运行 `cat`。分窗、移动焦点并检查模式标签。按试用默认键位，先按 Ctrl+O 再按 d 分离。在原 shell 运行 `ZELLIJ_CONFIG_DIR="$trial" ZELLIJ_SOCKET_DIR="$trial/sockets" zellij attach "$session"`。回到原先的 `cat` 输入文字，以 Ctrl+D 结束。退出试用的各个 shell 后再丢弃临时目录。需要保留时，将所选 KDL 文件放进 Zellij 配置下的 `themes/` 目录，避免覆盖同名文件。切换前记下原主题设置，回退时先恢复设置，再仅移除新增文件。

**本地观察。** 在 Linux 的 Xvfb 中使用 kitty 0.45.0（120 × 30），Zellij 0.46.2 的固定与配对模式均能载入日月两版。窗格内保留了 Alola 的 16 个 ANSI 色槽。焦点、模式和命令失败提示可以区分。重连后同一个 `cat` 仍能接收输入。另用普通白底和黑底做了 [Pi 试验](PI.zh-CN.md#客户端实测与待测项)。当白底与黑底两个客户端同时连入配对会话时，Zellij 会将标签栏与状态栏对整个会话切到 `alola-moon`，黑底端退出后白底端仍停在 Moon。多客户端底色不同或配对遗漏切换时，改用固定外观。

## 谁给文字上色

从命令失败时的退出码，一路追到屏幕上的单元格。每一层都可以单独测试或撤销。Alola 已提供可选的 [tmux](#试用-tmux) 与 [Zellij](#试用-zellij) 界面主题，shell 和各 CLI 的配置仍是提案。

| 层次 | 可调或需观察的内容 | 边界 |
| --- | --- | --- |
| 终端模拟器 | 默认前景和背景、光标、鼠标选区及 0–15 号色槽。检查粗体、暗色、最低对比度和不透明度。 | 模拟器接收单元格和控制序列，无法识别路径、退出成功或语法标记。改动 ANSI 蓝后，直接指定 RGB 的路径可能仍是原来的蓝。 |
| [tmux](https://man7.org/linux/man-pages/man1/tmux.1.html) | [试用日月两版界面](#试用-tmux)。状态栏、活动窗格边框、复制模式选区、消息与菜单。逐客户端核对内层 `TERM` 与[外层 RGB 能力](https://github.com/tmux/tmux/wiki/FAQ#how-do-i-use-rgb-colour)。 | 状态栏主题修复不了错误的能力声明。窗格捕获和最终屏幕分开检查。 |
| [Zellij](https://zellij.dev/documentation/themes.html) | [试用日月两版界面](#试用-zellij)，检查边框、模式标签、标签条和命令退出提示。 | 界面和窗格内容分开测。插件可能自行绘字。另查窗格中的 Pi 能否收到明暗通知。 |
| Shell 和提示符 | [Bash](https://man7.org/linux/man-pages/man1/bash.1.html) 提示符用 `\[`、`\]` 包住非打印序列。[Starship](https://starship.rs/config/) 有色表和模块样式。试用 4 号色写短路径，输入用默认色，失败状态以 1 号色写明。 | 提示符只控制自己的分段。输入前复位。检查长路径、中文、折行和历史命令编辑。保留启动文件。 |
| 目录和查找 | 对照 [GNU ls](https://man7.org/linux/man-pages/man1/ls.1.html) 的 `--color=auto` 和纯文本输出。用 [ripgrep](https://github.com/BurntSushi/ripgrep/blob/master/GUIDE.md) 的 `--colors` 试路径、行号与命中。在 [fzf](https://github.com/junegunn/fzf/blob/master/man/man1/fzf.1) 里对照当前行、匹配字母、指针和多选标记。 | 保留行号和标记。终端输出和管道输出分开测，避免强制向管道写入转义序列。 |
| 审阅和分页 | [Git](https://git-scm.com/docs/git-config) 的 `color.diff` 决定补丁用色。对照 `git --no-pager diff` 和 [delta](https://dandavison.github.io/delta/configuration.html)，再看 [bat](https://github.com/sharkdp/bat) 启用和关闭分页时的表现。 | 高亮工具能替换 Git 原色，也能自行输出 RGB 底色。保留符号，先看原始输出，不改默认分页器。 |

先给出例子和探针。若某个问题反复出现，再考虑单独提供可选配置片段。默认 shell 中的文字应可直接阅读，无需更换提示符或状态栏。

## 宿主批次

各适配按自己的证据推进，共用[ANSI 色表](#独立终端配色)和[显示验证矩阵](DISPLAY.zh-CN.md#验证矩阵)。前四款终端已完成 Linux 实测；iTerm2、Windows Terminal、foot 和 Konsole 已生成并通过离线校验，仍待实机验证。

| 批次和理由 | 适配与试验 |
| --- | --- |
| 第一批 · 隔离验证完整映射 | Linux 上的 [kitty](https://sw.kovidgoyal.net/kitty/conf/)（已通过 Linux 实测）。在 macOS 复测光标、选区和色槽。 |
| 第二批 · 跨格式复用颜色 | Ghostty 主题、Alacritty TOML 与 [WezTerm 配色](https://wezterm.org/config/appearance.html)均已通过 Linux 实测。下一步用真实桌面验证 Ghostty 和 WezTerm 跟随明暗切换。 |
| 第二批 · 并行覆盖原生桌面设置 | [iTerm2](https://iterm2.com/documentation-preferences-profiles-colors.html)（已生成 `.itermcolors` 并通过 `plistlib` 校验；待在 macOS 实测选中文字替换、最低对比度、粗体和色立方映射）。[Windows Terminal](https://learn.microsoft.com/en-us/windows/terminal/customize-settings/color-schemes)（已生成 JSON 并通过官方 schema 校验，有意省略 `selectionBackground`；待在 PowerShell 与 WSL 实测）。 |
| 第三批 · 桌面差异和能力受限的宿主 | [foot](https://manpages.debian.org/testing/foot/foot.ini.5.en.html)（已通过 `foot 1.25.0 --check-config`；待在 Wayland 实测）与 [Konsole](https://docs.kde.org/stable_kf6/en/konsole/konsole/profiles.html)（已生成 `.colorscheme` 并通过离线校验；待在 KDE 实测）。[GNOME Terminal](https://help.gnome.org/gnome-terminal/app-colors.html)、GNOME Console、[xterm](https://invisible-island.net/xterm/ctlseqs/ctlseqs.html) 与 [Terminal.app](https://support.apple.com/guide/terminal/change-profiles-text-settings-trmltxt/mac) 仍为提案。 |

## 试读命令行工作流

在 POSIX 系统上分别打开 Sun 和 Moon 终端，从仓库根目录运行[试读脚本](../scripts/terminal-workflow.mjs)。只需 Node.js 22 以上和 Git 即可查看带正负号的差异。缺少可选工具或 Neovim 低于 0.12 时，对应步骤显示 `[skip]`。Neovim 0.12 及以上版本会执行下节断言并显示退出状态。可用 Starship 显示提示符，`TERM=dumb` 时跳过。

```sh
node scripts/terminal-workflow.mjs
node scripts/terminal-workflow.mjs --pick
NO_COLOR=1 node scripts/terminal-workflow.mjs
```

1. 从 `spec.lua:3` 和退出码 1 找到 ripgrep 在 `theme.lua` 中的两处命中。fzf 默认只筛选文件名。加上 `--pick` 后，将 `>` 指针移到 `theme.lua` 并回车，按 Esc 可跳过选择。选择结果不改变后面的修复。
2. 看 bat 的 ANSI 高亮，找到修正后的调用。对照 Git 和 delta 的减号与加号，再找中文成功消息和退出码 0。经 tmux 重试，并与管道中的纯文本对照。
3. 每次运行使用临时主目录和 [Lua 示例](../examples/theme.lua)的副本，结束时清理。试用样式只对本次生效，终端色表、shell 启动文件和分页器设置保持原样。

在 Linux 隔离的 tmux 3.6 窗格中，Neovim 0.13.0 与 Starship 1.22.1 显示了两种状态。ripgrep 16.0.0 的路径为蓝色，fzf 0.67.0 为当前命中加下划线，bat 0.25.0 使用 ANSI 语法色。Git 2.53.0 与 delta 0.18.2 都保留正负号，删除用 1 号色，新增用 2 号色。重定向输出不含转义序列。本次检查了窗格与输出流，字体渲染、个人提示符和交互分页仍待读者试用。

## 用一个修复对照两块界面

本项可选，用 shell 与 Neovim 对照。单测 shell 时，在 POSIX shell 中执行 `false` 后立刻运行 `printf '[!] exit %s\n' "$?"`，核对是否显示 `[!] exit 1`。

在临时目录中把[示例代码](PALETTE.zh-CN.md)存为 `theme.lua`，末尾加上 `return name`，先写死下方差异中的参数。将测试存为 `spec.lua`，修改前后各运行一次 `nvim --clean --headless -l spec.lua`。测试自行设定浅色，所以即使编辑者用的是 Moon，也应先失败。

```lua
vim.o.background = "light"
local name = dofile("theme.lua")
assert(name == "alola-sun",
  "期望 Sun，得到 " .. name)
print("[ok] 浅色模式")
```

```diff
-local name = theme("dark")
+local name = theme(vim.o.background)
```

两块界面都用纯色 `canvas`，五色折扇只作识别标志。按以下顺序，在两种外观中复核[高亮组映射](NEOVIM.zh-CN.md)。

| 步骤 | 应能辨认的内容 |
| --- | --- |
| 定位 | 从终端读出 `spec.lua:3`。时间用 `muted`，路径用蓝色，`[E]` 用红色，消息正文用默认色。无色时仍有退出码或 `[!]`。断言失败本身不会产生编辑器诊断。 |
| 对照 | 右侧分屏打开测试。两边正文都用 `ink`，`line` 仅作分隔。活动窗用 `row` 标当前行，行号用粗体 `accent`。条件允许时仅焦点窗显示实心光标。保留已有的 `NORMAL`、`INSERT`、`VISUAL` 或 `TERMINAL` 模式文字。失焦只弱化状态栏，代码保持原色。 |
| 查找和修改 | 搜索 `theme`。两处都有下划线。普通命中用 `ink` 字配 `hit` 底，当前命中用粗体配 `accent` 底。选区统一用 `canvas` 字配 `ink` 底，覆盖语法色。另在带警告的改动行选中搜索结果，依次退出选区、清除搜索，核对颜色和下划线能否恢复。 |
| 补全 | 浮窗用 `panel` 底、`muted` 边和粗斜体 `ink` 标题。原生选中行用 `canvas / ink`。Blink 沿用默认的 `PmenuSel` 链接。在[已测试的布局](NEOVIM.zh-CN.md)里检查选中项的文字与图标是否使用相同前景色。 |
| 看差异并复测 | 编辑器中 `-` 和 `+` 分别配 `minus` 和 `plus` 底。并排比较时，删除占位行没有原文。改动片段用 `row` 底加下划线。Git 输出在纯底上用 1、2 号色。确认 `[ok] 浅色模式` 和退出码 0，检查中文与 ASCII 混排、长路径折行。 |

用 `:Inspect` 分别检查函数定义和调用。定义用粗斜体 `ink`，调用用 `fn`。语言服务器可用修饰符区分声明和定义。真实诊断用对应级别的 `sp` 波浪线，保留语法色。若已开启，保留 `E/W/I/H` 或消息文字。另测不支持波浪线的环境。保持现有优先级、标记、自定义状态栏和全局焦点行为。保留 Azalea 默认主题、`mini.statusline` 和 `Devon*` 链接，切换后检查 Devon 边框、标题和筛选命中。插件保留 Blink 自带的选中行链接。

## 独立终端配色

以下按**前景 / 背景**列出八款终端共用的不透明单元格色值（Windows Terminal 选区与 Konsole 光标／选区的平台例外见上文）。除亮色衍生值和纯白外，均取自 [Sun](../palette/sun.json) 和 [Moon](../palette/moon.json)。

| 单元格 | Sun | Moon |
| --- | --- | --- |
| 默认 · `ink / canvas` | `#0F2F4B / #EEE9DF` | `#FFF1D8 / #313B49` |
| 块状光标 · 文字 / 填充 | `#EEE9DF / #A83820` | `#313B49 / #B2D5F7` |
| 选区 · 文字 / 填充 | `#EEE9DF / #0F2F4B` | `#313B49 / #FFF1D8` |

竖线或轮廓用 `accent`。如果宿主不能同时替换选区文字，就沿用原生选区并实测彩色文本。单独把底色改为 `ink` 会让默认文字降至 1.00∶1。原本对比不足的组合反色后仍可能难读。

| ANSI · 普通 / 亮色 | 普通色来源 | Sun | Moon |
| --- | --- | --- | --- |
| 0 / 8 · 黑 | Sun `ink` | `#0F2F4B / #45646A` | `#0F2F4B / #C6C1B1` |
| 1 / 9 · 红 | `remove` | `#A12B3A / #A73846` | `#FFA79D / #FFBAB3` |
| 2 / 10 · 绿 | `add` | `#256842 / #32714D` | `#94D7A2 / #ACE0B6` |
| 3 / 11 · 黄 | `number` | `#835603 / #8A6012` | `#FFCF75 / #FFDA93` |
| 4 / 12 · 蓝 | `fn` | `#145C96 / #22669C` | `#98CEFD / #AFD9FD` |
| 5 / 13 · 品红 | `keyword` | `#A42654 / #A9335E` | `#D8BAF0 / #E1C9F3` |
| 6 / 14 · 青 | `str` | `#006B58 / #0F7462` | `#75D6BE / #93DFCC` |
| 7 / 15 · 白 | Moon `ink` | `#FFF1D8 / #FFFFFF` | `#FFF1D8 / #FFFFFF` |

两套都保留深色 0 和浅色 7，让指定的白底黑字维持 12.32∶1。8 用 `muted`。9–14 来自 1–6。按 8 位 sRGB 通道混入白色，`c + (255 − c) × t` 取最近整数。Sun 用 `t = 0.06`，让纸色底上的彩字至少达到 4.5∶1。Moon 用 `0.22`，提亮后仍能看出色相。每套六个衍生色仅供终端使用。另配字重或标签区分状态。

### 哪些组合会失效

按[相对亮度](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)计算混色前的对比度，表中省略 ∶1。正文目标 7，次要文字目标 4.5。评审时也要看失败样本。

| 前景 / 背景 | Sun | Moon |
| --- | ---: | ---: |
| 默认文字或反色选区 | 11.36 | 10.16 |
| 块状光标文字 / 填充 | 5.34 | 7.42 |
| 1–6 和 9–14 在主背景上的最低值 | 4.61 | 6.08 |
| 8 / 主背景 · 时间戳 | 5.29 | 6.30 |
| 0、7、15 分别配主背景 | 11.36, 1.08, 1.21 | 1.21, 10.16, 11.34 |
| 7 / 1 · 红底白字 | 6.44 | 1.67 |
| 0 / 2 · 绿底黑字 | 2.05 | 8.18 |
| 0 / 3 → 8 / 3 · 黄底黑字加粗后映射到亮色 | 2.16 → 1.00 | 9.44 → 1.24 |
| 另一套外观的 1 / 当前主背景 | 1.54 | 1.58 |

ANSI 前景和背景共 256 种有序组合，含同槽的 1.00。达到 4.5 的组合在 Sun 只有 56 种，Moon 只有 30 种。优先用默认底配彩字。提示符、[Git](https://git-scm.com/docs/git-config) 和日志程序自行决定转义序列，标准错误流不会自动变红。

[SGR](https://invisible-island.net/xterm/ctlseqs/ctlseqs.html) 30–37 和 40–47 分别设置普通前景和背景，90–97 和 100–107 选择亮色。每段提示符结束后用 0 复位，或用 39/49 恢复默认色。显式 30/37 可能看不清。对照 31、`1;31` 和 91。[WezTerm 默认粗体策略](https://wezterm.org/config/lua/config/bold_brightens_ansi_colors.html)可能把 1 映射到 9。不要依赖该映射，也不改用户策略。

## 各层如何切换

- **宿主终端模拟器。** 记下原来的配色和自动规则。可固定选一套，也可在宿主支持时由它跟随系统。先恢复原设置，再移除配色。以 [WezTerm 格式](https://wezterm.org/config/appearance.html)为例，分别对应 `foreground/background`、`cursor_fg/cursor_bg/cursor_border`、`selection_fg/selection_bg` 和 `ansi/brights`。每个宿主都需主动选用。
- **编辑器。** `alola` 在加载时读取 [`background`](https://neovim.io/doc/user/options/#%27background%27)，固定的 `alola-sun` 和 `alola-moon` 忽略它。允许两端有意不同。不回写宿主、不发送调色指令、不强制开启真彩色、不另设外观监听。退出时选回原主题。
- **复用器。** 先核对外层能力，再检查窗格内的终端类型。状态栏、边框和失焦窗格独立取色。默认保留用户设置。[tmux](#试用-tmux)（`ports/tmux/alola-{sun,moon}.conf`）和 [Zellij](#试用-zellij)（`ports/zellij/alola-{sun,moon}.kdl`）界面文件均让窗格内容沿用外层终端色表，不压暗失焦代码。

## 附项 · Neovim 内嵌终端实验

**已提供可选实现（`vim.g.alola_terminal = true` 或 `1`，默认关闭）。** 在加载 Alola 前开启：

```lua
vim.g.alola_terminal = true
vim.cmd.colorscheme("alola")
```

- **新建 `:terminal`。** 默认不接管。在 Alola（`alola`、`alola-sun` 或 `alola-moon`）下主动开启且 `termguicolors` 为真时，[`lua/alola/terminal.lua`](../lua/alola/terminal.lua) 会在 [`TermOpen`](https://neovim.io/doc/user/terminal/#terminal-colors) 按编辑器实际外观（`alola-sun` → Sun、`alola-moon` → Moon、`alola` → `background`）从 [`lua/alola/terminal_palette.lua`](../lua/alola/terminal_palette.lua) 写入缓冲区局部的 `b:terminal_color_0..15`。若**任意**局部（`b:terminal_color_0..15`）或全局（`g:terminal_color_0..15`）色槽已配置，则整套跳过并保持 `winhighlight` 原样。开启前已打开的缓冲区不会被追溯接管。[Neovim 实现](https://github.com/neovim/neovim/blob/v0.13.0/src/nvim/terminal.c#L618-L660)先取局部值，再取全局值。`Normal`、`TermCursor` 和 Visual 选区由编辑器单独控制。
- **运行中的 shell。** [`lua/alola/init.lua`](../lua/alola/init.lua) 静态定义 `AlolaTerminalSun` 与 `AlolaTerminalMoon` 高亮组，使已接管的终端在 Sun ↔ Moon `:highlight clear` 重载后仍保留创建时的 `ink / canvas` 和色槽。两张底色对比度为 9.37∶1，夹在中间的同一前景在较差一侧最多只有 √9.37 ≈ 3.06。需要新外观的配色时另开会话，Alola 绝不终止或重放进程。
- **窗口隔离与恢复。** 对显示已接管缓冲区的窗口，Alola 仅在窗口局部 [`winhighlight`](https://neovim.io/doc/user/options/#%27winhighlight%27) 追加 `Normal:AlolaTerminal<Side>,NormalNC:AlolaTerminal<Side>`，保留已有映射（如 Azalea 的 `StatusLine*`）。遇到自定义窗口高亮命名空间（经 `nvim_win_set_hl_ns` 设置，区别于 Neovim 内部的 `winhighlight` 命名空间）或已有非 Alola 的 `Normal`/`NormalNC` 映射（不区分大小写）时跳过；从终端分屏打开普通编辑缓冲区时立即剥离继承的底色；切换缓冲区时只移除仍由 Alola 持有且未被用户覆盖的条目。关闭或恢复时，设 `vim.g.alola_terminal = false` 并重载 Alola，或切换到其他主题：Alola 会移除自身未改动的 `winhighlight` 项、保留用户覆盖与正在运行的 PTY 进程，并清空 `AlolaTerminal` 自动命令组。

[Azalea 1f80ebc](https://github.com/poryatlas/azalea.nvim/blob/1f80ebcd6a08d7d291711929c9502b2453bbfafe/lua/azalea/core/terminal.lua#L13-L44) 在打开终端后才写入标记，因此 `terminal.lua` 直接跟踪缓冲区身份。在 Neovim 0.12.0、0.12.7 和 0.13.0 上的无界面生命周期测试（`scripts/test-neovim.lua`）已验证默认关闭、历史缓冲区不追溯、非 RGB 与已有色槽跳过、打开 → 隐藏 → 切换 → 重显 → 真实 `sh` 输入 → 分屏防继承 → 自定义命名空间／冲突跳过 → 退出 → 重开、主题切换失败保活以及退出清理；实体显示器与真实 Azalea 会话复核仍待进行。

## 证据和下一步

- **隔离观察。** 在干净的 Neovim 0.12.0、0.12.7、0.13.0 上连接网格 UI，用真实 shell 和探针色验证。RGB 模式中，31、粗体 31 和 `38;5;1` 都用 1 号色，91 用 9 号。改变 `background` 和全局、局部变量后，默认底色变化，同一 shell 的新旧输出都仍用初始色槽。隐藏重显没有再次触发 `TermOpen`，新进程读到了新值。局部 `Normal`/`NormalNC` 映射能恢复文字下方和空白格的原底色。索引 UI 收到的是色号，暂不保证低色表现。
- **单独加载 Azalea 终端模块。** 三个版本里，`<leader>tt` 回调都在 12 行分屏里重开了同一缓冲区和进程。测试映射在失焦和再次隐藏重显后仍然有效，原有状态栏映射保持完整。退出 shell 再打开，新进程才使用新色。
- **示例验证。** Neovim 0.13.0 在修复前后分别返回 1 和 0。Git 2.53.0 的删增行分别输出 31 和 32。隔离的 tmux 3.6 窗格捕获保留了索引色和直接 RGB 序列，此项只验证存储的输出。
- **Linux 上的 kitty 配色。** 在 Xvfb 中用 kitty 0.45.0 逐次新开窗口，直连和经隔离的 tmux 3.6 服务都完成了 Sun → Moon → Sun。取样核对底色、全部 16 个色块中心、方块光标和混色选区的字色与填充色。色条中的符号、中文和复位后的 `[!] exit 1` 可见。独立对照窗口逐像素不变。Sun 强制 37/97、Moon 强制 30 时文字很淡，符合预期。
- **Linux 上的 Ghostty 和 Alacritty。** 在 Xvfb 中用 Ghostty 1.3.0-dev（GTK）和 Alacritty 0.16.1，70 × 13 个单元格，DejaVu Sans Mono 12 磅。两款终端都逐次新开窗口，直连和经隔离的 tmux 3.6 均完成 Sun → Moon → Sun。底色、16 个色块中心、方块光标填充、横跨蓝红绿文字的选区、索引 24 和 117 以及两组 RGB 探针均符合预期。Alacritty 光标内字形最接近目标色的采样像素每通道最多差 4 级。对照窗口及重新打开的默认窗口均与原画面一致。
- **Ghostty 与 Alacritty 的粗体。** 默认配置下，31、粗体 31 和 `38;5;1` 都用 1 号色，显式 91 用 9 号色。开启 [Ghostty `bold-color = bright`](https://ghostty.org/docs/config/reference#bold-color) 或 [Alacritty `colors.draw_bold_text_with_bright_colors`](https://alacritty.org/config-alacritty.html#colors) 后，粗体 31 改用 9 号色。
- **切换与恢复。** 另在直连的临时配置中改动 Ghostty 主题名并重载，或改动已开启实时重载的 Alacritty 导入项。默认 → Sun → Moon → Sun → 默认后，同一 `cat` 进程仍能接收输入。原有 16 个色块都随之重绘，运行 `seq 1 54` 后用 Shift+Home 翻回滚动历史也能看到。关闭提示后画面与起点一致。用 libadwaita 模拟浅色和深色偏好时，Ghostty 配对启动均选对了外观。
- **Linux 上的 WezTerm。** 版本 20240203-110809-5046fc22，Xvfb，软件渲染，70 × 13。直连与经隔离的 tmux 3.6 均通过 Sun → Moon → Sun 的主背景、16 个色块、跨色选区、光标底色、复位、24/117 号索引及 RGB 检查。光标字形最接近目标的像素每通道最多差 3 级。粗体 31 默认用 9 号色，设 `bold_brightens_ansi_colors = false` 后用 1 号色。显式 91 始终用 9 号色，`38;5;1` 始终用 1 号色。
- **明暗与字体。** 用模拟的 Linux 桌面门户通知让同一 WezTerm 窗口按 Sun → Moon → Sun 切换。主背景与 16 个色槽均重绘，同一个 `cat` 进程继续接收输入。用 JetBrains Mono 并显式指定 Noto Sans Mono CJK SC 回退字体时，独立对照窗口像素完全一致。未指定回退字体时，有一次重新聚焦后汉字变成方框，需单独核对字形覆盖。
- **回环 OpenSSH 与多客户端冲突。** 用 kitty 0.45.0 的 Alola 日月配色经隔离的本机 OpenSSH（`AcceptEnv LANG LC_*`）运行 `sh scripts/terminal-cells.sh`，全部 16 个 ANSI 色槽、256 色索引（24／117）和直接 RGB 探针均保留。经 SSH 进入 Neovim、Pi、tmux 和 Zellij，以及明暗客户端同时连接的结果见[显示检查](DISPLAY.zh-CN.md#验证矩阵)。
- **第二／三批离线校验。** `foot 1.25.0 --check-config` 通过了两份 foot 配置的直接加载与 `include=` 加载。Python `plistlib` 解析通过了两份 iTerm2 `.itermcolors`；微软官方 `profiles.schema.json`（`SchemeList.items`）校验通过了两份 Windows Terminal JSON；Python `configparser` 与对比度测试校验通过了两份 Konsole `.colorscheme`（含 `ForegroundFaint` = `muted`，Sun 5.29∶1／Moon 6.30∶1）。macOS、Windows、Wayland 与 KDE 实机渲染仍待测。
- **无界面 tmux 界面主题与可选 Neovim `:terminal`。** 隔离的 tmux 3.6 顺利载入 `ports/tmux/alola-sun.conf` 与 `ports/tmux/alola-moon.conf` 并切换全部 18 项界面选项，未改动 `window-style`、`window-active-style` 或状态栏格式。`scripts/test-neovim.lua` 在 Neovim 0.12.0、0.12.7 和 0.13.0 上用真实 `sh` PTY 跑通了可选 `g:alola_terminal` 生命周期测试。两者均不能替代实体显示器或真实 Azalea 会话的视觉检查。
- **待测。** 真实桌面的明暗切换、iTerm2（macOS）、Windows Terminal（PowerShell／WSL）、foot（Wayland）、Konsole（KDE）实机渲染、实体显示器上的 tmux 界面主题与 `g:alola_terminal`（含真实 Azalea 会话）、跨主机 SSH、用户对比度调整、仅有索引色的 Zellij、`zellij terminal`、16／8 色回退与实体显示器。已有[编辑器实测](DISPLAY.zh-CN.md)另列。
