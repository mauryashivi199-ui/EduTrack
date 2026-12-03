#!/usr/bin/env bash
set -euo pipefail

HEALTH_URL="${1:?Usage: health-check.sh <url>}"
MAX_RETRIES="${MAX_RETRIES:-12}"
SLEEP_SECONDS="${SLEEP_SECONDS:-5}"

echo "[health-check] Probing ${HEALTH_URL}"

for i in $(seq 1 "${MAX_RETRIES}"); do
  STATUS_CODE=$(curl -s -o /dev/null -w "%{http_code}" "${HEALTH_URL}" || echo "000")
  if [ "${STATUS_CODE}" = "200" ]; then
    echo "[health-check] Passed (HTTP 200) on attempt ${i}"
    exit 0
  fi
  echo "[health-check] Attempt ${i}/${MAX_RETRIES} returned HTTP ${STATUS_CODE}; retrying in ${SLEEP_SECONDS}s..."
  sleep "${SLEEP_SECONDS}"
done

echo "[health-check] Failed after ${MAX_RETRIES} attempts"
exit 1
