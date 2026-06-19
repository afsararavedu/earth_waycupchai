#!/usr/bin/env bash
# WayCup Earth — one-time server setup + deploy script
# Run as root on Hostinger VPS:  bash deploy/setup.sh
set -e

REPO_DIR="/root/earth_portal_waycupchai"
VENV_DIR="$REPO_DIR/venv"
SERVICE_FILE="/etc/systemd/system/waycup-earth.service"

echo "==> Installing system deps..."
apt-get update -qq
apt-get install -y --no-install-recommends python3 python3-pip python3-venv nginx certbot python3-certbot-nginx lxml-dev

echo "==> Creating Python virtual environment..."
python3 -m venv "$VENV_DIR"

echo "==> Installing Python packages..."
"$VENV_DIR/bin/pip" install --upgrade pip
"$VENV_DIR/bin/pip" install -r "$REPO_DIR/backend/requirements.txt"

echo "==> Checking .env file..."
if [ ! -f "$REPO_DIR/backend/.env" ]; then
  cp "$REPO_DIR/backend/.env.example" "$REPO_DIR/backend/.env"
  echo ""
  echo "⚠️  Created backend/.env from example. Please edit it now:"
  echo "    nano $REPO_DIR/backend/.env"
  echo "    Set ANTHROPIC_API_KEY and CORS_ORIGINS at minimum."
  echo ""
fi

echo "==> Installing systemd service..."
cp "$REPO_DIR/deploy/waycup-earth.service" "$SERVICE_FILE"
systemctl daemon-reload
systemctl enable waycup-earth
systemctl restart waycup-earth

echo ""
echo "==> Waiting for backend to start..."
sleep 4
if systemctl is-active --quiet waycup-earth; then
  echo "✅ Backend is running."
  curl -sf http://127.0.0.1:8001/api/health && echo " /api/health OK"
else
  echo "❌ Backend failed to start. Check logs:"
  echo "    journalctl -u waycup-earth -n 50"
  exit 1
fi

echo ""
echo "==> Building frontend..."
cd "$REPO_DIR/frontend"
npm install --silent
npm run build

echo ""
echo "==> Copying nginx config..."
cp "$REPO_DIR/nginx.conf" /etc/nginx/conf.d/waycup-earth.conf
nginx -t && systemctl reload nginx

echo ""
echo "✅ Setup complete! Visit https://earth.waycupchai.com"
echo ""
echo "Useful commands:"
echo "  journalctl -u waycup-earth -f        # tail backend logs"
echo "  systemctl restart waycup-earth        # restart backend"
echo "  bash deploy/update.sh                 # deploy new version"
