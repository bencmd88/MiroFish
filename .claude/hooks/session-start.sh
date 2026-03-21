#!/bin/bash
set -euo pipefail

# Only run in remote (Claude Code on the web) environments
if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

PROJECT_DIR="${CLAUDE_PROJECT_DIR:-$(cd "$(dirname "$0")/../.." && pwd)}"

echo "Installing root npm dependencies..."
cd "$PROJECT_DIR"
npm install

echo "Installing frontend npm dependencies..."
cd "$PROJECT_DIR/frontend"
npm install

echo "Installing backend Python dependencies (uv)..."
cd "$PROJECT_DIR/backend"
# Ensure uv is on PATH
export PATH="$HOME/.local/bin:$PATH"
uv sync

echo "All dependencies installed successfully."
