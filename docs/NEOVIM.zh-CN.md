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

针对 Neovim 内嵌 `:terminal`，Alola 另提供默认关闭的可选实验（`vim.g.alola_terminal = true` 或 `1`）：仅在真彩模式下为新建终端写入缓冲区局部的 0–15 号 ANSI 色槽，并在日月切换时保持该会话创建时的 `ink / canvas` 底色。详见 [Neovim 内嵌终端实验](TERMINAL.zh-CN.md#附项--neovim-内嵌终端实验)。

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

- **语法**沿用[扇面五色](DESIGN.zh-CN.md#扇面五色与题字)。[Tree-sitter](https://neovim.io/doc/user/treesitter/#treesitter-highlight-groups) 的 `@function` 和 `@function.method` 用粗斜体 `ink`，调用、`@keyword.function` 及 JSX／TSX 自定义组件（`@tag.jsx`、`@tag.tsx`）用 `fn`。`@keyword.return` 与异常用斜体 `flow`，条件和循环用粗体 `number`，参数、运算符用常规 `number`，内置类型、内置标签与通用 HTML／XML 标签（`@tag`）用 `ink` 并保留金色尖括号（`@tag.delimiter`），具名类型用 `str`，成员、属性和标签属性用 `field`。Markdown 引用（`@markup.quote`）与链接地址（`@markup.link.url`）用不带下划线的 `muted`，链接文字（`@markup.link.label`）用带下划线的 `fn`，行内代码（`@markup.raw`）用 `str`，代码块（`@markup.raw.block`）用 `ink`，列表项（`@markup.list`）用 `keyword`，与 [Pi 的 Markdown 映射](PI.zh-CN.md#颜色映射)一致。只识别普通语法时，`Function`、`Keyword`、`String` 分别使用 `fn`、`keyword`、`str`，部分细分会消失。
- **语言服务器**的[语义标记](https://neovim.io/doc/user/lsp/#lsp-semantic-highlight)可能覆盖语法色。函数和方法用 `fn`，带 `declaration` 或 `definition` 的用题字样式。属性用 `field`。有声明或定义修饰符的参数保留常规金色，其他参数标记用 `ink`。宏标记用 `PreProc`。清空 `@lsp.type.keyword` 后，下层的语法高亮得以保留。缺少语法高亮时，这类关键字可能只显示默认前景。`@lsp.mod.deprecated` 只加删除线。用 `:Inspect` 检查覆盖，保留用户的[优先级](https://neovim.io/doc/user/lua/#vim.hl.priorities)、解析器和服务器设置。
- **诊断**按 [`DiagnosticError`、`DiagnosticWarn`、`DiagnosticInfo`、`DiagnosticHint`](https://neovim.io/doc/user/diagnostic/#diagnostic-highlights) 的顺序，分别用 `remove`、`number`、`fn`、`str`。符号、虚拟文本和浮窗消息沿用对应级别的颜色。`DiagnosticUnderline*` 只设置波浪线和同色的 `sp`。保留已启用的级别文字或符号。
- **验收高亮冲突时**，在一条带警告的修改行上选中搜索命中的文字。核对屏幕上的文字，再退出可视模式、清除搜索高亮，依次确认匹配和诊断重新可见。只看高亮组定义无法验证叠加结果。

## 跨语言试读

**已有的 C++ 观察。** 一组真实截图中，两套底色都准确，七种主要字色与目标值每个 RGB 通道最多相差 1 级。终端主题没有更换。同一段 916 个非空白字符中，金色占 28.5%，接近正文墨色的 30%。宏、参数、内置类型与条件争夺注意力。这一段的比例只描述当时的观察，不设全局目标，也不能据此判定是哪层高亮生效。截图与原代码留在仓库外。

### 用不同语言读同一笔订单

**Tree-sitter 改动。** `@type.builtin`、`@tag` 与 `@tag.builtin` 链接到正文墨色 `Identifier`，`@tag.delimiter` 保留金色 `Special` 以标出代码与文句的分界，`@tag.attribute` 链接到 `AlolaField`，JSX／TSX 自定义组件（`@tag.jsx`、`@tag.tsx`）链接到 `Function`（与函数调用一致）。Markdown 的 `@markup.quote` 与 `@markup.link.url` 链接到不带下划线的 `Comment`，`@markup.link` 到 `Function`，`@markup.link.label` 到 `Underlined`，`@markup.raw` 到 `String`，`@markup.raw.block` 到 `Identifier`，`@markup.list` 到 `Keyword`，不改动 `Special`。20 个角色色表和基础语法未改动。

[原创试样](../examples/reading/)围绕一笔小印刷订单。在干净的 Neovim 0.12.0、0.12.7 和 0.13.0 中不接入 LSP，三个版本在全部十一份文件上的网格计数完全一致。各列按最终前景统计非空白字符，箭头表示 Tree-sitter 原映射到当前映射的变化。基础语法单独作对照。日月两版以及 RGB 与索引色属性的计数均一致。

| 文件和阅读任务 | 总数 | 基础语法金色 | Tree-sitter 金色 | Tree-sitter 墨色 |
| --- | ---: | ---: | ---: | ---: |
| [C](../examples/reading/prints.c) · 找上限、判断和出口 | 190 | 7 | 54 → 38 | 54 → 70 |
| [C++](../examples/reading/prints.cpp) · 追进方法看同一处判断 | 219 | 6 | 69 → 37 | 55 → 87 |
| [Go](../examples/reading/prints.go) · 追踪后端错误 | 240 | 12 | 42 → 20 | 63 → 85 |
| [Python](../examples/reading/prints.py) · 读短脚本 | 216 | 21 | 62 → 43 | 75 → 94 |
| [Rust](../examples/reading/prints.rs) · 追踪提前返回和方法调用 | 229 | 35 | 46 → 37 | 76 → 85 |
| [TypeScript](../examples/reading/prints.ts) · 区分上限和异常出口 | 250 | 11 | 54 → 36 | 65 → 83 |
| [TSX](../examples/reading/Prints.tsx) · 读前端组件 | 253 | 7 | 72 → 31 | 85 → 121 |
| [HTML](../examples/reading/prints.html) · 读标签与行内代码 | 182 | 0 | 110 → 36 | 40 → 94 |
| [TOML](../examples/reading/prints.toml) · 核对订单配置 | 92 | 6 | 11 → 11 | 6 → 6 |
| [Markdown](../examples/reading/prints.md) · 在正文和代码间切换 | 231 | 11 | 74 → 28 | 95 → 101 |
| [Lua 对照](../examples/theme.lua) · 找第 2、4、9 行 | 149 | 12 | 14 → 14 | 24 → 24 |

从仓库根目录运行 `nvim --clean -i NONE -n -l scripts/read-neovim.lua`。[试读脚本](../scripts/read-neovim.lua)启动临时的 110 × 32 [界面网格](https://neovim.io/doc/user/api-ui-events/#ui-event-grid_line)，整份文件不折行显示，逐行对照网格与原文。略过空白和双宽字符的第二格，计入注释和字面量。每次单独试一个链接前都重载主题。缺少解析器时跳过该项。最后四列分两组，按同一批单元格的 RGB 和索引色属性分别统计金色、正文墨色。字形面积、屏幕实色和阅读舒适度另行评估。

在 x86-64 Linux 上运行 `bash scripts/check-reading.sh` 可执行[完整检查](../scripts/check-reading.sh)。脚本在临时目录下载并校验固定版本的依赖。`--verify` 模式缺少解析器或查询时会报错。检查逐字核对日月两版实际网格的 RGB 与索引色属性。例如，C++ 第 7 行的 `sheets` 应为粗斜体正文墨色，第 8 行的 `if` 为粗体金色，第 9 行的出口用斜体，第 16 行的调用用常规蓝字。三个固定版本的输出应一致，不设字符占比目标。

要用自己的运行时复现十一行数据，在命令末尾加一个包含 `parser/` 与 `queries/` 的运行时目录。本次用自带的 C、Lua、Markdown 和行内 Markdown，另按[固定版本](https://github.com/nvim-treesitter/nvim-treesitter/blob/a8431a648b04037e054facbc59e6f16d352aebc8/lua/nvim-treesitter/parsers.lua)补入 `cpp go python rust typescript tsx html toml` 八种解析器及这些语言和 `ecma jsx html_tags` 的[查询](https://github.com/nvim-treesitter/nvim-treesitter/tree/a8431a648b04037e054facbc59e6f16d352aebc8/runtime/queries)。脚本在子进程注册 TSX。对照 `previous` 和 `current` 两行。TSX 和 HTML 的 `previous-tags` 只还原旧标签链接，Markdown 和 HTML 的 `previous-markup` 只还原旧标记链接。以捕获名命名的试验各改一个链接。

**画面试读。** 在 Linux 的 Xvfb 中使用未装 Alola 配色的 kitty 0.45.0，Neovim 0.13.0 的 130 × 37 四分屏同时显示 C++、Go、Python 和 TSX。日月两版均试真彩和显式 256 色。重复的 `unsigned` 和 `int` 退到正文层，粗斜体 `sheets` 题字、粗体判断与蓝色调用仍醒目。改动前，`strong`、`output` 各自的起止标签都会和印数上限争夺注意力。内置类型已回到正文墨色后，单改两个标签链接，TSX 的金色字符从 60 个降至 31 个，正文墨色从 97 个增至 121 个。另在 92 × 48 的 kitty 中（纯白／纯黑和配套 Alola 日月配色）将同一份 [Python](../examples/reading/prints.py) 和 [TSX](../examples/reading/Prints.tsx) 与 [Pi 1.12.0](PI.zh-CN.md#客户端实测与待测项) 并排对照；两端均无需改动色表色值就能看清上限、警告和定义。

**Markdown、HTML 与自定义组件。** 在 [prints.md](../examples/reading/prints.md) 中，把下划线收束到 `@markup.link.label` 后，`[order]` 保留带下划线的蓝色，`(prints.toml)` 成为干净且无下划线的 `muted`，金色字符由 74 降至 28（墨色 95 → 101）。在 [prints.html](../examples/reading/prints.html) 中，通用 `@tag` 改回 `ink` 并保留金色 `@tag.delimiter`，配合 `@markup.raw` 用 `str`，金色字符由 110 降至 36（墨色 40 → 94），与 TSX 中的 `<output>` 和 `<strong>` 保持一致。另在临时 TSX 自定义组件探针中（`<PrintCard>` 与 `<section>`、`<strong>` 同屏，`typescript-language-server` 6.1.0 不为 `<PrintCard>` 发送语义标记），`@tag.tsx` → `Function` 让 `<PrintCard>` 呈现与函数调用一致的蓝色 `fn`，内置 `<section>` 和 `<strong>` 保留正文墨色，不再与 `if (job.copies > 12)` 争抢金色。已在 92 × 44 kitty（日月两版）及 Neovim 0.12.0、0.12.7、0.13.0 核对通过。

### 接入语言服务器试读

将 `PARSER_RUNTIME` 设为上述目录。按需将服务器加入 `PATH`。C++ 使用 `clangd`，Go 使用 `gopls` 和 Go 工具链，Python 使用 `basedpyright-langserver`，TSX 使用 [`typescript-language-server`](https://github.com/typescript-language-server/typescript-language-server)、TypeScript 与 Node.js。从仓库根目录运行下列可选检查。缺少可执行文件或解析器时跳过对应试验。脚本在临时副本上启动 Tree-sitter 和相应的服务器，给本地 Go 小模块[启用 gopls 语义标记](https://go.dev/gopls/settings#semantictokens-bool)，给 TSX 提供两个 JSX 元素声明，无需安装 React。插件自身不会启动服务器。

```sh
nvim --clean -i NONE -n -l scripts/read-neovim.lua "$PARSER_RUNTIME" --lsp
```

固定当前 Tree-sitter 链接，对照 `previous-lsp` 与 `current`。Neovim 0.12.0、0.12.7、0.13.0 在日月两版、两种色彩模式下的计数一致。另在 Xvfb 下用普通 kitty 窗口和 Neovim 0.13.0 查看画面，C++ 和 Go 用 90 × 21，Python 和 TSX 用 91 × 17。

| 试样 | 字符数 | 金色 | 正文墨色 | 观察位置 |
| --- | ---: | ---: | ---: | --- |
| C++ · clangd 21.1.8 | 219 | 45 → 17 | 67 → 75 | `MAX_COPIES` 两处均用预处理器颜色。Tree-sitter 在使用处只给出 `@constant`。`unsigned` 保留正文墨色。 |
| Go · gopls 0.25.0，Go 1.26.8 | 240 | 29 → 17 | 49 → 63 | 原先通用关键字标记把蓝色 `func`、粗体金色 `if` 和斜体 `return` 盖成同一色相。现在三者都显示语法层的颜色。`int` 和 `error` 沿用服务器的类型色。 |
| Python · basedpyright 1.40.3 | 216 | 56 → 33 | 52 → 75 | `if` 保留粗体金色，`raise` 与 `return` 保留斜体流转色。服务器将 `int` 识别为类，因此显示具名类型色。 |
| TSX · typescript-language-server 6.1.0，TypeScript 5.9.3，Node.js 22.22.2 | 253 | 48 → 31 | 104 → 121 | `number` 和 `string` 保留正文墨色。从 `job.title` 的字段追到 `title` 标签属性。 |

四份试样中的 `spare` 声明保留金色，引用回到正文墨色。服务器若缺少声明修饰符，也可能让声明变淡。另把 `@operator` 改为正文墨色，C++ 只再减少 3 个金色字符，Go 减少 2 个。暂时保留粗体判断旁的金色比较符。这轮服务器规则未影响最初九份试样的基础语法和 Tree-sitter 计数。后来加入的 Rust 和 TypeScript 试样未接入语言服务器。

### 后续试验

以[当前映射](../lua/alola/init.lua)为对照，每次只试一项。

| 语义 | 宿主能够识别时的候选映射 | 回退或限制 |
| --- | --- | --- |
| 内置类型与具名类型 | 复核内置类型改用 `ink` 后与 `Type` 具名类型的区别。追踪 LSP 类型标记及可能出现的 `defaultLibrary`。 | 库符号也可能是重要名称。避免整体覆盖 LSP 的类型或修饰符。基础语法的 `Type` 沿用 `str`。 |
| 宏与数字 | 不接服务器，对照 `@constant.macro` 和 `@function.macro`。数字字面量保留金色。 | 新增的 `PreProc` 链接只给明确的 LSP 宏标记。仅凭普通常量或全大写名称无法判定宏。 |
| 参数与字段 | 换用省略声明修饰符的服务器，对比声明、重复引用和属性。 | 属性保留 `field`。关闭语义标记后，检查查询在哪些位置给出 `@variable.parameter`。 |
| 判断与连接 | `Conditional` 和 `Repeat` 保留粗体金色。`Operator`、`@operator` 和覆盖它们的 LSP 运算符试常规 `ink`。 | 标点放轻，普通关键字用 `keyword`。若能识别出口，保留斜体 `flow`。 |
| 定义与调用 | 能确定是声明或定义时保留题字，调用用蓝色 `fn`。 | 缺少修饰符的 LSP 函数标记可能盖过题字颜色。基础语法只识别 `Function` 时共用一种函数色。 |

1. 按[干净预览](../README.zh-CN.md)逐份打开。基础语法一轮先用 `:lua vim.treesitter.stop()` 停止解析，再用 `:setlocal syntax=ON` 恢复正则语法。解析器一轮用 `:lua vim.treesitter.start()`。[启动 Tree-sitter](https://neovim.io/doc/user/treesitter/#vim.treesitter.start%28%29) 通常会关闭正则语法。记录解析器、查询版本和注入的语言。
2. 接入能提供[语义标记](https://neovim.io/doc/user/lsp/#lsp-semantic-highlight)的真实服务器再试。等待标记就绪，改动前后在同一位置用 `:Inspect` 记录捕获、文件类型专属链接、标记、修饰符和最终前景与样式。默认[优先级](https://neovim.io/doc/user/lua/#vim.hl.priorities)为基础语法 50、Tree-sitter 100、LSP 类型 125、修饰符 126、类型与修饰符组合 127。查询和插件可以改变结果。服务器刷新后也要看实际单元格。
3. 在临时会话中用 `:highlight! link @type.builtin Special` 对照旧版，重载配色恢复当前链接。日月两版分别测真彩、256 色，再试无斜体。搜索、补全结束后找判断、定义、返回和调用。复核配置键、差异上的警告、朱印和窄分屏。
4. 跨语言读完密集行仍能找到上述位置时才保留改动。若其他场景退步，撤回相关链接，记录出问题的捕获并重跑[高亮组检查](../scripts/test-neovim.lua)。下一步请独立读者在更长的文件中复核新版自定义组件、HTML 和 Markdown 映射。

## 可选集成

Alola 可独立加载。插件、`termguicolors`、`cursorline`、`hlsearch`、`incsearch`、透明度、边框、符号和状态栏内容均由用户控制。

- **Azalea.nvim** 使用的 [lazy.nvim](https://github.com/poryatlas/azalea.nvim/blob/1f80ebcd6a08d7d291711929c9502b2453bbfafe/lua/azalea/lazy.lua#L77-L90) 可能[重置 `runtimepath`](https://lazy.folke.io/configuration)。启动完成后，确认 Neovim 最先找到的是试用副本中的 `colors/alola.lua`，再仅在当前会话中选用。保留 [`catppuccin-mocha` 和回退方案 `default`](https://github.com/poryatlas/azalea.nvim/blob/1f80ebcd6a08d7d291711929c9502b2453bbfafe/docs/PRD.md#L94-L95)。检查 `mini.statusline` 的进度文字，保留它自己的高亮组。
- **Devon.nvim** 沿用 [Devon 默认映射](https://github.com/poryatlas/devon.nvim/blob/4cf867648d1e94c5e165c9962f5eead3babe3e5f/lua/devon/theme.lua#L26-L47)和 [Azalea 的链接](https://github.com/poryatlas/azalea.nvim/blob/1f80ebcd6a08d7d291711929c9502b2453bbfafe/lua/azalea/ui/theme.lua#L8-L20)。切换前后检查活动边框、标题和筛选匹配。由宿主管理 `Devon*`。
- **Blink** 的[锁定版本](https://github.com/saghen/blink.cmp/blob/78336bc89ee5365633bcf754d93df01678b5c08f/lua/blink/cmp/config/completion/menu.lua#L59-L91)绘制类型图标时，优先级高于选中行的底色。实际读取界面单元格时，选中行的文字和图标都沿用了 `PmenuSel` 配色，下一行的函数图标保留了蓝色。因此由 Blink 管理 `BlinkCmpMenuSelection`。只有选中行图标仍保留蓝色时，才考虑[备选样式](../assets/neovim/blink-sun.svg)。

### 在 Azalea 窄窗口中试读

用上面所列版本的 Azalea 隔离副本，事先备好插件。开启真彩，从 Alola 仓库根目录启动。启动后执行 `:lua vim.opt.rtp:prepend(vim.fn.getcwd())`，记下主题和 `:setglobal statusline?` 的结果。在临时缓冲区执行 `:colorscheme alola-sun`，再切换到 `alola-moon`，最后回到 `alola-sun`。每次切换后逐条执行以下命令。

```vim
:lua AlolaPopup = require("devon").popup({width=30, height=4, title="AlolaTest 试读"}); AlolaPopup:open()
:lua AlolaPopup:destroy(); AlolaPopup=nil
:lua require("devon").notify("AlolaProgress 裁纸", nil, {key="ReviewProbe"})
```

读完标题，在状态栏里找消息。用函数名前缀唤起 Blink，在两个候选项间移动选中行。关闭菜单，找回插入点。用 `:colorscheme catppuccin-mocha` 恢复原主题，核对状态栏表达式未变。在这次隔离会话中关闭再开启 `termguicolors`，应先回退到 `default`，再恢复 Mocha。

在 Neovim 0.13.0 的 80 × 32 与 48 × 32 网格中，标题和消息均为 `panel` 上的 `ink`（Sun 10.51∶1，Moon 11.20∶1）。蓝色边框分别达到 5.36∶1 和 7.48∶1。给定两个函数候选项（`theme`、`there`）时，ASCII 和图形图标布局的选中行文字都保留了粗体反色。这些是 RGB 网格观察结果。实际字体回退与真实补全源仍需单独检查。

## 实现与检查

[生成器](../scripts/generate-neovim.mjs)先校验两份 JSON 色表，再写出包含真彩色与 [256 色索引](DISPLAY.zh-CN.md)的[色表模块](../lua/alola/palette.lua)以及共享 ANSI 0–15 色槽的[终端色表模块](../lua/alola/terminal_palette.lua)。三个入口共用一个[加载器](../lua/alola/init.lua)。它在 `:highlight clear` 前校验当前色表和日月终端底色对，先设置 `Normal`，再在命名空间 0 里定义其余属性、链接和静态的 `AlolaTerminalSun`/`AlolaTerminalMoon` 高亮组，最后写入主题名，并调用可选的[朱印](../lua/alola/seal.lua)与[内嵌终端](../lua/alola/terminal.lua)模块。两项可选监听均在 `ColorScheme` 上核对 `g:colors_name`，切换失败且 Alola 仍在生效时保持原状，关闭开关重载或切换到其他主题时自行清理。

- **无界面检查。** Neovim 0.12.0、0.12.7 和 0.13.0 均已通过包含新版 `@markup.*` 与 `@tag*` 链接及可选 `g:alola_terminal` 生命周期（真实 `sh` PTY、分屏继承防护、自定义命名空间／冲突保护与恢复）的[切换测试](../scripts/test-neovim.lua)。覆盖自动和固定外观、每次加载只触发一次 `ColorScheme`、真彩与索引色属性、色表异常和切回 `quiet`。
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

插件面向 Neovim 0.12+，目标环境为真彩或标准 xterm 256 色。发布前还需复查分屏差异中选区、诊断和搜索命中的叠加效果，以及双语文本、真实语言服务器和 SSH。[自动检查](../.github/workflows/checks.yml)的远端结果与读者反馈分开记录。
