# Alola roadmap

**English** · [简体中文](ROADMAP.zh-CN.md)

[Overview](../README.md) · [Design](DESIGN.md) · [Palette](PALETTE.md)

**No releases yet.** The standalone [Neovim plugin](NEOVIM.md) implements both palettes and the optional filetype seal. Use the [art guidelines](DESIGN.md#art-guidelines) as the baseline for revisions. All version numbers below are proposed milestones with no target dates.

## Now · Review the running theme

1. Open the [Lua example](../examples/theme.lua) in a [clean session](../README.md). Alternate which appearance readers see first. Record what they notice in their own words before sharing the [design rationale](DESIGN.md).
2. Ask readers to locate the current line, jump between `theme` matches, dismiss completion and identify the added line in the [patch](PALETTE.md). Repeat with a real file they read often. Record the terminal, multiplexer, font, color mode and any place they lost track.
3. Keep the window and brightness fixed. Ask how the background feels after several minutes. If Sun feels too bright, compare one darker canvas with the original in the same client, then check the current line and menu again. In Moon, compare a single pane with a split before changing a color.
4. Reproduce each issue under the same [display conditions](DISPLAY.md). Change one thing, repeat the task and check the other appearance. Keep observations about the running theme separate from comments on the [illustrations](../README.md) and emblems.

## Proposed milestones

Test each tool separately. Install Alola in a clean configuration and confirm that the active theme stays unchanged. Select Sun, switch to Moon, return to Sun, then restore the previous theme and remove Alola. Reopen the client and check that the original appearance persists.

### v0.1 · Neovim

Use the [Neovim guide](NEOVIM.md) to reproduce the switching tests and review highlights in context. Check the [companion terminal profiles](TERMINAL.md) against the [display measurements](DISPLAY.md) with and without multiplexers. Treat embedded shells as a separate experiment.

Load the standalone plugin in plain Neovim. Change `background` in both directions and try both fixed choices. Verify that syntax, diagnostics, search and diff highlights return to their original colors after a round trip. Check truecolor over SSH and record any loss of contrast with fewer colors.

Try Alola in Azalea.nvim without changing its default. Check that Devon.nvim popups, the selected Blink completion and the status line remain legible. Neither project is a dependency.

### v0.2 · T3 Code

Load one theme with both appearances on web and desktop. Distinguish hover from selection in the sidebar, locate focus in the composer and read user messages, code blocks, terminal output, errors and diffs. Document any differences between clients.

### v0.3 · Pi Coding Agent

Validate both JSON files against the schema in [Pi's theme guide](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/themes.md). Test each fixed choice. On terminals that report appearance changes, confirm that the pair switches with the terminal. Compare truecolor and 256-color output for Markdown, code, tool results, diffs and thinking borders. Record suitable terminal backgrounds and when to choose a fixed theme.

### v1.0 · Cross-client verification

Compare the same Lua edit, diff and bilingual messages across all three tools using English and Simplified Chinese. Publish tested versions, contrast results, known exceptions and recovery steps. Report automated checks for role coverage, reproducible generation, contrast and loading separately from screenshots and observations in real clients.

## Open decisions

Confirm minimum client versions and decide how to handle terminals with fewer than 256 colors. Decide whether to bundle the Pi files via [`pi.themes`](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/packages.md). Before distribution, settle the code license and review [artwork reuse](credits.md) separately.
