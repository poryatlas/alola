# Alola 与 Neovim · 独立插件

[English](NEOVIM.md) · **简体中文**

[设计说明](DESIGN.zh-CN.md) · [配色与 Lua 示例](PALETTE.zh-CN.md) · [配套终端主题](TERMINAL.zh-CN.md) · [路线图](ROADMAP.zh-CN.md)

**当前仓库已可试用[独立插件](../README.zh-CN.md)。** 在[日月试样](../README.zh-CN.md)里找到 `theme` 的当前匹配项，选中函数调用，再从补全菜单里挑出候选。Sun 用暖纸衬靛蓝，Moon 用灰靛衬象牙白，两版都应让人看清每一步。关闭菜单后，凭行号和一层淡淡的底色，就应该能找回刚才那行代码。

## 选择、切换与恢复

先按[首页说明](../README.zh-CN.md)在干净会话中打开与试样相同的 [Lua 文件](../examples/theme.lua)。也可以在仓库根目录启动自己常用的 Neovim，等启动完成后执行 `:lua vim.opt.rtp:prepend(vim.fn.getcwd())`。主动选择[配色方案](https://neovim.io/doc/user/syntax/#%3Acolorscheme)后才会切换主题。

长期使用时，可将本地仓库添加为本地插件，也可用 `:echo stdpath('data')` 查看数据目录，将仓库放入其下的 `site/pack/themes/start/alola`。保留 [colors/](../colors/) 和 [lua/alola/](../lua/alola/) 两个目录。需要启动时生效，才把主题选择写入个人配置。无需构建、调用 `setup()` 或安装其他插件。

| 选择 | 首次加载与后续切换 |
| --- | --- |
| `:colorscheme alola` | 每次加载读取 [`background`](https://neovim.io/doc/user/options/#%27background%27)。`light` 选 Sun，`dark` 选 Moon。选项变化时由 Neovim 重载。 |
| `:colorscheme alola-sun` 或 `:colorscheme alola-moon` | 首次加载和重载都用指定色表绘制 `Normal` 和其他高亮组，保持 `background` 原值。 |
| 恢复自动选择 | 重新选用 `alola`，立即跟随当前选项。无需另行监听系统外观。 |

每次加载都将完整入口名写入 `g:colors_name`。重载时强行改回选项可能导致 [Neovim 清除主题名](https://github.com/neovim/neovim/blob/v0.13.0/src/nvim/optionstr.c#L553-L573)。读取 `background` 的插件可能与固定外观不一致。需要统一时，可在加载前自行选择相符的选项值。

试用前用 `:colorscheme` 和 `:set background?` 记下原值。退出时先恢复自己改过的选项，再选回原主题。加载失败可用 `:colorscheme default` 恢复。重置高亮会清除临时改色，个人覆盖可在 [`ColorScheme`](https://neovim.io/doc/user/autocmd/#ColorScheme) 事件后重设。卸载前移除启动配置里的主题选择，重启确认外观恢复。

## 可选的文件类型朱印

默认关闭。使用原生状态栏时，在选择主题前设置开关。

```lua
vim.g.alola_seal = true
vim.cmd.colorscheme("alola")
```

[朱印模块](../lua/alola/seal.lua)把文件名排成粗斜体，后面紧跟暖白字的朱红印记，例如 `LUA`。原来的只读、修改、诊断和行列信息仍由 Neovim 显示。窗宽小于 48 列、特殊缓冲区、文件类型为空或超过 8 列时，印记收起。自定义全局状态栏和窗口局部格式保持原样。

将 `vim.g.alola_seal` 设为 `false` 并重载主题，或直接切换到其他主题。只有状态栏仍是 Alola 写入的格式时，才恢复原生格式。使用自己的状态栏时，可以单独引用 `AlolaFilename` 和 `AlolaSeal` 两个高亮组。

## 编辑时看到什么

以下按**前景 / 背景**列出，沿用现有的 [20 个颜色角色](PALETTE.zh-CN.md)。

| 操作 | [原生高亮组](https://neovim.io/doc/user/syntax/#highlight-groups) |
| --- | --- |
| 定位光标 | `Normal` 和 `NormalNC` 用 `ink / canvas`，`LineNr` 用 `muted`。`CursorLine` 只铺 `row` 底色，`CursorLineNr` 用加粗的 `accent`。`line` 只用于 `WinSeparator` 等装饰分隔线。 |
| 选中文字 | `Visual` 和 `VisualNOS` 用 `canvas / ink`。选区内统一前景和背景，暂时舍弃语法色，让注释也能读清。 |
| 寻找下一处匹配 | `Search` 用带下划线的 `ink / hit`。`CurSearch` 和 `IncSearch` 用 `canvas / accent`，加粗并加下划线。用 `n` 和 `N` 跳转后检查当前命中位置。 |
| 选取补全项 | `Pmenu` 用 `ink / panel`，`PmenuMatch` 用加粗的 `fn`。`PmenuSel`、`PmenuKindSel`、`PmenuExtraSel` 和 `PmenuMatchSel` 统一用加粗的 `canvas / ink`。选中行的匹配文字另加下划线，避免蓝字淹没在强调色里。 |
| 读浮窗、切换分屏 | `NormalFloat` 用 `ink / panel`，`FloatBorder` 用 `muted / panel`，`FloatTitle` 用粗斜体 `ink`。`StatusLine` 用常规字重的 `ink / panel`，`StatusLineNC` 用 `muted / canvas`。 |
| 看补丁或[分屏差异](https://neovim.io/doc/user/diff/) | `Added` 和 `DiffAdd` 用 `add / plus`，`Removed` 和 `DiffDelete` 用 `remove / minus`。保留补丁的增删符号。分屏时 `DiffDelete` 表示对齐用的填充行。`DiffChange` 只铺 `panel`，行内修改 `DiffText` 用 `ink / row`，若出现行内新增 `DiffTextAdd` 则用 `add / plus`，两者都加粗并加下划线。 |

### 高亮重叠时

- **语法**沿用[扇面五色](DESIGN.zh-CN.md#扇面五色与题字)。[Tree-sitter](https://neovim.io/doc/user/treesitter/#treesitter-highlight-groups) 的 `@function` 和 `@function.method` 用粗斜体 `ink`，调用及 `@keyword.function` 用 `fn`。`@keyword.return` 与异常用斜体 `flow`，条件和循环用粗体 `number`，参数、运算符用常规 `number`，成员和属性用 `field`。只识别普通语法时，`Function`、`Keyword`、`String` 分别使用 `fn`、`keyword`、`str`，部分细分会消失。
- **语言服务器**的[语义标记](https://neovim.io/doc/user/lsp/#lsp-semantic-highlight)可能覆盖语法色。函数和方法用 `fn`，带 `declaration` 或 `definition` 的用题字样式。属性用 `field`，参数用 `number`。`@lsp.mod.deprecated` 只加删除线。用 `:Inspect` 检查覆盖，保留用户的[优先级](https://neovim.io/doc/user/lua/#vim.hl.priorities)、解析器和服务器设置。
- **诊断**按 [`DiagnosticError`、`DiagnosticWarn`、`DiagnosticInfo`、`DiagnosticHint`](https://neovim.io/doc/user/diagnostic/#diagnostic-highlights) 的顺序，分别用 `remove`、`number`、`fn`、`str`。符号、虚拟文本和浮窗消息沿用对应级别的颜色。`DiagnosticUnderline*` 只设置波浪线和同色的 `sp`。保留已启用的级别文字或符号。
- **验收高亮冲突时**，在一条带警告的修改行上选中搜索命中的文字。核对屏幕上的文字，再退出可视模式、清除搜索高亮，依次确认匹配和诊断重新可见。只看高亮组定义无法验证叠加结果。

## 可选集成

Alola 可独立加载。插件、`termguicolors`、`cursorline`、`hlsearch`、`incsearch`、透明度、边框、符号和状态栏内容均由用户控制。

- **Azalea.nvim** 使用的 [lazy.nvim](https://github.com/poryatlas/azalea.nvim/blob/1f80ebcd6a08d7d291711929c9502b2453bbfafe/lua/azalea/lazy.lua#L77-L90) 可能[重置 `runtimepath`](https://lazy.folke.io/configuration)。启动完成后，确认 Neovim 最先找到的是试用副本中的 `colors/alola.lua`，再仅在当前会话中选用。保留 [`catppuccin-mocha` 和回退方案 `default`](https://github.com/poryatlas/azalea.nvim/blob/1f80ebcd6a08d7d291711929c9502b2453bbfafe/docs/PRD.md#L94-L95)。检查 `mini.statusline` 的进度文字，保留它自己的高亮组。
- **Devon.nvim** 沿用 [Devon 默认映射](https://github.com/poryatlas/devon.nvim/blob/4cf867648d1e94c5e165c9962f5eead3babe3e5f/lua/devon/theme.lua#L26-L47)和 [Azalea 的链接](https://github.com/poryatlas/azalea.nvim/blob/1f80ebcd6a08d7d291711929c9502b2453bbfafe/lua/azalea/ui/theme.lua#L8-L20)。切换前后检查活动边框、标题和筛选匹配。由宿主管理 `Devon*`。
- **Blink** 的[锁定版本](https://github.com/saghen/blink.cmp/blob/78336bc89ee5365633bcf754d93df01678b5c08f/lua/blink/cmp/config/completion/menu.lua#L59-L91)绘制类型图标时，优先级高于选中行的底色。实际读取界面单元格时，选中行的文字和图标都沿用了 `PmenuSel` 配色，下一行的函数图标保留了蓝色。因此由 Blink 管理 `BlinkCmpMenuSelection`。只有选中行图标仍保留蓝色时，才考虑[备选样式](../assets/neovim/blink-sun.svg)。

## 实现与检查

[生成器](../scripts/generate-neovim.mjs)先校验两份 JSON 色表，再写出包含真彩色和 [256 色索引](DISPLAY.zh-CN.md)的 [Lua 模块](../lua/alola/palette.lua)。三个入口共用一个[加载器](../lua/alola/init.lua)。它在 `:highlight clear` 前准备好各组，先设置 `Normal`，再在命名空间 0 里定义其余属性或链接，最后写入主题名。只有启用朱印时才会监听 `ColorScheme`，并核对 `g:colors_name`。切换失败且 Alola 仍在生效时，朱印会保留。关闭朱印并重载、切换到其他主题或检测到状态栏已被替换后，监听会自行移除。

- **无界面检查。** Neovim 0.12.0、0.12.7 和 0.13.0 均通过[切换测试](../scripts/test-neovim.lua)。覆盖自动和固定外观、每次加载只触发一次 `ColorScheme`、真彩与索引色属性、色表异常和切回 `quiet`。
- **界面网格检查。** 在这三个版本里，隔离的 Azalea 会话以 `catppuccin-mocha` 启动。Devon 弹窗标题和状态消息均能显示，日月两版中的宿主链接解析正确，原主题和非真彩下的 `default` 回退均能恢复。Blink 用指定的候选项测试了 ASCII 和图形图标两种布局，单独试用时还覆盖了早于和晚于 Alola 加载的顺序。检查范围为单元格颜色，字形覆盖仍取决于字体。
- **安装检查。** 在隔离的 Neovim 0.13.0 数据目录里，原生软件包可被发现，启动时没有主动切换主题。选用 Moon、切回 `default` 并移除软件包后，新会话已找不到 Alola。
- **终端检查。** 参见[运行实测](DISPLAY.zh-CN.md)。请用平常的字体打开示例。若 `theme` 看起来像普通文字，可用 `:Inspect` 查看。在本次环境中，在 Lua 缓冲区执行 `:lua vim.treesitter.start()` 后，定义和调用处都能识别为函数。

## 对比度与待办

| 不透明色值组合 | Sun | Moon |
| --- | --- | --- |
| 正文、反色选区、原生补全选中项 | 11.36∶1 | 10.16∶1 |
| 普通搜索命中 | 10.13∶1 | 7.45∶1 |
| 当前命中 | 5.34∶1 | 7.42∶1 |
| `muted` 配 `row` | 4.88∶1 | 4.77∶1 |
| 朱印文字 | 4.89∶1 | 4.85∶1 |

`muted` 配 `line` 在 Sun 和 Moon 上分别只有 3.03∶1 和 2.10∶1。`line` 仅用于装饰。正文对比度目标为 7∶1，其他文字为 4.5∶1。

插件面向 Neovim 0.12+，目标环境为真彩或标准 xterm 256 色。发布前还需复查分屏差异中选区、诊断和搜索命中的叠加效果，以及双语文本、真实语言服务器和 SSH。更广泛的读者评审与 CI 仍待进行。
