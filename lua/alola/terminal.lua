local api = vim.api
local schemes = { alola = true, ["alola-sun"] = true, ["alola-moon"] = true }

local claimed_bufs = {}
local owned_wins = {}
local known_wins = {}
local last_win = nil

local function copy_owned(owned)
  return {
    side = owned.side,
    buf = owned.buf,
    normal = owned.normal,
    nc = owned.nc,
  }
end

local function enabled()
  return (vim.g.alola_terminal == true or vim.g.alola_terminal == 1)
    and schemes[vim.g.colors_name] == true
end

local function resolve_side()
  local name = vim.g.colors_name
  if name == "alola-sun" then return "sun" end
  if name == "alola-moon" then return "moon" end
  if name == "alola" then
    return vim.o.background == "light" and "sun" or "moon"
  end
  return nil
end

local function group_for(side)
  return side == "sun" and "AlolaTerminalSun" or "AlolaTerminalMoon"
end

local function split_winhl(str)
  local list = {}
  if type(str) ~= "string" or str == "" then return list end
  for item in str:gmatch("[^,]+") do
    local trimmed = vim.trim(item)
    if trimmed ~= "" then
      list[#list + 1] = trimmed
    end
  end
  return list
end

local function entry_lhs(item)
  return item:match("^([^:]+):")
end

local function has_owned_entries(win, rec)
  if not rec or not api.nvim_win_is_valid(win) then return false end
  for _, item in ipairs(split_winhl(vim.wo[win].winhighlight)) do
    if item == rec.normal or item == rec.nc then
      return true
    end
  end
  return false
end

local function strip_owned_entries(win, owned, use_noautocmd)
  if not owned or not api.nvim_win_is_valid(win) then return end
  local items = split_winhl(vim.wo[win].winhighlight)
  local kept = {}
  local changed = false
  for _, item in ipairs(items) do
    if item == owned.normal or item == owned.nc then
      changed = true
    else
      kept[#kept + 1] = item
    end
  end
  if changed then
    local val = table.concat(kept, ",")
    if use_noautocmd then
      api.nvim_win_call(win, function()
        pcall(vim.cmd, "noautocmd setlocal winhighlight=" .. vim.fn.escape(val, ' \t\\|"'))
      end)
    else
      vim.wo[win][0].winhighlight = val
    end
  end
end

local function remove_owned(win)
  local owned = owned_wins[win]
  if not owned then return end
  owned_wins[win] = nil
  strip_owned_entries(win, owned, false)
end

local function inherited_owner(win)
  if not api.nvim_win_is_valid(win) then return nil end
  local buf = api.nvim_win_get_buf(win)
  if claimed_bufs[buf] == nil then return nil end

  local src = (last_win and last_win ~= win and api.nvim_win_is_valid(last_win)) and last_win or nil
  if not src then
    local p = vim.fn.win_getid(vim.fn.winnr("#"))
    if p > 0 and p ~= win and api.nvim_win_is_valid(p) then
      src = p
    end
  end

  local win_hl = vim.wo[win].winhighlight
  if src and api.nvim_win_get_buf(src) == buf then
    local src_owned = owned_wins[src]
    if src_owned and src_owned.buf == buf and has_owned_entries(win, src_owned) then
      return src_owned
    elseif vim.wo[src].winhighlight == win_hl then
      return nil
    end
  end

  for other, other_owned in pairs(owned_wins) do
    if other ~= win
      and api.nvim_win_is_valid(other)
      and other_owned.buf == buf
      and vim.wo[other].winhighlight == win_hl
      and has_owned_entries(win, other_owned)
    then
      return other_owned
    end
  end

  return nil
end

local function scrub_buf_wi_opt(win, old_buf, old_owned)
  if not old_owned or not api.nvim_win_is_valid(win) or not api.nvim_buf_is_valid(old_buf) then
    return
  end
  local cur_buf = api.nvim_win_get_buf(win)
  if cur_buf == old_buf then
    owned_wins[win] = nil
    strip_owned_entries(win, old_owned, true)
    return
  end
  api.nvim_win_call(win, function()
    local orig_bh = vim.bo[cur_buf].bufhidden
    if orig_bh ~= "hide" then
      pcall(vim.cmd, "noautocmd setlocal bufhidden=hide")
    end
    local ok_sw = pcall(vim.cmd, "noautocmd keepalt keepjumps silent " .. old_buf .. "buffer")
    if ok_sw and api.nvim_win_get_buf(win) == old_buf then
      strip_owned_entries(win, old_owned, true)
    end
    if api.nvim_buf_is_valid(cur_buf) then
      if api.nvim_win_get_buf(win) ~= cur_buf then
        pcall(vim.cmd, "noautocmd keepalt keepjumps silent " .. cur_buf .. "buffer")
      end
      if orig_bh ~= "hide" then
        pcall(vim.cmd, "noautocmd setlocal bufhidden=" .. orig_bh)
      end
    end
  end)
end

local function has_custom_hl_ns(win)
  local ns = api.nvim_get_hl_ns({ winid = win })
  if ns <= 0 then return false end
  local orig = vim.wo[win].winhighlight
  if orig == "" then return true end
  local is_custom = true
  api.nvim_win_call(win, function()
    local cleared = pcall(vim.cmd, "noautocmd setlocal winhighlight=")
    if cleared then
      is_custom = api.nvim_get_hl_ns({ winid = win }) > 0
    end
    pcall(vim.cmd, "noautocmd setlocal winhighlight=" .. vim.fn.escape(orig, ' \t\\|"'))
  end)
  return is_custom
end

local function reconcile_win(win)
  if not api.nvim_win_is_valid(win) then
    owned_wins[win] = nil
    return
  end
  local buf = api.nvim_win_get_buf(win)
  local side = claimed_bufs[buf]
  if not side then
    remove_owned(win)
    return
  end
  -- Custom window highlight namespaces own their surface; skip without clobbering.
  if has_custom_hl_ns(win) then
    remove_owned(win)
    return
  end
  local owned = owned_wins[win]
  if owned and owned.side ~= side then
    remove_owned(win)
    owned = nil
  end

  local group = group_for(side)
  local want_normal = "Normal:" .. group
  local want_nc = "NormalNC:" .. group
  local items = split_winhl(vim.wo[win].winhighlight)
  local has_normal = false
  local has_nc = false
  for _, item in ipairs(items) do
    local lhs = entry_lhs(item)
    local lhs_lower = lhs and lhs:lower() or nil
    if lhs_lower == "normal" then
      if owned and owned.side == side and item == owned.normal then
        has_normal = true
      else
        return
      end
    elseif lhs_lower == "normalnc" then
      if owned and owned.side == side and item == owned.nc then
        has_nc = true
      else
        return
      end
    end
  end

  if not has_normal then
    items[#items + 1] = want_normal
  end
  if not has_nc then
    items[#items + 1] = want_nc
  end
  if not has_normal or not has_nc then
    vim.wo[win][0].winhighlight = table.concat(items, ",")
  end
  owned_wins[win] = {
    side = side,
    buf = buf,
    normal = want_normal,
    nc = want_nc,
  }
end

local function reconcile_all()
  for _, win in ipairs(api.nvim_list_wins()) do
    reconcile_win(win)
  end
end

local function cleanup()
  local wins = {}
  for win in pairs(owned_wins) do
    wins[#wins + 1] = win
  end
  for _, win in ipairs(wins) do
    remove_owned(win)
  end
  owned_wins = {}
  claimed_bufs = {}
  known_wins = {}
  last_win = nil
  api.nvim_create_augroup("AlolaTerminal", { clear = true })
end

local function on_term_open(event)
  last_win = api.nvim_get_current_win()
  if not enabled() or not vim.o.termguicolors then return end
  local buf = event.buf
  if not api.nvim_buf_is_valid(buf) or claimed_bufs[buf] then return end

  for i = 0, 15 do
    local key = "terminal_color_" .. i
    if vim.b[buf][key] ~= nil or vim.g[key] ~= nil then
      return
    end
  end

  local side = resolve_side()
  if not side then return end
  local ok, palettes = pcall(require, "alola.terminal_palette")
  if not ok or type(palettes) ~= "table" then return end
  local slots = palettes[side]
  if type(slots) ~= "table" then return end
  for i = 0, 15 do
    local hex = slots[i]
    if type(hex) ~= "string" or not hex:match("^#%x%x%x%x%x%x$") then
      return
    end
  end

  for i = 0, 15 do
    vim.b[buf]["terminal_color_" .. i] = slots[i]
  end
  claimed_bufs[buf] = side
  for _, win in ipairs(vim.fn.win_findbuf(buf)) do
    reconcile_win(win)
  end
end

-- Opt-in embedded :terminal colors and opening surface isolation. See docs/TERMINAL.md.
return function()
  if not enabled() then
    cleanup()
    return
  end

  known_wins = {}
  for _, win in ipairs(api.nvim_list_wins()) do
    known_wins[win] = true
  end
  last_win = api.nvim_get_current_win()

  local group = api.nvim_create_augroup("AlolaTerminal", { clear = true })

  api.nvim_create_autocmd("TermOpen", {
    group = group,
    desc = "Apply Alola buffer-local ANSI slots to opted-in terminals",
    callback = on_term_open,
  })

  api.nvim_create_autocmd("WinNew", {
    group = group,
    desc = "Track or strip inherited Alola terminal winhighlight on splits",
    callback = function()
      local new_wins = {}
      for _, w in ipairs(api.nvim_list_wins()) do
        if not known_wins[w] then
          known_wins[w] = true
          new_wins[#new_wins + 1] = w
        end
      end
      if #new_wins == 0 then
        local cur = api.nvim_get_current_win()
        known_wins[cur] = true
        new_wins[1] = cur
      end

      for _, w in ipairs(new_wins) do
        local src_owned = inherited_owner(w)
        if src_owned then
          owned_wins[w] = copy_owned(src_owned)
        end
        if not enabled() then
          remove_owned(w)
        else
          reconcile_win(w)
        end
      end
    end,
  })

  api.nvim_create_autocmd("BufLeave", {
    group = group,
    desc = "Strip Alola terminal winhighlight before leaving a terminal buffer",
    callback = function(event)
      local cur = api.nvim_get_current_win()
      if owned_wins[cur] and api.nvim_win_get_buf(cur) == event.buf then
        remove_owned(cur)
      end
    end,
  })

  api.nvim_create_autocmd("BufWinEnter", {
    group = group,
    desc = "Reconcile Alola terminal winhighlight and scrub skipped-BufLeave splits",
    callback = function(event)
      local seen = {}
      local wins = {}
      local cur = api.nvim_get_current_win()
      if api.nvim_win_is_valid(cur) then
        seen[cur] = true
        wins[#wins + 1] = cur
      end
      if event.buf and api.nvim_buf_is_valid(event.buf) then
        for _, w in ipairs(vim.fn.win_findbuf(event.buf)) do
          if not seen[w] and api.nvim_win_is_valid(w) then
            seen[w] = true
            wins[#wins + 1] = w
          end
        end
      end

      for _, w in ipairs(wins) do
        if owned_wins[w] and api.nvim_win_get_buf(w) ~= owned_wins[w].buf then
          local old_owned = owned_wins[w]
          owned_wins[w] = nil
          strip_owned_entries(w, old_owned, true)
          scrub_buf_wi_opt(w, old_owned.buf, old_owned)
        end
        if not owned_wins[w] then
          local src_owned = inherited_owner(w)
          if src_owned then
            owned_wins[w] = copy_owned(src_owned)
            if not enabled() then
              remove_owned(w)
            end
          end
        end
      end

      if enabled() then
        reconcile_all()
      end
    end,
  })

  api.nvim_create_autocmd("WinLeave", {
    group = group,
    desc = "Track last active window for Alola terminal split inheritance",
    callback = function()
      last_win = api.nvim_get_current_win()
    end,
  })

  api.nvim_create_autocmd({ "WinEnter", "BufEnter" }, {
    group = group,
    desc = "Track active window and reconcile Alola terminal winhighlight",
    callback = function()
      last_win = api.nvim_get_current_win()
      if enabled() then
        reconcile_all()
      end
    end,
  })

  api.nvim_create_autocmd("WinClosed", {
    group = group,
    desc = "Clean up and drop closed windows from Alola terminal tracking",
    callback = function(event)
      local win = tonumber(event.match)
      if win then
        remove_owned(win)
        known_wins[win] = nil
        if last_win == win then
          last_win = nil
        end
      end
    end,
  })

  api.nvim_create_autocmd("BufWipeout", {
    group = group,
    desc = "Drop wiped buffers from Alola terminal tracking",
    callback = function(event)
      claimed_bufs[event.buf] = nil
    end,
  })

  -- A failed colorscheme switch can fire ColorScheme while Alola stays active.
  -- Check the actual owner before cleaning up.
  api.nvim_create_autocmd("ColorScheme", {
    group = group,
    desc = "Reconcile or clean up Alola terminal mappings on theme change",
    callback = function()
      if not enabled() then
        cleanup()
        return
      end
      reconcile_all()
    end,
  })

  reconcile_all()
end
