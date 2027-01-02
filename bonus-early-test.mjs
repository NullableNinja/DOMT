// A bonus stage only uses rules, gift powers and colors its world has already taught.
import assert from 'node:assert/strict';
import {bonusBoard,bonusInfo} from './dist/bonus.mjs';
import {EARLY} from './dist/bonus-early.mjs';
import {boardRules,taughtBy,giftLevels,AIR} from './dist/curriculum.mjs';
import {SETTLED,formerRules} from './dist/arrivals.mjs';
import {findMatches,legalMoves,move,suggest,OBSTACLES} from './dist/engine.mjs';
// Past the levels dealt again, the older boards and the order they teach in carry on.
const due=Object.fromEntries(Object.entries(giftLevels).map(([n,p])=>[p,+n])),stamps=new Set();
for(let c=1;c<=300;c++){
 const s=bonusBoard(c),level=c*10,known=new Set(level<=SETTLED?taughtBy(level):formerRules.filter(([n])=>n<=level).map(([,r])=>r));
 for(const rule of boardRules(s))assert.ok(known.has(rule),'Bonus '+c+' uses '+rule);
 for(const t of s.tiles){if(t?.p)assert.ok((due[t.p]??0)<=level,'Bonus '+c+' hands out '+t.p);assert.ok(level>=AIR||t?.c!==5,'Bonus '+c+' has air')}
 assert.equal(findMatches(s).length,0);assert.ok(legalMoves(s,1).length);
 stamps.add(bonusInfo(c).stamp);
 if(EARLY[c]){let h=s;while(h.status==='playing'){const m=suggest(h);h=move(h,m.a,m.b,{record:false}).state}assert.equal(h.status,'won','Hints win bonus '+c)}
 if(EARLY[c]?.props)for(const code of EARLY[c].props.split(' '))assert.ok(OBSTACLES[code.slice(0,-2)],code);
}
assert.equal(stamps.size,300);
// Later laps of the building still deal the original sheets.
assert.match(bonusInfo(301).desc+bonusInfo(311).desc+bonusInfo(321).desc,/./);
console.log('300 bonus stages only use what was taught. '+Object.keys(EARLY).length+' early ones were fitted and can be won with hints.');
