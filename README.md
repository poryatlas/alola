<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/banner-moon.webp">
    <img src="assets/banner-sun.webp" width="100%" alt="Alola · A fan dance above the valley in sunlight or moonlight">
  </picture>
</h1>

**English** · [简体中文](README.zh-CN.md)

**Design preview** · Sun and Moon palettes for Neovim, T3 Code and Pi.

One Lua sample in both palettes. No installable theme yet.

<p align="center">
  <a href="docs/PALETTE.md"><img src="assets/sample-sun.svg" width="388" alt="Sun · Lua and diff in ink on warm paper with vermilion focus"></a>
  <a href="docs/PALETTE.md"><img src="assets/sample-moon.svg" width="388" alt="Moon · Lua and diff in ivory on deep indigo with pale blue focus"></a>
</p>

| Appearance | Background | Text | Focus | Color data |
| --- | --- | --- | --- | --- |
| Sun · light | `#FAF7EF` | `#112F47` | `#A83820` | [sun.json](palette/sun.json) |
| Moon · dark | `#0A1F30` | `#FBECD3` | `#A8C4FF` | [moon.json](palette/moon.json) |

## Review the design

Start with the [palette guide](docs/PALETTE.md). Compare the same code and a one-line change in both appearances. Check that the current line, an addition and a deletion each have a distinct cue. Reading the files needs no tools beyond a Markdown viewer and leaves your settings untouched.

The [design](docs/DESIGN.md) describes how one palette feeds three independently usable themes. The [roadmap](docs/ROADMAP.md) starts with a standalone Neovim plugin, then covers T3 Code and Pi. Terminal colors may change the appearance of Pi.

[Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Artwork and credits](docs/credits.md)

The project license is undecided. The artwork includes third-party characters and has separate reuse considerations.
