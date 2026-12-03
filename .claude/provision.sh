#!/usr/bin/env bash
# Worktree provisioning, called as `provision.sh <command> ...` by the worktree scripts.
set -u

command="${1:-}"

case "$command" in
    setup)
        worktree_path="$2"
        main_checkout_path="$3"
        # The main checkout keeps its own node_modules.
        if [ "$(cd "$worktree_path" && pwd -P)" = "$(cd "$main_checkout_path" && pwd -P)" ]; then
            exit 0
        fi
        cd "$worktree_path" && npm ci
        ;;
    teardown-check | teardown)
        # Nothing lives outside the worktree folder.
        exit 0
        ;;
    *)
        exit 64
        ;;
esac
