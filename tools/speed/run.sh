#!/bin/bash
# Old against new, by turns on one quiet machine. Needs Playwright and openssl. About 15 minutes.
#   NODE_PATH=$(npm root -g) bash tools/speed/run.sh [old commit]
# "ready" is the time until Play can be pressed. "longest" is the longest freeze. All in milliseconds.
cd "$(dirname "$0")/../.." || exit 1
old=$(mktemp -d); git archive "${1:-5bd3bf4}" dist | tar x -C "$old"
node tools/speed/start.cjs 5 0 "$old/dist" dist   # Startup, fast line, 4x slower processor
node tools/speed/start.cjs 5 1 "$old/dist" dist   # Startup, slow phone line
node tools/speed/ab.cjs "$old/dist" dist 4 5      # Map, tabs, opening a level, a move, a big chain
node tools/speed/ab.cjs "$old/dist" dist 6 5
