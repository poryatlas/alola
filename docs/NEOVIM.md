# Alola for Neovim · Standalone plugin

**English** · [简体中文](NEOVIM.zh-CN.md)

[Design](DESIGN.md) · [Palette and Lua example](PALETTE.md) · [Terminal profiles](TERMINAL.md) · [Roadmap](ROADMAP.md)

**Try the [standalone plugin](../README.md) from this checkout.** In the [paired studies](../README.md), find the current `theme` match, select the call and pick a completion. Each step should be clear in Sun (indigo on warm paper) and Moon (ivory on gray indigo). When the menu closes, the line number and a quiet tint should be enough to find the code again.

## Choosing and leaving a theme

Start with the [clean session](../README.md) and the [same Lua file](../examples/theme.lua) as the gallery. To try it in a running editor, start Neovim in the repository root and run `:lua vim.opt.rtp:prepend(vim.fn.getcwd())` after startup. The active theme stays in place until you choose a [colorscheme](https://neovim.io/doc/user/syntax/#%3Acolorscheme).

For a persistent installation, add this checkout as a local plugin or place it at `site/pack/themes/start/alola` under the directory printed by `:echo stdpath('data')`. Keep [colors/](../colors/) and [lua/alola/](../lua/alola/) together. Select a theme in your configuration only if you want it on startup. No build, `setup()` or plugin dependencies are required.

| Choice | First load and subsequent changes |
| --- | --- |
| `:colorscheme alola` | Read [`background`](https://neovim.io/doc/user/options/#%27background%27) on each load. `light` selects Sun and `dark` selects Moon. Neovim reloads the scheme on change. |
| `:colorscheme alola-sun` or `:colorscheme alola-moon` | Always paint `Normal` and the other groups from the named palette, even on reload. Leave `background` untouched. |
| Resume automatic selection | Select `alola` again to follow the current option. No separate system watcher. |

Keep the exact entry name in `g:colors_name`. Forcing the option back on reload can [make Neovim drop that name](https://github.com/neovim/neovim/blob/v0.13.0/src/nvim/optionstr.c#L553-L573). Plugins reading `background` may disagree with a fixed palette. Choose a matching option before loading if needed.

Record `:colorscheme` and `:set background?` first. To leave, restore any option you changed and select the previous scheme. If loading fails, use `:colorscheme default`. A highlight reset discards one-off edits, so reapply overrides on [`ColorScheme`](https://neovim.io/doc/user/autocmd/#ColorScheme). Remove any startup selection before uninstalling and verify the original appearance after restart.

## Optional filetype seal

The seal is off by default. To try it with the native status line, set the flag before selecting the theme.

```lua
vim.g.alola_seal = true
vim.cmd.colorscheme("alola")
```

The [seal module](../lua/alola/seal.lua) sets the filename in bold italic and places an ivory-on-vermilion label such as `LUA` beside it. Neovim keeps its read-only and modified flags, diagnostics and ruler. The stamp hides below 48 columns, in special buffers and for empty filetypes or names wider than 8 cells. Custom global formats and window-local overrides keep their own layout.

Set `vim.g.alola_seal` to `false` and reload, or switch to another theme. The native format returns only if Alola still owns the status line. Custom status lines can use the `AlolaFilename` and `AlolaSeal` highlight groups directly.

## What the reader sees

Pairs use **foreground / background** from the existing [20 roles](PALETTE.md).

| Task | [Native groups](https://neovim.io/doc/user/syntax/#highlight-groups) |
| --- | --- |
| Follow the cursor | `Normal` and `NormalNC` use `ink / canvas`. `LineNr` uses `muted`. Give `CursorLine` only `row` and `CursorLineNr` bold `accent`. Reserve `line` for decoration such as `WinSeparator`. |
| Select text | `Visual` and `VisualNOS` use `canvas / ink`. Explicit colors sacrifice syntax hues inside the selection to keep comments legible. |
| Find the next match | `Search` uses underlined `ink / hit`. `CurSearch` and `IncSearch` use bold, underlined `canvas / accent`. Check the current hit after moving with `n` and `N`. |
| Choose a completion | `Pmenu` uses `ink / panel`, `PmenuMatch` bold `fn`. Give `PmenuSel`, `PmenuKindSel`, `PmenuExtraSel` and `PmenuMatchSel` bold `canvas / ink`. Mark matched letters with an underline on the selected row. |
| Read a popup or switch splits | `NormalFloat` uses `ink / panel`, `FloatBorder` uses `muted / panel`, `FloatTitle` uses bold italic `ink`. `StatusLine` uses regular `ink / panel` and `StatusLineNC` uses `muted / canvas`. |
| Review a patch or [split diff](https://neovim.io/doc/user/diff/) | `Added` and `DiffAdd` use `add / plus`. `Removed` and `DiffDelete` use `remove / minus`. Preserve patch signs. In splits, `DiffDelete` marks filler. Give `DiffChange` a `panel` background, `DiffText` bold underlined `ink / row` and `DiffTextAdd` bold underlined `add / plus` when emitted. |

### When highlights overlap

- **Syntax.** Follow the [five inks](DESIGN.md#five-inks-and-a-title). [Tree-sitter](https://neovim.io/doc/user/treesitter/#treesitter-highlight-groups) uses bold italic `ink` for `@function` and `@function.method`, and `fn` for calls and `@keyword.function`. Returns and exceptions use italic `flow`. Conditions and loops get bold `number`, parameters and operators regular `number`. Members and properties use `field`. With basic syntax, `Function`, `Keyword` and `String` use `fn`, `keyword` and `str`, with fewer distinctions.
- **Language servers.** [Semantic tokens](https://neovim.io/doc/user/lsp/#lsp-semantic-highlight) may override syntax. Function and method tokens use `fn` unless marked `declaration` or `definition`, which take the title style. Properties use `field` and parameters use `number`. `@lsp.mod.deprecated` adds only a strikethrough. Use `:Inspect` to trace overrides. Leave [priorities](https://neovim.io/doc/user/lua/#vim.hl.priorities), parsers and servers under user control.
- **Diagnostics.** Map [`DiagnosticError`, `DiagnosticWarn`, `DiagnosticInfo`, `DiagnosticHint`](https://neovim.io/doc/user/diagnostic/#diagnostic-highlights) to `remove`, `number`, `fn`, `str` respectively. Keep signs, virtual text and floating messages linked to severity. Give `DiagnosticUnderline*` only an undercurl and matching `sp`. Preserve labels or signs where enabled.
- **Conflicts.** Select a search hit on a changed line with a warning. Check the rendered text, then exit Visual mode and clear search highlighting. The match and diagnostic should reappear in turn. Group definitions alone cannot confirm this.

## Optional hosts

Alola loads independently. Users control plugins, `termguicolors`, `cursorline`, `hlsearch`, `incsearch`, blending, borders, signs and status line content.

- **Azalea.nvim.** [lazy.nvim](https://github.com/poryatlas/azalea.nvim/blob/1f80ebcd6a08d7d291711929c9502b2453bbfafe/lua/azalea/lazy.lua#L77-L90) can [reset `runtimepath`](https://lazy.folke.io/configuration). After startup, verify that Neovim finds the trial copy's `colors/alola.lua` first. Select it for this session only. Preserve [`catppuccin-mocha` and the `default` fallback](https://github.com/poryatlas/azalea.nvim/blob/1f80ebcd6a08d7d291711929c9502b2453bbfafe/docs/PRD.md#L94-L95). Check `mini.statusline` progress without overriding its groups.
- **Devon.nvim.** Respect [Devon's defaults](https://github.com/poryatlas/devon.nvim/blob/4cf867648d1e94c5e165c9962f5eead3babe3e5f/lua/devon/theme.lua#L26-L47) and [Azalea's links](https://github.com/poryatlas/azalea.nvim/blob/1f80ebcd6a08d7d291711929c9502b2453bbfafe/lua/azalea/ui/theme.lua#L8-L20). Test active borders, titles and filter matches before and after a switch. Leave `Devon*` to the host.
- **Blink.** The [pinned menu](https://github.com/saghen/blink.cmp/blob/78336bc89ee5365633bcf754d93df01678b5c08f/lua/blink/cmp/config/completion/menu.lua#L59-L91) draws kind icons at higher priority than its background. In the attached grid, the selected label and icon both took `PmenuSel` colors. A function icon on the next row kept its own blue. Leave `BlinkCmpMenuSelection` to Blink. The [alternative](../assets/neovim/blink-sun.svg) is worth revisiting only if an icon keeps its blue on the selected row.

## Implementation and checks

The [generator](../scripts/generate-neovim.mjs) validates both JSON palettes and writes a [Lua module](../lua/alola/palette.lua) containing RGB values and [256-color indices](DISPLAY.md). The three entries share a [loader](../lua/alola/init.lua). It prepares the groups before `:highlight clear`, sets `Normal` first, then defines attributes or links in namespace 0 and sets the name last. The optional seal checks `g:colors_name` on `ColorScheme`. A failed switch that leaves Alola active keeps the seal. The listener removes itself when the seal is disabled on reload, another theme takes over or the status line has been replaced.

- **Headless.** [Switching tests](../scripts/test-neovim.lua) passed on Neovim 0.12.0, 0.12.7 and 0.13.0. They check automatic and fixed loads, one `ColorScheme` event per load, RGB and indexed attributes, invalid palette handling and switching back to `quiet`.
- **Attached grid.** On those three versions, an isolated Azalea session started in `catppuccin-mocha`. Devon’s popup title and status message appeared, its host links resolved in both appearances and the original theme and non-RGB `default` fallback were recoverable. The Blink trial used supplied candidates with ASCII and glyph layouts, including standalone loads before and after Alola. Cell colors were checked. Glyph coverage depends on the font.
- **Installation.** In an isolated Neovim 0.13.0 data directory the native package was discoverable without activating it. After selecting Moon, switching to `default` and removing the package, a fresh session no longer found Alola.
- **Terminal.** See [live screen checks](DISPLAY.md). Try the sample with your own font. If `theme` looks like ordinary text, use `:Inspect`. In the test setup, `:lua vim.treesitter.start()` in the Lua buffer enabled captures on both the definition and call.

## Contrast and remaining work

| Opaque pair | Sun | Moon |
| --- | --- | --- |
| Body, inverted selection or selected native completion | 11.36∶1 | 10.16∶1 |
| Ordinary search hit | 10.13∶1 | 7.45∶1 |
| Current hit | 5.34∶1 | 7.42∶1 |
| `muted` on `row` | 4.88∶1 | 4.77∶1 |
| Filetype seal | 4.89∶1 | 4.85∶1 |

`muted` on `line` reaches only 3.03∶1 in Sun and 2.10∶1 in Moon. Keep `line` decorative. Target 7∶1 for body text and 4.5∶1 for other text.

The plugin targets Neovim 0.12+ with RGB or a standard xterm-256 palette. Check selection over a diagnostic and a search hit in a split diff, bilingual text, live language servers and SSH before release. Broader reader trials and CI remain open.
