#!/usr/bin/env bash
# Read-only check of chat usage on the Lager API server.
# Usage: scripts/chat-usage.sh [days]   (default 7)
# Override target with CHAT_USAGE_SSH and CHAT_USAGE_DIR.
set -euo pipefail

SSH_TARGET="${CHAT_USAGE_SSH:-efo@emilfolino.se}"
REMOTE_DIR="${CHAT_USAGE_DIR:-~/git/order_api}"
DAYS="${1:-7}"

[[ "$DAYS" =~ ^[0-9]+$ ]] || { echo "days must be a number" >&2; exit 1; }

ssh -o BatchMode=yes "$SSH_TARGET" "cd $REMOTE_DIR && DB=v2/db/orders.sqlite
echo '== Per day (last $DAYS days) =='
sqlite3 -readonly -header -column \$DB \"
  SELECT day, COUNT(*) AS keys, SUM(requests) AS requests, SUM(tokens) AS tokens,
         MAX(tokens) AS max_key_tokens, MAX(requests) AS max_key_requests
  FROM chat_usage GROUP BY day ORDER BY day DESC LIMIT $DAYS;\"
echo
echo '== Top keys today (key shortened) =='
sqlite3 -readonly -header -column \$DB \"
  SELECT substr(apiKey, 1, 6) || '...' AS key, requests, tokens
  FROM chat_usage WHERE day = date('now') ORDER BY tokens DESC LIMIT 10;\"
echo
echo '== Limits (.env, defaults if unset) =='
for v in CHAT_ENABLED CHAT_PER_MINUTE CHAT_PER_DAY CHAT_TOKENS_PER_DAY CHAT_GLOBAL_TOKENS_PER_DAY; do
  val=\$(grep -E \"^\$v=\" .env | cut -d= -f2- | tr -d '\"' || true)
  echo \"\$v=\${val:-<default>}\"
done
"
