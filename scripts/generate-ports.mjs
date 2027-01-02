import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { paletteIndices, portFiles, readPalette, terminalColors } from './palettes.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))
const sun = readPalette(join(root, 'palette'), 'sun')
const moon = readPalette(join(root, 'palette'), 'moon')

function kitty(c) {
  return [
    'foreground ' + c.foreground,
    'background ' + c.background,
    'cursor ' + c.cursor,
    'cursor_text_color ' + c.cursorText,
    'selection_foreground ' + c.selectionText,
    'selection_background ' + c.selection,
    ...c.slots.map((hex, i) => 'color' + i + ' ' + hex),
  ].join('\n') + '\n'
}

function ghostty(c) {
  return [
    'foreground = ' + c.foreground,
    'background = ' + c.background,
    'cursor-color = ' + c.cursor,
    'cursor-text = ' + c.cursorText,
    'selection-foreground = ' + c.selectionText,
    'selection-background = ' + c.selection,
    ...c.slots.map((hex, i) => 'palette = ' + i + '=' + hex),
  ].join('\n') + '\n'
}

function alacritty(c) {
  const names = ['black', 'red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white']
  const section = (name, entries) => [
    '[colors.' + name + ']',
    ...Object.entries(entries).map(([key, hex]) => key + ' = "' + hex + '"'),
  ].join('\n')
  const slots = offset => Object.fromEntries(names.map((name, i) => [name, c.slots[offset + i]]))
  return [
    section('primary', { foreground: c.foreground, background: c.background }),
    section('cursor', { text: c.cursorText, cursor: c.cursor }),
    section('selection', { text: c.selectionText, background: c.selection }),
    section('normal', slots(0)),
    section('bright', slots(8)),
  ].join('\n\n') + '\n'
}

function wezterm(c) {
  const colors = {
    foreground: c.foreground, background: c.background,
    cursor_fg: c.cursorText, cursor_bg: c.cursor, cursor_border: c.cursor,
    selection_fg: c.selectionText, selection_bg: c.selection,
    ansi: c.slots.slice(0, 8), brights: c.slots.slice(8),
  }
  const literal = value => Array.isArray(value) ? '["' + value.join('", "') + '"]' : '"' + value + '"'
  return ['[colors]', ...Object.entries(colors).map(([key, value]) => key + ' = ' + literal(value))].join('\n') + '\n'
}

function rgbChannels(hex) {
  return hex.slice(1).match(/../g).map(channel => parseInt(channel, 16))
}

function iterm2(c) {
  const entries = [
    ...c.slots.map((hex, i) => ['Ansi ' + i + ' Color', hex]),
    ['Background Color', c.background],
    ['Bold Color', c.foreground],
    ['Cursor Color', c.cursor],
    ['Cursor Text Color', c.cursorText],
    ['Foreground Color', c.foreground],
    ['Selected Text Color', c.selectionText],
    ['Selection Color', c.selection],
  ]
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">',
    '<plist version="1.0">',
    '<dict>',
  ]
  for (const [name, hex] of entries) {
    const [r, g, b] = rgbChannels(hex).map(channel => channel / 255)
    lines.push(
      '\t<key>' + name + '</key>',
      '\t<dict>',
      '\t\t<key>Alpha Component</key>',
      '\t\t<real>1</real>',
      '\t\t<key>Blue Component</key>',
      '\t\t<real>' + b + '</real>',
      '\t\t<key>Color Space</key>',
      '\t\t<string>sRGB</string>',
      '\t\t<key>Green Component</key>',
      '\t\t<real>' + g + '</real>',
      '\t\t<key>Red Component</key>',
      '\t\t<real>' + r + '</real>',
      '\t</dict>',
    )
  }
  return [...lines, '</dict>', '</plist>'].join('\n') + '\n'
}

// Windows Terminal exposes no selectionForeground key. Omit selectionBackground
// so native selection contrast stays intact. See docs/TERMINAL.md.
function windowsTerminal(name, c) {
  const normal = ['black', 'red', 'green', 'yellow', 'blue', 'purple', 'cyan', 'white']
  const bright = ['brightBlack', 'brightRed', 'brightGreen', 'brightYellow', 'brightBlue', 'brightPurple', 'brightCyan', 'brightWhite']
  const scheme = {
    name: 'Alola ' + name,
    foreground: c.foreground,
    background: c.background,
    cursorColor: c.cursor,
    ...Object.fromEntries(normal.map((key, i) => [key, c.slots[i]])),
    ...Object.fromEntries(bright.map((key, i) => [key, c.slots[i + 8]])),
  }
  return JSON.stringify(scheme, null, 2) + '\n'
}

function foot(c) {
  const bare = hex => hex.slice(1)
  return [
    '[colors]',
    'foreground=' + bare(c.foreground),
    'background=' + bare(c.background),
    'cursor=' + bare(c.cursorText) + ' ' + bare(c.cursor),
    'selection-foreground=' + bare(c.selectionText),
    'selection-background=' + bare(c.selection),
    ...c.slots.slice(0, 8).map((hex, i) => 'regular' + i + '=' + bare(hex)),
    ...c.slots.slice(8).map((hex, i) => 'bright' + i + '=' + bare(hex)),
  ].join('\n') + '\n'
}

// Konsole .colorscheme files omit cursor/selection colors (controlled per profile).
// ForegroundFaint uses muted (slot 8) for legible SGR 2 text; ColorXFaint inherits ColorX.
function konsole(name, c) {
  const rgb = hex => rgbChannels(hex).join(',')
  const block = (section, hex) => '[' + section + ']\nColor=' + rgb(hex)
  const sections = [
    block('Background', c.background),
    block('BackgroundFaint', c.background),
    block('BackgroundIntense', c.background),
    ...c.slots.slice(0, 8).flatMap((hex, i) => [
      block('Color' + i, hex),
      block('Color' + i + 'Intense', c.slots[i + 8]),
    ]),
    block('Foreground', c.foreground),
    block('ForegroundFaint', c.slots[8]),
    block('ForegroundIntense', c.foreground),
    '[General]\nDescription=Alola ' + name + '\nOpacity=1',
  ]
  return sections.join('\n\n') + '\n'
}

// Multiplexer UI only. Leave keybindings, TERM/overrides, format strings and pane dimming alone.
function tmux(p) {
  return [
    `set -g status-style "fg=${p.ink},bg=${p.panel}"`,
    `set -g window-status-style "fg=${p.muted},bg=${p.panel}"`,
    `set -g window-status-current-style "fg=${p.canvas},bg=${p.ink},bold"`,
    `set -g window-status-activity-style "fg=${p.accent},bg=${p.panel},bold"`,
    `set -g window-status-bell-style "fg=${p.remove},bg=${p.panel},bold"`,
    `set -g pane-border-style "fg=${p.line}"`,
    `set -g pane-active-border-style "fg=${p.accent},bold"`,
    `set -g display-panes-colour "${p.muted}"`,
    `set -g display-panes-active-colour "${p.accent}"`,
    `set -g message-style "fg=${p.ink},bg=${p.panel}"`,
    `set -g message-command-style "fg=${p.ink},bg=${p.row}"`,
    `set -g mode-style "fg=${p.canvas},bg=${p.ink}"`,
    `set -g copy-mode-match-style "fg=${p.ink},bg=${p.hit},underscore"`,
    `set -g copy-mode-current-match-style "fg=${p.canvas},bg=${p.accent},bold,underscore"`,
    `set -g menu-style "fg=${p.ink},bg=${p.panel}"`,
    `set -g menu-border-style "fg=${p.muted},bg=${p.panel}"`,
    `set -g menu-selected-style "fg=${p.canvas},bg=${p.ink},bold"`,
    `set -g clock-mode-colour "${p.accent}"`,
  ].join('\n') + '\n'
}

// Multiplexer UI only. The outer terminal keeps the pane's ANSI slots.
function zellij(side, p) {
  const normal = ['ink', 'canvas']
  const selected = ['ink', 'row']
  const components = {
    text_unselected: normal, text_selected: selected,
    ribbon_unselected: ['ink', 'panel'], ribbon_hover: selected,
    ribbon_selected: ['canvas', 'ink', 'hit', 'row', 'panel', 'minus'],
    table_title: ['ink', 'panel'], table_cell_unselected: normal, table_cell_selected: selected,
    list_unselected: normal, list_selected: selected,
    frame_unselected: ['muted', 'canvas'], frame_selected: ['fn', 'canvas'],
    frame_highlight: ['accent', 'canvas'],
    exit_code_success: ['add', 'canvas'], exit_code_error: ['remove', 'canvas'],
  }
  const keys = ['base', 'background', 'emphasis_0', 'emphasis_1', 'emphasis_2', 'emphasis_3']
  const lines = ['themes {', '    alola-' + side + ' {']
  for (const [name, [base, background, ...emphasis]] of Object.entries(components)) {
    const roles = [base, background, ...(emphasis.length ? emphasis : ['number', 'fn', 'str', 'remove'])]
    lines.push('        ' + name + ' {')
    keys.forEach((key, i) => lines.push('            ' + key + ' "' + p[roles[i]] + '"'))
    lines.push('        }')
  }
  return [...lines, '    }', '}'].join('\n') + '\n'
}

// The published schema's color keys are pinned separately from the Alola mapping.
const pi = JSON.parse(readFileSync(new URL('./pi-1.12.json', import.meta.url), 'utf8'))
const byRole = {
  accent: ['accent', 'borderAccent', 'thinkingMax'],
  muted: [
    'border', 'muted', 'dim', 'thinkingText', 'mdLinkUrl', 'mdCodeBlockBorder', 'mdQuote',
    'mdQuoteBorder', 'toolDiffContext', 'syntaxComment', 'thinkingOff', 'scrollbarThumb',
  ],
  line: ['borderMuted', 'mdHr', 'scrollbarTrack'],
  add: ['success', 'toolDiffAdded'],
  remove: ['error', 'toolDiffRemoved'],
  number: ['warning', 'syntaxNumber', 'thinkingXhigh'],
  ink: [
    'text', 'userMessageText', 'customMessageText', 'toolTitle', 'toolOutput', 'mdHeading',
    'mdCodeBlock', 'syntaxVariable', 'syntaxOperator', 'syntaxPunctuation', 'searchMatchText',
  ],
  row: ['selectedBg', 'userMessageBg'],
  panel: ['customMessageBg', 'toolPendingBg'],
  field: ['customMessageLabel', 'syntaxType', 'thinkingMinimal'],
  plus: ['toolSuccessBg'],
  minus: ['toolErrorBg'],
  fn: ['mdLink', 'syntaxFunction', 'thinkingMedium'],
  str: ['mdCode', 'syntaxString', 'thinkingLow'],
  keyword: ['mdListBullet', 'syntaxKeyword', 'thinkingHigh'],
  flow: ['bashMode'],
  hit: ['searchMatchBg'],
}
const colors = {}
const remaining = new Set([...pi.required, ...pi.optional])
if (remaining.size !== pi.required.length + pi.optional.length) throw Error('Duplicate pinned Pi key')
for (const [role, keys] of Object.entries(byRole)) {
  if (!Object.hasOwn(sun, role)) throw Error('Unknown palette role: ' + role)
  for (const key of keys) {
    if (!remaining.delete(key)) throw Error('Unknown or repeated Pi key: ' + key)
    colors[key] = role
  }
}
if (remaining.size) throw Error('Unmapped Pi keys: ' + [...remaining].join(', '))

function piTheme(side, indexed = false) {
  const name = 'alola-' + side + (indexed ? '-256' : '')
  const appearance = side === 'sun' ? 'light' : 'dark'
  const vars = indexed ? paletteIndices(side) : { sun, moon }[side]
  // Pi uses the fill for an entire completed tool. Keep it distinct from pending (236).
  if (indexed && side === 'moon') vars.plus = 238
  return JSON.stringify({ $schema: pi.schema, name, appearance, vars, colors }, null, 2) + '\n'
}

const args = process.argv.slice(2)
if (!args.length) {
  // Resolve all inputs before touching any distributed files.
  const files = {}
  for (const [name, side] of [['Sun', 'sun'], ['Moon', 'moon']]) {
    const colors = terminalColors(sun, moon, side)
    const palette = { sun, moon }[side]
    files['terminal/kitty/alola-' + side + '.conf'] = kitty(colors)
    files['terminal/ghostty/Alola ' + name] = ghostty(colors)
    files['terminal/alacritty/alola-' + side + '.toml'] = alacritty(colors)
    files['terminal/wezterm/Alola ' + name + '.toml'] = wezterm(colors)
    files['terminal/iterm2/Alola ' + name + '.itermcolors'] = iterm2(colors)
    files['terminal/windows-terminal/alola-' + side + '.json'] = windowsTerminal(name, colors)
    files['terminal/foot/alola-' + side + '.ini'] = foot(colors)
    files['terminal/konsole/Alola ' + name + '.colorscheme'] = konsole(name, colors)
    files['tmux/alola-' + side + '.conf'] = tmux(palette)
    files['zellij/alola-' + side + '.kdl'] = zellij(side, palette)
    files['pi/alola-' + side + '.json'] = piTheme(side)
  }
  const generated = Object.keys(files).map(p => 'ports/' + p).sort()
  if (generated.length !== portFiles.length || generated.some((p, i) => p !== portFiles[i])) {
    throw Error('Generated port paths do not match portFiles in scripts/palettes.mjs')
  }
  for (const [path, contents] of Object.entries(files)) {
    const output = join(root, 'ports', path)
    mkdirSync(dirname(output), { recursive: true })
    writeFileSync(output, contents)
  }
} else if (args.length === 2 && args[0] === '--pi-256' && ['sun', 'moon'].includes(args[1])) {
  process.stdout.write(piTheme(args[1], true))
} else {
  throw Error('Usage: node scripts/generate-ports.mjs [--pi-256 sun|moon]')
}
