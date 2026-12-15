#!/usr/bin/env bash
# Sets up the portfolio chat server on the Raspberry Pi (run once, from the project folder):
#   cd ~/nextapp && bash deploy/install-chat.sh
# Afterwards, put the API key into /etc/portfolio-chat.env and restart: sudo systemctl restart portfolio-chat
set -euo pipefail

APP_DIR="$(pwd)"
RUN_USER="$(whoami)"
NODE_BIN="$(command -v node)"
ENV_FILE=/etc/portfolio-chat.env

echo "Building chat server in $APP_DIR ..."
npm run build:server

if [ ! -f "$ENV_FILE" ]; then
  echo "Creating $ENV_FILE (add your API key there) ..."
  sudo tee "$ENV_FILE" > /dev/null <<'EOF'
ANTHROPIC_API_KEY=
# Optional limits:
# CHAT_DAILY_LIMIT=300
# CHAT_PER_IP_LIMIT=20
EOF
  sudo chmod 600 "$ENV_FILE"
fi

echo "Installing systemd service ..."
sudo tee /etc/systemd/system/portfolio-chat.service > /dev/null <<EOF
[Unit]
Description=Portfolio chat server
After=network-online.target

[Service]
User=$RUN_USER
WorkingDirectory=$APP_DIR
EnvironmentFile=$ENV_FILE
ExecStart=$NODE_BIN $APP_DIR/server-dist/chat.mjs
Restart=on-failure
RestartSec=5

[Install]
WantedBy=multi-user.target
EOF

echo "Configuring Apache to forward /api/chat ..."
sudo tee /etc/apache2/conf-available/portfolio-chat.conf > /dev/null <<'EOF'
# Forward chat requests to the local Node server; flushpackets streams the answer word by word.
ProxyPass        "/api/chat" "http://127.0.0.1:3001/api/chat" flushpackets=on
ProxyPassReverse "/api/chat" "http://127.0.0.1:3001/api/chat"
EOF
sudo a2enmod proxy proxy_http > /dev/null
sudo a2enconf portfolio-chat > /dev/null

sudo systemctl daemon-reload
sudo systemctl enable --now portfolio-chat
sudo systemctl reload apache2

echo
echo "Done. Next steps:"
echo "  1. sudo nano $ENV_FILE      (paste your key after ANTHROPIC_API_KEY=)"
echo "  2. sudo systemctl restart portfolio-chat"
echo "  3. curl http://127.0.0.1:3001/api/chat/health"
