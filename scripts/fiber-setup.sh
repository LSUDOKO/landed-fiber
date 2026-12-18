#!/usr/bin/env bash
# Landed Fiber — two-node testnet setup (receiver/LSP + payer), idempotent.
# Keys are generated locally at ~/fiber/<node>/ckb/key (mode 600, never printed/committed).
# Fund the printed addresses from the Nervos Pudge Faucet, then connect peers + open a channel.
set -euo pipefail
FIBER_HOME="${FIBER_HOME:-$HOME/fiber}"
BIN="$FIBER_HOME/bin/fnn"

if [ ! -x "$BIN" ]; then
  echo "fnn not found at $BIN — download v0.10.1 first (see docs/FIBER-LIVE.md)"
  exit 1
fi

# Local-only throwaway testnet password file (mode 600). Never commit real keys.
if [ ! -f "$FIBER_HOME/.env.local" ]; then
  printf 'FIBER_SECRET_KEY_PASSWORD=%s\n' "$(openssl rand -hex 16)" > "$FIBER_HOME/.env.local"
  chmod 600 "$FIBER_HOME/.env.local"
fi
# shellcheck disable=SC1091
set -a; . "$FIBER_HOME/.env.local"; set +a

for node in receiver payer; do
  mkdir -p "$FIBER_HOME/$node/ckb"
  if [ ! -f "$FIBER_HOME/$node/ckb/key" ]; then
    openssl rand -hex 32 > "$FIBER_HOME/$node/ckb/key"
    chmod 600 "$FIBER_HOME/$node/ckb/key"
    echo "generated CKB key for $node (kept local, mode 600)"
  fi
  if [ ! -f "$FIBER_HOME/$node/config.yml" ]; then
    echo "missing $FIBER_HOME/$node/config.yml — copy config/testnet/config.yml from the fnn tarball and adjust ports (docs/FIBER-LIVE.md)"
    exit 1
  fi
done

start_node() {
  local node="$1"
  if pgrep -f "fnn -d $FIBER_HOME/$node" >/dev/null; then
    echo "$node already running"
    return
  fi
  nohup "$BIN" -d "$FIBER_HOME/$node" > "$FIBER_HOME/$node.log" 2>&1 &
  echo "$node started (pid $!)"
}

start_node receiver   # RPC 127.0.0.1:8227, P2P 127.0.0.1:8228
start_node payer      # RPC 127.0.0.1:8237, P2P random localhost port

sleep 6
for port in 8227 8237; do
  echo "--- node_info :$port ---"
  curl -s -m 5 -X POST "http://127.0.0.1:$port" -H 'Content-Type: application/json' \
    -d '{"id":1,"jsonrpc":"2.0","method":"node_info","params":[{}]}' | head -c 300
  echo
done
echo "Next: fund both nodes' CKB addresses (node_info default_funding_lock_script -> address via @ckb-ccc/core, see scripts/fiber-addresses.mjs), connect payer->receiver, open channel. Then run scripts/fiber-smoke.mjs against the app."
