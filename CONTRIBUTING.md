# Contributing to Alola

Read the [design](docs/DESIGN.md), [palette guide](docs/PALETTE.md) and [roadmap](docs/ROADMAP.md). Follow the [private reporting process](SECURITY.md) for security concerns.

## Check a change locally

The checked-in Neovim runtime and design files need no build. From the repository root, use Git and Node.js 22 or later for the following offline checks. They read the two JSON files and the working tree without writing to application settings.

```sh
node --input-type=module <<'JS'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const roles = 'canvas panel row ink muted accent hit keyword fn str number flow field seal paper add remove plus minus line'.split(' ').sort()
for (const name of ['sun', 'moon']) {
  const colors = JSON.parse(readFileSync('palette/' + name + '.json', 'utf8'))
  assert.deepEqual(Object.keys(colors).sort(), roles)
  for (const value of Object.values(colors)) assert.match(value, /^#[0-9a-f]{6}$/i)
  console.log(name, roles.length, 'roles')
}
JS
git diff --check
git diff --cached --check
git status --short
```

Expect `sun 20 roles` and `moon 20 roles`. The diff checks should print nothing. Review each file reported by Git. Update the role list alongside any deliberate schema change.

## Review the art direction

Follow the [art guidelines](docs/DESIGN.md#art-guidelines) ([简体中文](docs/DESIGN.zh-CN.md#美术准则)). Compare [Sun](assets/neovim/edit-sun.svg) and [Moon](assets/neovim/edit-moon.svg) with the running theme. Keep the file, font, pane width and brightness fixed. In the [review template](.github/PULL_REQUEST_TEMPLATE.md), record the scene, what caught your eye first and how you found your place after closing a menu. Keep observations separate from measured contrast.

- Check the definition, return and call on lines 2, 4 and 9. Read a dense file and an almost empty split. Look for yellow paper in Sun or harsh black and excessive blue in Moon.
- Compare the current and other search hits, the selected completion and the signs on a diff. Try the native status line with and without the seal, then narrow the window.
- Repeat in RGB and 256 colors. Record what survives without italics, which colors merge and which non-color cues remain. Mark untested hosts explicitly.

| Change | Review |
| --- | --- |
| Palette | Repeat the [contrast checks and reading exercise](docs/PALETTE.md) for both appearances. Update the example values in both palette guides and regenerate the studies. |
| Artwork | View both seals at 52 and 64 px against light and dark backgrounds. Update the [credits](docs/credits.md). |
| Documents | Follow local links, compare translations and distinguish plans from available features. |
| Platform support | When a port exists, record the client version, background, installation path, switching and recovery. Keep live results separate from mockups and automated tests. |

## Check the Neovim runtime

Run `node --test scripts/*.test.mjs` for the generator, contrast and gallery checks. Run `nvim --clean -i NONE -n -l scripts/test-neovim.lua` from the root with Neovim 0.12 or later for headless checks of switching, highlights, the optional seal and status line recovery. Then try the [Lua example](examples/theme.lua) using the [preview instructions](README.md) and record the [display conditions](docs/DISPLAY.md). Keep terminal screenshots outside the repository.

For palette changes, run `node scripts/generate-neovim.mjs` before testing. Include [the generated module](lua/alola/palette.lua) with the inputs. The [palette reader](scripts/palettes.mjs) holds the hand-picked 256-color indices. Document any adjustments in both display guides.

## Rebuild the palette studies

After changing the color data or fan artwork, run `node scripts/render-samples.mjs` from the repository root with Node.js 22 or later. It rebuilds the two overview images in `assets/sample-*.svg` and the paired scenes in `assets/neovim/`. The diagrams illustrate the [Neovim design](docs/NEOVIM.md). Keep the scenes in the same order in both READMEs, with only editing open by default. Check the diagrams side by side at 388 px each and stacked on a phone. Run `node --test scripts/*.test.mjs` to verify the checked-in images, links and contrast labels.

## Submit a change

Start a topic branch from `main`. Use separate worktrees for concurrent changes. Keep a change focused, review the author identity and inspect the staged diff before committing. Exclude local profiles, credentials, personal paths, build caches and temporary screenshots.

Open a pull request describing the effect and how to reproduce it. List offline, live and CI checks separately. State any gaps. Keep user-facing changes synchronized in English and Simplified Chinese.
