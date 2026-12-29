# Alola 设计说明

[English](DESIGN.md) · **简体中文**

[项目概览](../README.zh-CN.md) · [配色说明](PALETTE.zh-CN.md) · [路线图](ROADMAP.zh-CN.md)

在 Neovim 里编辑 Lua，再到 T3 Code 或 Pi Coding Agent 里审阅同一份改动，无论用浅色的 Sun 还是深色的 Moon，都应该能认出新增行、找到键盘焦点。

**Alola 仍在设计阶段。** 目前可审阅文档、圆章和试色样本，尚无可安装的主题。

## 三端共用的视觉语言

项目名呼应《宝可梦 太阳／月亮》中的阿罗拉地区。[Sun](../assets/alola-sun.svg) 和 [Moon](../assets/alola-moon.svg) 两枚圆章沿用木版画风格，分别描绘《Fate/Grand Order》双子中的一人。人物和纹理留在插画里，代码区使用平整底色。详见[图像来源](credits.md)。

[Sun 色表](../palette/sun.json)与 [Moon 色表](../palette/moon.json)为同一组颜色角色分别取值。函数用蓝色，字符串用青色，关键字用梅紫，数字用琥珀色。焦点在 Sun 中用朱红，在 Moon 中用浅蓝。保留各端的 `+` 和 `−` 标记、警告符号与状态文字，让读者不依赖颜色也能分辨增删和失败。

先比较两套样本中 `ink` 在 `canvas` 上的对比度，再用 `muted` 配 `row`，检查 [Lua 示例](PALETTE.zh-CN.md)中的注释在当前行上是否清晰。以文字实际所在的背景为准，正文的对比度目标至少为 7∶1，语法、注释、次要文字和增删行文字至少为 4.5∶1。选区、搜索命中、浮层和终端降色后的效果仍需逐端复核。

## 单仓库维护，按工具独立安装

两套色表放在一起，便于同时审查一次改色对三端的影响。每个工具仍需单独维护字段映射和加载测试。以下目录与行为均为规划。

| 目标 | 产物与外观选择 | 映射示例 |
| --- | --- | --- |
| Neovim | 将 `colors/` 和 `lua/alola/` 放在仓库根目录，供 Neovim [直接加载](https://neovim.io/doc/user/syntax/#%3Acolorscheme)。`alola` 加载时读取 [`background`](https://neovim.io/doc/user/options/#%27background%27)，`light` 选 Sun，`dark` 选 Moon。另提供固定外观 `alola-sun` 和 `alola-moon`。 | 将 `fn` 映射到 `Function`。 |
| T3 Code | 在 `ports/t3code/` 生成一份供网页版和桌面版使用的主题。从 `canvas` 和 `accent` 起步，用 `colors` 覆盖个别角色，用 `variants.light` 或 `variants.dark` 定义另一套外观。移动端不在范围内。 | 用 `codeBackground` 和 `codeForeground` 控制代码块底色与前景色。主题指南未提供单独的函数色字段。 |
| Pi Coding Agent | 在 `ports/pi/` 生成两份 [JSON 主题](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/themes.md)。可固定选用其中一套，也可按先浅后深的顺序配对为 `alola-sun/alola-moon`。终端无法可靠通知外观变化时，改用固定外观。 | 将 `fn` 映射到 `syntaxFunction`。 |

## 调整一个颜色角色

以调整 `fn` 为例，用两套色表重新生成受影响的文件，再对照 Lua 示例中 `theme` 函数在日月两版的显示效果。遇到必需角色缺失或产物校验失败时，保留上一次有效文件。某端需要单独调色时，记录原因和复现场景。该工具新增颜色字段后，重新评估映射。

生成文件随源文件一起提交，用户可单独安装任一端，无需生成工具或其他客户端。仅在用户主动选择后启用，保留 Azalea 的默认配置和终端设置。若加载失败，先切回原主题或内置主题，再只移除该端的 Alola 文件，重新打开客户端确认恢复。
