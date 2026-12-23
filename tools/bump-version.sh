#!/bin/sh
# Utilisation : tools/bump-version.sh 2.3
# Inscrit la nouvelle version dans version.js et dans la référence à version.js de chaque page,
# pour que les navigateurs ne restent pas bloqués sur une ancienne copie.
set -e
[ -n "$1" ] || { echo "utilisation : $0 <version>"; exit 1; }
cd "$(dirname "$0")/.."
sed -i "s/SITE_VERSION = '[^']*'/SITE_VERSION = '$1'/" version.js
find . -name '*.html' -not -path './.git/*' | while read -r f; do
  sed -i -E "s#(src=\"(\.\./\.\./)?version\.js)(\?v=[^\"]*)?\"#\1?v=$1\"#" "$f"
done
grep -rn "version.js" --include='*.html' . | sed 's/^/  /'
