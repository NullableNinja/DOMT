import assert from 'node:assert/strict';
import {TRACKS,earnedTitle,nextTitle} from './dist/badge-titles.mjs';
import {PETS} from './dist/pets.mjs';
import {staffPage,staffAction,staffSummary,prepStaff} from './dist/staffbenefits.mjs';
const at=(level,{bosses,streak=0,stories=0,pets=0}={})=>({highest:level,streak:0,longest:streak,coins:0,companions:{0:1},medals:{},stats:{},boosts:{},
 stars:Object.fromEntries(Array.from({length:Math.max(0,level-1)},(_,i)=>[i+1,3]).filter(([l])=>bosses===undefined||l%10||l/10<=bosses)),
 pets:{own:Object.fromEntries(PETS.slice(0,pets).map(p=>[p.id,0]))},benefits:{case:{weeks:Object.fromEntries(Array.from({length:stories},(_,i)=>[i+1,{n:30}]))}}});
const title=(...x)=>earnedTitle(at(...x)).name;
// Every title is its own, short enough for the badge, and each list climbs.
const names=TRACKS.flatMap(t=>t.steps.map(x=>x[2]));assert.equal(new Set(names).size,names.length);assert.ok(names.every(n=>n.length<23));
for(const t of TRACKS)t.steps.forEach(([step,of],i)=>{if(i)assert.ok(step>t.steps[i-1][0]&&of>t.steps[i-1][1])});
assert.equal(TRACKS[0].steps.at(-1)[1],PETS.length);
// One more of anything is what earns it, and not a thing before.
for(const [k,key] of [[0,'pets'],[1,'stories'],[2,'streak']])for(const [,of,name] of TRACKS[k].steps){assert.equal(title(1,{[key]:of}),name);assert.notEqual(title(1,{[key]:of-1}),name)}
assert.equal(title(1),'New hire');assert.equal(earnedTitle({}).name,'New hire');assert.equal(title(11),'Junior clerk');
// The loyal player of level 1,606 is no new hire, and can be known for something else than levels.
assert.equal(title(1606),'Keeper of the folds');assert.equal(title(1606,{pets:12}),'Friend of every pet');assert.equal(title(1606,{streak:200}),'Out of this world');
// A title never goes down while somebody plays on.
{let last=0;const seen=new Set();for(let l=1;l<3100;l+=3){const t=earnedTitle(at(l,{streak:Math.min(180,l/9|0),stories:l/60|0,pets:Math.min(12,l/130|0)}));assert.ok(t.step>=last);last=t.step;seen.add(t.name)}assert.ok(seen.size>=8,'it keeps changing');}
// There is always a next one to look forward to, until the very end.
for(const l of [1,40,500,1606,6000])assert.ok(nextTitle(at(l)).want);assert.equal(nextTitle(at(10001)),null);
// On the badge: shown by itself, and any title somebody picked stays.
{const s=at(1606,{pets:12});prepStaff(s);const page=staffPage(s,i=>'<i>'+i+'</i>','profile',false);assert.match(page,/<strong>Friend of every pet<\/strong>/);assert.match(page,/For giving 12 pets a home/);assert.doesNotMatch(page,/New hire|undefined/);assert.equal(staffSummary(s).profile,'Friend of every pet');
 staffAction(s,'profile',false,{action:'staff-title',id:'1'});assert.match(staffPage(s,i=>'<i>'+i+'</i>','profile',false),/<strong>Filing ninja<\/strong>/);
 staffAction(s,'profile',false,{action:'staff-title',id:'0'});assert.equal(staffSummary(s).profile,'Friend of every pet');}
console.log('Titles: '+names.length+' of them, earned by playing, never lost, and a picked one stays.');
