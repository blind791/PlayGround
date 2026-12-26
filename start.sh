#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_DIR="$PROJECT_DIR/app"
BUILD_DIR="$APP_DIR/dist"
PORT="${PORT:-3000}"
DEPLOYMENT_DIR="${OPENCODE_WEB_DIR:-/home/runner/work/_temp/omgithub-web}"

[[ -f "$APP_DIR/package.json" ]] || { echo "Missing app package.json: $APP_DIR" >&2; exit 1; }

cd "$APP_DIR"
/usr/bin/time -p npm ci
/usr/bin/time -p npm run build
/usr/bin/time -p mkdir -p "$DEPLOYMENT_DIR"
PROJECT_DIR="$PROJECT_DIR" BUILD_DIR="$BUILD_DIR" DEPLOYMENT_DIR="$DEPLOYMENT_DIR" /usr/bin/time -p node -e '
  const fs = require("node:fs");
  const path = require("node:path");
  const project = path.resolve(process.env.PROJECT_DIR);
  const directory = path.resolve(process.env.BUILD_DIR);
  if (!directory.startsWith(project + path.sep)) throw new Error("Built directory must be inside the project");
  fs.writeFileSync(path.join(process.env.DEPLOYMENT_DIR, "deployment-output.json"), JSON.stringify({ project, directory }, null, 2) + "\n");
'

export PORT
cd "$APP_DIR"
/usr/bin/time -p npm run preview -- --host 0.0.0.0 --port "$PORT" --strictPort
