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
  for _, fixed_side in ipairs({ "sun", "moon" }) do
    local sp = palettes[fixed_side]
    local gname = fixed_side == "sun" and "AlolaTerminalSun" or "AlolaTerminalMoon"
    local value = hl(gname)
    eq(value.fg, tonumber(sp.ink.rgb:sub(2), 16), gname .. " foreground")
    eq(value.bg, tonumber(sp.canvas.rgb:sub(2), 16), gname .. " background")
    eq(value.ctermfg, sp.ink.cterm, gname .. " ctermfg")
    eq(value.ctermbg, sp.canvas.cterm, gname .. " ctermbg")
  end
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

-- Optional embedded :terminal experiment (g:alola_terminal).
do
  local term_palettes = require("alola.terminal_palette")
  local term_bufs = {}

  local function track_buf(buf)
    term_bufs[#term_bufs + 1] = buf
    return buf
  end

  local function stop_buf(buf)
    if not api.nvim_buf_is_valid(buf) then return end
    local chan = vim.bo[buf].channel
    if chan and chan > 0 then
      pcall(vim.fn.jobstop, chan)
      pcall(vim.fn.jobwait, { chan }, 1000)
    end
  end

  local function assert_no_slots(buf, label)
    for i = 0, 15 do
      eq(vim.b[buf]["terminal_color_" .. i], nil, label .. " b:terminal_color_" .. i)
    end
  end

  local function assert_no_global_slots(label)
    for i = 0, 15 do
      eq(vim.g["terminal_color_" .. i], nil, label .. " g:terminal_color_" .. i)
    end
  end

  local function assert_slots(buf, side, label)
    local expected = term_palettes[side]
    for i = 0, 15 do
      eq(vim.b[buf]["terminal_color_" .. i], expected[i], label .. " slot " .. i)
    end
  end

  local function alola_term_autocmds()
    local ok, list = pcall(api.nvim_get_autocmds, { group = "AlolaTerminal" })
    return ok and #list or 0
  end

  local function has_winhl(win, entry)
    for item in vim.wo[win].winhighlight:gmatch("[^,]+") do
      if vim.trim(item) == entry then return true end
    end
    return false
  end

  local function assert_no_alola_winhl(win, label)
    local whl = vim.wo[win].winhighlight
    assert(not whl:find("AlolaTerminal", 1, true), label .. ": unexpected AlolaTerminal in " .. whl)
  end

  local function assert_alola_winhl(win, side, label)
    local group = side == "sun" and "AlolaTerminalSun" or "AlolaTerminalMoon"
    local other = side == "sun" and "AlolaTerminalMoon" or "AlolaTerminalSun"
    local whl = vim.wo[win].winhighlight
    assert(has_winhl(win, "Normal:" .. group), label .. ": missing Normal:" .. group .. " in " .. whl)
    assert(has_winhl(win, "NormalNC:" .. group), label .. ": missing NormalNC:" .. group .. " in " .. whl)
    assert(not whl:find(other, 1, true), label .. ": unexpected " .. other .. " in " .. whl)
  end

  local function wait_pty_output(buf, token)
    local chan = vim.bo[buf].channel
    assert(chan and chan > 0, "terminal channel must be active")
    vim.fn.chansend(chan, "printf 'ALOLA_%s\\n' " .. token .. "\n")
    local ok = vim.wait(3000, function()
      if not api.nvim_buf_is_valid(buf) then return false end
      for _, line in ipairs(api.nvim_buf_get_lines(buf, 0, -1, false)) do
        if line:find("ALOLA_" .. token, 1, true) then return true end
      end
      return false
    end, 20)
    assert(ok, "expected live PTY output ALOLA_" .. token)
  end

  local ok, err = xpcall(function()
    -- Reset to a clean baseline (clear g:terminal_color_* left behind by the earlier `quiet` scheme).
    vim.g.alola_seal = false
    vim.g.alola_terminal = nil
    for i = 0, 15 do
      vim.g["terminal_color_" .. i] = nil
    end
    vim.o.termguicolors = true
    vim.o.background = "light"
    if #api.nvim_list_wins() > 1 then vim.cmd("only") end
    vim.cmd("enew!")
    vim.wo[0].winhighlight = ""
    vim.cmd.colorscheme("alola")

    -- 1. Default off: opening :terminal leaves slots nil, no Alola winhighlight, 0 autocmds.
    eq(alola_term_autocmds(), 0, "default off has 0 AlolaTerminal autocmds")
    vim.cmd("terminal sh")
    local earlier_buf = track_buf(api.nvim_get_current_buf())
    assert_no_slots(earlier_buf, "default off")
    assert_no_global_slots("default off")
    assert_no_alola_winhl(0, "default off winhighlight")

    -- 2. Earlier buffer stays unclaimed after opting in and reloading Alola.
    vim.g.alola_terminal = true
    vim.cmd.colorscheme("alola")
    assert(alola_term_autocmds() > 0, "opt-in registers AlolaTerminal autocmds")
    assert_no_slots(earlier_buf, "earlier buffer not claimed")
    assert_no_alola_winhl(0, "earlier buffer winhighlight untouched")
    stop_buf(earlier_buf)

    -- 3. Non-RGB skip: termguicolors = false skips all 16 slots and winhighlight.
    vim.o.termguicolors = false
    vim.cmd("enew!")
    vim.cmd("terminal sh")
    local non_rgb_buf = track_buf(api.nvim_get_current_buf())
    assert_no_slots(non_rgb_buf, "non-RGB skip")
    assert_no_alola_winhl(0, "non-RGB winhighlight untouched")
    stop_buf(non_rgb_buf)
    vim.o.termguicolors = true

    -- 4a. Pre-configured global slot skips the whole set.
    vim.g.terminal_color_5 = "#112233"
    vim.cmd("enew!")
    vim.cmd("terminal sh")
    local gskip_buf = track_buf(api.nvim_get_current_buf())
    assert_no_slots(gskip_buf, "global slot skip")
    eq(vim.g.terminal_color_5, "#112233", "preserve existing g:terminal_color_5")
    assert_no_alola_winhl(0, "global slot skip winhighlight")
    stop_buf(gskip_buf)
    vim.g.terminal_color_5 = nil

    -- 4b. Pre-configured buffer-local slot from a prior TermOpen hook skips the whole set.
    local pre_group = api.nvim_create_augroup("AlolaTestPreTerm", { clear = true })
    api.nvim_create_autocmd("TermOpen", {
      group = pre_group,
      once = true,
      callback = function(ev)
        vim.b[ev.buf].terminal_color_3 = "#445566"
      end,
    })
    -- Reload Alola so AlolaTerminal's TermOpen is registered after AlolaTestPreTerm.
    vim.cmd.colorscheme("alola")
    vim.cmd("enew!")
    vim.cmd("terminal sh")
    local bskip_buf = track_buf(api.nvim_get_current_buf())
    for i = 0, 15 do
      if i == 3 then
        eq(vim.b[bskip_buf].terminal_color_3, "#445566", "preserve pre-set b:terminal_color_3")
      else
        eq(vim.b[bskip_buf]["terminal_color_" .. i], nil, "buffer slot skip slot " .. i)
      end
    end
    assert_no_alola_winhl(0, "buffer slot skip winhighlight")
    stop_buf(bskip_buf)
    api.nvim_del_augroup_by_id(pre_group)

    -- 5. Full lifecycle on Sun -> hide -> Moon -> reopen -> splits -> namespaces/conflicts -> Moon new -> leave.
    vim.o.background = "light"
    if #api.nvim_list_wins() > 1 then vim.cmd("only") end
    vim.cmd("enew!")
    vim.wo[0].winhighlight = "StatusLine:Foo,StatusLineNC:Bar"
    vim.cmd.colorscheme("alola")

    vim.cmd("terminal sh")
    local sun_buf = track_buf(api.nvim_get_current_buf())
    local main_win = api.nvim_get_current_win()
    assert_slots(sun_buf, "sun", "Sun terminal slots")
    assert_no_global_slots("Sun terminal keeps globals nil")
    assert_alola_winhl(main_win, "sun", "Sun terminal sets AlolaTerminalSun")
    assert(has_winhl(main_win, "StatusLine:Foo") and has_winhl(main_win, "StatusLineNC:Bar"),
      "Sun terminal preserves StatusLine:Foo and StatusLineNC:Bar")

    -- Hide terminal in the same window: Normal/NormalNC stripped, StatusLine preserved.
    vim.cmd("enew")
    assert_no_alola_winhl(main_win, "hide terminal strips AlolaTerminalSun")
    assert(has_winhl(main_win, "StatusLine:Foo") and has_winhl(main_win, "StatusLineNC:Bar"),
      "hide terminal preserves StatusLine:Foo and StatusLineNC:Bar")

    -- Switch Sun -> Moon, reopen the SAME Sun terminal buffer in a split (Azalea <leader>tt flow).
    vim.o.background = "dark"
    eq(vim.g.colors_name, "alola", "still on alola after dark switch")
    vim.cmd("botright 12split")
    local split_win = api.nvim_get_current_win()
    api.nvim_win_set_buf(split_win, sun_buf)
    assert_alola_winhl(split_win, "sun", "reopened Sun terminal keeps Sun surface on Moon")
    assert(has_winhl(split_win, "StatusLine:Foo") and has_winhl(split_win, "StatusLineNC:Bar"),
      "reopened Sun terminal preserves StatusLine")
    wait_pty_output(sun_buf, "SUN_ALIVE")

    -- Two views of the same buffer via :vsplit -> both windows get AlolaTerminalSun.
    vim.cmd("vsplit")
    local second_view = api.nvim_get_current_win()
    eq(api.nvim_win_get_buf(second_view), sun_buf, "second view shows Sun terminal")
    assert_alola_winhl(second_view, "sun", "second view keeps Sun surface")
    assert_alola_winhl(split_win, "sun", "first view keeps Sun surface")

    -- Editor buffer opened via :vsplit + :enew from a terminal window must NOT inherit AlolaTerminalSun.
    vim.cmd("vsplit")
    local editor_split = api.nvim_get_current_win()
    vim.cmd("enew")
    assert_no_alola_winhl(editor_split, "split+enew strips terminal surface")
    assert(has_winhl(editor_split, "StatusLine:Foo") and has_winhl(editor_split, "StatusLineNC:Bar"),
      "split+enew preserves StatusLine")
    api.nvim_win_close(editor_split, true)

    -- Direct file split (:vsplit examples/theme.lua) from a terminal window must NOT inherit AlolaTerminalSun.
    api.nvim_set_current_win(second_view)
    vim.cmd("vsplit examples/theme.lua")
    local file_split = api.nvim_get_current_win()
    assert_no_alola_winhl(file_split, "vsplit file strips terminal surface")
    assert(has_winhl(file_split, "StatusLine:Foo") and has_winhl(file_split, "StatusLineNC:Bar"),
      "vsplit file preserves StatusLine")
    api.nvim_win_close(file_split, true)
    api.nvim_win_close(second_view, true)

    -- Custom highlight namespace window: Alola skips winhighlight (both on new terminal and switching to a claimed buffer).
    api.nvim_set_current_win(main_win)
    vim.cmd("vsplit")
    local ns_win = api.nvim_get_current_win()
    local custom_ns = api.nvim_create_namespace("alola_test_custom_ns")
    vim.wo[ns_win].winhighlight = "StatusLine:Keep"
    api.nvim_win_set_hl_ns(ns_win, custom_ns)
    vim.cmd("enew!")
    vim.cmd("terminal sh")
    local ns_buf = track_buf(api.nvim_get_current_buf())
    assert_slots(ns_buf, "moon", "custom hl namespace still writes terminal slots")
    assert_no_alola_winhl(ns_win, "custom hl namespace skipped on new terminal")
    assert(has_winhl(ns_win, "StatusLine:Keep"), "custom hl namespace preserves StatusLine:Keep")
    api.nvim_win_set_buf(ns_win, sun_buf)
    assert_no_alola_winhl(ns_win, "custom hl namespace strips inherited winhighlight on buffer switch")
    stop_buf(ns_buf)
    api.nvim_win_close(ns_win, true)

    -- Conflicting Normal mapping: Alola skips without clobbering Normal:CustomNormal.
    vim.cmd("vsplit")
    local conflict_win = api.nvim_get_current_win()
    vim.wo[conflict_win].winhighlight = "StatusLine:Keep,Normal:CustomNormal"
    vim.cmd("enew!")
    vim.cmd("terminal sh")
    local conflict_buf = track_buf(api.nvim_get_current_buf())
    assert_slots(conflict_buf, "moon", "conflicting Normal still writes terminal slots")
    assert_no_alola_winhl(conflict_win, "conflicting Normal skipped")
    assert(has_winhl(conflict_win, "StatusLine:Keep") and has_winhl(conflict_win, "Normal:CustomNormal"),
      "conflicting Normal preserved")
    stop_buf(conflict_buf)
    api.nvim_win_close(conflict_win, true)

    -- Exit first Sun shell cleanly and open a NEW :terminal sh while on Moon -> gets Moon palette and surface.
    local sun_chan = vim.bo[sun_buf].channel
    vim.fn.chansend(sun_chan, "exit\n")
    vim.fn.jobwait({ sun_chan }, 2000)
    api.nvim_set_current_win(split_win)
    vim.cmd("enew!")
    vim.cmd("terminal sh")
    local moon_buf = track_buf(api.nvim_get_current_buf())
    assert_slots(moon_buf, "moon", "Moon terminal slots")
    assert_alola_winhl(split_win, "moon", "Moon terminal gets AlolaTerminalMoon")
    assert(has_winhl(split_win, "StatusLine:Foo") and has_winhl(split_win, "StatusLineNC:Bar"),
      "Moon terminal preserves StatusLine")

    -- Switching a window directly between Moon and Sun claimed buffers swaps cleanly.
    api.nvim_win_set_buf(split_win, sun_buf)
    assert_alola_winhl(split_win, "sun", "switch Moon -> Sun claimed buffer swaps surface")
    api.nvim_win_set_buf(split_win, moon_buf)
    assert_alola_winhl(split_win, "moon", "switch Sun -> Moon claimed buffer swaps surface")

    -- Fixed appearance mismatch: background = "light" with :colorscheme alola-moon -> new terminal gets Moon.
    vim.o.background = "light"
    vim.cmd.colorscheme("alola-moon")
    api.nvim_set_current_win(main_win)
    vim.cmd("enew!")
    vim.cmd("terminal sh")
    local fixed_moon_buf = track_buf(api.nvim_get_current_buf())
    assert_slots(fixed_moon_buf, "moon", "fixed alola-moon ignores light background")
    assert_alola_winhl(main_win, "moon", "fixed alola-moon gets AlolaTerminalMoon")
    stop_buf(fixed_moon_buf)

    -- Failed colorscheme switch (missing scheme and invalid palette) keeps AlolaTerminal active and intact.
    assert(not pcall(vim.cmd.colorscheme, "alola-missing-scheme"))
    eq(vim.g.colors_name, "alola-moon", "missing scheme keeps alola-moon")
    assert(alola_term_autocmds() > 0, "missing scheme keeps AlolaTerminal autocmds")
    assert_alola_winhl(split_win, "moon", "missing scheme keeps winhighlight")

    local saved_ink = palettes.sun.ink
    palettes.sun.ink = nil
    assert(not pcall(vim.cmd.colorscheme, "alola-sun"))
    palettes.sun.ink = saved_ink
    eq(vim.g.colors_name, "alola-moon", "invalid palette keeps alola-moon")
    assert(alola_term_autocmds() > 0, "invalid palette keeps AlolaTerminal autocmds")
    assert_alola_winhl(split_win, "moon", "invalid palette keeps winhighlight")

    -- User overrides Normal in winhighlight, then leaves Alola (:colorscheme quiet):
    -- UserOverride + StatusLine survive, NormalNC:AlolaTerminalMoon is stripped,
    -- 0 autocmds remain, running PTY stays alive, and subsequent :terminal is NOT claimed.
    vim.wo[split_win].winhighlight = "StatusLine:Foo,Normal:UserOverride,NormalNC:AlolaTerminalMoon"
    vim.cmd.colorscheme("quiet")
    eq(vim.wo[split_win].winhighlight, "StatusLine:Foo,Normal:UserOverride",
      "leaving Alola preserves UserOverride and StatusLine while stripping owned NormalNC")
    eq(alola_term_autocmds(), 0, "leaving Alola clears AlolaTerminal autocmds")
    wait_pty_output(moon_buf, "MOON_SURVIVED_EXIT")

    api.nvim_set_current_win(main_win)
    vim.cmd("enew!")
    vim.wo[main_win].winhighlight = ""
    vim.cmd("terminal sh")
    local after_leave_buf = track_buf(api.nvim_get_current_buf())
    assert_no_slots(after_leave_buf, "after leaving Alola")
    assert_no_alola_winhl(main_win, "after leaving Alola winhighlight")
    stop_buf(after_leave_buf)
    stop_buf(moon_buf)

    -- Vimscript 1 opt-in + opt-out on reload (g:alola_terminal = false + :colorscheme alola).
    -- Clear g:terminal_color_* left behind by `quiet` so the new terminal is eligible.
    for i = 0, 15 do
      vim.g["terminal_color_" .. i] = nil
    end
    if #api.nvim_list_wins() > 1 then vim.cmd("only") end
    vim.cmd("enew!")
    vim.wo[0].winhighlight = "StatusLine:VimOpt"
    vim.g.alola_terminal = 1
    vim.o.background = "light"
    vim.cmd.colorscheme("alola")
    vim.cmd("terminal sh")
    local vim_opt_buf = track_buf(api.nvim_get_current_buf())
    local vim_opt_win = api.nvim_get_current_win()
    assert_slots(vim_opt_buf, "sun", "Vimscript 1 opt-in")
    assert_alola_winhl(vim_opt_win, "sun", "Vimscript 1 winhighlight")
    assert(has_winhl(vim_opt_win, "StatusLine:VimOpt"), "Vimscript 1 preserves StatusLine:VimOpt")

    vim.g.alola_terminal = false
    vim.cmd.colorscheme("alola")
    assert_no_alola_winhl(vim_opt_win, "opt-out on reload cleans owned winhighlight")
    assert(has_winhl(vim_opt_win, "StatusLine:VimOpt"), "opt-out preserves StatusLine:VimOpt")
    eq(alola_term_autocmds(), 0, "opt-out on reload clears autocmds")
    wait_pty_output(vim_opt_buf, "SURVIVED_OPTOUT")

    vim.cmd("enew!")
    vim.cmd("terminal sh")
    local after_optout_buf = track_buf(api.nvim_get_current_buf())
    assert_no_slots(after_optout_buf, "after opt-out")
    assert_no_alola_winhl(vim_opt_win, "after opt-out winhighlight")
    stop_buf(after_optout_buf)
    stop_buf(vim_opt_buf)

    -- 6. Regression: no w_allbuf_opt leakage onto subsequent :enew / Moon :terminal.
    for i = 0, 15 do
      vim.g["terminal_color_" .. i] = nil
    end
    if #api.nvim_list_wins() > 1 then vim.cmd("only") end
    vim.cmd("enew!")
    vim.wo[0].winhighlight = ""
    vim.g.alola_terminal = true
    vim.o.background = "light"
    vim.cmd.colorscheme("alola-sun")
    vim.cmd("edit examples/theme.lua")
    vim.cmd("terminal sh")
    local leak_sun_buf = track_buf(api.nvim_get_current_buf())
    assert_slots(leak_sun_buf, "sun", "w_allbuf_opt test Sun terminal")
    assert_alola_winhl(0, "sun", "w_allbuf_opt test Sun winhighlight")
    vim.cmd("buffer #")
    assert_no_alola_winhl(0, "buffer # strips Sun winhighlight")
    vim.cmd.colorscheme("alola-moon")
    vim.cmd("enew")
    assert_no_alola_winhl(0, "enew after Sun terminal has zero AlolaTerminalSun leakage")
    vim.cmd("terminal sh")
    local leak_moon_buf = track_buf(api.nvim_get_current_buf())
    assert_slots(leak_moon_buf, "moon", "subsequent Moon terminal gets Moon ANSI slots")
    assert_alola_winhl(0, "moon", "subsequent Moon terminal gets AlolaTerminalMoon")
    stop_buf(leak_moon_buf)
    stop_buf(leak_sun_buf)

    -- 7. Regression: hidden terminals stay clean after opt-out, non-current split close,
    --    and :colorscheme quiet; <C-w>w keeps NormalNC on visible unfocused terminal split.
    if #api.nvim_list_wins() > 1 then vim.cmd("only") end
    vim.cmd("enew!")
    vim.wo[0].winhighlight = "StatusLine:Foo"
    vim.g.alola_terminal = true
    vim.o.background = "light"
    vim.cmd.colorscheme("alola")
    vim.cmd("terminal sh")
    local hidden_optout_buf = track_buf(api.nvim_get_current_buf())
    assert_alola_winhl(0, "sun", "hidden opt-out terminal active")
    vim.cmd("enew")
    assert_no_alola_winhl(0, "hidden via enew strips AlolaTerminal")
    assert(has_winhl(0, "StatusLine:Foo"), "hidden via enew preserves StatusLine:Foo")

    -- Non-current terminal split closed via nvim_win_close + <C-w>w focus switch check.
    local editor_win = api.nvim_get_current_win()
    vim.cmd("botright 12split")
    local noncur_split_win = api.nvim_get_current_win()
    vim.wo[noncur_split_win].winhighlight = "StatusLine:Foo"
    vim.cmd("enew!")
    vim.cmd("terminal sh")
    local hidden_split_buf = track_buf(api.nvim_get_current_buf())
    assert_alola_winhl(noncur_split_win, "sun", "split terminal gets AlolaTerminalSun")
    vim.cmd("wincmd w")
    eq(api.nvim_get_current_win(), editor_win, "<C-w>w moves focus to editor split")
    assert_alola_winhl(noncur_split_win, "sun", "<C-w>w keeps NormalNC:AlolaTerminalSun on unfocused terminal")
    assert_no_alola_winhl(editor_win, "<C-w>w leaves editor split clean")
    api.nvim_win_close(noncur_split_win, true)

    -- Opt out and redisplay BOTH hidden terminal buffers -> zero AlolaTerminal*, StatusLine:Foo preserved.
    vim.g.alola_terminal = false
    vim.cmd.colorscheme("alola")
    eq(alola_term_autocmds(), 0, "hidden opt-out clears AlolaTerminal autocmds")
    api.nvim_win_set_buf(editor_win, hidden_optout_buf)
    assert_no_alola_winhl(editor_win, "redisplayed enew-hidden terminal stays clean after opt-out")
    assert(has_winhl(editor_win, "StatusLine:Foo"), "redisplayed enew-hidden terminal preserves StatusLine:Foo")
    api.nvim_win_set_buf(editor_win, hidden_split_buf)
    assert_no_alola_winhl(editor_win, "redisplayed closed-split terminal stays clean after opt-out")
    assert(has_winhl(editor_win, "StatusLine:Foo"), "redisplayed closed-split terminal preserves StatusLine:Foo")
    stop_buf(hidden_split_buf)
    stop_buf(hidden_optout_buf)

    -- Repeat hidden terminal check with :colorscheme quiet.
    vim.cmd("enew!")
    vim.wo[0].winhighlight = "StatusLine:Foo"
    vim.g.alola_terminal = true
    vim.o.background = "light"
    vim.cmd.colorscheme("alola")
    vim.cmd("terminal sh")
    local hidden_quiet_buf = track_buf(api.nvim_get_current_buf())
    assert_alola_winhl(0, "sun", "quiet-exit hidden terminal active")
    vim.cmd("enew")
    vim.cmd.colorscheme("quiet")
    eq(alola_term_autocmds(), 0, "quiet clears AlolaTerminal autocmds")
    api.nvim_win_set_buf(0, hidden_quiet_buf)
    assert_no_alola_winhl(0, "redisplayed hidden terminal stays clean after :colorscheme quiet")
    assert(has_winhl(0, "StatusLine:Foo"), "redisplayed hidden terminal preserves StatusLine:Foo after quiet")
    stop_buf(hidden_quiet_buf)

    -- 8. Regression: pre-existing user-owned Normal:AlolaTerminalSun is preserved.
    for i = 0, 15 do
      vim.g["terminal_color_" .. i] = nil
    end
    if #api.nvim_list_wins() > 1 then vim.cmd("only") end
    vim.cmd("enew!")
    vim.wo[0].winhighlight = "Normal:AlolaTerminalSun"
    vim.g.alola_terminal = true
    vim.o.background = "light"
    vim.cmd.colorscheme("alola")
    vim.cmd("terminal sh")
    local user_owned_buf = track_buf(api.nvim_get_current_buf())
    local user_owned_win = api.nvim_get_current_win()
    assert_slots(user_owned_buf, "sun", "preconfigured Normal:AlolaTerminalSun still writes ANSI slots")
    assert(has_winhl(user_owned_win, "Normal:AlolaTerminalSun"),
      "preconfigured Normal:AlolaTerminalSun stays intact on terminal open")
    assert(not has_winhl(user_owned_win, "NormalNC:AlolaTerminalSun"),
      "preconfigured Normal:AlolaTerminalSun is not adopted or extended with NormalNC")
    local user_nonenter_win = api.nvim_open_win(user_owned_buf, false, { split = "right" })
    assert(has_winhl(user_nonenter_win, "Normal:AlolaTerminalSun"),
      "non-entering split from user-owned terminal keeps Normal:AlolaTerminalSun")
    assert(not has_winhl(user_nonenter_win, "NormalNC:AlolaTerminalSun"),
      "non-entering split from user-owned terminal is not adopted")
    vim.cmd("tab split")
    local user_tab_win = api.nvim_get_current_win()
    assert(has_winhl(user_tab_win, "Normal:AlolaTerminalSun"),
      "tab split from user-owned terminal keeps Normal:AlolaTerminalSun")
    assert(not has_winhl(user_tab_win, "NormalNC:AlolaTerminalSun"),
      "tab split from user-owned terminal is not adopted")
    vim.g.alola_terminal = false
    vim.cmd.colorscheme("alola")
    for _, check_item in ipairs({
      { user_owned_win, "preconfigured Normal:AlolaTerminalSun" },
      { user_nonenter_win, "non-entering split from user-owned terminal" },
      { user_tab_win, "tab split from user-owned terminal" },
    }) do
      assert(has_winhl(check_item[1], "Normal:AlolaTerminalSun"),
        check_item[2] .. " survives opt-out")
      assert(not has_winhl(check_item[1], "NormalNC:AlolaTerminalSun"),
        check_item[2] .. " still has no NormalNC after opt-out")
    end
    api.nvim_win_close(user_tab_win, true)
    api.nvim_win_close(user_nonenter_win, true)
    stop_buf(user_owned_buf)

    -- Unrelated editor window with Normal:AlolaTerminalSun survives reload and opt-out while another Sun terminal exists.
    if #api.nvim_list_wins() > 1 then vim.cmd("only") end
    vim.cmd("enew!")
    local unrelated_win = api.nvim_get_current_win()
    vim.wo[unrelated_win].winhighlight = "Normal:AlolaTerminalSun"
    vim.cmd("vsplit")
    local other_term_win = api.nvim_get_current_win()
    vim.wo[other_term_win].winhighlight = ""
    vim.g.alola_terminal = true
    vim.o.background = "light"
    vim.cmd.colorscheme("alola")
    vim.cmd("enew!")
    vim.cmd("terminal sh")
    local other_sun_buf = track_buf(api.nvim_get_current_buf())
    assert_alola_winhl(other_term_win, "sun", "other Sun terminal gets owned winhighlight")
    eq(vim.wo[unrelated_win].winhighlight, "Normal:AlolaTerminalSun",
      "unrelated editor window keeps Normal:AlolaTerminalSun on terminal open")
    vim.cmd.colorscheme("alola")
    eq(vim.wo[unrelated_win].winhighlight, "Normal:AlolaTerminalSun",
      "unrelated editor window keeps Normal:AlolaTerminalSun on Alola reload")
    vim.g.alola_terminal = false
    vim.cmd.colorscheme("alola")
    eq(vim.wo[unrelated_win].winhighlight, "Normal:AlolaTerminalSun",
      "unrelated editor window keeps Normal:AlolaTerminalSun on opt-out")
    assert_no_alola_winhl(other_term_win, "owned Sun terminal still cleaned on opt-out")
    stop_buf(other_sun_buf)
    api.nvim_win_close(other_term_win, true)

    -- 9. Regression: custom highlight namespace detection edge cases.
    if #api.nvim_list_wins() > 1 then vim.cmd("only") end
    vim.cmd("enew!")
    vim.g.alola_terminal = true
    vim.o.background = "light"
    vim.cmd.colorscheme("alola")

    -- 9a. Lowercase winhighlight target (`LineNr:comment`) must NOT be misclassified as custom namespace.
    local lower_win = api.nvim_get_current_win()
    vim.wo[lower_win].winhighlight = "LineNr:comment"
    vim.cmd("terminal sh")
    local lower_buf = track_buf(api.nvim_get_current_buf())
    assert_slots(lower_buf, "sun", "LineNr:comment terminal gets Sun ANSI slots")
    assert_alola_winhl(lower_win, "sun", "LineNr:comment must not be misclassified as custom namespace")
    assert(has_winhl(lower_win, "LineNr:comment"), "LineNr:comment preserved alongside AlolaTerminalSun")
    stop_buf(lower_buf)

    -- 9b. Explicit anonymous namespace with matching link (`{ LineNr = { link = "Comment" } }`) MUST be skipped.
    vim.cmd("vsplit")
    local anon_win = api.nvim_get_current_win()
    vim.wo[anon_win].winhighlight = "LineNr:comment"
    local anon_ns = api.nvim_create_namespace("")
    api.nvim_set_hl(anon_ns, "LineNr", { link = "Comment" })
    api.nvim_win_set_hl_ns(anon_win, anon_ns)
    vim.cmd("enew!")
    vim.cmd("terminal sh")
    local anon_buf = track_buf(api.nvim_get_current_buf())
    assert_slots(anon_buf, "sun", "anonymous custom ns still writes ANSI slots")
    assert_no_alola_winhl(anon_win, "anonymous custom ns with matching link must be skipped")
    assert(has_winhl(anon_win, "LineNr:comment"), "anonymous custom ns preserves LineNr:comment")
    stop_buf(anon_buf)
    api.nvim_win_close(anon_win, true)

    -- 10. Regression: split/tab/non-entering/float/existing-win ownership & wi_opt scrub.
    if #api.nvim_list_tabpages() > 1 then vim.cmd("tabonly!") end
    if #api.nvim_list_wins() > 1 then vim.cmd("only") end
    vim.cmd("enew!")
    local t10_existing_w = api.nvim_get_current_win()
    vim.wo[t10_existing_w].winhighlight = ""
    vim.cmd("vsplit")
    local t10_term_w = api.nvim_get_current_win()
    vim.wo[t10_term_w].winhighlight = "StatusLine:T10"
    vim.g.alola_terminal = true
    vim.o.background = "light"
    vim.cmd.colorscheme("alola")
    vim.cmd("enew!")
    vim.cmd("terminal sh")
    local t10_tb = track_buf(api.nvim_get_current_buf())
    assert_alola_winhl(t10_term_w, "sun", "T10 term_win gets AlolaTerminalSun")

    local t10_nonenter_tb = api.nvim_open_win(t10_tb, false, { split = "right" })
    assert_alola_winhl(t10_nonenter_tb, "sun", "T10 nonenter_tb gets AlolaTerminalSun")

    local t10_fresh_wipe = api.nvim_create_buf(false, false)
    api.nvim_buf_set_lines(t10_fresh_wipe, 0, -1, false, { "unsaved" })
    vim.bo[t10_fresh_wipe].bufhidden = "wipe"
    local t10_orig_hidden = vim.o.hidden
    vim.o.hidden = false
    local t10_alt_before = vim.fn.bufnr("#")
    local t10_opt_events = 0
    local t10_opt_group = api.nvim_create_augroup("AlolaTest10Opt", { clear = true })
    api.nvim_create_autocmd("OptionSet", {
      group = t10_opt_group,
      callback = function()
        t10_opt_events = t10_opt_events + 1
      end,
    })
    local t10_nonenter_fresh = api.nvim_open_win(t10_fresh_wipe, false, { split = "right" })
    api.nvim_del_augroup_by_id(t10_opt_group)
    vim.o.hidden = t10_orig_hidden
    assert(api.nvim_buf_is_valid(t10_fresh_wipe), "T10 fresh_wipe_buf stays valid under bufhidden=wipe")
    eq(vim.bo[t10_fresh_wipe].modified, true, "T10 fresh_wipe_buf stays modified under nohidden")
    eq(vim.bo[t10_fresh_wipe].bufhidden, "wipe", "T10 fresh_wipe_buf preserves bufhidden=wipe")
    eq(vim.fn.bufnr("#"), t10_alt_before, "T10 bufnr('#') preserved across wi_opt scrub")
    eq(t10_opt_events, 0, "T10 non-entering fresh split fires 0 OptionSet events")
    assert_no_alola_winhl(t10_nonenter_fresh, "T10 nonenter_fresh has zero AlolaTerminal*")

    local t10_float_tb = api.nvim_open_win(t10_tb, false, {
      relative = "editor",
      width = 20,
      height = 5,
      row = 1,
      col = 1,
    })
    assert_alola_winhl(t10_float_tb, "sun", "T10 float_tb gets AlolaTerminalSun")

    api.nvim_win_set_buf(t10_existing_w, t10_tb)
    assert_alola_winhl(t10_existing_w, "sun", "T10 existing_w gets AlolaTerminalSun")

    api.nvim_set_current_win(t10_term_w)
    vim.cmd("tab split")
    local t10_tab_w = api.nvim_get_current_win()
    assert_alola_winhl(t10_tab_w, "sun", "T10 tab_w gets AlolaTerminalSun")

    vim.g.alola_terminal = false
    vim.cmd.colorscheme("alola")
    for _, check_item in ipairs({
      { t10_term_w, "T10 term_win" },
      { t10_tab_w, "T10 tab_w" },
      { t10_nonenter_tb, "T10 nonenter_tb" },
      { t10_float_tb, "T10 float_tb" },
      { t10_existing_w, "T10 existing_w" },
    }) do
      assert_no_alola_winhl(check_item[1], check_item[2] .. " cleaned on opt-out")
    end
    assert(has_winhl(t10_term_w, "StatusLine:T10"), "T10 term_win preserves StatusLine:T10")
    vim.bo[t10_fresh_wipe].modified = false
    api.nvim_win_set_buf(t10_nonenter_fresh, t10_tb)
    assert_no_alola_winhl(t10_nonenter_fresh, "T10 redisplaying tb in nonenter_fresh has zero AlolaTerminal* (wi_opt scrubbed)")

    api.nvim_win_close(t10_tab_w, true)
    api.nvim_win_close(t10_float_tb, true)
    api.nvim_win_close(t10_nonenter_fresh, true)
    api.nvim_win_close(t10_nonenter_tb, true)
    api.nvim_win_close(t10_existing_w, true)
    if api.nvim_buf_is_valid(t10_fresh_wipe) then
      api.nvim_buf_delete(t10_fresh_wipe, { force = true })
    end
    stop_buf(t10_tb)

    -- 11. Regression: mid-session opt-out before reload strips splits, tabs, existing wins and BufLeave.
    if #api.nvim_list_tabpages() > 1 then vim.cmd("tabonly!") end
    if #api.nvim_list_wins() > 1 then vim.cmd("only") end
    vim.cmd("enew!")
    local t11_existing_w = api.nvim_get_current_win()
    vim.wo[t11_existing_w].winhighlight = ""
    vim.cmd("vsplit")
    local t11_term_w = api.nvim_get_current_win()
    vim.wo[t11_term_w].winhighlight = "StatusLine:T11"
    vim.g.alola_terminal = true
    vim.o.background = "light"
    vim.cmd.colorscheme("alola")
    vim.cmd("enew!")
    vim.cmd("terminal sh")
    local t11_tb = track_buf(api.nvim_get_current_buf())
    assert_alola_winhl(t11_term_w, "sun", "T11 term_win gets AlolaTerminalSun")

    vim.g.alola_terminal = false
    local t11_nonenter_w = api.nvim_open_win(t11_tb, false, { split = "right" })
    vim.cmd("tab split")
    local t11_tab_w = api.nvim_get_current_win()
    api.nvim_win_set_buf(t11_existing_w, t11_tb)
    api.nvim_set_current_win(t11_term_w)
    vim.cmd("enew")
    vim.cmd.colorscheme("alola")

    for _, check_item in ipairs({
      { t11_term_w, "T11 term_win" },
      { t11_nonenter_w, "T11 nonenter_w" },
      { t11_tab_w, "T11 tab_w" },
      { t11_existing_w, "T11 existing_w" },
    }) do
      assert_no_alola_winhl(check_item[1], check_item[2] .. " has zero AlolaTerminal* after mid-session opt-out")
    end
    assert(has_winhl(t11_term_w, "StatusLine:T11"), "T11 term_win preserves StatusLine:T11")
    api.nvim_win_set_buf(t11_term_w, t11_tb)
    assert_no_alola_winhl(t11_term_w, "T11 redisplaying tb in term_win has zero AlolaTerminal*")

    api.nvim_win_close(t11_tab_w, true)
    api.nvim_win_close(t11_nonenter_w, true)
    api.nvim_win_close(t11_existing_w, true)
    stop_buf(t11_tb)

    -- 12. Regression: case-insensitive winhighlight conflicts & empty-RHS Normal:.
    if #api.nvim_list_tabpages() > 1 then vim.cmd("tabonly!") end
    if #api.nvim_list_wins() > 1 then vim.cmd("only") end
    vim.cmd("enew!")
    vim.g.alola_terminal = true
    vim.o.background = "light"
    vim.cmd.colorscheme("alola")

    local t12_clean_win = api.nvim_get_current_win()
    vim.wo[t12_clean_win].winhighlight = ""
    vim.cmd("vsplit")
    local t12_win = api.nvim_get_current_win()
    local t12_first = "StatusLine:Keep,normal:ErrorMsg"
    vim.wo[t12_win].winhighlight = t12_first
    vim.cmd("enew!")
    vim.cmd("terminal sh")
    local t12_buf = track_buf(api.nvim_get_current_buf())
    assert_slots(t12_buf, "sun", "T12 case-insensitive conflict still writes ANSI slots on TermOpen")
    assert_no_alola_winhl(t12_win, "T12 TermOpen conflict must not append AlolaTerminal*")
    assert(has_winhl(t12_win, "StatusLine:Keep") and has_winhl(t12_win, "normal:ErrorMsg"),
      "T12 TermOpen preserves StatusLine:Keep and normal:ErrorMsg")
    local t12_after_open = vim.wo[t12_win].winhighlight
    vim.cmd.colorscheme("alola")
    eq(vim.wo[t12_win].winhighlight, t12_after_open, "T12 reload preserves TermOpen winhighlight verbatim")

    for _, conflict in ipairs({
      "StatusLine:Keep,normal:ErrorMsg",
      "NORMAL:ErrorMsg",
      "normalnc:WarningMsg",
      "normal:AlolaTerminalSun",
      "Normal:",
    }) do
      vim.wo[t12_win][0].winhighlight = conflict
      vim.cmd.colorscheme("alola")
      eq(vim.wo[t12_win].winhighlight, conflict, "T12 preserves " .. conflict .. " verbatim on reload")
      api.nvim_set_current_win(t12_clean_win)
      api.nvim_set_current_win(t12_win)
      eq(vim.wo[t12_win].winhighlight, conflict, "T12 preserves " .. conflict .. " verbatim on WinEnter")
    end
    api.nvim_win_close(t12_win, true)
    stop_buf(t12_buf)

    -- 13. Regression: probe-group-free has_custom_hl_ns with all 8 old probe groups preset.
    if #api.nvim_list_tabpages() > 1 then vim.cmd("tabonly!") end
    if #api.nvim_list_wins() > 1 then vim.cmd("only") end
    vim.cmd("enew!")
    vim.g.alola_terminal = true
    vim.o.background = "light"
    vim.cmd.colorscheme("alola")

    local t13_win = api.nvim_get_current_win()
    local t13_entries = {
      "FoldColumn:Comment",
      "CursorIM:Comment",
      "SpellRare:Comment",
      "MsgSeparator:Comment",
      "ColorColumn:Comment",
      "SignColumn:Comment",
      "Conceal:Comment",
      "TabLineFill:Comment",
      "LineNr:comment",
    }
    vim.wo[t13_win].winhighlight = table.concat(t13_entries, ",")
    vim.cmd("terminal sh")
    local t13_buf = track_buf(api.nvim_get_current_buf())
    assert_slots(t13_buf, "sun", "T13 probe-group-free terminal gets Sun ANSI slots")
    assert_alola_winhl(t13_win, "sun", "T13 applies AlolaTerminalSun with all 8 old probe groups preset")
    for _, entry in ipairs(t13_entries) do
      assert(has_winhl(t13_win, entry), "T13 preserves " .. entry)
    end

    local t13_opt_events = 0
    local t13_opt_group = api.nvim_create_augroup("AlolaTest13Opt", { clear = true })
    api.nvim_create_autocmd("OptionSet", {
      group = t13_opt_group,
      callback = function()
        t13_opt_events = t13_opt_events + 1
      end,
    })
    vim.cmd.colorscheme("alola")
    api.nvim_del_augroup_by_id(t13_opt_group)
    eq(t13_opt_events, 0, "T13 reloading :colorscheme alola fires 0 OptionSet events")

    vim.cmd("enew")
    assert_no_alola_winhl(t13_win, "T13 enew has zero AlolaTerminal* (w_allbuf_opt untouched)")
    stop_buf(t13_buf)
  end, debug.traceback)

  -- Clean up all test PTY jobs before exit so zero orphans remain.
  for _, buf in ipairs(term_bufs) do
    stop_buf(buf)
  end
  if not ok then
    error(err, 0)
  end
end

print("Alola: RGB and indexed highlights, optional seal, optional terminal, switching and recovery passed on " .. tostring(vim.version()))
