#!/usr/bin/env bash
# publish-artifact: upload a file to Cloudflare R2 (via rclone) and print its public URL
set -euo pipefail

ENV_FILE="${R2_UPLOAD_ENV_FILE:-$HOME/.config/r2-upload/env}"
if [[ -f "$ENV_FILE" ]]; then
  # shellcheck disable=SC1090
  source "$ENV_FILE"
fi

: "${R2_ACCOUNT_ID:?missing R2_ACCOUNT_ID (export env vars or create $ENV_FILE; see SKILL.md)}"
: "${R2_ACCESS_KEY_ID:?missing R2_ACCESS_KEY_ID}"
: "${R2_SECRET_ACCESS_KEY:?missing R2_SECRET_ACCESS_KEY}"
: "${R2_BUCKET:?missing R2_BUCKET}"
: "${R2_PUBLIC_BASE:?missing R2_PUBLIC_BASE}"

R2_PUBLIC_BASE="${R2_PUBLIC_BASE%/}"

FILE="${1:?usage: publish.sh <file> [remote-key]}"
KEY="${2:-$(basename "$FILE")}"
[ -f "$FILE" ] || { echo "ERROR: not a file: $FILE" >&2; exit 1; }

# rclone env-based remote (no conf file, always fresh credentials)
export RCLONE_CONFIG_R2_TYPE=s3
export RCLONE_CONFIG_R2_PROVIDER=Cloudflare
export RCLONE_CONFIG_R2_ACCESS_KEY_ID="$R2_ACCESS_KEY_ID"
export RCLONE_CONFIG_R2_SECRET_ACCESS_KEY="$R2_SECRET_ACCESS_KEY"
export RCLONE_CONFIG_R2_ENDPOINT="https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com"
export RCLONE_CONFIG_R2_REGION=auto

rclone copyto "$FILE" "r2:${R2_BUCKET}/${KEY}" --no-check-dest
echo "${R2_PUBLIC_BASE}/${KEY}"
