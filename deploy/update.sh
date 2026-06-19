#!/usr/bin/env bash
# WayCup Earth — deploy latest code from git
# Run from repo root: bash deploy/update.sh
set -e

REPO_DIR="/root/earth_portal_waycupchai"
VENV_DIR="$REPO_DIR/venv"

echo "==> Pulling latest code..."
cd "$REPO_DIR"
git pull --ff-only

echo "==> Updating Python packages..."
"$VENV_DIR/bin/pip" install -q --upgrade -r backend/requirements.txt

echo "==> Restarting backend..."
systemctl restart waycup-earth
sleep 3

if systemctl is-active --quiet waycup-earth; then
  echo "✅ Backend running."
  curl -sf http://127.0.0.1:8001/api/health && echo " /api/health OK"
else
  echo "❌ Backend failed — check logs: journalctl -u waycup-earth -n 50"
  exit 1
fi

echo "==> Rebuilding frontend..."
cd "$REPO_DIR/frontend"
npm install --silent
npm run build

echo "==> Reloading nginx..."
nginx -t && systemctl reload nginx

echo "✅ Update deployed."
