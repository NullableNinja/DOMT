// Each big boss has a character of his own, made from what a player knows. See dist/big-bosses.mjs.
import assert from 'node:assert/strict';
import {createToasts} from './dist/toasts.mjs';
import {CAMPAIGN} from './dist/level-catalog.mjs';
import {makeLevel,move,legalMoves,suggest,guardianClock,bookFolds,BOSSES} from './dist/engine.mjs';
import {BIG,bigBoss,beatOf,throwsOf,marksOf,tacticOf} from './dist/big-bosses.mjs';
import {STYLES,styleOf,openMarks,validAims,blockDamage} from './dist/boss-aim.mjs';
import {bossLine,countdown} from './dist/boss-marks.mjs';
import {previews} from './dist/objectives.mjs';
import {introductions,practice,bossPlan} from './dist/curriculum.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
import {init,today} from './dist/progress.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {prepBenefits} from './dist/benefits.mjs';
import {policy} from './play-policy.mjs';
const levels=Object.keys(BIG).map(Number);
assert.deepEqual(levels,[50,100,150,200,250,300,400,500,600,700,800,900,1000]);
// How they were in 2.9.3: board, first thing, later thing, turn. A fight begun then must keep its old boss.
const before={50:['cuff-link','bubble','crate',''],100:['full-sheet','crate','slime',''],150:['necktie','crate','slime',''],200:['spool','crate','slime',''],250:['mouse-pad','ink','bubble',''],300:['book-stand','crate','frost',''],400:['shelves','crate','crate',''],500:['bow-tie','ink','frost',''],600:['envelope','bubble','bubble',''],700:['paper-gavel','frost','frost',''],800:['punch-card','bubble','ink',''],900:['headphones','crate','crate',''],1000:['coffee-mug','crate','ribbon','']};
const taught=Object.fromEntries(introductions.map(([level,rule])=>[rule,Math.max(level,...Object.entries(practice).filter(([,r])=>r===rule).map(([n])=>+n))]));
const save=journey=>{const s=init({version:2,mode:'journey',coins:180,highest:journey.level,stars:Object.fromEntries(Array.from({length:journey.level-1},(_,i)=>[i+1,3])),streak:0,boosts:{cut:0,cross:0,prism:0},companions:{0:1},equipped:0,settings:{theme:'dark',music:true,sound:true,muted:false,musicVolume:40,soundVolume:72,motion:true,haptic:true,training:true},journey});
 today(s);prepareExtras(s);prepBenefits(s);for(const k of ['seen','certified','finds','records','stamps'])s[k]??={};return s};
const faces=new Map();let strikes=0;
for(const level of levels){
 const p=BIG[level],s=makeLevel(level),label='Level '+level;
 assert.equal(bigBoss(s),p,label);assert.equal(s.shape,p.sheet.shape);assert.equal(s.moves,p.sheet.moves);assert.equal(s.maxHP,p.sheet.bossHP);assert.ok(bookFolds(s).length,label+' has no opening fold');
 // Nobody else is taken for him.
 const [shape,hazard,late,twist]=before[level];for(const tactic of [undefined,{hazard,late,twist},{hazard,late},{hazard}])assert.equal(bigBoss({...s,shape,tactic}),null);
 assert.equal(bigBoss({...s,tactic:{hazard,late,twist}}),null,label);assert.equal(bigBoss({...s,level:level+10}),null);assert.equal(bigBoss({...s,aims:undefined}),null);
 // Only things that are taught and practiced, and only known ways to mark.
 for(const rule of [...p.throws.flat(),...({seams:['seams'],sideways:['wind'],reverse:['wind']}[p.twist]||[])])assert.ok(taught[rule]<level,label+' brings '+rule+' too early');
 for(const way of p.marks)assert.ok(STYLES[way]);assert.ok(p.throws.every(t=>t.length>=1&&t.length<=3)&&p.beat.every(n=>n>=1&&n<=4));
 // One sentence on the card. The change at half health stays a secret until it happens.
 assert.equal(bossLine(s),p.says);assert.match(p.says,/^[A-Z][^.!?]+\.$/);assert.ok(p.says.length<=84&&p.then.length<=56,label+' talks too much');
 assert.ok(!previews(s).join(' ').includes(p.then)&&!/half health/i.test(previews(s).join(' ')));assert.ok(countdown(s,1).length<=34,countdown(s,1));
 const face=[p.throws.join('|'),p.marks.join(),p.beat.join(),p.twist].join(' / ');assert.ok(!faces.has(face),label+' plays like '+faces.get(face));faces.set(face,level);
 const prior=BIG[levels[levels.indexOf(level)-1]];if(prior)assert.ok(prior.throws[0].join()!==p.throws[0].join()||prior.marks.join()!==p.marks.join());
 // Two whole fights: the beat, the number of marks, what falls, and a stored board at every turn.
 for(const blocks of [true,false]){
  let b={...makeLevel(level)},last=null,ways=new Set();const bot=policy(level+blocks*9,{blocks});
  while(b.status==='playing'){
   if(b.aims.length){
    const want=throwsOf(b),way=marksOf(b),at=i=>[Math.floor(i/b.n),i%b.n],cells=b.aims.map(a=>at(a.i));ways.add(way);
    assert.ok(b.aims.length<=want.length&&b.aims.every((a,k)=>want.includes(a.type)),label);assert.equal(guardianClock(b).remaining,1);assert.ok(validAims(b));
    if(way==='row'&&new Set(cells.map(c=>c[0])).size>1)ways.add('scattered');
    if(level===50&&b.aims.length===2){assert.deepEqual(b.aims.map(a=>a.type),['tape','bubble']);assert.equal(b.tiles[b.aims[0].i].c,b.tiles[b.aims[1].i].c,'The pair does not match')}
    if(level===400&&b.aims.length===2)assert.ok(Math.abs(cells[0][0]-cells[1][0])+Math.abs(cells[0][1]-cells[1][1])>=4,'Not two corners '+cells);
   }
   if(b.turn%4===1){const back=(await readSave(new Blob([encodeSave(save({...b,partner:0,charge:0,uses:0}))]))).journey;assert.deepEqual(back.aims,b.aims);assert.equal(bigBoss(back),p)}
   const m=bot.choose(b),r=move(b,m.a,m.b);if(r.frames.some(f=>f.kind==='attack')){strikes++;if(last!==null&&last.phase===b.phase)assert.equal((r.state.turn-last.turn)%beatOf(b),0,label);last={turn:r.state.turn,phase:b.phase}}
   if(r.state.phase!==b.phase&&r.state.status==='playing')assert.deepEqual(r.state.aims,[],'A breath when the phase begins');
   b=r.state;
  }
  if(p.marks.length>1&&b.turn>10)assert.ok(ways.size>1,label+' always aims the same way');
 }
 // The hint wins with a move to spare.
 let h=makeLevel(level);while(h.status==='playing'){const a=suggest(h);h=move(h,a.a,a.b,{record:false}).state}assert.ok(h.status==='won'&&h.moves>=1,label+' beats the hint');
}
// Crates used to fall everywhere. One of the big bosses keeps them.
assert.equal(levels.filter(l=>BIG[l].throws.flat().includes('crate')).length,1);
// All other bosses keep the beat and the ways they had.
for(let l=10;l<=1200;l+=10)if(!BIG[l]){const s=makeLevel(l);assert.equal(bigBoss(s),null);assert.equal(beatOf(s),3);assert.equal(throwsOf(s),null)}
// His board is not one of the nine before him, nor somebody else's page.
for(const l of levels){const ten=CAMPAIGN.slice(l-10,l);assert.equal(new Set(ten.map(p=>p.shape)).size,10,l+' repeats a board of his ten');const own=CAMPAIGN[l-1],same=p=>[p.recipe,p.shape,p.extra].join('/')===[own.recipe,own.shape,own.extra].join('/');assert.equal(CAMPAIGN.slice(0,1000).filter(same).length,1,l+' is a page that exists')}

// A fight from 2.9.4 goes on as it began, told by its health. So the new health must be another.
for(const l of levels){const p=BIG[l];if(!p.was)continue;assert.notEqual(p.sheet.bossHP,p.was.hp);
 const now=makeLevel(l),then={...now,maxHP:p.was.hp,bossHP:p.was.hp};assert.deepEqual(marksOf(then),p.was.marks[0]);assert.equal(bossLine(then),p.was.says);assert.deepEqual(marksOf(now),p.marks[0]);
 assert.equal(blockDamage(then),24);assert.equal(blockDamage(now),Math.round(now.maxHP*.12))}

// What the line under his health promises is what happens: a strike lands after just that many moves, or is blocked.
for(const l of levels){let s=makeLevel(l),due=null,half=false;
 while(s.status==='playing'){const n=guardianClock(s).remaining;if(due!=null)assert.equal(n,due,l+' counts wrong at '+s.turn);
  const m=suggest(s),marked=!!s.aims.length,was=s.phase;if(n===1)assert.ok(marked,l+' promises a strike nobody can see at '+s.turn);else assert.ok(!marked);
  s=move(s,m.a,m.b).state;if(s.phase!==was){half=true;assert.ok(guardianClock(s).remaining>1,l+' has no breath');due=null}else due=n>1?n-1:null}
 assert.ok(half,l+' has no second half')}

/* ---- What changes at half health is heard out ---- */
{const shown=[];let slips=2;const t=createToasts({show:m=>shown.push(m),hide(){},covered:()=>false,free:()=>!slips,clear(){slips=0},wait:()=>0});t.toast('Plain.');assert.deepEqual(shown,[]);t.toast('Now two.',true);assert.deepEqual(shown,['Now two.']);assert.equal(slips,0)}
{
 const said=[],jobs=[];let now=0;
 const run=ms=>{const end=now+ms;for(;;){const j=jobs.filter(j=>!j.gone&&j.at<=end).sort((a,b)=>a.at-b.at)[0];if(!j)break;j.gone=true;now=j.at;j.f()}now=end};
 const t=createToasts({show:m=>said.push(now+' '+m),hide:()=>said.push(now+' -'),covered:()=>false,wait:(f,ms)=>{const j={f,at:now+ms};jobs.push(j);return j}});
 // The stand-in clock has no clearTimeout, so each message here ends before the next one starts.
 t.toast('Now two blots.',true);run(300);t.toast('Golden Paper!');t.toast('Pip is ready!');run(1000);assert.deepEqual(said,['0 Now two blots.']);
 run(900);assert.deepEqual(said.slice(1),['2100 -','2100 Pip is ready!']);run(2100);assert.equal(said.at(-1),'4200 -');
 t.toast('Now three.',true);t.drop();t.toast('On the map.');assert.match(said.at(-1),/On the map/);
}

console.log('Big bosses: '+levels.length+' characters, '+strikes+' strikes on their own beat, strict saves, old fights untouched.');
