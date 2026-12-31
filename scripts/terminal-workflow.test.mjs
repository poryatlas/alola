import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

function trial(t, oldNeovim = false) {
  const dir = mkdtempSync(resolve(tmpdir(), 'alola-cli-test-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const git = execFileSync('sh', ['-c', 'command -v git'], { encoding: 'utf8' }).trim()
  symlinkSync(git, join(dir, 'git'))
  if (oldNeovim) {
    writeFileSync(join(dir, 'nvim'), '#!/bin/sh\n[ "$1" = --version ] || exit 2\necho "NVIM v0.9.5"\n', { mode: 0o755 })
  }
  const script = fileURLToPath(new URL('./terminal-workflow.mjs', import.meta.url))
  const result = spawnSync(process.execPath, [script], {
    cwd: dir, env: { PATH: dir, TMPDIR: dir, TERM: 'xterm-256color', GIT_DIR: '/invalid' }, encoding: 'utf8',
  })
  assert.equal(result.status, 0, result.stderr)
  assert.doesNotMatch(result.stdout, /\x1b/)
  assert.match(result.stdout, /^-local name = theme\("dark"\)\n\+local name = theme\(vim\.o\.background\)$/m)
  assert.deepEqual(readdirSync(dir).sort(), oldNeovim ? ['git', 'nvim'] : ['git'])
  return result.stdout
}

test('CLI trial needs only Git and leaves a plain signed diff in a pipe', { skip: process.platform === 'win32' }, t => {
  const output = trial(t)
  for (const name of ['nvim', 'rg', 'fzf', 'bat/batcat', 'delta', 'Starship']) {
    assert.ok(output.includes('[skip] ' + name))
  }
})

test('an older Neovim cannot block the Git trial', { skip: process.platform === 'win32' }, t => {
  assert.match(trial(t, true), /\[skip\] nvim needs 0\.12\+ · NVIM v0\.9\.5/)
})
