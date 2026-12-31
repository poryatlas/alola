# Alola 与 Pi Coding Agent

[English](PI.md) · **简体中文**

[设计说明](DESIGN.zh-CN.md) · [配色说明](PALETTE.zh-CN.md) · [终端](TERMINAL.zh-CN.md) · [显示检查](DISPLAY.zh-CN.md) · [路线图](ROADMAP.zh-CN.md)

**已可用 Pi 1.12.0 本地试用。** 浅底用 [Sun](../ports/pi/alola-sun.json)，深底用 [Moon](../ports/pi/alola-moon.json)。宿主能力依据[官方指南](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/themes.md)、[本次核对的版本](https://github.com/earendil-works/pi/blob/v1.12.0/packages/coding-agent/docs/themes.md)及[公开 schema](https://pi.dev/schemas/theme.schema.json)。试用前先核对所装版本。

## 两份独立主题

[生成器](../scripts/generate-ports.mjs)读取两套[色表](PALETTE.zh-CN.md)，共用一张映射表。每份可单独使用。`name` 与去掉扩展名的文件名一致，`appearance` 分别为 `light` 和 `dark`，`$schema` 填公开地址，`vars` 存放六位十六进制角色值，`colors` 按名引用。`/` 留给配对，避开保留名称 `system`。本轮省略 HTML 的 `export` 覆盖。

**同时检查终端的默认前景和背景。** Pi 的交互界面没有全局背景字段。`appearance` 描述适配的明暗，`export.pageBg` 用于 HTML。空字符串表示继承终端默认色。即便 `text` 指向 `ink`，Pi 1.12.0 的[回复渲染器](https://github.com/earendil-works/pi/blob/v1.12.0/packages/coding-agent/src/modes/interactive/components/assistant-message.ts)仍让普通回复正文沿用终端前景。请将这组颜色与标题、代码和工具输出分开核对。在宿主自带配色中，纸面或笔画可能与 Alola 有差异。无需安装 Alola 终端配色或 Neovim。

| 显式 `ink` 在不透明单元格上的对比度计算值 | Sun | Moon |
| --- | ---: | ---: |
| 同套 `canvas` | 11.36∶1 | 10.16∶1 |
| Sun 配白底，Moon 配黑底 | 13.74∶1 | 18.83∶1 |
| 另一套的 `canvas` | 1.21∶1 | 1.08∶1 |

**离线检查。** 仓库中的两份文件和按需生成的两份索引版都通过了公开 schema 校验。以下对比度用真彩版计算。在 `panel`、`plus` 和 `minus` 上，正文最低对比度计算值为 Sun 10.46∶1、Moon 8.95∶1，三种差异前景的最低值分别为 4.87∶1、5.35∶1。

固定外观要与实际底色相配。明暗错配时换另一份或恢复原主题，终端色表保持原样。Pi 内置的 `system` 能根据终端回报推导颜色，自定义 JSON 没有同样的对比度保证。

## 颜色映射

[固定字段清单](../scripts/pi-1.12.json)记录了 2026-12-30 核对的 schema 中 `colors` 的 51 个必填和 5 个可选字段。两份文件都明确填写全部 56 项，测试逐项对照中英文两张表。

| 阅读任务 | Pi 字段 → Alola 角色 |
| --- | --- |
| 通读回复、定位焦点 | `text` → `ink`。`muted`、`dim`、`border` → `muted`。装饰性的 `borderMuted` → `line`。`accent`、`borderAccent` → `accent`。 |
| 辨认结果 | `success` → `add`，`error` → `remove`，`warning` → `number`。保留宿主的状态文字。 |
| 选择、滚动与搜索 | `selectedBg` → `row`。`scrollbarTrack` → `line`，`scrollbarThumb` → `muted`。`searchMatchBg` → `hit`，`searchMatchText` → `ink`。检查前景、背景对调的当前命中。 |
| 区分对话轮次 | `userMessageBg` → `row`，`customMessageBg` → `panel`。`userMessageText`、`customMessageText` → `ink`。`customMessageLabel` → `field`。`thinkingText` → `muted`。 |
| 跟踪工具 | `toolPendingBg` → `panel`，`toolSuccessBg` → `plus`，`toolErrorBg` → `minus`。`toolTitle`、`toolOutput` → `ink`，保证长输出易读。 |
| 查看补丁 | `toolDiffAdded` → `add`，`toolDiffRemoved` → `remove`，`toolDiffContext` → `muted`。保留 `+`、`-`，在**每种**工具底色上分别检查三类字色。 |
| 阅读 Markdown | `mdHeading`、`mdCodeBlock` → `ink`。`mdLink` → `fn`，`mdCode` → `str`，`mdListBullet` → `keyword`。`mdLinkUrl`、`mdCodeBlockBorder`、`mdQuote`、`mdQuoteBorder` → `muted`。`mdHr` → `line`。 |
| 阅读高亮代码 | `syntaxComment` → `muted`，`syntaxKeyword` → `keyword`，`syntaxFunction` → `fn`，`syntaxString` → `str`，`syntaxNumber` → `number`，`syntaxType` → `field`。`syntaxVariable`、`syntaxOperator`、`syntaxPunctuation` → `ink`。 |
| 辨认输入模式 | `thinkingOff` → `muted`，`thinkingMinimal` → `field`，`thinkingLow` → `str`，`thinkingMedium` → `fn`，`thinkingHigh` → `keyword`，`thinkingXhigh` → `number`，`thinkingMax` → `accent`。`bashMode` → `flow`。若有文字标签，一并检查。 |

- **选中行。** Pi 只提供选中底色，反铺 `ink` 可能遮住正文。`ink` 配 `row` 在 Sun 和 Moon 上分别达到 10.48∶1、7.70∶1，`accent` 配 `row` 分别为 4.93∶1、5.63∶1。复查指针和混排字色。五个可选字段为搜索两项、滚动条两项和 `thinkingMax`。
- **结构。** [渲染器](https://github.com/earendil-works/pi/blob/6549fef836a13f6e9e8a073761c809616e5dd19a/packages/coding-agent/src/modes/interactive/theme/theme.ts#L890-L954)让函数与题名标记共用函数色，参数和变量共用字色。未知语言的围栏代码回退到 `mdCodeBlock`。没有单独的返回色、定义字重、代码底色、逐行差异底色或朱印字段。字形和符号交给 Pi。主题无法补出缺失的标签，也无法保证扩展使用这些角色。

## Pi 内部的代码高亮

日月主题都提供了九类语法颜色。Pi [识别代码](https://github.com/earendil-works/pi/blob/v1.12.0/packages/coding-agent/src/modes/interactive/theme/theme.ts)后，再由 Alola 上色。无需 Neovim、语言服务器或终端主题。可用[离线回放](#试读模拟会话)逐项对照。

| 位置 | 在 Pi 1.12.0 中看什么 |
| --- | --- |
| 已渲染的用户消息和助手回复 | 给 Markdown 围栏标明支持的语言，如 `python` 或 `tsx`。Python 试样中，`def` 用胭脂或淡紫，`sheets` 定义用蓝，数量上限用金，字符串用青绿或薄荷色，参数用较安静的墨色。调用有时仍用正文墨色。单反引号内的行内代码只用一种颜色。 |
| 没有标明语言或标签无法识别 | 代码块回退到正文墨色。[语法加载器](https://github.com/earendil-works/pi/blob/v1.12.0/packages/coding-agent/src/utils/syntax-highlight.ts)稍后才载入部分语言。TOML 在加载完成后显示了注释、字符串和数字色。 |
| [读取](https://github.com/earendil-works/pi/blob/v1.12.0/packages/coding-agent/src/core/tools/renderers/read.ts)与[写入](https://github.com/earendil-works/pi/blob/v1.12.0/packages/coding-agent/src/core/tools/renderers/write.ts) | 按 Ctrl+O 展开。成功读取按文件名识别，写入预览按目标路径识别。Pi 1.12.0（`highlight.js`）中 `tsx` 是 `typescript` 的别名，因此在 [Prints.tsx](../examples/reading/Prints.tsx) 上 `.tsx` 文件预览与 `tsx` 围栏的分词完全一致。在工具色底上对照上限和函数名。 |
| [编辑补丁](https://github.com/earendil-works/pi/blob/v1.12.0/packages/coding-agent/src/modes/interactive/components/diff.ts)与 shell 输出 | 编辑用带符号的差异色，行内变化的片段可能反色。普通 shell 输出不会自动按语言高亮。 |
| 输入框草稿 | 实测在发送前键入一行 Python 时仍是单色。草稿和已渲染的消息分开验收。 |

[组件检查](../scripts/check-pi.mjs)已在用户消息和助手回复中逐一验证九种带标签的试样，覆盖 C、C++、Go、Python、Rust、TypeScript、TSX、Lua 和 TOML。[离线测试](../scripts/ports.test.mjs)检查语法字色在相应纸色、用户行和三种工具底色上的对比度。实际终端底色单独测量。

## 试用与恢复

在隔离环境的仓库根目录使用[单次命令行选项](https://github.com/earendil-works/pi/blob/6549fef836a13f6e9e8a073761c809616e5dd19a/packages/coding-agent/docs/cli.md)。第一次用浅底终端运行，退出后再用深底终端试第二次。只有 256 色时用[下方的索引版命令](#只有-256-色可用时)。

```sh
trial=$(mktemp -d)
pi --agent-dir "$trial" --offline --no-session --no-context-files --no-tools --no-themes --theme ./ports/pi/alola-sun.json --use-theme alola-sun
pi --agent-dir "$trial" --offline --no-session --no-context-files --no-tools --no-themes --theme ./ports/pi/alola-moon.json --use-theme alola-moon
```

`--theme` 加载资源，`--use-theme` 只为本次运行选择主题。先试仅加载、不选择。配对时保留隔离参数，改用 `--theme ./ports/pi --use-theme alola-sun/alola-moon`，浅色在前。Pi 先看终端报告的背景和前景，缺少背景时依次参考明暗通知、`COLORFGBG`，最后按深色处理。启动识别与运行中切换分开测。若通知缺失、延迟或重连后丢失，优先固定到与底色相配的一套。

长期使用时，Pi 可在 `<agent-dir>/themes/<name>.json` 发现主题。复制前检查重名。需要保存时才在 `/settings` 中选择。此处正在使用的用户主题可以热重载，其他来源用 `/reload`。只在临时目录里试改。删除试用文件前，恢复原 `theme` 值，原来未设置则恢复未设置。单次试用退出后去掉覆盖参数重开，核对原选择。

### 只有 256 色可用时

Pi 1.12.0 的渲染器会自行近似真彩文件。按标准 xterm 色立方计算，选中行上的强调色对比度降至 Sun 3.58∶1、Moon 4.25∶1。Moon 的等待和成功都落到 23，选中行和错误都落到 59，错误底色上的差异上下文仅 3.24∶1。

已确认是标准 xterm-256 时，用 Node.js 22 以上版本在临时目录生成显式索引版。浅底请把命令里三处 `moon` 都改为 `sun`。此模式只向标准输出写 JSON，仓库内的两份真彩文件保持不变。

```sh
trial=$(mktemp -d)
node scripts/generate-ports.mjs --pi-256 moon > "$trial/alola-moon-256.json"
PI_TRUE_COLOR=0 pi --agent-dir "$trial" --offline --no-session --no-context-files --no-tools --no-themes --theme "$trial/alola-moon-256.json" --use-theme alola-moon-256
```

显式索引版沿用 [Alola 的索引表](DISPLAY.zh-CN.md#编辑器配色与回退)。**Pi 专属例外。** Moon 的 `plus` 改用 238，让工具成功底色与等待的 236、失败的 235 分开。选中行上的强调色对比度回到 Sun 5.85∶1、Moon 5.54∶1，Moon 错误底色上的差异上下文回到 8.86∶1。部分底色仍重合，如 Moon 的搜索与选中行。请在实际宿主检查符号和焦点。若宿主重映射索引，优先用验证过的真彩路径或恢复原主题。

**经默认 OpenSSH（不转发 `COLORTERM`）时。** Pi 1.12.0 依据环境变量而非 terminfo 查询判断真彩，因此默认 SSH 下即使外层终端支持 RGB，Pi 也会静默降级为 256 色近似。在已确认支持 RGB 的终端上，可按单次进程设置 `PI_TRUE_COLOR=1 pi ...`（或在策略允许时转发 `COLORTERM`）；否则改用上文生成的显式 `--pi-256` 文件，让 Moon 的 `plus` 底色使用 238 而非近似色 23。当明暗不同的多客户端共享同一个 tmux 或 Zellij 会话时，请固定指定 `--use-theme alola-sun` 或 `alola-moon`，不要使用配对模式。

### 试读模拟会话

使用浅底终端，从仓库根目录用 Pi 1.12.0 和 Node.js 22+ 回放[原创试样](../scripts/pi-reading.mjs)。脚本在临时工作目录中写入[第 3 版格式的会话](https://github.com/earendil-works/pi/blob/v1.12.0/packages/coding-agent/docs/session-format.md)。请把会话放在代理配置目录之外。工具调用和结果都是预写的例子，对话里的命令不会执行。虚构模型引起的警告属预期。试读后直接退出，无需发送消息。

**要对照代码高亮**，把下方的生成命令改为 `node "$root/scripts/pi-reading.mjs" --code > reading.jsonl`。对照两个带语言标签的代码块和未标明语言的判断语句。按 Ctrl+O 展开并向上滚动，在读取与写入预览中查看同一份 [Python](../examples/reading/prints.py) 和 [TSX](../examples/reading/Prints.tsx) 代码。下文搜索和失败命令的练习使用默认会话。

```sh
(
  set -e
  root=$PWD
  trial=$(mktemp -d)
  cd "$trial"
  mkdir agent
  printf '%s\n' '{"tuiMode":"fullscreen"}' > agent/settings.json
  printf '%s\n' '{"tui.altScreen.search":["ctrl+f"]}' > agent/keybindings.json
  node "$root/scripts/pi-reading.mjs" > reading.jsonl
  pi --offline --agent-dir "$PWD/agent" --session "$PWD/reading.jsonl" \
    --no-context-files --no-tools --no-extensions --no-themes \
    --theme "$root/ports/pi/alola-sun.json" --use-theme alola-sun
)
```

- 在深底终端中将两处 `alola-sun` 换成 `alola-moon`。测索引色时，使用上文生成的路径和名称，并为 Pi 设置 `PI_TRUE_COLOR=0`。每轮新建试用目录。
- 临时的[全屏快捷键](https://github.com/earendil-works/pi/blob/v1.12.0/packages/coding-agent/docs/keybindings.md)避开了本次遇到的 Ctrl+Shift+F 冲突。按 Ctrl+F，输入 `sheets`，再按回车回到第一处。对比粗体反色的当前项和正文、Lua 代码里带下划线的其他项。索引色 Moon 中普通命中与用户行同底，下划线仍是重要线索。按 Escape 关闭搜索，Ctrl+End 返回最后一条回复。
- 向上翻页找到失败的检查。折叠时末尾保留退出码。按 Ctrl+O 展开，回看 `[E] spec.lua:3`，再找带增删符号的编辑、成功重试和双语结论。经 tmux 复测时，先启动[隔离服务](TERMINAL.zh-CN.md#验证与恢复)。保持搜索开启，分离试用客户端，从默认前景和背景相同的窗口重新接入，核对搜索词、位置和运行中的作业。结束后退出 Pi 和试用 shell，只清理临时目录。

## 客户端实测与待测项

- **启动。** Linux 的 Xvfb 上，用 kitty 0.45.0 分别开纯白底、纯黑底窗口，Pi 1.12.0 启动时的固定选择和明暗配对均符合预期。自动配对画面分别与相应固定版一致。仅加载未选择时与对照窗口一致。Sun → Moon → Sun 回到第一次的画面，未保存主题改动。两份显式索引版也分别启动成功。
- **运行中切换。** 选择 `alola-sun/alola-moon` 后，只重载试用的 kitty 实例，将底色依次从白切到黑再切回白，前景明暗相反。直连与经单个已连接的 tmux 3.6 客户端都能切到 Moon 再切回，最终画面与起点一致。另在直连时，分别改动再恢复两份当前启用的临时用户主题里的 `vars.muted`，无需重启 Pi 就能看到文字重绘。
- **渲染器。** 可选的[本地客户端检查](../scripts/check-pi.mjs)使用 Pi 自带校验器，逐一核对 56 个字段的 ANSI 输出。载入 12 条模拟消息，在 42、80、110 列检查对话、思考、Markdown 及折叠和展开的 shell 输出，另核对搜索样式和带增删符号的补丁。日月两版的 RGB 和显式索引色均通过。
- **增量渲染。** 同一检查用[双语短文](../examples/reading/prints.md)模拟分段更新，交给 Pi 1.12.0 渲染。四种组合下，窗口从 80 列缩到 32 列再恢复时，尚未闭合的 Lua 围栏中 `12` 仍保留数字色。折叠再展开思考区后，完整回复在两种宽度下都与一次性渲染一致。中途取消时，已有代码和错误提示同时可见。Shell 输出未结束时保留等待底色，失败后换为错误底色。示例扩展回调在展开时从短标签切回 Pi 默认消息框。32 列搜索框的计数使用 SGR 2，再由 SGR 22 复位。以上使用模拟输入检查真实组件。在线模型传输、已安装的扩展及显示器上弱化文字的对比度仍需单独验证。
- **全屏回放。** 上述普通底色的 90 × 36 kitty 窗口中，四种组合均通过直连与单个 tmux 3.6 客户端试读。每次重连都保留窗格进程，`sheets` 仍在 11/11。回车到 1/11 后，首个高亮问题与直连画面一致。能返回最后一条回复，核对失败命令、补丁和重试。另在 RGB 试验中展开并读到失败首行。以上为本地界面验证，阅读舒适度仍需独立试读。
- **计数与弱化文字（SGR 2）。** Pi 的[搜索框](https://github.com/earendil-works/pi/blob/v1.12.0/packages/tui/src/alt-screen-search.ts)用 SGR 2 弱化计数，独立于主题的命中色。实测 kitty 0.45.0 会将 SGR 2 向底色混合：纯白底 `#CBCBCB`（1.62∶1），即使使用 Alola 自带的 Sun 配色也只有 `#BEBBB6`（1.58∶1），Alola Moon 为 `#ADA598`（4.65∶1），黑底为 `#AAAAAA`（9.04∶1）。Alacritty 0.16.1 则把各通道向黑色缩放：纯白底 `#000000`（21.00∶1），Alola Sun `#091F31`（13.86∶1），Alola Moon `#A89F8E`（4.33∶1，略低于 4.5∶1），黑底 `#A8A8A8`（8.83∶1）。可试用[单窗口临时设置](DISPLAY.zh-CN.md#pi-搜索计数太淡)，用反色命中定位当前项。
- **代码回放与 Neovim 对照。** 在纯白／纯黑和配套 Alola 日月配色的 kitty 窗口（92 × 48，RGB）中，将同一份 [Python](../examples/reading/prints.py) 和 [TSX](../examples/reading/Prints.tsx) 在 Pi 1.12.0 与 Neovim 0.13.0 里并排对照，另在 96 × 49 核对 RGB 和显式 256 色下展开的读取与写入预览。两端无需调整色表色值，都能看清上限（`12`）、警告与退出、定义（`sheets`、`Prints`）和字符串。差异来自宿主词法粒度：Pi 让关键字与 JSX 标签名（`strong`、`output`）共用 `syntaxKeyword`，调用（`sheets(...)`）和普通回复留在墨色或终端默认色，`int`、`print`、`number`、`string` 归入 `syntaxType`（`field`）。
- **损坏重载与缺配对成员。** 在白底 kitty 0.45.0 中启用临时用户主题后，写入语法损坏的 JSON 或删除必填字段 `colors.text`，画面均与基准逐像素一致且 Pi 正常运行；随后写入有效改动会正常热重载，恢复原文件则逐像素回到基准。当 `alola-sun/alola-moon` 缺少 `alola-moon.json` 时，切到黑底会安全回退到内置 `system` 主题而不退出，切回白底则逐像素恢复 `alola-sun`。
- **配对重连与多客户端冲突。** 单客户端逐次操作时（90 × 36，kitty，RGB），经 tmux 和 Zellij 正常分离重连均可切换配对主题。但白底与黑底两个客户端**同时**连入同一配对会话时，总有一端失效：tmux 3.6 中 Pi 停在 `alola-sun`（黑底上深靛字 `#0F2F4B` 几乎不可读）；Zellij 0.46.2 中配对标签栏和状态栏对整个会话切到 `alola-moon`，黑底客户端退出后白底端仍停在 Moon，而共享的 Pi 窗格要么留在 Sun（黑底难读）要么切到 Moon（白底上暖白字几乎消失）。共享会话时保持各客户端底色明暗一致，或固定为单套主题。
- **SSH 路径与恢复。** 隔离的本机回环 OpenSSH 试验（见[显示检查](DISPLAY.zh-CN.md#验证矩阵)）表明，在默认 `AcceptEnv` 剥离 `COLORTERM` 时，即便 `TERM=xterm-kitty`，Pi 1.12.0 也会静默降级为 256 色近似；转发 `COLORTERM` 或按进程设置 `PI_TRUE_COLOR=1` 均在直连 SSH 与本地 tmux → SSH 上恢复了准确 RGB。未设 `PI_TRUE_COLOR=1` 时，在默认 SSH 下改用 `--pi-256 moon` 可将 Moon 的工具成功底色从近似索引 23（`#005F5F`）换为显式 238（`#444444`）。经 SSH 连远端 tmux 3.6 时，正常 `detach-client` 后重连能以 RGB 从 `alola-sun` 切到 `alola-moon`；强行关闭前一个客户端而未及时分离，则会造成错配。
- **待测。** 扩展、真实模型流式输出、跨主机 SSH、macOS／Windows 及实体显示器。下一轮按下表复核。

| 阶段 | 日月分别复测 | 停止或回退条件 |
| --- | --- | --- |
| 离线生成 | 核对固定字段清单、变量实际值、文件名独立性、各底色上的对比度和重复生成的一致性。在临时副本改键名、损坏色表。 | 非法输入覆盖了有效产物。两份都通过后再写入，更新字段清单时再与完整公开 schema 对照。 |
| 对话 | 用本地界面试样回放关于 `sheets(3, 1)` 的用户提问、自定义标签、包含[这段 Markdown](../examples/reading/prints.md) 的长回复，再去掉围栏语言重试。搜索 `sheets`，关闭菜单，找回最后一条回复。 | 选中文字消失、标题抢过答案或难以找回输入位置。 |
| 思考与工具 | 用虚构的思考文字，切换可用等级，进出 Bash 模式。回放等待 → 失败 → 成功，包含 `[E] spec.lua:3`、`[ok] 浅色模式`、折行路径和 [Lua 差异](PALETTE.zh-CN.md)。展开、折叠输出。 | 符号、退出状态、上下文或模式难辨。单列宿主缺少的提示。试样无需调用在线模型或读取真实会话。 |
| 显示与恢复 | 按[路径矩阵](DISPLAY.zh-CN.md#验证矩阵)，在具备能力的测试宿主对比自动模式与仅对单次进程生效的 [`PI_TRUE_COLOR=1` 和 `0`](https://github.com/earendil-works/pi/blob/6549fef836a13f6e9e8a073761c809616e5dd19a/packages/coding-agent/docs/terminal-setup.md#override-detected-capabilities)。试底色错配、缺一份主题和重载损坏文件。 | Pi 自行将 RGB 近似到 256 色，和 Neovim 的索引分开验证。若线索合并，退到验证过的固定组合或恢复原主题。低于 256 色暂不承诺支持。 |

记录 Pi 版本、schema 版本、终端颜色、模式、通知路径和恢复结果。最低兼容版本、其他外观通知路径和可选包分发仍待确认。
