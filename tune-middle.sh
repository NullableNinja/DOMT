#!/bin/bash
# Fits levels 301-1,000 from start to finish: moves, goals and deals, then the bosses, then fresh players
# who had no part in it. Run from the repository root:
#   WORKERS=16 bash tune-middle.sh
# Stop it at any time and run the same line again. Finished steps are skipped, and the long first one goes
# on where it was. Everything it needs to remember is in sim/out/middle. Levels 1-300 and 1,001 up stay.
set -e
cd "$(dirname "$0")"
export WORKERS=${WORKERS:-4} TUNE_DIR=$PWD/sim/out/middle
mkdir -p "$TUNE_DIR"
step(){ local n=$1; shift; [ -f "$TUNE_DIR/$n.done" ] && return; echo "== $n"; "$@"; touch "$TUNE_DIR/$n.done"; }
bosses=$(seq -s, 310 10 1000)
missed(){ node -e '
 const m=new Map;for(const l of require("fs").readFileSync(process.env.TUNE_DIR+"/curve.jsonl","utf8").trim().split("\n")){const r=JSON.parse(l);m.set(r.level,r)}
 console.log([...m.values()].filter(r=>r.failed||r.miss>3).map(r=>r.level).join(" "))'; }
again(){ local bad=$(missed); [ -z "$bad" ] || STREAM=77001 TRIES=${TRIES:-50} node tune-curve.mjs retune $bad; }
step 1-deals node tune-curve.mjs 301 1000
step 2-again again
# Picking the best of many deals flatters them, so the moves are set once more with other players.
step 3-moves env STREAM=88001 RUNS=${REFIT:-300} node tune-curve.mjs refit $(seq 301 1000)
step 4-bosses env LEVELS=$bosses node tune-bosses.mjs
step 5-judge node balance-test.mjs ${PLAYS:-200} "$TUNE_DIR/judge.json" 301 1000
step 6-report node curve-report.mjs "$TUNE_DIR/judge.json"
step 7-bosses env LEVELS=$bosses node tune-bosses.mjs report
node make-worker.mjs
export TZ=America/Chicago
node curve-test.mjs
node tough-test.mjs
echo 'Done. Commit what changed in dist and docs.'
