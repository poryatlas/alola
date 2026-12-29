# Alola design

**English** · [简体中文](DESIGN.zh-CN.md)

[Overview](../README.md) · [Palette](PALETTE.md) · [Roadmap](ROADMAP.md)

When you edit Lua in Neovim and review the same change in T3 Code or Pi Coding Agent, you should be able to spot the added line and find keyboard focus in both Sun (light) and Moon (dark).

**Alola is a design study.** You can review the documentation, emblems and color samples. There is no installable theme.

## What carries across tools

The name recalls the Alola region in *Pokémon Sun and Moon*. A five-color folding fan identifies both [Sun](../assets/fan-sun.svg) and [Moon](../assets/fan-moon.svg). The two dancers take turns on the same stage at a hillside dye studio. Keep the figures and print texture in the landscape. The code sits on a flat background. See the [artwork credits](credits.md).

The [Sun palette](../palette/sun.json) and [Moon palette](../palette/moon.json) give the same roles different values. Functions stay blue, strings teal, keywords plum and numbers amber. Focus moves from vermilion to pale blue. Preserve the host's `+` and `−` signs, warning symbols and status labels so color alone never has to explain a change or failure.

Compare `ink` on `canvas` in both samples, then check the comment in the [Lua example](PALETTE.md) using `muted` on `row`. Aim for at least 7∶1 for body text and 4.5∶1 for syntax, comments, secondary text and diff text on their actual backgrounds. Recheck selections, search hits, overlays and reduced terminal colors in each client.

## One repository, independent themes

Keeping the palettes together lets us review a role change across all three tools. Each tool still needs its own mapping and loading tests. The following layout and behavior are planned.

| Target | Output and appearance selection | Example mapping |
| --- | --- | --- |
| Neovim | Put `colors/` and `lua/alola/` at the root so Neovim can [load the plugin directly](https://neovim.io/doc/user/syntax/#%3Acolorscheme). On load, `alola` reads [`background`](https://neovim.io/doc/user/options/#%27background%27). `light` selects Sun and `dark` selects Moon. Offer `alola-sun` and `alola-moon` as fixed choices. | Map `fn` to `Function`. |
| T3 Code | Generate one theme in `ports/t3code/` for web and desktop only. Start with `canvas` and `accent`, override individual roles with `colors` and define the other appearance in `variants.light` or `variants.dark`. | Use `codeBackground` and `codeForeground` for the block. The theme guide exposes no separate function color. |
| Pi Coding Agent | Generate two [JSON themes](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/themes.md) in `ports/pi/`. Allow either name alone or the light/dark pair `alola-sun/alola-moon`. If the terminal cannot signal changes reliably, use a fixed choice. | Map `fn` to `syntaxFunction`. |

## Changing a color

When `fn` changes, regenerate the affected files from both palettes and compare the `theme` function in the Lua example in both appearances. If a required role is missing or an output fails validation, keep the last valid files. Document each client-specific adjustment with its reason and a case that reproduces it. Revisit the mapping when the host adds a role.

Commit generated files with their inputs so users can install one target without a generator or the other tools. Activation must be explicit. Leave Azalea's defaults and terminal settings alone. If a theme fails to load, restore the previous selection or a built-in theme, remove only that target's Alola files and reopen the client to verify recovery.
