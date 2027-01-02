# Alola artwork and palette sources

[README](../README.md) · [Palette guide](PALETTE.md)

## Folding fan and dye studio

The [Sun](../assets/fan-sun.svg) and [Moon](../assets/fan-moon.svg) emblems are editable SVGs drawn for a 52 px project slot. Their five paper panels echo dye samples. The disks, tassels and carved valley shapes distinguish the two versions. [The renderer](../scripts/render-samples.mjs) embeds the fan paths and applies both palettes to the [Lua example](PALETTE.md). The [Neovim scenes](../scripts/neovim-scenes.mjs) use the same fan paths and palette values. Each scene pairs Sun and Moon and computes contrast from the displayed colors. The resulting SVGs are design studies. The editing and diff studies show the optional filetype seal. The [display notes](DISPLAY.md) record checks in running clients.

The [sunrise](../assets/banner-sun.webp) and [moonlit](../assets/banner-moon.webp) prints are original 2172 × 724 compositions. The built-in image generation tool used the unlettered background of the Pory Atlas [Azalea banner](https://github.com/poryatlas/poryatlas/blob/9ba4fe6bcf7d182fcdafdc3259d6ca30d2f0983e/assets/banners/azalea.png) as a style reference for Sun, then used Sun as the reference for Moon. The hair ribbons recall the earlier portraits. The Pory Atlas outline lettering and new fan seal were set separately and both scenes exported to WebP. See the [plate prompts](art-prompts.md).

## Earlier portrait studies

The [Sun](../assets/alola-sun.svg) and [Moon](../assets/alola-moon.svg) SVGs are the editable originals. The initial READMEs showed them together at 64 px. They remain as references for the character design. The paper rim, indigo stroke and viewBox follow the [Pory Atlas emblem series](https://github.com/poryatlas/poryatlas/blob/9ba4fe6bcf7d182fcdafdc3259d6ca30d2f0983e/docs/ARTWORK.md).

The portraits are fan interpretations of the Fate/Grand Order twins in the maintainer's avatar. [Event artwork](https://news.fate-go.jp/2026/08/11th_anniversary_fes/) and the [paired illustration](https://static.atlasacademy.io/JP/CharaGraph/9312240/9312240a.png) informed the hairstyle and collars. The name Alola refers to the setting of [Pokémon Sun and Moon](https://www.pokemon.com/uk/pokemon-news/take-a-different-kind-of-alola-island-challenge-with-the-alola-region-quiz).

The built-in image generation tool produced a paired portrait study from the maintainer's twilight avatar concept. The two SVGs were drawn separately as paths. The smaller designs preserve the expressions and opposing gazes, simplify the braids and leave space between each disk and the hair. Render the SVGs directly without fonts, external images or a build step.

## Palette and lettering

The [Pory Atlas website stylesheet](https://github.com/poryatlas/poryatlas.github.io/blob/ef5891f068cbb1dc51a6563f617e461718f90fd2/public/site.css) informed the first studies. The current [art direction](DESIGN.md#art-guidelines) draws directly on the two prints. Sample positions below use the original 2172 × 724 banners, measured from the top left. Average each sRGB channel in a square centered at the indicated pixel and round to the nearest integer.

| Source | Center and size | Use in the editor |
| --- | --- | --- |
| Title, both banners | (230, 330), 20 × 20 | Sun `#0F2F4B` and Moon `#FFF1D8` body ink |
| Vermilion stamps | (723, 370), 4 × 4 | Sun `#B8422C` and Moon `#B9422C` optional filetype fill |
| Sun sky | (900, 400), 40 × 40 | Apricot `#FCE1C3` inspired the quieter current line `#F0DECC` |
| Moon platform | (1440, 690), 20 × 20 | Gray indigo `#313B49` for the canvas |
| Moon cloth | (1970, 239), 16 × 16 | Field names in `#B3CBD6` |

The five syntax inks follow the fan panels in order, adjusted for readable small type. The optional status line stamp is text drawn by Neovim. The original banners and fan paths are unchanged.

## Reuse

The [MIT License](../LICENSE) (`Copyright (c) 2026-2027 Pory Atlas`) covers Alola's code, JSON palettes, generated terminal/Zellij/Pi ports, scripts, examples, documentation and the original folding-fan emblems and generated palette studies (`assets/fan-sun.svg`, `assets/fan-moon.svg`, `assets/sample-sun.svg`, `assets/sample-moon.svg` and `assets/neovim/*.svg`).

| Asset group | Paths | License and distribution boundary |
| --- | --- | --- |
| Code, palettes, ports and docs | `colors/`, `lua/`, `palette/`, `ports/`, `scripts/`, `examples/`, `docs/` | Covered by the [MIT License](../LICENSE). |
| Folding-fan emblems and studies | `assets/fan-{sun,moon}.svg`, `assets/sample-{sun,moon}.svg`, `assets/neovim/*.svg` | Original vector drawings with no third-party character likenesses; covered by the [MIT License](../LICENSE). |
| Dye-studio banners | `assets/banner-sun.webp`, `assets/banner-moon.webp` | Unofficial personal fan artwork (kimono silhouettes referencing the earlier twin portraits and the Pory Atlas Azalea print style); **excluded from the MIT License** and omitted from standalone release archives. |
| Earlier twin portrait studies | `assets/alola-sun.svg`, `assets/alola-moon.svg` | Unofficial personal fan artwork inspired by *Fate/Grand Order* characters; kept in the repository as historical character-design references only, **excluded from the MIT License** and omitted from standalone release archives. |

This is an unofficial fan project. Neither the MIT License nor acknowledgment of sources grants permission to reuse third-party characters, names or marks (*Pokémon* / *Fate/Grand Order*), and attribution does not imply endorsement.

Standalone release archives published on GitHub Releases (`alola-<version>-themes.tar.gz`, built by [the release packager](../scripts/package-release.mjs)) package only the MIT-licensed runtime theme files (`colors/`, `lua/`, `palette/`, `ports/`, `LICENSE`, `SECURITY.md` and release notes) and exclude all fan-art banners and portrait studies. GitHub's automatic repository source archives mirror the full Git tree; downstream redistributors should use the standalone theme archive or omit the excluded fan-art assets.

<details>
<summary>Final prompt for the paired portrait study</summary>

```text
Use case: identity-preserve. Design a single, balanced horizontal diptych illustration, aspect ratio 2:1 landscape. The attached image is the edit reference. Separate this exact loved double portrait into a matching pair of illustrated medallions, one per twin, as one continuous print. We want two highly legible round portrait emblems that belong together, with absolutely NO typography. They must look like the same artist as the reference.
Composition: very clean plain warm white paper outside, two identical-size perfect circular frames with the same slim dark navy ink rim, one centered at 25% x 50% and one centered at 75% x 50% of the wide sheet. Diameter 90% of the sheet height. A narrow clear gutter between; margins on all sides, circles entirely within the image, never touching. Nothing outside the two circles. Both icons closely cropped from sailor collar up, very large chibi heads, small neck, shoulders end at bottom of circle, matching height of eyes. Recompose each full head entirely within its own circle, completing missing hair, do not simply crop. The two face very slightly inward toward one another, with a strong contrasting emotion and matching scale. No hats. No hands.
LEFT MEDALLION, SUN: only the red-haired twin from the left of the reference, alone, looking towards the right with exactly that unimpressed half-lidded amber eye and tiny pouting mouth, black bow, dark-red hair, crossed red clips and a small black flower with a gold center at the inner fringe, slim braid, dark sailor collar with fine red piping. One visible eye only, the other fully obscured by long burgundy side bangs. Pale peach and ivory sky, a single distinctly visible solid vermilion sun disk in the open upper-right of this circle, with one or two pale traditional horizontal cloud wisps.
RIGHT MEDALLION, MOON: only the pale cornflower blue-haired twin from the right of the reference, leaning a bit towards the left, her one visible eye a joyous closed black arch and open smiling mouth, other eye obscured by long side-swept blue hair, white bow at high ponytail, two small hollow triangle clips one mint and one ivory, braid, white sailor collar with blue piping. Deep Prussian blue sky, a single distinctly visible full ivory moon disk in the open upper-left of this circle and two small golden four-point stars, with similar pale horizontal cloud wisps. Make the sky details breathe.
Keep the reference's bright flat colors, exquisite cuteness, bold tapering navy contour lines, a few expressive woodcut hatches, delicate subtle washi grain, modest cheek blush, large cream faces. Simplify fine hair lines, flatter lighting for superb visibility at 64px. Balanced and geometric. No additional characters, no letters, no numbers, no mockup, no double frame, no decorative objects outside the circles, no watermark, no shadows or bevels.
```

</details>
