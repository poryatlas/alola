<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/banner-moon.webp">
    <img src="assets/banner-sun.webp" width="100%" alt="Alola · 染坊前的折扇舞，日光或月色照亮山谷">
  </picture>
</h1>

[English](README.md) · **简体中文**

Alola 把木版画的纸墨感带到 [kitty](docs/TERMINAL.zh-CN.md#试用-kitty)、[Ghostty](docs/TERMINAL.zh-CN.md#试用-ghostty)、[Alacritty](docs/TERMINAL.zh-CN.md#试用-alacritty)、[WezTerm](docs/TERMINAL.zh-CN.md#试用-wezterm)、[Zellij](docs/TERMINAL.zh-CN.md#试用-zellij)、[Neovim](#在-neovim-中试用) 和 [Pi Coding Agent](docs/PI.zh-CN.md#试用与恢复)，并提供可选的 [tmux 界面主题](docs/TERMINAL.zh-CN.md#试用-tmux)（`ports/tmux/`，已通过 tmux 3.6 无界面检查，待实体显示器复核）以及已通过离线校验、待实机验证的 [iTerm2、Windows Terminal、foot 和 Konsole 配色](docs/TERMINAL.zh-CN.md#其余已生成待实机验证的终端配色)。**设计评审中：各端均可独立在本地试用，或查看 [v0.1.0-alpha.1 试读预发布说明](docs/V0.1_ALPHA_RELEASE.zh-CN.md)。尚未发布稳定版。**

**Sun · 浅色**　暖意在纸上。靛墨落在米灰纸上，当前行薄铺一层杏色。

**Moon · 深色**　暖意在字里。灰靛底托着暖白的正文，浅蓝行号引你回到原处。

两版共用折扇的五色来写代码。第 2 行的函数定义像题字，第 4 行的返回语句像一笔朱墨。详见[美术风格与准则](docs/DESIGN.zh-CN.md#美术准则)。

## 在 Neovim 中试用

用 Neovim 0.12 或更高版本，在仓库根目录运行下面的命令。它会在干净会话中以 Sun 打开 [Lua 示例](examples/theme.lua)，保留你的个人配置。

```sh
nvim --clean -c "lua vim.opt.rtp:prepend(vim.fn.getcwd())" -c "set number cursorline background=light" -c "colorscheme alola" -c "lua pcall(vim.treesitter.start)" +4 examples/theme.lua
```

输入 `:set background=dark` 切到 Moon，用 `:set background=light` 切回 Sun。试试 `/theme`，按 `n` 跳到下一处，再用 `:nohlsearch` 清除搜索高亮。输入 `:q` 退出。固定外观、安装和恢复步骤见 [Neovim 指南](docs/NEOVIM.zh-CN.md)。

示例会尝试启用 Lua 的 Tree-sitter 高亮。要试用文件名旁的朱印，依次运行 `:let g:alola_seal = 1` 和 `:colorscheme alola`。改为 `0` 后重载即可关闭。插件默认沿用原有状态栏。

## Neovim 配色示例

下图是设计示意。编辑和差异两组展示可选朱印，Blink 展示备选样式。实际字形和语法区分取决于字体与解析器。

先读第 9 行的 `name`，再找行号 4。展开「搜索」，看看行号的颜色怎样衬出当前命中的词。每张试样下方标有文字和底色的对比度。

<details name="alola-neovim" open>
<summary><strong>编辑</strong> · 当前行与语法高亮</summary>

<p align="center">
  <img src="assets/neovim/edit-sun.svg" width="388" alt="Sun · 行号和底纹标出 Lua 代码中当前的返回语句">
  <img src="assets/neovim/edit-moon.svg" width="388" alt="Moon · 行号和底纹标出 Lua 代码中当前的返回语句">
</p>

</details>

<details name="alola-neovim">
<summary><strong>选区</strong> · 跨行选中关键字和字符串</summary>

<p align="center">
  <img src="assets/neovim/selection-sun.svg" width="388" alt="Sun · 跨行选中后，关键字和字符串使用统一的前景色">
  <img src="assets/neovim/selection-moon.svg" width="388" alt="Moon · 跨行选中后，关键字和字符串使用统一的前景色">
</p>

</details>

<details name="alola-neovim">
<summary><strong>搜索</strong> · 区分当前命中和其他匹配</summary>

<p align="center">
  <img src="assets/neovim/search-sun.svg" width="388" alt="Sun · 两处 theme 都有下划线，当前命中的调用用实色底">
  <img src="assets/neovim/search-moon.svg" width="388" alt="Moon · 两处 theme 都有下划线，当前命中的调用用实色底">
</p>

</details>

<details name="alola-neovim">
<summary><strong>原生补全</strong> · 选中行与已输入的前缀</summary>

<p align="center">
  <img src="assets/neovim/completion-sun.svg" width="388" alt="Sun · 正文墨色铺满选中行，已输入的前缀带下划线">
  <img src="assets/neovim/completion-moon.svg" width="388" alt="Moon · 正文墨色铺满选中行，已输入的前缀带下划线">
</p>

</details>

<details name="alola-neovim">
<summary><strong>Blink 试样</strong> · 保留图标颜色的备选样式</summary>

<p align="center">
  <img src="assets/neovim/blink-sun.svg" width="388" alt="Sun · 候选项用加粗和下划线标记，蓝色类型图标保持可见">
  <img src="assets/neovim/blink-moon.svg" width="388" alt="Moon · 候选项用加粗和下划线标记，蓝色类型图标保持可见">
</p>

</details>

<details name="alola-neovim">
<summary><strong>诊断</strong> · 从错误提示定位到代码</summary>

<p align="center">
  <img src="assets/neovim/diagnostics-sun.svg" width="388" alt="Sun · 未使用的参数和未定义的函数各有行首标记和波浪线，浮窗解释错误">
  <img src="assets/neovim/diagnostics-moon.svg" width="388" alt="Moon · 未使用的参数和未定义的函数各有行首标记和波浪线，浮窗解释错误">
</p>

</details>

<details name="alola-neovim">
<summary><strong>差异</strong> · 对比删除行与新增行</summary>

<p align="center">
  <img src="assets/neovim/diff-sun.svg" width="388" alt="Sun · 从固定深色改为读取编辑器外观，减号和加号标出增删行">
  <img src="assets/neovim/diff-moon.svg" width="388" alt="Moon · 从固定深色改为读取编辑器外观，减号和加号标出增删行">
</p>

</details>

[设计与美术](docs/DESIGN.zh-CN.md) · [配色说明](docs/PALETTE.zh-CN.md) · [Sun](palette/sun.json) · [Moon](palette/moon.json)

## 项目规划

[路线图](docs/ROADMAP.zh-CN.md)将[终端配色](docs/TERMINAL.zh-CN.md)、[Neovim 跨语言试读](docs/NEOVIM.zh-CN.md#跨语言试读)和 [Pi Coding Agent](docs/PI.zh-CN.md)并列为最高优先级。日月两版可在三端分别试用。Neovim 和 Pi 都能沿用现有终端配色。使用 Pi 时请按终端底色选择明暗。可以离线回放，对照消息和文件预览中的[代码高亮](docs/PI.zh-CN.md#pi-内部的代码高亮)。T3 Code 留在后续计划中。

从[命令行检查失败](docs/TERMINAL.zh-CN.md#试读命令行工作流)开始，在[编辑器](examples/theme.lua)和 [Pi 离线回放](docs/PI.zh-CN.md#试读模拟会话)中追踪同一处修复。[显示实测](docs/DISPLAY.zh-CN.md)记录了真彩、256 色和 ANSI 色的已有测量和下一轮检查。

[贡献指南](CONTRIBUTING.md) · [安全反馈](SECURITY.md) · [美术与来源](docs/credits.md) · [试读预发布说明](docs/V0.1_ALPHA_RELEASE.zh-CN.md)

## 许可证

Alola 的代码、色表、生成的主题端口、文档及原创折扇与配色示意图采用 [MIT 许可证](LICENSE)（`Copyright (c) 2026-2027 Pory Atlas`）。

顶部横幅（`assets/banner-*.webp`）与早期双子头像参考稿（`assets/alola-*.svg`）为个人非官方同人作品，不在 MIT 许可覆盖范围内，也不授予任何第三方角色或商标的使用权。独立发行归档仅打包 MIT 许可下的运行时配色与主题文件。详见[美术使用范围](docs/credits.md#reuse)。
