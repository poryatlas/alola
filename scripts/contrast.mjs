import assert from 'node:assert/strict'

// Convert the fixed xterm cube and gray ramp to sRGB. Low slots depend on the host.
function xterm(index) {
  assert.ok(index >= 16 && index <= 255)
  if (index >= 232) return Array(3).fill(8 + 10 * (index - 232))
  return [36, 6, 1].map(step => [0, 95, 135, 175, 215, 255][Math.floor((index - 16) / step) % 6])
}

function luminance(color) {
  const rgb = typeof color === 'number' ? xterm(color) : color.slice(1).match(/../g).map(c => parseInt(c, 16))
  return rgb.reduce((sum, component, i) => {
    const c = component / 255
    return sum + [0.2126, 0.7152, 0.0722][i] * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  }, 0)
}

export function contrastRatio(fg, bg) {
  const ratio = (luminance(fg) + 0.05) / (luminance(bg) + 0.05)
  return Math.max(ratio, 1 / ratio)
}
