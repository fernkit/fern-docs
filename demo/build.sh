#!/bin/bash
# Builds the Fern programs on the site into public/demo.
# Needs Emscripten and a checkout of https://github.com/fernkit/fern
# Usage: demo/build.sh /path/to/fern
set -euo pipefail

FERN="${1:?Usage: demo/build.sh /path/to/fern}/src/cpp"
HERE="$(cd "$(dirname "$0")" && pwd)"
OUT="$HERE/../public/demo"
mkdir -p "$OUT"

SOURCES=()
while IFS= read -r file; do SOURCES+=("$file"); done \
    < <(find "$FERN/src" -name '*.cpp' ! -name 'linux_renderer.cpp' | sort)

builds=()
for demo in forest main widgets examples; do
    emcc -std=c++17 -O2 \
        -s ALLOW_MEMORY_GROWTH=1 \
        -s EXPORTED_RUNTIME_METHODS=ccall,cwrap \
        -I "$FERN/include" \
        --shell-file "$HERE/$demo.html" \
        "$HERE/$demo.cpp" "${SOURCES[@]}" \
        -o "$OUT/$demo.html" &
    builds+=($!)
done
for build in "${builds[@]}"; do wait "$build"; done
cp "$HERE/page.js" "$OUT/page.js"
