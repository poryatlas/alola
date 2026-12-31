-- Run from the repository root with nvim --clean -i NONE -n -l scripts/test-neovim.lua
local api = vim.api
local function eq(actual, expected, label)
  if not vim.deep_equal(actual, expected) then
    error(("%s: expected %s, got %s"):format(label, vim.inspect(expected), vim.inspect(actual)))
  end
end
local function hl(group)
  return api.nvim_get_hl(0, { name = group, link = false, create = false })
end
local function options()
  return { vim.o.termguicolors, vim.o.cursorline, vim.o.hlsearch, vim.o.incsearch, vim.o.pumblend,
    vim.o.winblend, vim.o.winborder, vim.o.statusline, vim.g.terminal_color_1 }
end

vim.cmd.colorscheme("quiet")
local previous = hl("Normal")
vim.opt.runtimepath:prepend(vim.fn.getcwd())
eq(hl("Normal"), previous, "inactive until selected")
local events = {}
api.nvim_create_autocmd("ColorScheme", {
  callback = function(event) table.insert(events, event.match) end,
})

local palettes = require("alola.palette")
for side, roles in pairs(palettes) do
  local source = vim.json.decode(table.concat(vim.fn.readfile("palette/" .. side .. ".json"), "\n"))
  for role, hex in pairs(source) do
    eq(roles[role].rgb, hex, side .. " " .. role)
  end
end
local function check(name, background, side)
  eq(events, { name }, "ColorScheme events")
  events = {}
  eq(vim.g.colors_name, name, "colors_name")
  eq(vim.o.background, background, "background")
  local p = palettes[side]
  local function rgb(key)
    return key and tonumber(p[key].rgb:sub(2), 16)
  end
  local function pair(groups, fg, bg, attrs)
    for group in groups:gmatch("%S+") do
      local value = hl(group)
      eq(value.fg, rgb(fg), group .. " foreground")
      eq(value.bg, rgb(bg), group .. " background")
      eq(value.ctermfg, fg and p[fg].cterm, group .. " ctermfg")
      eq(value.ctermbg, bg and p[bg].cterm, group .. " ctermbg")
      for _, attr in ipairs(attrs or {}) do
        eq(value[attr], true, group .. " " .. attr)
        eq(value.cterm[attr], true, group .. " cterm " .. attr)
      end
    end
  end
  pair("Normal NormalNC", "ink", "canvas")
  pair("CursorLine", nil, "row")
  pair("CursorLineNr", "accent", nil, { "bold" })
  pair("LineNr Comment @comment @markup.quote @markup.link.url", "muted")
  pair("Identifier @variable @type.builtin @tag @tag.builtin @markup.raw.block", "ink")
  pair("Type @type", "str")
  pair("Special @number @variable.parameter @tag.delimiter", "number")
  pair("@lsp.type.parameter", "ink")
  pair("@lsp.typemod.parameter.declaration @lsp.typemod.parameter.definition", "number")
  pair("@lsp.type.macro", "keyword")
  pair("@lsp.type.keyword", nil)
  pair("Conditional @keyword.conditional", "number", nil, { "bold" })
  pair("Function @function.call @function.method.call @keyword.function @tag.jsx @tag.tsx @markup.link", "fn")
  pair("Underlined @markup.link.label", "fn", nil, { "underline" })
  eq(hl("@markup.link.url").underline, nil, "keep link URLs un-underlined")
  eq(hl("@markup.link").underline, nil, "keep link punctuation un-underlined")
  pair("@function @function.method Title", "ink", nil, { "bold", "italic" })
  pair("@lsp.typemod.function.declaration @lsp.typemod.function.definition", "ink", nil, { "bold", "italic" })
  pair("@lsp.typemod.method.declaration @lsp.typemod.method.definition", "ink", nil, { "bold", "italic" })
  pair("@lsp.type.function @lsp.type.method", "fn")
  pair("Keyword @keyword Statement @markup.list", "keyword")
  pair("@keyword.return @keyword.exception", "flow", nil, { "italic" })
  pair("@keyword.conditional @keyword.repeat", "number", nil, { "bold" })
  pair("Number @operator", "number")
  pair("@variable.member @property @tag.attribute @lsp.type.property", "field")
  pair("String @string @markup.raw", "str")
  pair("Visual VisualNOS", "canvas", "ink")
  pair("Search", "ink", "hit", { "underline" })
  pair("CurSearch IncSearch", "canvas", "accent", { "bold", "underline" })
  pair("Pmenu NormalFloat StatusLine", "ink", "panel")
  pair("FloatTitle AlolaFilename", "ink", "panel", { "bold", "italic" })
  pair("AlolaSeal", "paper", "seal", { "bold" })
  pair("EndOfBuffer", "panel")
  eq(hl("StatusLine").bold, nil, "keep the ruler quiet")
  eq(hl("@function.call").italic, nil, "call differs from definition")
  pair("StatusLineNC", "muted", "canvas")
  pair("FloatBorder", "muted", "panel")
  pair("PmenuSel PmenuKindSel PmenuExtraSel", "canvas", "ink", { "bold" })
  pair("PmenuMatchSel", "canvas", "ink", { "bold", "underline" })
  pair("PmenuMatch", "fn", nil, { "bold" })
  pair("Added DiffAdd", "add", "plus")
  pair("Removed DiffDelete", "remove", "minus")
  pair("DiffChange", nil, "panel")
  pair("DiffText", "ink", "row", { "bold", "underline" })
  pair("DiffTextAdd", "add", "plus", { "bold", "underline" })
  pair("@lsp.mod.deprecated", nil, nil, { "strikethrough" })
  for severity, role in pairs({ Error = "remove", Warn = "number", Info = "fn", Hint = "str" }) do
    for _, prefix in ipairs({ "", "Sign", "VirtualText", "Floating" }) do
      pair("Diagnostic" .. prefix .. severity, role)
    end
    local mark = hl("DiagnosticUnderline" .. severity)
    eq({ mark.undercurl, mark.sp, mark.cterm.underline, mark.fg, mark.bg },
      { true, rgb(role), true }, "underline " .. severity)
  end
end

for _, rgb in ipairs({ true, false }) do
  vim.o.termguicolors = rgb
  vim.o.background = "light"
  events = {}
  local before = options()
  vim.cmd.colorscheme("alola")
  check("alola", "light", "sun")
  vim.o.background = "dark"
  check("alola", "dark", "moon")
  vim.o.background = "light"
  check("alola", "light", "sun")
  for _, side in ipairs({ "moon", "sun" }) do
    local fixed = "alola-" .. side
    local opposite = side == "moon" and "light" or "dark"
    for _ = 1, 2 do
      vim.cmd.colorscheme(fixed)
      check(fixed, opposite, side)
    end
    vim.o.background = side == "moon" and "dark" or "light"
    check(fixed, vim.o.background, side)
    vim.o.background = opposite
    check(fixed, vim.o.background, side)
    vim.cmd.colorscheme("alola")
    check("alola", vim.o.background, side == "moon" and "sun" or "moon")
    vim.o.background = side == "moon" and "dark" or "light"
    check("alola", vim.o.background, side)
  end
  eq(options(), before, "user settings")
  vim.cmd.colorscheme("quiet")
  eq(vim.g.colors_name, "quiet", "leave Alola")
  events = {}
  vim.o.background = "dark"
  eq(events, { "quiet" }, "no Alola reload after exit")
  eq(vim.g.colors_name, "quiet", "previous colorscheme")
end

local normal = hl("Normal")
local saved = palettes.sun.fn
palettes.sun.fn = nil
assert(not pcall(vim.cmd.colorscheme, "alola-sun"), "missing role accepted")
palettes.sun.fn = { rgb = "bad", cterm = 24 }
assert(not pcall(vim.cmd.colorscheme, "alola-sun"), "invalid color accepted")
palettes.sun.fn = saved
eq(hl("Normal"), normal, "invalid palette must not clear highlights")
eq(vim.g.colors_name, "quiet", "invalid palette must not take over")

-- Opting in decorates the stock global format, never a window or plugin override.
local stock = vim.go.statusline
local function status()
  return api.nvim_eval_statusline(vim.go.statusline, { maxwidth = vim.o.columns }).str
end
vim.g.alola_seal = true
vim.o.columns = 80
vim.cmd("file theme.lua")
vim.bo.filetype = "lua"
vim.bo.readonly = true
vim.cmd.colorscheme("alola")
local decorated = vim.go.statusline
assert(status():find("theme.lua LUA", 1, true) and status():find("[RO]", 1, true), status())
assert(not pcall(vim.cmd.colorscheme, "alola-missing-scheme"))
eq(vim.go.statusline, decorated, "missing scheme keeps seal")
palettes.sun.fn = nil
assert(not pcall(vim.cmd.colorscheme, "alola-sun"))
palettes.sun.fn = saved
eq(vim.g.colors_name, "alola", "failed switch keeps previous theme")
eq(vim.go.statusline, decorated, "invalid palette keeps seal")
vim.o.background = "light"
eq(vim.go.statusline, decorated, "no duplicate seal on reload")
vim.cmd.colorscheme("alola-moon")
eq(vim.go.statusline, decorated, "fixed appearance keeps seal")
vim.cmd("vsplit")
api.nvim_win_set_width(0, 47)
assert(not status():find("LUA", 1, true))
api.nvim_win_set_width(0, 48)
assert(status():find("LUA", 1, true))
vim.cmd("close")
vim.bo.buftype = "nofile"
assert(not status():find("LUA", 1, true))
vim.bo.buftype = ""
vim.bo.filetype = "typescriptreact"
assert(not status():find("TYPESCRIPT", 1, true))
vim.bo.filetype = "diff"
assert(status():find("DIFF", 1, true))
vim.cmd.colorscheme("quiet")
eq(vim.go.statusline, stock, "restore stock after exit")
eq(#api.nvim_get_autocmds({ group = "AlolaSeal", event = "ColorScheme" }), 0, "release seal listener")
vim.wo[0][0].statusline = "Window %f"
vim.cmd.colorscheme("alola-sun")
eq(vim.o.statusline, "Window %f", "window override")
vim.g.alola_seal = false
vim.cmd.colorscheme("alola")
eq(vim.go.statusline, stock, "disable on reload")
vim.wo[0][0].statusline = ""
vim.g.alola_seal = 1
vim.cmd.colorscheme("alola")
eq(vim.go.statusline, decorated, "Vimscript opt-in")
vim.go.statusline = "Plugin %f"
vim.cmd.colorscheme("quiet")
eq(vim.go.statusline, "Plugin %f", "respect replacement on exit")
vim.cmd.colorscheme("alola")
eq(vim.go.statusline, "Plugin %f", "custom status line")
print("Alola: RGB and indexed highlights, optional seal, switching and recovery passed on " .. tostring(vim.version()))
