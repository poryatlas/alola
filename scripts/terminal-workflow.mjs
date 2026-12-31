// A disposable copy of the terminal guide's failing Lua example. No shell hooks or repository.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { stripVTControlCharacters as plain } from 'node:util'

const pick = process.argv[2] === '--pick'
assert(process.argv.length === (pick ? 3 : 2), 'Usage: node scripts/terminal-workflow.mjs [--pick]')
assert(!pick || (process.stdin.isTTY && process.stdout.isTTY), '--pick needs a terminal')
const color = process.stdout.isTTY && !process.env.NO_COLOR && process.env.TERM !== 'dumb' ? 'always' : 'never'
const source = readFileSync(new URL('../examples/theme.lua', import.meta.url), 'utf8')
const cwd = mkdtempSync(resolve(tmpdir(), 'alola-reading-'))
const env = {
  PATH: process.env.PATH, HOME: cwd, LANG: process.env.LANG || 'C.UTF-8',
  TERM: process.env.TERM || 'xterm-256color', GIT_CONFIG_NOSYSTEM: '1',
  GIT_CEILING_DIRECTORIES: dirname(cwd), STARSHIP_CONFIG: join(cwd, 'starship.toml'),
}

function run(tool, args, status = 0, input) {
  const result = spawnSync(tool, args, { cwd, env, encoding: 'utf8', input })
  if (result.error) throw result.error
  if (tool === 'fzf' && pick && [1, 130].includes(result.status)) return '[skip] selection'
  assert.equal(result.status, status, tool + ' ' + result.stderr)
  return result.stdout + result.stderr
}

function available(...names) {
  for (const name of names) {
    const result = spawnSync(name, ['--version'], { cwd, env, encoding: 'utf8' })
    if (result.error?.code === 'ENOENT') continue
    assert.equal(result.status, 0, result.error?.message || result.stderr)
    const version = result.stdout.split('\n')[0]
    if (name === 'nvim') {
      const match = /^NVIM v(\d+)\.(\d+)/.exec(version)
      if (!match || (Number(match[1]) === 0 && Number(match[2]) < 12)) {
        console.log('[skip] nvim needs 0.12+ · ' + version)
        return
      }
    }
    console.log(name + ' · ' + version)
    return name
  }
  console.log('[skip]', names.join('/'))
}

function show(output) {
  console.log((color === 'never' ? plain(output) : output).trimEnd())
}

try {
  const nvim = available('nvim')
  const starship = nvim && env.TERM !== 'dumb' && available('starship')
  if (!nvim || env.TERM === 'dumb') console.log('[skip] Starship needs nvim and a non-dumb TERM')
  const write = (file, text) => writeFileSync(join(cwd, file), text)
  write('starship.toml', String.raw`format = '$character'
[character]
error_symbol = '[\[!\]](red)'
success_symbol = '[\[ok\]](green)'
`)
  write('spec.lua', `vim.o.background = "light"
local name = dofile("theme.lua")
assert(name == "alola-sun", "期望 Sun，得到 " .. name)
print("[ok] 浅色模式")
`)
  function check(status) {
    if (!nvim) return
    const output = run(nvim, ['--clean', '-i', 'NONE', '-n', '-l', 'spec.lua'], status)
    assert(plain(output).includes(status ? 'spec.lua:3: 期望 Sun，得到 alola-moon' : '[ok] 浅色模式'), output)
    show(output)
    const prompt = starship ? run(starship, ['prompt', '--status', String(status)]).trim() : status ? '[!]' : '[ok]'
    show(prompt + ' exit ' + status)
  }

  const before = source.replace('theme(vim.o.background)', 'theme("dark")')
  write('before.lua', before)
  write('theme.lua', before)
  check(1)
  if (available('rg')) show(run('rg', ['--color', color, '-nH', '--colors', 'path:fg:blue', 'theme', 'theme.lua']))
  if (available('fzf')) {
    const args = pick ? ['--query=lua', '--no-mouse', '--pointer=>'] : ['--filter=theme']
    args.push(color === 'never' ? '--no-color' : '--color=16,fg+:-1,bg+:-1,hl:blue,hl+:blue:underline')
    show(run('fzf', args, 0, 'spec.lua\ntheme.lua\n'))
  }
  write('theme.lua', source)
  const bat = available('bat', 'batcat')
  if (bat) show(run(bat, ['--paging=never', '--style=plain', '--theme=ansi', '--color=' + color, 'theme.lua']))
  const diff = mode => run('git', ['--no-pager', 'diff', '--no-index', '--color=' + mode, 'before.lua', 'theme.lua'], 1)
  show(diff(color))
  if (available('delta')) {
    show(run('delta', [
      '--paging=never', '--no-gitconfig', '--keep-plus-minus-markers', '--syntax-theme=none',
      '--minus-style=red normal', '--plus-style=green normal',
      '--minus-emph-style=bold red normal', '--plus-emph-style=bold green normal',
    ], 0, diff('never')))
  }
  check(0)
} finally {
  rmSync(cwd, { recursive: true, force: true })
}
