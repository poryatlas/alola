local M = {}

local function highlights(palette)
  for role, value in pairs(palette) do
    assert(type(value.rgb) == "string" and value.rgb:match("^#%x%x%x%x%x%x$")
      and type(value.cterm) == "number" and value.cterm >= 16 and value.cterm <= 255 and value.cterm % 1 == 0,
      "Invalid Alola color: " .. role)
  end

  local function color(fg, bg, style)
    local hl = style or {}
    if fg then
      hl.fg, hl.ctermfg = palette[fg].rgb, palette[fg].cterm
    end
    if bg then
      hl.bg, hl.ctermbg = palette[bg].rgb, palette[bg].cterm
    end
    return hl
  end

  local function curl(role)
    return { sp = palette[role].rgb, undercurl = true, cterm = { underline = true } }
  end

  local groups = {
    Normal = color("ink", "canvas"),
    NormalNC = { link = "Normal" },
    Cursor = color("canvas", "accent"),
    CursorLine = color(nil, "row"),
    CursorColumn = { link = "CursorLine" },
    CursorLineNr = color("accent", nil, { bold = true }),
    LineNr = color("muted"),
    SignColumn = { link = "LineNr" },
    NonText = color("muted"),
    Whitespace = { link = "NonText" },
    SpecialKey = { link = "NonText" },
    Conceal = { link = "NonText" },
    WinSeparator = color("line"),
    EndOfBuffer = color("panel"),
    ColorColumn = color(nil, "panel"),
    Folded = color("muted", "panel"),
    StatusLine = color("ink", "panel"),
    AlolaFilename = color("ink", "panel", { bold = true, italic = true }),
    AlolaSeal = color("paper", "seal", { bold = true }),
    StatusLineNC = color("muted", "canvas"),
    TabLine = { link = "Folded" },
    TabLineFill = { link = "StatusLineNC" },
    TabLineSel = { link = "StatusLine" },
    WinBar = { link = "StatusLine" },
    WinBarNC = { link = "StatusLineNC" },

    Visual = color("canvas", "ink"),
    VisualNOS = { link = "Visual" },
    Search = color("ink", "hit", { underline = true }),
    CurSearch = color("canvas", "accent", { bold = true, underline = true }),
    IncSearch = { link = "CurSearch" },
    MatchParen = color("accent", nil, { bold = true, underline = true }),
    QuickFixLine = color("ink", "row", { bold = true }),
    Substitute = { link = "CurSearch" },

    NormalFloat = color("ink", "panel"),
    FloatBorder = color("muted", "panel"),
    FloatTitle = color("ink", "panel", { bold = true, italic = true }),
    FloatFooter = { link = "FloatBorder" },
    Pmenu = { link = "NormalFloat" },
    PmenuMatch = color("fn", nil, { bold = true }),
    PmenuSel = color("canvas", "ink", { bold = true }),
    PmenuKindSel = { link = "PmenuSel" },
    PmenuExtraSel = { link = "PmenuSel" },
    PmenuMatchSel = color("canvas", "ink", { bold = true, underline = true }),
    PmenuSbar = color(nil, "panel"),
    PmenuThumb = color(nil, "muted"),

    Added = color("add", "plus"),
    Removed = color("remove", "minus"),
    Changed = color("number", "panel"),
    DiffAdd = { link = "Added" },
    DiffDelete = { link = "Removed" },
    DiffChange = color(nil, "panel"),
    DiffText = color("ink", "row", { bold = true, underline = true }),
    DiffTextAdd = color("add", "plus", { bold = true, underline = true }),

    Comment = color("muted"),
    Identifier = color("ink"),
    Delimiter = { link = "Identifier" },
    Operator = color("number"),
    AlolaFlow = color("flow", nil, { italic = true }),
    AlolaField = color("field"),
    Conditional = color("number", nil, { bold = true }),
    Repeat = { link = "Conditional" },
    Statement = color("keyword"),
    Keyword = { link = "Statement" },
    PreProc = { link = "Statement" },
    Function = color("fn"),
    String = color("str"),
    Character = { link = "String" },
    Constant = color("number"),
    Number = { link = "Constant" },
    Type = color("str"),
    Special = color("number"),
    Underlined = color("fn", nil, { underline = true }),
    Todo = color("keyword", nil, { bold = true }),
    Title = color("ink", nil, { bold = true, italic = true }),
    Directory = { link = "Function" },
    ModeMsg = { link = "Title" },
    MoreMsg = { link = "Function" },
    Question = { link = "Function" },
    Error = { link = "DiagnosticError" },
    ErrorMsg = { link = "DiagnosticError" },
    WarningMsg = { link = "DiagnosticWarn" },
    OkMsg = { link = "DiagnosticOk" },
    SpellBad = curl("remove"),
    SpellCap = curl("number"),
    SpellLocal = curl("fn"),
    SpellRare = curl("str"),

    ["@variable"] = { link = "Identifier" },
    -- Repeated built-in types otherwise inherit Special and compete with tests and literals.
    ["@type.builtin"] = { link = "Identifier" },
    -- Keep HTML/XML tag names in body ink with gold angle delimiters, and color custom JSX/TSX components like calls.
    ["@tag"] = { link = "Identifier" },
    ["@tag.builtin"] = { link = "Identifier" },
    ["@tag.delimiter"] = { link = "Special" },
    ["@tag.attribute"] = { link = "AlolaField" },
    ["@tag.jsx"] = { link = "Function" },
    ["@tag.tsx"] = { link = "Function" },
    -- Keep Markdown quotes, code, lists and URLs aligned with Pi instead of inheriting Special gold.
    ["@markup.quote"] = { link = "Comment" },
    ["@markup.raw"] = { link = "String" },
    ["@markup.raw.block"] = { link = "Identifier" },
    ["@markup.list"] = { link = "Keyword" },
    ["@markup.link"] = { link = "Function" },
    ["@markup.link.label"] = { link = "Underlined" },
    ["@markup.link.url"] = { link = "Comment" },
    ["@keyword.return"] = { link = "AlolaFlow" },
    ["@keyword.exception"] = { link = "AlolaFlow" },
    ["@variable.parameter"] = { link = "Number" },
    ["@variable.member"] = { link = "AlolaField" },
    ["@property"] = { link = "AlolaField" },
    ["@lsp.type.property"] = { link = "AlolaField" },
    -- A generic LSP keyword would repaint finer conditional and return captures.
    ["@lsp.type.keyword"] = {},
    ["@lsp.type.macro"] = { link = "PreProc" },
    ["@lsp.type.parameter"] = { link = "Identifier" },
    ["@lsp.typemod.parameter.declaration"] = { link = "@variable.parameter" },
    ["@lsp.typemod.parameter.definition"] = { link = "@variable.parameter" },
    ["@operator"] = { link = "Operator" },
    ["@constructor.lua"] = { link = "Delimiter" },
    ["@function"] = color("ink", nil, { bold = true, italic = true }),
    ["@function.call"] = { link = "Function" },
    ["@function.method"] = { link = "@function" },
    ["@function.method.call"] = { link = "Function" },
    ["@function.builtin"] = { link = "Function" },
    ["@keyword.function"] = { link = "Function" },
    ["@keyword.conditional"] = { link = "Conditional" },
    ["@keyword.repeat"] = { link = "Repeat" },
    ["@lsp.type.function"] = { link = "Function" },
    ["@lsp.type.method"] = { link = "Function" },
    ["@lsp.typemod.function.declaration"] = { link = "@function" },
    ["@lsp.typemod.function.definition"] = { link = "@function" },
    ["@lsp.typemod.method.declaration"] = { link = "@function" },
    ["@lsp.typemod.method.definition"] = { link = "@function" },
    DiagnosticDeprecated = { strikethrough = true },
  }

  -- Neovim links signs, floating messages and virtual text to each severity.
  for severity, role in pairs({ Error = "remove", Warn = "number", Info = "fn", Hint = "str", Ok = "add" }) do
    groups["Diagnostic" .. severity] = color(role)
    groups["DiagnosticUnderline" .. severity] = curl(role)
  end
  return groups
end

function M.load(name)
  local side = name:match("^alola%-(.+)$")
  if name == "alola" then
    side = vim.o.background == "light" and "sun" or "moon"
  end
  -- Resolve all roles before clearing the previous scheme.
  local groups = highlights(assert(require("alola.palette")[side], "Missing Alola palette"))
  vim.cmd("highlight clear")
  vim.api.nvim_set_hl(0, "Normal", groups.Normal)
  groups.Normal = nil
  for group, attributes in pairs(groups) do
    vim.api.nvim_set_hl(0, group, attributes)
  end
  vim.g.colors_name = name
  require("alola.seal")()
end

return M
