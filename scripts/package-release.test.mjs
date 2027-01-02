import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, dirname, join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { packageRelease } from './package-release.mjs'
import { portFiles, runtimeFiles } from './palettes.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))
const script = join(root, 'scripts', 'package-release.mjs')
const isPosix = process.platform !== 'win32'

function runPackager(args, cwd = root) {
  return spawnSync(process.execPath, [script, ...args], { cwd, encoding: 'utf8' })
}

function copyRepoFixture(dest) {
  for (const dir of ['colors', 'lua', 'palette', 'ports', 'docs']) {
    cpSync(join(root, dir), join(dest, dir), { recursive: true })
  }
  for (const file of ['LICENSE', 'SECURITY.md']) {
    cpSync(join(root, file), join(dest, file))
  }
}

function collectRepoFiles(dirRel, out = []) {
  const absDir = join(root, dirRel)
  for (const entry of readdirSync(absDir, { withFileTypes: true })) {
    const childRel = `${dirRel}/${entry.name}`
    if (entry.isDirectory()) {
      collectRepoFiles(childRel, out)
    } else if (entry.isFile()) {
      out.push(childRel)
    }
  }
  return out
}

function extractWorkflowStepRun(workflowText, stepName) {
  const lines = workflowText.replace(/\r\n/g, '\n').split('\n')
  const namePattern = new RegExp(`^(\\s*)-\\s+name:\\s+${stepName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`)
  const stepIndex = lines.findIndex(line => namePattern.test(line))
  assert.notEqual(stepIndex, -1, `Missing workflow step: ${stepName}`)
  const stepIndent = lines[stepIndex].match(/^(\s*)/)[1].length

  let runIndex = -1
  let runIndent = -1
  for (let i = stepIndex + 1; i < lines.length; i++) {
    const line = lines[i]
    if (line.trim() === '') continue
    const indent = line.match(/^(\s*)/)[1].length
    if (indent <= stepIndent) break
    if (/^\s+run:\s*\|\s*$/.test(line)) {
      runIndex = i
      runIndent = indent
      break
    }
  }
  assert.notEqual(runIndex, -1, `Missing multiline run block in step: ${stepName}`)

  const bodyLines = []
  let contentIndent = null
  for (let i = runIndex + 1; i < lines.length; i++) {
    const line = lines[i]
    if (line.trim() === '') {
      bodyLines.push('')
      continue
    }
    const indent = line.match(/^(\s*)/)[1].length
    if (indent <= runIndent) break
    if (contentIndent === null) contentIndent = indent
    bodyLines.push(line.slice(Math.min(contentIndent, indent)))
  }
  while (bodyLines.length > 0 && bodyLines[bodyLines.length - 1] === '') {
    bodyLines.pop()
  }
  const scriptBody = bodyLines.join('\n') + '\n'
  assert.ok(scriptBody.trim().length > 0, `Empty run block in step: ${stepName}`)
  return scriptBody
}

function writeExecutable(filePath, content) {
  writeFileSync(filePath, content, 'utf8')
  chmodSync(filePath, 0o755)
}

test('deterministic build produces byte-identical tar.gz and SHA256SUMS.txt', t => {
  const work = mkdtempSync(join(tmpdir(), 'alola-pkg-det-'))
  t.after(() => rmSync(work, { recursive: true, force: true }))
  const out1 = join(work, 'out1')
  const out2 = join(work, 'out2')
  const version = 'v0.1.0-alpha.1'
  const archiveName = `alola-${version}-themes.tar.gz`

  const res1 = runPackager(['--version', version, '--out', out1])
  assert.equal(res1.status, 0, res1.stderr)
  const res2 = runPackager(['--version', version, '--out', out2])
  assert.equal(res2.status, 0, res2.stderr)

  const buf1 = readFileSync(join(out1, archiveName))
  const buf2 = readFileSync(join(out2, archiveName))
  assert.equal(Buffer.compare(buf1, buf2), 0)

  const sums1 = readFileSync(join(out1, 'SHA256SUMS.txt'), 'utf8')
  const sums2 = readFileSync(join(out2, 'SHA256SUMS.txt'), 'utf8')
  assert.equal(sums1, sums2)
  assert.match(sums1, new RegExp(`^[0-9a-f]{64}  ${archiveName}\\n$`))

  if (isPosix) {
    const shaCheck = spawnSync('sha256sum', ['-c', 'SHA256SUMS.txt'], { cwd: out1, encoding: 'utf8' })
    assert.equal(shaCheck.status, 0, shaCheck.stderr)

    const list = spawnSync('tar', ['-tzf', archiveName], { cwd: out1, encoding: 'utf8' })
    assert.equal(list.status, 0, list.stderr)
    const entries = list.stdout.trim().split('\n').filter(Boolean)
    assert.ok(entries.length > 0)

    const extractDir = join(work, 'extracted')
    mkdirSync(extractDir, { recursive: true })
    const extract = spawnSync('tar', ['-xzf', join(out1, archiveName), '-C', extractDir], { encoding: 'utf8' })
    assert.equal(extract.status, 0, extract.stderr)

    const prefix = `alola-${version}-themes/`
    for (const entry of entries) {
      assert.ok(entry.startsWith(prefix), `Unexpected prefix in ${entry}`)
      const rel = entry.slice(prefix.length)
      const extractedBytes = readFileSync(join(extractDir, entry))
      const repoBytes = readFileSync(join(root, rel))
      assert.equal(Buffer.compare(extractedBytes, repoBytes), 0, `Byte mismatch for ${rel}`)
    }
  }
})

test('archive completeness and zero artwork or dev-file leak', { skip: !isPosix }, t => {
  const out = mkdtempSync(join(tmpdir(), 'alola-pkg-complete-'))
  t.after(() => rmSync(out, { recursive: true, force: true }))
  const version = 'v0.1.0-alpha.1'
  const archiveName = `alola-${version}-themes.tar.gz`

  const res = runPackager(['--version', version, '--out', out])
  assert.equal(res.status, 0, res.stderr)

  const list = spawnSync('tar', ['-tzf', archiveName], { cwd: out, encoding: 'utf8' })
  assert.equal(list.status, 0, list.stderr)
  const entries = list.stdout.trim().split('\n').filter(Boolean)
  const prefix = `alola-${version}-themes/`
  const rels = entries.map(e => e.slice(prefix.length))

  assert.deepEqual(collectRepoFiles('ports').sort(), [...portFiles])

  const expectedRels = [
    ...runtimeFiles,
    'docs/V0.1_ALPHA_RELEASE.md',
    'docs/V0.1_ALPHA_RELEASE.zh-CN.md',
  ].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))

  assert.equal(expectedRels.length, 36)
  assert.deepEqual(rels, expectedRels)

  for (const rel of rels) {
    assert.ok(!rel.startsWith('assets/'), `Leaked assets/: ${rel}`)
    assert.ok(!rel.includes('banner-'), `Leaked banner-: ${rel}`)
    assert.ok(!/\.webp$/i.test(rel), `Leaked .webp: ${rel}`)
    assert.ok(!/\.svg$/i.test(rel), `Leaked .svg: ${rel}`)
    assert.ok(!rel.startsWith('scripts/'), `Leaked scripts/: ${rel}`)
    assert.ok(!rel.startsWith('examples/'), `Leaked examples/: ${rel}`)
    assert.ok(!rel.split('/').some(seg => seg.startsWith('.')), `Leaked dotfile/dotdir: ${rel}`)
  }
})

test('negative and atomic cases exit non-zero and preserve pre-existing out files', t => {
  const work = mkdtempSync(join(tmpdir(), 'alola-pkg-neg-'))
  t.after(() => rmSync(work, { recursive: true, force: true }))
  const out = join(work, 'out')
  mkdirSync(out, { recursive: true })
  const sentinelArchive = join(out, 'alola-v0.1.0-alpha.1-themes.tar.gz')
  const sentinelSums = join(out, 'SHA256SUMS.txt')
  writeFileSync(sentinelArchive, 'keep-archive')
  writeFileSync(sentinelSums, 'keep-sums')

  const assertPreserved = () => {
    assert.equal(readFileSync(sentinelArchive, 'utf8'), 'keep-archive')
    assert.equal(readFileSync(sentinelSums, 'utf8'), 'keep-sums')
  }

  // 1. Invalid --version (including strict SemVer 2.0 edge cases)
  const invalidVersions = [
    '0.1.0',
    'v0.1',
    'v0.1.0+build',
    'v0.1.0 alpha',
    'v01.2.3',
    'v1.2.3-alpha.01',
    'v1.2.3-alpha..1',
    'v1.2.3-',
  ]
  for (const badVer of invalidVersions) {
    const r = runPackager(['--version', badVer, '--out', out])
    assert.notEqual(r.status, 0, `Expected failure for version ${badVer}`)
    assertPreserved()
  }

  // 2. Invalid --notes paths
  for (const badNote of ['assets/banner-sun.webp', 'docs/art-prompts.md', '../LICENSE']) {
    const r = runPackager(['--version', 'v0.1.0-alpha.1', '--out', out, '--notes', badNote])
    assert.notEqual(r.status, 0, `Expected failure for --notes ${badNote}`)
    assertPreserved()
  }

  // 3. Symlink in copied ports/
  if (isPosix) {
    const symFixture = join(work, 'sym-repo')
    copyRepoFixture(symFixture)
    symlinkSync(join(symFixture, 'LICENSE'), join(symFixture, 'ports', 'bad-link'))
    const r = runPackager(['--version', 'v0.1.0-alpha.1', '--out', out, '--root', symFixture])
    assert.notEqual(r.status, 0, 'Expected failure for symlink in ports/')
    assert.match(r.stderr, /symlink/i)
    assertPreserved()
  }

  // 4. Non-allowlisted files (images, dev/lockfiles) and NUL-byte binary content in copied ports/
  for (const [relTarget, content, errPattern] of [
    ['ports/preview.webp', 'fake-webp', /image|artwork|extension/i],
    ['ports/preview.bmp', 'fake-bmp', /unexpected non-runtime/i],
    ['ports/preview.avif', 'fake-avif', /unexpected non-runtime/i],
    ['ports/pi/package-lock.json', '{"lockfileVersion": 3}\n', /unexpected non-runtime/i],
    ['ports/terminal/kitty/alola-sun.conf', Buffer.from([0x61, 0x00, 0x62]), /NUL|binary/i],
  ]) {
    const fixture = join(work, `bad-port-${relTarget.replace(/\//g, '_')}`)
    copyRepoFixture(fixture)
    writeFileSync(join(fixture, relTarget), content)
    const rPort = runPackager(['--version', 'v0.1.0-alpha.1', '--out', out, '--root', fixture])
    assert.notEqual(rPort.status, 0, `Expected failure for ${relTarget}`)
    assert.match(rPort.stderr, errPattern)
    assertPreserved()
  }

  // 5. Missing port file in copied ports/
  const missingPortFixture = join(work, 'missing-port-repo')
  copyRepoFixture(missingPortFixture)
  rmSync(join(missingPortFixture, 'ports', 'pi', 'alola-moon.json'))
  const rMissingPort = runPackager(['--version', 'v0.1.0-alpha.1', '--out', out, '--root', missingPortFixture])
  assert.notEqual(rMissingPort.status, 0, 'Expected failure when ports/pi/alola-moon.json is missing')
  assert.match(rMissingPort.stderr, /missing required path/i)
  assertPreserved()

  // 6. Corrupted palette/moon.json
  const badPaletteFixture = join(work, 'bad-palette-repo')
  copyRepoFixture(badPaletteFixture)
  writeFileSync(join(badPaletteFixture, 'palette', 'moon.json'), '{"canvas": "not-hex"}')
  const rPal = runPackager(['--version', 'v0.1.0-alpha.1', '--out', out, '--root', badPaletteFixture])
  assert.notEqual(rPal.status, 0, 'Expected failure for corrupted palette/moon.json')
  assertPreserved()
})

test('stable version does not auto-include alpha/beta/rc release notes', { skip: !isPosix }, t => {
  const out = mkdtempSync(join(tmpdir(), 'alola-pkg-stable-'))
  t.after(() => rmSync(out, { recursive: true, force: true }))
  const version = 'v0.1.0'
  const archiveName = `alola-${version}-themes.tar.gz`

  const res = runPackager(['--version', version, '--out', out])
  assert.equal(res.status, 0, res.stderr)

  const list = spawnSync('tar', ['-tzf', archiveName], { cwd: out, encoding: 'utf8' })
  assert.equal(list.status, 0, list.stderr)
  const entries = list.stdout.trim().split('\n').filter(Boolean)
  assert.ok(!entries.some(e => e.includes('ALPHA_RELEASE')), 'Stable archive must not include ALPHA release notes')
  assert.ok(!entries.some(e => e.includes('BETA_RELEASE')), 'Stable archive must not include BETA release notes')
  assert.ok(!entries.some(e => e.includes('RC_RELEASE')), 'Stable archive must not include RC release notes')
})

test('valid SemVer 2.0 prerelease with alphanumeric leading zero (v0.1.0-0a.1) is accepted', t => {
  const out = mkdtempSync(join(tmpdir(), 'alola-pkg-semver-'))
  t.after(() => rmSync(out, { recursive: true, force: true }))
  const res = runPackager(['--version', 'v0.1.0-0a.1', '--out', out])
  assert.equal(res.status, 0, res.stderr)
})

test('actual release workflow run blocks validate SemVer, verify archive, and fail closed on errors', { skip: !isPosix }, t => {
  const workflow = readFileSync(join(root, '.github', 'workflows', 'release.yml'), 'utf8')
  assert.doesNotMatch(workflow, /\|\s*grep\b[^\n]*-[A-Za-z]*q/)
  assert.doesNotMatch(workflow, /\bif\s+grep\b/)
  assert.doesNotMatch(workflow, /&&\s*grep\b/)

  const validateScript = extractWorkflowStepRun(workflow, 'Validate release tag')
  const packageScript = extractWorkflowStepRun(workflow, 'Package and verify MIT-only theme archive')
  const releaseScript = extractWorkflowStepRun(workflow, 'Create draft GitHub release')

  // 1. Validate release tag against SemVer 2.0 matrix
  const validVersions = ['v0.1.0', 'v0.1.0-alpha.1', 'v0.1.0-0a.1']
  const invalidVersions = [
    '0.1.0',
    'v0.1',
    'v0.1.0+build',
    'v0.1.0 alpha',
    'v01.2.3',
    'v1.2.3-alpha.01',
    'v1.2.3-alpha..1',
    'v1.2.3-',
  ]
  for (const ver of validVersions) {
    const res = spawnSync('bash', ['-c', validateScript], {
      env: { ...process.env, RELEASE_TAG: ver },
      encoding: 'utf8',
    })
    assert.equal(res.status, 0, `Validate release tag should accept ${ver}: ${res.stderr}`)
  }
  for (const ver of invalidVersions) {
    const res = spawnSync('bash', ['-c', validateScript], {
      env: { ...process.env, RELEASE_TAG: ver },
      encoding: 'utf8',
    })
    assert.notEqual(res.status, 0, `Validate release tag should reject ${ver}`)
  }

  const work = mkdtempSync(join(tmpdir(), 'alola-wf-exec-'))
  t.after(() => rmSync(work, { recursive: true, force: true }))
  const basePath = `${dirname(process.execPath)}:${process.env.PATH ?? '/usr/bin:/bin'}`

  // 2. Package and verify MIT-only theme archive
  // 2a. Real end-to-end run
  const runnerTempOk = join(work, 'runner-ok')
  mkdirSync(runnerTempOk, { recursive: true })
  const pkgOk = spawnSync('bash', ['-c', packageScript], {
    cwd: root,
    env: { ...process.env, PATH: basePath, RELEASE_TAG: 'v0.1.0-alpha.1', RUNNER_TEMP: runnerTempOk },
    encoding: 'utf8',
  })
  assert.equal(pkgOk.status, 0, pkgOk.stderr)

  // 2b. Stub tar outputting 30,000 lines with assets/banner-sun.webp on line 1 (proves no SIGPIPE & detects leak)
  const stubTarLeakDir = join(work, 'stub-tar-leak')
  mkdirSync(stubTarLeakDir, { recursive: true })
  const leakEntriesFile = join(work, 'leak-entries.txt')
  writeFileSync(
    leakEntriesFile,
    [
      'alola-v0.1.0-alpha.1-themes/assets/banner-sun.webp',
      ...Array.from({ length: 29999 }, (_, i) => `alola-v0.1.0-alpha.1-themes/ports/file-${i}.conf`),
    ].join('\n') + '\n',
  )
  writeExecutable(join(stubTarLeakDir, 'tar'), `#!/usr/bin/env bash\ncat "$STUB_TAR_ENTRIES"\n`)
  const runnerTempLeak = join(work, 'runner-leak')
  mkdirSync(runnerTempLeak, { recursive: true })
  const pkgLeak = spawnSync('bash', ['-c', packageScript], {
    cwd: root,
    env: {
      ...process.env,
      PATH: `${stubTarLeakDir}:${basePath}`,
      RELEASE_TAG: 'v0.1.0-alpha.1',
      RUNNER_TEMP: runnerTempLeak,
      STUB_TAR_ENTRIES: leakEntriesFile,
    },
    encoding: 'utf8',
  })
  assert.equal(pkgLeak.status, 1, `Expected exit 1 on leaked asset: ${pkgLeak.stderr}`)
  assert.match(pkgLeak.stderr, /excluded assets\/image/i)

  // 2c. Stub tar exiting 1
  const stubTarFailDir = join(work, 'stub-tar-fail')
  mkdirSync(stubTarFailDir, { recursive: true })
  writeExecutable(join(stubTarFailDir, 'tar'), '#!/usr/bin/env bash\nexit 1\n')
  const runnerTempTarFail = join(work, 'runner-tar-fail')
  mkdirSync(runnerTempTarFail, { recursive: true })
  const pkgTarFail = spawnSync('bash', ['-c', packageScript], {
    cwd: root,
    env: {
      ...process.env,
      PATH: `${stubTarFailDir}:${basePath}`,
      RELEASE_TAG: 'v0.1.0-alpha.1',
      RUNNER_TEMP: runnerTempTarFail,
    },
    encoding: 'utf8',
  })
  assert.notEqual(pkgTarFail.status, 0, 'Expected failure when tar exits 1')

  // 2d. Stub grep exiting 2 (proves fail-closed on grep error)
  const stubPkgGrepDir = join(work, 'stub-pkg-grep')
  mkdirSync(stubPkgGrepDir, { recursive: true })
  writeExecutable(join(stubPkgGrepDir, 'grep'), '#!/usr/bin/env bash\nexit 2\n')
  const runnerTempGrepErr = join(work, 'runner-grep-err')
  mkdirSync(runnerTempGrepErr, { recursive: true })
  const pkgGrepErr = spawnSync('bash', ['-c', packageScript], {
    cwd: root,
    env: {
      ...process.env,
      PATH: `${stubPkgGrepDir}:${basePath}`,
      RELEASE_TAG: 'v0.1.0-alpha.1',
      RUNNER_TEMP: runnerTempGrepErr,
    },
    encoding: 'utf8',
  })
  assert.equal(pkgGrepErr.status, 2, `Expected exit 2 on grep error: ${pkgGrepErr.stderr}`)
  assert.match(pkgGrepErr.stderr, /grep exit 2/i)

  // 3. Create draft GitHub release
  const stubGhDir = join(work, 'stub-gh')
  mkdirSync(stubGhDir, { recursive: true })
  writeExecutable(
    join(stubGhDir, 'gh'),
    [
      '#!/usr/bin/env bash',
      'set -euo pipefail',
      'if [[ "$1" == "api" ]]; then',
      '  if [[ "${STUB_GH_API_EXIT:-0}" != "0" ]]; then',
      '    exit "$STUB_GH_API_EXIT"',
      '  fi',
      '  if [[ -n "${STUB_GH_TAGS_FILE:-}" ]]; then',
      '    cat "$STUB_GH_TAGS_FILE"',
      '  fi',
      '  exit 0',
      'fi',
      'if [[ "$1" == "release" ]]; then',
      '  printf "%s\\n" "$@" > "$STUB_GH_LOG"',
      '  exit 0',
      'fi',
      'exit 99',
      '',
    ].join('\n'),
  )

  const runReleaseStep = ({ tag, tagsContent = '', apiExit = '0', extraBinDir = null, logName }) => {
    const tagsFile = join(work, `${logName}-tags.txt`)
    const ghLog = join(work, `${logName}-gh.log`)
    writeFileSync(tagsFile, tagsContent)
    const pathPrefix = extraBinDir ? `${extraBinDir}:${stubGhDir}` : stubGhDir
    const res = spawnSync('bash', ['-c', releaseScript], {
      cwd: root,
      env: {
        ...process.env,
        PATH: `${pathPrefix}:${basePath}`,
        GH_TOKEN: 'stub-token',
        GITHUB_REPOSITORY: 'owner/alola',
        RELEASE_TAG: tag,
        RUNNER_TEMP: runnerTempOk,
        STUB_GH_TAGS_FILE: tagsFile,
        STUB_GH_API_EXIT: apiExit,
        STUB_GH_LOG: ghLog,
      },
      encoding: 'utf8',
    })
    return { res, ghLog }
  }

  // 3a. 30,000 tags with $RELEASE_TAG on line 1 -> exits non-zero, gh release create NOT called
  const largeTags = ['v0.1.0-alpha.1', ...Array.from({ length: 29999 }, (_, i) => `v0.1.${i + 1}`)].join('\n') + '\n'
  const relDup = runReleaseStep({ tag: 'v0.1.0-alpha.1', tagsContent: largeTags, logName: 'dup' })
  assert.equal(relDup.res.status, 1, relDup.res.stderr)
  assert.match(relDup.res.stderr, /already exists/i)
  assert.equal(existsSync(relDup.ghLog), false, 'gh release create must not be called when release already exists')

  // 3b. Prefix-only tag (v0.1.0-alpha.10) with RELEASE_TAG=v0.1.0-alpha.1 -> exits 0, prerelease flags passed
  const relPre = runReleaseStep({ tag: 'v0.1.0-alpha.1', tagsContent: 'v0.1.0-alpha.10\n', logName: 'pre' })
  assert.equal(relPre.res.status, 0, relPre.res.stderr)
  const preArgs = readFileSync(relPre.ghLog, 'utf8').trim().split('\n')
  assert.equal(preArgs[0], 'release')
  assert.equal(preArgs[1], 'create')
  assert.equal(preArgs[2], 'v0.1.0-alpha.1')
  assert.ok(preArgs.includes('--draft'))
  assert.ok(preArgs.includes('--verify-tag'))
  assert.ok(preArgs.includes('--prerelease'))
  assert.equal(preArgs[preArgs.indexOf('--repo') + 1], 'owner/alola')

  // 3c. Empty tag list with stable RELEASE_TAG=v0.1.0 -> exits 0, WITHOUT --prerelease
  const relStable = runReleaseStep({ tag: 'v0.1.0', tagsContent: '', logName: 'stable' })
  assert.equal(relStable.res.status, 0, relStable.res.stderr)
  const stableArgs = readFileSync(relStable.ghLog, 'utf8').trim().split('\n')
  assert.equal(stableArgs[0], 'release')
  assert.equal(stableArgs[1], 'create')
  assert.equal(stableArgs[2], 'v0.1.0')
  assert.ok(stableArgs.includes('--draft'))
  assert.ok(stableArgs.includes('--verify-tag'))
  assert.equal(stableArgs[stableArgs.indexOf('--repo') + 1], 'owner/alola')
  assert.equal(stableArgs.includes('--prerelease'), false, 'Stable release must not pass --prerelease')

  // 3d. Stub gh api exiting 1 -> exits non-zero, gh release create NOT called
  const relApiFail = runReleaseStep({ tag: 'v0.1.0-alpha.1', apiExit: '1', logName: 'apifail' })
  assert.notEqual(relApiFail.res.status, 0)
  assert.equal(existsSync(relApiFail.ghLog), false, 'gh release create must not be called when gh api fails')

  // 3e. Stub grep exiting 2 (with non-empty tags) -> exits 2, gh release create NOT called
  const relGrepErr = runReleaseStep({
    tag: 'v0.1.0-alpha.1',
    tagsContent: 'v0.1.0-alpha.10\n',
    extraBinDir: stubPkgGrepDir,
    logName: 'greperr',
  })
  assert.equal(relGrepErr.res.status, 2, `Expected exit 2 on grep error: ${relGrepErr.res.stderr}`)
  assert.match(relGrepErr.res.stderr, /grep exit 2/i)
  assert.equal(existsSync(relGrepErr.ghLog), false, 'gh release create must not be called when grep fails')
})

test('ancestor directory symlinks in docs and palette are rejected and preserve out', { skip: !isPosix }, t => {
  const work = mkdtempSync(join(tmpdir(), 'alola-pkg-anc-sym-'))
  t.after(() => rmSync(work, { recursive: true, force: true }))

  const out = join(work, 'out')
  mkdirSync(out, { recursive: true })
  const sentinelArchive = join(out, 'alola-v0.1.0-alpha.1-themes.tar.gz')
  const sentinelSums = join(out, 'SHA256SUMS.txt')
  writeFileSync(sentinelArchive, 'keep-archive')
  writeFileSync(sentinelSums, 'keep-sums')
  const assertPreserved = () => {
    assert.equal(readFileSync(sentinelArchive, 'utf8'), 'keep-archive')
    assert.equal(readFileSync(sentinelSums, 'utf8'), 'keep-sums')
  }

  // Symlinked docs/
  const extDocs = join(work, 'ext-docs')
  mkdirSync(extDocs, { recursive: true })
  writeFileSync(join(extDocs, 'V0.1_ALPHA_RELEASE.md'), '# External Release\n')
  const symDocsRepo = join(work, 'sym-docs-repo')
  copyRepoFixture(symDocsRepo)
  rmSync(join(symDocsRepo, 'docs'), { recursive: true, force: true })
  symlinkSync(extDocs, join(symDocsRepo, 'docs'))

  const rAutoDocs = runPackager(['--version', 'v0.1.0-alpha.1', '--out', out, '--root', symDocsRepo])
  assert.notEqual(rAutoDocs.status, 0)
  assert.match(rAutoDocs.stderr, /symlink/i)
  assertPreserved()

  const rExplicitDocs = runPackager([
    '--version',
    'v0.1.0-alpha.1',
    '--out',
    out,
    '--root',
    symDocsRepo,
    '--notes',
    'docs/V0.1_ALPHA_RELEASE.md',
  ])
  assert.notEqual(rExplicitDocs.status, 0)
  assert.match(rExplicitDocs.stderr, /symlink/i)
  assertPreserved()

  // Symlinked palette/
  const extPalette = join(work, 'ext-palette')
  mkdirSync(extPalette, { recursive: true })
  cpSync(join(root, 'palette', 'sun.json'), join(extPalette, 'sun.json'))
  cpSync(join(root, 'palette', 'moon.json'), join(extPalette, 'moon.json'))
  const symPaletteRepo = join(work, 'sym-palette-repo')
  copyRepoFixture(symPaletteRepo)
  rmSync(join(symPaletteRepo, 'palette'), { recursive: true, force: true })
  symlinkSync(extPalette, join(symPaletteRepo, 'palette'))

  const rSymPalette = runPackager(['--version', 'v0.1.0-alpha.1', '--out', out, '--root', symPaletteRepo])
  assert.notEqual(rSymPalette.status, 0)
  assert.match(rSymPalette.stderr, /symlink/i)
  assertPreserved()
})

test('missing required anchors and empty allowlisted directory fail and preserve out', t => {
  const work = mkdtempSync(join(tmpdir(), 'alola-pkg-anchors-'))
  t.after(() => rmSync(work, { recursive: true, force: true }))

  const out = join(work, 'out')
  mkdirSync(out, { recursive: true })
  const sentinelArchive = join(out, 'alola-v0.1.0-alpha.1-themes.tar.gz')
  const sentinelSums = join(out, 'SHA256SUMS.txt')
  writeFileSync(sentinelArchive, 'keep-archive')
  writeFileSync(sentinelSums, 'keep-sums')
  const assertPreserved = () => {
    assert.equal(readFileSync(sentinelArchive, 'utf8'), 'keep-archive')
    assert.equal(readFileSync(sentinelSums, 'utf8'), 'keep-sums')
  }

  for (const missingRel of ['lua/alola/seal.lua', 'lua/alola/terminal.lua', 'colors/alola-sun.lua', 'colors/alola-moon.lua', 'ports/tmux/alola-sun.conf']) {
    const fixture = join(work, `missing-${missingRel.replace(/\//g, '_')}`)
    copyRepoFixture(fixture)
    rmSync(join(fixture, missingRel))
    const r = runPackager(['--version', 'v0.1.0-alpha.1', '--out', out, '--root', fixture])
    assert.notEqual(r.status, 0, `Expected failure when ${missingRel} is missing`)
    assertPreserved()
  }

  const emptyPortsFixture = join(work, 'empty-ports')
  copyRepoFixture(emptyPortsFixture)
  rmSync(join(emptyPortsFixture, 'ports'), { recursive: true, force: true })
  mkdirSync(join(emptyPortsFixture, 'ports'), { recursive: true })
  const rEmpty = runPackager(['--version', 'v0.1.0-alpha.1', '--out', out, '--root', emptyPortsFixture])
  assert.notEqual(rEmpty.status, 0, 'Expected failure when ports/ is empty')
  assert.match(rEmpty.stderr, /missing required path|empty/i)
  assertPreserved()
})

test('publish pre-flight checks reject non-file destinations without modifying out', t => {
  const work = mkdtempSync(join(tmpdir(), 'alola-pkg-tx-'))
  t.after(() => rmSync(work, { recursive: true, force: true }))
  const version = 'v0.1.0-alpha.1'
  const archiveName = `alola-${version}-themes.tar.gz`

  // 1. Pre-existing archive + directory at SHA256SUMS.txt
  const out1 = join(work, 'out1')
  mkdirSync(join(out1, 'SHA256SUMS.txt'), { recursive: true })
  writeFileSync(join(out1, archiveName), 'keep-archive')
  const r1 = runPackager(['--version', version, '--out', out1])
  assert.notEqual(r1.status, 0)
  assert.match(r1.stderr, /checksum path is not a regular file/i)
  assert.equal(readFileSync(join(out1, archiveName), 'utf8'), 'keep-archive')
  assert.deepEqual(
    readdirSync(out1).filter(n => n.startsWith('.tmp-') || n.startsWith('.bak-')),
    [],
  )

  // 2. No pre-existing archive + directory at SHA256SUMS.txt
  const out2 = join(work, 'out2')
  mkdirSync(join(out2, 'SHA256SUMS.txt'), { recursive: true })
  const r2 = runPackager(['--version', version, '--out', out2])
  assert.notEqual(r2.status, 0)
  assert.match(r2.stderr, /checksum path is not a regular file/i)
  assert.equal(existsSync(join(out2, archiveName)), false)
  assert.deepEqual(
    readdirSync(out2).filter(n => n.startsWith('.tmp-') || n.startsWith('.bak-')),
    [],
  )

  // 3. Directory at finalArchive + sentinel SHA256SUMS.txt
  const out3 = join(work, 'out3')
  mkdirSync(join(out3, archiveName), { recursive: true })
  writeFileSync(join(out3, 'SHA256SUMS.txt'), 'keep-sums')
  const r3 = runPackager(['--version', version, '--out', out3])
  assert.notEqual(r3.status, 0)
  assert.match(r3.stderr, /archive path is not a regular file/i)
  assert.equal(statSync(join(out3, archiveName)).isDirectory(), true)
  assert.equal(readFileSync(join(out3, 'SHA256SUMS.txt'), 'utf8'), 'keep-sums')
  assert.deepEqual(
    readdirSync(out3).filter(n => n.startsWith('.tmp-') || n.startsWith('.bak-')),
    [],
  )
})

test('packageRelease publish handles single-fault rollback, double-fault rollback reporting, and post-commit backup cleanup failure', t => {
  const work = mkdtempSync(join(tmpdir(), 'alola-pkg-faults-'))
  t.after(() => rmSync(work, { recursive: true, force: true }))
  const version = 'v0.1.0-alpha.1'
  const archiveName = `alola-${version}-themes.tar.gz`

  // 1a. Single-fault renameSync on finalSums WITH pre-existing archive -> restores prior archive cleanly
  const out1 = join(work, 'single-existing')
  mkdirSync(out1, { recursive: true })
  const archive1 = join(out1, archiveName)
  const sums1 = join(out1, 'SHA256SUMS.txt')
  writeFileSync(archive1, 'keep-archive')
  writeFileSync(sums1, 'keep-sums')
  assert.throws(
    () =>
      packageRelease({
        version,
        outDir: out1,
        rootDir: root,
        _fs: {
          renameSync(from, to) {
            if (to === sums1) throw new Error('simulated sums rename EIO')
            return renameSync(from, to)
          },
        },
      }),
    /simulated sums rename EIO/,
  )
  assert.equal(readFileSync(archive1, 'utf8'), 'keep-archive')
  assert.equal(readFileSync(sums1, 'utf8'), 'keep-sums')
  assert.deepEqual(
    readdirSync(out1).filter(n => n.startsWith('.tmp-') || n.startsWith('.bak-')),
    [],
  )

  // 1b. Single-fault renameSync on finalSums WITHOUT pre-existing archive -> removes orphan archive cleanly
  const out2 = join(work, 'single-fresh')
  mkdirSync(out2, { recursive: true })
  const archive2 = join(out2, archiveName)
  const sums2 = join(out2, 'SHA256SUMS.txt')
  assert.throws(
    () =>
      packageRelease({
        version,
        outDir: out2,
        rootDir: root,
        _fs: {
          renameSync(from, to) {
            if (to === sums2) throw new Error('simulated sums rename EIO')
            return renameSync(from, to)
          },
        },
      }),
    /simulated sums rename EIO/,
  )
  assert.equal(existsSync(archive2), false)
  assert.equal(existsSync(sums2), false)
  assert.deepEqual(
    readdirSync(out2).filter(n => n.startsWith('.tmp-') || n.startsWith('.bak-')),
    [],
  )

  // 2. Double-fault: renameSync on finalSums fails AND rollback renameSync fails -> reports both errors + backup path
  const out3 = join(work, 'double-fault')
  mkdirSync(out3, { recursive: true })
  const archive3 = join(out3, archiveName)
  const sums3 = join(out3, 'SHA256SUMS.txt')
  writeFileSync(archive3, 'keep-archive')
  writeFileSync(sums3, 'keep-sums')
  let capturedDoubleBak = ''
  assert.throws(
    () =>
      packageRelease({
        version,
        outDir: out3,
        rootDir: root,
        _fs: {
          renameSync(from, to) {
            if (to === sums3) throw new Error('simulated sums rename EIO')
            if (basename(from).startsWith('.bak-') && to === archive3) {
              capturedDoubleBak = from
              throw new Error('simulated rollback EACCES')
            }
            return renameSync(from, to)
          },
        },
      }),
    err => {
      assert.match(err.message, /simulated sums rename EIO/)
      assert.match(err.message, /simulated rollback EACCES/)
      assert.ok(capturedDoubleBak && err.message.includes(capturedDoubleBak))
      return true
    },
  )
  assert.equal(readFileSync(capturedDoubleBak, 'utf8'), 'keep-archive')
  assert.deepEqual(
    readdirSync(out3).filter(n => n.startsWith('.tmp-')),
    [],
  )

  // 3. Post-commit backup rmSync failure -> reports outputs were published + cleanup error + residual backup path
  const out4 = join(work, 'backup-cleanup-fail')
  mkdirSync(out4, { recursive: true })
  const archive4 = join(out4, archiveName)
  const sums4 = join(out4, 'SHA256SUMS.txt')
  writeFileSync(archive4, 'old-archive')
  writeFileSync(sums4, 'old-sums')
  let capturedCleanupBak = ''
  assert.throws(
    () =>
      packageRelease({
        version,
        outDir: out4,
        rootDir: root,
        _fs: {
          rmSync(target, options) {
            if (basename(target).startsWith('.bak-')) {
              capturedCleanupBak = target
              throw new Error('simulated backup unlink EPERM')
            }
            return rmSync(target, options)
          },
        },
      }),
    err => {
      assert.match(err.message, /outputs were published/i)
      assert.ok(err.message.includes(archive4))
      assert.ok(err.message.includes(sums4))
      assert.match(err.message, /simulated backup unlink EPERM/)
      assert.ok(capturedCleanupBak && err.message.includes(capturedCleanupBak))
      return true
    },
  )
  assert.notEqual(readFileSync(archive4, 'utf8'), 'old-archive')
  assert.match(readFileSync(sums4, 'utf8'), new RegExp(`^[0-9a-f]{64}  ${archiveName}\\n$`))
  assert.equal(readFileSync(capturedCleanupBak, 'utf8'), 'old-archive')
})

test('hardening edge cases: --out inside --root, case-insensitive art-prompts, empty --root, and uppercase prerelease', { skip: !isPosix }, t => {
  const work = mkdtempSync(join(tmpdir(), 'alola-pkg-edge-'))
  t.after(() => rmSync(work, { recursive: true, force: true }))

  const fixture = join(work, 'repo')
  copyRepoFixture(fixture)
  const beforePorts = readdirSync(join(fixture, 'ports')).sort()

  // --out equal to --root
  const rOutRoot = runPackager(['--version', 'v0.1.0-alpha.1', '--out', fixture, '--root', fixture])
  assert.notEqual(rOutRoot.status, 0)
  assert.equal(existsSync(join(fixture, 'alola-v0.1.0-alpha.1-themes.tar.gz')), false)

  // --out inside --root/ports
  const rOutPorts = runPackager(['--version', 'v0.1.0-alpha.1', '--out', join(fixture, 'ports'), '--root', fixture])
  assert.notEqual(rOutPorts.status, 0)
  assert.deepEqual(readdirSync(join(fixture, 'ports')).sort(), beforePorts)

  // --notes docs/Art-Prompts.md and --root "" preserve out
  const out = join(work, 'out')
  mkdirSync(out, { recursive: true })
  const sentinelArchive = join(out, 'alola-v0.1.0-alpha.1-themes.tar.gz')
  const sentinelSums = join(out, 'SHA256SUMS.txt')
  writeFileSync(sentinelArchive, 'keep-archive')
  writeFileSync(sentinelSums, 'keep-sums')

  const rArt = runPackager(['--version', 'v0.1.0-alpha.1', '--out', out, '--notes', 'docs/Art-Prompts.md'])
  assert.notEqual(rArt.status, 0)
  assert.equal(readFileSync(sentinelArchive, 'utf8'), 'keep-archive')
  assert.equal(readFileSync(sentinelSums, 'utf8'), 'keep-sums')

  const rEmptyRoot = runPackager(['--version', 'v0.1.0-alpha.1', '--out', out, '--root', ''])
  assert.notEqual(rEmptyRoot.status, 0)
  assert.equal(readFileSync(sentinelArchive, 'utf8'), 'keep-archive')
  assert.equal(readFileSync(sentinelSums, 'utf8'), 'keep-sums')

  // --version v0.1.0-ALPHA.1 succeeds and auto-includes docs/V0.1_ALPHA_RELEASE.md
  const outUpper = join(work, 'out-upper')
  const rUpper = runPackager(['--version', 'v0.1.0-ALPHA.1', '--out', outUpper])
  assert.equal(rUpper.status, 0, rUpper.stderr)
  const list = spawnSync('tar', ['-tzf', 'alola-v0.1.0-ALPHA.1-themes.tar.gz'], { cwd: outUpper, encoding: 'utf8' })
  assert.equal(list.status, 0, list.stderr)
  const entries = list.stdout.trim().split('\n').filter(Boolean)
  assert.ok(entries.includes('alola-v0.1.0-ALPHA.1-themes/docs/V0.1_ALPHA_RELEASE.md'))
})
