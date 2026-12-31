# Fan / 折扇

Count the **proof** in `sheets`. See the [order](prints.toml).

> 留一张试印。Keep one sheet for the proof.

- Copies requested — 3
- Extra sheets — 1

```lua
local function sheets(copies, spare)
  if copies > 12 then return 0 end
  return copies + spare
end
print(sheets(3, 1))
```
