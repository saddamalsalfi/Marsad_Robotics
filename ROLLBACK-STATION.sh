#!/usr/bin/env bash
set -eu
target=${1:?usage: ROLLBACK.sh path/to/entry-copy.html}
here=$(cd -- "$(dirname -- "$0")" && pwd)
test -f "$target" && test ! -L "$target"
base=$(sha256sum "$here/tower-v9.html" | cut -d' ' -f1)
current=$(sha256sum "$target" | cut -d' ' -f1)
test "$base" = "95e83bf465217709ee16347c0ed1678de25ddba16964f03528e486c72aafefeb"
case "$current" in d48febc90c47c645d696a04e4ae6cf2cf714308c9c568f93949ee3014a58f12f|95e83bf465217709ee16347c0ed1678de25ddba16964f03528e486c72aafefeb) ;; *) echo 'Unexpected entry checksum' >&2; exit 2;; esac
cp -- "$here/tower-v9.html" "$target"
cmp -- "$here/tower-v9.html" "$target"
echo 'Restored remote-drive station entry'
