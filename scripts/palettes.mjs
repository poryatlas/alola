import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

export const roles = 'canvas panel row ink muted accent hit keyword fn str number flow field seal paper add remove plus minus line'.split(' ')

export function readPalette(dir, name) {
  const colors = JSON.parse(readFileSync(resolve(dir, name + '.json'), 'utf8'))
  for (const role of roles) {
    if (typeof colors?.[role] !== 'string' || !/^#[0-9a-f]{6}$/i.test(colors[role])) {
      throw Error(name + ': Missing or invalid role ' + role)
    }
  }
  for (const role of Object.keys(colors)) {
    if (!roles.includes(role)) throw Error(name + ': Unexpected role ' + role)
  }
  return colors
}

// Hand-picked xterm-256 indices (Sun, Moon). See docs/DISPLAY.md.
// Keep the reading surfaces distinct and avoid user-defined ANSI slots 0–15.
const indices = {
  canvas: [255, 237], panel: [253, 236], row: [254, 239],
  ink: [236, 230], muted: [240, 251], accent: [124, 153], hit: [222, 239],
  keyword: [125, 183], fn: [24, 117], str: [23, 115], number: [58, 222],
  flow: [124, 217], field: [54, 152], seal: [124, 124], paper: [230, 230],
  add: [22, 114], remove: [88, 217], plus: [194, 236], minus: [224, 235], line: [250, 242],
}

export function paletteIndices(name) {
  const side = ['sun', 'moon'].indexOf(name)
  return Object.fromEntries(roles.map(role => {
    const cterm = indices[role]?.[side]
    if (!Number.isInteger(cterm) || cterm < 16 || cterm > 255) throw Error('Invalid index for ' + role)
    return [role, cterm]
  }))
}

export function readNeovimPalette(dir, name) {
  const colors = readPalette(dir, name)
  const slots = paletteIndices(name)
  return Object.fromEntries(roles.map(role => [role, { rgb: colors[role], cterm: slots[role] }]))
}

export const portFiles = Object.freeze([
  'ports/pi/alola-moon.json',
  'ports/pi/alola-sun.json',
  'ports/terminal/alacritty/alola-moon.toml',
  'ports/terminal/alacritty/alola-sun.toml',
  'ports/terminal/foot/alola-moon.ini',
  'ports/terminal/foot/alola-sun.ini',
  'ports/terminal/ghostty/Alola Moon',
  'ports/terminal/ghostty/Alola Sun',
  'ports/terminal/iterm2/Alola Moon.itermcolors',
  'ports/terminal/iterm2/Alola Sun.itermcolors',
  'ports/terminal/kitty/alola-moon.conf',
  'ports/terminal/kitty/alola-sun.conf',
  'ports/terminal/konsole/Alola Moon.colorscheme',
  'ports/terminal/konsole/Alola Sun.colorscheme',
  'ports/terminal/wezterm/Alola Moon.toml',
  'ports/terminal/wezterm/Alola Sun.toml',
  'ports/terminal/windows-terminal/alola-moon.json',
  'ports/terminal/windows-terminal/alola-sun.json',
  'ports/tmux/alola-moon.conf',
  'ports/tmux/alola-sun.conf',
  'ports/zellij/alola-moon.kdl',
  'ports/zellij/alola-sun.kdl',
].sort())

export const runtimeFiles = Object.freeze([
  'LICENSE',
  'SECURITY.md',
  'colors/alola-moon.lua',
  'colors/alola-sun.lua',
  'colors/alola.lua',
  'lua/alola/init.lua',
  'lua/alola/palette.lua',
  'lua/alola/seal.lua',
  'lua/alola/terminal.lua',
  'lua/alola/terminal_palette.lua',
  'palette/moon.json',
  'palette/sun.json',
  ...portFiles,
].sort())

function brighten(hex, amount) {
  return hex.replace(/[0-9a-f]{2}/gi, channel => {
    const c = parseInt(channel, 16)
    return Math.round(c + (255 - c) * amount).toString(16).padStart(2, '0').toUpperCase()
  })
}

export function terminalColors(sun, moon, side) {
  if (side !== 'sun' && side !== 'moon') throw Error('Invalid palette side: ' + side)
  const p = side === 'sun' ? sun : moon
  const amount = side === 'sun' ? 0.06 : 0.22
  // Explicit black and white keep their polarity across appearances. See docs/TERMINAL.md.
  const hues = [p.remove, p.add, p.number, p.fn, p.keyword, p.str]
  return {
    foreground: p.ink, background: p.canvas,
    cursor: p.accent, cursorText: p.canvas,
    selectionText: p.canvas, selection: p.ink,
    slots: [sun.ink, ...hues, moon.ink, p.muted, ...hues.map(c => brighten(c, amount)), '#FFFFFF'],
  }
}

export function readTerminalColors(dir) {
  const sun = readPalette(dir, 'sun')
  const moon = readPalette(dir, 'moon')
  return {
    sun: terminalColors(sun, moon, 'sun'),
    moon: terminalColors(sun, moon, 'moon'),
  }
}
