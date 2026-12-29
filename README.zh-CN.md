<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/banner-moon.webp">
    <img src="assets/banner-sun.webp" width="100%" alt="Alola · 染坊前的折扇舞，日光或月色照亮山谷">
  </picture>
</h1>

[English](README.md) · **简体中文**

**设计预览** · 为 Neovim、T3 Code 和 Pi 设计的日月配色，暂未提供安装包。

## Neovim 试色

展开场景，对照同一段 Lua 的日月配色。每张试样下方标有文字与底色的对比度。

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
  <img src="assets/neovim/search-sun.svg" width="388" alt="Sun · 两处 theme 同时高亮，当前匹配的函数调用带下划线">
  <img src="assets/neovim/search-moon.svg" width="388" alt="Moon · 两处 theme 同时高亮，当前匹配的函数调用带下划线">
</p>

</details>

<details name="alola-neovim">
<summary><strong>原生补全</strong> · 选中行与已输入的前缀</summary>

<p align="center">
  <img src="assets/neovim/completion-sun.svg" width="388" alt="Sun · 焦点色铺满选中行，已输入的前缀带下划线">
  <img src="assets/neovim/completion-moon.svg" width="388" alt="Moon · 焦点色铺满选中行，已输入的前缀带下划线">
</p>

</details>

<details name="alola-neovim">
<summary><strong>Blink 补全</strong> · 保留选中项的类型图标色</summary>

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

[Neovim 提案](docs/NEOVIM.zh-CN.md) · [配色说明](docs/PALETTE.zh-CN.md) · [Sun](palette/sun.json) · [Moon](palette/moon.json)

## 项目规划

[设计说明](docs/DESIGN.zh-CN.md)介绍三端如何共用一套色表、各自独立使用。[路线图](docs/ROADMAP.zh-CN.md)从独立的 Neovim 插件开始，随后适配 T3 Code 和 Pi。终端底色会影响 Pi 的实际观感。

[贡献指南](CONTRIBUTING.md) · [安全反馈](SECURITY.md) · [美术与来源](docs/credits.md)

项目许可尚未确定。插画含第三方角色，使用范围需单独确认。
