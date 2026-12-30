# How Neovim colors reach the screen

**English** · [简体中文](DISPLAY.zh-CN.md)

[Terminal profiles](TERMINAL.md) · [Neovim](NEOVIM.md) · [Roadmap](ROADMAP.md)

Follow a cell from Neovim through an optional multiplexer to the terminal emulator. Fix the [code](../examples/theme.lua), font, zoom and opaque background. The editor, shell and multiplexer can each choose colors. Neovim’s `:terminal` runs another terminal inside the editor.

## Neovim screen checks

Neovim 0.13.0 loaded `alola` on Linux in kitty, Ghostty, Alacritty, GNOME Console and xterm, directly and through tmux 3.6. Versions are listed below. In Sun and Moon, with RGB and explicit 256 colors, we checked the canvas, current row, panel, seal and eight example text colors in Xvfb frames, then switched back to `quiet`. Antialiasing affects individual pixels. The largest channel deviation in the sampled glyph colors was 4 on a scale of 0–255.

In kitty, 96 frames matched the approved studies exactly. We compared editing, longer code, search, native completion, diagnostics and a patch in both appearances with the seal on and off. The four conditions were IBM Plex Mono regular and medium in RGB, and DejaVu Sans Mono in RGB and 256 colors. A fixture supplied candidates and diagnostics. Frame comparison cannot measure monitor brightness or reading comfort.

## Earlier measurements with probe cells

These are **solid cell measurements** from isolated Linux sessions. Neovim 0.13.0 rendered 30 test backgrounds (15 roles per appearance) through its real TUI. We sampled the centers of blank cells on a 24-bit Xvfb display. Each test group had both RGB and indexed attributes. We tested automatic selection after startup, forced RGB, then explicit 256-color indices. Two runs agreed. A separate strip tested slots 0–15. These earlier probes ran without Alola.

| Outer terminal | Direct · auto | tmux 3.6 · auto | Zellij 0.46.2 · auto | Slot 4 / background | Blue | Slot 8 |
| --- | --- | --- | --- | --- | ---: | ---: |
| [kitty](https://sw.kovidgoyal.net/kitty/conf/) 0.45.0 | RGB | RGB | RGB | `#0D73CC / #000000` | 4.34 | 4.62 |
| [Ghostty](https://ghostty.org/docs/config/reference) 1.3.0-dev (GTK) | RGB | RGB | RGB | `#81A2BE / #282C34` | 5.23 | 2.44 |
| [WezTerm](https://wezterm.org/config/lua/config/bold_brightens_ansi_colors.html) 20240203-110809 | RGB | RGB | RGB | `#5455CB / #000000` | 3.54 | 2.82 |
| [Alacritty](https://alacritty.org/config-alacritty.html) 0.16.1 | RGB | RGB | RGB | `#6A9FB5 / #181818` | 6.12 | 3.33 |
| GNOME Console 49.2 (VTE 0.84.0) | RGB | RGB | RGB | `#1E78E4 / #1C1C1E` | 3.94 | 2.59 |
| [xterm](https://invisible-island.net/xterm/ctlseqs/ctlseqs.html) 407 | RGB | RGB | 256 | `#0000EE / #FFFFFF` | 9.40 | 4.00 |

All 18 paths reproduced all 30 requested RGB fills when forced and all 30 proposed indices when indexed. Automatic mode selected the indicated set. We used a single [Zellij](https://zellij.dev/documentation/options.html) pane without startup overlays. The last two columns give contrast ratios on each clean host’s own background. We measured ANSI foregrounds by reversing them onto empty cells. Only kitty’s slot 8 cleared 4.5 in this sample. These figures exclude glyph rendering, monitor profiles and personal settings.

### Cases a capability flag misses

- **Downstream conversion.** In a separate WezTerm run we deliberately withheld outer RGB capability from [tmux](https://github.com/tmux/tmux/wiki/FAQ#how-do-i-use-rgb-colour). Neovim’s [`termguicolors`](https://neovim.io/doc/user/options/#%27termguicolors%27) remained on. Sun’s canvas and panel both became `#EEEEEE`. Its active line number fell to 3.58∶1. Moon’s function and focus colors both became `#AFD7FF`. Explicit indices restored those distinctions.
- **Limited advertisement.** With kitty and GNU Screen 4.9.1, inherited `COLORTERM=truecolor` and inner `TERM=screen` led to a failed RGB probe. With `COLORTERM` unset, `screen-256color` reproduced all 30 indexed cells. With `screen-16color` all 16 low slots matched the host but the high indices failed. Forcing RGB failed in both runs.
- **Bold.** In xterm, bold blue via `38;5;4` produced `#0000EE` directly and `#5C5CFF` through tmux. Compare ordinary, bold and bright ANSI text separately from RGB. Use a label in addition to color.

## Editor colors and fallback

1. **RGB.** Preserve the [20 roles](PALETTE.md). Define GUI and `cterm` attributes together. Leave capability detection and `background` to Neovim. Never force `TERM` or rewrite the outer palette.
2. **256 colors.** Supply deliberate indices on the standard xterm cube and gray ramp. Avoid 0–15 for these roles. Prefer a neutral dark surface with warm text over a saturated blue approximation. Maintain borders, signs and underlines when fills converge.
3. **16 or 8 colors (proposal only).** Keep host foreground and background, use reverse for selection, underline for matches and explicit `E/W` and `+/-`. Use the proposed [paired ANSI roles](TERMINAL.md) only when chosen. Avoid assuming that 8 is a readable comment color. If 4 (functions) or 8 (comments) fails, fall back to default text with bold or italic where available. Use labels and attributes in monochrome.

| Roles in order | Sun indices | Moon indices |
| --- | --- | --- |
| `canvas panel row` | 255 253 254 | 237 236 239 |
| `ink muted accent hit` | 236 240 124 222 | 230 251 153 239 |
| `keyword fn str number` | 125 24 23 58 | 183 117 115 222 |
| `flow field seal paper` | 124 54 124 230 | 217 152 124 230 |
| `add remove plus minus line` | 22 88 194 224 250 | 114 217 236 235 242 |

[Calculated contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) on opaque fills, expressed as ratios to 1. Target 7 for body text and 4.5 for other text. Sun approximates ochre with olive 58 for 4.81 on panels. Moon uses the gray ramp to separate its surfaces. `panel` shares 236 with `plus` and `row` shares 239 with `hit`, so retain the plus sign and underline. Both seals use 124 with ivory 230. The earlier 15-role probes and indices illustrate terminal behavior only.

| Text / surface | Sun RGB → 256 | Moon RGB → 256 |
| --- | ---: | ---: |
| Body / canvas | 11.36 → 11.38 | 10.16 → 11.12 |
| Comment / row | 4.88 → 5.60 | 4.77 → 4.87 |
| Active number / row | 4.93 → 5.85 | 5.63 → 5.54 |
| Ordinary match | 10.13 → 9.63 | 7.45 → 8.14 |
| Seal lettering | 4.89 → 7.28 | 4.85 → 7.28 |
| Added / plus | 5.23 → 7.27 | 5.94 → 7.60 |
| Removed / minus | 5.47 → 7.86 | 5.67 → 8.65 |

For the eight example text colors across `canvas`, `row` and `panel`, the lowest ratios are 4.83 in Sun RGB and 4.81 in Sun 256. Moon reaches 4.77 and 4.54 respectively.

## Next real-screen checks

Reproduce the clean baseline first. Keep the glyph, font, zoom, pane width and wallpaper fixed. Capture the same region after changing one setting. If a host adjusts foreground contrast, compare actual text too. A reversed solid cell alone may miss that adjustment.

- On macOS compare [iTerm2](https://iterm2.com/documentation-preferences-profiles-colors.html) with [Terminal.app](https://support.apple.com/guide/terminal/change-profiles-text-settings-trmltxt/mac). Record minimum contrast, bold behavior, color space and whether iTerm2 remaps the 256-color cube. On Windows test [Windows Terminal](https://learn.microsoft.com/en-us/windows/terminal/customize-settings/profile-appearance) with PowerShell and WSL, including profile overrides and color adjustment. Check [VS Code](https://code.visualstudio.com/docs/terminal/appearance) separately for its minimum contrast rule.
- Repeat on [GNOME Terminal](https://help.gnome.org/users/gnome-terminal/stable/app-colors.html.en), Konsole and [foot](https://manpages.debian.org/testing/foot/foot.ini.5.en.html). Compare opaque and translucent cells, dimmed panes, font weight, CJK widths, undercurl, selection and cursor. Do not disable user accessibility settings.
- Repeat locally and over [SSH](https://man.openbsd.org/ssh_config.5#SendEnv), including attaching to a running multiplexer. Record versions, inner and outer `TERM`, `COLORTERM`, `infocmp`, `tput colors`, `:set termguicolors?` and `:set background?`. In tmux record `tmux display-message -p '#{client_termname} #{client_termfeatures}'`. Check each client after reattaching.
- Follow the same edit through a shell prompt (Starship or plain), `rg` results, fzf selection, Git diff and a pager such as delta or bat. Check tmux’s status line and inactive panes separately. Restore the previous profile and theme. These end-to-end workflows still need testing.
