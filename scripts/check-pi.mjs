// Optional integration check against a local, unpacked Pi 1.12.0 with its dependencies.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { stripVTControlCharacters as plain } from 'node:util'

assert.ok(process.argv[2], 'Pass the path to the @earendil-works/pi-coding-agent package')
const pkg = resolve(process.argv[2])
const info = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8'))
assert.equal(info.name, '@earendil-works/pi-coding-agent')
assert.equal(info.version, '1.12.0', 'Review internal component APIs before testing another version')
const dir = mkdtempSync(join(tmpdir(), 'alola-pi-'))
process.env.PI_CODING_AGENT_DIR = dir
process.env.PI_OFFLINE = '1'
const moduleAt = path => import(pathToFileURL(join(pkg, 'dist', path + '.js')).href)
const load = path => moduleAt('modes/interactive/' + path)

try {
  const api = await load('theme/theme')
  const { validateThemeJson } = await load('theme/theme-schema')
  const { UserMessageComponent } = await load('components/user-message')
  const { AssistantMessageComponent } = await load('components/assistant-message')
  const { CustomMessageComponent } = await load('components/custom-message')
  const { ToolExecutionComponent } = await load('components/tool-execution')
  const { renderDiff } = await load('components/diff')
  const { createInteractiveTui } = await load('tui-renderer')
  const { SessionManager } = await moduleAt('core/session-manager')
  const { createShellRenderers } = await moduleAt('core/tools/renderers/bash')
  const { readRenderers } = await moduleAt('core/tools/renderers/read')
  const { writeRenderers } = await moduleAt('core/tools/renderers/write')
  const { loadAllHighlightLanguages } = await moduleAt('utils/syntax-highlight')
  api.setThemeJsonValidator(validateThemeJson)
  // Pi loads additional grammars after startup. Wait for TOML before checking its colors.
  await loadAllHighlightLanguages()
  function transcript(name, ...args) {
    const path = join(dir, name + '.jsonl')
    writeFileSync(path, execFileSync(process.execPath, [resolve('scripts/pi-reading.mjs'), ...args], { cwd: dir }))
    return SessionManager.open(path, dir).buildSessionContext().messages
  }
  const messages = transcript('reading')
  const [, readCall, readResult, writeCall, writeResult, comparison] = transcript('code', '--code')
  assert.equal(messages.length, 12)
  const [question, answer, , batches] = messages
  const [failure, edit, success] = messages.filter(message => message.role === 'toolResult')
  const call = messages.flatMap(m => m.content).find(block => block.id === failure.toolCallId)
  const text = answer.content[1].text
  for (const side of ['sun', 'moon']) {
    for (const mode of ['truecolor', '256color']) {
      const indexed = mode === '256color'
      const name = 'alola-' + side + (indexed ? '-256' : '')
      const file = join(indexed ? dir : resolve('ports/pi'), name + '.json')
      if (indexed) writeFileSync(file, execFileSync(process.execPath, ['scripts/generate-ports.mjs', '--pi-256', side]))
      const theme = api.loadThemeFromPath(file, mode)
      assert.equal(theme.name, name)
      assert.equal(theme.appearance, side === 'sun' ? 'light' : 'dark')
      api.setThemeInstance(theme)
      const { vars, colors } = JSON.parse(readFileSync(file, 'utf8'))
      for (const [key, role] of Object.entries(colors)) {
        const bg = key.endsWith('Bg')
        const ansi = bg ? theme.getBgAnsi(key) : theme.getFgAnsi(key)
        const channels = indexed ? '5;' + vars[role] : '2;' + vars[role].slice(1).match(/../g).map(c => parseInt(c, 16)).join(';')
        assert.equal(ansi, '\x1b[' + (bg ? '48;' : '38;') + channels + 'm', key)
      }

      function check(width, component, phrase, ...keys) {
        const output = component.render(width).join('\n')
        assert.ok(plain(output).includes(phrase), phrase)
        for (const key of keys) {
          const code = key.endsWith('Bg') ? theme.getBgAnsi(key) : theme.getFgAnsi(key)
          assert.ok(output.includes(code), name + ' ' + key)
        }
      }
      // Inspect the foreground immediately before specific tokens. Several scopes share ink.
      function token(output, key, value) {
        assert.ok(output.includes(theme.getFgAnsi(key) + value), [name, key, value].join(' '))
      }
      for (const [path, language, key, value] of [
        ['theme.lua', 'lua', 'syntaxComment', '-- Follow'],
        ['reading/prints.c', 'c', 'syntaxKeyword', 'struct'],
        ['reading/prints.cpp', 'cpp', 'syntaxKeyword', 'namespace'],
        ['reading/prints.go', 'go', 'syntaxString', '"fmt"'],
        ['reading/prints.py', 'python', 'syntaxType', 'int'],
        ['reading/Prints.tsx', 'tsx', 'syntaxFunction', 'sheets'],
        ['reading/prints.toml', 'toml', 'syntaxNumber', '3'],
      ]) {
        const source = readFileSync(join('examples', path), 'utf8').trimEnd()
        for (const lang of new Set([language, api.getLanguageFromPath(path)])) {
          const lines = api.highlightCode(source, lang)
          assert.equal(plain(lines.join('\n')), source)
          token(lines.join('\n'), key, value)
        }
        const fence = '```' + language + '\n' + source + '\n```'
        const reply = new AssistantMessageComponent({ role: 'assistant', content: [{ type: 'text', text: fence }] })
        for (const component of [reply, new UserMessageComponent(fence)]) {
          token(component.render(110).join('\n'), key, value)
        }
      }
      for (const language of ['', 'unknown-alola']) {
        const line = 'if copies > 12:'
        assert.deepEqual(api.highlightCode(line, language), [theme.fg('mdCodeBlock', line)])
      }
      for (const width of [42, 80, 110]) {
        const code = new AssistantMessageComponent(comparison).render(width).join('\n')
        token(code, 'syntaxKeyword', 'def')
        token(code, 'syntaxFunction', 'sheets')
        token(code, 'syntaxType', 'number')
        token(code, 'syntaxNumber', '12')
        token(code, 'mdCodeBlock', 'if copies > 12:')
        for (const [message, result, renderer, keyword] of [
          [readCall, readResult, readRenderers, 'def'], [writeCall, writeResult, writeRenderers, 'function'],
        ]) {
          const [block] = message.content
          const fileTool = new ToolExecutionComponent(block.name, block.id, block.arguments, {},
            renderer, { requestRender() {} }, dir)
          fileTool.setArgsComplete()
          fileTool.updateResult(result)
          if (block.name === 'read') assert.doesNotMatch(plain(fileTool.render(width).join('\n')), /def sheets/)
          fileTool.setExpanded(true)
          const expanded = fileTool.render(width).join('\n')
          assert.ok(expanded.includes(theme.getBgAnsi('toolSuccessBg')))
          token(expanded, 'syntaxKeyword', keyword)
          token(expanded, 'syntaxFunction', 'sheets')
          token(expanded, 'syntaxNumber', '12')
        }
        check(width, new UserMessageComponent(question.content), 'sheets', 'userMessageBg', 'userMessageText')
        check(width, new CustomMessageComponent({ customType: 'Review', content: 'Notes', display: true }),
          'Notes', 'customMessageBg', 'customMessageLabel')
        const reply = new AssistantMessageComponent(answer)
        check(width, reply, 'Count one proof', 'thinkingText')
        // Pi's plain Markdown prose starts without a foreground SGR. Check it separately from code.
        assert.ok(reply.render(width).some(line => line.trimStart().startsWith('Count the proof in ')))
        check(width, reply, '折扇', 'mdHeading', 'mdLink', 'syntaxKeyword', 'syntaxNumber')
        check(width, new AssistantMessageComponent(batches), '裁纸单', 'mdHeading', 'mdQuote')
        const untagged = new AssistantMessageComponent({
          role: 'assistant',
          content: [{ type: 'text', text: text.replace('```lua', '```') }],
        })
        check(width, untagged, 'return copies + spare', 'mdCodeBlock')
        const tool = new ToolExecutionComponent(call.name, call.id, call.arguments, {},
          createShellRenderers('$'), { requestRender() {} }, dir)
        check(width, tool, 'spec.lua', 'toolPendingBg')
        tool.updateResult(failure)
        check(width, tool, '浅色模式失败', 'toolErrorBg', 'toolOutput')
        assert.doesNotMatch(plain(tool.render(width).join('\n')), /\[E\] spec.lua:3/)
        tool.setExpanded(true)
        check(width, tool, '[E] spec.lua:3', 'toolErrorBg', 'toolOutput')
        tool.updateResult(success)
        check(width, tool, '[ok] 浅色模式', 'toolSuccessBg', 'toolOutput')
        const line = 'def sheets(copies): return copies + 12'
        tool.updateResult({ ...success, content: [{ type: 'text', text: line }] })
        const output = tool.render(width).join('\n')
        assert.ok(plain(output).includes(line))
        assert.ok(!output.includes(theme.getFgAnsi('syntaxKeyword')))
      }
      const tui = createInteractiveTui({ tuiMode: 'fullscreen', terminal: { columns: 80, rows: 28 } })
      const hit = theme.bg('searchMatchBg', theme.fg('searchMatchText', 'sheets'))
      assert.equal(tui.searchMatchStyle('sheets'), theme.underline(hit))
      assert.equal(tui.searchCurrentMatchStyle('sheets'), theme.bold(theme.inverse(hit)))
      const patch = edit.details.diff
      const diff = renderDiff(patch)
      assert.equal(plain(diff), patch)
      for (const key of ['toolDiffContext', 'toolDiffRemoved', 'toolDiffAdded']) assert.ok(diff.includes(theme.getFgAnsi(key)), key)
      console.log(name, 'Pi', info.version, mode, 'OK')
    }
  }
} finally {
  rmSync(dir, { recursive: true, force: true })
}
