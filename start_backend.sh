#!/bin/bash
# WayCup Earth — start backend on VPS
# Run from /root/earth_portal_waycupchai/

cd /root/earth_portal_waycupchai/backend

# Install deps if needed
pip install -r requirements.txt -q

# Copy .env if not exists
if [ ! -f .env ]; then
  cp .env.example .env
  echo "⚠  Created .env from .env.example — fill in your API keys!"
fi

# Start with PM2
pm2 delete waycup-earth-api 2>/dev/null || true
pm2 start "uvicorn api.server:app --host 0.0.0.0 --port 8001" \
  --name waycup-earth-api \
  --interpreter python3 \
  --cwd /root/earth_portal_waycupchai/backend
pm2 save
echo "✅ WayCup Earth backend started on port 8001"
