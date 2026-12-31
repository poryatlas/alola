# Alola roadmap

**English** · [简体中文](ROADMAP.zh-CN.md)

[Overview](../README.md) · [Design](DESIGN.md) · [Palette](PALETTE.md) · [Display checks](DISPLAY.md)

**Design review · No releases.** The standalone Neovim plugin already has Sun and Moon, 20 shared roles, a 256-color fallback and an optional filetype seal. You can also try Sun and Moon locally in kitty, Ghostty, Alacritty, WezTerm, Zellij and Pi. Terminal, Neovim and Pi have **equal first priority** for design and implementation. T3 Code follows later.

## Three independent first increments

Keep both [palettes](PALETTE.md) fixed. Review the weight of a role in the running client before tuning a hex value. Each row can proceed and ship independently. A reader can use Neovim or Pi on an ordinary terminal without installing any Alola profile.

| Target and inputs | In this checkout | Next acceptance and rollback |
| --- | --- | --- |
| [Terminal](TERMINAL.md) · both palettes, ANSI table and isolated instances | kitty, Ghostty, Alacritty and WezTerm passed live Linux Xvfb checks (and kitty over loopback SSH). Offline-validated profiles are also generated for iTerm2, Windows Terminal (omitting `selectionBackground`), foot (`foot 1.25.0 --check-config`) and Konsole (`ForegroundFaint` = `muted`). | Run live host trials on iTerm2 (macOS), Windows Terminal (PowerShell/WSL), foot (Wayland) and Konsole (KDE), plus real desktop switching, Chinese font fallback on refocus and cross-host SSH. Close trial windows and keep the old profile if essential text disappears. |
| [Neovim](NEOVIM.md#cross-language-reading-trial) · plugin, original fixtures, pinned queries and optional servers | Nine grid comparisons (matching identically across Neovim 0.12.0, 0.12.7 and 0.13.0) informed built-in type, HTML/TSX tag (`@tag`, `@tag.jsx`/`@tag.tsx`) and Markdown (`@markup.*`, un-underlined URLs) links. [C++, Go, Python and TSX server trials](NEOVIM.md#read-with-a-language-server) and a side-by-side Pi comparison kept the 20-role palette fixed. | Run independent human reading reviews across long code, HTML, custom components and Markdown. If definitions, tests, exits or calls become hard to find, restore the affected link and record the overriding layer. |
| [Pi Coding Agent](PI.md) · both palettes, pinned keys and Pi 1.12.0 | Two truecolor themes with optional indexed output. [Syntax colors](PI.md#code-highlighting-in-pi), side-by-side Neovim reading, malformed reload recovery, missing-pair `system` fallback, `SGR 2` dim checks (kitty vs Alacritty), conflicting-client behavior and loopback SSH recovery (`PI_TRUE_COLOR=1` and `--pi-256`) are verified. | Test real model streaming, extensions, non-loopback SSH and physical displays. Pin a matching theme when clients conflict or detection fails; use `PI_TRUE_COLOR=1`, forwarded `COLORTERM` or `--pi-256` over SSH. Restore the previous choice on contrast or validation failure. |

**Suggested order of work.** All eight terminal port formats, nine Neovim fixtures and Pi recovery routes are now in place with the 20-role palette fixed. Next, run live host trials on macOS (iTerm2, kitty/Ghostty/WezTerm real desktop switching), Windows (Windows Terminal under PowerShell and WSL), Wayland (foot) and KDE (Konsole), alongside independent human reading reviews, live Pi model streaming and CI. Record results separately against the [reading priorities](DESIGN.md#reading-priorities).

## Reproducible review

1. Work in disposable profiles. Record the previous selection, automatic policy and existing jobs. Installing files alone should change nothing. Select Sun → Moon → Sun explicitly, keeping the terminal background suitable for Pi. Restore the original policy, remove only the trial files, reopen and check both the original and an untouched session.
2. Follow the [Lua change](TERMINAL.md#one-fix-across-two-surfaces) from a failed assertion to a fix and a diff with explicit addition and deletion signs. Use the same [bilingual note](../examples/reading/prints.md) for prose and embedded code. The fixtures can be read separately in each client. Use the [display matrix](DISPLAY.md#verification-matrix) to select routes.
3. Alternate the first appearance between readers. Hold font, weight, width, zoom, opacity and brightness fixed. Start without the seal. Record the first thing noticed, how the reader found their place after an interruption, and the source of warmth after several minutes on a dense page and an empty split. Compare one change at a time in both appearances.
4. Keep measurements, reader impressions, [illustrations](../README.md), offline tests and CI separate. Use the [review template](../.github/PULL_REQUEST_TEMPLATE.md). Return a change if the paper or lettering loses its warmth, a state depends on hue alone or required text misses the [contrast targets](PALETTE.md#contrast-targets). Record the failing pair, fallback and retest. Leave private material and captures outside the repository.

## Later work and open decisions

- Expand [terminal coverage](TERMINAL.md) by host and test optional multiplexer and CLI styling separately. Keep the embedded shell experiment opt-in. Repeat Azalea, Devon and Blink integration checks without changing their defaults. Decide which client versions, low-color paths and Pi appearance signals the evidence supports. Consider [Pi packaging](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/packages.md) after independent file loading works.
- **T3 Code** remains planned for web and desktop. Review both appearances in one theme, sidebar hover and selection, composer focus, replies, code blocks, terminal output, errors and diffs.
- Before distribution, compare the same edit and bilingual messages across clients. Publish tested versions, known exceptions and recovery instructions with separate client and CI results. Settle the code license and review [artwork reuse](credits.md) separately.
