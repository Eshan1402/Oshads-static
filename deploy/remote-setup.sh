#!/usr/bin/env bash
# Runs ON the droplet (piped over SSH by deploy.sh). Safe to re-run.
set -euo pipefail
SUDO=""; [ "$(id -u)" = 0 ] || SUDO="sudo"

# Refuse to take over a server that already hosts other nginx sites.
if [ -d /etc/nginx/sites-enabled ]; then
  others=$(ls /etc/nginx/sites-enabled | grep -vxE 'default|oshads' || true)
  if [ -n "$others" ]; then
    echo "ABORT: nginx already serves other sites: $others. Not touching this server." >&2
    exit 1
  fi
fi

# 512 MB droplets run out of memory during the Vite build without swap.
if [ "$(swapon --show --noheadings | wc -l)" -eq 0 ]; then
  echo "Adding a 1 GB swap file"
  $SUDO fallocate -l 1G /swapfile
  $SUDO chmod 600 /swapfile
  $SUDO mkswap /swapfile >/dev/null
  $SUDO swapon /swapfile
  grep -q '^/swapfile ' /etc/fstab || echo '/swapfile none swap sw 0 0' | $SUDO tee -a /etc/fstab >/dev/null
fi

node_major=$(node -v 2>/dev/null | sed -E 's/^v([0-9]+).*/\1/' || echo 0)
if [ "${node_major:-0}" -lt 18 ]; then
  echo "Installing Node.js 20 from the official NodeSource apt repository"
  $SUDO apt-get update -y
  $SUDO apt-get install -y ca-certificates curl gnupg
  $SUDO install -d -m 0755 /etc/apt/keyrings
  curl -fsSL https://deb.nodesource.com/gpgkey/nodesource-repo.gpg.key | $SUDO gpg --dearmor --yes -o /etc/apt/keyrings/nodesource.gpg
  echo "deb [signed-by=/etc/apt/keyrings/nodesource.gpg] https://deb.nodesource.com/node_20.x nodistro main" | $SUDO tee /etc/apt/sources.list.d/nodesource.list >/dev/null
  $SUDO apt-get update -y
  $SUDO apt-get install -y nodejs
fi
if ! command -v nginx >/dev/null; then
  # Don't let apt start nginx on its stock port-80 site: Caddy already owns 80/443 here.
  added_policy=""
  if [ ! -e /usr/sbin/policy-rc.d ]; then
    printf '#!/bin/sh\nexit 101\n' | $SUDO tee /usr/sbin/policy-rc.d >/dev/null
    $SUDO chmod +x /usr/sbin/policy-rc.d; added_policy=1
    trap '$SUDO rm -f /usr/sbin/policy-rc.d' EXIT  # always removed, even if apt fails
  fi
  $SUDO apt-get update -y
  $SUDO apt-get install -y nginx
  if [ -n "$added_policy" ]; then $SUDO rm -f /usr/sbin/policy-rc.d; trap - EXIT; fi
  $SUDO rm -f /etc/nginx/sites-enabled/default
fi
command -v git >/dev/null || $SUDO apt-get install -y git

id oshads >/dev/null 2>&1 || $SUDO useradd --system --no-create-home --shell /usr/sbin/nologin oshads
echo "node $(node -v), $(nginx -v 2>&1), swap $(free -m | awk '/Swap/ {print $2}') MB"
