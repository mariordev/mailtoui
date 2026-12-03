#!/usr/bin/env bash
# The project's pre-merge check, also run by CI. Exit codes: 0 pass, 1 a check failed,
# 2 the local Node major differs from .nvmrc, 4 npm ci failed.
set -u

cd "$(dirname "$0")/.." || exit 1

expected_node_major="$(tr -d '[:space:]' < .nvmrc)"
local_node_major="$(node -p 'process.versions.node.split(".")[0]')"
if [ "$local_node_major" != "$expected_node_major" ]; then
    echo "Node $local_node_major is running, but .nvmrc (and CI) uses Node $expected_node_major." >&2
    exit 2
fi

npm ci || exit 4

npm run check || exit 1
