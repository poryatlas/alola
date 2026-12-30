import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { readPalette, readNeovimPalette, roles } from './palettes.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))
const output = 'lua/alola/palette.lua'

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
  const generated = () => readFileSync(join(dir, output), 'utf8')
  const first = run()
  assert.equal(first.status, 0, first.stderr)
  const source = readFileSync(join(root, output), 'utf8')
  assert.equal(generated(), source)
  const palette = join(dir, 'palette')
  const sun = readPalette(palette, 'sun')
  const moon = readPalette(palette, 'moon')
  writeFileSync(join(palette, 'sun.json'), JSON.stringify({ ...sun, ink: '#123456' }))
  for (const bad of [{ ink: undefined }, { seal: undefined }, { row: 'red' }, { other: '#112233' }]) {
    writeFileSync(join(palette, 'moon.json'), JSON.stringify({ ...moon, ...bad }))
    assert.match(run().stderr, /moon: (Missing or invalid|Unexpected) role/)
    assert.equal(generated(), source)
  }
})

// Convert the fixed xterm cube and gray ramp to sRGB. Low slots depend on the host.
function xterm(index) {
  assert.ok(index >= 16 && index <= 255)
  if (index >= 232) return Array(3).fill(8 + 10 * (index - 232))
  return [36, 6, 1].map(step => [0, 95, 135, 175, 215, 255][Math.floor((index - 16) / step) % 6])
}

function luminance(rgb) {
  return rgb.reduce((sum, component, i) => {
    const c = component / 255
    return sum + [0.2126, 0.7152, 0.0722][i] * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  }, 0.05)
}

for (const name of ['sun', 'moon']) {
  test(name + ' keeps text legible on the editor surfaces in RGB and xterm-256', () => {
    const palette = readNeovimPalette(join(root, 'palette'), name)
    const rgb = {}, indexed = {}
    for (const [role, value] of Object.entries(palette)) {
      rgb[role] = luminance(value.rgb.slice(1).match(/../g).map(c => parseInt(c, 16)))
      indexed[role] = luminance(xterm(value.cterm))
    }
    for (const [mode, colors] of Object.entries({ rgb, indexed })) {
      const check = (fg, bg, min = 4.5) => {
        const ratio = colors[fg] / colors[bg]
        assert.ok(Math.max(ratio, 1 / ratio) >= min, mode + ' ' + fg + ' / ' + bg)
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
        const values = keys.map(key => palette[key][mode === 'rgb' ? 'rgb' : 'cterm'])
        assert.equal(new Set(values).size, keys.length, name + ' ' + mode + ' merges ' + keys.join(', '))
      }
      distinct(['canvas', 'panel', 'row'])
      distinct(['ink', 'muted', 'flow', 'keyword', 'number', 'str', 'fn', 'field'])
      distinct(['hit', 'accent', 'ink'])
    }
  })
}
