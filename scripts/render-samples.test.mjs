import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { cpSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { fanInks, luaExample } from './neovim-scenes.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))
const read = path => readFileSync(join(root, path), 'utf8')
const names = ['edit', 'selection', 'search', 'completion', 'blink', 'diagnostics', 'diff']
const appearances = ['sun', 'moon']
const gallery = names.flatMap(name => appearances.map(side => `assets/neovim/${name}-${side}.svg`))

test('the gallery uses the real Lua example and keeps the fan inks in reading order', () => {
  const code = luaExample()
  assert.equal(code.map(line => line.map(([word]) => word).join('')).join('\n') + '\n', read('examples/theme.lua'))
  const token = value => code.flat().find(([word]) => word.trim() === value)
  assert.deepEqual(['return', 'local', 'if', '"dark"', 'function'].map(word => token(word)[1]), fanInks)
  assert.deepEqual(code[1].find(([word]) => word === 'theme'), ['theme', 'ink', 'title'])
  assert.deepEqual(code[8].find(([word]) => word === 'theme'), ['theme', 'fn'])
  assert.equal(token('return')[2], 'italic')
  for (const side of appearances) {
    const p = JSON.parse(read('palette/' + side + '.json'))
    const edit = read(`assets/neovim/edit-${side}.svg`)
    assert.ok(edit.includes(`fill="${p.seal}"`) && edit.includes('>LUA</text>'))
    assert.ok(read(`assets/neovim/diff-${side}.svg`).includes('>DIFF</text>'))
  }
})

test('the bilingual galleries show the same paired scenes and start with editing', () => {
  for (const page of ['README.md', 'README.zh-CN.md']) {
    const sections = [...read(page).matchAll(/<details name="alola-neovim"( open)?>([\s\S]*?)<\/details>/g)]
    assert.equal(sections.length, names.length)
    const paths = sections.flatMap(([, open, block], i) => {
      assert.equal(Boolean(open), i === 0)
      assert.match(block, /<summary>.+<\/summary>/)
      const images = [...block.matchAll(/<img src="([^"]+)" width="388" alt="[^"]+">/g)]
      assert.equal(images.length, 2)
      return images.map(match => match[1])
    })
    assert.deepEqual(paths, gallery)
  }
})

test('rendering from source reproduces all studies and a bad Moon palette leaves both sets intact', t => {
  const dir = mkdtempSync(join(tmpdir(), 'alola-studies-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  mkdirSync(join(dir, 'assets'))
  for (const file of ['scripts', 'palette', 'assets/fan-sun.svg', 'assets/fan-moon.svg']) {
    cpSync(join(root, file), join(dir, file), { recursive: true })
  }
  const run = () => spawnSync(process.execPath, ['scripts/render-samples.mjs'], { cwd: dir, encoding: 'utf8' })
  const checkFiles = () => {
    for (const path of [...gallery, 'assets/sample-sun.svg', 'assets/sample-moon.svg']) {
      assert.equal(readFileSync(join(dir, path), 'utf8'), read(path), path + ' needs regeneration')
    }
  }
  const result = run()
  assert.equal(result.status, 0, result.stderr)
  checkFiles()
  const sun = JSON.parse(read('palette/sun.json'))
  writeFileSync(join(dir, 'palette/sun.json'), JSON.stringify({ ...sun, ink: '#123456' }))
  writeFileSync(join(dir, 'palette/moon.json'), '{}')
  assert.match(run().stderr, /moon: Missing or invalid role/)
  checkFiles()
})

test('every scene includes three contrast labels derived from its swatches', () => {
  assert.equal(readdirSync(join(root, 'assets/neovim')).length, gallery.length)
  const light = color => color.match(/[\da-f]{2}/gi).reduce((sum, value, i) => {
    const c = parseInt(value, 16) / 255
    return sum + [0.2126, 0.7152, 0.0722][i] * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  }, 0.05)
  for (const path of gallery) {
    const svg = read(path)
    const chips = [...svg.matchAll(/<rect [^>]* fill="(#[\da-f]{6})"[^>]*>\s*<text [^>]* fill="(#[\da-f]{6})"[^>]*>Aa<\/text>\s*<text [^>]*>([^<]+)<\/text>\s*<text [^>]*>([\d.]+):1<\/text>/gi)]
    assert.equal(chips.length, 3, path)
    for (const [, bg, fg, label, ratio] of chips) {
      const value = light(fg) / light(bg)
      const contrast = Math.max(value, 1 / value)
      assert.equal(ratio, contrast.toFixed(2), path + ' ' + label)
      assert.ok(contrast >= (label === 'Text' ? 7 : 4.5), path + ' ' + label)
    }
  }
})
