# Alola for Pi Coding Agent

**English** · [简体中文](PI.zh-CN.md)

[Design](DESIGN.md) · [Palettes](PALETTE.md) · [Terminal](TERMINAL.md) · [Display checks](DISPLAY.md) · [Roadmap](ROADMAP.md)

**Available for local trials with Pi 1.12.0.** Use [Sun](../ports/pi/alola-sun.json) on light backgrounds and [Moon](../ports/pi/alola-moon.json) on dark backgrounds. The [official guide](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/themes.md), [reviewed revision](https://github.com/earendil-works/pi/blob/v1.12.0/packages/coding-agent/docs/themes.md) and [published schema](https://pi.dev/schemas/theme.schema.json) describe the host. Confirm the installed version against these sources before testing.

## Two independent themes

The [generator](../scripts/generate-ports.mjs) uses both [palettes](PALETTE.md) and one mapping. Each file stands alone. The `name` matches the filename stem, `appearance` is `light` or `dark`, `$schema` points to the published URL and `vars` holds six-digit colors. Every entry in `colors` names a literal variable. Keep `/` for pairing and avoid reserved `system`. Omit HTML `export` overrides in this trial.

**Check both terminal defaults.** Pi has no global interactive background token. `appearance` describes the intended background. `export.pageBg` affects HTML. An empty color string inherits a terminal default. Even with `text` set to `ink`, Pi 1.12.0’s [assistant renderer](https://github.com/earendil-works/pi/blob/v1.12.0/packages/coding-agent/src/modes/interactive/components/assistant-message.ts) left plain reply prose in the terminal foreground. Check that pair separately from headings, code and tool output. On a stock host the paper or strokes may differ from Alola. Neither an Alola terminal profile nor Neovim is required.

| Calculated contrast of explicit `ink` on opaque cells | Sun | Moon |
| --- | ---: | ---: |
| Matching `canvas` | 11.36∶1 | 10.16∶1 |
| White for Sun, black for Moon | 13.74∶1 | 18.83∶1 |
| Opposite `canvas` | 1.21∶1 | 1.08∶1 |

**Offline check.** Both distributed files and the two optional indexed outputs passed the published schema. The following ratios use the truecolor files. On `panel`, `plus` and `minus` the lowest calculated body contrasts are 10.46∶1 (Sun) and 8.95∶1 (Moon). For the three diff foregrounds the minima are 4.87∶1 and 5.35∶1.

A fixed name must suit the actual background. On a mismatch choose the other file or go back to the prior theme. Leave the terminal palette alone. Pi's built-in `system` can derive colors from terminal reports. Custom JSON has no such contrast guarantee.

## Color mapping

The [pinned key list](../scripts/pi-1.12.json) records the 51 required and five optional `colors` keys from the schema reviewed on 2026-12-30. Both files set every key. The tests compare each assignment to this table in both languages.

| Reading task | Pi keys → Alola roles |
| --- | --- |
| Read a reply and locate focus | `text` → `ink`. `muted`, `dim`, `border` → `muted`. `borderMuted` → `line` for decoration. `accent`, `borderAccent` → `accent`. |
| Recognize a result | `success` → `add`. `error` → `remove`. `warning` → `number`. Keep the host's status text. |
| Select, scroll and search | `selectedBg` → `row`. `scrollbarTrack` → `line`, `scrollbarThumb` → `muted`. `searchMatchBg` → `hit`, `searchMatchText` → `ink`. Check the reversed current pair. |
| Separate turns | `userMessageBg` → `row`, `customMessageBg` → `panel`. `userMessageText`, `customMessageText` → `ink`. `customMessageLabel` → `field`. `thinkingText` → `muted`. |
| Follow a tool | `toolPendingBg` → `panel`, `toolSuccessBg` → `plus`, `toolErrorBg` → `minus`. `toolTitle`, `toolOutput` → `ink` so long output stays readable. |
| Read a patch | `toolDiffAdded` → `add`, `toolDiffRemoved` → `remove`, `toolDiffContext` → `muted`. Keep literal `+` and `-`. Check all three on **each** tool fill. |
| Read Markdown | `mdHeading`, `mdCodeBlock` → `ink`. `mdLink` → `fn`, `mdCode` → `str`, `mdListBullet` → `keyword`. `mdLinkUrl`, `mdCodeBlockBorder`, `mdQuote`, `mdQuoteBorder` → `muted`. `mdHr` → `line`. |
| Read highlighted code | `syntaxComment` → `muted`, `syntaxKeyword` → `keyword`, `syntaxFunction` → `fn`, `syntaxString` → `str`, `syntaxNumber` → `number`, `syntaxType` → `field`. `syntaxVariable`, `syntaxOperator`, `syntaxPunctuation` → `ink`. |
| Recognize editor mode | `thinkingOff` → `muted`, `thinkingMinimal` → `field`, `thinkingLow` → `str`, `thinkingMedium` → `fn`, `thinkingHigh` → `keyword`, `thinkingXhigh` → `number`, `thinkingMax` → `accent`. `bashMode` → `flow`. Check labels where available. |

- **Selection.** Pi exposes only a selection fill. Inverting to `ink` could hide ordinary text. `ink` on `row` reaches 10.48∶1 / 7.70∶1 and `accent` on `row` reaches 4.93∶1 / 5.63∶1 (Sun / Moon). Check the pointer and mixed foregrounds. The search, scrollbar and `thinkingMax` keys are the five optional fields.
- **Structure.** The [renderer](https://github.com/earendil-works/pi/blob/6549fef836a13f6e9e8a073761c809616e5dd19a/packages/coding-agent/src/modes/interactive/theme/theme.ts#L890-L954) shares one function ink for function and title tokens. Parameters share the variable color. Unknown fences fall back to `mdCodeBlock`. There is no separate return, definition weight, code background, diff line fill or seal key. Let Pi supply typography and signs. A theme cannot add missing labels or guarantee that extensions use these roles.

## Code highlighting in Pi

Both themes supply all nine syntax colors. Pi [classifies the code](https://github.com/earendil-works/pi/blob/v1.12.0/packages/coding-agent/src/modes/interactive/theme/theme.ts) before Alola colors it. No Neovim, language server or terminal theme is required. Try these cases with the [offline replay](#read-a-synthetic-session).

| Where | What to look for in Pi 1.12.0 |
| --- | --- |
| Rendered user message or assistant reply | Give a Markdown fence a supported label such as `python` or `tsx`. In the Python example find carmine or lilac `def`, blue `sheets`, a gold limit, a teal or mint string and quieter parameters. A call can stay in body ink. A single backtick span uses one inline color. |
| Missing or unrecognized label | The fence falls back to body ink. The [grammar loader](https://github.com/earendil-works/pi/blob/v1.12.0/packages/coding-agent/src/utils/syntax-highlight.ts) loads some languages later. TOML picked up comment, string and number colors after loading. |
| [Read](https://github.com/earendil-works/pi/blob/v1.12.0/packages/coding-agent/src/core/tools/renderers/read.ts) and [write](https://github.com/earendil-works/pi/blob/v1.12.0/packages/coding-agent/src/core/tools/renderers/write.ts) | Press Ctrl+O to expand. A successful read uses the filename. A write preview uses the destination path. In Pi 1.12.0 (`highlight.js`), `tsx` is an alias for `typescript`, so `.tsx` file previews and `tsx` fences produced identical tokens on [Prints.tsx](../examples/reading/Prints.tsx). Compare the limit and function name on the tinted tool background. |
| [Edit patch](https://github.com/earendil-works/pi/blob/v1.12.0/packages/coding-agent/src/modes/interactive/components/diff.ts) and shell output | Edits use signed diff colors and can reverse changed fragments. Plain shell output gets no automatic language highlighting. |
| Draft in the input editor | A Python line typed before sending stayed plain in the trial. The rendered message and the draft have separate behavior. |

The nine labeled examples passed in both rendered user messages and replies with the [component check](../scripts/check-pi.mjs). The set covers C, C++, Go, Python, Rust, TypeScript, TSX, Lua and TOML. The [offline tests](../scripts/ports.test.mjs) check syntax colors on the matching paper, user row and all three tool fills. Measure the real terminal background separately.

## Trial and recovery

Use [one-run CLI options](https://github.com/earendil-works/pi/blob/6549fef836a13f6e9e8a073761c809616e5dd19a/packages/coding-agent/docs/cli.md) from the repository root in an isolated test environment. Use a light background for the first invocation and a dark one for the second. Exit between trials. For a 256-color route use the [indexed commands below](#when-only-256-colors-work).

```sh
trial=$(mktemp -d)
pi --agent-dir "$trial" --offline --no-session --no-context-files --no-tools --no-themes --theme ./ports/pi/alola-sun.json --use-theme alola-sun
pi --agent-dir "$trial" --offline --no-session --no-context-files --no-tools --no-themes --theme ./ports/pi/alola-moon.json --use-theme alola-moon
```

`--theme` loads a resource, `--use-theme` selects it for one run. Test loading without selection first. For an optional pair use `--theme ./ports/pi --use-theme alola-sun/alola-moon` with the same isolation flags. The light name comes first. Pi uses reported background and foreground, then an appearance notification if background is unavailable, then `COLORFGBG`, then dark. Test startup and live changes separately. If reports are absent, delayed or lost on reattach, prefer a matching fixed choice.

For persistent use, Pi discovers `<agent-dir>/themes/<name>.json`. Check for collisions before copying. Only select through `/settings` when saving is intended. The active user file there can hot-reload. Use `/reload` for other sources. Test changes only in the disposable directory. Restore the exact former `theme` value or its absence before removing the trial files. For one-run trials, exit and relaunch without the overrides. Confirm the original selection after restart.

### When only 256 colors work

Pi 1.12.0 approximated the truecolor files in its own renderer. On a standard xterm cube, the resulting accent on the selected row fell to 3.58∶1 in Sun and 4.25∶1 in Moon. Moon assigned both pending and success to 23, and both selection and error to 59. Context on error reached only 3.24∶1.

For a known xterm-256 route, generate an explicit indexed file in a disposable directory with Node.js 22+. Replace all three occurrences of `moon` with `sun` for a light background. This command writes JSON to stdout and leaves the distributed pair alone.

```sh
trial=$(mktemp -d)
node scripts/generate-ports.mjs --pi-256 moon > "$trial/alola-moon-256.json"
PI_TRUE_COLOR=0 pi --agent-dir "$trial" --offline --no-session --no-context-files --no-tools --no-themes --theme "$trial/alola-moon-256.json" --use-theme alola-moon-256
```

The explicit files use [Alola’s indices](DISPLAY.md#editor-colors-and-fallback). **Pi-only exception.** Moon uses 238 for `plus` to separate the completed tool from pending (236) and failure (235). The selected accent reaches 5.85∶1 in Sun and 5.54∶1 in Moon. Moon context on error reaches 8.86∶1. Some fills still coincide, including Moon search and selection. Check signs and focus on the actual host. Prefer a verified RGB path or restore the former theme if indices are remapped.

**Over stock OpenSSH (`COLORTERM` stripped).** Pi 1.12.0 detects truecolor from environment variables rather than terminfo queries, so stock SSH drops Pi silently to approximate 256-color even when the outer terminal supports RGB. For a verified RGB terminal, run `PI_TRUE_COLOR=1 pi ...` per process (or forward `COLORTERM` where policy allows); otherwise load the explicit `--pi-256` file above so Moon’s `plus` fill uses 238 instead of approximate 23. When multiple clients with different backgrounds share a tmux or Zellij session, pass a fixed `--use-theme alola-sun` or `alola-moon` instead of a pair.

### Read a synthetic session

From the repository root on a light terminal, replay this [original fixture](../scripts/pi-reading.mjs) using Pi 1.12.0 and Node.js 22+. It writes a [version 3 transcript](https://github.com/earendil-works/pi/blob/v1.12.0/packages/coding-agent/docs/session-format.md) in a disposable working directory. Keep the transcript outside the agent directory. Tool calls and results are recorded examples. No command in the conversation runs. A warning about the fictional model is expected. Exit without sending a prompt.

**For a code comparison**, change the generator line below to `node "$root/scripts/pi-reading.mjs" --code > reading.jsonl`. Compare the two labeled blocks with the untagged check. Press Ctrl+O and scroll up to compare the same [Python](../examples/reading/prints.py) and [TSX](../examples/reading/Prints.tsx) sources in read and write previews. The search and failed command exercise uses the default transcript.

```sh
(
  set -e
  root=$PWD
  trial=$(mktemp -d)
  cd "$trial"
  mkdir agent
  printf '%s\n' '{"tuiMode":"fullscreen"}' > agent/settings.json
  printf '%s\n' '{"tui.altScreen.search":["ctrl+f"]}' > agent/keybindings.json
  node "$root/scripts/pi-reading.mjs" > reading.jsonl
  pi --offline --agent-dir "$PWD/agent" --session "$PWD/reading.jsonl" \
    --no-context-files --no-tools --no-extensions --no-themes \
    --theme "$root/ports/pi/alola-sun.json" --use-theme alola-sun
)
```

- On a dark terminal change both occurrences of `alola-sun` to `alola-moon`. For indexed trials use the matching generated path and name above and set `PI_TRUE_COLOR=0` for Pi. Start a fresh trial each time.
- The temporary [fullscreen binding](https://github.com/earendil-works/pi/blob/v1.12.0/packages/coding-agent/docs/keybindings.md) avoids a shortcut conflict observed with Ctrl+Shift+F. Press Ctrl+F, type `sheets`, then press Enter to wrap to the first result. Compare the bold reversed current hit with the underlined matches in prose and Lua. In indexed Moon the underline still matters on a user row with the same fill. Escape closes search. Ctrl+End returns to the last reply.
- Page up to the failed check. The collapsed tail keeps the exit code. Press Ctrl+O and scroll back to `[E] spec.lua:3`. Find the signed edit, successful retry and bilingual conclusion. To repeat through tmux, start an [isolated server](TERMINAL.md#verify-and-restore) first. While search is open detach the test client, reattach from a window with the same defaults and check the query, position and running job. Exit Pi and the trial shell when done. Discard only the temporary directory.

## Client evidence and remaining checks

- **Startup.** In separate Linux kitty 0.45.0 windows under Xvfb with plain white and black backgrounds, Pi 1.12.0 showed the expected fixed themes and light/dark pair on startup. Each paired frame matched the corresponding fixed one. Loading without selecting matched the control. Sun → Moon → Sun returned to the first frame without a saved theme change. Both explicit 256 files also started individually.
- **While running.** With `alola-sun/alola-moon` selected, reloading only the test kitty instance with white → black → white backgrounds and inverse foregrounds switched Pi to Moon and back, both directly and through one attached tmux 3.6 client. The original frame returned in both runs. In separate direct trials, editing and restoring `vars.muted` in each active temporary user theme repainted the text without restarting Pi.
- **Renderer.** The optional [local client test](../scripts/check-pi.mjs) checked all 56 keys using Pi’s validator and ANSI output. It loaded 12 synthetic messages, checked conversation, thinking, Markdown and collapsed and expanded shell output at 42, 80 and 110 columns, then verified search styles and a signed patch. Both appearances passed with RGB and explicit indices.
- **Incremental rendering.** The same check feeds synthetic updates from the [bilingual note](../examples/reading/prints.md) into Pi 1.12.0. In all four combinations, the open Lua fence kept the color of `12` while the view went from 80 to 32 columns and back. After hiding and restoring the thinking block, the completed reply matched a fresh render at both widths. Cancelling mid-fence kept the partial code and an error label visible. Partial shell output kept its pending background until failure. A sample extension callback switched from a short label to Pi’s default message box on expansion. The 32-column search counter requested SGR 2 and reset it with SGR 22. These are component checks with synthetic input. Live model delivery, installed extensions and the contrast of dim text on a monitor need separate trials.
- **Fullscreen replay.** In 90 × 36 kitty windows on the plain backgrounds above, all four combinations passed directly and through a single tmux 3.6 client. Each reattachment preserved the pane process and `sheets` at 11/11. Enter reached 1/11 and the first highlighted question matched the direct run. We recovered the last reply and checked the failed command, patch and retry. In separate RGB trials we expanded the failure to see its first line. These are local UI checks. Reading comfort still needs independent review.
- **Counter and dim text (`SGR 2`).** Pi’s [search box](https://github.com/earendil-works/pi/blob/v1.12.0/packages/tui/src/alt-screen-search.ts) uses SGR 2 for the count, independently of the theme’s match colors. In kitty 0.45.0, SGR 2 blends toward the background: `#CBCBCB` (1.62∶1) on plain white, `#BEBBB6` (1.58∶1) even with Alola’s own Sun profile, `#ADA598` (4.65∶1) on Alola Moon and `#AAAAAA` (9.04∶1) on black. In Alacritty 0.16.1, SGR 2 scales channels toward black: `#000000` (21.00∶1) on plain white, `#091F31` (13.86∶1) on Alola Sun, `#A89F8E` (4.33∶1, just below 4.5∶1) on Alola Moon and `#A8A8A8` (8.83∶1) on black. Try the [temporary window overrides](DISPLAY.md#a-faint-pi-search-counter) and use the reversed match to locate the current result.
- **Code replay and Neovim comparison.** On plain white/black and matching Alola Sun/Moon kitty windows (92 × 48, RGB), we compared the same [Python](../examples/reading/prints.py) and [TSX](../examples/reading/Prints.tsx) code side by side in Pi 1.12.0 and Neovim 0.13.0, plus 96 × 49 RGB and explicit 256-color expanded read/write previews. Both clients kept the limit (`12`), warning/exit, definitions (`sheets`, `Prints`) and strings legible without changing palette hex values. Differences follow each host’s grammar: Pi shares `syntaxKeyword` across keywords and JSX tag names (`strong`, `output`), leaves calls (`sheets(...)`) and plain prose in default/body ink and maps `int`/`print`/`number`/`string` to `syntaxType` (`field`).
- **Malformed reload and missing pair member.** In live white kitty 0.45.0 trials with an active temporary user theme, writing broken JSON syntax or removing required `colors.text` left the frame pixel-identical and Pi running; a subsequent valid edit hot-reloaded and restoring the original file returned the exact baseline frame. With `alola-moon.json` absent under `alola-sun/alola-moon`, switching the terminal to black fell back to Pi’s built-in `system` theme without exiting, and returning to white restored `alola-sun` pixel-identically.
- **Paired reattachment and conflicting clients.** With one client at a time (90 × 36 tmux and Zellij in kitty, RGB), clean detach and reattachment switched paired themes cleanly. When a white client and a black client attached **simultaneously** to the same paired session, one client always broke: in tmux 3.6 Pi stayed on `alola-sun` (leaving dark indigo `#0F2F4B` on `#000000` black); in Zellij 0.46.2 the paired Zellij tab/status bars switched session-wide to `alola-moon` and stayed on Moon on the white client after the black client exited, while the shared Pi pane either stayed Sun (breaking black) or switched to Moon (vanishing pale ivory on white). Keep attached clients on matching backgrounds or pin a fixed theme.
- **SSH hops and recovery.** In isolated loopback OpenSSH trials (see [display checks](DISPLAY.md#verification-matrix)), stripping `COLORTERM` under stock `AcceptEnv` caused Pi 1.12.0 to drop silently to 256-color approximation even with `TERM=xterm-kitty`, while forwarding `COLORTERM` or setting `PI_TRUE_COLOR=1` restored exact RGB on both direct SSH and local tmux → SSH. Without `PI_TRUE_COLOR=1`, loading `--pi-256 moon` over stock SSH replaced Pi’s approximate `plus` index 23 (`#005F5F`) with explicit 238 (`#444444`). Over SSH to remote tmux 3.6, a clean `detach-client` switched `alola-sun` → `alola-moon` on reattach; an abruptly killed client still lingering left Pi mismatched.
- **Still open.** Extensions, real model streaming, non-loopback SSH hosts, macOS/Windows and physical displays. Use this matrix for the next review.

| Stage | Repeat for both appearances | Stop or fall back when |
| --- | --- | --- |
| Offline generation | Verify the pinned key list, resolved literals, distinct filenames, contrast on actual fills and identical regeneration. Change a key or corrupt a palette in a disposable copy. | An invalid input replaces good output. Validate both before writing either. Recheck against the full published schema when updating the pin. |
| Conversation | In a local UI fixture, replay a user question about `sheets(3, 1)`, a custom label, a long reply using [this Markdown](../examples/reading/prints.md), then the same fence without a language. Search `sheets`, dismiss the menu, find the last reply. | Text disappears on selection, the heading competes with the answer or a return to the input is hard to find. |
| Thought and tools | Supply synthetic thinking text, cycle available levels and enter and leave Bash mode. Replay pending → failure → success with `[E] spec.lua:3`, `[ok] 浅色模式`, wrapped paths and the [Lua diff](PALETTE.md). Expand and collapse output. | Signs, exit status, context or mode become unreadable. Record missing host cues separately. No live model or real session history is needed for the fixture. |
| Display and recovery | Apply the [route matrix](DISPLAY.md#verification-matrix). Compare auto with per-process [`PI_TRUE_COLOR=1` and `0`](https://github.com/earendil-works/pi/blob/6549fef836a13f6e9e8a073761c809616e5dd19a/packages/coding-agent/docs/terminal-setup.md#override-detected-capabilities) on capable test hosts. Check mismatched backgrounds, missing pair member and a malformed reload. | Pi approximates RGB in 256 colors independently of Neovim. If cues merge, use a verified fixed combination or restore the previous theme. Below 256 colors, claim no Alola support pending tests. |

Record the Pi version, schema revision, terminal colors, mode, notification path and recovery result. The minimum compatible build, other notification paths and optional package distribution remain open.
