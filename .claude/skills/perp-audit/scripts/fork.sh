#!/usr/bin/env bash
# Run the suite against a fork pinned at a block. Never touches mainnet.
#   ./fork.sh <RPC_URL> <BLOCK>
#   RPC_URL=... BLOCK=... ./fork.sh        (same, from env)
set -euo pipefail

RPC="${1:-${RPC_URL:-}}"
BLOCK="${2:-${BLOCK:-}}"

[ -z "$RPC" ] && { echo "usage: fork.sh <RPC> <block>" >&2; exit 1; }
[ -z "$BLOCK" ] && { echo "missing block number" >&2; exit 1; }

echo "fork: block $BLOCK"
export RPC_URL="$RPC"
export FORK_BLOCK="$BLOCK"

forge test \
  --fork-url "$RPC" \
  --fork-block-number "$BLOCK" \
  --match-path 'test/poc/*' \
  -vvv
