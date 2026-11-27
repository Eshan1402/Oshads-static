#!/usr/bin/env bash
# Runs ON the droplet: pull the latest main from GitHub, build, and (re)start. Safe to re-run.
set -euo pipefail
SUDO=""; [ "$(id -u)" = 0 ] || SUDO="sudo"
REPO="https://github.com/Eshan1402/Oshads-static.git"
APP=/opt/oshads

if [ -d "$APP/.git" ]; then
  $SUDO git -C "$APP" fetch --depth 1 origin main
  # reset only touches tracked files; saved leads in server/data are gitignored and kept
  $SUDO git -C "$APP" reset --hard origin/main
elif [ -e "$APP" ] && [ -n "$(ls -A "$APP")" ]; then
  echo "ABORT: $APP exists and is not a git checkout. Not overwriting it." >&2
  exit 1
else
  $SUDO git clone --depth 1 --branch main "$REPO" "$APP"
fi
echo "Deploying commit $($SUDO git -C "$APP" log -1 --format='%h %s')"

cd "$APP/client" && $SUDO npm ci --no-audit --no-fund && $SUDO npm run build
cd "$APP/server" && $SUDO npm ci --omit=dev --no-audit --no-fund
$SUDO install -d -o oshads -g oshads "$APP/server/data"
$SUDO chmod -R a+rX "$APP"

$SUDO install -m 0644 "$APP/deploy/oshads.service" /etc/systemd/system/oshads.service
$SUDO install -m 0644 "$APP/deploy/nginx.conf" /etc/nginx/sites-available/oshads
$SUDO ln -sf /etc/nginx/sites-available/oshads /etc/nginx/sites-enabled/oshads
$SUDO rm -f /etc/nginx/sites-enabled/default
$SUDO nginx -t
$SUDO systemctl daemon-reload
$SUDO systemctl enable oshads >/dev/null
$SUDO systemctl restart oshads
$SUDO systemctl enable nginx >/dev/null
$SUDO systemctl reload-or-restart nginx
sleep 1
systemctl is-active oshads
