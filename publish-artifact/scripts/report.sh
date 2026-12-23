#!/usr/bin/env bash
# report.sh — run optional check-report.js gate, upload standalone HTML / media artifact, and print public URL
# Usage:
#   report.sh --check <file.html> [remote-key]   # reports: run check-report.js first, refuse to upload on failure
#   report.sh <file.html> [remote-key]           # non-report pages (exports, galleries, interactive demos)
set -euo pipefail
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

CHECK=0
ARGS=()
while [[ $# -gt 0 ]]; do
  case "$1" in
    --check) CHECK=1; shift ;;
    *) ARGS+=("$1"); shift ;;
  esac
done

SRC="${ARGS[0]:?usage: report.sh [--check] <file.html|asset> [remote-key]}"
KEY="${ARGS[1]:-}"
[ -f "$SRC" ] || { echo "ERROR: not a file: $SRC" >&2; exit 1; }

EXT="${SRC##*.}"
case "$EXT" in
  md|markdown|txt)
    echo "ERROR: Plain .md/.txt uploads are not supported for reports." >&2
    echo "Author a standalone, responsive Light/Dark HTML page directly (see templates/starter.html) and pass <file.html>." >&2
    exit 2
    ;;
  html|htm)
    [ -z "$KEY" ] && KEY="reports/$(basename "$SRC")"
    ;;
  *)
    [ -z "$KEY" ] && KEY="artifacts/$(basename "$SRC")"
    ;;
esac

if [[ "$CHECK" -eq 1 ]]; then
  # stdout carries only the link, so the check report goes to stderr
  node "$DIR/check-report.js" "$SRC" >&2 || { echo "ERROR: check-report did not pass; nothing was uploaded" >&2; exit 4; }
fi

"$DIR/publish.sh" "$SRC" "$KEY"
