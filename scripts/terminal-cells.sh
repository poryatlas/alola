#!/bin/sh
# One-shot SGR probe. No palette changes or terminal queries.
printf 'Alola / 日月   default text and background\n'
for code in 40 41 42 43 44 45 46 47 100 101 102 103 104 105 106 107; do
  printf '\033[%sm   \033[0m' "$code"
done
printf '\n'
for code in 30 31 32 33 34 35 36 37 90 91 92 93 94 95 96 97; do
  printf '\033[%sm%s\033[0m ' "$code" "$code"
done
printf '\n\033[31mred\033[0m \033[1;31mbold\033[0m \033[91mbright\033[0m \033[38;5;1mindex 1\033[0m\n'
printf 'normal 1/11   dim \033[2m1/11\033[0m   normal 1/11\n'
printf '\033[38;5;24m24\033[0m \033[38;2;20;92;150mSun RGB\033[0m \033[38;5;117m117\033[0m \033[38;2;152;206;253mMoon RGB\033[0m\n'
printf '\033[34mspec.lua:3\033[0m  \033[31m- dark\033[0m  \033[32m+ background\033[0m  [ok] 浅色模式\n'
false || printf '[!] exit %s  default text after reset\n' "$?"
