#!/bin/bash
set -euo pipefail

# Only run in remote (Claude Code on the web) environments
if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

cd "$CLAUDE_PROJECT_DIR"

echo "Installing root and frontend npm dependencies..."
npm install
cd frontend && npm install
cd "$CLAUDE_PROJECT_DIR"

echo "Installing backend Python dependencies with uv..."
cd backend && UV_HTTP_TIMEOUT=300 uv sync --dev
cd "$CLAUDE_PROJECT_DIR"

echo "Session start setup complete."
