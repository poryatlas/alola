# Alola 的 Neovim 与配套终端主题

[English](TERMINAL.md) · **简体中文**

[Neovim 指南](NEOVIM.zh-CN.md) · [配色说明](PALETTE.zh-CN.md) · [路线图](ROADMAP.zh-CN.md)

**配套终端主题仍是提案。** [Neovim 插件](NEOVIM.zh-CN.md)只给编辑器配色。下文的配套主题面向承载 Neovim 的终端模拟器。

在[单窗编辑试样](../README.zh-CN.md)旁打开 shell，保持字号相同。Sun 让米灰纸面延伸到分屏另一侧。Moon 的命令和输出正文沿用暖象牙白，路径用蓝色，时间戳再淡一些。成片的蓝色路径和时间戳会让整页偏冷。给小字选择 ANSI 色槽前，先看[真彩、256 色和 ANSI 的显示实测](DISPLAY.zh-CN.md)。

## 用一个修复对照两块界面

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

以下按**前景 / 背景**列出不透明单元格的拟议值。除亮色衍生值和纯白外，均取自 [Sun](../palette/sun.json) 和 [Moon](../palette/moon.json)。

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

## 谁决定切换

- **宿主终端模拟器。** 记下原来的配色和自动规则。可固定选一套，也可在宿主支持时由它跟随系统。先恢复原设置，再移除配色。以 [WezTerm 格式](https://wezterm.org/config/appearance.html)为例，分别对应 `foreground/background`、`cursor_fg/cursor_bg/cursor_border`、`selection_fg/selection_bg` 和 `ansi/brights`。每个宿主都需主动选用。
- **编辑器。** `alola` 在加载时读取 [`background`](https://neovim.io/doc/user/options/#%27background%27)，固定的 `alola-sun` 和 `alola-moon` 忽略它。允许两端有意不同。不回写宿主、不发送调色指令、不强制开启真彩色、不另设外观监听。退出时选回原主题。
- **复用器。** 先核对外层能力，再检查窗格内的终端类型。状态栏、边框和失焦窗格独立取色。默认保留用户设置。只有明确选择适配时，才建议状态栏用 `ink / panel`、活动窗格标题用粗体 `accent`、分隔线用 `line`。用窗格编号标明焦点，保留失焦代码的原文字色。

## 附项 · Neovim 内嵌终端实验

- **新建 `:terminal`。** 默认不接管。用户主动开启且支持 RGB 时，拟在 [`TermOpen`](https://neovim.io/doc/user/terminal/#terminal-colors) 按编辑器实际外观为当前缓冲区设置 16 色。若已有任何局部或全局色槽，整套跳过。此前已开的缓冲区保持原样。[Neovim 实现](https://github.com/neovim/neovim/blob/v0.13.0/src/nvim/terminal.c#L618-L660)先取局部值，再取全局值。`Normal`、`TermCursor` 和 Visual 选区由编辑器单独控制。
- **运行中的 shell。** 日月互切后，保留它创建时的 `ink / canvas` 和色槽。两张底色的对比度为 9.37∶1，夹在中间的同一前景在较差一侧最多达到 √9.37 ≈ 3.06。需要新颜色时另开会话，保留现有进程，不重放命令。

对已选择适配的缓冲区，只在窗口局部的 [`winhighlight`](https://neovim.io/doc/user/options/#%27winhighlight%27) 中追加 `Normal` 和 `NormalNC`，保留已有状态栏映射。已有冲突映射或高亮命名空间时跳过。每次显示和主题重载时逐窗复核，光标与选区单独测试。窗口更换缓冲区时只撤销仍由我们持有且未被修改的映射。关闭适配或换走 Alola 时也要清理，停止处理新会话。退出后，仍在运行的终端可能发生色槽与背景冲突。保留进程，并说明如何另开会话。

[Azalea 1f80ebc](https://github.com/poryatlas/azalea.nvim/blob/1f80ebcd6a08d7d291711929c9502b2453bbfafe/lua/azalea/core/terminal.lua#L13-L44) 在打开终端后才写入标记，适配应按缓冲区身份识别。测试打开 → 隐藏 → 切换外观 → 重显 → 输入 → 退出 → 再开。还要测试同一缓冲区的第二个窗口，并确认编辑窗口没有继承旧底色。

## 证据和下一步

- **隔离观察。** 在干净的 Neovim 0.12.0、0.12.7、0.13.0 上连接网格 UI，用真实 shell 和探针色验证。RGB 模式中，31、粗体 31 和 `38;5;1` 都用 1 号色，91 用 9 号。改变 `background` 和全局、局部变量后，默认底色变化，同一 shell 的新旧输出都仍用初始色槽。隐藏重显没有再次触发 `TermOpen`，新进程读到了新值。局部 `Normal`/`NormalNC` 映射能恢复文字下方和空白格的原底色。索引 UI 收到的是色号，暂不保证低色表现。
- **单独加载 Azalea 终端模块。** 三个版本里，`<leader>tt` 回调都在 12 行分屏里重开了同一缓冲区和进程。测试映射在失焦和再次隐藏重显后仍然有效，原有状态栏映射保持完整。退出 shell 再打开，新进程才使用新色。
- **示例验证。** Neovim 0.13.0 在修复前后分别返回 1 和 0。Git 2.53.0 的删增行分别输出 31 和 32。隔离的 tmux 3.6 窗格捕获保留了索引色和直接 RGB 序列，此项只验证存储的输出。
- **交付前。** 先在多款宿主中验证编辑器和配套终端主题，再试可选的内嵌适配。记录实机截图、切换和回退结果。已有结果见[编辑器实测](DISPLAY.zh-CN.md)。配套终端主题和 SSH 仍待验证。
