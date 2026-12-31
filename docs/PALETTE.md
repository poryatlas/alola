# Reading the Alola palettes

**English** · [简体中文](PALETTE.zh-CN.md) · [Design](DESIGN.md)

[Sun](../palette/sun.json) and [Moon](../palette/moon.json) define the same 20 roles as six-digit sRGB hex values. The plugin, [terminal and Pi files](../scripts/generate-ports.mjs) and illustrations use these JSON files as their source. See the [art guidelines](DESIGN.md#art-guidelines) for the reasoning behind them.

## Where the warmth comes from

Look at the parameter `bg` in `theme(bg)` and the space around them. In Sun, the warm gray background gives the whole page a warm cast. In Moon, the warmth is concentrated in the ivory strokes. A smaller font or a wider pane can change that balance even with the same colors.

<p align="center">
  <img src="../assets/sample-sun.svg" width="388" alt="Sun · Lua and a one-line diff">
  <img src="../assets/sample-moon.svg" width="388" alt="Moon · Lua and a one-line diff">
</p>

The five swatches follow `return`, `local`, `if`, `"dark"` and `function` from left to right. They show the inks adjusted for small type on paper. The fans retain the original dyes. Weight can distinguish two uses of the same ink.

## Color roles

These uses describe the current plugin. Hold the values fixed for the [reading trials](ROADMAP.md). Compare how often a role appears and how much of the page it covers. Record [ANSI slots](TERMINAL.md), [Neovim capture experiments](NEOVIM.md#cross-language-reading-trial) and [Pi tokens](PI.md) in their own guides. A host-specific fallback does not add a palette role.

| Role | Sun | Moon | Use |
| --- | --- | --- | --- |
| `canvas` | `#EEE9DF` | `#313B49` | Warm paper / gray indigo |
| `panel` | `#E0E2DB` | `#273545` | Menus and active status line |
| `row` | `#F0DECC` | `#414D5D` | Current line |
| `ink` | `#0F2F4B` | `#FFF1D8` | Body, definition titles and menu selection fill |
| `muted` | `#45646A` | `#C6C1B1` | Comments and secondary text |
| `accent` | `#A83820` | `#B2D5F7` | Active line number and current match fill |
| `hit` | `#F7DAA0` | `#554D42` | Other matches, with underlined `ink` |
| `flow` | `#B13115` | `#FFADA1` | Returns and exceptions |
| `keyword` | `#A42654` | `#D8BAF0` | General keywords such as `local` |
| `number` | `#835603` | `#FFCF75` | Numbers, conditions, parameter declarations and operators |
| `str` | `#006B58` | `#75D6BE` | Strings |
| `fn` | `#145C96` | `#98CEFD` | Calls and function keywords |
| `field` | `#68418E` | `#B3CBD6` | Properties and member names |
| `seal` | `#B8422C` | `#B9422C` | Filetype stamp fill |
| `paper` | `#FFF1D8` | `#FFF1D8` | Lettering on the stamp |
| `add` | `#256842` | `#94D7A2` | Added text on `plus` |
| `plus` | `#D6E8DA` | `#274847` | Addition fill, keep the `+` |
| `remove` | `#A12B3A` | `#FFA79D` | Deleted text on `minus` |
| `minus` | `#F6DBD2` | `#503843` | Deletion fill, keep the `−` |
| `line` | `#A6B6B1` | `#718697` | Decorative separators only |

Use the studies above to judge color. Your Markdown viewer chooses the highlighting for the example below.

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

Check the comment against the canvas and the current row. Can you distinguish `theme` from its argument and a string from a keyword? Can you identify the removed line from its sign? Repeat the exercise in a floating window and in the terminal running Neovim. Record any roles the client cannot control.

## Contrast targets

For this design, aim for at least 7∶1 for body text and 4.5∶1 for secondary text, syntax and diff text against their actual surfaces. For each sRGB component scaled to 0–1, use `c / 12.92` if `c ≤ 0.04045`, otherwise `((c + 0.055) / 1.055) ^ 2.4`. Combine linear components as `L = 0.2126 R + 0.7152 G + 0.0722 B`. Divide the lighter luminance plus 0.05 by the darker luminance plus 0.05.

| Pair | Sun | Moon |
| --- | --- | --- |
| Body on canvas | 11.36∶1 | 10.16∶1 |
| Muted on current row | 4.88∶1 | 4.77∶1 |
| Added line | 5.23∶1 | 5.94∶1 |
| Removed line | 5.47∶1 | 5.67∶1 |

These calculations assume opaque fills. The [Neovim guide](NEOVIM.md) covers search and diagnostics. Compare the [shared ANSI colors](TERMINAL.md) with [measurements from terminal emulators](DISPLAY.md). Check actual text and overlapping highlights in the running client.
