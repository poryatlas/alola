#!/usr/bin/env bash
# Linux x86-64. Run from the repository root. Nothing is installed in Neovim.
set -euo pipefail
if [[ $(uname -sm) != "Linux x86_64" || $# != 0 ]]; then
  echo "Run bash scripts/check-reading.sh on x86-64 Linux" >&2
  exit 2
fi

work=$(mktemp -d)
if [[ $work != /* ]]; then work="$PWD/$work"; fi
trap 'rm -rf -- "$work"' EXIT
export TMPDIR="$work"
# A shell launched from Neovim can inherit a different version's runtime.
unset VIM VIMRUNTIME
export XDG_CONFIG_HOME="$work/config" XDG_DATA_HOME="$work/data" XDG_STATE_HOME="$work/state" XDG_CACHE_HOME="$work/cache"
runtime="$work/runtime"
mkdir -p "$runtime"/{parser,queries}
# Keep the embedded UI's synchronous redraws off network-mounted checkouts.
mkdir -p "$work/checkout/scripts"
cp -R colors lua palette examples "$work/checkout/"
cp scripts/{read,test}-neovim.lua "$work/checkout/scripts/"
cd "$work/checkout"

fetch() {
  local url=$1 sha=$2 dest="$work/$3"
  echo "Preparing $3"
  curl -fsSL --retry 3 --max-time 120 "$url" -o "$work/archive.tar.gz"
  echo "$sha  $work/archive.tar.gz" | sha256sum --check --status || {
    echo "Checksum mismatch for $3" >&2
    exit 1
  }
  mkdir "$dest"
  tar -xzf "$work/archive.tar.gz" --strip-components=1 -C "$dest"
}

# Use the matching nvim-treesitter queries and parser sources. Resolve tags to commits.
source_archive() {
  fetch "https://codeload.github.com/$2/tar.gz/$3" "$4" "$1"
}
source_archive queries nvim-treesitter/nvim-treesitter a8431a648b04037e054facbc59e6f16d352aebc8 5fc63d8a41ba278559e1269970e290812856f7541e3fa2d5b7f576d0fdfeedc2
source_archive cpp tree-sitter/tree-sitter-cpp 70095df84e82f9d022ed884aaf6d002dca0cc11d d1e4104a5b93402e728c551a3c04014b3d3a6639dbf9920d22c9439c71da3fec
source_archive go stefanvanburen/tree-sitter-go cdcf601f23c1101bd614b7cd2077ca4801a4ff65 a2ed347bc806f8ea41ea873f36c609dc1ffa9e7508503b2ef437fbcfda446923
source_archive python tree-sitter/tree-sitter-python 293fdc02038ee2bf0e2e206711b69c90ac0d413f b74d8ba6730535354175436208fe1452fd464f235263959ca40b8bf32cb23dc6
source_archive ts tree-sitter/tree-sitter-typescript 75b3874edb2dc714fb1fd77a32013d0f8699989f 96ce4d1b513767d414bcca408efd9b49879162cceecdbed79a88e8ad2184f385
source_archive html tree-sitter/tree-sitter-html 73a3947324f6efddf9e17c0ea58d454843590cc0 892f6b732e08bcb90918a985fdee58d6a0fd7a90326af601a2536a5d477583fa
source_archive toml tree-sitter-grammars/tree-sitter-toml 3aed5691e5643ab85f524a36a3f9c825d3c89a4f 657164a8636864ee9b18bb7ef0d55a2d01d7686ba4304751d65471a94ef27f0e
source_archive rust tree-sitter/tree-sitter-rust 77a3747266f4d621d0757825e6b11edcbf991ca5 dee82ddfd01bfc3a8ed201cc03b56448107d3217a4b3a7a8fc7fa6bc32b2405b

languages=(cpp go python typescript tsx html toml rust)
for lang in "${languages[@]}" ecma jsx html_tags; do
  cp -R "$work/queries/runtime/queries/$lang" "$runtime/queries/"
done
for lang in "${languages[@]}"; do
  src="$work/$lang/src"
  if [[ $lang == tsx || $lang == typescript ]]; then src="$work/ts/$lang/src"; fi
  cc -fPIC -shared -I "$src" "$src"/*.c -o "$runtime/parser/$lang.so"
done

# Cross-version equality alone would also accept three incomplete reports.
for file in examples/theme.lua examples/reading/*; do
  printf '%s sun\n%s moon\n' "$file" "$file"
done | sort > "$work/expected"

check_version() {
  local version=$1
  fetch "https://github.com/neovim/neovim/releases/download/v$version/nvim-linux-x86_64.tar.gz" "$2" "nvim-$version"
  local nvim="$work/nvim-$version/bin/nvim"
  "$nvim" --clean -i NONE -n -l scripts/test-neovim.lua
  "$nvim" --clean -i NONE -n -l scripts/read-neovim.lua "$runtime" --verify > "$work/$version.txt"
  awk '$2 == "treesitter" && $4 == "current" { print $1, $3 }' "$work/$version.txt" | sort > "$work/observed"
  diff -u "$work/expected" "$work/observed"
  if [[ $version == 0.12.0 ]]; then
    awk 'NR == 1 || ($2 == "treesitter" && $4 == "current")' "$work/$version.txt"
  else
    diff -u "$work/0.12.0.txt" "$work/$version.txt"
  fi
}
check_version 0.12.0 160b69125defb16e60b283b69be112fd4850d67ac8f9a752328c20ad43ec34af
check_version 0.12.7 bb488a65a18b75c4bf35f128ac91b962eab845ba0e89685f33609b70f6090a12
check_version 0.13.0 c5729f72f4e1928b5a986237f6b9e0751471724734389c3d6110dab857a805a0
echo "Neovim reading checks passed on all three versions"
