// node newcomer-test.mjs [build]     (another checkout's folder, to compare. Then it only prints.)
// What is new between 295 and 3,000 for people who are at level 1, 30, 58, 100, 250 or 300 today, or further in with an older save: those who
// learned at the new pace, and those who bring a save from an older version. Cards open as in dist/app.mjs:
// two at most, and a boss's own card leaves no room for a rule.
// Where the older boards begin, it also counts how many rules are still waiting there. That step has to go too.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const other=process.argv[2],root=pathToFileURL(resolve(other||import.meta.dirname)+'/dist/').href,load=f=>import(root+f+'.mjs');
const [{makeLevel,OBSTACLES},{init},{encounterKeys},{lessonDue},{quietKey},{newFold},{rules,volumeRules,SETTLED}]=await Promise.all(['engine','progress','training','schedule','labels','curriculum','arrivals'].map(load));
// A volume's quick puzzle explains itself on its own level card, every time.
const RULES=new Set(rules.map(([,r])=>r==='flap'?'fold':r)),QUICK=new Set(volumeRules.map(([,r])=>r)),STARTS=[1,30,58,100,250,300],LATE=[700,1200,1600,2100,2600];
const save=(highest,seen={})=>init({version:2,mode:'journey',coins:180,highest,stars:Object.fromEntries(Array.from({length:highest-1},(_,i)=>[i+1,2])),streak:0,boosts:{cut:3,cross:2,prism:1},companions:{0:1},equipped:0,
 settings:{theme:'dark',musicVolume:30,soundVolume:50},stamps:{},finds:{},seen,records:{},certified:{}});
// Opens one level the way the game does. Returns the rules that are new, and those its card explains.
function open(s,level){
 s.highest=level;const b=makeLevel(level),keys=encounterKeys(b),fresh=keys.filter(k=>RULES.has(k)&&!s.seen[k]),shown=[];
 if(b.boss!==null)for(const k of keys)s.seen[k]=true;
 else{
  const fold=newFold(level,s.seen);if(fold){shown.push('folds');s.seen['fold-'+fold]=true}
  const due=keys.filter(k=>lessonDue(s,k)&&!quietKey(level,k)&&!(fold&&k==='folds')).sort((a,b)=>Object.hasOwn(OBSTACLES,b)-Object.hasOwn(OBSTACLES,a));
  shown.push(...due.slice(0,2-shown.length));for(const k of shown)s.seen[k]=true;
 }
 const quick=b.concept?.id;if(QUICK.has(quick)&&!s.seen['quick '+quick]){s.seen['quick '+quick]=true;fresh.push(quick);shown.push(quick)}
 return {level,fresh,told:fresh.filter(k=>shown.includes(k))};
}
const rows=[],sum=x=>x.at.reduce((n,d)=>n+d.fresh.length,0);
for(const [who,old] of [['learned at the new pace',false],['older save',true]])for(const start of old?[...STARTS,...LATE]:STARTS){
 if(old&&start===1)continue;
 const s=save(old?start:1,old?{'fold-book':true,...Object.fromEntries(volumeRules.filter(([n])=>n<start).map(([,r])=>['quick '+r,true]))}:{}),days=[];
 for(let l=old?start:1;l<=3100;l++)days.push(open(s,l));
 const look=(a,b)=>{const at=days.filter(d=>d.level>=a&&d.level<=b&&d.fresh.length),gaps=at.slice(1).map((d,i)=>d.level-at[i].level);
  return {at,gap:Math.min(...gaps),most:Math.max(0,...at.map(d=>d.fresh.length)),untold:at.flatMap(d=>d.fresh.filter(k=>!d.told.includes(k)).map(k=>k+' '+d.level))}};
 const near=look(295,420),far=look(301,1000),next=look(1001,2000),mail=look(2001,3000),step=look(SETTLED+1,SETTLED+10),later=look(SETTLED+1,SETTLED+100);rows.push({who,start,near,far,next,mail});
 console.log([who+', at '+start,near.at.map(d=>d.level+' '+d.fresh.join('+')).join(', ')||'nothing new','smallest gap '+(Number.isFinite(near.gap)?near.gap:'-'),'most on one level '+near.most,'without a card '+(near.untold.join(', ')||'none'),
  ...[['301-1,000',far],['1,001-2,000',next],['2,001-3,000',mail]].map(([name,x])=>name+': '+sum(x)+' rules, gap '+(Number.isFinite(x.gap)?x.gap:'-')+', most '+x.most+', without a card '+(x.untold.join(', ')||'none')),
  'the step at '+(SETTLED+1)+': '+sum(step)+' new rules in ten levels, '+sum(later)+' in a hundred'].join(' | '));
}
if(!other)for(const {who,start,...spans} of rows)for(const far of [spans.far,spans.next,spans.mail]){
 const what=who+', at '+start;
 assert.ok(far.most<=1,what+': two new rules on one level');assert.ok(far.at.length<2||far.gap>=40,what+': new rules only '+far.gap+' levels apart');assert.deepEqual(far.untold,[],what);
}
