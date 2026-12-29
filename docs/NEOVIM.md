# Alola for Neovim · v0.1 proposal

**English** · [简体中文](NEOVIM.zh-CN.md)

[Design](DESIGN.md) · [Palette and Lua example](PALETTE.md) · [Roadmap](ROADMAP.md)

**For review. No plugin is available yet.** In the Lua example, find the current `theme` match, select the call and pick a completion. Each step should be clear in Sun (indigo on warm paper) and Moon (ivory on deep indigo). Keep the five-color fan in the artwork and the code background flat.

## Choosing and leaving a theme

Installation would leave the active theme alone. The proposed [colorscheme](https://neovim.io/doc/user/syntax/#%3Acolorscheme) commands require a future plugin.

| Choice | First load and subsequent changes |
| --- | --- |
| `:colorscheme alola` | Read [`background`](https://neovim.io/doc/user/options/#%27background%27) on each load. `light` selects Sun and `dark` selects Moon. Neovim reloads the scheme on change. |
| `:colorscheme alola-sun` or `:colorscheme alola-moon` | Always paint `Normal` and the other groups from the named palette, even on reload. Leave `background` untouched. |
| Resume automatic selection | Select `alola` again to follow the current option. No separate system watcher. |

Keep the exact entry name in `g:colors_name`. Forcing the option back on reload can [make Neovim drop that name](https://github.com/neovim/neovim/blob/v0.13.0/src/nvim/optionstr.c#L553-L573). Plugins reading `background` may disagree with a fixed palette. Choose a matching option before loading if needed.

Record `:colorscheme` and `:set background?` first. To leave, restore any option you changed and select the previous scheme. If loading fails, use `:colorscheme default`. A highlight reset discards one-off edits, so reapply overrides on [`ColorScheme`](https://neovim.io/doc/user/autocmd/#ColorScheme). Remove any startup selection before uninstalling and verify the original appearance after restart.

## What the reader sees

Pairs use **foreground / background** from the existing [15 roles](PALETTE.md).

| Task | Proposed [native groups](https://neovim.io/doc/user/syntax/#highlight-groups) |
| --- | --- |
| Follow the cursor | `Normal` and `NormalNC` use `ink / canvas`. `LineNr` uses `muted`. Give `CursorLine` only `row` and `CursorLineNr` bold `accent`. Reserve `line` for decoration such as `WinSeparator`. |
| Select text | `Visual` and `VisualNOS` use `canvas / ink`. Explicit colors sacrifice syntax hues inside the selection to keep comments legible. |
| Find the next match | `Search` uses `canvas / number`. `CurSearch` and `IncSearch` use bold, underlined `canvas / accent`. Check the current hit after moving with `n` and `N`. |
| Choose a completion | `Pmenu` uses `ink / panel`, `PmenuMatch` bold `fn`. Give `PmenuSel`, `PmenuKindSel`, `PmenuExtraSel` and `PmenuMatchSel` bold `canvas / accent`. Mark matched letters with an underline on the selected row. |
| Read a popup or switch splits | `NormalFloat` uses `ink / panel`, `FloatBorder` uses `muted / panel`, `FloatTitle` uses bold `accent`. `StatusLine` uses bold `ink / panel` and `StatusLineNC` uses `muted / canvas`. |
| Review a patch or [split diff](https://neovim.io/doc/user/diff/) | `Added` and `DiffAdd` use `add / plus`. `Removed` and `DiffDelete` use `remove / minus`. Preserve patch signs. In splits, `DiffDelete` marks filler. Give `DiffChange` a `panel` background, `DiffText` bold underlined `ink / row` and `DiffTextAdd` bold underlined `add / plus` when emitted. |

### When highlights overlap

- **Syntax.** Use `Comment → muted`, `Identifier → ink`, `Statement → keyword`, `Keyword → keyword`, `Function → fn`, `String → str`, `Number → number`. Link [Tree-sitter](https://neovim.io/doc/user/treesitter/#treesitter-highlight-groups) captures to those groups. Cover `@function`, `@function.call`, `@function.method` and `@function.method.call`. Keep `@keyword.function` with keywords. Unclassified text retains the body color.
- **Language servers.** [Semantic tokens](https://neovim.io/doc/user/lsp/#lsp-semantic-highlight) can overlay Tree-sitter. Link `@lsp.type.function` and `@lsp.type.method` to `Function`. Keep modifiers such as `@lsp.mod.deprecated` style-only. Use `:Inspect` to trace filetype overrides. Leave [priorities](https://neovim.io/doc/user/lua/#vim.hl.priorities), parsers and servers under user control.
- **Diagnostics.** Map [`DiagnosticError`, `DiagnosticWarn`, `DiagnosticInfo`, `DiagnosticHint`](https://neovim.io/doc/user/diagnostic/#diagnostic-highlights) to `remove`, `number`, `fn`, `str` respectively. Keep signs, virtual text and floating messages linked to severity. Give `DiagnosticUnderline*` only an undercurl and matching `sp`. Preserve labels or signs where enabled.
- **Conflicts.** Select a search hit on a changed line with a warning. Check the rendered text, then exit Visual mode and clear search highlighting. The match and diagnostic should reappear in turn. Group definitions alone cannot confirm this.

## Optional hosts

Alola would load independently. Users control plugins, `termguicolors`, `cursorline`, `hlsearch`, `incsearch`, blending, borders, signs and status line content.

- **Azalea.nvim.** [lazy.nvim](https://github.com/poryatlas/azalea.nvim/blob/1f80ebcd6a08d7d291711929c9502b2453bbfafe/lua/azalea/lazy.lua#L77-L90) can [reset `runtimepath`](https://lazy.folke.io/configuration). After startup, verify that Neovim finds the trial copy's `colors/alola.lua` first. Select it for this session only. Preserve [`catppuccin-mocha` and the `default` fallback](https://github.com/poryatlas/azalea.nvim/blob/1f80ebcd6a08d7d291711929c9502b2453bbfafe/docs/PRD.md#L94-L95). Check `mini.statusline` progress without overriding its groups.
- **Devon.nvim.** Respect [Devon's defaults](https://github.com/poryatlas/devon.nvim/blob/4cf867648d1e94c5e165c9962f5eead3babe3e5f/lua/devon/theme.lua#L26-L47) and [Azalea's links](https://github.com/poryatlas/azalea.nvim/blob/1f80ebcd6a08d7d291711929c9502b2453bbfafe/lua/azalea/ui/theme.lua#L8-L20). Test active borders, titles and filter matches before and after a switch. Leave `Devon*` to the host.
- **Blink.** The [pinned menu](https://github.com/saghen/blink.cmp/blob/78336bc89ee5365633bcf754d93df01678b5c08f/lua/blink/cmp/config/completion/menu.lua#L59-L91) gives kind icons priority 20000 over the selected row's 10000. A surviving `fn` icon on `accent` measures just 1.03∶1 in Sun and 1.04∶1 in Moon. Give only `BlinkCmpMenuSelection` bold, underlined `ink / row`. Test both `ascii` and `glyph`, with Blink loaded before and after Alola. Leave menu options intact.

## Proposed delivery

1. **Generate the palette.** Use [Sun](../palette/sun.json) and [Moon](../palette/moon.json) as the sole inputs to a checked-in `lua/alola/palette.lua`. Reject invalid roles before writing. Regeneration must leave no diff.
2. **Load the scheme.** Three entry files in root `colors/` share one Lua loader. Abort on missing data before `:highlight clear`. Use [`nvim_set_hl`](https://neovim.io/doc/user/api/#nvim_set_hl%28%29) in namespace 0 for `Normal` first, then the remaining groups. Define each as attributes or a link. Set the name last. No runtime JSON, generator, `setup()`, nested theme loads or reload hooks.
3. **Test headlessly.** Run light → dark → light, both fixed names against the opposite option, repeated loads, fixed → automatic and exit to another scheme. Assert the exact name, option, resolved colors and one `ColorScheme` event per load. A later background change must leave the other scheme in control.
4. **Review real screens.** Repeat the Lua example, bilingual diagnostics, completion and diff in both appearances locally and over SSH. Check native and optional hosts separately. Record versions, screenshots, terminal capabilities and failures, including 256 colors and terminals without undercurl.

## Offline evidence and open choices

In clean headless Neovim 0.12.0, 0.12.7 and 0.13.0, changing `background` reloaded `quiet` once. Setting dark after `morning` left a light `Normal` and no scheme name. Giving `Normal` opposite colors directly preserved the option and name. On 0.12.0 and 0.13.0, Vim syntax left `theme` unclassified while Tree-sitter captured its definition and call.

| Opaque pair | Sun | Moon |
| --- | --- | --- |
| Body or inverted selection | 12.89∶1 | 14.41∶1 |
| Ordinary search hit | 6.13∶1 | 10.10∶1 |
| Current hit or native menu selection | 6.03∶1 | 9.59∶1 |
| `muted` on `row` | 4.82∶1 | 5.90∶1 |

Sun's `muted` on `line` reaches only 4.00∶1. Recheck actual surfaces against 7∶1 for body text and 4.5∶1 for secondary text, syntax and highlights. Alola loading, rendering, integrations and CI remain untested.

**Decisions for review.** Target Neovim 0.12+ with RGB first and defer any 256-color guarantee. Accept a possible mismatch with plugin backgrounds in fixed mode, and trade syntax colors for contrast in selections. Keep the single Blink exception only if the icon test confirms it.
