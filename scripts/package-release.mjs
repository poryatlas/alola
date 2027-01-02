import { createHash, randomBytes } from 'node:crypto'
import { lstatSync, mkdirSync, readdirSync, readFileSync, realpathSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'
import { readPalette, runtimeFiles } from './palettes.mjs'

const VERSION_RE = /^v(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)(?:-((?:0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*)(?:\.(?:0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*))*))?$/
const NOTES_PATH_RE = /^docs\/[A-Za-z0-9._-]+\.md$/
const IMAGE_EXT_RE = /\.(?:webp|png|jpe?g|gif|svg)$/i
const ARTWORK_NAME_RE = /(?:^|\/)(?:banner-[^/]*|alola-(?:sun|moon)\.svg)$/i
const ASCII_PRINTABLE_RE = /^[\x20-\x7e]+$/

const ALLOWLIST_DIRS = ['colors', 'lua', 'palette', 'ports']
const ALLOWLIST_FILES = ['LICENSE', 'SECURITY.md']
const ALLOWED_RUNTIME_FILES = new Set(runtimeFiles)
const defaultPublishFs = { lstatSync, mkdirSync, renameSync, rmSync, writeFileSync }

function fail(message) {
  throw new Error(message)
}

function validateCandidatePath(relPath) {
  if (!relPath || typeof relPath !== 'string') {
    fail(`Invalid empty path`)
  }
  if (relPath.startsWith('/') || /^[A-Za-z]:/.test(relPath) || relPath.includes('\\')) {
    fail(`Rejected non-relative or non-POSIX path: ${relPath}`)
  }
  if (!ASCII_PRINTABLE_RE.test(relPath)) {
    fail(`Rejected path with non-ASCII or control characters: ${relPath}`)
  }
  const segments = relPath.split('/')
  for (const seg of segments) {
    if (!seg || seg === '.' || seg === '..') {
      fail(`Rejected unnormalized path segment in: ${relPath}`)
    }
    if (seg.startsWith('.')) {
      fail(`Rejected hidden path segment in: ${relPath}`)
    }
  }
  if (relPath === 'assets' || relPath.startsWith('assets/')) {
    fail(`Rejected excluded assets path: ${relPath}`)
  }
  if (IMAGE_EXT_RE.test(relPath)) {
    fail(`Rejected image/artwork file extension: ${relPath}`)
  }
  if (ARTWORK_NAME_RE.test(relPath)) {
    fail(`Rejected artwork filename: ${relPath}`)
  }
}

function resolveCanonicalPath(targetPath) {
  const absTarget = resolve(targetPath)
  const pending = []
  let cursor = absTarget
  while (true) {
    try {
      const real = realpathSync(cursor)
      return pending.length > 0 ? join(real, ...pending.reverse()) : real
    } catch (err) {
      if (err?.code !== 'ENOENT') {
        fail(`Invalid path ${absTarget}: ${err.message}`)
      }
      const parent = dirname(cursor)
      if (parent === cursor) {
        return absTarget
      }
      pending.push(basename(cursor))
      cursor = parent
    }
  }
}

function isWithinCanonicalRoot(candidateRealPath, canonicalRoot) {
  const prefix = canonicalRoot.endsWith(sep) ? canonicalRoot : canonicalRoot + sep
  return candidateRealPath === canonicalRoot || candidateRealPath.startsWith(prefix)
}

function assertNoSymlinkAncestors(rootDir, relPath) {
  const segments = relPath.split('/')
  let current = rootDir
  for (let i = 0; i < segments.length - 1; i++) {
    current = join(current, segments[i])
    let st
    try {
      st = lstatSync(current)
    } catch (err) {
      fail(`Missing parent directory for ${relPath}: ${err.message}`)
    }
    if (st.isSymbolicLink()) {
      fail(`Rejected symlink directory: ${segments.slice(0, i + 1).join('/')}`)
    }
    if (!st.isDirectory()) {
      fail(`Expected directory at ${segments.slice(0, i + 1).join('/')}`)
    }
  }
}

function assertRegularNonSymlink(rootDir, relPath, canonicalRoot) {
  assertNoSymlinkAncestors(rootDir, relPath)
  const absPath = join(rootDir, relPath)
  let st
  try {
    st = lstatSync(absPath)
  } catch (err) {
    fail(`Missing required path ${relPath}: ${err.message}`)
  }
  if (st.isSymbolicLink()) {
    fail(`Rejected symlink: ${relPath}`)
  }
  if (!st.isFile()) {
    fail(`Rejected non-regular file: ${relPath}`)
  }
  const real = realpathSync(absPath)
  const prefix = canonicalRoot.endsWith(sep) ? canonicalRoot : canonicalRoot + sep
  if (!real.startsWith(prefix)) {
    fail(`Rejected path escaping canonical root: ${relPath}`)
  }
  return st
}

function walkAllowlistedDir(rootDir, canonicalRoot, relDir, outEntries) {
  validateCandidatePath(relDir)
  const absDir = join(rootDir, relDir)
  let dirStat
  try {
    dirStat = lstatSync(absDir)
  } catch (err) {
    fail(`Missing allowlisted directory ${relDir}: ${err.message}`)
  }
  if (dirStat.isSymbolicLink()) {
    fail(`Rejected symlink directory: ${relDir}`)
  }
  if (!dirStat.isDirectory()) {
    fail(`Expected directory at ${relDir}`)
  }
  const prefix = canonicalRoot.endsWith(sep) ? canonicalRoot : canonicalRoot + sep
  if (!realpathSync(absDir).startsWith(prefix)) {
    fail(`Rejected directory escaping canonical root: ${relDir}`)
  }

  const names = readdirSync(absDir).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))
  for (const name of names) {
    const childRel = `${relDir}/${name}`
    validateCandidatePath(childRel)
    const childAbs = join(absDir, name)
    const st = lstatSync(childAbs)
    if (st.isSymbolicLink()) {
      fail(`Rejected symlink: ${childRel}`)
    }
    if (st.isDirectory()) {
      walkAllowlistedDir(rootDir, canonicalRoot, childRel, outEntries)
    } else if (st.isFile()) {
      if (!realpathSync(childAbs).startsWith(prefix)) {
        fail(`Rejected file escaping canonical root: ${childRel}`)
      }
      if (!ALLOWED_RUNTIME_FILES.has(childRel)) {
        fail(`Rejected unexpected non-runtime file: ${childRel}`)
      }
      outEntries.push({ relPath: childRel, absPath: childAbs })
    } else {
      fail(`Rejected special file: ${childRel}`)
    }
  }
}

function resolveReleaseNotes(rootDir, canonicalRoot, versionMatch, explicitNotes) {
  if (explicitNotes.length > 0) {
    const seen = new Set()
    const resolved = []
    for (const note of explicitNotes) {
      validateCandidatePath(note)
      if (!NOTES_PATH_RE.test(note)) {
        fail(`Rejected --notes path (must match ${NOTES_PATH_RE}): ${note}`)
      }
      if (note.toLowerCase() === 'docs/art-prompts.md') {
        fail(`Rejected excluded release notes path: ${note}`)
      }
      if (seen.has(note)) continue
      seen.add(note)
      assertRegularNonSymlink(rootDir, note, canonicalRoot)
      resolved.push({ relPath: note, absPath: join(rootDir, note) })
    }
    return resolved
  }

  let docsStat
  try {
    docsStat = lstatSync(join(rootDir, 'docs'))
  } catch (err) {
    if (err?.code === 'ENOENT') {
      return []
    }
    fail(`Failed to inspect docs directory: ${err.message}`)
  }
  if (docsStat.isSymbolicLink()) {
    fail('Rejected symlink directory: docs')
  }
  if (!docsStat.isDirectory()) {
    fail('Expected directory at docs')
  }

  const [, major, minor, patch, pre] = versionMatch
  const candidates = []
  if (pre) {
    const phaseMatch = /^(alpha|beta|rc)(?:\.|$)/i.exec(pre)
    if (phaseMatch) {
      const phase = phaseMatch[1].toUpperCase()
      candidates.push(
        `docs/V${major}.${minor}_${phase}_RELEASE.md`,
        `docs/V${major}.${minor}_${phase}_RELEASE.zh-CN.md`,
      )
    }
  } else {
    const exactPair = [
      `docs/V${major}.${minor}.${patch}_RELEASE.md`,
      `docs/V${major}.${minor}.${patch}_RELEASE.zh-CN.md`,
    ]
    const minorPair = [
      `docs/V${major}.${minor}_RELEASE.md`,
      `docs/V${major}.${minor}_RELEASE.zh-CN.md`,
    ]
    const hasExact = exactPair.some(rel => {
      try {
        lstatSync(join(rootDir, rel))
        return true
      } catch (err) {
        if (err?.code === 'ENOENT') return false
        fail(`Failed to inspect release notes ${rel}: ${err.message}`)
      }
    })
    candidates.push(...(hasExact ? exactPair : minorPair))
  }

  const resolved = []
  for (const relPath of candidates) {
    validateCandidatePath(relPath)
    const absPath = join(rootDir, relPath)
    try {
      lstatSync(absPath)
    } catch (err) {
      if (err?.code === 'ENOENT') continue
      fail(`Failed to inspect release notes ${relPath}: ${err.message}`)
    }
    assertRegularNonSymlink(rootDir, relPath, canonicalRoot)
    resolved.push({ relPath, absPath })
  }
  return resolved
}

function splitUstarPath(entryPath) {
  const bytes = Buffer.from(entryPath, 'utf8')
  if (bytes.length <= 100) {
    return { name: entryPath, prefix: '' }
  }
  if (bytes.length > 255) {
    fail(`Tar entry path exceeds 255 bytes: ${entryPath}`)
  }
  for (let i = Math.min(155, entryPath.length - 2); i >= 1; i--) {
    if (entryPath[i] === '/') {
      const prefix = entryPath.slice(0, i)
      const name = entryPath.slice(i + 1)
      if (Buffer.byteLength(prefix, 'utf8') <= 155 && Buffer.byteLength(name, 'utf8') <= 100 && name.length > 0) {
        return { name, prefix }
      }
    }
  }
  fail(`Unable to split tar entry path into USTAR prefix/name: ${entryPath}`)
}

function buildUstarHeader(entryPath, size) {
  if (!Number.isSafeInteger(size) || size < 0 || size > 0o77777777777) {
    fail(`Invalid USTAR entry size for ${entryPath}: ${size}`)
  }
  const { name, prefix } = splitUstarPath(entryPath)
  const header = Buffer.alloc(512, 0)

  header.write(name, 0, 100, 'utf8')
  header.write('0000644\0', 100, 8, 'ascii')
  header.write('0000000\0', 108, 8, 'ascii')
  header.write('0000000\0', 116, 8, 'ascii')
  header.write(`${size.toString(8).padStart(11, '0')}\0`, 124, 12, 'ascii')
  header.write('00000000000\0', 136, 12, 'ascii')
  header.fill(0x20, 148, 156) // spaces for checksum calculation
  header.write('0', 156, 1, 'ascii') // regular file
  header.write('ustar\0', 257, 6, 'ascii')
  header.write('00', 263, 2, 'ascii')
  header.write('0000000\0', 329, 8, 'ascii')
  header.write('0000000\0', 337, 8, 'ascii')
  if (prefix) {
    header.write(prefix, 345, 155, 'utf8')
  }

  let sum = 0
  for (let i = 0; i < 512; i++) {
    sum += header[i]
  }
  header.write(`${sum.toString(8).padStart(6, '0')}\0 `, 148, 8, 'ascii')
  return header
}

function buildDeterministicTarGz(entries, archivePrefix) {
  const sorted = [...entries].sort((a, b) => (a.relPath < b.relPath ? -1 : a.relPath > b.relPath ? 1 : 0))
  const chunks = []

  for (const entry of sorted) {
    const data = readFileSync(entry.absPath)
    if (data.includes(0)) {
      fail(`Rejected binary file containing NUL byte: ${entry.relPath}`)
    }
    const tarPath = `${archivePrefix}/${entry.relPath}`
    chunks.push(buildUstarHeader(tarPath, data.length))
    chunks.push(data)
    const remainder = data.length % 512
    if (remainder !== 0) {
      chunks.push(Buffer.alloc(512 - remainder, 0))
    }
  }

  chunks.push(Buffer.alloc(1024, 0)) // USTAR end-of-archive two 512-byte zero blocks
  const tarBuf = Buffer.concat(chunks)
  const gzBuf = gzipSync(tarBuf, { level: 9 })
  // Zero gzip mtime (bytes 4..7) and OS (byte 9) for cross-platform determinism
  gzBuf.writeUInt32LE(0, 4)
  gzBuf[9] = 0
  return gzBuf
}

export function packageRelease({ version, outDir, notes = [], rootDir, _fs }) {
  const fsOps = _fs ? { ...defaultPublishFs, ..._fs } : defaultPublishFs
  const versionMatch = VERSION_RE.exec(version ?? '')
  if (!versionMatch) {
    fail(`Invalid --version "${version}". Expected semver tag like v0.1.0-alpha.1`)
  }
  if (!outDir || typeof outDir !== 'string') {
    fail('Missing required --out <dir>')
  }
  if (rootDir !== undefined && (!rootDir || typeof rootDir !== 'string')) {
    fail('Invalid empty --root')
  }

  const resolvedRoot = resolve(rootDir ?? fileURLToPath(new URL('..', import.meta.url)))
  let rootStat
  try {
    rootStat = lstatSync(resolvedRoot)
  } catch (err) {
    fail(`Invalid --root ${resolvedRoot}: ${err.message}`)
  }
  if (rootStat.isSymbolicLink() || !rootStat.isDirectory()) {
    fail(`--root is not a non-symlink directory: ${resolvedRoot}`)
  }
  const canonicalRoot = realpathSync(resolvedRoot)

  const resolvedOut = resolve(outDir)
  const canonicalOut = resolveCanonicalPath(resolvedOut)
  if (isWithinCanonicalRoot(canonicalOut, canonicalRoot)) {
    fail(`Rejected --out inside --root: ${resolvedOut}`)
  }

  // Require every allowlisted runtime file to exist as a regular non-symlink file before reading palettes
  for (const relPath of runtimeFiles) {
    validateCandidatePath(relPath)
    assertRegularNonSymlink(resolvedRoot, relPath, canonicalRoot)
  }

  // Validate palettes
  const paletteDir = join(resolvedRoot, 'palette')
  readPalette(paletteDir, 'sun')
  readPalette(paletteDir, 'moon')

  // Collect allowlisted entries; still walk ALLOWLIST_DIRS recursively to reject symlinks, dotfiles, images, special files, and unexpected files
  const entries = []
  for (const file of ALLOWLIST_FILES) {
    validateCandidatePath(file)
    assertRegularNonSymlink(resolvedRoot, file, canonicalRoot)
    entries.push({ relPath: file, absPath: join(resolvedRoot, file) })
  }
  for (const dir of ALLOWLIST_DIRS) {
    const before = entries.length
    walkAllowlistedDir(resolvedRoot, canonicalRoot, dir, entries)
    if (entries.length === before) {
      fail(`Allowlisted directory is empty: ${dir}`)
    }
  }
  const collectedRuntime = entries.map(e => e.relPath).sort()
  if (collectedRuntime.length !== runtimeFiles.length || collectedRuntime.some((p, i) => p !== runtimeFiles[i])) {
    fail('Collected runtime files do not match expected runtimeFiles manifest')
  }
  const noteEntries = resolveReleaseNotes(resolvedRoot, canonicalRoot, versionMatch, notes)
  entries.push(...noteEntries)

  const archivePrefix = `alola-${version}-themes`
  const archiveName = `${archivePrefix}.tar.gz`
  const gzBuf = buildDeterministicTarGz(entries, archivePrefix)
  const sha256 = createHash('sha256').update(gzBuf).digest('hex')
  const sumsText = `${sha256}  ${archiveName}\n`

  // Output-writing contract:
  // - Validation-atomic: zero writes to --out on validation or destination pre-flight failure.
  // - Best-effort single-fault rollback on publish (restores prior archive from backup or removes orphan archive).
  // - Explicit error reporting if rollback fails (double-fault) or if post-commit backup cleanup fails.
  const finalArchive = join(resolvedOut, archiveName)
  const finalSums = join(resolvedOut, 'SHA256SUMS.txt')

  let existingArchiveStat = null
  try {
    existingArchiveStat = fsOps.lstatSync(finalArchive)
  } catch (err) {
    if (err?.code !== 'ENOENT') {
      fail(`Cannot inspect destination archive path ${finalArchive}: ${err.message}`)
    }
  }
  if (existingArchiveStat && !existingArchiveStat.isFile()) {
    fail(`Destination archive path is not a regular file: ${finalArchive}`)
  }
  const archiveExists = Boolean(existingArchiveStat)

  let existingSumsStat = null
  try {
    existingSumsStat = fsOps.lstatSync(finalSums)
  } catch (err) {
    if (err?.code !== 'ENOENT') {
      fail(`Cannot inspect destination checksum path ${finalSums}: ${err.message}`)
    }
  }
  if (existingSumsStat && !existingSumsStat.isFile()) {
    fail(`Destination checksum path is not a regular file: ${finalSums}`)
  }

  fsOps.mkdirSync(resolvedOut, { recursive: true })

  const nonce = randomBytes(6).toString('hex')
  const tmpArchive = join(resolvedOut, `.tmp-${nonce}.tar.gz`)
  const tmpSums = join(resolvedOut, `.tmp-${nonce}.sums`)
  const bakArchive = join(resolvedOut, `.bak-${nonce}.tar.gz`)

  let archiveBackedUp = false
  let archivePublished = false
  let committed = false

  try {
    fsOps.writeFileSync(tmpArchive, gzBuf)
    fsOps.writeFileSync(tmpSums, sumsText, 'utf8')
    if (archiveExists) {
      fsOps.renameSync(finalArchive, bakArchive)
      archiveBackedUp = true
    }
    fsOps.renameSync(tmpArchive, finalArchive)
    archivePublished = true
    fsOps.renameSync(tmpSums, finalSums)
    committed = true
  } catch (err) {
    try {
      fsOps.rmSync(tmpArchive, { force: true })
    } catch {
      // Never mask primary publish error
    }
    try {
      fsOps.rmSync(tmpSums, { force: true })
    } catch {
      // Never mask primary publish error
    }
    if (!committed) {
      try {
        if (archiveBackedUp) {
          fsOps.renameSync(bakArchive, finalArchive)
        } else if (archivePublished) {
          fsOps.rmSync(finalArchive, { force: true })
        }
      } catch (rollbackErr) {
        const residualNote = archiveBackedUp ? ` (residual backup at ${bakArchive})` : ''
        fail(`Publish failed (${err.message}) and rollback failed (${rollbackErr.message})${residualNote}`)
      }
    }
    throw err
  }

  if (archiveBackedUp) {
    try {
      fsOps.rmSync(bakArchive, { force: true })
    } catch (cleanupErr) {
      fail(
        `Outputs were published (${finalArchive}, ${finalSums}), but backup cleanup failed (${cleanupErr.message}; residual backup at ${bakArchive})`,
      )
    }
  }

  return {
    archivePath: finalArchive,
    sumsPath: finalSums,
    sha256,
    entryCount: entries.length,
  }
}

function parseArgs(argv) {
  const opts = { version: undefined, outDir: undefined, notes: [], rootDir: undefined }
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--version') {
      if (i + 1 >= argv.length) fail('Missing value for --version')
      opts.version = argv[++i]
    } else if (arg === '--out') {
      if (i + 1 >= argv.length) fail('Missing value for --out')
      opts.outDir = argv[++i]
    } else if (arg === '--notes') {
      if (i + 1 >= argv.length) fail('Missing value for --notes')
      opts.notes.push(argv[++i])
    } else if (arg === '--root') {
      if (i + 1 >= argv.length) fail('Missing value for --root')
      opts.rootDir = argv[++i]
    } else {
      fail(`Unknown argument: ${arg}`)
    }
  }
  return opts
}

let isEntrypoint = false
try {
  isEntrypoint = Boolean(
    process.argv[1] && realpathSync(resolve(process.argv[1])) === realpathSync(fileURLToPath(import.meta.url)),
  )
} catch {
  isEntrypoint = false
}
if (isEntrypoint) {
  try {
    const opts = parseArgs(process.argv.slice(2))
    const result = packageRelease(opts)
    console.log(`${result.archivePath} (${result.entryCount} files, sha256=${result.sha256})`)
  } catch (err) {
    console.error(`package-release error: ${err.message}`)
    process.exitCode = 1
  }
}
