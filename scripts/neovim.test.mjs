import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { contrastRatio } from './contrast.mjs'
import { readPalette, readNeovimPalette, roles } from './palettes.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))
const outputs = ['lua/alola/palette.lua', 'lua/alola/terminal_palette.lua']

test('both palette guides and display tables match the runtime inputs', () => {
  const palettes = ['sun', 'moon'].map(side => readNeovimPalette(join(root, 'palette'), side))
  for (const suffix of ['.md', '.zh-CN.md']) {
    const guide = readFileSync(join(root, 'docs', 'PALETTE' + suffix), 'utf8')
    const display = readFileSync(join(root, 'docs', 'DISPLAY' + suffix), 'utf8')
    for (const role of roles) {
      const row = [role, ...palettes.map(p => p[role].rgb)].map(value => '`' + value + '`').join(' | ')
      assert.ok(guide.includes('| ' + row + ' |'), 'PALETTE' + suffix + ' ' + role)
    }
    const indices = [...display.matchAll(/^\| `([a-z ]+)` \| ([\d ]+) \| ([\d ]+) \|$/gm)]
    assert.deepEqual(indices.flatMap(([, keys]) => keys.split(' ')).sort(), [...roles].sort())
    for (const [, keys, sun, moon] of indices) {
      assert.deepEqual([sun, moon], palettes.map(p => keys.split(' ').map(key => p[key].cterm).join(' ')))
    }
  }
})

test('Neovim generation is reproducible and rejects partial or invalid updates', t => {
  const dir = mkdtempSync(join(tmpdir(), 'alola-neovim-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  for (const path of ['scripts', 'palette']) {
    cpSync(join(root, path), join(dir, path), { recursive: true })
  }
  const run = () => spawnSync(process.execPath, ['scripts/generate-neovim.mjs'], { cwd: dir, encoding: 'utf8' })
  const verify = () => {
    for (const file of outputs) {
      assert.equal(readFileSync(join(dir, file), 'utf8'), readFileSync(join(root, file), 'utf8'), file)
    }
  }
  const first = run()
  assert.equal(first.status, 0, first.stderr)
  verify()
  const palette = join(dir, 'palette')
  const sun = readPalette(palette, 'sun')
  const moon = readPalette(palette, 'moon')
  writeFileSync(join(palette, 'sun.json'), JSON.stringify({ ...sun, ink: '#123456' }))
  for (const bad of [{ ink: undefined }, { seal: undefined }, { row: 'red' }, { other: '#112233' }]) {
    writeFileSync(join(palette, 'moon.json'), JSON.stringify({ ...moon, ...bad }))
    assert.match(run().stderr, /moon: (Missing or invalid|Unexpected) role/)
    verify()
  }
})

test('Neovim terminal palette matches the shared kitty ANSI slots 0-15', () => {
  const source = readFileSync(join(root, 'lua/alola/terminal_palette.lua'), 'utf8')
  for (const side of ['sun', 'moon']) {
    const block = new RegExp(`  ${side} = \\{\\n([\\s\\S]*?)\\n  \\},`).exec(source)
    assert.ok(block, side)
    const slots = {}
    for (const line of block[1].split('\n')) {
      const match = /^    \[(\d+)\] = "(#[\dA-F]{6})",$/i.exec(line)
      assert.ok(match, line)
      slots[Number(match[1])] = match[2]
    }
    assert.equal(Object.keys(slots).length, 16)
    const kitty = Object.fromEntries(
      readFileSync(join(root, 'ports/terminal/kitty/alola-' + side + '.conf'), 'utf8')
        .trimEnd().split('\n').map(line => line.split(' ')),
    )
    for (let i = 0; i < 16; i++) {
      assert.equal(slots[i], kitty['color' + i], side + ' slot ' + i)
    }
  }
})

for (const name of ['sun', 'moon']) {
  test(name + ' keeps text legible on the editor surfaces in RGB and xterm-256', () => {
    const palette = readNeovimPalette(join(root, 'palette'), name)
    for (const mode of ['rgb', 'cterm']) {
      const check = (fg, bg, min = 4.5) => {
        const ratio = contrastRatio(palette[fg][mode], palette[bg][mode])
        assert.ok(ratio >= min, mode + ' ' + fg + ' / ' + bg)
      }
      for (const surface of ['canvas', 'panel', 'row']) {
        check('ink', surface, 7)
        for (const fg of ['muted', 'accent', 'fn', 'keyword', 'str', 'number', 'flow', 'field', 'remove', 'add']) check(fg, surface)
      }
      check('ink', 'hit', 7)
      check('paper', 'seal')
      check('add', 'plus')
      check('remove', 'minus')
      const distinct = keys => {
        const values = keys.map(key => palette[key][mode])
        assert.equal(new Set(values).size, keys.length, name + ' ' + mode + ' merges ' + keys.join(', '))
      }
      distinct(['canvas', 'panel', 'row'])
      distinct(['ink', 'muted', 'flow', 'keyword', 'number', 'str', 'fn', 'field'])
      distinct(['hit', 'accent', 'ink'])
    }
  })
}
