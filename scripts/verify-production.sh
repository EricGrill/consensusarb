#!/bin/sh
# Usage: verify-production.sh <full commit sha>
# Waits until $SITE_URL serves that commit over HTTPS, then checks the pages, that
# write endpoints refuse, and the www redirect. Exits non-zero if any check fails
# before VERIFY_TIMEOUT seconds.
set -eu
want="${1:?commit sha required}"
site="${SITE_URL:-https://consensusarb.com}"
timeout="${VERIFY_TIMEOUT:-900}"
www="$(printf '%s' "$site" | sed 's#^https://#https://www.#')"
deadline=$(( $(date +%s) + timeout ))

while :; do
  got="$(curl -fsS --max-time 15 --proto '=https' "$site/version.json?ts=$(date +%s)" 2>/dev/null \
    | sed -n 's/.*"commit":"\([a-f0-9]\{40\}\)".*/\1/p' || true)"
  [ "$got" = "$want" ] && break
  if [ "$(date +%s)" -ge "$deadline" ]; then
    echo "FAIL: $site/version.json serves '${got:-nothing}', want $want" >&2
    exit 1
  fi
  echo "waiting: $site/version.json serves '${got:-nothing}'"
  sleep 15
done
echo "ok: $site/version.json = $want"

for path in / /events /scanner /portfolio /settings; do
  code="$(curl -sS -o /tmp/page.html -w '%{http_code}' --max-time 15 "$site$path")"
  [ "$code" = 200 ] || { echo "FAIL: $site$path returned $code" >&2; exit 1; }
  grep -q '<title>[^<]*Consensusarb' /tmp/page.html || { echo "FAIL: $site$path is not a Consensusarb page" >&2; exit 1; }
  grep -q 'Preview with simulated data' /tmp/page.html || { echo "FAIL: $site$path lacks the simulated-data notice" >&2; exit 1; }
  echo "ok: $site$path 200"
done

code="$(curl -sS -o /dev/null -w '%{http_code}' --max-time 15 "$site/api/signals")"
[ "$code" = 200 ] || { echo "FAIL: $site/api/signals returned $code" >&2; exit 1; }
echo "ok: /api/signals 200"

code="$(curl -sS -o /dev/null -w '%{http_code}' --max-time 15 -X POST -H 'content-type: application/json' -d '{}' "$site/api/portfolio/trade")"
[ "$code" = 403 ] || { echo "FAIL: POST /api/portfolio/trade returned $code, want 403 (read-only)" >&2; exit 1; }
echo "ok: POST /api/portfolio/trade refused (403)"

loc="$(curl -sS -o /dev/null -w '%{http_code} %{redirect_url}' --max-time 15 "$www/")"
case "$loc" in
  "308 $site/"|"301 $site/") echo "ok: $www/ -> $loc" ;;
  *) echo "FAIL: $www/ gave '$loc', want a permanent redirect to $site/" >&2; exit 1 ;;
esac
