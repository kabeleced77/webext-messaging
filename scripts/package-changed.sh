#!/usr/bin/env bash
# Prints "changed=true|false": does the built package differ from the published one?
# Usage: package-changed.sh [baseline]   (default: <name>@latest on npm)
set -euo pipefail
name=$(node -p "require('./package.json').name")
tmp=$(mktemp -d)
mkdir "$tmp/old" "$tmp/new"
npm pack "${1:-$name@latest}" --silent --pack-destination "$tmp/old" >/dev/null
npm pack --silent --ignore-scripts --pack-destination "$tmp/new" >/dev/null
for d in old new; do
  tar -xzf "$tmp/$d"/*.tgz -C "$tmp/$d"
  rm "$tmp/$d"/*.tgz
  # drop fields that do not affect consumers
  node -e '
    const fs = require("fs"), f = process.argv[1]
    const p = JSON.parse(fs.readFileSync(f))
    for (const k of ["version", "devDependencies", "scripts", "gitHead"]) delete p[k]
    const sort = v => v && typeof v === "object" && !Array.isArray(v)
      ? Object.fromEntries(Object.keys(v).sort().map(k => [k, sort(v[k])])) : v
    fs.writeFileSync(f, JSON.stringify(sort(p), null, 2))
  ' "$tmp/$d/package/package.json"
done
# diff exits with 0 (same), 1 (different) or 2 (error)
status=0
diff -r --strip-trailing-cr "$tmp/old" "$tmp/new" >&2 || status=$?
case $status in
  0) echo "changed=false" ;;
  1) echo "changed=true" ;;
  *) exit "$status" ;;
esac
