<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/banner-moon.webp">
    <img src="assets/banner-sun.webp" width="100%" alt="Alola · A fan dance above the valley in sunlight or moonlight">
  </picture>
</h1>

**English** · [简体中文](README.zh-CN.md)

Sun and Moon palettes for Neovim, T3 Code and Pi. **Design preview** · No installable themes yet.

## Neovim palette preview

Expand a scene to compare Sun and Moon on the same Lua code. The ratios below each mockup show text contrast.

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
  <img src="assets/neovim/search-sun.svg" width="388" alt="Sun · Two matches for theme with an underline on the active call">
  <img src="assets/neovim/search-moon.svg" width="388" alt="Moon · Two matches for theme with an underline on the active call">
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
<summary><strong>Blink</strong> · Keep type icons legible</summary>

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

[Neovim proposal](docs/NEOVIM.md) · [Palette guide](docs/PALETTE.md) · [Sun](palette/sun.json) · [Moon](palette/moon.json)

## Project plan

The [design](docs/DESIGN.md) describes how one palette feeds three independently usable themes. The [roadmap](docs/ROADMAP.md) starts with a standalone Neovim plugin, then covers T3 Code and Pi. Terminal colors may change the appearance of Pi.

[Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Artwork and credits](docs/credits.md)

The project license is undecided. The artwork includes third-party characters and has separate reuse considerations.
