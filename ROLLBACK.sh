#!/usr/bin/env bash
set -eu
target=${1:?usage: ROLLBACK.sh path/to/geo-entry-copy.html}
here=$(cd -- "$(dirname -- "$0")" && pwd)
test -f "$target" && test ! -L "$target"
base=$(sha256sum "$here/geo-v1.html" | cut -d' ' -f1)
current=$(sha256sum "$target" | cut -d' ' -f1)
test "$base" = "45af2cf86497e1dd64601dfa95467d6cd86c44e1edd8a9f3cadf369acf282364"
case "$current" in 5d46696da5fa37eaa0bc7bcee5d844541eb0e9a5b2a7cf8598efee108511e45d|45af2cf86497e1dd64601dfa95467d6cd86c44e1edd8a9f3cadf369acf282364) ;; *) echo 'Unexpected geo entry checksum' >&2; exit 2;; esac
cp -- "$here/geo-v1.html" "$target"
cmp -- "$here/geo-v1.html" "$target"
echo 'Restored original geographic view'
