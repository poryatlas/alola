// Each scene is a standalone SVG for the GitHub README.
const scenes = {
  edit: ['Editing', ['Text', 'ink', 'canvas'], ['Function', 'fn', 'canvas'], ['Comment', 'muted', 'canvas']],
  selection: ['Selection', ['Selection', 'canvas', 'ink'], ['Keyword', 'keyword', 'canvas'], ['String', 'str', 'canvas']],
  search: ['Search', ['Match', 'ink', 'hit'], ['Current', 'canvas', 'accent'], ['Line no.', 'accent', 'row']],
  completion: ['Completion', ['Item', 'ink', 'panel'], ['Selected', 'canvas', 'ink'], ['Border', 'muted', 'panel']],
  blink: ['Blink', ['Selected', 'ink', 'row'], ['Icon', 'fn', 'row'], ['Detail', 'muted', 'panel']],
  diagnostics: ['Diagnostics', ['Error', 'remove', 'panel'], ['Warning', 'number', 'canvas'], ['Popup', 'ink', 'panel']],
  diff: ['Diff', ['Removed', 'remove', 'minus'], ['Added', 'add', 'plus'], ['Context', 'ink', 'canvas']],
}

export const fanInks = ['flow', 'keyword', 'number', 'str', 'fn']

// The same example and type treatments appear in the palette and the gallery.
export function luaExample(scene = 'edit') {
  const menu = scene === 'completion' || scene === 'blink'
  const diagnostic = scene === 'diagnostics'
  const code = [
    [['-- Follow the editor background', 'muted']],
    [['local ', 'keyword'], ['function ', 'fn'], ['theme', 'ink', 'title'], ['('], ['bg', 'number'],
      ...(diagnostic ? [[', '], ['opts', 'number']] : []), [')']],
    [['  if ', 'number', 'bold'], ['bg '], ['== ', 'number'], ['"dark"', 'str'], [' then', 'number', 'bold']],
    [['    return ', 'flow', 'italic'], [menu ? '"alo' : '"alola-moon"', 'str']],
    [['  end', 'number', 'bold']],
    [['  return ', 'flow', 'italic'], ['"alola-sun"', 'str']],
    [['end', 'fn']],
    [],
    [['local ', 'keyword'], ['name '], ['= ', 'number'], diagnostic ? ['theem'] : ['theme', 'fn'],
      ['(vim.'], ['o', 'field'], ['.'], ['background', 'field'], [')']],
    [['return ', 'flow', 'italic'], ['name']],
  ]
  if (scene === 'diff') {
    code[8] = [['local name = theme("dark")', 'remove']]
    code[9] = [['local name = theme(vim.o.background)', 'add']]
  }
  return code
}

export function fontStyle(style) {
  const bold = style === 'title' || style === 'bold'
  const italic = style === 'title' || style === 'italic'
  return (bold ? ' font-weight="bold"' : '') + (italic ? ' font-style="italic"' : '')
}

function luminance(hex) {
  const [r, g, b] = hex.slice(1).match(/../g).map(channel => {
    const c = parseInt(channel, 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(fg, bg) {
  const values = [luminance(fg), luminance(bg)]
  return ((Math.max(...values) + 0.05) / (Math.min(...values) + 0.05)).toFixed(2)
}

export function neovimScenes(p, label, icon) {
  const panels = {}
  const cell = 8.5
  const left = 46
  const baseline = n => 54 + n * 20
  for (const [scene, [title, ...pairs]] of Object.entries(scenes)) {
    const out = [
      `<svg xmlns="http://www.w3.org/2000/svg" width="388" height="348" viewBox="0 0 388 348" role="img" aria-labelledby="title">`,
      `<title id="title">Alola ${label} · Neovim ${title} · design study</title>`,
      `<rect x=".5" y=".5" width="387" height="347" rx="10" fill="${p.canvas}" stroke="${p.line}"/>`,
      `<g transform="translate(14 7) scale(.142)" fill="#102f4b" stroke-linejoin="round" stroke-linecap="round">${icon}</g>`,
      `<text x="60" y="32" fill="${p.ink}" font-family="Georgia,serif" font-size="23" font-weight="bold">${label}</text>`,
      '<g font-family="ui-monospace,Consolas,DejaVu Sans Mono,monospace" font-size="14.2" xml:space="preserve">',
    ]
    function box(x, y, width, height, color, radius = 0, stroke = '') {
      out.push(`<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" fill="${p[color]}"${stroke ? ` stroke="${p[stroke]}"` : ''}/>`)
    }
    function text(x, y, value, color = 'ink', style = '', size = 14.2) {
      // SVG viewers can collapse whitespace around a text element.
      const stripped = value.trimStart()
      const start = x + (value.length - stripped.length) * (size === 14.2 ? cell : 7.8)
      const run = stripped.trimEnd()
      const grid = size === 14.2 ? ` textLength="${run.length * cell}" lengthAdjust="spacingAndGlyphs"` : ''
      out.push(`<text x="${start}" y="${y}" fill="${p[color]}" font-size="${size}"${fontStyle(style)}${grid}>${run}</text>`)
    }
    fanInks.forEach((color, i) => box(242 + i * 26, 20, 22, 11, color, 2))
    box(15, 51, 358, 1, 'line')

    // Place each token on the same fixed character grid as the menu and cursor.
    const selecting = scene === 'selection'
    const searching = scene === 'search'
    const diagnosing = scene === 'diagnostics'
    const diff = scene === 'diff'
    const blink = scene === 'blink'
    const menu = scene === 'completion' || blink
    const cursor = diff ? 0 : searching || diagnosing ? 9 : selecting ? 6 : 4
    luaExample(scene).forEach((tokens, index) => {
      const n = index + 1
      const y = baseline(n)
      if (n === cursor) box(5, y - 15, 378, 20, 'row', 2)
      if (diff && n >= 9) {
        box(5, y - 15, 378, 20, n === 9 ? 'minus' : 'plus', 2)
        text(8, y, n === 9 ? '−' : '+', n === 9 ? 'remove' : 'add', 'bold')
      }
      if (diagnosing && n === 2) text(8, y, 'W', 'number', 'bold')
      if (diagnosing && n === 9) text(8, y, 'E', 'remove', 'bold')
      text(19, y, String(n).padStart(2), n === cursor ? 'accent' : 'muted', n === cursor ? 'bold' : '', 13)
      const selected = selecting && n >= 4 && n <= 6
      if (selected) {
        const from = n === 4 ? 4 : 0
        const columns = tokens.reduce((total, [word]) => total + word.length, 0)
        box(left + from * cell, y - 15, (columns - from) * cell, 20, 'ink')
      }
      let x = left
      for (const [word, role = 'ink', style] of tokens) {
        const width = word.length * cell
        const hit = searching && word === 'theme'
        const current = hit && n === cursor
        if (hit) box(x, y - 15, width, 20, current ? 'accent' : 'hit')
        const fg = selected || current ? 'canvas' : hit ? 'ink' : role
        text(x, y, word, fg, current ? 'bold' : style)
        if (hit) box(x, y + 2, width, 1, fg)
        if (diagnosing && (word === 'opts' || word === 'theem')) {
          const wave = 'l2 -2 2 2 '.repeat(Math.floor(width / 4))
          out.push(`<path d="M${x} ${y + 5}${wave}" stroke="${word === 'opts' ? p.number : p.remove}" stroke-width="1.4" fill="none"/>`)
        }
        x += width
      }
    })
    if (menu) {
      const x = left + 12 * cell
      const y = baseline(5) - 15
      box(x + 3 * cell, y - 19, 2, 17, 'ink')
      box(x - 8, y, 202, 66, 'panel', 2, 'muted')
      box(x - 7, y + 2, 200, 21, blink ? 'row' : 'ink')
      for (const [i, name] of ['alola-moon', 'alola-sun', 'alola'].entries()) {
        const top = y + 17 + i * 21
        const fg = i === 0 && !blink ? 'canvas' : 'ink'
        const start = blink ? x + 2 * cell : x
        if (blink) text(x, top, 'T', 'fn', 'bold')
        text(start, top, 'alo', i && !blink ? 'fn' : fg, !blink || !i ? 'bold' : '')
        text(start + 3 * cell, top, name.slice(3), fg, i ? '' : 'bold')
        text(x + 152, top, 'Text', i ? 'muted' : fg, i ? '' : 'bold')
        if (!i) box(start, top + 2, (blink ? name.length : 3) * cell, 1, fg)
      }
    }
    if (diagnosing) {
      const y = baseline(6) - 15
      box(47, y, 268, 59, 'panel', 2, 'muted')
      text(58, y + 22, 'E', 'remove', 'bold')
      text(76, y + 22, 'Undefined global `theem`')
      text(76, y + 44, 'Lua · undefined-global', 'muted', '', 13)
    }

    box(6, 266, 376, 26, 'panel', 2)
    const stamped = scene === 'edit' || diff
    const filename = diff ? 'theme.lua.diff' : 'theme.lua'
    text(16, 284, filename, 'ink', stamped ? 'title' : '', 13)
    if (stamped) {
      const stamp = diff ? 'DIFF' : 'LUA'
      const x = 16 + (filename.length + 1) * 7.8
      box(x, 269, stamp.length * 7.8 + 4, 20, 'seal')
      text(x + 2, 284, stamp, 'paper', 'bold', 13)
    }
    const status = selecting ? '-- VISUAL --' : searching ? '/theme  [2/2]' : menu ? '-- INSERT --' : 'All'
    text(372 - status.length * 7.85, 284, status, 'ink', '', 13)
    pairs.forEach(([name, fg, bg], i) => {
      const x = 16 + 121 * i
      box(x, 304, 33, 31, bg, 4, 'line')
      text(x + 8, 324.5, 'Aa', fg, 'bold')
      text(x + 41, 316, name, 'ink', '', 12)
      text(x + 41, 332, contrast(p[fg], p[bg]) + ':1', 'muted', '', 12)
    })
    out.push('</g></svg>')
    panels[scene] = out.join('\n') + '\n'
  }
  return panels
}
