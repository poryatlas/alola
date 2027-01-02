# Alola for the terminal

**English** · [简体中文](TERMINAL.zh-CN.md)

[Neovim guide](NEOVIM.md) · [Palette](PALETTE.md) · [Roadmap](ROADMAP.md)

**Available for local trials.** Pick a Sun or Moon file for [kitty](#try-kitty), [Ghostty](#try-ghostty), [Alacritty](#try-alacritty) or [WezTerm](#try-wezterm) (verified on Linux under Xvfb). Additional offline-validated profiles for [iTerm2, Windows Terminal, foot and Konsole](#additional-terminal-profiles-awaiting-host-trials) are ready for independent host verification. Optional [tmux](#try-tmux) and [Zellij](#try-zellij) UI themes, the [Neovim plugin](NEOVIM.md) (including the opt-in [`g:alola_terminal`](#separate-experiment--neovims-embedded-terminal) experiment) and [Pi themes](PI.md) work independently. GNOME Terminal, xterm, Terminal.app, shell prompts and individual CLI themes remain proposals.

Compare a shell beside the [single-pane editor](../README.md) at the same font size. In Sun, let the warm gray paper continue across the split. In Moon, keep the command and its output in warm ivory. Use blue for the path and quieter text for the time. Long runs of blue metadata can cool the whole page. Check the [RGB, 256-color and ANSI measurements](DISPLAY.md) before assigning small text to an ANSI slot.

## Try a terminal profile

Choose one host below. From the repository root in a POSIX shell, open one new window at a time. Keep your usual window open. In each trial run `sh scripts/terminal-cells.sh`, select across the mixed-color line and type after the reset. Exit the idle shell and repeat Sun → Moon → Sun. Closing the trial windows leaves the regular profile in place.

The [generator](../scripts/generate-ports.mjs) writes six default, cursor and selection colors plus slots 0–15 where the host format supports them. WezTerm reuses the cursor fill for its border. All formats leave fonts, opacity (except Konsole’s opaque `Opacity=1`), bold policy, shortcuts and higher indices to the host.

### Try kitty

Use the [Sun](../ports/terminal/kitty/alola-sun.conf) or [Moon](../ports/terminal/kitty/alola-moon.conf) file as a [one-run configuration](https://sw.kovidgoyal.net/kitty/invocation/). For ongoing use, include one file in a separate profile.

```sh
trial=$(mktemp -d)
KITTY_CONFIG_DIRECTORY="$trial" kitty --config "$PWD/ports/terminal/kitty/alola-sun.conf" sh
KITTY_CONFIG_DIRECTORY="$trial" kitty --config "$PWD/ports/terminal/kitty/alola-moon.conf" sh
```

### Try Ghostty

These Linux GTK commands use an absolute [theme path](https://ghostty.org/docs/features/theme), a temporary config directory and a [separate instance](https://ghostty.org/docs/config/reference#gtk-single-instance). Keep the spaces in the filenames.

```sh
trial=$(mktemp -d)
XDG_CONFIG_HOME="$trial" ghostty --config-default-files=false --gtk-single-instance=false --theme="$PWD/ports/terminal/ghostty/Alola Sun" -e sh
XDG_CONFIG_HOME="$trial" ghostty --config-default-files=false --gtk-single-instance=false --theme="$PWD/ports/terminal/ghostty/Alola Moon" -e sh
```

For named themes, copy [Alola Sun](../ports/terminal/ghostty/Alola%20Sun) and [Alola Moon](../ports/terminal/ghostty/Alola%20Moon) into Ghostty’s `themes/` directory beside its config. Select `theme = Alola Sun` or `theme = Alola Moon`. For optional desktop pairing use `theme = light:Alola Sun,dark:Alola Moon`. Explicit color settings can override a theme. Check [`palette-generate`](https://ghostty.org/docs/config/reference#palette-generate) if indices 16–255 differ from xterm.

### Try Alacritty

Use [`--config-file`](https://alacritty.org/cmd-alacritty.html) to try [Sun](../ports/terminal/alacritty/alola-sun.toml) and [Moon](../ports/terminal/alacritty/alola-moon.toml) individually.

```sh
alacritty --config-file "$PWD/ports/terminal/alacritty/alola-sun.toml" -e sh
alacritty --config-file "$PWD/ports/terminal/alacritty/alola-moon.toml" -e sh
```

For an ongoing profile, copy the two files into `themes/` beside `alacritty.toml`. Add `"themes/alola-sun.toml"` or `"themes/alola-moon.toml"` to the [`general.import` list](https://alacritty.org/config-alacritty.html#general). Keep unrelated imports intact. Choose one appearance at a time. Later imports and then the main file can override colors. Check a fresh window if live reload is disabled.

### Try WezTerm

Use [Alola Sun](../ports/terminal/wezterm/Alola%20Sun.toml) or [Alola Moon](../ports/terminal/wezterm/Alola%20Moon.toml) alone for a fixed choice. The [preview](../examples/wezterm.lua) points WezTerm at this checkout. Keep the inner quotes around each scheme name. The third command uses both files.

```sh
config="$PWD/examples/wezterm.lua"
wezterm --config-file "$config" --config 'color_scheme="Alola Sun"' start --always-new-process --cwd "$PWD" -- sh
wezterm --config-file "$config" --config 'color_scheme="Alola Moon"' start --always-new-process --cwd "$PWD" -- sh
wezterm --config-file "$config" start --always-new-process --cwd "$PWD" -- sh
```

For ongoing use, place the chosen files in [WezTerm’s scheme directory](https://wezterm.org/config/appearance.html) or add their directory to `color_scheme_dirs`. Set `color_scheme` to the name without `.toml`. For automatic selection, take just the [appearance check](https://wezterm.org/config/lua/wezterm.gui/get_appearance.html) and `color_scheme` assignment from the preview. Its relative directory is specific to this checkout. Light appearances select Sun, others select Moon, including the fallback without a GUI. If notifications fail, return to a fixed choice. Keep high-contrast settings if the regular pair loses a cue.

### Additional terminal profiles (awaiting host trials)

These four pairs reuse the same [ANSI table](#standalone-terminal-profiles) and passed offline format, parser and contrast checks, but have **not** yet been rendered live on their target hosts. Test in a disposable profile before adopting.

- **iTerm2 (macOS)** — [Alola Sun](../ports/terminal/iterm2/Alola%20Sun.itermcolors) and [Alola Moon](../ports/terminal/iterm2/Alola%20Moon.itermcolors). Standard sRGB Apple XML plists validated with Python `plistlib` (23 color entries: slots 0–15, foreground, background, bold text in `ink`, cursor, cursor text, selection and selected text). Import under *Profiles → Colors → Color Presets → Import* in a test profile; verify minimum contrast, optional selected-text override, bold and 256-color remapping on macOS.
- **Windows Terminal (Windows / WSL)** — [Alola Sun](../ports/terminal/windows-terminal/alola-sun.json) and [Alola Moon](../ports/terminal/windows-terminal/alola-moon.json). Validated against Microsoft’s official `profiles.schema.json` (`SchemeList.items`). Copy either or both objects into the `"schemes"` array of a backup-saved `settings.json`, then reference `"colorScheme": "Alola Sun"`, `"Alola Moon"`, or `{"light": "Alola Sun", "dark": "Alola Moon"}` on a test profile. **Platform exception.** Windows Terminal exposes `cursorColor` without a cursor-text foreground and `selectionBackground` without a `selectionForeground`; these files intentionally omit `selectionBackground` so native inverted selection stays readable instead of risking `ink` on `ink` (1.00∶1).
- **foot (Wayland)** — [Alola Sun](../ports/terminal/foot/alola-sun.ini) and [Alola Moon](../ports/terminal/foot/alola-moon.ini). Validated directly and via `include=` with `foot 1.25.0 --check-config`. Include one file from a temporary `foot.ini` (`include=/path/to/alola-sun.ini`) or test with `foot --config "$PWD/ports/terminal/foot/alola-sun.ini"`. Uses `[colors]` with bare 6-digit hex for foreground, background, `cursor=TEXT FILL`, selection pair and slots `regular0`–`bright7`. Check Wayland rendering and `SGR 2` dim text live.
- **Konsole (KDE)** — [Alola Sun](../ports/terminal/konsole/Alola%20Sun.colorscheme) and [Alola Moon](../ports/terminal/konsole/Alola%20Moon.colorscheme). Validated against KDE Konsole 25.12.3’s `ColorScheme.cpp` format and Python `configparser`. Copy into `~/.local/share/konsole/` and select in a disposable profile. **Platform exceptions.** Konsole `.colorscheme` files do not configure cursor or selection colors (controlled in `.profile`). `[ForegroundFaint]` maps explicitly to `muted` (5.29∶1 Sun / 6.30∶1 Moon) so `SGR 2` dim text stays legible; `[Color0Faint]`–`[Color7Faint]` are omitted so Konsole inherits `[Color0]`–`[Color7]`.

### Verify and restore

- For a separate tmux comparison, run `tmux -L "alola-$$" -f /dev/null new-session` in a fresh trial window outside tmux. Run the [strip](DISPLAY.md#verification-matrix) inside and exit the test shell.
- For a saved profile, record the original theme, imports and automatic rule first. Avoid overwriting existing files. Restore those settings before removing only the added files. Reopen and compare with the untouched window. Avoid global reloads, live palette escapes and changes to shared servers.

## Try tmux

The optional [Sun](../ports/tmux/alola-sun.conf) and [Moon](../ports/tmux/alola-moon.conf) files style tmux UI chrome only: status bar (`ink / panel`), active window (`canvas / ink`, bold), activity/bell alerts, pane borders (`line` and bold `accent`), pane numbers, command messages, copy-mode selection and matches, menus and clock mode. They set **no** keybindings, **no** `default-terminal` or `terminal-*` overrides, **no** `status-left`/`status-right`/`window-status-format` text overrides, and **no** `window-style`/`window-active-style`, so pane content keeps the outer terminal’s palette and inactive code is never dimmed.

Try both appearances in an isolated server outside your usual tmux session:

```sh
sock="alola-$$"
tmux -L "$sock" -f /dev/null new-session -d
tmux -L "$sock" source-file "$PWD/ports/tmux/alola-sun.conf"
tmux -L "$sock" attach
```

Inside the trial session (which inherits `$TMUX`), switch to Moon with `tmux source-file "$PWD/ports/tmux/alola-moon.conf"` and back to Sun with `tmux source-file "$PWD/ports/tmux/alola-sun.conf"`. Run `sh scripts/terminal-cells.sh`, split panes, open copy mode (`Ctrl+b [`) and search to inspect `mode-style`, `copy-mode-match-style` and `copy-mode-current-match-style`. To clean up, exit the shells inside the session (or run `tmux -L "$sock" kill-server` from the outer shell). For persistent use, record your current `tmux show-options -g` and `tmux show-options -gw` values first, then add `source-file /path/to/alola-sun.conf` (or `alola-moon.conf`) to `tmux.conf`. Removing the `source-file` line and reloading `tmux.conf` alone leaves any Alola options that your `tmux.conf` does not explicitly set active on the running server; to restore prior styles cleanly, remove the line and either unset the Alola options with `tmux set -gu` / `tmux set -gwu` (or restore your recorded `show-options -g` / `show-options -gw` values) or restart the tmux server.

**Headless check.** On isolated tmux 3.6 (`-f /dev/null`), sourcing `alola-sun.conf` and then `alola-moon.conf` loaded all 18 options cleanly (`show-options -g` and `show-options -gw`), leaving `window-style`, `window-active-style`, `status-left` and `status-right` at their defaults. Physical-display visual review remains open.

## Try Zellij

The optional [Sun](../ports/zellij/alola-sun.kdl) and [Moon](../ports/zellij/alola-moon.kdl) files color the multiplexer interface. The active tab reverses paper and ink. Focus uses blue, pane mode uses the accent, and the exit indicator keeps the status number. The outer emulator still supplies the pane’s paper and ANSI slots. These files omit [`terminal_colors`](https://zellij.dev/documentation/themes.html), which applies to the separate `zellij terminal` host.

Start outside Zellij at the repository root with Zellij 0.46.2. This trial uses a temporary [configuration directory](https://zellij.dev/documentation/configuration) and socket directory. To pin one appearance replace **both** theme lines with `'theme "alola-sun"'` or `'theme "alola-moon"'`. A complete light/dark pair takes precedence over a fixed choice.

```sh
session="alola-$$"
trial=$(mktemp -d) && (
  set -e
  mkdir "$trial/themes"
  cp ports/zellij/alola-*.kdl "$trial/themes/"
  printf '%s\n' 'theme_light "alola-sun"' 'theme_dark "alola-moon"' \
    'show_startup_tips false' 'show_release_notes false' 'show_setup_screen false' \
    'session_serialization false' 'simplified_ui true' > "$trial/config.kdl"
  export ZELLIJ_CONFIG_DIR="$trial" ZELLIJ_SOCKET_DIR="$trial/sockets"
  zellij -s "$session"
)
```

Run `sh scripts/terminal-cells.sh`, then `cat`. Split the pane, move focus and check the mode label. With trial defaults press Ctrl+O then d to detach. From the same shell run `ZELLIJ_CONFIG_DIR="$trial" ZELLIJ_SOCKET_DIR="$trial/sockets" zellij attach "$session"`. Type into the original `cat` and end it with Ctrl+D. Exit the trial shells before discarding the directory. For a persistent choice, copy the desired KDL files into the `themes/` directory of your Zellij configuration without replacing existing files. Record the previous theme keys before selecting. Restore them before removing just the added files.

**Local observation.** In kitty 0.45.0 on Linux under Xvfb (120 × 30), Zellij 0.46.2 loaded fixed and paired Sun and Moon. All 16 Alola ANSI slots survived in the pane. Focus, mode and a failed command were distinct. The same `cat` accepted input after reattachment. A separate [Pi trial](PI.md#client-evidence-and-remaining-checks) used plain white and black terminal backgrounds. When a white client and a black client attached simultaneously to a paired session, Zellij switched its tab and status bars session-wide to `alola-moon` and kept Moon on the white client after the black client exited. If clients have different backgrounds or the pair misses a change, pin a matching fixed appearance.

## Who paints the text?

Follow a failed command from its exit code to a visible cell. Each layer can be tested or removed independently. Alola provides optional [tmux](#try-tmux) and [Zellij](#try-zellij) UI themes. Shell and individual CLI configurations remain proposals.

| Layer | What to tune or inspect | Boundary |
| --- | --- | --- |
| Emulator | Default foreground and background, cursor, mouse selection and slots 0–15. Check bold, dim, minimum contrast and opacity. | It receives cells and control sequences. It cannot identify a path, successful exit or syntax token. An explicit RGB path can stay blue after changing ANSI blue. |
| [tmux](https://man7.org/linux/man-pages/man1/tmux.1.html) | [Try the two UI themes](#try-tmux). Status, active pane border, copy-mode selection, messages and menus. Compare inner `TERM` with the [outer RGB capability](https://github.com/tmux/tmux/wiki/FAQ#how-do-i-use-rgb-colour) of each client. | A status theme cannot repair an incorrect capability declaration. Capture the pane and check the final screen separately. |
| [Zellij](https://zellij.dev/documentation/themes.html) | [Try the two UI themes](#try-zellij). Check frames, mode labels, tabs and command exits. | Test the UI and pane content separately. Plugins may draw their own text. Verify notification delivery to Pi inside the pane. |
| Shell and prompt | [Bash](https://man7.org/linux/man-pages/man1/bash.1.html) prompt escapes need `\[` and `\]` around nonprinting runs. [Starship](https://starship.rs/config/) has palettes and module styles. Try a short path in slot 4, plain input and a literal failed status in 1. | The prompt owns its segments. Reset before input. Test long and CJK paths, wraps and history editing. Leave startup files alone. |
| File listing and search | Compare [GNU ls](https://man7.org/linux/man-pages/man1/ls.1.html) `--color=auto` with plain output. In [ripgrep](https://github.com/BurntSushi/ripgrep/blob/master/GUIDE.md) test `--colors` for path, line and match. In [fzf](https://github.com/junegunn/fzf/blob/master/man/man1/fzf.1) compare the current row, matched letters, pointer and multi-select marker. | Keep line numbers and markers. Test TTY and piped output separately. Do not force escapes into a pipe. |
| Review and paging | [Git](https://git-scm.com/docs/git-config) `color.diff` chooses patch colors. Compare `git --no-pager diff` with [delta](https://dandavison.github.io/delta/configuration.html), and [bat](https://github.com/sharkdp/bat) with and without paging. | A highlighter can replace Git's colors or emit its own RGB backgrounds. Keep the signs. Test the raw output first and leave pager defaults intact. |

Start with examples and probes. Consider separate opt-in snippets only when a specific failure recurs. A change to a prompt or status line should never be needed to read the default shell.

## Host batches

Advance each adapter on its own evidence. Reuse one [ANSI table](#standalone-terminal-profiles) and the [display matrix](DISPLAY.md#verification-matrix). The first four adapters have live Linux trials; iTerm2, Windows Terminal, foot and Konsole have offline-validated files awaiting live host checks.

| Batch and reason | Adapter and experiment |
| --- | --- |
| 1 · Isolate the full mapping | [kitty](https://sw.kovidgoyal.net/kitty/conf/) on Linux (live trials passed). Repeat cursor, selection and slot checks on macOS. |
| 2 · Reuse colors across formats | Ghostty themes, Alacritty TOML and [WezTerm schemes](https://wezterm.org/config/appearance.html) passed live Linux trials. Test Ghostty and WezTerm with real desktop appearance changes. |
| 2 · Cover native desktop settings in parallel | [iTerm2](https://iterm2.com/documentation-preferences-profiles-colors.html) (`.itermcolors` generated & `plistlib`-validated; needs macOS trials for selected-text replacement, minimum contrast, bold and cube remapping). [Windows Terminal](https://learn.microsoft.com/en-us/windows/terminal/customize-settings/color-schemes) (JSON schemes generated & schema-validated, intentionally omitting `selectionBackground`; needs PowerShell and WSL live trials). |
| 3 · Cover desktop variants and constrained hosts | [foot](https://manpages.debian.org/testing/foot/foot.ini.5.en.html) (`foot 1.25.0 --check-config` passed; needs live Wayland trial) and [Konsole](https://docs.kde.org/stable_kf6/en/konsole/konsole/profiles.html) (`.colorscheme` generated & validated; needs live KDE trial). [GNOME Terminal](https://help.gnome.org/gnome-terminal/app-colors.html), GNOME Console, [xterm](https://invisible-island.net/xterm/ctlseqs/ctlseqs.html) and [Terminal.app](https://support.apple.com/guide/terminal/change-profiles-text-settings-trmltxt/mac) remain proposals. |

## Read a CLI workflow

Run this [trial](../scripts/terminal-workflow.mjs) from the repository root in separate Sun and Moon terminals on a POSIX host. Node.js 22+ and Git suffice for the signed patch. Missing tools and Neovim versions below 0.12 print `[skip]`. With Neovim 0.12+, the trial runs the assertion below and shows its exit status. Starship can style the prompt unless `TERM=dumb`.

```sh
node scripts/terminal-workflow.mjs
node scripts/terminal-workflow.mjs --pick
NO_COLOR=1 node scripts/terminal-workflow.mjs
```

1. Follow `spec.lua:3` and exit 1 to the two ripgrep hits in `theme.lua`. By default fzf filters the filenames without opening its UI. With `--pick`, move the `>` pointer to `theme.lua` and press Enter. Esc skips selection. The same fix plays either way.
2. Read the corrected call in bat’s ANSI output. Find the literal minus and plus in Git and delta, then the Chinese success message and exit 0. Repeat inside tmux. Compare with plain output in a pipe.
3. Each run uses a temporary home and copies of the [Lua fixture](../examples/theme.lua), removes them on completion and leaves the terminal palette, shell startup and pager settings alone. These styles apply only to the trial.

In an isolated Linux tmux 3.6 pane, Neovim 0.13.0 and Starship 1.22.1 showed both statuses. ripgrep 16.0.0 used blue paths, fzf 0.67.0 underlined the current match, and bat 0.25.0 used ANSI syntax colors. Git 2.53.0 and delta 0.18.2 kept both signs in slots 1 and 2. Redirected output contained no escapes. These are pane and stream checks. Font rendering, personal prompts and interactive pagers still need reader trials.

## One fix across two surfaces

This optional exercise pairs a shell with Neovim. For a shell-only failure, run `false` followed immediately by `printf '[!] exit %s\n' "$?"` in a POSIX shell and check for `[!] exit 1`.

Save the [Lua example](PALETTE.md) as `theme.lua` in a disposable directory. Append `return name` and start with the hard-coded argument below. Save this test as `spec.lua` and run `nvim --clean --headless -l spec.lua` before and after the edit. The test fixes its own appearance, so it should fail first even if the editor uses Moon.

```lua
vim.o.background = "light"
local name = dofile("theme.lua")
assert(name == "alola-sun",
  "期望 Sun，得到 " .. name)
print("[ok] 浅色模式")
```

```diff
-local name = theme("dark")
+local name = theme(vim.o.background)
```

Keep both surfaces flat on `canvas`. Reserve the five-color fan for identification. Read the panes in this order, using the [group mappings](NEOVIM.md) in both appearances.

| Step | What should remain visible |
| --- | --- |
| Locate | Read `spec.lua:3` in the shell. Use `muted` for time, blue for paths, red for `[E]` and plain text for the message. An exit code or `[!]` survives color loss. A failed assertion alone adds no editor diagnostic. |
| Inspect | Split the test beside the code. Keep `ink` in both, use `line` only for the separator. The active pane gets `row` and a bold `accent` line number. Only the focused pane shows a solid caret where supported. Keep literal mode labels such as `NORMAL`, `INSERT`, `VISUAL` or `TERMINAL` when supplied. Quiet the inactive status line, never the code. |
| Find and edit | Search for `theme`. Both hits are underlined. Compare `ink` on `hit` with the bold current match on `accent`. A selection uses `canvas` on `ink`, even over syntax. In a separate overlap test, select a hit on a changed line with a warning. Clear selection and search in turn and inspect the returned colors and underline. |
| Complete | Show a raised `panel` with `muted` border and bold italic `ink` title. Native selection uses `canvas / ink`. Blink uses its normal link to `PmenuSel`. Verify that the label and icon take the same selected foreground in the [tested layouts](NEOVIM.md). |
| Review and rerun | Keep `-` and `+` on `minus` and `plus` in the editor. In split diff, deletion filler has no source text. Underline changed spans on `row`. In Git output, use slots 1 and 2 on the plain canvas. Read `[ok] 浅色模式` and exit 0. Check CJK cell width next to ASCII and a wrapped path. |

Use `:Inspect` on the definition and call. Check for bold italic `ink` on definitions and `fn` on calls. Language servers can distinguish declarations and definitions with modifiers. An actual diagnostic adds an undercurl with severity `sp`, leaving syntax intact. Keep `E/W/I/H` or message text where enabled. Test without undercurl. Preserve priorities, signs, focus events and custom status lines. Leave Azalea’s default, `mini.statusline` and `Devon*` links alone. Check Devon’s border, title and filter after switching. The plugin leaves Blink’s own selection link intact.

## Standalone terminal profiles

All eight terminal ports use these **foreground / background** pairs for opaque cells (with documented exceptions for Windows Terminal selection and Konsole cursor/selection). All values come from [Sun](../palette/sun.json) and [Moon](../palette/moon.json) except the derived brights and pure white.

| Cell | Sun | Moon |
| --- | --- | --- |
| Default · `ink / canvas` | `#0F2F4B / #EEE9DF` | `#FFF1D8 / #313B49` |
| Block cursor · text / fill | `#EEE9DF / #A83820` | `#313B49 / #B2D5F7` |
| Selection · text / fill | `#EEE9DF / #0F2F4B` | `#313B49 / #FFF1D8` |

Use `accent` for a bar or outline. If the host cannot also replace selected text, keep its native selection and test colored runs. Filling with `ink` alone would hide default text at 1.00∶1. A native reverse can also fail on an already poor pair.

| ANSI · normal / bright | Source of normal | Sun | Moon |
| --- | --- | --- | --- |
| 0 / 8 · black | Sun `ink` | `#0F2F4B / #45646A` | `#0F2F4B / #C6C1B1` |
| 1 / 9 · red | `remove` | `#A12B3A / #A73846` | `#FFA79D / #FFBAB3` |
| 2 / 10 · green | `add` | `#256842 / #32714D` | `#94D7A2 / #ACE0B6` |
| 3 / 11 · yellow | `number` | `#835603 / #8A6012` | `#FFCF75 / #FFDA93` |
| 4 / 12 · blue | `fn` | `#145C96 / #22669C` | `#98CEFD / #AFD9FD` |
| 5 / 13 · magenta | `keyword` | `#A42654 / #A9335E` | `#D8BAF0 / #E1C9F3` |
| 6 / 14 · cyan | `str` | `#006B58 / #0F7462` | `#75D6BE / #93DFCC` |
| 7 / 15 · white | Moon `ink` | `#FFF1D8 / #FFFFFF` | `#FFF1D8 / #FFFFFF` |

Keep 0 dark and 7 light in both profiles so explicit black on white stays at 12.32∶1. Use `muted` for 8. For 9–14 round each 8-bit sRGB channel of slots 1–6 to the nearest integer after mixing toward white, `c + (255 − c) × t`. Use `t = 0.06` in Sun to retain at least 4.5∶1 on paper and `0.22` in Moon for a visible lift without washing out the hues. These six shades per profile stay local to the terminal. Use weight or labels as well.

### Where contrast breaks

[Relative luminance](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), ratios to 1 before blending. Aim for 7 for body text and 4.5 for secondary text. Include bad cases in reviews.

| Foreground / background | Sun | Moon |
| --- | ---: | ---: |
| Default or inverted selection | 11.36 | 10.16 |
| Block cursor text / fill | 5.34 | 7.42 |
| Lowest of 1–6 and 9–14 on canvas | 4.61 | 6.08 |
| 8 / canvas · timestamps | 5.29 | 6.30 |
| 0, 7, 15 respectively / canvas | 11.36, 1.08, 1.21 | 1.21, 10.16, 11.34 |
| 7 / 1 · white on red | 6.44 | 1.67 |
| 0 / 2 · black on green | 2.05 | 8.18 |
| 0 / 3 → 8 / 3 · bold shifts black on yellow | 2.16 → 1.00 | 9.44 → 1.24 |
| Other appearance’s 1 / current canvas | 1.54 | 1.58 |

Only 56 of 256 ordered ANSI pairs in Sun and 30 in Moon reach 4.5, counting same-slot pairs at 1.00. Prefer colored text on the default background. Shell prompts, [Git](https://git-scm.com/docs/git-config) and loggers choose their own escapes. Standard error has no inherent red.

[SGR](https://invisible-island.net/xterm/ctlseqs/ctlseqs.html) 30–37 and 40–47 set normal foregrounds and backgrounds. 90–97 and 100–107 select brights. Reset a prompt segment with 0, or restore default colors with 39/49. Explicit 30/37 can disappear. Compare 31, `1;31` and 91. [WezTerm’s default bold policy](https://wezterm.org/config/lua/config/bold_brightens_ansi_colors.html) can move 1 to 9. Do not rely on the shift or change the user’s policy.

## Switching across layers

- **Host emulator.** Save the current profile and automatic policy. Select a fixed pair member or use the host’s light/dark rule if available. Restore the saved settings before removing the profiles. As a [format example](https://wezterm.org/config/appearance.html), WezTerm separates `foreground/background`, `cursor_fg/cursor_bg/cursor_border`, `selection_fg/selection_bg` and `ansi/brights`. Choose each profile explicitly.
- **Editor.** The `alola` scheme reads [`background`](https://neovim.io/doc/user/options/#%27background%27) on load. Fixed `alola-sun` and `alola-moon` ignore it. Allow a deliberate mismatch. Do not write back to the host, send palette escapes, force RGB or install a second appearance watcher. Re-select the previous scheme to leave.
- **Multiplexer.** Check outer capabilities and the terminal type inside a pane. Status lines, borders and inactive panes have their own colors. Preserve user settings. Both [tmux](#try-tmux) (`ports/tmux/alola-{sun,moon}.conf`) and [Zellij](#try-zellij) (`ports/zellij/alola-{sun,moon}.kdl`) UI files leave pane content on the outer terminal palette and keep inactive code undimmed.

## Separate experiment · Neovim’s embedded terminal

**Available opt-in (`vim.g.alola_terminal = true` or `1`, off by default).** Set the flag before loading Alola:

```lua
vim.g.alola_terminal = true
vim.cmd.colorscheme("alola")
```

- **New `:terminal`.** Off by default. When opted in on Alola (`alola`, `alola-sun` or `alola-moon`) with `termguicolors` enabled, [`lua/alola/terminal.lua`](../lua/alola/terminal.lua) writes buffer-local `b:terminal_color_0..15` from [`lua/alola/terminal_palette.lua`](../lua/alola/terminal_palette.lua) on [`TermOpen`](https://neovim.io/doc/user/terminal/#terminal-colors) using the resolved editor appearance (`alola-sun` → Sun, `alola-moon` → Moon, `alola` → `background`). If **any** local (`b:terminal_color_0..15`) or global (`g:terminal_color_0..15`) slot is already set, it skips the whole set and leaves `winhighlight` untouched. Earlier buffers opened before opt-in are never claimed. The [Neovim implementation](https://github.com/neovim/neovim/blob/v0.13.0/src/nvim/terminal.c#L618-L660) resolves local before global. The editor controls `Normal`, `TermCursor` and Visual selection separately from the host.
- **Running shell.** [`lua/alola/init.lua`](../lua/alola/init.lua) defines static `AlolaTerminalSun` and `AlolaTerminalMoon` groups so a claimed terminal keeps its opening `ink / canvas` with its slots across Sun ↔ Moon `:highlight clear` reloads. The two canvases measure 9.37∶1; the best single foreground between them gives only √9.37 ≈ 3.06 on the weaker side. Open a fresh shell for the new appearance’s colors. Alola never kills or replays a job.
- **Window isolation and recovery.** For windows displaying a claimed buffer, Alola appends only `Normal:AlolaTerminal<Side>,NormalNC:AlolaTerminal<Side>` to window-local [`winhighlight`](https://neovim.io/doc/user/options/#%27winhighlight%27), preserving existing entries (such as Azalea’s `StatusLine*`). It skips windows with a custom highlight namespace (set via `nvim_win_set_hl_ns`, distinct from Neovim’s internal `winhighlight` namespace) or a non-owned `Normal`/`NormalNC` entry (matched case-insensitively), strips inherited entries from splits that open non-terminal buffers, and removes only unchanged Alola-owned entries on buffer replacement. To opt out or recover, set `vim.g.alola_terminal = false` and reload Alola, or switch to another colorscheme: Alola removes its unchanged `winhighlight` entries, preserves any user overrides and running PTY jobs, and clears the `AlolaTerminal` augroup.

[Azalea at 1f80ebc](https://github.com/poryatlas/azalea.nvim/blob/1f80ebcd6a08d7d291711929c9502b2453bbfafe/lua/azalea/core/terminal.lua#L13-L44) sets its marker after opening, so `terminal.lua` tracks buffer identity directly. Headless lifecycle checks on Neovim 0.12.0, 0.12.7 and 0.13.0 (`scripts/test-neovim.lua`) verified default-off, earlier-buffer exclusion, non-RGB and pre-configured slot skips, open → hide → switch → show → live `sh` input → split inheritance → custom namespace/conflict skips → exit → reopen, failed colorscheme switches, and clean recovery; physical-display and live Azalea session checks remain open.

## Evidence and next checks

- **Isolated observations.** Clean Neovim 0.12.0, 0.12.7 and 0.13.0 with an attached grid UI and a real shell, using probe colors. In RGB, 31, bold 31 and `38;5;1` kept slot 1. 91 used 9. Changing `background` and both variables changed the default surface but left old and new output in the same shell on its opening colors. A hidden and redisplayed buffer did not fire `TermOpen` again. A new job read the new value. A local `Normal`/`NormalNC` mapping restored the tested background under text and blank cells. The indexed UI received indices. No low-color guarantee.
- **Azalea module alone.** On all three versions the `<leader>tt` callback reopened the same buffer and job in a 12-line split. The test mapping survived loss of focus and another hide/show with the existing status line entries intact. Exiting the shell and toggling again created a new job with the new color.
- **Fixture.** Neovim 0.13.0 returned 1 then 0 for the Lua fix. Git 2.53.0 emitted 31/32 for removed/added text. An isolated tmux 3.6 pane capture retained indexed and direct RGB sequences. This checks stored output only.
- **kitty profiles on Linux.** On kitty 0.45.0 under Xvfb, Sun → Moon → Sun in fresh windows passed directly and through an isolated tmux 3.6 server. We sampled the canvas, all 16 swatch centers, block cursor and mixed selection text and fill. The strip showed the signs, CJK and `[!] exit 1` after reset. A separate control window stayed pixel-identical. Forced 37/97 on Sun and 30 on Moon were faint as predicted.
- **Ghostty and Alacritty on Linux.** Ghostty 1.3.0-dev (GTK) and Alacritty 0.16.1 under Xvfb, 70 × 13 cells, DejaVu Sans Mono at 12 pt. Both passed Sun → Moon → Sun in fresh windows directly and through isolated tmux 3.6. The canvas, 16 swatch centers, block cursor fill, selection across blue, red and green text, indices 24/117 and the two RGB probes matched. The nearest sampled cursor glyph pixel in Alacritty differed by up to four levels per channel. Control windows and reopened defaults matched their original frames.
- **Ghostty and Alacritty bold.** With defaults, 31, bold 31 and `38;5;1` used slot 1. Explicit 91 used 9. Enabling [Ghostty `bold-color = bright`](https://ghostty.org/docs/config/reference#bold-color) or [Alacritty `colors.draw_bold_text_with_bright_colors`](https://alacritty.org/config-alacritty.html#colors) moved bold 31 to 9.
- **Switching and recovery.** In separate direct trials we reloaded a temporary Ghostty theme by name or changed an Alacritty import with live reload. The same `cat` process accepted input after default → Sun → Moon → Sun → default. All 16 existing swatches repainted, including in scrollback after `seq 1 54` and Shift+Home. The original frames returned after dismissing notifications. Simulated light and dark preferences in libadwaita selected the expected Ghostty pair member at startup.
- **WezTerm on Linux.** Build 20240203-110809-5046fc22, Xvfb, software rendering, 70 × 13. Sun → Moon → Sun passed directly and through isolated tmux 3.6 for the canvas, 16 swatches, mixed selection, cursor fill, reset, 24/117 and RGB. The closest cursor glyph sample differed by up to three levels per channel. Bold 31 used 9 by default and 1 with `bold_brightens_ansi_colors = false`. Explicit 91 stayed at 9 and `38;5;1` at 1.
- **Appearance and fonts.** Simulated Linux portal notifications switched one live WezTerm window Sun → Moon → Sun. The canvas and all 16 slots repainted and the same `cat` process accepted input. A separate control stayed pixel-identical with JetBrains Mono and an explicit Noto Sans Mono CJK SC fallback. Without the explicit fallback, Chinese glyphs turned into boxes on refocus in one run. Check font coverage separately.
- **Loopback OpenSSH and conflicting clients.** Over isolated localhost OpenSSH (`AcceptEnv LANG LC_*`) from kitty 0.45.0 with Alola Sun and Moon, `sh scripts/terminal-cells.sh` preserved all 16 ANSI slots, 256-color indices (24/117) and direct RGB probes. See [display checks](DISPLAY.md#verification-matrix) for SSH hops into Neovim, Pi, tmux and Zellij and for simultaneous light/dark client conflicts.
- **Offline-validated Batch 2/3 ports.** `foot 1.25.0 --check-config` accepted both foot files directly and via `include=`. Python `plistlib` parsed both iTerm2 `.itermcolors` plists; Microsoft’s official `profiles.schema.json` (`SchemeList.items`) validated both Windows Terminal JSON files; Python `configparser` and contrast tests validated both Konsole `.colorscheme` files (including `ForegroundFaint` = `muted` at 5.29∶1 Sun / 6.30∶1 Moon). Live rendering on macOS, Windows, Wayland and KDE remains untested.
- **Headless tmux UI themes & opt-in Neovim `:terminal`.** Isolated tmux 3.6 sourced `ports/tmux/alola-sun.conf` and `ports/tmux/alola-moon.conf` cleanly and switched all 18 UI options without touching `window-style`, `window-active-style` or status formats. `scripts/test-neovim.lua` verified the opt-in `g:alola_terminal` lifecycle with real `sh` PTYs on Neovim 0.12.0, 0.12.7 and 0.13.0. Neither replaces physical-display or live Azalea visual checks.
- **Open.** Test real desktop appearance changes, live iTerm2 (macOS), Windows Terminal (PowerShell/WSL), foot (Wayland), Konsole (KDE), tmux UI themes and `g:alola_terminal` on physical displays (including live Azalea sessions), cross-host SSH, user contrast adjustments, indexed-only Zellij, `zellij terminal`, 16/8-color fallbacks and physical displays. See the [editor checks](DISPLAY.md) for prior evidence.
