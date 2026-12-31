# Alola 配色说明

[English](PALETTE.md) · **简体中文** · [设计说明](DESIGN.zh-CN.md)

[Sun](../palette/sun.json) 和 [Moon](../palette/moon.json) 各定义相同的 20 个角色，以六位十六进制表示 sRGB 色值。插件、[终端与 Pi 配色](../scripts/generate-ports.mjs)和试样都从这两份 JSON 生成。配色取舍见[美术准则](DESIGN.zh-CN.md#美术准则)。

## 暖意从哪里来

看看 `theme(bg)` 中参数 `bg` 的笔画，再看看字周围的空白。Sun 的米灰纸底给整页带来暖意。Moon 的暖色集中在象牙白的笔画上。即使色值相同，字号缩小或窗格变宽也会改变这种平衡。

<p align="center">
  <img src="../assets/sample-sun.svg" width="388" alt="Sun · 同一段 Lua 和一行改动的配色">
  <img src="../assets/sample-moon.svg" width="388" alt="Moon · 同一段 Lua 和一行改动的配色">
</p>

试样右上角的五色从左到右依次对应 `return`、`local`、`if`、`"dark"` 和 `function`。色块用的是小字在纸面上实际使用的颜色，扇面保留原画的染色。程序按语义分配颜色，同一片扇色可以用不同字重区分用途。

## 颜色角色

下表用途描述当前插件。[试读](ROADMAP.zh-CN.md)时固定色值，对照每个角色出现的频率和占据的版面。[ANSI 色槽](TERMINAL.zh-CN.md)、[Neovim 捕获试验](NEOVIM.zh-CN.md#跨语言试读)与 [Pi 字段](PI.zh-CN.md)分别记录在各自指南里。宿主特有的回退不增加色表角色。

| 角色 | Sun | Moon | 用途 |
| --- | --- | --- | --- |
| `canvas` | `#EEE9DF` | `#313B49` | 米灰纸 / 灰靛底 |
| `panel` | `#E0E2DB` | `#273545` | 菜单和活动状态栏 |
| `row` | `#F0DECC` | `#414D5D` | 当前行 |
| `ink` | `#0F2F4B` | `#FFF1D8` | 正文、定义题字、补全选中项底色 |
| `muted` | `#45646A` | `#C6C1B1` | 注释和次要文字 |
| `accent` | `#A83820` | `#B2D5F7` | 活动行号、当前搜索命中底色 |
| `hit` | `#F7DAA0` | `#554D42` | 其他命中底色，配带下划线的 `ink` |
| `flow` | `#B13115` | `#FFADA1` | 返回和异常 |
| `keyword` | `#A42654` | `#D8BAF0` | `local` 等普通关键字 |
| `number` | `#835603` | `#FFCF75` | 数字、条件、参数声明和运算符 |
| `str` | `#006B58` | `#75D6BE` | 字符串 |
| `fn` | `#145C96` | `#98CEFD` | 函数调用和函数关键字 |
| `field` | `#68418E` | `#B3CBD6` | 属性和成员名 |
| `seal` | `#B8422C` | `#B9422C` | 文件类型朱印底色 |
| `paper` | `#FFF1D8` | `#FFF1D8` | 朱印内的字色 |
| `add` | `#256842` | `#94D7A2` | `plus` 上的新增文字 |
| `plus` | `#D6E8DA` | `#274847` | 新增底色，保留 `+` |
| `remove` | `#A12B3A` | `#FFA79D` | `minus` 上的删除文字 |
| `minus` | `#F6DBD2` | `#503843` | 删除底色，保留 `−` |
| `line` | `#A6B6B1` | `#718697` | 只作装饰分隔线 |

判断配色请以上方试样为准。下方代码块的高亮由 Markdown 阅读器决定。

```lua
-- Follow the editor background
local function theme(bg)
  if bg == "dark" then
    return "alola-moon"
  end
  return "alola-sun"
end

local name = theme(vim.o.background)
```

```diff
-local name = theme("dark")
+local name = theme(vim.o.background)
```

先看注释在主背景和当前行上是否都清晰。再看能否分辨函数 `theme` 和它的参数、字符串和关键字。遮住颜色后，能否靠符号认出删除行？在浮窗和运行 Neovim 的终端中复查，并记录客户端无法控制的颜色角色。

## 对比度目标

正文与实际背景的对比度目标为至少 7∶1，次要文字、语法和增删行文字至少 4.5∶1。将 sRGB 各通道缩放到 0–1。若 `c ≤ 0.04045`，用 `c / 12.92` 转为线性值，否则用 `((c + 0.055) / 1.055) ^ 2.4`。相对亮度为 `L = 0.2126 R + 0.7152 G + 0.0722 B`。将较亮和较暗的亮度各加 0.05，再用前者除以后者。

| 组合 | Sun | Moon |
| --- | --- | --- |
| 正文与主背景 | 11.36∶1 | 10.16∶1 |
| 次要文字与当前行 | 4.88∶1 | 4.77∶1 |
| 新增行 | 5.23∶1 | 5.94∶1 |
| 删除行 | 5.47∶1 | 5.67∶1 |

上表使用不透明色值计算。[Neovim 指南](NEOVIM.zh-CN.md)列出了搜索和诊断的映射。可以对照[共用的 ANSI 配色](TERMINAL.zh-CN.md)和[终端模拟器的实测结果](DISPLAY.zh-CN.md)。请在实际运行的客户端里复查文字和叠加高亮。
