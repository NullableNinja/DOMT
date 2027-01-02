// Three goals a day from normal levels: possible for everyone, paid once and on the spot.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pickGoals,countGoals,goalView,takeNews,keepNews,fullDays,tallyMove,validGoals,keepsGoals,PAY,ALL} from './dist/daygoals.mjs';
import {goalsCard,goalTicks,goalLine,goalSlip,putAwaySlip} from './dist/daygoals-ui.mjs';
import {prepEvents,finishLevel,validEvents,keepsEvents} from './dist/events.mjs';
import {init,today,dayIndex,recordMove,finishBoard,starsFor} from './dist/progress.mjs';
import {prepSchedule} from './dist/schedule.mjs';
import {prepBenefits} from './dist/benefits.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {makeLevel,move,suggest} from './dist/engine.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
const clone=x=>JSON.parse(JSON.stringify(x)),draw=i=>'['+i+']',D=dayIndex(new Date(2027,2,10));
const make=(highest,day=D,open)=>{const s={coins:0,highest,stars:Object.fromEntries(Array.from({length:highest-1},(_,i)=>[i+1,3])),streak:0,companions:{0:1,1:1},equipped:0,boosts:{cut:0,cross:0,prism:0},
 settings:{theme:'dark',music:true,sound:true,muted:false,musicVolume:40,soundVolume:72,motion:true,haptic:true,training:true},mode:'journey',journey:null};
 if(open)s.schedule={open};init(s);today(s,day);prepareExtras(s);prepBenefits(s);prepSchedule(s);for(const k of ['seen','certified','finds','records','stamps'])s[k]??={};s.note=prepEvents(s,day);takeNews();return s};
const all={wins:9,spare:1,stars:99,rockets:99,planes:99,poppers:99,fired:99,pairs:99,pieces:999,skills:99,cascade:1,color0:99,color1:99,color2:99,color3:99,color4:99};

// Nothing before level 31. Then a different set every day, and nobody is asked for what they do not have.
assert.equal(goalView(make(30,D,{tools:7}),D),null);
{const seen=new Set();
 for(const h of [31,40,70,400,5000]){let last=[];for(let d=D;d<D+60;d++){
  const s=make(h,d,h<36?{tools:7,card:13}:undefined),g=pickGoals(s,d);assert.equal(new Set(g).size,3);g.forEach((k,i)=>{seen.add(k);if(i)assert.notEqual(k,last[i],'two days in a row')});last=g;
  if(h<50)assert.ok(!g.includes('pairs')&&!g.includes('poppers'));if(h<36)assert.ok(!g.includes('skills'));
  const html=goalsCard(s,draw,d),line=goalLine(s,d);assert.match(line,/^Today’s goals(: [0-3] of 3 done| are all done)\.$/);assert.doesNotMatch(html,/undefined|NaN|null|daily puzzle|race|shift|contest|game/i);assert.equal(html.match(/<li/g).length,3);assert.equal(goalTicks(s,d).match(/<i/g).length,3);
 }}
 assert.ok(seen.size>=14);
}
// Each goal pays when it is met, the set pays once, and the clock cannot be used to be paid twice.
{const s=make(200);countGoals(s,all,D);assert.equal(s.coins,PAY[0]+PAY[1]+PAY[2]+ALL);assert.deepEqual(takeNews().map(x=>x.i),[0,1,2,3]);assert.deepEqual(takeNews(),[]);assert.equal(fullDays(s),1);
 const c=s.coins;countGoals(s,all,D);assert.equal(s.coins,c);assert.ok(goalView(s,D).all);
 countGoals(s,all,D+1);assert.equal(s.coins,2*c);assert.equal(fullDays(s),2);
 for(const d of [D,D+1,D]){s.highest+=40;countGoals(s,all,d);assert.ok(goalView(s,d).all)}assert.equal(s.coins,2*c);
 assert.equal(goalView(s,D+2).goals.filter(g=>g.met).length,0);
 // The set is fixed for the day.
 const t=make(49);const before=clone(goalView(t,D));t.highest=300;assert.deepEqual(goalView(t,D),before);
}
// A win counts once. A loss counts only what was cleared.
{const s=make(200),t=s.events.today;t.g=['wins','fired','color3'];t.m=[3,12,60];t.n=[0,0,0];const b={status:'won',boss:null,level:5,moves:6,initialMoves:20};
 finishLevel(s,{...b,status:'lost'},0,D);assert.equal(t.n[0],0);finishLevel(s,b,3,D);assert.equal(t.n[0],1);s.mode='trial';finishLevel(s,b,3,D);assert.equal(t.n[0],1);finishLevel(s,{...b,payday:3},0,D);assert.equal(t.n[0],1);}
// Ordinary play on real boards finishes the day's goals within a few levels, for everyone.
{const need=[];
 for(const h of [26,45,120,333,1502,2871])for(let d=0;d<8;d++){
  const s=make(h,D+d);let n=0,l=h;
  while(!goalView(s,D+d).all&&n<14){
   while(l%10===0)l++;
   const b=s.journey=Object.assign(makeLevel(l++,),{partner:0,charge:0,uses:0});n++;let cur=b;
   while(cur.status==='playing'){
    // A player who uses the coworker when it is full, and joins neighbouring powers when they see them.
    const pairAt=cur.tiles.findIndex((t,i)=>t?.p&&i%cur.n<cur.n-1&&cur.tiles[i+1]?.p&&!cur.obstacles[i]&&!cur.obstacles[i+1]);
    const m=pairAt>=0?{a:pairAt,b:pairAt+1}:suggest(cur);if(!m)break;let r=move(cur,m.a,m.b);if(!r.valid){const k=suggest(cur);r=move(cur,k.a,k.b);if(!r.valid)break}
    const skill=(cur.charge||0)>=18;recordMove(s,r.state,r.frames,skill,false,D+d);s.journey=cur=r.state;
   }
   if(cur.status==='won')finishLevel(s,cur,starsFor(cur),D+d);
  }
  assert.ok(goalView(s,D+d).all,'level '+h+' day '+d+' '+JSON.stringify(s.events.today));need.push(n);
 }
 need.sort((a,b)=>a-b);console.log('Levels for all three goals: median '+need[need.length>>1]+', most '+need.at(-1));
 assert.ok(need[need.length>>1]<=4);
}
// Counting by color reads the board each wave was cleared from.
{const b=makeLevel(40),m=suggest(b),r=move(b,m.a,m.b),t=tallyMove(b,r.frames);assert.ok(t.pieces>=3);assert.ok([0,1,2,3,4].reduce((n,c)=>n+t['color'+c],0)<=t.pieces);assert.ok([0,1,2,3,4].some(c=>t['color'+c]>=3)||b.tiles[m.a].c===5||b.tiles[m.b].c===5);assert.equal(tallyMove(null,r.frames).pieces,t.pieces);}
// The changeover pays finished errands once, today's or an earlier day's.
{for(const late of [0,1,9]){const s=make(200);delete s.events;s.day={id:D,board:5,variant:0,subject:'',bonus:'',stamped:false,attempts:0,best:0,won:false,claimed:['pieces'],pieces:80,made:9,fired:9,paired:0,combo:5,wins:2};s.coins=0;
  today(s,D+late);const note=prepEvents(s,D+late);assert.equal(s.coins,65);assert.equal(note,'Your finished errands paid 65 coins');prepEvents(s,D+late);today(s,D+late+1);prepEvents(s,D+late+1);assert.equal(s.coins,65);}}
// Saves.
{const s=make(200);delete s.note;countGoals(s,{...all,wins:0,spare:0,stars:0},D);const back=await readSave(new Blob([encodeSave(s)]));assert.deepEqual(back.events,clone(s.events));
 const more=clone(s);countGoals(more,all,D);assert.ok(keepsEvents(s,more)&&!keepsEvents(more,s));const gone=clone(s);delete gone.events.done;assert.ok(!keepsEvents(s,gone));
 assert.ok(validGoals({}));assert.ok(!validGoals({today:{id:1}}));assert.ok(keepsGoals({},s.events));assert.ok(validEvents(s));}
// The slip never lies over the next level's goals. Put away unread it comes back after the first move, read it does not.
{takeNews();const up=new Set();globalThis.document={createElement:()=>({setAttribute(){},get isConnected(){return up.has(this)},remove(){up.delete(this)}}),body:{append:e=>up.add(e)}};globalThis.getComputedStyle=()=>({visibility:'visible'});
 const tell=()=>goalSlip({sound(){},buzz(){},motion:false}),list=[{i:0,text:'Win 2 levels',coins:30}];
 putAwaySlip();assert.equal(tell(),0);keepNews(list);assert(tell()>2000);assert.equal(up.size,1);
 putAwaySlip(performance.now()+300);assert.equal(up.size,0);assert(tell()>2000,'it was up too briefly');
 putAwaySlip(performance.now()+2000);assert.equal(up.size,0);assert.equal(tell(),0,'it was read');
 assert.match(readFileSync('dist/app.mjs','utf8'),/function enterLevel\(\)\{\n returnBrief=false;putAwaySlip\(\)/)}
console.log('Goals: fresh each day, always possible, paid once and on the spot.');
process.exit(0);
