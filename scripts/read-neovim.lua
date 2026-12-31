-- Optional reading study. Run from the root with nvim --clean -i NONE -n -l scripts/read-neovim.lua
-- Optionally pass a runtime directory containing parser/ and queries/ as the first argument.
-- Append --lsp to run the available servers below on temporary copies of the fixtures.
local servers = {
  cpp = "clangd",
  go = "gopls",
  py = "basedpyright-langserver",
  tsx = "typescript-language-server",
}
local runtime = arg[1] and vim.fn.fnamemodify(arg[1], ":p") or ""
assert(runtime == "" or vim.fn.isdirectory(runtime) == 1, "Expected a parser runtime directory")
local with_lsp = arg[2] == "--lsp"
local verify = arg[2] == "--verify"
assert(not arg[3] and (not arg[2] or with_lsp or verify), "Usage: read-neovim.lua [runtime [--lsp|--verify]]")
local uv = vim.uv
local input, output = uv.new_pipe(), uv.new_pipe()
local child = assert(uv.spawn(vim.v.progpath, {
  args = { "--embed", "--clean", "-i", "NONE", "-n" },
  stdio = { input, output, 2 },
}, function() end))

-- Only the single, unscrolled grid of these short fixtures is supported.
local rows, attributes = {}, {}
local foreground, indexedForeground
local function redraw(events)
  for _, event in ipairs(events) do
    for index = 2, #event do
      local args = event[index]
      if event[1] == "hl_attr_define" then
        attributes[args[1]] = { rgb = args[2], indexed = args[3] }
      elseif event[1] == "default_colors_set" then
        foreground = args[1]
        -- Neovim sends the default cterm color one-based and individual highlights zero-based.
        indexedForeground = args[4] - 1
      elseif event[1] == "grid_clear" then
        rows = {}
      elseif event[1] == "grid_line" then
        local _, row, col, cells = unpack(args)
        rows[row] = rows[row] or {}
        local id
        for _, cell in ipairs(cells) do
          id = cell[2] or id
          for _ = 1, cell[3] or 1 do
            rows[row][col] = { cell[1], id }
            col = col + 1
          end
        end
      end
    end
  end
end

-- One synchronous RPC request at a time, with redraw notifications interleaved.
local unpacker, reply = vim.mpack.Unpacker()
output:read_start(function(err, chunk)
  assert(not err, err)
  if not chunk then return end
  local pos = 1
  while pos <= #chunk do
    local msg
    msg, pos = unpacker(chunk, pos)
    if msg and msg[1] == 2 and msg[2] == "redraw" then redraw(msg[3]) end
    if msg and msg[1] == 1 then reply = msg end
  end
end)

local function request(method, ...)
  reply = nil
  input:write(vim.mpack.encode({ 0, 1, method, { ... } }))
  assert(vim.wait(with_lsp and 30000 or 5000, function() return reply ~= nil end, 1), "No reply to " .. method)
  assert(reply[3] == vim.NIL, vim.inspect(reply[3]))
  return reply[4]
end

local function run(code, ...)
  return request("nvim_exec_lua", code, { ... })
end

local function count(lines, palette)
  local ink = tonumber(palette.ink.rgb:sub(2), 16)
  local gold = tonumber(palette.number.rgb:sub(2), 16)
  assert(foreground == ink and indexedForeground == palette.ink.cterm, "Unexpected default foreground")
  local total, numberCount, inkCount = 0, 0, 0
  local indexedNumber, indexedInk = 0, 0
  for row, source in ipairs(lines) do
    local text = {}
    for col = 1, vim.fn.strdisplaywidth(source) do
      local cell = rows[row - 1][col - 1]
      -- Ignore whitespace and the empty second cell of a wide character.
      if cell[1]:find("%S") then
        table.insert(text, cell[1])
        local style = cell[2] == 0 and { rgb = {}, indexed = {} } or assert(attributes[cell[2]])
        assert(not style.rgb.reverse and not style.indexed.reverse, "Unexpected reversed text")
        local fg = style.rgb.foreground or foreground
        local index = style.indexed.foreground or indexedForeground
        total = total + 1
        if fg == gold then numberCount = numberCount + 1 end
        if fg == ink then inkCount = inkCount + 1 end
        if index == palette.number.cterm then indexedNumber = indexedNumber + 1 end
        if index == palette.ink.cterm then indexedInk = indexedInk + 1 end
      end
    end
    assert(table.concat(text) == source:gsub("%s", ""), "Grid differs at line " .. row)
  end
  return total, numberCount, inkCount, indexedNumber, indexedInk
end

-- Check the final UI cells, including style and the indexed fallback. Aggregate
-- counts alone cannot tell whether the definition and call exchanged colors.
local function check_cells(lines, palette, language, file, side)
  local function expect(line, text, role, style, suffix)
    local source = lines[line]
    local label = ("%s:%d %s %q"):format(file, line, side, text)
    local pos = assert(source:find(text .. (suffix or ""), 1, true), label .. " moved")
    local start = vim.fn.strdisplaywidth(source:sub(1, pos - 1))
    for col = start, start + vim.fn.strdisplaywidth(text) - 1 do
      local id = rows[line - 1][col][2]
      local attrs = id == 0 and { rgb = {}, indexed = {} } or attributes[id]
      assert((attrs.rgb.foreground or foreground) == tonumber(palette[role].rgb:sub(2), 16), label .. " RGB " .. role)
      assert((attrs.indexed.foreground or indexedForeground) == palette[role].cterm, label .. " indexed " .. role)
      for _, key in ipairs({ "bold", "italic", "underline" }) do
        local expected = (style or ""):find(key, 1, true) ~= nil
        assert((attrs.rgb[key] or false) == expected and (attrs.indexed[key] or false) == expected, label .. " " .. key)
      end
    end
  end
  -- Definition, test, early exit and call on the same print order.
  local code = {
    lua = { 2, 3, 4, 9, "theme" },
    c = { 7, 8, 9, 15 }, cpp = { 7, 8, 9, 16 }, go = { 9, 10, 11, 17, "Sheets" },
    py = { 1, 2, 3, 9, "sheets", "raise" }, rs = { 6, 7, 8, 16 },
    ts = { 6, 7, 8, 14, "sheets", "throw" }, tsx = { 3, 8, 8, 9 },
  }
  if code[language] then
    local def, test, exit, call, name, keyword = unpack(code[language])
    name = name or "sheets"
    expect(def, name, "ink", "bold italic")
    expect(test, "if", "number", "bold")
    expect(exit, keyword or "return", "flow", "italic")
    -- Some lines also contain the word "sheets" in a bilingual string.
    expect(call, name, "fn", nil, "(")
  elseif language == "html" then
    expect(3, "strong", "ink")
    expect(3, "sheets", "str")
    expect(4, "title", "field")
  elseif language == "toml" then
    expect(3, "折扇", "str")
    expect(4, "copies", "field")
    expect(4, "3", "number")
  elseif language == "md" then
    expect(3, "order", "fn", "underline")
    expect(3, "prints.toml", "muted")
    expect(12, "return", "flow", "italic")
  else
    error("No grid checks for " .. file)
  end
end

-- Write an unwrapped line to stdout even when a count exceeds the message width.
local function report(...)
  io.write(table.concat({ ... }, " "), "\n")
end

local function start_server(server)
  return run([[
    local server = ...
    local go = server == "gopls"
    local cmd = { server }
    local init_options
    if server == "clangd" then
      vim.list_extend(cmd, { "--background-index=false", "--enable-config=false", "--clang-tidy=false" })
    elseif go then
      init_options = { semanticTokens = true }
    else
      table.insert(cmd, "--stdio")
      if server == "typescript-language-server" then
        init_options = { disableAutomaticTypingAcquisition = true }
      end
    end
    local dir = vim.fn.tempname()
    assert(vim.fn.mkdir(dir, "p") == 1)
    local file = dir .. "/" .. vim.fn.expand("%:t")
    vim.fn.writefile(vim.api.nvim_buf_get_lines(0, 0, -1, false), file)
    if go then vim.fn.writefile({ "module example.com/studio", "", "go 1.24" }, dir .. "/go.mod") end
    if server == "typescript-language-server" then
      -- A standalone JSX fixture needs neither React nor downloads from a package registry.
      vim.fn.writefile({ '{"compilerOptions":{"jsx":"preserve","types":[],"noEmit":true}}' }, dir .. "/tsconfig.json")
      vim.fn.writefile({
        "declare namespace JSX {",
        "  interface IntrinsicElements { strong: {}; output: { title: string } }",
        "}",
      }, dir .. "/jsx.d.ts")
    end
    vim.cmd.edit(vim.fn.fnameescape(file))
    vim.treesitter.start()
    vim.treesitter.get_parser():parse(true)
    local id = assert(vim.lsp.start({
      name = server,
      root_dir = dir,
      cmd = cmd,
      cmd_env = { GOPROXY = "off", GOWORK = "off", GOTOOLCHAIN = "local", npm_config_offline = "true" },
      init_options = init_options,
      settings = go and { gopls = { semanticTokens = true } } or nil,
    }))
    -- Wait for the definition of Sheets/sheets rather than counting a partially painted grid.
    local line, col = unpack(vim.fn.searchpos([=[\c\<sheets\>]=], "cw"))
    assert(line > 0 and vim.wait(20000, function()
      local tokens = vim.lsp.semantic_tokens.get_at_pos(0, line - 1, col - 1)
      return tokens and #tokens > 0
    end, 40), "No semantic tokens from " .. server)
    vim.api.nvim_win_set_cursor(0, { 1, 0 })
    return id
  ]], server)
end

local function study()
  request("nvim_ui_attach", 110, 32, { rgb = true, ext_linegrid = true })
  assert(vim.wait(5000, function() return run("return vim.v.vim_did_enter") == 1 end, 10))
  run([[
    if ... ~= "" then vim.opt.rtp:prepend(...) end
    vim.treesitter.language.register("tsx", "typescriptreact")
    vim.opt.rtp:prepend(vim.fn.getcwd())
    vim.cmd("syntax enable")
    vim.cmd("set conceallevel=0 nonumber signcolumn=no foldcolumn=0 nolist nowrap")
  ]], runtime)
  local palettes = dofile("lua/alola/palette.lua")
  local files = { "examples/theme.lua" }
  for _, name in ipairs({
    "prints.c", "prints.cpp", "prints.go", "prints.py", "prints.rs", "prints.ts",
    "Prints.tsx", "prints.html", "prints.toml", "prints.md",
  }) do
    table.insert(files, "examples/reading/" .. name)
  end
  report("file  syntax  appearance  trial  total  RGB-number  RGB-ink  256-number  256-ink")
  for _, file in ipairs(files) do
    local lines = vim.fn.readfile(file)
    run([[
      vim.cmd.edit(...)
      vim.treesitter.stop(0)
      vim.bo.syntax = "ON"
    ]], file)
    local modes = { "basic", "treesitter" }
    local language = vim.fn.fnamemodify(file, ":e")
    local executable = servers[language]
    if with_lsp and executable then
      if vim.fn.executable(executable) == 1 then
        table.insert(modes, executable)
      else
        report(file, executable, "skipped (missing executable)")
      end
    end
    for _, mode in ipairs(modes) do
      if mode == "treesitter" and not run([[
        local lang = vim.treesitter.language.get_lang(vim.bo.filetype)
        if not lang or not vim.treesitter.language.add(lang) then return false end
        if not vim.treesitter.query.get(lang, "highlights") then return false end
        vim.treesitter.start()
        vim.treesitter.get_parser():parse(true)
        return true
      ]]) then
        if verify then error(file .. ": missing Tree-sitter parser or highlights query") end
        report(file, "treesitter skipped (missing parser or query)")
        break
      end
      local server
      local trials = { "current" }
      if mode == "treesitter" then
        vim.list_extend(trials, { "previous", "@variable.parameter", "@constant.macro", "@operator" })
      elseif mode ~= "basic" then
        server = start_server(mode)
        vim.list_extend(trials, { "previous-lsp", "@operator" })
      end
      if mode ~= "basic" and (language == "tsx" or language == "html") then table.insert(trials, "previous-tags") end
      if mode == "treesitter" and (language == "md" or language == "html") then table.insert(trials, "previous-markup") end
      for _, side in ipairs({ "sun", "moon" }) do
        for _, trial in ipairs(trials) do
          run([[
            local side, trial = ...
            vim.cmd.colorscheme("alola-" .. side)
            if trial == "previous" or trial == "previous-tags" then
              vim.api.nvim_set_hl(0, "@tag", { link = "Tag" })
              vim.api.nvim_set_hl(0, "@tag.builtin", { link = "Special" })
              vim.api.nvim_set_hl(0, "@tag.delimiter", { link = "@tag" })
              vim.api.nvim_set_hl(0, "@tag.attribute", { link = "@tag" })
              vim.api.nvim_set_hl(0, "@tag.jsx", { link = "@tag" })
              vim.api.nvim_set_hl(0, "@tag.tsx", { link = "@tag" })
              if trial == "previous" then
                vim.api.nvim_set_hl(0, "@type.builtin", { link = "Special" })
                for _, group in ipairs({ "@markup.quote", "@markup.raw", "@markup.raw.block", "@markup.list" }) do
                  vim.api.nvim_set_hl(0, group, { link = "@markup" })
                end
                vim.api.nvim_set_hl(0, "@markup.link", { link = "Underlined" })
                vim.api.nvim_set_hl(0, "@markup.link.label", { link = "@markup.link" })
                vim.api.nvim_set_hl(0, "@markup.link.url", { link = "@markup.link" })
              end
            elseif trial == "previous-markup" then
              for _, group in ipairs({ "@markup.quote", "@markup.raw", "@markup.raw.block", "@markup.list" }) do
                vim.api.nvim_set_hl(0, group, { link = "@markup" })
              end
              vim.api.nvim_set_hl(0, "@markup.link", { link = "Underlined" })
              vim.api.nvim_set_hl(0, "@markup.link.label", { link = "@markup.link" })
              vim.api.nvim_set_hl(0, "@markup.link.url", { link = "@markup.link" })
            elseif trial == "previous-lsp" then
              vim.api.nvim_set_hl(0, "@lsp.type.parameter", { link = "Number" })
              vim.api.nvim_set_hl(0, "@lsp.typemod.parameter.declaration", {})
              vim.api.nvim_set_hl(0, "@lsp.typemod.parameter.definition", {})
              vim.api.nvim_set_hl(0, "@lsp.type.keyword", { link = "@keyword" })
              vim.api.nvim_set_hl(0, "@lsp.type.macro", { link = "@constant.macro" })
            elseif trial ~= "current" then
              local link = trial == "@constant.macro" and "Keyword" or "Identifier"
              vim.api.nvim_set_hl(0, trial, { link = link })
            end
            vim.cmd("redraw!")
          ]], side, trial)
          request("nvim_command", "redraw!")
          report(file, mode, side, trial, count(lines, palettes[side]))
          if verify and mode == "treesitter" and trial == "current" then
            check_cells(lines, palettes[side], language, file, side)
          end
        end
      end
      if server then run("vim.lsp.get_client_by_id(...):stop()", server) end
    end
  end
end

local ok, err = pcall(study)
input:close()
output:close()
child:close()
if not ok then error(err) end
