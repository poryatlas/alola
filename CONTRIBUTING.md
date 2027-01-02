# Contributing to Alola

Read the [design](docs/DESIGN.md), [palette guide](docs/PALETTE.md) and [roadmap](docs/ROADMAP.md). Follow the [private reporting process](SECURITY.md) for security concerns.

## Check a change locally

The checked-in Neovim runtime, terminal profiles, tmux and Zellij themes and Pi themes need no build. From the repository root, use Git and Node.js 22 or later for the following offline checks. They read the two JSON files and the working tree without writing to application settings.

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
node --test scripts/*.test.mjs
git diff --check
git diff --cached --check
git status --short
```

Expect `sun 20 roles`, `moon 20 roles` and passing Node tests. The SGR and CLI tests use a POSIX shell and skip Windows. The CLI tests isolate Git in a temporary directory and check that an older Neovim cannot interrupt the trial. The diff checks should print nothing. Review each file reported by Git. Update the role list alongside any deliberate schema change.

## Reproduce the automated checks

The [workflow](.github/workflows/checks.yml) runs on pull requests, pushes to `main` and manual dispatch. It separates offline Node tests from two jobs that fetch dependencies. A passing job only covers the checks it runs.

- On x86-64 Linux run `bash scripts/check-reading.sh` with Bash, curl, GNU tar, gzip, sha256sum, a C compiler, awk, sort and diff. It checks archive digests, builds eight extra parsers and tests Neovim 0.12.0, 0.12.7 and 0.13.0 in a temporary copy. Each version must report every example once per appearance. A missing query, wrong foreground or style at a reading position, or disagreement between version reports fails the job. To update a pin, review the source revision and checksum together and rerun all three versions.
- For Pi, use the [local renderer check](#check-terminal-profiles-tmux-zellij-and-pi) with Node.js 22.19+ and Pi 1.12.0. CI installs that package in a temporary prefix with install scripts disabled. The trial uses synthetic messages without a provider or a model.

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

Run `nvim --clean -i NONE -n -l scripts/test-neovim.lua` from the root with Neovim 0.12 or later for headless checks of switching, highlights, the optional seal, status line recovery and the opt-in `g:alola_terminal` lifecycle. Then try the [Lua example](examples/theme.lua) using the [preview instructions](README.md) and record the [display conditions](docs/DISPLAY.md). Keep terminal screenshots outside the repository.

For a lighter [cross-language reading trial](docs/NEOVIM.md#cross-language-reading-trial) ([简体中文](docs/NEOVIM.zh-CN.md#跨语言试读)), run `nvim --clean -i NONE -n -l scripts/read-neovim.lua` from the root. This reports RGB and 256-color grid counts for the included examples (including Rust, TypeScript, HTML and Markdown) and any missing parsers. Append a runtime containing `parser/` and `queries/` to extend coverage. Add `--verify` after the path for the strict grid check. Alternatively, add `--lsp` after the runtime path to compare semantic tokens on temporary C++, Go, Python and TSX copies. The [server trial](docs/NEOVIM.md#read-with-a-language-server) uses the available `clangd`, `gopls` with Go, `basedpyright-langserver` and `typescript-language-server` with TypeScript. Record Neovim, parser, query and server versions. Treat the counts as observations, with no pass threshold.

For palette changes, run `node scripts/generate-neovim.mjs` before testing. Include both generated modules ([`lua/alola/palette.lua`](lua/alola/palette.lua) and [`lua/alola/terminal_palette.lua`](lua/alola/terminal_palette.lua)) with the inputs. The [palette reader](scripts/palettes.mjs) holds the hand-picked 256-color indices and shared ANSI 16-color calculation. Document any adjustments in both display guides.

## Check terminal profiles, tmux, Zellij and Pi

After a palette or mapping change, run `node scripts/generate-ports.mjs` to rebuild Sun and Moon for [kitty](ports/terminal/kitty/), [Ghostty](ports/terminal/ghostty/), [Alacritty](ports/terminal/alacritty/), [WezTerm](ports/terminal/wezterm/), [iTerm2](ports/terminal/iterm2/), [Windows Terminal](ports/terminal/windows-terminal/), [foot](ports/terminal/foot/), [Konsole](ports/terminal/konsole/), [tmux](ports/tmux/), [Zellij](ports/zellij/) and [Pi](ports/pi/). Include all twenty-two outputs with their inputs. The Node tests regenerate in a temporary directory, compare both guides and check contrast, including the optional [indexed Pi output](docs/PI.md#when-only-256-colors-work), tmux UI options and Konsole’s faint foreground. The [pinned list](scripts/pi-1.12.json) contains the required and optional color keys from the [published schema](https://pi.dev/schemas/theme.schema.json). When updating the pin, compare `properties.colors.required` and the remaining `properties.colors.properties` keys, then validate all outputs against the full schema.

Follow the [terminal trials](docs/TERMINAL.md#try-a-terminal-profile) with `sh scripts/terminal-cells.sh` for each host. Check normal red, bold red and explicit bright red with the default and opt-in bright settings. Repeat through [tmux](docs/TERMINAL.md#try-tmux) and [Zellij](docs/TERMINAL.md#try-zellij) independently, then verify recovery with a separate untouched window. Run the [CLI trial](docs/TERMINAL.md#read-a-cli-workflow) for the failing test and signed diff. Run the [Pi trial](docs/PI.md#trial-and-recovery) independently.

For optional offline Pi component checks with a local copy of `@earendil-works/pi-coding-agent` 1.12.0 and its dependencies, set `PI_PACKAGE_DIR` to the package root containing `package.json`. Run `node scripts/check-pi.mjs "$PI_PACKAGE_DIR"` from the repository root. The script uses version-specific renderer modules, disposable settings and the [synthetic transcript](scripts/pi-reading.mjs). Repeat the [fullscreen reading](docs/PI.md#read-a-synthetic-session) in a separate trial directory. Generate the [code comparison](docs/PI.md#code-highlighting-in-pi) with `node scripts/pi-reading.mjs --code`. Both replays use synthetic data and need no model. Test actual startup, appearance changes and restoration separately.

## Rebuild the palette studies

After changing the color data or fan artwork, run `node scripts/render-samples.mjs` from the repository root with Node.js 22 or later. It rebuilds the two overview images in `assets/sample-*.svg` and the paired scenes in `assets/neovim/`. The diagrams illustrate the [Neovim design](docs/NEOVIM.md). Keep the scenes in the same order in both READMEs, with only editing open by default. Check the diagrams side by side at 388 px each and stacked on a phone. Run `node --test scripts/*.test.mjs` to verify the checked-in images, links and contrast labels.

## Build and verify the release archive

To build and verify the standalone MIT-only theme archive locally for a version tag (without writing into the repository):

```sh
(
  out=$(mktemp -d) || exit 1
  trap 'rm -rf -- "$out"' EXIT
  node scripts/package-release.mjs --version v0.1.0-alpha.1 --out "$out"
  (cd "$out" && sha256sum -c SHA256SUMS.txt && tar -tzf alola-v0.1.0-alpha.1-themes.tar.gz)
)
```

## Submit a change

Start a topic branch from `main`. Use separate worktrees for concurrent changes. Keep a change focused, review the author identity and inspect the staged diff before committing. Exclude local profiles, credentials, personal paths, build caches and temporary screenshots.

Open a pull request describing the effect and how to reproduce it. List offline, live and CI checks separately. State any gaps. Keep user-facing changes synchronized in English and Simplified Chinese.
