#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
: "${CAPTURE_URL:?Set CAPTURE_URL to the exact preview URL}"
: "${CAPTURE_DIR:?Set CAPTURE_DIR outside the source tree for capture evidence}"

case "$CAPTURE_DIR" in
  "$PROJECT_DIR"|"$PROJECT_DIR"/*) echo "CAPTURE_DIR must be outside the source tree: $CAPTURE_DIR" >&2; exit 1 ;;
esac

/usr/bin/time -p mkdir -p "$CAPTURE_DIR"
[[ -n "${RUNTIME_DIR:-}" ]] || { echo 'RUNTIME_DIR is required for browser capture.' >&2; exit 1; }
[[ -f "$RUNTIME_DIR/scripts/default-capture.mjs" ]] || { echo "Capture runtime not found: $RUNTIME_DIR/scripts/default-capture.mjs" >&2; exit 1; }

cd "$PROJECT_DIR"
/usr/bin/time -p node "$RUNTIME_DIR/scripts/default-capture.mjs"
