<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/banner-moon.webp">
    <img src="assets/banner-sun.webp" width="100%" alt="Alola · A fan dance above the valley in sunlight or moonlight">
  </picture>
</h1>

**English** · [简体中文](README.zh-CN.md)

Alola brings the paper and ink of woodblock prints to [kitty](docs/TERMINAL.md#try-kitty), [Ghostty](docs/TERMINAL.md#try-ghostty), [Alacritty](docs/TERMINAL.md#try-alacritty), [WezTerm](docs/TERMINAL.md#try-wezterm), [Zellij](docs/TERMINAL.md#try-zellij), [Neovim](#try-it-in-neovim) and [Pi Coding Agent](docs/PI.md#trial-and-recovery), alongside optional [tmux UI themes](docs/TERMINAL.md#try-tmux) (`ports/tmux/`, checked headlessly on tmux 3.6, awaiting physical-display review) and additional offline-validated terminal profiles for [iTerm2, Windows Terminal, foot and Konsole](docs/TERMINAL.md#additional-terminal-profiles-awaiting-host-trials) awaiting live host checks. **Design review · Try each independently from this checkout or see the [v0.1.0-alpha.1 pre-release notes](docs/V0.1_ALPHA_RELEASE.md). No stable release yet.**

**Sun · Light.** The warmth is in the paper. Indigo ink sits on warm gray paper with a thin wash of apricot under the current line.

**Moon · Dark.** The warmth moves into the letters. Ivory strokes rest on gray indigo. A pale blue line number guides you back.

Both appearances draw on the five panels of the folding fan. The definition on line 2 reads like a title. The return on line 4 leaves a stroke of vermilion or coral. See the [art direction and guidelines](docs/DESIGN.md#art-guidelines).

## Try it in Neovim

From the repository root, open the [Lua example](examples/theme.lua) with Neovim 0.12 or later. This starts a clean session in Sun and leaves your configuration untouched.

```sh
nvim --clean -c "lua vim.opt.rtp:prepend(vim.fn.getcwd())" -c "set number cursorline background=light" -c "colorscheme alola" -c "lua pcall(vim.treesitter.start)" +4 examples/theme.lua
```

Run `:set background=dark` for Moon and `:set background=light` to return. Try `/theme`, press `n` and clear the matches with `:nohlsearch`. Close with `:q`. See the [Neovim guide](docs/NEOVIM.md) for fixed appearances, installation and recovery.

The example tries to start Lua Tree-sitter highlighting. For the optional filetype seal, run `:let g:alola_seal = 1` followed by `:colorscheme alola`. Set it to `0` and reload to turn it off. The plugin leaves the status line alone by default.

## Neovim color studies

The editing and diff illustrations show the optional seal. The Blink study shows an alternative selection style. Your font and parser affect the result.

Read `name` on line 9, then locate line number 4. Open **Search** to see the same accent behind the current match. The ratios below each study show text contrast.

<details name="alola-neovim" open>
<summary><strong>Editing</strong> · Follow the current line</summary>

<p align="center">
  <img src="assets/neovim/edit-sun.svg" width="388" alt="Sun · Lua syntax with the current line marked at the return statement">
  <img src="assets/neovim/edit-moon.svg" width="388" alt="Moon · Lua syntax with the current line marked at the return statement">
</p>

</details>

<details name="alola-neovim">
<summary><strong>Selection</strong> · Read across syntax colors</summary>

<p align="center">
  <img src="assets/neovim/selection-sun.svg" width="388" alt="Sun · A three-line selection keeps the same foreground across keywords and strings">
  <img src="assets/neovim/selection-moon.svg" width="388" alt="Moon · A three-line selection keeps the same foreground across keywords and strings">
</p>

</details>

<details name="alola-neovim">
<summary><strong>Search</strong> · Find the current match</summary>

<p align="center">
  <img src="assets/neovim/search-sun.svg" width="388" alt="Sun · Both matches for theme are underlined and the current call has a solid accent fill">
  <img src="assets/neovim/search-moon.svg" width="388" alt="Moon · Both matches for theme are underlined and the current call has a solid accent fill">
</p>

</details>

<details name="alola-neovim">
<summary><strong>Completion</strong> · Choose a native menu item</summary>

<p align="center">
  <img src="assets/neovim/completion-sun.svg" width="388" alt="Sun · The selected completion fills the row and underlines the typed prefix">
  <img src="assets/neovim/completion-moon.svg" width="388" alt="Moon · The selected completion fills the row and underlines the typed prefix">
</p>

</details>

<details name="alola-neovim">
<summary><strong>Blink study</strong> · Alternative selection for colored icons</summary>

<p align="center">
  <img src="assets/neovim/blink-sun.svg" width="388" alt="Sun · An underlined selection on a quieter background preserves the blue type icon">
  <img src="assets/neovim/blink-moon.svg" width="388" alt="Moon · An underlined selection on a quieter background preserves the blue type icon">
</p>

</details>

<details name="alola-neovim">
<summary><strong>Diagnostics</strong> · Trace an error to its source</summary>

<p align="center">
  <img src="assets/neovim/diagnostics-sun.svg" width="388" alt="Sun · An unused parameter and an unknown function have distinct signs and undercurls">
  <img src="assets/neovim/diagnostics-moon.svg" width="388" alt="Moon · An unused parameter and an unknown function have distinct signs and undercurls">
</p>

</details>

<details name="alola-neovim">
<summary><strong>Diff</strong> · Compare removed and added lines</summary>

<p align="center">
  <img src="assets/neovim/diff-sun.svg" width="388" alt="Sun · Minus and plus signs mark a change from a fixed dark theme to the editor background">
  <img src="assets/neovim/diff-moon.svg" width="388" alt="Moon · Minus and plus signs mark a change from a fixed dark theme to the editor background">
</p>

</details>

[Design and artwork](docs/DESIGN.md) · [Palette guide](docs/PALETTE.md) · [Sun](palette/sun.json) · [Moon](palette/moon.json)

## Project plan

The [roadmap](docs/ROADMAP.md) gives equal priority to [terminal profiles](docs/TERMINAL.md), [cross-language Neovim trials](docs/NEOVIM.md#cross-language-reading-trial) and [Pi Coding Agent](docs/PI.md). Try Sun and Moon in each client separately. Neovim and Pi work with your existing terminal profile. In Pi, match the theme to your terminal background. [Compare code highlighting](docs/PI.md#code-highlighting-in-pi) in messages and file previews with the offline replay. T3 Code is planned for a later stage.

Follow one fix from a [failed shell check](docs/TERMINAL.md#read-a-cli-workflow) to the [editor](examples/theme.lua) and [Pi’s offline diff](docs/PI.md#read-a-synthetic-session). See the [display study](docs/DISPLAY.md) for existing measurements and the next checks in RGB, 256 colors and ANSI.

[Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Artwork and credits](docs/credits.md) · [Alpha pre-release notes](docs/V0.1_ALPHA_RELEASE.md)

## License

Alola's code, palettes, generated theme ports, documentation and original folding-fan diagrams are licensed under the [MIT License](LICENSE) (`Copyright (c) 2026-2027 Pory Atlas`).

The banners (`assets/banner-*.webp`) and earlier twin portrait studies (`assets/alola-*.svg`) are unofficial personal fan artwork excluded from the MIT License, and no rights to third-party characters or marks are granted. Standalone release archives package only the MIT-licensed runtime theme files. See [artwork reuse](docs/credits.md#reuse).
