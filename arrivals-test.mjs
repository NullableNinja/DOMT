// The one schedule: nothing early, nothing twice, twins apart, and a small cast that rotates.
import assert from 'node:assert/strict';
import {brings,rules,volumeRules,foldLevels,giftLevels,AIR,formerRules,formerFolds,formerGifts,FORMER_AIR,alike,clash,thrown,terrain,castOf,castSize,STRETCH,timeline,staffLevels,laterStaff} from './dist/arrivals.mjs';
import {bonusBoard} from './dist/bonus.mjs';
import {boardRules,taughtBy,foldOpen} from './dist/curriculum.mjs';
import {BOSSES,COMP} from './dist/office.mjs';
import {returnNote,away} from './dist/reunion.mjs';
import {makeLevel} from './dist/engine.mjs';

const by=n=>rules.filter(([l])=>l<=n).length,all=n=>by(n)+volumeRules.filter(([l])=>l<=n).length;
assert.ok(by(25)<=3&&by(50)<=4&&by(100)<=6&&by(300)<=12&&by(1000)<=25&&all(3000)===60);
// No cliff and no desert: a new rule at least every 64 levels to 3,000, and never closer than it was before.
const both=[...rules,...volumeRules].map(([n])=>n).sort((a,b)=>a-b).filter(n=>n<=3001);
for(let i=1;i<both.length;i++){
 const gap=both[i]-both[i-1],n=both[i];
 assert.ok(gap>=(n<=12?8:n<=100?12:n<=300?28:n<=1000?45:44)&&gap<=68,'Rules at '+both[i-1]+' and '+n);
}
// Nobody who is past a level has missed it.
const before=Object.fromEntries(formerRules.map(([n,r])=>[r,n]));
assert.deepEqual(rules.map(([,r])=>r).sort(),Object.keys(before).sort());
for(const [n,r] of rules)assert.ok((n>=before[r]||r==='cargo')&&n%10,r);
for(const t of formerFolds.slice(1))for(const [id,n] of Object.entries(foldLevels))assert.ok(n>=t[id],id);
for(const [n,p] of Object.entries(giftLevels))assert.ok(+n>=+Object.keys(formerGifts).find(k=>formerGifts[k]===p),p);
assert.ok(AIR>=FORMER_AIR);
// Twins never arrive one after the other.
for(let i=1;i<rules.length;i++)assert.ok(!alike(rules[i][1],rules[i-1][1]),rules[i][1]);

// Casts, all the way to 10,000.
const last={};let longest=0;
for(let from=1;from<10000;from+=STRETCH){
 const cast=castOf(from);
 assert.ok(cast.length<=castSize(from)&&(from<41||cast.length>=4),'cast at '+from);
 assert.equal(new Set(cast).size,cast.length);
 for(const [i,a] of cast.entries()){
  assert.ok(rules.find(([,r])=>r===a)[0]<from+STRETCH);
  for(const b of cast.slice(i+1))assert.ok(!alike(a,b)||brings[a]?.includes(b)||brings[b]?.includes(a),a+' beside '+b+' at '+from);
  if(last[a]){longest=Math.max(longest,from-last[a]-STRETCH);}
  last[a]=from;
 }
 assert.ok(cast.some(r=>thrown.includes(r)),'a boss at '+from+' has nothing to throw');
 assert.ok(cast.filter(r=>terrain[r]).length<=3);
 for(const [n,r] of rules)if(n>=from&&n<from+STRETCH)assert.ok(cast.includes(r)&&castOf(n+STRETCH).includes(r),r+' leaves right after it arrives');
}
assert.ok(longest<=260,'Somebody stays away for '+longest);

// Coworkers: everybody once, behind a boss with their own face, further and further apart.
{const faces=n=>BOSSES[(n/10-1)%BOSSES.length].recruit,hires=Object.entries(staffLevels).map(([i,n])=>[n,+i]).sort((a,b)=>a[0]-b[0]);
 assert.deepEqual(hires.map(([,i])=>i).sort((a,b)=>a-b),COMP.slice(1).map(c=>c.sprite));
 for(const [n,i] of hires){assert.equal(faces(n),i,COMP[i].name+' is not the boss at '+n);assert.ok(n>=COMP[i].first)}
 assert.equal(hires.filter(([n])=>n<=60).length,3);assert.ok(hires.filter(([n])=>n<=1000).length>=10);
 const all=[...hires.map(([n])=>n),...laterStaff.map(([n])=>n)].sort((a,b)=>a-b);
 for(let k=1;k<all.length;k++)assert.ok(all[k]-all[k-1]<=1000&&all[k]-all[k-1]>=(all[k]<=100?20:60),'Hires at '+all[k-1]+' and '+all[k]);
}
// Everything else new keeps its distance. Never two on one level, and no lesson beside an opening card.
const things=timeline().filter(([n])=>n>10&&n<=3000).sort((a,b)=>a[0]-b[0]);
for(let i=1;i<things.length;i++)assert.ok(things[i][0]>things[i-1][0],things[i]+' shares a level with '+things[i-1]);
for(const at of Object.values(foldLevels).concat(Object.keys(giftLevels).map(Number),AIR))if(at>9)for(const [n,r] of rules)assert.ok(Math.abs(n-at)>=4,r+' crowds level '+at);
// The cards of the quieter schedule.
for(const at of [7,22,37,53,68,108,128,148,154])for(const [n,type,id] of things)assert.ok(Math.abs(n-at)>=2,id+' crowds the card at level '+at);

// The bonus stage halfway through the next world uses only what has been taught.
const powers=Object.fromEntries(Object.entries(giftLevels).map(([n,p])=>[p,+n]));
for(let c=1;c<=29;c++){
 const b=bonusBoard(c),at=10*c+5,known=taughtBy(at);
 for(const r of boardRules(b))assert.ok(known.includes(r),'Bonus '+c+' uses '+r);
 for(const t of b.tiles)if(t?.p)assert.ok((powers[t.p]||0)<=at,'Bonus '+c+' has a '+t.p);
}
// A line for an old friend: only after a long break, only for rules the player has met.
const seen=Object.fromEntries(rules.map(([,r])=>[r,true]));let lines=0;
for(let l=1;l<=3000;l+=l<400?1:7){
 const s=makeLevel(l),[note]=returnNote(s,seen);
 if(l>40)assert.deepEqual(returnNote(s,{}),[]);
 if(note&&l>40){lines++;assert.ok([...boardRules(s)].some(r=>away(l,r)>=40));assert.ok(note.replace(/<[^>]+>/g,'').length<=84,note);assert.doesNotMatch(note,/undefined/)}
}
assert.ok(lines>5);
console.log('Rules by 100, 300, 1,000 and 3,000: '+[100,300,1000,3000].map(all).join(', ')+'. Longest break '+longest+' levels. '+lines+' reminders sampled.');
