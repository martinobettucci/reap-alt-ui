#!/usr/bin/env bash
set -euo pipefail

# Always execute from the repo root so .nvmrc and package.json resolve correctly.
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$REPO_ROOT"

# Ensure nvm is available and activate the requested Node.js version before running npm install.
export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
if [[ -s "$NVM_DIR/nvm.sh" ]]; then
  # shellcheck disable=SC1090
  if ! source "$NVM_DIR/nvm.sh"; then
    # nvm emits non-zero exit codes when auto-switching fails; continue if the function loaded.
    if ! command -v nvm >/dev/null 2>&1; then
      echo "nvm failed to load from $NVM_DIR/nvm.sh" >&2
      exit 1
    fi
  fi
else
  echo "nvm not found at $NVM_DIR. Install nvm before running this script." >&2
  exit 1
fi

NODE_VERSION="${NODE_VERSION:-}"
if [[ -z "$NODE_VERSION" && -f "$REPO_ROOT/.nvmrc" ]]; then
  NODE_VERSION="$(<"$REPO_ROOT/.nvmrc")"
fi
NODE_VERSION="${NODE_VERSION:-22}"
NODE_VERSION="${NODE_VERSION//[$'\t\r\n ']}"

if ! nvm ls "$NODE_VERSION" >/dev/null 2>&1; then
  nvm install "$NODE_VERSION"
fi

nvm use "$NODE_VERSION" >/dev/null

npm install "$@"
