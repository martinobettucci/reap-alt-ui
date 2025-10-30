#!/usr/bin/env bash
set -euo pipefail

# Activate Node.js 22 via nvm before starting the dev server.
export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
if [[ -s "$NVM_DIR/nvm.sh" ]]; then
  # shellcheck disable=SC1090
  source "$NVM_DIR/nvm.sh"
else
  echo "nvm not found at $NVM_DIR. Install nvm before running this script." >&2
  exit 1
fi

nvm install 22 >/dev/null
nvm use 22 >/dev/null

npm run dev "$@"
