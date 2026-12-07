#!/usr/bin/env bash
# Run AFTER oshads.com and www.oshads.com point at the droplet (A records only, no AAAA).
# Adds both names to the Caddy stack in /root/OshAds-Client so Caddy issues HTTPS and proxies to nginx :8080.
# Usage: deploy/go-live.sh root@<droplet-ip> [ssh-key]
set -euo pipefail
TARGET="${1:?usage: deploy/go-live.sh root@droplet-ip [ssh-key]}"
KEY="${2:-$HOME/.ssh/id_ed25519_droplet}"
IP="${TARGET#*@}"

# Let's Encrypt only succeeds once every address for both names is this droplet; failed tries make Caddy back off for hours.
for h in oshads.com www.oshads.com; do
  a=$(dig +short A "$h" @1.1.1.1 | grep -E '^[0-9.]+$' | sort -u)
  aaaa=$(dig +short AAAA "$h" @1.1.1.1 | grep ':' || true)
  if [ "$a" != "$IP" ] || [ -n "$aaaa" ]; then
    echo "NOT READY: $h resolves to [${a//$'\n'/ }] ${aaaa:+and IPv6 [${aaaa//$'\n'/ }]}; it must be only $IP." >&2
    exit 1
  fi
done
echo "DNS ok: both names point only at $IP"

# docker exec reads stdin, so each one gets </dev/null or it swallows the rest of this piped script
ssh -i "$KEY" -o IdentitiesOnly=yes -o StrictHostKeyChecking=accept-new "$TARGET" 'bash -s' <<'REMOTE'
set -euo pipefail
cd /root/OshAds-Client
# shortcut: proxies to the compose network's gateway IP; if that network is ever recreated, re-run this script.
gw=$(docker network inspect oshads-client_default -f '{{range .IPAM.Config}}{{.Gateway}}{{end}}')
if ! grep -q '^www.oshads.com' Caddyfile; then
  cp Caddyfile Caddyfile.bak
  # append (not rewrite): Caddyfile is a single-file bind mount, a new inode would be invisible to the container
  cat >> Caddyfile <<CADDY

# Agency website: nginx on the host, port 8080 (added by Oshads-static deploy/go-live.sh)
www.oshads.com {
	encode zstd gzip
	header -Server
	reverse_proxy $gw:8080
}

oshads.com {
	redir https://www.oshads.com{uri} permanent
}
CADDY
  if ! docker compose exec -T caddy caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile </dev/null; then
    cat Caddyfile.bak > Caddyfile
    echo "Caddyfile invalid, restored the original." >&2; exit 1
  fi
fi
# graceful: click.oshads.com keeps serving during the reload
docker compose exec -T caddy caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile </dev/null
REMOTE

echo "Waiting for the HTTPS certificate..."
for i in $(seq 1 24); do
  if curl -fsS -o /dev/null https://www.oshads.com/ 2>/dev/null; then break; fi
  sleep 5
done
curl -sS -o /dev/null -w "www.oshads.com: HTTP %{http_code}\n" https://www.oshads.com/
curl -sS -o /dev/null -w "oshads.com:     HTTP %{http_code} -> %{redirect_url}\n" https://oshads.com/
curl -sS -o /dev/null -w "click.oshads.com: HTTP %{http_code}\n" https://click.oshads.com/
