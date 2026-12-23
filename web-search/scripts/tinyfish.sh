#!/usr/bin/env bash
# TinyFish free Search + Fetch wrapper
# Usage:
#   tinyfish.sh search "query here"
#   tinyfish.sh fetch <url> [more urls...]
# Key lookup order: $TINYFISH_API_KEY env var -> $TINYFISH_KEY_FILE -> ~/.config/tinyfish/key (0600)
# Free tier: 30 search/min, 150 fetch URLs/min.

set -euo pipefail
KEY_FILE="${TINYFISH_KEY_FILE:-$HOME/.config/tinyfish/key}"
cmd="${1:-}"
shift || true

case "$cmd" in
  search)
    Q="${1:?usage: tinyfish.sh search <query>}"
    ;;
  fetch)
    [ $# -ge 1 ] || { echo "usage: tinyfish.sh fetch <url> [more...]" >&2; exit 1; }
    ;;
  *)
    echo "usage: tinyfish.sh search <query> | fetch <url> [more...]" >&2
    exit 1
    ;;
esac

KEY="${TINYFISH_API_KEY:-}"
if [[ -z "$KEY" ]]; then
  [ -f "$KEY_FILE" ] || { echo "ERROR: set TINYFISH_API_KEY or store your key at $KEY_FILE" >&2; exit 1; }
  KEY=$(<"$KEY_FILE")
fi
KEY="${KEY//$'\r'/}"
KEY="${KEY//$'\n'/}"

case "$cmd" in
  search)
    curl -sG "https://api.search.tinyfish.ai/" -H "X-API-Key: $KEY" \
      --data-urlencode "query=$Q" --max-time 30
    ;;
  fetch)
    URLS=$(python3 -c "import json,sys;print(json.dumps({'urls':sys.argv[1:]}))" "$@")
    curl -s -X POST "https://api.fetch.tinyfish.ai/" -H "X-API-Key: $KEY" \
      -H "Content-Type: application/json" -d "$URLS" --max-time 60
    ;;
esac
