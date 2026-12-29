# Reading the Alola palettes

**English** · [简体中文](PALETTE.zh-CN.md) · [Design](DESIGN.md)

[Sun](../palette/sun.json) and [Moon](../palette/moon.json) are draft sRGB color sets. Each file defines the same 15 roles as six-digit hex values. The JSON files are the source of the values. This guide defines their intended use. Neither file is a client configuration.

| Roles | Use |
| --- | --- |
| `canvas`, `panel`, `row` | Main surface, a raised area such as a completion menu, and the current row. |
| `ink`, `muted` | Body text and secondary information such as comments or timestamps. |
| `accent` | Keyboard focus, an active mode or a primary control. Pair a filled control with `canvas` text. |
| `keyword`, `fn`, `str`, `number` | Keywords, functions, strings and numeric literals where the host exposes those roles. |
| `add` on `plus`, `remove` on `minus` | Diff text and its background. Keep literal + and − markers so meaning survives color loss. |
| `line` | Decorative separators. Use an additional cue for focus or selection. |

## Compare both appearances

Both studies below use the palette files. Open the [README](../README.md) to compare individual Neovim scenes. Your Markdown viewer colors the code blocks.

<p align="center">
  <img src="../assets/sample-sun.svg" width="388" alt="Sun · Lua and a one-line diff">
  <img src="../assets/sample-moon.svg" width="388" alt="Moon · Lua and a one-line diff">
</p>

| Role | [Sun](../palette/sun.json) | [Moon](../palette/moon.json) |
| --- | --- | --- |
| Background | `#FAF7EF` | `#0A1F30` |
| Text | `#112F47` | `#FBECD3` |
| Focus | `#A83820` | `#A8C4FF` |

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

Check the comment against the canvas and the current row. Can you distinguish `theme` from its argument and a string from a keyword? Can you identify the removed line from its sign? Repeat the exercise in a floating window and in a terminal once those clients are available. Record any roles the client cannot control.

## Contrast targets

For this design, aim for at least 7∶1 for body text and 4.5∶1 for secondary text, syntax and diff text against their actual surfaces. For each sRGB component scaled to 0–1, use `c / 12.92` if `c ≤ 0.04045`, otherwise `((c + 0.055) / 1.055) ^ 2.4`. Combine linear components as `L = 0.2126 R + 0.7152 G + 0.0722 B`. Divide the lighter luminance plus 0.05 by the darker luminance plus 0.05.

| Pair | Sun | Moon |
| --- | --- | --- |
| Body on canvas | 12.89∶1 | 14.41∶1 |
| Muted on current row | 4.82∶1 | 5.90∶1 |
| Added line | 5.68∶1 | 7.51∶1 |
| Removed line | 5.95∶1 | 6.35∶1 |

These calculations assume opaque fills. Recheck real terminal backgrounds, selections and 256-color fallbacks before release. The [Neovim proposal](NEOVIM.md) covers search and diagnostics. Tool states and terminal ANSI mappings remain open.
