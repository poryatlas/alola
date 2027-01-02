# Alola roadmap

**English** · [简体中文](ROADMAP.zh-CN.md)

[Overview](../README.md) · [Design](DESIGN.md) · [Palette](PALETTE.md) · [Display checks](DISPLAY.md)

**Design review · First alpha pre-release ([v0.1.0-alpha.1](V0.1_ALPHA_RELEASE.md)), no stable release yet.** The standalone Neovim plugin already has Sun and Moon, 20 shared roles, a 256-color fallback, an optional filetype seal and an opt-in embedded `:terminal` experiment (`g:alola_terminal`). You can also try Sun and Moon locally in kitty, Ghostty, Alacritty, WezTerm, tmux, Zellij and Pi. Terminal, Neovim and Pi have **equal first priority** for design and implementation. T3 Code follows later.

## Daily use and release readiness

Keep both [palettes](PALETTE.md) fixed while readers compare the same tasks. Each client can ship independently. Neovim and Pi work on an ordinary terminal. Match Pi’s appearance to its background.

| Target | Evidence so far | Next trial and recovery |
| --- | --- | --- |
| [Terminal](TERMINAL.md) | Linux Xvfb trials of kitty, Ghostty, Alacritty and WezTerm. The [CLI trial](TERMINAL.md#read-a-cli-workflow) exercised Neovim, Starship, ripgrep, fzf, bat, Git and delta in tmux. Optional [tmux UI themes](TERMINAL.md#try-tmux) (`ports/tmux/`) passed headless tmux 3.6 option checks. iTerm2, Windows Terminal, foot and Konsole passed offline checks only. | Try iTerm2 on macOS, PowerShell and WSL on Windows Terminal, foot on Wayland, Konsole on KDE, and tmux UI themes on physical displays. Check desktop switching, CJK fallback on refocus, personal prompts and cross-host SSH. Keep the original window open and close the trial if text disappears. |
| [Neovim](NEOVIM.md#cross-language-reading-trial) | Eleven grid trials, including Rust and TypeScript, agreed on 0.12.0, 0.12.7 and 0.13.0. Four [language server trials](NEOVIM.md#read-with-a-language-server) and a [narrow Azalea window](NEOVIM.md#read-a-narrow-azalea-window) with Devon and supplied Blink candidates cover different layers. The opt-in [`g:alola_terminal`](TERMINAL.md#separate-experiment--neovims-embedded-terminal) experiment passed headless PTY lifecycle tests on 0.12.0, 0.12.7 and 0.13.0. | Ask independent readers to follow a definition, test, exit and call through long code. Include HTML, custom components, Markdown and real completion sources. Check `g:alola_terminal` on physical displays and in live Azalea sessions. If the hierarchy breaks, record the capture and restore that highlight link. |
| [Pi Coding Agent](PI.md) | Pi 1.12.0 loaded both RGB and indexed themes. [Renderer checks](PI.md#client-evidence-and-remaining-checks) include partial replies, cancellation and narrow windows. [Faint counters](DISPLAY.md#a-faint-pi-search-counter), competing clients and loopback SSH have separate recovery trials. | Try a live model, installed extensions, physical displays and cross-host SSH. Pin a matching theme if clients disagree. On an RGB path check `PI_TRUE_COLOR=1`, otherwise try `--pi-256`. Restore the prior selection if text loses contrast. |

**Next review.** Follow one failed check through all three clients. Collect first impressions before explaining the [reading priorities](DESIGN.md#reading-priorities). Compare them with the [automated checks](../.github/workflows/checks.yml) for generated files, Neovim cells and Pi components. Record hosted results only after the workflow runs.

## Reproducible review

1. Work in disposable profiles. Record the previous selection, automatic policy and existing jobs. Installing files alone should change nothing. Select Sun → Moon → Sun explicitly, keeping the terminal background suitable for Pi. Restore the original policy, remove only the trial files, reopen and check both the original and an untouched session.
2. Follow the [Lua change](TERMINAL.md#one-fix-across-two-surfaces) from a failed assertion to a fix and a diff with explicit addition and deletion signs. Use the same [bilingual note](../examples/reading/prints.md) for prose and embedded code. The fixtures can be read separately in each client. Use the [display matrix](DISPLAY.md#verification-matrix) to select routes.
3. Alternate the first appearance between readers. Hold font, weight, width, zoom, opacity and brightness fixed. Start without the seal. Record the first thing noticed, how the reader found their place after an interruption, and the source of warmth after several minutes on a dense page and an empty split. Compare one change at a time in both appearances.
4. Keep measurements, reader impressions, [illustrations](../README.md), offline tests and CI separate. Use the [review template](../.github/PULL_REQUEST_TEMPLATE.md). Return a change if the paper or lettering loses its warmth, a state depends on hue alone or required text misses the [contrast targets](PALETTE.md#contrast-targets). Record the failing pair, fallback and retest. Leave private material and captures outside the repository.

## Later work and open decisions

- Expand [terminal coverage](TERMINAL.md) by host (GNOME Terminal, xterm and Terminal.app remain proposals) and test optional multiplexer and CLI styling separately. Keep the embedded shell experiment (`g:alola_terminal`) opt-in and verify it on physical displays and live Azalea sessions. Repeat Azalea, Devon and Blink integration checks without changing their defaults. Decide which client versions, 16/8-color fallback paths and Pi appearance signals the evidence supports. Consider [Pi packaging](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/packages.md) after independent file loading works.
- **T3 Code** remains planned for web and desktop. Review both appearances in one theme, sidebar hover and selection, composer focus, replies, code blocks, terminal output, errors and diffs.
- The code license ([MIT](../LICENSE)) and [artwork reuse boundary](credits.md#reuse) are settled for the alpha pre-release; standalone release archives ship only MIT-licensed runtime theme files. Before a stable release, compare the same edit and bilingual messages across clients on physical displays and publish tested versions, known exceptions and recovery instructions with separate client and CI results.
