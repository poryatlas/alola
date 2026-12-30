-- Follow the editor background
local function theme(bg)
  if bg == "dark" then
    return "alola-moon"
  end
  return "alola-sun"
end

local name = theme(vim.o.background)
return name
