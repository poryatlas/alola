# Alola 路线图

[English](ROADMAP.md) · **简体中文**

[项目概览](../README.zh-CN.md) · [设计说明](DESIGN.zh-CN.md) · [配色说明](PALETTE.zh-CN.md) · [显示检查](DISPLAY.zh-CN.md)

**设计评审中，尚未发布。** 独立的 Neovim 插件已实现日月两套外观、20 个共用角色、256 色回退和可选的文件类型朱印。kitty、Ghostty、Alacritty、WezTerm 配色、Zellij 界面及独立的 Pi 主题已可本地试用。**终端、Neovim、Pi 的设计和实现并列最高优先级**，T3 Code 留在后续计划中。

## 三端各自的首个增量

先固定两套[色表](PALETTE.zh-CN.md)，在运行中的客户端看清各类语义的分量，再考虑调整色值。三端可以独立推进和交付。Neovim 和 Pi 都可以在普通终端上使用，无需安装 Alola 终端配色。

| 目标与依赖 | 当前仓库已有 | 下一步验收和回退 |
| --- | --- | --- |
| [终端](TERMINAL.zh-CN.md) · 日月色表、ANSI 映射表及隔离实例 | kitty、Ghostty、Alacritty 和 WezTerm 已通过 Linux Xvfb 实测（kitty 另过回环 SSH）。iTerm2、Windows Terminal（省略 `selectionBackground`）、foot（`foot 1.25.0 --check-config`）与 Konsole（`ForegroundFaint` 设 `muted`）已生成并通过离线校验。 | 在 macOS（iTerm2）、Windows（PowerShell／WSL 下的 Windows Terminal）、Wayland（foot）与 KDE（Konsole）实机验证，并测真实桌面切换、重聚焦后中文字体回退及跨主机 SSH。关键信息消失时关闭试用窗口、保留原配置。 |
| [Neovim](NEOVIM.zh-CN.md#跨语言试读) · 插件、原创试样、固定版本的查询和可选语言服务器 | 九份网格试样（Neovim 0.12.0、0.12.7 与 0.13.0 计数一致）推动了内置类型、HTML／TSX 标签（`@tag`、`@tag.jsx`/`@tag.tsx`）与 Markdown（`@markup.*` 且链接地址无下划线）调整。完成 [C++、Go、Python、TSX 语言服务器试读](NEOVIM.zh-CN.md#接入语言服务器试读)与 Pi 并排对照，20 角色色表保持固定。 | 开展独立人类读者对长代码、HTML、自定义组件与 Markdown 的试读。若定义、判断、出口或调用变得难找，恢复相关链接，记录覆盖层。 |
| [Pi Coding Agent](PI.zh-CN.md) · 日月色表、固定字段清单及 Pi 1.12.0 | 两份真彩主题与按需生成的索引色版。已完成[语法色](PI.zh-CN.md#pi-内部的代码高亮)、与 Neovim 并排试读、损坏重载保护、缺配对成员回退 `system`、kitty／Alacritty 的 `SGR 2` 弱化实测、多客户端冲突及回环 SSH 恢复（`PI_TRUE_COLOR=1` 与 `--pi-256`）验证。 | 测真实模型流式输出、扩展、跨主机 SSH 及实体显示器。多客户端冲突或探测失灵时固定匹配主题；经 SSH 时用 `PI_TRUE_COLOR=1`、转发 `COLORTERM` 或改用 `--pi-256`。对比度不足或校验失败时恢复原选择。 |

**建议落地次序。** 八款终端格式、九份 Neovim 试样和 Pi 的 SSH／多客户端恢复方案已就位，20 角色基础色表保持不变。下一步在 macOS（iTerm2 及 kitty／Ghostty／WezTerm 真桌面切换）、Windows（PowerShell／WSL 下的 Windows Terminal）、Wayland（foot）与 KDE（Konsole）完成实机验证，并行推进独立人类试读、Pi 真实模型流式输出与 CI。按[阅读主次](DESIGN.zh-CN.md#阅读主次)分项记录结果。

## 可复现的评审

1. 使用隔离配置。记下原选择、自动规则和已有任务。单独安装文件应保持现状。主动切换 Sun → Moon → Sun，Pi 试用时保持终端底色明暗相配。恢复原策略，只移除试用文件，重开客户端，核对原外观和旁边未参与试验的会话。
2. 沿着[同一处 Lua 修改](TERMINAL.zh-CN.md#用一个修复对照两块界面)看断言失败、修复和带符号差异。用同一份[双语短文](../examples/reading/prints.md)检查正文与嵌入代码。每端都能独立读这些试样。按[显示验证矩阵](DISPLAY.zh-CN.md#验证矩阵)选择路径。
3. 轮换不同读者先看的外观。固定字体、字重、窗宽、缩放、不透明度和亮度。先关朱印。记下第一眼看见什么、中断后怎样找回原处，以及读几分钟密集文字和空白分屏后，暖意来自哪里。每次只改一处，两套外观都要复看。
4. 按[评审模板](../.github/PULL_REQUEST_TEMPLATE.md)分列测量值、读者感受、[示意图](../README.zh-CN.md)、离线测试和 CI。纸面或字迹失去暖意、状态只能靠色相辨认，或必要文字未达[对比度目标](PALETTE.zh-CN.md#对比度目标)，都要退回调整。记录失败组合、回退和复测结果。个人资料和截屏留在仓库外。

## 后续工作与待确认项

- 分批扩展[终端宿主](TERMINAL.zh-CN.md)，复用器和 CLI 可选配色单独评审。内嵌 shell 实验保持可选。复查 Azalea、Devon 和 Blink，保留各自默认值。根据实测确定客户端版本、低色路径和 Pi 外观通知的支持范围。确认两份主题能独立加载后再考虑 [Pi 包分发](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/packages.md)。
- **T3 Code** 仍计划支持网页版和桌面版。在一份主题中复核日月外观、侧栏悬停与选中、输入框焦点、长回复、代码块、终端输出、报错和差异。
- 分发前用同一处修改和双语消息做跨端对照，公布实测版本、已知例外和恢复步骤，分别报告客户端和 CI 结果。确定代码许可，另行核对[图像使用范围](credits.md)。
