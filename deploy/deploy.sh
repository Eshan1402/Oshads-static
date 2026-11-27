#!/usr/bin/env bash
# Deploy the latest GitHub main to a droplet. Push your changes first.
# Usage: deploy/deploy.sh root@<droplet-ip> [ssh-key]
set -euo pipefail
TARGET="${1:?usage: deploy/deploy.sh user@droplet-ip [ssh-key]}"
KEY="${2:-$HOME/.ssh/id_ed25519_droplet}"
cd "$(dirname "$0")"

# accept-new trusts a first-time host but still refuses a host whose key has changed
SSH=(ssh -i "$KEY" -o IdentitiesOnly=yes -o StrictHostKeyChecking=accept-new "$TARGET")

echo "==> Prepare server"
"${SSH[@]}" 'bash -s' < remote-setup.sh
echo "==> Pull, build and restart"
"${SSH[@]}" 'bash -s' < remote-deploy.sh

HOST="${TARGET#*@}:8080"
echo "==> Checking http://$HOST"
curl -fsS -o /dev/null -w "site: HTTP %{http_code}\n" "http://$HOST/"
curl -sS -o /dev/null -w "api:  HTTP %{http_code} (422 = API up, rejected empty form)\n" -X POST -H 'Content-Type: application/json' -d '{}' "http://$HOST/api/leads"
