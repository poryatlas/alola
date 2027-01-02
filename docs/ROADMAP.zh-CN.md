# Alola 路线图

[English](ROADMAP.md) · **简体中文**

[项目概览](../README.zh-CN.md) · [设计说明](DESIGN.zh-CN.md) · [配色说明](PALETTE.zh-CN.md) · [显示检查](DISPLAY.zh-CN.md)

**设计评审中 · 首个试读预发布（[v0.1.0-alpha.1](V0.1_ALPHA_RELEASE.zh-CN.md)），尚未发布稳定版。** 独立的 Neovim 插件已实现日月两套外观、20 个共用角色、256 色回退、可选的文件类型朱印与默认关闭的内嵌 `:terminal` 实验（`g:alola_terminal`）。kitty、Ghostty、Alacritty、WezTerm 配色、tmux 与 Zellij 界面及独立的 Pi 主题已可本地试用。**终端、Neovim、Pi 的设计和实现并列最高优先级**，T3 Code 留在后续计划中。

## 日常使用与发布准备

试读同一组任务时，先固定两套[色表](PALETTE.zh-CN.md)。三端可独立交付。Neovim 和 Pi 都能沿用普通终端配色，Pi 的明暗应与底色相配。

| 目标 | 已有证据 | 下一步试读与恢复 |
| --- | --- | --- |
| [终端](TERMINAL.zh-CN.md) | 在 Linux Xvfb 下实测了 kitty、Ghostty、Alacritty 和 WezTerm。在 tmux 中用 Neovim、Starship、ripgrep、fzf、bat、Git 和 delta 跑通[命令行试读](TERMINAL.zh-CN.md#试读命令行工作流)。可选 [tmux 界面主题](TERMINAL.zh-CN.md#试用-tmux)（`ports/tmux/`）已通过 tmux 3.6 无界面选项检查。iTerm2、Windows Terminal、foot、Konsole 仅通过离线检查。 | 在 macOS 试用 iTerm2，在 Windows Terminal 中试用 PowerShell 和 WSL，在 Wayland 试用 foot，在 KDE 试用 Konsole，并在实体显示器复核 tmux 界面主题。复查桌面明暗切换、重聚焦后的中文字体回退、个人提示符与跨主机 SSH。保留原窗口，若文字消失就关闭试用窗口。 |
| [Neovim](NEOVIM.zh-CN.md#跨语言试读) | 包含 Rust 和 TypeScript 的十一份网格试样在 0.12.0、0.12.7 和 0.13.0 上结果一致。另做了四种[语言服务器试读](NEOVIM.zh-CN.md#接入语言服务器试读)，并在 [Azalea 窄窗口](NEOVIM.zh-CN.md#在-azalea-窄窗口中试读)检查了 Devon 和指定的 Blink 候选。可选的 [`g:alola_terminal`](TERMINAL.zh-CN.md#附项--neovim-内嵌终端实验) 实验已通过 0.12.0、0.12.7 和 0.13.0 的无界面 PTY 生命周期测试。 | 请独立读者在长代码中追踪定义、判断、出口和调用，覆盖 HTML、自定义组件、Markdown 和实际补全源。在实体显示器与真实 Azalea 会话中检查 `g:alola_terminal`。若主次失衡，记录捕获并恢复对应高亮链接。 |
| [Pi Coding Agent](PI.zh-CN.md) | Pi 1.12.0 已加载真彩及索引色两套外观。[渲染器检查](PI.zh-CN.md#客户端实测与待测项)覆盖增量回复、中断和窄窗口。[计数太淡](DISPLAY.zh-CN.md#pi-搜索计数太淡)、多客户端冲突、回环 SSH 都有单独的恢复试验。 | 试用在线模型、已安装扩展、实体显示器与跨主机 SSH。多客户端冲突时固定匹配的主题。已确认支持真彩的路径可试 `PI_TRUE_COLOR=1`，否则试 `--pi-256`。对比度不足时恢复原选择。 |

**下一轮评审。** 在三端追踪同一次检查失败。先收集读者的第一印象，再说明[阅读主次](DESIGN.zh-CN.md#阅读主次)。对照生成文件、Neovim 网格和 Pi 组件的[自动检查](../.github/workflows/checks.yml)。远端结果在工作流实际运行后单独记录。

## 可复现的评审

1. 使用隔离配置。记下原选择、自动规则和已有任务。单独安装文件应保持现状。主动切换 Sun → Moon → Sun，Pi 试用时保持终端底色明暗相配。恢复原策略，只移除试用文件，重开客户端，核对原外观和旁边未参与试验的会话。
2. 沿着[同一处 Lua 修改](TERMINAL.zh-CN.md#用一个修复对照两块界面)看断言失败、修复和带符号差异。用同一份[双语短文](../examples/reading/prints.md)检查正文与嵌入代码。每端都能独立读这些试样。按[显示验证矩阵](DISPLAY.zh-CN.md#验证矩阵)选择路径。
3. 轮换不同读者先看的外观。固定字体、字重、窗宽、缩放、不透明度和亮度。先关朱印。记下第一眼看见什么、中断后怎样找回原处，以及读几分钟密集文字和空白分屏后，暖意来自哪里。每次只改一处，两套外观都要复看。
4. 按[评审模板](../.github/PULL_REQUEST_TEMPLATE.md)分列测量值、读者感受、[示意图](../README.zh-CN.md)、离线测试和 CI。纸面或字迹失去暖意、状态只能靠色相辨认，或必要文字未达[对比度目标](PALETTE.zh-CN.md#对比度目标)，都要退回调整。记录失败组合、回退和复测结果。个人资料和截屏留在仓库外。

## 后续工作与待确认项

- 分批扩展[终端宿主](TERMINAL.zh-CN.md)（GNOME Terminal、xterm 与 Terminal.app 仍为提案），复用器和 CLI 可选配色单独评审。内嵌 shell 实验（`g:alola_terminal`）保持可选，待实体显示器与真实 Azalea 会话复核。复查 Azalea、Devon 和 Blink，保留各自默认值。根据实测确定客户端版本、16／8 色回退路径和 Pi 外观通知的支持范围。确认两份主题能独立加载后再考虑 [Pi 包分发](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/packages.md)。
- **T3 Code** 仍计划支持网页版和桌面版。在一份主题中复核日月外观、侧栏悬停与选中、输入框焦点、长回复、代码块、终端输出、报错和差异。
- 试读预发布阶段已确定代码许可（[MIT](../LICENSE)）与[图像使用范围](credits.md#reuse)，独立发行归档仅包含 MIT 许可下的运行时主题文件。正式发版前，仍需在实体显示器上用同一处修改和双语消息做跨端对照，并公布实测版本、已知例外和恢复步骤，分别报告客户端和 CI 结果。
