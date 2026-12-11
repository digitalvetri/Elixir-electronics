#!/usr/bin/env bash
# Turns out/ (from `pnpm export`) into preview/, a copy that works on static
# hosts which reserve paths starting with an underscore: the _next asset folder
# becomes assets/, the __next.*.txt prefetch files become nx.*.txt, and the
# client runtime is patched to match.
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf preview && cp -r out preview && cd preview
rm -rf _not-found
rm -f _next/static/*/_buildManifest.js _next/static/*/_ssgManifest.js _next/static/*/_clientMiddlewareManifest.js
find _next/static -type d -empty -delete
mv _next assets
find . -name '__next.*.txt' | while read -r f; do mv "$f" "$(dirname "$f")/nx.${f##*/__next.}"; done
grep -rlZ '/_next/' --include='*.html' --include='*.js' --include='*.txt' --include='*.css' . \
  | xargs -0 sed -i 's|/_next/|/assets/|g'
grep -rlZ '`__next${' --include='*.js' . | xargs -0 sed -i 's|`__next${|`nx${|g'
echo "preview/: $(find . -type f | wc -l) files, $(du -sh . | cut -f1)"
find . -name '_*' -o -name '__next*' | sed 's/^/LEFTOVER: /'
