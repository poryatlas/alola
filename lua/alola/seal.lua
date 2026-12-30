local schemes = { alola = true, ["alola-sun"] = true, ["alola-moon"] = true }

local function enabled()
  return vim.g.alola_seal == true or vim.g.alola_seal == 1
end

-- Decorate only the native filename. Keep Neovim's flags, progress and ruler.
return function()
  if not enabled() then return end
  local stock = vim.api.nvim_get_option_info2("statusline", {}).default
  if vim.go.statusline ~= stock then return end
  local first, last = stock:find("%<%f", 1, true)
  if not first then return end

  -- The expression runs in the window being drawn, including after a resize.
  local label = " %#AlolaFilename#%<%f%*"
    .. "%( %#AlolaSeal#%{winwidth(0)>=48 && &buftype=='' && strdisplaywidth(&filetype)<=8 ? toupper(&filetype) : ''}%*%)"
  local decorated = stock:sub(1, first - 1) .. label .. stock:sub(last + 1) .. " "
  vim.go.statusline = decorated

  -- A failed load can fire ColorScheme with the requested name while the
  -- previous scheme stays active. Check the actual owner before restoring.
  vim.api.nvim_create_autocmd("ColorScheme", {
    group = vim.api.nvim_create_augroup("AlolaSeal", { clear = true }),
    desc = "Restore the native status line when leaving Alola",
    callback = function()
      if vim.go.statusline ~= decorated then return true end
      if enabled() and schemes[vim.g.colors_name] then return end
      vim.go.statusline = stock
      return true
    end,
  })
end
