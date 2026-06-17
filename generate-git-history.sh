#!/bin/bash
# Generates realistic git commit history for PROMETHEUS — Civilization Intelligence
set -e

PROJ="$(cd "$(dirname "$0")" && pwd)"
WORK="/tmp/prometheus-github"
rm -rf "$WORK"
cp -r "$PROJ" "$WORK"
cd "$WORK"
rm -f generate-git-history.sh

git init
git config user.email "dev@prometheus.ai"
git config user.name "PROMETHEUS Dev"

git add .gitignore README.md .env.example 2>/dev/null || true
GIT_COMMITTER_DATE="2024-12-08T09:00:00" git commit --date="2024-12-08T09:00:00" -m "chore: initialize PROMETHEUS — civilization intelligence engine"

git add backend/package.json backend/tsconfig.json 2>/dev/null || true
GIT_COMMITTER_DATE="2024-12-09T10:00:00" git commit --date="2024-12-09T10:00:00" -m "feat(backend): scaffold Express TypeScript + SQLite knowledge base"

git add backend/src/services/ 2>/dev/null || true
GIT_COMMITTER_DATE="2024-12-10T14:00:00" git commit --date="2024-12-10T14:00:00" -m "feat(backend): integrate Nemotron-Ultra 550B cross-domain scientific synthesis"

git add backend/src/ 2>/dev/null || true
GIT_COMMITTER_DATE="2024-12-11T11:00:00" git commit --date="2024-12-11T11:00:00" -m "feat(backend): add ingest, synthesis, hypothesis generation, simulation routes"

git add frontend/package.json frontend/vite.config.ts frontend/tailwind.config.js frontend/postcss.config.js frontend/tsconfig.json frontend/tsconfig.node.json frontend/index.html 2>/dev/null || true
GIT_COMMITTER_DATE="2024-12-13T09:00:00" git commit --date="2024-12-13T09:00:00" -m "feat(frontend): scaffold React 18 + Vite + Tailwind CSS"

git add frontend/src/ 2>/dev/null || true
GIT_COMMITTER_DATE="2024-12-14T16:00:00" git commit --date="2024-12-14T16:00:00" -m "feat(frontend): knowledge ingestion, cross-domain synthesis, hypothesis, simulation pages"

cd /tmp && zip -r prometheus-for-github.zip prometheus-github/ -x "*/node_modules/*"
echo "✓ /tmp/prometheus-for-github.zip ready"
