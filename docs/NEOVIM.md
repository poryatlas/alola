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

For Neovim’s embedded `:terminal`, Alola also includes a separate opt-in experiment (`vim.g.alola_terminal = true` or `1`, off by default) that writes buffer-local ANSI slots 0–15 in RGB mode and isolates a claimed shell’s opening `ink / canvas` surface across Sun ↔ Moon switches. See [Neovim’s embedded terminal](TERMINAL.md#separate-experiment--neovims-embedded-terminal) for details and recovery.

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

- **Syntax.** Follow the [five inks](DESIGN.md#five-inks-and-a-title). [Tree-sitter](https://neovim.io/doc/user/treesitter/#treesitter-highlight-groups) uses bold italic `ink` for `@function` and `@function.method`, and `fn` for calls, `@keyword.function`, and custom JSX/TSX components (`@tag.jsx`, `@tag.tsx`). Returns and exceptions use italic `flow`. Conditions and loops get bold `number`, parameters and operators regular `number`. Built-in types, built-in tags and generic HTML/XML tags (`@tag`) use `ink` with gold angle delimiters (`@tag.delimiter`), named types use `str`, and members, properties and tag attributes use `field`. Markdown quotes (`@markup.quote`) and link URLs (`@markup.link.url`) use `muted` without underline, link labels (`@markup.link.label`) use underlined `fn`, inline code (`@markup.raw`) uses `str`, code blocks (`@markup.raw.block`) use `ink` and list bullets (`@markup.list`) use `keyword`, aligning with [Pi’s Markdown mapping](PI.md#color-mapping). With basic syntax, `Function`, `Keyword` and `String` use `fn`, `keyword` and `str`, with fewer distinctions.
- **Language servers.** [Semantic tokens](https://neovim.io/doc/user/lsp/#lsp-semantic-highlight) may override syntax. Function and method tokens use `fn` unless marked `declaration` or `definition`, which take the title style. Properties use `field`. Marked parameter declarations and definitions keep regular gold, other parameter tokens use `ink`. Macro tokens use `PreProc`. An empty `@lsp.type.keyword` lets the underlying syntax show through. Without syntax, such a keyword may have only the default foreground. `@lsp.mod.deprecated` adds only a strikethrough. Use `:Inspect` to trace overrides. Leave [priorities](https://neovim.io/doc/user/lua/#vim.hl.priorities), parsers and servers under user control.
- **Diagnostics.** Map [`DiagnosticError`, `DiagnosticWarn`, `DiagnosticInfo`, `DiagnosticHint`](https://neovim.io/doc/user/diagnostic/#diagnostic-highlights) to `remove`, `number`, `fn`, `str` respectively. Keep signs, virtual text and floating messages linked to severity. Give `DiagnosticUnderline*` only an undercurl and matching `sp`. Preserve labels or signs where enabled.
- **Conflicts.** Select a search hit on a changed line with a warning. Check the rendered text, then exit Visual mode and clear search highlighting. The match and diagnostic should reappear in turn. Group definitions alone cannot confirm this.

## Cross-language reading trial

**Reported C++ observation.** In a pair of real screenshots both backgrounds matched, and seven main text colors differed from their targets by at most one level per RGB channel. The terminal theme was unchanged. In the same passage of 916 non-whitespace characters, gold accounted for 28.5%, close to body ink at 30%. Macros, parameters, built-in types and conditions competed for attention. This is one reading sample. It sets no target percentage and does not identify which highlighter won. Keep the images and original code private.

### Read the same order in different languages

**Tree-sitter changes.** `@type.builtin`, `@tag` and `@tag.builtin` link to `Identifier` (body ink), `@tag.delimiter` keeps `Special` (gold) so angle brackets mark the code/prose boundary, `@tag.attribute` links to `AlolaField`, and custom JSX/TSX components (`@tag.jsx`, `@tag.tsx`) link to `Function` (`fn`, like calls). Markdown `@markup.quote` and `@markup.link.url` link to `Comment` (un-underlined), `@markup.link` to `Function`, `@markup.link.label` to `Underlined`, `@markup.raw` to `String`, `@markup.raw.block` to `Identifier` and `@markup.list` to `Keyword`, without recoloring `Special`. The 20-role palette and basic syntax are unchanged.

The [original fixtures](../examples/reading/) follow a small print order. Clean Neovim 0.12.0, 0.12.7 and 0.13.0 produced identical grid counts across all eleven files without an LSP. Each number counts non-whitespace characters with the final foreground indicated. Arrows compare the former and current Tree-sitter mappings. The basic syntax pass is a separate control. Counts agreed across Sun and Moon and across the RGB and indexed attributes.

| File and reading task | Total | Basic gold | Tree-sitter gold | Tree-sitter body ink |
| --- | ---: | ---: | ---: | ---: |
| [C](../examples/reading/prints.c) · find the limit, test and exit | 190 | 7 | 54 → 38 | 54 → 70 |
| [C++](../examples/reading/prints.cpp) · follow the same check into a method | 219 | 6 | 69 → 37 | 55 → 87 |
| [Go](../examples/reading/prints.go) · follow a backend error | 240 | 12 | 42 → 20 | 63 → 85 |
| [Python](../examples/reading/prints.py) · read a short script | 216 | 21 | 62 → 43 | 75 → 94 |
| [Rust](../examples/reading/prints.rs) · follow the early exit and method call | 229 | 35 | 46 → 37 | 76 → 85 |
| [TypeScript](../examples/reading/prints.ts) · distinguish the limit from the exception | 250 | 11 | 54 → 36 | 65 → 83 |
| [TSX](../examples/reading/Prints.tsx) · read a component | 253 | 7 | 72 → 31 | 85 → 121 |
| [HTML](../examples/reading/prints.html) · read markup and inline code | 182 | 0 | 110 → 36 | 40 → 94 |
| [TOML](../examples/reading/prints.toml) · check an order | 92 | 6 | 11 → 11 | 6 → 6 |
| [Markdown](../examples/reading/prints.md) · switch between prose and code | 231 | 11 | 74 → 28 | 95 → 101 |
| [Lua control](../examples/theme.lua) · find lines 2, 4 and 9 | 149 | 12 | 14 → 14 | 24 → 24 |

Run `nvim --clean -i NONE -n -l scripts/read-neovim.lua` from the root. The [study](../scripts/read-neovim.lua) starts a disposable 110 × 32 [UI grid](https://neovim.io/doc/user/api-ui-events/#ui-event-grid_line), reads complete unwrapped files and checks the grid against their text. It skips spaces and wide-character continuation cells, counts comments and literals, and reloads the scheme before each single-link experiment. Missing parsers are skipped. Compare the last four columns in pairs. They count gold and body ink from the RGB and indexed attributes of the same cells. A count cannot establish glyph area, physical color or reading comfort.

For the [full check](../scripts/check-reading.sh) run `bash scripts/check-reading.sh` on x86-64 Linux. It downloads and checks the pinned inputs in a temporary directory. In `--verify` mode a missing parser or query fails the run. The check reads actual cells in both appearances and checks both RGB and indexed attributes. For example, C++ line 7 must give `sheets` bold italic body ink, line 8 a bold gold `if`, line 9 an italic exit and line 16 a regular blue call. The output must agree across the three pinned versions. No target percentage is imposed.

To reproduce all eleven rows with your own runtime, append a runtime directory with `parser/` and `queries/` to the command. We used bundled C, Lua, Markdown and inline Markdown, plus the [parser revisions](https://github.com/nvim-treesitter/nvim-treesitter/blob/a8431a648b04037e054facbc59e6f16d352aebc8/lua/nvim-treesitter/parsers.lua) for `cpp go python rust typescript tsx html toml` and [queries](https://github.com/nvim-treesitter/nvim-treesitter/tree/a8431a648b04037e054facbc59e6f16d352aebc8/runtime/queries) for those languages and `ecma jsx html_tags`. The script registers TSX in the child. Compare `previous` with `current`. For TSX and HTML, `previous-tags` restores only the old tag links; for Markdown and HTML, `previous-markup` restores only the old markup links. Trials named after a capture each change just that link.

**Screen review.** In plain kitty 0.45.0 on Linux under Xvfb, a 130 × 37 four-way split in Neovim 0.13.0 showed C++, Go, Python and TSX in both appearances with RGB and explicit 256 colors. Repeated `unsigned` and `int` receded. The bold italic `sheets` title, bold condition and blue call still stood out. Before the tag change, both copies of `strong` and `output` competed with the limit. With built-in types already in body ink, changing just the two tag links took TSX from 60 gold characters to 31 and from 97 body-ink characters to 121. A separate 92 × 48 side-by-side review in kitty (plain white/black and matching Alola Sun/Moon) compared the same [Python](../examples/reading/prints.py) and [TSX](../examples/reading/Prints.tsx) files in Neovim 0.13.0 and [Pi 1.12.0](PI.md#client-evidence-and-remaining-checks); both kept the limit, warning and definitions clear without tuning any palette hex value.

**Markdown, HTML and custom components.** In [prints.md](../examples/reading/prints.md), moving underline onto `@markup.link.label` kept `[order]` underlined blue while leaving `(prints.toml)` clean `muted` without underline bleed, and took gold from 74 to 28 (body ink 95 → 101). In [prints.html](../examples/reading/prints.html), keeping generic `@tag` in `ink` with gold `@tag.delimiter` and `@markup.raw` in `str` took gold from 110 to 36 (body ink 40 → 94), matching `<output>` and `<strong>` in TSX. On a disposable TSX custom-component probe (`<PrintCard>` alongside `<section>` and `<strong>`, where `typescript-language-server` 6.1.0 emits no semantic token on `<PrintCard>`), `@tag.tsx` → `Function` colored `<PrintCard>` in blue `fn` like a function call while built-in `<section>` and `<strong>` stayed `ink`, avoiding gold competition with `if (job.copies > 12)`. Verified visually in 92 × 44 kitty (Sun and Moon) and on Neovim 0.12.0, 0.12.7 and 0.13.0.

### Read with a language server

Set `PARSER_RUNTIME` as above. Put the servers you want to compare on `PATH`. Use `clangd` for C++, `gopls` with Go, `basedpyright-langserver` for Python and [`typescript-language-server`](https://github.com/typescript-language-server/typescript-language-server) with TypeScript and Node.js for TSX. Run from the root. This optional script skips missing executables or parsers. It starts each server on a temporary copy with Tree-sitter, [enables semantic tokens in gopls](https://go.dev/gopls/settings#semantictokens-bool) in a local Go module and supplies two JSX element declarations for TSX without installing React. The plugin starts no servers.

```sh
nvim --clean -i NONE -n -l scripts/read-neovim.lua "$PARSER_RUNTIME" --lsp
```

Compare `previous-lsp` with `current`, holding the current Tree-sitter links fixed. Counts agreed in Neovim 0.12.0, 0.12.7 and 0.13.0, in both appearances and both color modes. With Neovim 0.13.0 we also checked plain kitty windows under Xvfb at 90 × 21 for C++ and Go and 91 × 17 for Python and TSX.

| Trial | Characters | Gold | Body ink | What to find |
| --- | ---: | ---: | ---: | --- |
| C++ · clangd 21.1.8 | 219 | 45 → 17 | 67 → 75 | `MAX_COPIES` takes the preprocessor color at both sites. Its use had only `@constant` in Tree-sitter. `unsigned` stays in body ink. |
| Go · gopls 0.25.0, Go 1.26.8 | 240 | 29 → 17 | 49 → 63 | The generic keyword token used to cover blue `func`, bold gold `if` and italic `return` with one hue. All three now show their syntax colors. `int` and `error` keep the server's type color. |
| Python · basedpyright 1.40.3 | 216 | 56 → 33 | 52 → 75 | `if` stays bold gold and `raise` and `return` keep italic flow. The server classifies `int` as a class, so it takes the named type color. |
| TSX · typescript-language-server 6.1.0, TypeScript 5.9.3, Node.js 22.22.2 | 253 | 48 → 31 | 104 → 121 | `number` and `string` stay in body ink. Follow `job.title` from the property to the `title` attribute. |

In all four files the declaration of `spare` stays gold and its use returns to body ink. Servers that omit declaration modifiers can also dim the declaration. Changing `@operator` to body ink removed only three more gold characters in C++ and two in Go. Keep the gold comparison sign beside the bold test for now. The server rules left the original nine basic and Tree-sitter trials unchanged. The later Rust and TypeScript trials ran without language servers.

### Further experiments

Keep the [current mapping](../lua/alola/init.lua) as the control. Compare one row at a time.

| Meaning | Candidate when the host identifies it | Fallback or restriction |
| --- | --- | --- |
| Built-in vs named type | Verify the new `ink` mapping alongside named types on `Type`. Trace LSP type tokens and `defaultLibrary` if emitted. | A library symbol may be user-facing. Avoid blanket LSP type or modifier overrides. Basic `Type` keeps `str`. |
| Macro vs number | Compare `@constant.macro` and `@function.macro` without a server. Keep literals gold. | Only an explicit LSP macro token gets the new `PreProc` link. A generic constant or uppercase name is insufficient evidence for a macro. |
| Parameter vs field | Check a server that omits declaration modifiers. Compare declarations with repeated uses and properties. | Preserve `field` for properties. Check which positions the query labels `@variable.parameter` when semantic tokens are absent. |
| Test vs connective | Preserve bold gold for `Conditional` and `Repeat`. Trial regular `ink` for `Operator`, `@operator` and any overriding LSP operator. | Keep punctuation quiet and ordinary keywords on `keyword`. Preserve the italic `flow` exit when identifiable. |
| Definition vs call | Keep the title for a known declaration or definition, blue `fn` for calls. | An unqualified LSP function token can replace the title color. Use one `Function` color in basic syntax when that is all it identifies. |

1. From the [clean preview](../README.md), open each file. For the basic pass stop Tree-sitter and restore regex syntax with `:lua vim.treesitter.stop()` then `:setlocal syntax=ON`. Use `:lua vim.treesitter.start()` for the parser pass. [Starting Tree-sitter](https://neovim.io/doc/user/treesitter/#vim.treesitter.start%28%29) normally disables regex syntax. Record parser and query revisions and injected languages.
2. Repeat with a real server that supplies [semantic tokens](https://neovim.io/doc/user/lsp/#lsp-semantic-highlight). Wait for tokens, then use `:Inspect` at the same positions before and after a change. Record the capture, filetype-specific link, token, modifiers and final foreground and style. Default [priorities](https://neovim.io/doc/user/lua/#vim.hl.priorities) are syntax 50, Tree-sitter 100, LSP type 125, modifier 126 and type with modifier 127. Queries and plugins can change the result. Check actual cells, including after a server refresh.
3. Compare with `:highlight! link @type.builtin Special` in a disposable session. Reload the scheme to restore the current link. Check Sun and Moon in RGB and 256 colors and once without italics. Find the test, definition, return and call after search and completion. Check config keys, warnings over a diff, the seal and a narrow split.
4. Retain changes only if readers can follow dense lines across languages without losing these anchors. If another scene regresses, revert the affected link, record the failing capture and rerun the [group checks](../scripts/test-neovim.lua). Verify the updated custom-component, HTML and Markdown mappings in longer files with independent readers next.

## Optional hosts

Alola loads independently. Users control plugins, `termguicolors`, `cursorline`, `hlsearch`, `incsearch`, blending, borders, signs and status line content.

- **Azalea.nvim.** [lazy.nvim](https://github.com/poryatlas/azalea.nvim/blob/1f80ebcd6a08d7d291711929c9502b2453bbfafe/lua/azalea/lazy.lua#L77-L90) can [reset `runtimepath`](https://lazy.folke.io/configuration). After startup, verify that Neovim finds the trial copy's `colors/alola.lua` first. Select it for this session only. Preserve [`catppuccin-mocha` and the `default` fallback](https://github.com/poryatlas/azalea.nvim/blob/1f80ebcd6a08d7d291711929c9502b2453bbfafe/docs/PRD.md#L94-L95). Check `mini.statusline` progress without overriding its groups.
- **Devon.nvim.** Respect [Devon's defaults](https://github.com/poryatlas/devon.nvim/blob/4cf867648d1e94c5e165c9962f5eead3babe3e5f/lua/devon/theme.lua#L26-L47) and [Azalea's links](https://github.com/poryatlas/azalea.nvim/blob/1f80ebcd6a08d7d291711929c9502b2453bbfafe/lua/azalea/ui/theme.lua#L8-L20). Test active borders, titles and filter matches before and after a switch. Leave `Devon*` to the host.
- **Blink.** The [pinned menu](https://github.com/saghen/blink.cmp/blob/78336bc89ee5365633bcf754d93df01678b5c08f/lua/blink/cmp/config/completion/menu.lua#L59-L91) draws kind icons at higher priority than its background. In the attached grid, the selected label and icon both took `PmenuSel` colors. A function icon on the next row kept its own blue. Leave `BlinkCmpMenuSelection` to Blink. The [alternative](../assets/neovim/blink-sun.svg) is worth revisiting only if an icon keeps its blue on the selected row.

### Read a narrow Azalea window

Use an isolated, already provisioned copy of the Azalea revision above. Start in the Alola checkout with RGB enabled. After startup run `:lua vim.opt.rtp:prepend(vim.fn.getcwd())`. Note the theme and `:setglobal statusline?`. In a scratch buffer, try `:colorscheme alola-sun`, then `alola-moon`, then `alola-sun` again. At each stop, run these commands one at a time.

```vim
:lua AlolaPopup = require("devon").popup({width=30, height=4, title="AlolaTest 试读"}); AlolaPopup:open()
:lua AlolaPopup:destroy(); AlolaPopup=nil
:lua require("devon").notify("AlolaProgress 裁纸", nil, {key="ReviewProbe"})
```

Read the title, then find the message in the status line. Open Blink on a function prefix and move the selection between two candidates. Dismiss it and find the insertion point. Restore `:colorscheme catppuccin-mocha` and check that the status line expression is unchanged. In this disposable session, toggling `termguicolors` off and back on should select `default` and then restore Mocha.

On Neovim 0.13.0 at 80 × 32 and 48 × 32 cells, the title and message used `ink` on `panel` (Sun 10.51∶1, Moon 11.20∶1). The blue border reached 5.36∶1 and 7.48∶1 respectively. With two supplied function candidates (`theme`, `there`), the selected label kept its bold inverted colors in ASCII and glyph layouts. These are RGB grid observations. Check actual font fallback and completion from a live provider separately.

## Implementation and checks

The [generator](../scripts/generate-neovim.mjs) validates both JSON palettes and writes both [palette module](../lua/alola/palette.lua) (RGB values and [256-color indices](DISPLAY.md)) and [terminal palette module](../lua/alola/terminal_palette.lua) (shared ANSI slots 0–15). The three entries share a [loader](../lua/alola/init.lua). It validates the active palette and both terminal surface pairs before `:highlight clear`, sets `Normal` first, defines attributes, links and static `AlolaTerminalSun`/`AlolaTerminalMoon` groups in namespace 0, sets the name last, and invokes the optional [seal](../lua/alola/seal.lua) and [embedded terminal](../lua/alola/terminal.lua) modules. Both optional listeners check `g:colors_name` on `ColorScheme`, stay active across a failed switch that leaves Alola in place, and release themselves on opt-out or when another theme takes over.

- **Headless.** [Switching tests](../scripts/test-neovim.lua) passed on Neovim 0.12.0, 0.12.7 and 0.13.0, including the updated `@markup.*` and `@tag*` links and the opt-in `g:alola_terminal` lifecycle (real `sh` PTYs, split inheritance, custom namespaces/conflicts and recovery). They check automatic and fixed loads, one `ColorScheme` event per load, RGB and indexed attributes, invalid palette handling and switching back to `quiet`.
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

The plugin targets Neovim 0.12+ with RGB or a standard xterm-256 palette. Check selection over a diagnostic and a search hit in a split diff, bilingual text, live language servers and SSH before release. Track hosted results for the [automated checks](../.github/workflows/checks.yml) separately from reader reports.
