# Alola roadmap

**English** · [简体中文](ROADMAP.zh-CN.md)

[Overview](../README.md) · [Design](DESIGN.md) · [Palette](PALETTE.md)

**No releases yet.** The current work is a design review. All version numbers below are proposed milestones with no target dates.

## Now · Review Sun and Moon

- Compare the [Sun](../assets/fan-sun.svg) and [Moon](../assets/fan-moon.svg) emblems at 52 and 64 px on light and dark backgrounds. Check that the fan and its sun or moon are legible at both sizes.
- Check that [Sun](../palette/sun.json) and [Moon](../palette/moon.json) define the same roles. Use the [Lua sample and one-line diff](PALETTE.md) to compare both appearances. Record text contrast on the canvas and current row. Flag any confusion between selection, addition and deletion.
- Before implementing the Neovim plugin, list missing roles for diagnostics, search, selection, tool states and terminal colors. Record which need shared values and which depend on the client.

## Proposed milestones

Test each tool separately. Install Alola in a clean configuration and confirm that the active theme stays unchanged. Select Sun, switch to Moon, return to Sun, then restore the previous theme and remove Alola. Reopen the client and check that the original appearance persists.

### v0.1 · Neovim

Review the [Neovim proposal](NEOVIM.md) for switching behavior, highlight mappings and the test plan.

Load the standalone plugin in plain Neovim. Change `background` in both directions and try both fixed choices. Verify that syntax, diagnostics, search and diff highlights return to their original colors after a round trip. Check truecolor over SSH and record any loss of contrast with fewer colors.

Try Alola in Azalea.nvim without changing its default. Check that Devon.nvim popups, the selected Blink completion and the status line remain legible. Neither project is a dependency.

### v0.2 · T3 Code

Load one theme with both appearances on web and desktop. Distinguish hover from selection in the sidebar, locate focus in the composer and read user messages, code blocks, terminal output, errors and diffs. Document any differences between clients.

### v0.3 · Pi Coding Agent

Validate both JSON files against the schema in [Pi's theme guide](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/themes.md). Test each fixed choice. On terminals that report appearance changes, confirm that the pair switches with the terminal. Compare truecolor and 256-color output for Markdown, code, tool results, diffs and thinking borders. Record suitable terminal backgrounds and when to choose a fixed theme.

### v1.0 · Cross-client verification

Compare the same Lua edit, diff and bilingual messages across all three tools using English and Simplified Chinese. Publish tested versions, contrast results, known exceptions and recovery steps. Report automated checks for role coverage, reproducible generation, contrast and loading separately from screenshots and observations in real clients.

## Open decisions

Choose minimum client versions and a fallback for limited-color terminals after the trials. Decide whether to bundle the Pi files via [`pi.themes`](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/packages.md). Before distribution, settle the code license and review [artwork reuse](credits.md) separately.
