// Emit a synthetic Pi 1.12 session on stdout. No tools, model or user history are involved.
import { readFileSync } from 'node:fs'

const [option, ...extra] = process.argv.slice(2)
const codeTrial = option === '--code'
if (extra.length || (option !== undefined && !codeTrial)) throw Error('Usage: node scripts/pi-reading.mjs [--code]')
const sample = name => readFileSync(new URL('../examples/reading/' + name, import.meta.url), 'utf8')
const patch = ' 8 end\n-9 local name = theme("dark")\n+9 local name = theme(vim.o.background)'
const start = Date.UTC(2026, 0, 1)
const emit = entry => console.log(JSON.stringify(entry))
emit({
  type: 'session', version: 3,
  id: codeTrial ? '52b117f4-f961-4761-ad5e-02f99b6b709e' : '19afe849-5db8-436e-8947-93f02d9ada23',
  timestamp: new Date(start).toISOString(), cwd: process.cwd(),
})

let parentId = null
let sequence = 0
function message(role, content, fields = {}) {
  const id = (++sequence).toString(16).padStart(8, '0')
  const timestamp = start + sequence * 1000
  emit({
    type: 'message', id, parentId, timestamp: new Date(timestamp).toISOString(),
    message: { role, content, timestamp, ...fields },
  })
  parentId = id
}
const text = text => ({ type: 'text', text })
function reply(...content) {
  const zero = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 }
  message('assistant', content, {
    api: 'openai-responses', provider: 'example', model: 'reading-fixture',
    usage: { ...zero, totalTokens: 0, cost: { ...zero, total: 0 } },
    stopReason: content.some(block => block.type === 'toolCall') ? 'toolUse' : 'stop',
  })
}
function tool(id, name, args, output, isError, details) {
  reply({ type: 'toolCall', id, name, arguments: args })
  message('toolResult', [text(output)], { toolCallId: id, toolName: name, isError, details })
}

if (codeTrial) {
  const python = sample('prints.py')
  const tsx = sample('Prints.tsx')
  message('user', 'Compare the Python and TSX versions. Where does each check the print limit?')
  tool('source', 'read', { path: 'prints.py' }, python, false)
  tool('preview', 'write', { path: 'Prints.tsx', content: tsx }, 'Preview only. No file was written.', false)
  reply(text([
    '## Print limit / 印数上限',
    'Python raises an error above `12`. The component returns a warning before it calls `sheets`.',
    '```python\n' + python + '```',
    '```tsx\n' + tsx + '```',
    'Without a language label, the same check reads as plain code.',
    '```\nif copies > 12:\n    raise ValueError("Check order")\n```',
  ].join('\n\n')))
} else {
  message('user', 'How many sheets should we reserve for the fan order?')
  reply({ type: 'thinking', thinking: 'Count one proof before cutting the paper.' }, text(sample('prints.md')))
  message('user', 'Compare the first run with a full batch. 请保留试印。')
  reply(text([
    '## Cutting list / 裁纸单',
    'The first three copies and one proof fit on four sheets. Keep the proof beside the folded fan while checking the ink.',
    ...[3, 6, 9, 12].map(n => '### Batch of ' + n + '\n\nSet aside **' + (n + 1) + ' sheets**. Print the proof first, then check the blue edge and the small red seal before folding.'),
    '> Count the proof once. 每批只留一张试印。',
  ].join('\n\n')))
  message('user', 'The preview stays dark on light paper. Check the Lua test and show the patch.')
  tool('check', 'bash', { command: 'nvim --clean --headless -l spec.lua' }, [
    '[E] spec.lua:3 expected alola-sun, got alola-moon',
    'examples/reading/press/preview/checks/appearance/fixtures/bilingual-order/spec.lua:3',
    ...Array.from({ length: 14 }, (_, i) => 'Sheet ' + (i + 1) + ' / register checked'),
    'Exit 1 / 浅色模式失败',
  ].join('\n'), true)
  tool('fix', 'edit', {
    path: 'theme.lua', edits: [{ oldText: 'theme("dark")', newText: 'theme(vim.o.background)' }],
  }, patch, false, { diff: patch, firstChangedLine: 9 })
  tool('retry', 'bash', { command: 'nvim --clean --headless -l spec.lua' }, '[ok] 浅色模式 / exit 0', false)
  reply(text('## Proof ready / 试印完成\n\nThe preview now follows `vim.o.background`. The order still needs **four sheets** including the proof.'))
}
