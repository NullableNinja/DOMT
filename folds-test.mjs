// Folds: every card demo is replayed on the real engine, and the guide, the taps and the marks follow their rules.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {FOLDS,makeLevel,move,bookFolds,foldTargets,findMatches,OBSTACLES} from './dist/engine.mjs';
import {DEMOS,FOLD_ICON,foldFrames,foldDemo} from './dist/fold-art.mjs';
import {FOLD_MARKS,foldLevels,foldMark,markFold,newFold,keepFolds,rememberFolds,introductions} from './dist/curriculum.mjs';
import {firstFold,foldAsk,foldBands,foldConfirms,foldEnds,foldSwipe,foldRow,foldRule,foldSay,foldWait,guideFor,bestFold,metFold,notedFold,skipFold} from './dist/folds.mjs';
import {lossTips} from './dist/loss-tip.mjs';
import {init,today} from './dist/progress.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {prepBenefits} from './dist/benefits.mjs';
import {prepSchedule} from './dist/schedule.mjs';
import {readSave,encodeSave} from './dist/transfer.mjs';
import {lesson} from './dist/training.mjs';

const kinds=Object.keys(FOLDS);
/* ---- The demos tell the truth ---- */
for(const id of kinds){
 const d=DEMOS[id],n=8,s=makeLevel(5),left=(n-d.cols)/2;
 // An odd board sits beside the middle, which does not matter to folds without a mirror.
 const at=i=>(2+Math.floor(i/d.cols))*n+Math.floor(left)+i%d.cols;
 if(d.spine)assert.ok(Number.isInteger(left),id+' needs a middle');
 Object.assign(s,{opening:null,lab:true,goals:[{kind:'color',c:0,total:999,done:0}],reserved:[],exits:[],seams:[],current:[],portals:[],patches:null});
 s.obstacles=s.obstacles.map(()=>null);s.mask=s.mask.map(()=>false);s.tiles=s.tiles.map(()=>null);
 d.tiles.forEach((c,i)=>{s.mask[at(i)]=true;s.tiles[at(i)]={c,p:d.powers?.[i]||null}});
 assert.equal(findMatches(s).length,0,id+' starts without a match');
 const r=move(s,at(d.a),at(d.b),{book:id});assert.ok(r.valid,id);assert.equal(r.state.moves,s.moves,id+' is free');
 const clears=r.frames.filter(f=>f.kind==='clear'),sorted=x=>[...x].sort((a,b)=>a-b);
 if(id==='copy')assert.equal(r.state.tiles[at(d.b)].p,'row');
 else assert.deepEqual(sorted(clears[0].indices),sorted(d.gone.map(at)),id+' clears what it shows');
 if(d.then){
  assert.deepEqual(sorted(clears[1].indices).filter(i=>d.then.map(at).includes(i)),sorted(d.then.map(at)),id+' sets up its match');
  const fall=r.frames.find(f=>f.kind==='fall').state;
  for(const i of [7,8,9,10])assert.equal(fall.tiles[at(i)].c,d.after[i],id+' slides inward');
 }
 const frames=foldFrames(id),cells=d.cols*d.rows;
 for(const f of frames)assert.equal((f.html.match(/class="dk-mini/g)||[]).length,cells);
 // The fold has happened, and shows its result, inside two seconds.
 const upTo=frames.findIndex((f,i)=>i&&(id==='accordion'?i===2:id==='copy'||id==='book'?i===2:i===3));
 assert.ok(frames.slice(0,upTo).reduce((t,f)=>t+f.ms,0)<=2000,id+' is clear within two seconds');
 assert.doesNotMatch(foldDemo(id)+frames.map(f=>f.html).join(''),/undefined|NaN/);
}
assert.equal(new Set(Object.values(FOLD_ICON)).size,5,'every fold has its own picture');
for(const k of kinds)assert.equal(lesson('fold-'+k)[2],FOLD_ICON[k]);

/* ---- Words ---- */
const taught=Object.fromEntries(introductions.map(([l,id])=>[id,l]));
for(const k of kinds){
 const text=FOLDS[k].rule;assert.ok(text.length<=60,text);
 // No rule names something that arrives later.
 assert.doesNotMatch(text,/pocket|technique|glider/i);
 for(const [id,o] of Object.entries(OBSTACLES))if((taught[id]||Infinity)>foldLevels[k])assert.ok(!text.toLowerCase().includes(o.name.toLowerCase()),k+' mentions '+o.name);
}
assert.equal(FOLDS.book.rule,'Swap two pieces that mirror each other across the middle.');
assert.equal(FOLDS.tear.rule,'Rip out a whole column. Free, once a level.');
{const plain=makeLevel(15),pocket=Array.from({length:700},(_,k)=>301+k).map(l=>makeLevel(l)).find(s=>s.fold);assert.ok(pocket.fold&&!pocket.fold.opened);
 assert.equal(foldRule(plain,'tear'),FOLDS.tear.rule);assert.match(foldRule(pocket,'tear'),/pocket opens/)}

/* ---- At most three taps ---- */
// Returns the number of taps from the Fold button to a made fold.
function taps(s,open,k,last){
 let n=1,now=firstFold(s,open,last),[a,b]=bookFolds(s,k)[0];
 if(now!==k){n++;now=k}
 n++;assert.ok(!foldConfirms(s,now,null,a),'the first tap never folds');
 n++;assert.ok(foldConfirms(s,now,a,b));assert.ok(move(s,a,b,{book:k}).valid);return n;
}
{const s=makeLevel(5);assert.equal(taps(s,['book'],'book','book'),3);assert.equal(firstFold(s,['book'],'tear'),'book')}
{const s=makeLevel(29);for(const k of ['tear','accordion'])assert.equal(taps(s,['book','tear','accordion'],k,k),3,'the last fold opens first')}
{const s=makeLevel(55);assert.ok(!bookFolds(s,'fusion').length);assert.notEqual(firstFold(s,kinds,'fusion'),'fusion');assert.equal(firstFold(s,['fusion'],'fusion'),null);assert.match(foldWait(['fusion']),/two powers/)}
// A column answers wherever it is touched, and its band holds the whole column.
for(const l of [15,29,55,78,112,300]){
 const s=makeLevel(l);
 for(const list of foldBands(s,'tear')){const all=foldTargets(s,'tear',list[0]).filter(i=>i%s.n===list[0]%s.n);assert.deepEqual(list,all);assert.ok(list.every(i=>foldConfirms(s,'tear',list[0],i)&&move(s,...foldEnds('tear',list[0],i),{book:'tear'}).valid),'any tile of the column confirms it')}
 for(const list of foldBands(s,'accordion'))assert.ok(list.every(i=>foldConfirms(s,'accordion',list[0],i)&&move(s,...foldEnds('accordion',list[0],i),{book:'accordion'}).valid));
 assert.ok(!foldConfirms(s,'tear',0,1));
}
// A long swipe folds, a short one is a tap, and one that goes nowhere does nothing.
{const s=makeLevel(5),[a,b]=bookFolds(s)[0],c=40;
 assert.equal(foldSwipe(s,'book',a,c*2,3,c),b);assert.equal(foldSwipe(s,'book',b,-c*2,3,c),a);
 assert.equal(foldSwipe(s,'book',a,-c*2,3,c),-1);assert.equal(foldSwipe(s,'book',a,3,c*2,c),-1);assert.equal(foldSwipe(s,'book',a,c*1.1,0,c),-1,'an ordinary swap is not a fold');assert.equal(foldSwipe(s,'book',a,12,4,c),null);
 const open={shape:'full-sheet',recipe:'first',boss:false},t=makeLevel(15,0,open),i=bookFolds(t,'tear')[3][0];assert.equal(foldSwipe(t,'tear',i,2,c*2,c),i);assert.equal(foldSwipe(t,'tear',i,c*2,2,c),-1);
 assert.equal(foldSwipe(t,'accordion',i,c*2,2,c),i);assert.equal(foldSwipe(t,'accordion',i,2,c*2,c),-1);
 const f=makeLevel(55,0,{...open,shape:'folio'});f.tiles[20].p='row';f.tiles[60].p='bomb';assert.equal(foldSwipe(f,'fusion',20,4*c+5,4*c-6,c),60);assert.equal(foldSwipe(f,'fusion',20,c*2,0,c),-1)}
{const s=makeLevel(55),row=foldRow(s,kinds,'tear').join('');assert.equal(row.match(/data-action="pick-fold"/g).length,5);assert.match(row,/data-id="fusion"[^>]*aria-disabled/);assert.match(row,/data-action="book-fold"/);assert.match(foldSay(s,'tear'),/whole column/)}

/* ---- The guide ---- */
const fresh=(highest,seen={},settings={})=>{const s={highest,mode:'journey',stars:{},seen:{'fold-book':true,'fold-pace':true,...seen},settings,coins:0,streak:0,companions:{0:1},equipped:0,boosts:{cut:0,cross:0,prism:0}};init(s);return s};
const open=l=>Object.assign(makeLevel(l),{introduced:true});
for(const [k,l] of Object.entries(foldLevels)){
 const s=fresh(l),b=open(l);assert.equal(newFold(l,s.seen),k);
 if(k==='fusion'){b.tiles[20].p='row';b.tiles[60].p='bomb'}if(k==='copy')b.tiles[29].p='row';
 assert.equal(guideFor(s,{...b,introduced:false}),null,'not before its card closes');
 assert.equal(guideFor(s,b),k);
 const [x,y]=bestFold(b,k);assert.ok(move(b,x,y,{book:k}).valid,k+' marks a fold that works');
 if(k==='copy')assert.ok(b.tiles[x].p,'the arrow starts at the power');
 // Turned down, already known, switched off, practice, replay or already folded: no guide.
 for(const mark of ['used','skip']){const t=fresh(l);markFold(t,k,mark);assert.equal(guideFor(t,b),null)}
 assert.equal(guideFor(fresh(l,{},{training:false}),b),null);assert.equal(guideFor(fresh(l,{},{hints:false}),b),null);
 for(const mode of ['replay','trial','challenge'])assert.equal(guideFor({...s,mode},b),null);
 assert.equal(guideFor(s,{...b,foldUsed:true}),null);
 // The card goes once it has been played past, and does not come back on a retry.
 metFold(s,b);assert.ok(foldMark(s.seen,k,'met'));assert.equal(newFold(l,s.seen),undefined);assert.equal(guideFor(s,b),k,'a retry may still guide the first fold');
}
// Fusion may wait a few levels for two powers, but only for players who met it here.
{const at=foldLevels.fusion,b=open(at+2);b.tiles.forEach((t,i)=>{if(t&&!b.obstacles[i]&&!t.cargo&&b.tiles.filter(x=>x?.p).length<2)t.p='row'});
 const s=fresh(at+2);assert.equal(guideFor(s,b),null);markFold(s,'fusion','met');assert.equal(guideFor(s,b),'fusion');assert.equal(guideFor(s,{...b,level:at+6}),null)}
// Older players kept their folds from the first table and are not taught them again.
{const s=fresh(29);s.seen={};keepFolds(s);assert.equal(guideFor(s,open(foldLevels.tear)),null)}
// A fold made anywhere is remembered, also from a board saved by an older version.
globalThis.document??={querySelector:()=>null};
{const s=fresh(5),b=open(5);notedFold(s,b,b,'book');assert.ok(foldMark(s.seen,'book','used'));assert.equal(guideFor(s,b),null);skipFold(s,b);assert.ok(!foldMark(s.seen,'book','skip'))}
{const s=fresh(20);s.journey={...makeLevel(20),foldUsed:true,foldKind:'tear'};s.challenge={...makeLevel(9),foldUsed:true};init(s);assert.ok(foldMark(s.seen,'tear','used'));assert.deepEqual(Object.keys(s.seen).filter(k=>k.endsWith('-used')),['fold-tear-used'])}
{const s={highest:1};rememberFolds(s);assert.deepEqual(s,{highest:1})}

/* ---- The loss tip ---- */
{const b=Object.assign(makeLevel(6),{status:'lost',moves:0,partner:0,charge:0}),s=fresh(6);
 const ids=()=>lossTips(s,b).map(t=>t.id);assert.ok(!ids().includes('fold'),'never about something unused');
 markFold(s,'book','met');markFold(s,'book','skip');assert.ok(!ids().includes('fold'));
 markFold(s,'tear','used');assert.ok(!ids().includes('fold'),'only folds open here');markFold(s,'book','used');assert.ok(ids().includes('fold'));
 b.foldUsed=true;assert.ok(!ids().includes('fold'))}

/* ---- Saves ---- */
// Marks travel with a save file. Anything that is not a real mark is refused.
{const s=fresh(6);today(s);prepareExtras(s);prepBenefits(s);prepSchedule(s);for(const k of ['certified','finds','records','stamps'])s[k]??={};
 for(const k of kinds)for(const m of FOLD_MARKS)markFold(s,k,m);
 Object.assign(s,{version:2,settings:{theme:'dark',musicVolume:30,soundVolume:50}});
 const text=encodeSave(s),read=x=>readSave(new Blob([x])),back=await read(text);assert.ok(kinds.every(k=>FOLD_MARKS.every(m=>foldMark(back.seen,k,m))));
 // A note nobody knows is left out, and the rest of the save stays. A known note with a wrong value is refused.
 for(const odd of [{'fold-book-gone':true},{'fold-flap-used':true}])assert.ok(!(Object.keys(odd)[0] in (await read(JSON.stringify({...JSON.parse(text),seen:odd}))).seen));
 for(const bad of [{'fold-book':1},{'fold-book-used':1}])await assert.rejects(read(JSON.stringify({...JSON.parse(text),seen:bad})))}
const css=readFileSync('dist/folds.css','utf8');assert.match(css,/prefers-reduced-motion/);assert.match(readFileSync('dist/index.html','utf8'),/folds\.css/);
console.log('Five demos match the engine. Guide, taps, swipes, marks and the loss tip passed.');
