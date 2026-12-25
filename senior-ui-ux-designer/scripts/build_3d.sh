#!/usr/bin/env bash
# Rebuild assets/studio/scene3d.js after changing scene3d.src.js. Needs npm.
#   bash scripts/build_3d.sh [three-version]
set -eu
here="$(cd "$(dirname "$0")/.." && pwd)/assets/studio"
tmp="$(mktemp -d)"; cd "$tmp"; npm init -y >/dev/null
npm i "three@${1:-0.188.0}" esbuild@0.28.2 --silent
cp "$here/scene3d.src.js" in.js
npx esbuild in.js --bundle --minify --format=iife --target=es2020 --legal-comments=none --outfile=out.js --log-level=warning
{ echo "/* Built from scene3d.src.js with Three.js ${1:-0.188.0}, MIT licence, copyright 2010-2026 three.js authors. */"; cat out.js; } > "$here/scene3d.js"
rm -rf "$tmp"; ls -la "$here/scene3d.js"
