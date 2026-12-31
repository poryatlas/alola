-- One-run preview from this checkout. See docs/TERMINAL.md.
local wezterm = require("wezterm")
local appearance = wezterm.gui and wezterm.gui.get_appearance() or "Dark"

return {
  color_scheme_dirs = { wezterm.config_dir .. "/../ports/terminal/wezterm" },
  color_scheme = appearance:find("Light") and "Alola Sun" or "Alola Moon",
}
