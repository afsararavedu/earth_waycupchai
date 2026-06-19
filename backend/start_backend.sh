#!/usr/bin/env bash
# WayCup Earth — backend startup script
# Run from the repo root: bash backend/start_backend.sh
set -e

cd "$(dirname "$0")"

if [ -f .env ]; then
  export $(grep -v '^#' .env | xargs)
fi

exec uvicorn api.server:app \
  --host "${FASTAPI_HOST:-0.0.0.0}" \
  --port "${FASTAPI_PORT:-8001}" \
  --workers 1 \
  --log-level info
