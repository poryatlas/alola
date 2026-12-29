# Alola 路线图

[English](ROADMAP.md) · **简体中文**

[项目概览](../README.zh-CN.md) · [设计说明](DESIGN.zh-CN.md) · [配色说明](PALETTE.zh-CN.md)

**尚未发布任何版本。** 目前正在评审设计。以下版本号均为拟议里程碑，没有承诺发布日期。

## 当前工作 · 评审 Sun 与 Moon

- 在深浅两种背景上，以 52 和 64 px 对照 [Sun](../assets/fan-sun.svg) 和 [Moon](../assets/fan-moon.svg) 圆章。单独展示任意一枚时，都应能认出折扇和对应的日或月。
- 核对 [Sun 色表](../palette/sun.json)和 [Moon 色表](../palette/moon.json)的角色是否一致。用同一份 [Lua 示例和单行改动](PALETTE.zh-CN.md)对比两套外观，记录主背景和当前行上的文字对比度，标出选中、新增和删除容易混淆的地方。
- 开始开发 Neovim 插件前，列出诊断、搜索、选区、工具状态与终端配色还缺哪些角色，区分需要三端共用的值和取决于客户端的值。

## 拟议里程碑

每一端都要在干净配置下单独安装 Alola，确认安装后当前主题保持不变。主动选用 Sun，切到 Moon，再切回 Sun。最后恢复原主题，移除 Alola，重新打开客户端确认原来的外观仍然生效。

### v0.1 · Neovim

请审阅 [Neovim 设计提案](NEOVIM.zh-CN.md)中的切换行为、高亮映射和测试计划。

先在纯 Neovim 中加载独立插件。来回切换 `background`，再试两套固定外观。检查往返切换后，语法、诊断、搜索和差异高亮能否恢复到切换前的配色。通过 SSH 验证真彩色，并记录颜色受限时的对比度损失。

在 Azalea.nvim 中试用，保留其默认设置。检查 Devon.nvim 弹窗、Blink 补全选中行和状态栏是否清晰可读。Alola 不依赖这两个项目。

### v0.2 · T3 Code

在网页版和桌面版加载同一份主题，分别检查日月两版。侧栏悬停与选中状态应可区分，输入框焦点应容易定位，用户消息、代码块、终端输出、报错与差异内容应清晰可读。记录两个客户端之间的显示差异。

### v0.3 · Pi Coding Agent

按 [Pi 主题指南](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/themes.md)中的格式规范校验两份 JSON。分别测试两套固定外观。在能通知外观变化的终端上，确认配对后主题随终端明暗切换。对照真彩色和 256 色下的 Markdown、代码、工具结果、差异和思考边框，记录适合的终端底色和建议固定外观的情形。

### v1.0 · 跨端验证

用同一处 Lua 修改、同一份差异和同一组中英文消息复测三端。公布实测版本、对比度结果、已知例外和恢复步骤。将角色完整性、生成结果可复现性、对比度和加载的自动检查，与真实客户端截图及观察结果分开记录。

## 待定事项

根据试用结果决定各端最低版本和受限颜色终端的回退方案。评估是否通过 [`pi.themes`](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/packages.md) 一起分发两份 Pi 主题。分发前确定代码许可，另行核对[图像使用范围](credits.md)。
