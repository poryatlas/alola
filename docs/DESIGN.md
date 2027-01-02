# Alola design

**English** · [简体中文](DESIGN.zh-CN.md)

[Overview](../README.md) · [Palette](PALETTE.md) · [Roadmap](ROADMAP.md)

**Try the [terminal profiles](TERMINAL.md), [Neovim plugin](NEOVIM.md) and [Pi themes](PI.md) locally.** Compare the running themes with the studies below. T3 Code remains planned.

## Art direction · Ink on paper

**Let the eye settle on the words first.** Sun carries warmth in the paper. Moon carries it in the letters. A reader should recognize the pair with the banner, fan and status line hidden.

The name recalls the Alola region in *Pokémon Sun and Moon*. The two woodblock prints show successive steps of a fan dance at a hillside dye studio. Keep the valley, horizon and space around the slanted title in register. Change the light, gesture and cloth with the hour. A small vermilion seal finishes the title. See the [artwork credits](credits.md).

On screen, borrow the broad areas of quiet color, the weight of the lettering and the sparing use of saturated ink. Leave fiber, grain and carved lines in the prints. Use flat, opaque reading surfaces. Let the reader choose the font, line spacing and window size.

## Sun · Indigo on warm gray paper

![Sun · A vermilion sun above the valley, with a dancer in indigo beside the hanging cloth](../assets/banner-sun.webp)

The open sky gives the title room. In the [editor](../assets/neovim/edit-sun.svg), keep the indigo of the title for ordinary names and punctuation. The paper is a warm gray. Confine the apricot from the sky to the current line and use a gray-green wash for panels. A blank half-page should still feel warm without looking yellow or glaring white.

Follow the red line number to `return` on line 4. Its slant and the green string should both survive the tint. If the row looks like a selection, soften the wash before strengthening the text.

## Moon · Ivory on gray indigo

![Moon · An ivory moon and pale lettering above the same valley, with the fan lowered in the next step of the dance](../assets/banner-moon.webp)

Use the shadow on the front edge of the wooden platform for the page. The deepest blue of the sky belongs high above it. The warm title supplies the letters. The cloth under the eaves supplies a quieter blue for fields. In the [editor](../assets/neovim/edit-moon.svg), read `name`, `theme` and `background` on line 9. The ivory name should hold its own beside the blue call and the softer field.

Check both a nearly empty split and a dense file. If the page reads as a blue block, look at the area covered by paths, comments and fields first. Keep secondary text warm and the panel, page and active line distinct. Avoid black voids in the margins and a white glow around the letters.

## Art guidelines

### Five inks and a title

Read the [Sun](../assets/fan-sun.svg) and [Moon](../assets/fan-moon.svg) fans from left to right. Each panel has a job. Adjust the dyes for small type on each paper. The swatches above the [studies](../README.md) show the resulting text colors.

| Fan panel | Sun / Moon | Where to look in the [Lua example](../examples/theme.lua) |
| --- | --- | --- |
| 1 · `flow` | Vermilion / coral | Italic `return` marks a way out. Keep a long block of keywords free of red. |
| 2 · `keyword` | Carmine / lilac | `local` introduces a binding. |
| 3 · `number` | Ochre / gold | Bold `if` and `then` frame the test. Parameters at their definition, operators and numbers use the same ink at normal weight. |
| 4 · `str` | Teal / mint | Read `"dark"` and the two theme names as a family. |
| 5 · `fn` | Indigo blue / sky blue | `function` and calls use blue. The two `end` tokens echo their respective openers. |

The definition name is the title of a passage. Give it bold italic body ink. Its call is regular blue. Keep most identifiers and punctuation in body ink. Fields take a quieter separate color. With limited syntax information, preserve readable text and distinguish the roles the host can actually identify. Never alternate colors by position.

### Focus, ornament and recovery

- **Resting page.** A wash, a bold line number and the cursor locate the active line. Keep empty-line marks faint. The right-hand ruler stays upright. The optional filetype seal belongs beside the filename, small enough to disappear in narrow windows.
- **Interruption.** Give the current search hit a solid accent, bold text and an underline. Other hits get a light touch of pigment and an underline. Use reversed ink and paper for selection and native menu focus. Keep vermilion out of full-width menu fills.
- **Return.** Dismiss the menu and clear the search. The line number and definition should lead back into the code. Keep diagnostic signs, underlines and diff signs legible even when colors merge. In Moon at 256 colors, the ordinary match and current row share a fill. The underline must survive.

### Review a change

1. Hold the file, font, weight, window width, zoom and brightness fixed. Compare old and new Sun, then old and new Moon. Start without decoration. Read lines 2, 4 and 9, then a full page of familiar code. Record the first thing noticed and where the eye loses the line.
2. Search for `theme`, move once, clear the matches, open and dismiss completion, then read the two signs in the diff. Repeat with the seal enabled and a narrow split. The seal must leave the text area unchanged.
3. Repeat with [RGB and 256 colors](DISPLAY.md), directly and through a multiplexer. Aim for at least 7∶1 for body text and 4.5∶1 for other text on its actual background. Check legibility with italics unavailable. Contrast alone cannot establish warmth or hierarchy.
4. Return a change for revision if either appearance loses its warmth, decoration draws attention ahead of the code, or a state is identifiable by hue alone. Record the failing scene, host, observed effect and any deliberate platform exception. Attach paired examples and measurements using the [contributing guide](../CONTRIBUTING.md).

## Reading priorities

Keep the woodblock composition at text size. Use these priorities when the host has fewer controls than the [20 roles](PALETTE.md).

| In reading order | Preserve | When the host cannot separate roles |
| --- | --- | --- |
| Page and continuous text | Broad opaque paper, ordinary names and punctuation in `ink`, quiet comments in `muted`. | Measure on the actual default background. Return long metadata or output to body ink before sacrificing legibility. |
| Structure | A definition or heading in title weight. Use the five inks for a short exit, binding, test, string and call. Keep fields quieter. | Let repeated types, parameters and operators recede first. Keep a single function color if the host cannot distinguish calls. |
| Momentary focus | A small accent, a visible pointer or underline and legible selected text. | When only the fill is configurable, test the original foreground on it. Preserve the native selection if needed. |
| Evidence and decoration | Keep signs, labels and exit codes visible. Reserve `line` for decoration and the small optional seal for the filename. | Drop ornament first. Never turn an entire tool panel or prompt into a seal. |

The fan table above describes the current Lua study. [Neovim trials](NEOVIM.md#cross-language-reading-trial) test changes to emphasis. Keep the underlying colors fixed while comparing the maps.

## What carries across tools

Follow the [same Lua change](PALETTE.md) from editing to review. Replace a fixed `"dark"` argument with `vim.o.background`. In both appearances, the reader should be able to identify the change and return to the text after an interruption.

| Reading task | What to look for in the proposed design |
| --- | --- |
| Edit in [Neovim](NEOVIM.md) | After dismissing completion, find the active line again. Its tint should leave the function and argument easy to distinguish. |
| Run a test in a [terminal](TERMINAL.md) | Read the path and error together. Keep the prompt short and put emphasis on the exit status. Check the result [through a multiplexer and with fewer colors](DISPLAY.md). |
| Inspect the diff in [Pi Coding Agent](PI.md) | Keep the explanation readable beside tool output. Use short status labels and preserve the signs on the two changed lines, even in monochrome. |
| Discuss the patch in T3 Code | Keep long replies on a quiet surface. Give the code block a subtle change of background and reserve a clear focus cue for the composer. |

The [Sun](../palette/sun.json) and [Moon](../palette/moon.json) palettes share the same [roles](PALETTE.md). Keep the visual hierarchy across clients even when they expose fewer controls. Focus moves from vermilion to pale blue. Preserve the host’s signs, warning symbols and status labels.

## One repository, independent themes

[Terminal, Neovim and Pi](ROADMAP.md) share first priority. All three have loadable files in this checkout. Review each mapping on its own and keep installation separate from activation.

| Target | Output and appearance selection | Example mapping |
| --- | --- | --- |
| [Terminal](TERMINAL.md) | [Sun and Moon files](../ports/terminal/) for kitty, Ghostty, Alacritty and WezTerm (live Linux trials) plus iTerm2, Windows Terminal, foot and Konsole (offline-validated, awaiting host trials) share one ANSI table. Try fixed choices in a new instance first. | Map `fn` to ANSI blue. An application can also request RGB directly. |
| [tmux](TERMINAL.md#try-tmux) · optional multiplexer UI | Two [`.conf` files](../ports/tmux/) style status, borders, copy-mode matches, messages and menus (checked headlessly on tmux 3.6; awaiting physical-display review). Keybindings, `TERM`, formats and pane dimming stay untouched. | Map `ink / panel` to `status-style` and bold `accent` to `pane-active-border-style`. |
| [Zellij](TERMINAL.md#try-zellij) · optional multiplexer UI | Two [KDL files](../ports/zellij/) offer fixed or paired selection. The active tab reverses paper and ink. Pane content keeps the outer terminal’s palette. | Map `fn` to the focused frame. |
| Neovim | The root contains `colors/` and `lua/alola/` so Neovim can [load the plugin directly](https://neovim.io/doc/user/syntax/#%3Acolorscheme). On load, `alola` reads [`background`](https://neovim.io/doc/user/options/#%27background%27). `light` selects Sun and `dark` selects Moon. Use `alola-sun` and `alola-moon` as fixed choices. | Map `fn` to `Function`. |
| [Pi Coding Agent](PI.md) · Pi 1.12 | Two [JSON themes](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/themes.md) live in `ports/pi/`. Select either name alone or the light/dark pair `alola-sun/alola-moon`. If the terminal cannot signal changes reliably, use a fixed choice. | Map `fn` to `syntaxFunction` for [tokens Pi recognizes](PI.md#code-highlighting-in-pi). |
| T3 Code · later | Generate one theme in `ports/t3code/` for web and desktop only. Start with `canvas` and `accent`, override individual roles with `colors` and define the other appearance in `variants.light` or `variants.dark`. | Use `codeBackground` and `codeForeground` for the block. The theme guide exposes no separate function color. |

## Changing a color

When `fn` changes, regenerate the affected files from both palettes and compare the `theme` function in the Lua example in both appearances. If a required role is missing or an output fails validation, keep the last valid files. Document each client-specific adjustment with its reason and a case that reproduces it. Revisit the mapping when the host adds a role.

Commit generated files with their inputs so users can install one target without a generator or the other tools. Activation must be explicit. Leave Azalea's defaults and terminal settings alone. If a theme fails to load, restore the previous selection or a built-in theme, remove only that target's Alola files and reopen the client to verify recovery.
