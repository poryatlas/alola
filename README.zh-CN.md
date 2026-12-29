<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/banner-moon.webp">
    <img src="assets/banner-sun.webp" width="100%" alt="Alola · 染坊前的折扇舞，日光或月色照亮山谷">
  </picture>
</h1>

[English](README.md) · **简体中文**

**设计预览** · Neovim、T3 Code 和 Pi 的日月配色。

两套色表，同一段 Lua 代码。主题尚未开放安装。

<p align="center">
  <a href="docs/PALETTE.zh-CN.md"><img src="assets/sample-sun.svg" width="388" alt="Sun · 暖纸背景、墨蓝文字与朱红焦点的代码和差异试色"></a>
  <a href="docs/PALETTE.zh-CN.md"><img src="assets/sample-moon.svg" width="388" alt="Moon · 深靛背景、月白文字与浅蓝焦点的代码和差异试色"></a>
</p>

| 外观 | 背景 | 正文 | 焦点 | 色值 |
| --- | --- | --- | --- | --- |
| Sun · 浅色 | `#FAF7EF` | `#112F47` | `#A83820` | [sun.json](palette/sun.json) |
| Moon · 深色 | `#0A1F30` | `#FBECD3` | `#A8C4FF` | [moon.json](palette/moon.json) |

## 审阅设计

先读[配色说明](docs/PALETTE.zh-CN.md)，用同一段代码和一行改动对比两套配色。重点看当前行、新增行和删除行能否分辨。用 Markdown 阅读器即可查看，不会改动任何应用设置。

[设计说明](docs/DESIGN.zh-CN.md)介绍三端如何共用一套色表、各自独立使用。[路线图](docs/ROADMAP.zh-CN.md)从独立的 Neovim 插件开始，随后适配 T3 Code 和 Pi。终端底色会影响 Pi 的实际观感。

[贡献指南](CONTRIBUTING.md) · [安全反馈](SECURITY.md) · [美术与来源](docs/credits.md)

项目许可尚未确定。插画含第三方角色，使用范围需单独确认。
