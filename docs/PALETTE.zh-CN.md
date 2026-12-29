# Alola 配色说明

[English](PALETTE.md) · **简体中文** · [设计说明](DESIGN.zh-CN.md)

[Sun](../palette/sun.json) 和 [Moon](../palette/moon.json) 使用相同的 15 个颜色角色，均以六位十六进制表示 sRGB 色值。具体色值以 JSON 文件为准，本页说明它们各自的用途。这两份草案不能直接作为客户端配置安装。

| 颜色角色 | 用途 |
| --- | --- |
| `canvas`、`panel`、`row` | 主背景、补全菜单等浮层、当前行。 |
| `ink`、`muted` | 正文，以及注释、时间等次要信息。 |
| `accent` | 键盘焦点、当前模式、主要控件。用作控件底色时可配 `canvas` 色文字。 |
| `keyword`、`fn`、`str`、`number` | 在客户端允许时分别标识关键字、函数、字符串和数字。 |
| `add` 配 `plus`、`remove` 配 `minus` | 差异行的文字与底色。保留 + 和 − 标记，便于在颜色失真时辨认。 |
| `line` | 装饰分隔线。表示焦点或选区时应另加可辨识的提示。 |

## 对比两种外观

下方的试色图由两份色表生成。[项目首页](../README.zh-CN.md)可以逐项展开 Neovim 场景。代码块的高亮由 Markdown 阅读器决定。

<p align="center">
  <img src="../assets/sample-sun.svg" width="388" alt="Sun · 同一段 Lua 和一行改动的配色">
  <img src="../assets/sample-moon.svg" width="388" alt="Moon · 同一段 Lua 和一行改动的配色">
</p>

| 角色 | [Sun](../palette/sun.json) | [Moon](../palette/moon.json) |
| --- | --- | --- |
| 背景 | `#FAF7EF` | `#0A1F30` |
| 正文 | `#112F47` | `#FBECD3` |
| 焦点 | `#A83820` | `#A8C4FF` |

```lua
-- Read the editor's appearance
local function theme(bg)
  if bg == "dark" then return "alola-moon" end
  return "alola-sun"
end
local name = theme(vim.o.background)
```

```diff
-local name = theme("dark")
+local name = theme(vim.o.background)
```

先看注释在主背景和当前行上是否都清晰。再看能否分辨函数 `theme` 和它的参数、字符串和关键字。遮住颜色后，能否靠符号认出删除行？等有客户端实现后，再在浮窗和终端中复查，并记录客户端无法控制的颜色角色。

## 对比度目标

正文与实际背景的对比度目标为至少 7∶1，次要文字、语法和增删行文字至少 4.5∶1。将 sRGB 各通道缩放到 0–1。若 `c ≤ 0.04045`，用 `c / 12.92` 转为线性值，否则用 `((c + 0.055) / 1.055) ^ 2.4`。相对亮度为 `L = 0.2126 R + 0.7152 G + 0.0722 B`。将较亮和较暗的亮度各加 0.05，再用前者除以后者。

| 组合 | Sun | Moon |
| --- | --- | --- |
| 正文与主背景 | 12.89∶1 | 14.41∶1 |
| 次要文字与当前行 | 4.82∶1 | 5.90∶1 |
| 新增行 | 5.68∶1 | 7.51∶1 |
| 删除行 | 5.95∶1 | 6.35∶1 |

上表使用不透明色值计算。发布前还需在真实终端底色、选区和 256 色环境下复查。[Neovim 提案](NEOVIM.zh-CN.md)列出了搜索和诊断的映射。工具状态和终端 ANSI 色仍待设计。
