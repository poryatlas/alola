# Alola 与 Neovim · v0.1 设计提案

[English](NEOVIM.md) · **简体中文**

[设计说明](DESIGN.zh-CN.md) · [配色与 Lua 示例](PALETTE.zh-CN.md) · [路线图](ROADMAP.zh-CN.md)

**方案待审核，尚无可安装的插件。** 在 Lua 示例里搜索 `theme`，找到当前匹配项，选中函数调用，再从补全菜单里挑出候选。Sun 用暖纸衬靛蓝，Moon 用深靛衬月白，两版都应让人看清每一步。五色折扇留在插画里，代码区使用平整底色。

## 选择、切换与恢复

安装后保留当前主题。以下[配色方案命令](https://neovim.io/doc/user/syntax/#%3Acolorscheme)要等插件实现后才能试用。

| 选择 | 首次加载与后续切换 |
| --- | --- |
| `:colorscheme alola` | 每次加载读取 [`background`](https://neovim.io/doc/user/options/#%27background%27)。`light` 选 Sun，`dark` 选 Moon。选项变化时由 Neovim 重载。 |
| `:colorscheme alola-sun` 或 `:colorscheme alola-moon` | 首次加载和重载都用指定色表绘制 `Normal` 和其他高亮组，保持 `background` 原值。 |
| 恢复自动选择 | 重新选用 `alola`，立即跟随当前选项。无需另行监听系统外观。 |

每次加载都将完整入口名写入 `g:colors_name`。重载时强行改回选项可能导致 [Neovim 清除主题名](https://github.com/neovim/neovim/blob/v0.13.0/src/nvim/optionstr.c#L553-L573)。读取 `background` 的插件可能与固定外观不一致。需要统一时，可在加载前自行选择相符的选项值。

试用前用 `:colorscheme` 和 `:set background?` 记下原值。退出时先恢复自己改过的选项，再选回原主题。加载失败可用 `:colorscheme default` 恢复。重置高亮会清除临时改色，个人覆盖可在 [`ColorScheme`](https://neovim.io/doc/user/autocmd/#ColorScheme) 事件后重设。卸载前移除启动配置里的主题选择，重启确认外观恢复。

## 编辑时看到什么

以下按**前景 / 背景**列出，沿用现有的 [15 个颜色角色](PALETTE.zh-CN.md)。

| 操作 | 拟议的[原生高亮组](https://neovim.io/doc/user/syntax/#highlight-groups) |
| --- | --- |
| 定位光标 | `Normal` 和 `NormalNC` 用 `ink / canvas`，`LineNr` 用 `muted`。`CursorLine` 只铺 `row` 底色，`CursorLineNr` 用加粗的 `accent`。`line` 只用于 `WinSeparator` 等装饰分隔线。 |
| 选中文字 | `Visual` 和 `VisualNOS` 用 `canvas / ink`。选区内统一前景和背景，暂时舍弃语法色，让注释也能读清。 |
| 寻找下一处匹配 | `Search` 用 `canvas / number`。`CurSearch` 和 `IncSearch` 用 `canvas / accent`，加粗并加下划线。用 `n` 和 `N` 跳转后检查当前命中位置。 |
| 选取补全项 | `Pmenu` 用 `ink / panel`，`PmenuMatch` 用加粗的 `fn`。`PmenuSel`、`PmenuKindSel`、`PmenuExtraSel` 和 `PmenuMatchSel` 统一用加粗的 `canvas / accent`。选中行的匹配文字另加下划线，避免蓝字淹没在强调色里。 |
| 读浮窗、切换分屏 | `NormalFloat` 用 `ink / panel`，`FloatBorder` 用 `muted / panel`，`FloatTitle` 用加粗的 `accent`。`StatusLine` 用加粗的 `ink / panel`，`StatusLineNC` 用 `muted / canvas`。 |
| 看补丁或[分屏差异](https://neovim.io/doc/user/diff/) | `Added` 和 `DiffAdd` 用 `add / plus`，`Removed` 和 `DiffDelete` 用 `remove / minus`。保留补丁的增删符号。分屏时 `DiffDelete` 表示对齐用的填充行。`DiffChange` 只铺 `panel`，行内修改 `DiffText` 用 `ink / row`，若出现行内新增 `DiffTextAdd` 则用 `add / plus`，两者都加粗并加下划线。 |

### 高亮重叠时

- **语法**采用 `Comment → muted`、`Identifier → ink`、`Statement → keyword`、`Keyword → keyword`、`Function → fn`、`String → str`、`Number → number`。[Tree-sitter](https://neovim.io/doc/user/treesitter/#treesitter-highlight-groups) 的捕获组链接到对应原生组，覆盖 `@function`、`@function.call`、`@function.method` 和 `@function.method.call`。`@keyword.function` 保留关键字色。未识别的文字沿用正文色。
- **语言服务器**的[语义标记](https://neovim.io/doc/user/lsp/#lsp-semantic-highlight)可能覆盖 Tree-sitter。将 `@lsp.type.function` 和 `@lsp.type.method` 链接到 `Function`。`@lsp.mod.deprecated` 等修饰组只加样式。用 `:Inspect` 排查特定文件类型的覆盖，保留用户的[优先级](https://neovim.io/doc/user/lua/#vim.hl.priorities)、解析器和服务器设置。
- **诊断**按 [`DiagnosticError`、`DiagnosticWarn`、`DiagnosticInfo`、`DiagnosticHint`](https://neovim.io/doc/user/diagnostic/#diagnostic-highlights) 的顺序，分别用 `remove`、`number`、`fn`、`str`。符号、虚拟文本和浮窗消息沿用对应级别的颜色。`DiagnosticUnderline*` 只设置波浪线和同色的 `sp`。保留已启用的级别文字或符号。
- **验收高亮冲突时**，在一条带警告的修改行上选中搜索命中的文字。核对屏幕上的文字，再退出可视模式、清除搜索高亮，依次确认匹配和诊断重新可见。只看高亮组定义无法验证叠加结果。

## 可选集成

Alola 应能独立加载。插件、`termguicolors`、`cursorline`、`hlsearch`、`incsearch`、透明度、边框、符号和状态栏内容均由用户控制。

- **Azalea.nvim** 使用的 [lazy.nvim](https://github.com/poryatlas/azalea.nvim/blob/1f80ebcd6a08d7d291711929c9502b2453bbfafe/lua/azalea/lazy.lua#L77-L90) 可能[重置 `runtimepath`](https://lazy.folke.io/configuration)。启动完成后，确认 Neovim 最先找到的是试用副本中的 `colors/alola.lua`，再仅在当前会话中选用。保留 [`catppuccin-mocha` 和回退方案 `default`](https://github.com/poryatlas/azalea.nvim/blob/1f80ebcd6a08d7d291711929c9502b2453bbfafe/docs/PRD.md#L94-L95)。检查 `mini.statusline` 的进度文字，保留它自己的高亮组。
- **Devon.nvim** 沿用 [Devon 默认映射](https://github.com/poryatlas/devon.nvim/blob/4cf867648d1e94c5e165c9962f5eead3babe3e5f/lua/devon/theme.lua#L26-L47)和 [Azalea 的链接](https://github.com/poryatlas/azalea.nvim/blob/1f80ebcd6a08d7d291711929c9502b2453bbfafe/lua/azalea/ui/theme.lua#L8-L20)。切换前后检查活动边框、标题和筛选匹配。由宿主管理 `Devon*`。
- **Blink** 的[锁定版本](https://github.com/saghen/blink.cmp/blob/78336bc89ee5365633bcf754d93df01678b5c08f/lua/blink/cmp/config/completion/menu.lua#L59-L91)中，类型图标的优先级 20000 高于选中行的 10000。若图标保留 `fn` 色，落在 `accent` 上的对比度仅为 Sun 1.03∶1、Moon 1.04∶1。只为 `BlinkCmpMenuSelection` 改用 `ink / row`，加粗并加下划线。分别测试 `ascii` 和 `glyph`，覆盖 Blink 先加载和后加载两种顺序，保留菜单配置。

## 拟议交付步骤

1. **生成色表**时只读 [Sun](../palette/sun.json) 和 [Moon](../palette/moon.json)，产出随仓库提交的 `lua/alola/palette.lua`。角色无效时停止写入，重复生成应无差异。
2. **加载主题**时，根目录 `colors/` 下的三个入口共用一个 Lua 加载器。数据缺失时在 `:highlight clear` 前中止。用 [`nvim_set_hl`](https://neovim.io/doc/user/api/#nvim_set_hl%28%29) 在命名空间 0 先设置 `Normal`，再设置其他组。每组在直接定义属性和链接到另一组之间二选一。最后写入主题名。运行时无需读取 JSON、运行生成器或调用 `setup()`，也不嵌套加载主题或另设重载钩子。
3. **无界面测试**覆盖浅 → 深 → 浅、两套固定外观与相反选项、重复加载、固定切回自动、退出并切到其他主题。断言名称、选项和解析后的颜色正确，每次加载触发一次 `ColorScheme`。退出后再改背景选项，Alola 不应重新接管。
4. **实机验收**在本地和 SSH 下用日月两版复查 Lua 示例、中英文诊断、补全和差异。分别记录原生环境和可选集成的版本、截图、终端能力与失败项，覆盖 256 色及不支持波浪线的终端。

## 离线证据与待审核取舍

在 Neovim 0.12.0、0.12.7、0.13.0 的干净无界面进程中，改变 `background` 时 `quiet` 重载一次。`morning` 加载后切深色，`Normal` 仍为浅底，主题名丢失。单独给 `Normal` 设置相反明暗的颜色，选项值和主题名都保留。在 0.12.0 和 0.13.0 中，Vim 语法未给示例里的 `theme` 名称分组，Tree-sitter 能识别其定义和调用。

| 不透明色值组合 | Sun | Moon |
| --- | --- | --- |
| 正文或前景背景互换的选区 | 12.89∶1 | 14.41∶1 |
| 普通搜索命中 | 6.13∶1 | 10.10∶1 |
| 当前命中或原生补全选中行 | 6.03∶1 | 9.59∶1 |
| `muted` 配 `row` | 4.82∶1 | 5.90∶1 |

Sun 的 `muted` 配 `line` 只有 4.00∶1。实测须按实际背景复核，正文至少 7∶1，次要文字、语法与高亮文字至少 4.5∶1。Alola 的加载、渲染、插件集成和 CI 均未验证。

**待审核取舍**包括首版以 Neovim 0.12+ 真彩为目标，暂不承诺 256 色兼容。固定外观允许与插件底色不一致，选区优先保证对比度并暂时舍弃语法色。仅在图标实测确认冲突后保留 Blink 这一处例外。
