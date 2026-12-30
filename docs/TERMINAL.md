# Alola for Neovim and the terminal

**English** · [简体中文](TERMINAL.zh-CN.md)

[Neovim guide](NEOVIM.md) · [Palette](PALETTE.md) · [Roadmap](ROADMAP.md)

**Terminal profiles are proposals.** The [Neovim plugin](NEOVIM.md) only colors the editor. The profiles below would color the terminal emulator running it.

Compare a shell beside the [single-pane editor](../README.md) at the same font size. In Sun, let the warm gray paper continue across the split. In Moon, keep the command and its output in warm ivory. Use blue for the path and quieter text for the time. Long runs of blue metadata can cool the whole page. Check the [RGB, 256-color and ANSI measurements](DISPLAY.md) before assigning small text to an ANSI slot.

## One fix across two surfaces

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

These are proposed **foreground / background** pairs for opaque cells. All values come from [Sun](../palette/sun.json) and [Moon](../palette/moon.json) except the derived brights and pure white.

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

## Who controls switching?

- **Host emulator.** Save the current profile and automatic policy. Select a fixed pair member or use the host’s light/dark rule if available. Restore the saved settings before removing the profiles. As a [format example](https://wezterm.org/config/appearance.html), WezTerm separates `foreground/background`, `cursor_fg/cursor_bg/cursor_border`, `selection_fg/selection_bg` and `ansi/brights`. Choose each profile explicitly.
- **Editor.** The `alola` scheme reads [`background`](https://neovim.io/doc/user/options/#%27background%27) on load. Fixed `alola-sun` and `alola-moon` ignore it. Allow a deliberate mismatch. Do not write back to the host, send palette escapes, force RGB or install a second appearance watcher. Re-select the previous scheme to leave.
- **Multiplexer.** Check outer capabilities and the terminal type inside a pane. Status lines, borders and inactive panes have their own colors. Preserve user settings. For an optional profile, try `ink / panel` on the status line, bold `accent` on the active pane title and `line` on dividers. Keep pane numbers for focus and leave inactive code undimmed.

## Separate experiment · Neovim’s embedded terminal

- **New `:terminal`.** Default to no intervention. With explicit opt-in and RGB, propose a buffer-local set of 16 at [`TermOpen`](https://neovim.io/doc/user/terminal/#terminal-colors), using the resolved editor appearance. Skip the whole set if any slot is already configured locally or globally. Never claim earlier buffers. The [Neovim implementation](https://github.com/neovim/neovim/blob/v0.13.0/src/nvim/terminal.c#L618-L660) resolves local before global. The editor controls `Normal`, `TermCursor` and Visual selection separately from the host.
- **Running shell.** Keep its opening `ink / canvas` with its slots, even across Sun ↔ Moon. The two canvases measure 9.37∶1. The best single foreground between them gives only √9.37 ≈ 3.06 on the weaker side. Offer a fresh shell for new colors. Never kill or replay a job.

For opted-in buffers, append only `Normal` and `NormalNC` to window-local [`winhighlight`](https://neovim.io/doc/user/options/#%27winhighlight%27). Preserve existing status line mappings. Skip conflicting groups and highlight namespaces. Recheck each view on display and theme reload. Test cursor and selection separately. On buffer replacement, remove only unchanged entries we own. On opt-out or leaving Alola, also stop handling new sessions. The live PTY’s indexed colors may still clash after exit. Preserve the job and offer a fresh session.

[Azalea at 1f80ebc](https://github.com/poryatlas/azalea.nvim/blob/1f80ebcd6a08d7d291711929c9502b2453bbfafe/lua/azalea/core/terminal.lua#L13-L44) sets its marker after opening. Track the buffer identity. Test open → hide → switch → show → type → exit → open, then two views of one buffer. No editor window should inherit the old background.

## Evidence and next checks

- **Isolated observations.** Clean Neovim 0.12.0, 0.12.7 and 0.13.0 with an attached grid UI and a real shell, using probe colors. In RGB, 31, bold 31 and `38;5;1` kept slot 1. 91 used 9. Changing `background` and both variables changed the default surface but left old and new output in the same shell on its opening colors. A hidden and redisplayed buffer did not fire `TermOpen` again. A new job read the new value. A local `Normal`/`NormalNC` mapping restored the tested background under text and blank cells. The indexed UI received indices. No low-color guarantee.
- **Azalea module alone.** On all three versions the `<leader>tt` callback reopened the same buffer and job in a 12-line split. The test mapping survived loss of focus and another hide/show with the existing status line entries intact. Exiting the shell and toggling again created a new job with the new color.
- **Fixture.** Neovim 0.13.0 returned 1 then 0 for the Lua fix. Git 2.53.0 emitted 31/32 for removed/added text. An isolated tmux 3.6 pane capture retained indexed and direct RGB sequences. This checks stored output only.
- **Before shipping.** Review the editor and terminal profiles in multiple hosts before trying embedded colors. Record real screenshots, switching and recovery. See the [editor checks](DISPLAY.md) for results so far. Companion profiles and SSH remain untested.
