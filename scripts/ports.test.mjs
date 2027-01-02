import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { cpSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { contrastRatio } from './contrast.mjs'
import { paletteIndices, readPalette } from './palettes.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))
const read = (file, dir = root) => readFileSync(join(dir, file), 'utf8')
const generate = (cwd, ...args) => spawnSync(process.execPath, ['scripts/generate-ports.mjs', ...args], { cwd, encoding: 'utf8' })
const sides = ['sun', 'moon']
const suffixes = ['.md', '.zh-CN.md']
const ghosttyPath = side => 'ports/terminal/ghostty/Alola ' + (side === 'sun' ? 'Sun' : 'Moon')
const weztermPath = side => 'ports/terminal/wezterm/Alola ' + (side === 'sun' ? 'Sun' : 'Moon') + '.toml'
const iterm2Path = side => 'ports/terminal/iterm2/Alola ' + (side === 'sun' ? 'Sun' : 'Moon') + '.itermcolors'
const windowsTerminalPath = side => 'ports/terminal/windows-terminal/alola-' + side + '.json'
const footPath = side => 'ports/terminal/foot/alola-' + side + '.ini'
const konsolePath = side => 'ports/terminal/konsole/Alola ' + (side === 'sun' ? 'Sun' : 'Moon') + '.colorscheme'
const tmuxPath = side => 'ports/tmux/alola-' + side + '.conf'
const zellijPath = side => 'ports/zellij/alola-' + side + '.kdl'
const alacrittyPath = side => 'ports/terminal/alacritty/alola-' + side + '.toml'

function contrast(fg, bg, min = 4.5) {
  assert.ok(contrastRatio(fg, bg) >= min, fg + ' on ' + bg + ' below ' + min)
}

test('port generation is reproducible and validates both inputs before writing', t => {
  const dir = mkdtempSync(join(tmpdir(), 'alola-ports-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  for (const path of ['scripts', 'palette']) cpSync(join(root, path), join(dir, path), { recursive: true })
  const verify = () => {
    for (const side of sides) {
      for (const file of [
        'ports/pi/alola-' + side + '.json', 'ports/terminal/kitty/alola-' + side + '.conf',
        ghosttyPath(side), alacrittyPath(side), weztermPath(side),
        iterm2Path(side), windowsTerminalPath(side), footPath(side), konsolePath(side),
        tmuxPath(side), zellijPath(side),
      ]) {
        assert.equal(read(file, dir), read(file))
      }
    }
  }
  for (let i = 0; i < 2; i++) {
    const result = generate(dir)
    assert.equal(result.status, 0, result.stderr)
    verify()
  }
  const write = (file, data) => writeFileSync(join(dir, file), JSON.stringify(data))
  write('palette/sun.json', { ...JSON.parse(read('palette/sun.json')), ink: '#112233' })
  write('palette/moon.json', { ...JSON.parse(read('palette/moon.json')), canvas: 'ink' })
  assert.match(generate(dir).stderr, /invalid role canvas/)
  verify()
  const pin = 'scripts/pi-1.12.json'
  write('palette/moon.json', JSON.parse(read('palette/moon.json')))
  const schema = JSON.parse(read(pin))
  schema.required[0] = 'unknown'
  write(pin, schema)
  assert.match(generate(dir).stderr, /Unknown or repeated Pi key/)
  verify()
})

function kittyColors(side) {
  const lines = read('ports/terminal/kitty/alola-' + side + '.conf').trimEnd().split('\n')
  assert.equal(lines.length, 22)
  return Object.fromEntries(lines.map(line => {
    assert.match(line, /^\w+ #[\dA-F]{6}$/)
    return line.split(' ')
  }))
}

test('kitty files contain exactly the documented colors in both languages', () => {
  for (const [index, side] of sides.entries()) {
    const c = kittyColors(side)
    const pairs = [[c.foreground, c.background], [c.cursor_text_color, c.cursor], [c.selection_foreground, c.selection_background]]
    for (let i = 0; i < 8; i++) pairs.push([c['color' + i], c['color' + (8 + i)]])
    for (const suffix of suffixes) {
      const rows = read('docs/TERMINAL' + suffix).split('\n').filter(line => /#[\dA-F]{6} \/ #/.test(line))
      assert.deepEqual(rows.map(row => row.match(/#[\dA-F]{6}/g).slice(2 * index, 2 * index + 2)), pairs)
    }
    contrast(c.foreground, c.background, 7)
    contrast(c.cursor_text_color, c.cursor)
    contrast(c.selection_foreground, c.selection_background, 7)
    contrast(c.color0, c.color7, 7)
    for (const i of [1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 14]) contrast(c['color' + i], c.background)
  }
})

test('Ghostty sets only the six shared colors and one entry for each ANSI slot', () => {
  for (const side of sides) {
    const c = kittyColors(side)
    const expected = {
      foreground: c.foreground, background: c.background,
      'cursor-color': c.cursor, 'cursor-text': c.cursor_text_color,
      'selection-foreground': c.selection_foreground, 'selection-background': c.selection_background,
    }
    for (let i = 0; i < 16; i++) expected['palette = ' + i] = c['color' + i]
    const entries = read(ghosttyPath(side)).trimEnd().split('\n').map(line => {
      const match = /^([a-z-]+) = (?:(\d+)=)?(#[\dA-F]{6})$/.exec(line)
      assert.ok(match, line)
      const [, key, index, hex] = match
      return [index === undefined ? key : key + ' = ' + index, hex]
    })
    assert.equal(entries.length, 22)
    assert.deepEqual(Object.fromEntries(entries), expected)
  }
})

test('Alacritty uses the shared cursor, selection and ANSI order in color-only TOML', () => {
  const names = ['black', 'red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white']
  for (const side of sides) {
    const c = kittyColors(side)
    const sections = {}
    let table
    for (const line of read(alacrittyPath(side)).split('\n')) {
      if (!line) continue
      const header = /^\[colors\.(\w+)\]$/.exec(line)
      if (header) {
        assert.ok(!Object.hasOwn(sections, header[1]), line)
        table = sections[header[1]] = {}
        continue
      }
      const entry = /^(\w+) = "(#[\dA-F]{6})"$/.exec(line)
      assert.ok(entry && table && !Object.hasOwn(table, entry[1]), line)
      table[entry[1]] = entry[2]
    }
    const expected = {
      primary: { foreground: c.foreground, background: c.background },
      cursor: { text: c.cursor_text_color, cursor: c.cursor },
      selection: { text: c.selection_foreground, background: c.selection_background },
      normal: {}, bright: {},
    }
    for (const [i, name] of names.entries()) {
      expected.normal[name] = c['color' + i]
      expected.bright[name] = c['color' + (i + 8)]
    }
    assert.deepEqual(sections, expected)
  }
})

test('WezTerm schemes match the shared colors, cursor border and ordered ANSI arrays', () => {
  for (const side of sides) {
    const c = kittyColors(side)
    const [header, ...lines] = read(weztermPath(side)).trimEnd().split('\n')
    assert.equal(header, '[colors]')
    const colors = {}
    for (const line of lines) {
      const match = /^(\w+) = (.+)$/.exec(line)
      assert.ok(match && !Object.hasOwn(colors, match[1]), line)
      colors[match[1]] = JSON.parse(match[2])
    }
    const slots = Array.from({ length: 16 }, (_, i) => c['color' + i])
    assert.deepEqual(colors, {
      foreground: c.foreground, background: c.background,
      cursor_fg: c.cursor_text_color, cursor_bg: c.cursor, cursor_border: c.cursor,
      selection_fg: c.selection_foreground, selection_bg: c.selection_background,
      ansi: slots.slice(0, 8), brights: slots.slice(8),
    })
  }
})

test('iTerm2 presets use sRGB plist components matching all shared colors and bold text', () => {
  for (const side of sides) {
    const c = kittyColors(side)
    const xml = read(iterm2Path(side))
    assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n'))
    const parsed = {}
    const pattern = /\t<key>([^<]+)<\/key>\n\t<dict>\n([\s\S]*?)\n\t<\/dict>/g
    for (const [, name, body] of xml.matchAll(pattern)) {
      assert.ok(!Object.hasOwn(parsed, name), name)
      const fields = Object.fromEntries([...body.matchAll(/\t\t<key>([^<]+)<\/key>\n\t\t<(real|string)>([^<]+)<\/\2>/g)]
        .map(([, k, type, v]) => [k, type === 'real' ? Number(v) : v]))
      assert.equal(fields['Color Space'], 'sRGB', name)
      assert.equal(fields['Alpha Component'], 1, name)
      const hex = '#' + ['Red', 'Green', 'Blue'].map(ch => {
        const value = fields[ch + ' Component']
        assert.ok(Number.isFinite(value) && value >= 0 && value <= 1, name + ' ' + ch)
        return Math.round(value * 255).toString(16).padStart(2, '0').toUpperCase()
      }).join('')
      parsed[name] = hex
    }
    const expected = {
      'Background Color': c.background,
      'Bold Color': c.foreground,
      'Cursor Color': c.cursor,
      'Cursor Text Color': c.cursor_text_color,
      'Foreground Color': c.foreground,
      'Selected Text Color': c.selection_foreground,
      'Selection Color': c.selection_background,
    }
    for (let i = 0; i < 16; i++) expected['Ansi ' + i + ' Color'] = c['color' + i]
    assert.equal(Object.keys(parsed).length, 23)
    assert.deepEqual(parsed, expected)
  }
})

test('Windows Terminal schemes use shared ANSI slots and omit selectionBackground', () => {
  const normal = ['black', 'red', 'green', 'yellow', 'blue', 'purple', 'cyan', 'white']
  const bright = ['brightBlack', 'brightRed', 'brightGreen', 'brightYellow', 'brightBlue', 'brightPurple', 'brightCyan', 'brightWhite']
  for (const side of sides) {
    const c = kittyColors(side)
    const scheme = JSON.parse(read(windowsTerminalPath(side)))
    assert.equal(Object.hasOwn(scheme, 'selectionBackground'), false)
    const expected = {
      name: 'Alola ' + (side === 'sun' ? 'Sun' : 'Moon'),
      foreground: c.foreground,
      background: c.background,
      cursorColor: c.cursor,
    }
    normal.forEach((key, i) => { expected[key] = c['color' + i] })
    bright.forEach((key, i) => { expected[key] = c['color' + (i + 8)] })
    assert.deepEqual(scheme, expected)
  }
})

test('foot profiles use bare 6-digit hex in [colors] for all shared slots, cursor and selection', () => {
  for (const side of sides) {
    const c = kittyColors(side)
    const [header, ...lines] = read(footPath(side)).trimEnd().split('\n')
    assert.equal(header, '[colors]')
    const entries = {}
    for (const line of lines) {
      const match = /^([a-z0-9-]+)=([0-9A-F]{6}(?: [0-9A-F]{6})?)$/.exec(line)
      assert.ok(match && !Object.hasOwn(entries, match[1]), line)
      entries[match[1]] = match[2]
    }
    const bare = hex => hex.slice(1)
    const expected = {
      foreground: bare(c.foreground),
      background: bare(c.background),
      cursor: bare(c.cursor_text_color) + ' ' + bare(c.cursor),
      'selection-foreground': bare(c.selection_foreground),
      'selection-background': bare(c.selection_background),
    }
    for (let i = 0; i < 8; i++) {
      expected['regular' + i] = bare(c['color' + i])
      expected['bright' + i] = bare(c['color' + (i + 8)])
    }
    assert.equal(Object.keys(entries).length, 21)
    assert.deepEqual(entries, expected)
  }
})

test('Konsole schemes match shared ANSI slots, opaque background and legible faint foreground', () => {
  const toHex = csv => {
    const parts = csv.split(',').map(Number)
    assert.equal(parts.length, 3)
    return '#' + parts.map(n => {
      assert.ok(Number.isInteger(n) && n >= 0 && n <= 255)
      return n.toString(16).padStart(2, '0').toUpperCase()
    }).join('')
  }
  for (const side of sides) {
    const c = kittyColors(side)
    const sections = {}
    let cur
    for (const line of read(konsolePath(side)).split('\n')) {
      if (!line) continue
      const header = /^\[(\w+)\]$/.exec(line)
      if (header) {
        assert.ok(!Object.hasOwn(sections, header[1]), line)
        cur = sections[header[1]] = {}
        continue
      }
      const [key, value] = line.split('=')
      assert.ok(cur && key && value !== undefined && !Object.hasOwn(cur, key), line)
      cur[key] = value
    }
    assert.deepEqual(sections.General, { Description: 'Alola ' + (side === 'sun' ? 'Sun' : 'Moon'), Opacity: '1' })
    const colors = {}
    for (const [section, body] of Object.entries(sections)) {
      if (section === 'General') continue
      assert.deepEqual(Object.keys(body), ['Color'])
      colors[section] = toHex(body.Color)
    }
    const expected = {
      Background: c.background, BackgroundFaint: c.background, BackgroundIntense: c.background,
      Foreground: c.foreground, ForegroundFaint: c.color8, ForegroundIntense: c.foreground,
    }
    for (let i = 0; i < 8; i++) {
      expected['Color' + i] = c['color' + i]
      expected['Color' + i + 'Intense'] = c['color' + (i + 8)]
    }
    assert.deepEqual(colors, expected)
    contrast(colors.ForegroundFaint, colors.Background)
  }
})

test('tmux files style UI options only, match the palette and meet contrast targets', () => {
  const forbidden = [
    'default-terminal', 'terminal-', 'window-style', 'window-active-style',
    'status-left', 'status-right', 'window-status-format', 'window-status-current-format', 'bind',
  ]
  for (const side of sides) {
    const p = readPalette(join(root, 'palette'), side)
    const text = read(tmuxPath(side))
    for (const token of forbidden) {
      assert.equal(text.includes(token), false, side + ' must not contain ' + token)
    }
    const expected = {
      'status-style': `fg=${p.ink},bg=${p.panel}`,
      'window-status-style': `fg=${p.muted},bg=${p.panel}`,
      'window-status-current-style': `fg=${p.canvas},bg=${p.ink},bold`,
      'window-status-activity-style': `fg=${p.accent},bg=${p.panel},bold`,
      'window-status-bell-style': `fg=${p.remove},bg=${p.panel},bold`,
      'pane-border-style': `fg=${p.line}`,
      'pane-active-border-style': `fg=${p.accent},bold`,
      'display-panes-colour': p.muted,
      'display-panes-active-colour': p.accent,
      'message-style': `fg=${p.ink},bg=${p.panel}`,
      'message-command-style': `fg=${p.ink},bg=${p.row}`,
      'mode-style': `fg=${p.canvas},bg=${p.ink}`,
      'copy-mode-match-style': `fg=${p.ink},bg=${p.hit},underscore`,
      'copy-mode-current-match-style': `fg=${p.canvas},bg=${p.accent},bold,underscore`,
      'menu-style': `fg=${p.ink},bg=${p.panel}`,
      'menu-border-style': `fg=${p.muted},bg=${p.panel}`,
      'menu-selected-style': `fg=${p.canvas},bg=${p.ink},bold`,
      'clock-mode-colour': p.accent,
    }
    const parsed = {}
    const lines = text.trimEnd().split('\n')
    for (const line of lines) {
      const match = /^set -g ([a-z-]+) "([^"]+)"$/.exec(line)
      assert.ok(match, line)
      const [, option, value] = match
      assert.ok(Object.hasOwn(expected, option) && !Object.hasOwn(parsed, option), line)
      parsed[option] = value
    }
    assert.deepEqual(parsed, expected)
    // Body / current-tab / selection / match / menu / message >= 7:1
    contrast(p.ink, p.panel, 7)
    contrast(p.canvas, p.ink, 7)
    contrast(p.ink, p.row, 7)
    contrast(p.ink, p.hit, 7)
    // Muted / accent / remove / current-match / menu-border >= 4.5:1 on actual fills
    contrast(p.muted, p.panel)
    contrast(p.accent, p.panel)
    contrast(p.remove, p.panel)
    contrast(p.canvas, p.accent)
    contrast(p.muted, p.canvas)
    contrast(p.accent, p.canvas)
  }
})

test('Zellij files style UI components only and keep each emphasis readable on its fill', () => {
  for (const side of sides) {
    const p = readPalette(join(root, 'palette'), side)
    const lines = read(zellijPath(side)).trimEnd().split('\n').map(line => line.trim())
    assert.equal(lines.shift(), 'themes {')
    assert.equal(lines.shift(), 'alola-' + side + ' {')
    const expected = {
      text_unselected: [p.ink, p.canvas], text_selected: [p.ink, p.row],
      ribbon_unselected: [p.ink, p.panel], ribbon_selected: [p.canvas, p.ink], ribbon_hover: [p.ink, p.row],
      table_title: [p.ink, p.panel], table_cell_unselected: [p.ink, p.canvas], table_cell_selected: [p.ink, p.row],
      list_unselected: [p.ink, p.canvas], list_selected: [p.ink, p.row],
      frame_unselected: [p.muted, p.canvas], frame_selected: [p.fn, p.canvas], frame_highlight: [p.accent, p.canvas],
      exit_code_success: [p.add, p.canvas], exit_code_error: [p.remove, p.canvas],
    }
    const components = {}
    while (lines[0] !== '}') {
      const name = /^(\w+) \{$/.exec(lines.shift())?.[1]
      assert.ok(Object.hasOwn(expected, name) && !Object.hasOwn(components, name), name)
      const [base, background, ...emphasis] = ['base', 'background', 'emphasis_0', 'emphasis_1', 'emphasis_2', 'emphasis_3']
        .map(key => {
          const [, field, color] = /^(\w+) "(#[0-9A-F]{6})"$/.exec(lines.shift())
          assert.equal(field, key)
          assert.ok(Object.values(p).includes(color), color)
          return color
        })
      assert.equal(lines.shift(), '}')
      components[name] = [base, background]
      contrast(base, background, /^(frame|exit_code)_/.test(name) ? 4.5 : 7)
      for (const fg of emphasis) contrast(fg, background)
    }
    assert.deepEqual(lines, ['}', '}'])
    assert.deepEqual(components, expected)
  }
})

test('the cell strip emits SGR only and resets after each sample', { skip: process.platform === 'win32' }, () => {
  const run = spawnSync('sh', ['scripts/terminal-cells.sh'], { cwd: root, encoding: 'utf8' })
  assert.equal(run.status, 0, run.stderr)
  const sgr = [...run.stdout.matchAll(/\x1b\[([\d;]+)m/g)].map(match => match[1])
  assert.doesNotMatch(run.stdout.replace(/\x1b\[[\d;]+m/g, ''), /\x1b/)
  for (let i = 0; i < sgr.length; i += 2) assert.equal(sgr[i + 1], '0')
  for (const base of [30, 40, 90, 100]) {
    for (let i = 0; i < 8; i++) assert.ok(sgr.includes(String(base + i)))
  }
  for (const code of ['1;31', '38;5;1', '38;5;24', '38;5;117', '38;2;20;92;150', '38;2;152;206;253']) assert.ok(sgr.includes(code))
  assert.match(run.stdout, /\[!] exit 1/)
  assert.ok(run.stdout.includes('normal 1/11   dim \x1b[2m1/11\x1b[0m   normal 1/11'))
})

test('the offline Pi reading is one linked transcript with a signed patch and a recovery', () => {
  const run = spawnSync(process.execPath, ['scripts/pi-reading.mjs'], { cwd: root, encoding: 'utf8' })
  assert.equal(run.status, 0, run.stderr)
  const [header, ...entries] = run.stdout.trimEnd().split('\n').map(line => JSON.parse(line))
  assert.equal(header.type, 'session')
  assert.equal(header.version, 3)
  assert.equal(header.cwd, realpathSync(root))
  const ids = new Set()
  const results = []
  for (const [i, entry] of entries.entries()) {
    assert.equal(entry.type, 'message')
    assert.equal(entry.parentId, i === 0 ? null : entries[i - 1].id)
    assert.ok(entry.id && !ids.has(entry.id))
    ids.add(entry.id)
    const msg = entry.message
    if (msg.role === 'toolResult') {
      const [call] = entries[i - 1].message.content
      assert.equal(call.type, 'toolCall')
      assert.equal(call.id, msg.toolCallId)
      assert.equal(call.name, msg.toolName)
      results.push(msg)
    }
  }
  assert.deepEqual(results.map(m => m.isError), [true, false, false])
  assert.match(results[1].details.diff, /\n-9 .+\n\+9 /)
  assert.equal(entries.filter(e => e.message.role === 'user').length, 3)
  assert.equal(entries[1].message.content[0].type, 'thinking')
  assert.equal(entries[1].message.content[1].text, read('examples/reading/prints.md'))
  assert.match(entries.at(-1).message.content[0].text, /试印完成/)
})

test('Pi code replay compares the same sources in file tools and labeled fences', () => {
  const run = spawnSync(process.execPath, ['scripts/pi-reading.mjs', '--code'], { cwd: root, encoding: 'utf8' })
  assert.equal(run.status, 0, run.stderr)
  const entries = run.stdout.trimEnd().split('\n').map(line => JSON.parse(line))
  assert.equal(entries.length, 7)
  const [, readCall, readResult, writeCall, writeResult, reply] = entries.slice(1).map(entry => entry.message)
  const python = read('examples/reading/prints.py')
  const tsx = read('examples/reading/Prints.tsx')
  for (const [message, result, name, path] of [
    [readCall, readResult, 'read', 'prints.py'], [writeCall, writeResult, 'write', 'Prints.tsx'],
  ]) {
    const [block] = message.content
    assert.equal(block.name, name)
    assert.equal(block.arguments.path, path)
    assert.equal(result.toolCallId, block.id)
    assert.equal(result.isError, false)
  }
  assert.equal(readResult.content[0].text, python)
  assert.equal(writeCall.content[0].arguments.content, tsx)
  const body = reply.content[0].text
  assert.ok(body.includes('```python\n' + python + '```'))
  assert.ok(body.includes('```tsx\n' + tsx + '```'))
  assert.ok(body.includes('```\nif copies > 12:'))
})

function documentedKeys(suffix) {
  const result = {}
  for (const row of read('docs/PI' + suffix).split('\n').filter(line => line.startsWith('|'))) {
    for (const [, keys, role] of row.matchAll(/((?:`\w+`[,、 ]*)+)→ `(\w+)`/g)) {
      for (const key of keys.match(/\w+/g)) {
        assert.ok(!Object.hasOwn(result, key), key)
        result[key] = role
      }
    }
  }
  return result
}

test('Pi names, appearance and all 56 mappings match the pin and both guides', () => {
  const pin = JSON.parse(read('scripts/pi-1.12.json'))
  assert.equal(pin.required.length, 51)
  assert.equal(pin.optional.length, 5)
  const keys = [...pin.required, ...pin.optional].sort()
  const guides = suffixes.map(documentedKeys)
  for (const side of sides) {
    const name = 'alola-' + side
    const rgb = readPalette(join(root, 'palette'), side)
    const slots = paletteIndices(side)
    if (side === 'moon') slots.plus = 238
    const indexed = generate(root, '--pi-256', side)
    assert.equal(indexed.status, 0, indexed.stderr)
    for (const [file, vars, stem] of [[read('ports/pi/' + name + '.json'), rgb, name], [indexed.stdout, slots, name + '-256']]) {
      const theme = JSON.parse(file)
      assert.equal(theme.$schema, pin.schema)
      assert.equal(theme.name, stem)
      assert.equal(theme.appearance, side === 'sun' ? 'light' : 'dark')
      assert.deepEqual(theme.vars, vars)
      assert.deepEqual(Object.keys(theme.colors).sort(), keys)
      for (const guide of guides) assert.deepEqual(theme.colors, guide)
      const color = key => vars[theme.colors[key]]
      for (const key of keys) assert.notEqual(color(key), undefined, key)
      contrast(color('text'), vars.canvas, 7)
      contrast(color('text'), color('selectedBg'), 7)
      contrast(color('accent'), color('selectedBg'))
      contrast(color('searchMatchText'), color('searchMatchBg'), 7)
      contrast(color('userMessageText'), color('userMessageBg'), 7)
      contrast(color('customMessageText'), color('customMessageBg'), 7)
      for (const bg of [vars.canvas, color('userMessageBg'), color('toolPendingBg'), color('toolSuccessBg'), color('toolErrorBg')]) {
        for (const key of keys.filter(k => k.startsWith('syntax') || k === 'mdCodeBlock')) contrast(color(key), bg)
      }
      const fills = ['toolPendingBg', 'toolSuccessBg', 'toolErrorBg'].map(color)
      assert.equal(new Set(fills).size, 3)
      for (const bg of fills) {
        for (const key of ['toolTitle', 'toolOutput']) contrast(color(key), bg, 7)
        for (const key of ['toolDiffAdded', 'toolDiffRemoved', 'toolDiffContext']) contrast(color(key), bg)
      }
    }
  }
})
