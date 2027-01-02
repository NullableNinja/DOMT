#!/bin/bash
# Fits levels 301-1,000, or another stretch, from start to finish: moves, goals and deals, then a space for a streak's free
# Rocket where the middle of the board hurts, the bosses, and the floor: 55 in a hundred first tries for
# somebody without a streak or a coworker. Players who had no part in it judge the result. Run from the
# repository root:
#   WORKERS=16 bash tune-middle.sh
#   FROM=1001 TO=2000 WORKERS=16 bash tune-middle.sh
# Stop it at any time and run the same line again. Finished steps are skipped, and the long first one goes
# on where it was. Everything it needs to remember is in sim/out/middle, or sim/out/1001-2000 and the like.
# All other levels stay.
set -e
cd "$(dirname "$0")"
FROM=${FROM:-301} TO=${TO:-1000}
name=middle; [ "$FROM-$TO" = 301-1000 ] || name=$FROM-$TO
export WORKERS=${WORKERS:-4} TUNE_DIR=$PWD/sim/out/$name
mkdir -p "$TUNE_DIR"
step(){ local n=$1; shift; [ -f "$TUNE_DIR/$n.done" ] && return; echo "== $n $(date +%H:%M)"; "$@"; touch "$TUNE_DIR/$n.done"; }
bosses=$(seq -s, $(((FROM+9)/10*10)) 10 $TO)
missed(){ node -e '
 const m=new Map;for(const l of require("fs").readFileSync(process.env.TUNE_DIR+"/curve.jsonl","utf8").trim().split("\n")){const r=JSON.parse(l);m.set(r.level,r)}
 console.log([...m.values()].filter(r=>r.failed||r.miss>3).map(r=>r.level).join(" "))'; }
again(){ local bad=$(missed); [ -z "$bad" ] || STREAM=77001 TRIES=${TRIES:-50} node tune-curve.mjs retune $bad; }
step 1-deals node tune-curve.mjs $FROM $TO
step 2-again again
# Picking the best of many deals flatters them, so the moves are set once more with other players.
step 3-moves env STREAM=88001 RUNS=${REFIT:-300} node tune-curve.mjs refit $(seq $FROM $TO)
step 4-rocket node tune-repair.mjs rocket $FROM $TO
step 5-bosses env LEVELS=$bosses node tune-bosses.mjs
# A trim of moves can leave the built-in hint without one to spare.
step 5b-hint node tune-repair.mjs hint $FROM $TO
step 6-floor node tune-repair.mjs floor "$TUNE_DIR/judge.json" $FROM $TO
step 6b-tough node tune-repair.mjs tough "$TUNE_DIR/judge.json" $FROM $TO
step 7-report node curve-report.mjs "$TUNE_DIR/judge.json"
step 8-bosses env LEVELS=$bosses node tune-bosses.mjs report
# The floor added moves here and there. So the free Rocket gets one last look, with everything in its place.
step 9-rocket node tune-rocket.mjs $FROM $TO
step 9b-hint node tune-repair.mjs hint $FROM $TO
node make-worker.mjs
echo "== checks $(date +%H:%M)"
export TZ=America/Chicago
red=
check(){ echo "-- $*"; "$@" || red="$red $2"; }
check node rocket-spot-test.mjs
check node power-test.mjs $FROM $TO
for t in curve campaign tough late boss-marks in-play newcomer benefits-boards; do check node $t-test.mjs; done
echo "Done $(date +%H:%M). ${red:+Red:$red. }Commit what changed in dist and docs."
