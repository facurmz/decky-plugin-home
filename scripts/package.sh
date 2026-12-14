#!/bin/sh
set -eu

output="$(pwd)/out/no-family-library.zip"
stage="$(mktemp -d)"
trap 'rm -rf "$stage"' EXIT

mkdir -p out "$stage/no-family-library/dist"
cp plugin.json package.json "$stage/no-family-library/"
cp dist/index.js dist/index.js.map "$stage/no-family-library/dist/"
(cd "$stage" && zip -q -r no-family-library.zip no-family-library)
mv "$stage/no-family-library.zip" "$output"
printf '%s\n' "$output"
