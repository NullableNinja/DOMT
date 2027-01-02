// A new player meets one feature at a time. Older saves keep everything they had.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {SCHEDULE,GAP,VIEWS,prepSchedule,validSchedule,dueIntro,introduce,QUIET_START,isOpen,opensAt,opensText,hasCard,lessonDue,calmLevel,closedFeature} from './dist/schedule.mjs';
import {foldLevels as foldTable} from './dist/curriculum.mjs';
import {introCard,laterCard,keptFor,lateIntro} from './dist/intros.mjs';
import {makeLevel,OBSTACLES} from './dist/engine.mjs';
import {encounterKeys} from './dist/training.mjs';
import {init,finishBoard,today} from './dist/progress.mjs';
import {prepBenefits,collectBenefits} from './dist/benefits.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {homeView,nudges} from './dist/home.mjs';
import {storeyHTML} from './dist/map.mjs';
import {thingsPage,staffDoors} from './dist/places.mjs';
import {FIRST} from './dist/cocoa.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
import {createVault} from './dist/safekeep.mjs';

const draw=i=>'['+i+']',ids=SCHEDULE.map(f=>f.id),carded=SCHEDULE.filter(f=>!QUIET_START.includes(f.id)),late=new Set(['pets']);
const base=(highest=1)=>({coins:180,highest,stars:Object.fromEntries(Array.from({length:highest-1},(_,i)=>[i+1,3])),streak:0,companions:{0:1},equipped:0,boosts:{cut:3,cross:3,prism:2},
 settings:{theme:'dark',music:true,sound:true,muted:false,musicVolume:40,soundVolume:72,motion:true,haptic:true,training:true},mode:'journey',journey:null});
const load=s=>{init(s);today(s);prepareExtras(s);prepBenefits(s);prepSchedule(s);for(const k of ['seen','certified','finds','records','stamps'])s[k]??={};return s};

// The table itself.
assert.deepEqual(SCHEDULE.map(f=>f.at),SCHEDULE.map(f=>f.at).sort((a,b)=>a-b));
for(const [i,f] of carded.entries()){
 assert.ok(calmLevel(f.at),f.id+' is planned for a calm level');
 if(i)assert.ok(f.at-carded[i-1].at>=GAP,f.id+' is too close');
}
assert.equal(new Set(ids).size,ids.length);


// Folds may move. Treat every level either table uses as busy.
const foldLevels=new Set([5,12,16,19,24,...Object.values(foldTable)]);
// `spaced` stands in for a campaign that teaches a board rule every six levels.
function play(to,spaced=false){
 const busy=(s,b,keys,l)=>spaced?b.boss!==null||foldLevels.has(l)||l%6===2||l===1:hasCard(s,b,keys,foldLevels.has(l));
 const s=load(base()),intros=[],interruptions={};
 for(let l=1;l<=to;l++){
  assert.equal(s.highest,l);
  const b=makeLevel(l),keys=encounterKeys(b);let n=0;
  // Home after the last win, then straight into the level. Both places may offer.
  for(let visit=0;visit<3;visit++){
   const f=dueIntro(s);
   if(!f||busy(s,b,keys,l))continue;
   assert.ok(f.at<=l);const card=introCard(s,f,draw,'');
   assert.equal(card.match(/<button/g).length,1);assert.equal(card.match(/dk-rule/g).length,1);assert.doesNotMatch(card,/undefined|NaN|null/);
   introduce(s,f.id);intros.push([f.id,l]);n++;
  }
  if(busy(s,b,keys,l))n++;
  const fresh=keys.filter(k=>lessonDue(s,k)).sort((a,c)=>Object.hasOwn(OBSTACLES,c)-Object.hasOwn(OBSTACLES,a));
  for(const k of b.boss!==null?keys:fresh.slice(0,2))s.seen[k]=true;
  if(l===1)s.seen.intro=true;
  interruptions[l]=n;assert.ok(n<=1,'level '+l+' has '+n+' interruptions');
  // A closed feature never speaks up, and its tab says when it opens.
  const ready=nudges(s).join(''),home=homeView(s,draw)+storeyHTML(s,Math.floor((l-1)/10),draw);
  const says={payday:/data-due="payday"/,mail:/data-due="mail"/};
  for(const [id,re] of Object.entries(says))if(!isOpen(s,id))assert.doesNotMatch(ready,re,id+' at '+l);
  if(!isOpen(s,'seals'))assert.doesNotMatch(home,/✪/);
  s.journey=Object.assign(b,{partner:0,charge:0,uses:0,introduced:true,status:'won',bossHP:0,turn:5});
  for(const g of b.goals)g.done=g.total;
  assert.equal(dueIntro(s),null,'no introduction mid-level');
  assert.ok(finishBoard(s,b));
 }
 return {s,intros,interruptions};
}
for(const spaced of [false,true]){
 const {s,intros}=play(190,spaced);
 assert.deepEqual(intros.map(x=>x[0]),carded.map(f=>f.id),'every feature with a card arrives once, in order');
 assert.ok(ids.every(id=>isOpen(s,id)));
 // The first hundred levels stay calm: eleven features, five cards, far apart.
 assert.ok(SCHEDULE.filter(f=>f.at<=100).length<=11);const early=intros.filter(x=>x[1]<=100);assert.ok(early.length<=5);for(let i=1;i<early.length;i++)assert.ok(early[i][1]-early[i-1][1]>=10);
 for(const [i,[id,l]] of intros.entries()){
  assert.ok(calmLevel(l)&&makeLevel(l).boss===null,id+' at '+l);
  if(i)assert.ok(l-intros[i-1][1]>=GAP,id+' came '+(l-intros[i-1][1])+' levels after '+intros[i-1][0]);
 }
 assert.equal(dueIntro(s),null);
 for(const [id,l] of intros)assert.ok(Math.abs(l-FIRST)>=GAP,'the first cocoa keeps its distance from '+id);
 console.log((spaced?'A rule every six levels':'This campaign')+' · '+intros.map(x=>x.join(' ')).join(' · '));
 if(spaced)for(const [id,l] of intros)assert.ok(l<=SCHEDULE.find(f=>f.id===id).at+6,id+' waited until '+l);
}

// Honest labels: a feature never opens before the level its tab shows.
{const s=load(base(4));s.schedule={open:{}};
 assert.equal(opensAt(s,'file'),128);assert.match(opensText(s,'file'),/^Opens at level \d+$/);
 assert.equal(closedFeature(s,{action:'hq'}).id,'hq');assert.equal(closedFeature(s,{action:'eb-open',view:'gold'}).id,'gold');
 assert.equal(closedFeature(s,{action:'settings'}),null);assert.equal(closedFeature(s,{action:'jump'}),null);
 const doors=thingsPage(s,draw)+staffDoors(s,draw);assert.equal(doors.match(/dr later/g).length,9);assert.match(doors,/Collection<\/b><small>Opens at level \d+</);
 assert.ok(closedFeature(s,{action:'events'}));
 for(const f of SCHEDULE)assert.equal((laterCard(s,f,draw,'').match(/<button/g)||[]).length,1);
 s.schedule.open.shredder=37;s.highest=40;
 assert.equal(closedFeature(s,{action:'events'}),null);assert.equal(closedFeature(s,{action:'eb-open',view:'assist'}),null);
}
// Shuffle and Payday open at their level without a card, and nothing new goes into the save.
{const s=load(base(2)),at=id=>SCHEDULE.find(f=>f.id===id).at;s.schedule={open:{}};for(const l of [2,...QUIET_START.flatMap(id=>[at(id)-1,at(id)])]){s.highest=l;assert.deepEqual(QUIET_START.filter(id=>isOpen(s,id)),QUIET_START.filter(id=>at(id)<=l),'at '+l)}
 assert.deepEqual(s.schedule,{open:{}});s.highest=8;assert.equal(opensText(s,'goals'),'Opens at level 31');assert.equal(opensText(s,'payday'),'Opens at level 11');assert.equal(opensAt(s,'shuffle'),null);}
// Today's File moved from 45 to 128. Whoever had it keeps it, and whoever had not meets it later. Asked only once.
// Saves from the busier office have other numbers in that mark. They had the file as well.
for(const old of [0,19,102])for(const [h,had] of [[44,false],[96,true]]){const s=load(base(h));s.schedule={open:{tools:7,events:old}};prepSchedule(s);assert.equal(isOpen(s,'file'),had,old+' at '+h);assert.equal(s.schedule.open.events,4);s.highest=60;prepSchedule(s);assert.equal(isOpen(s,'file'),had,'only once')}
{for(const [h,had] of [[30,false],[44,false],[45,true],[60,true],[127,true]]){const s=load(base(h));s.schedule={open:{tools:7,events:2}};prepSchedule(s);assert.equal(isOpen(s,'file'),had,'at '+h);prepSchedule(s);assert.equal(s.schedule.open.events,4);assert.ok(validSchedule(s));
  s.highest=Math.max(h,90);prepSchedule(s);assert.equal(isOpen(s,'file'),had);s.highest=128;assert.ok(isOpen(s,'file'))}
 assert.ok(SCHEDULE.filter(f=>f.at<100).length<=10);}
// Players part way through the earlier order keep everything they had, get the clock without a card, and wait their turn for the rest.
{const old=[['shuffle',3],['tools',9],['staff',16],['payday',23],['shredder',29],['streak',36],['hq',43],['gold',49],['stamps',57],['seals',64],['trips',72],['mail',78],['daily',86],['races',93],['events',102],['shifts',109],['card',116],['games',123],['goals',129]];
 for(let n=1;n<old.length;n++){
  const s=load(base(old[n-1][1]+1));s.schedule={open:Object.fromEntries(old.slice(0,n))};prepSchedule(s);assert.ok(validSchedule(s));
  for(const [id] of old.slice(0,n))assert.ok(isOpen(s,id));
  const first=carded.find(f=>!isOpen(s,f.id));if(!first)continue;
  for(let l=s.highest,found=0;l<s.highest+160&&!found;l++){const t={...s,highest:l,journey:null},f=dueIntro(t);if(f){assert.equal(f.id,first.id);assert.ok(l-old[n-1][1]>=GAP);found=1}}
  if(s.highest>=13)assert.ok(isOpen(s,'card'));
 }}
// Quiet prizes are paid in full and listed later.
{const noisy=load(base(29)),quiet=load(base(29));quiet.schedule={open:{}};
 const frames=[{kind:'clear',gilded:[2],removedObstacles:Array(13).fill(1)}],next=()=>({level:29,tiles:[],status:'won',turn:3,rng:1});
 assert.match(collectBenefits(noisy,next(),frames),/Golden/);assert.equal(collectBenefits(quiet,next(),frames),'');
 assert.equal(quiet.coins,noisy.coins);assert.deepEqual(quiet.boosts,noisy.boosts);assert.deepEqual(quiet.benefits.gold,noisy.benefits.gold);
 assert.equal(keptFor(quiet,'gold'),'1 gold sheet');
}
// Saves from before the schedule.
for(const level of [4,12,39,120,1500]){
 const old=load(base(level));delete old.schedule;const before=JSON.stringify(old);
 prepSchedule(old);// The drafting table is new for everybody and leaves no mark, so that older versions still read the save.
 assert.ok(ids.every(id=>late.has(id)||id==='scrapbook'||(id==='maker'?isOpen(old,id)===(level>=114):id==='watch'?isOpen(old,id)===(level>=142):isOpen(old,id))),'level '+level);assert.ok(!('maker' in old.schedule.open));
 // Everyone meets the pets through their card: once, late, and never on top of another.
 assert.ok(!isOpen(old,'pets'));if(level<154)assert.equal(dueIntro(old),null);else{old.highest=level+2;assert.equal(dueIntro(old).id,'pets');old.highest=level;introduce(old,'pets');assert.equal(dueIntro(old),null)}
 const {schedule,...rest}=old;assert.equal(JSON.stringify(rest),before);
 assert.ok(['shop','hq','daily','companions','events','things','album','paydays','streak'].every(action=>!closedFeature(old,{action})));
 const wasPlayable=JSON.parse(before);assert.deepEqual(nudges(old),nudges(wasPlayable));
 for(let l=level;l<level+60;l++){old.highest=l;assert.ok(!dueIntro(old)||l>=154&&!isOpen(old,'pets')&&dueIntro(old).id==='pets')}
}
for(const [level,open] of [[1,[]],[2,[]],[3,['shuffle']]]){const s=load(base(level));assert.deepEqual(Object.keys(s.schedule.open),[...open,'events'])}
// The marker survives export, import, reload and recovery. Old files still load.
{const s=load(base(20));s.schedule={open:{shuffle:3,tools:9,card:13,staff:19}};const want=JSON.stringify(s.schedule);
 assert.equal(JSON.stringify((await readSave(new Blob([encodeSave(s)]))).schedule),want);
 const disk={};const storage={getItem:k=>disk[k]??null,setItem:(k,v)=>{disk[k]=String(v)},removeItem:k=>{delete disk[k]}};
 const vault=createVault('k','2.4.2',storage);vault.load();assert.ok(vault.store(s));
 delete disk.k;
 assert.equal(JSON.stringify(createVault('k','2.4.2',storage).load().schedule),want);
 delete s.schedule;const old=await readSave(new Blob([encodeSave(s)]));assert.equal(old.schedule,undefined);prepSchedule(old);assert.ok(isOpen(old,'hq'));
 for(const bad of [{},{open:{nope:1}},{open:{hq:-1}},{open:{hq:1},x:1},null]){assert.ok(!validSchedule({schedule:bad}));const t={...base(50),schedule:bad};prepSchedule(t);assert.ok(isOpen(t,'hq'))}
}
const app=readFileSync('dist/app.mjs','utf8');
assert.match(app,/schedule:undefined/,'picking a later chapter keeps the whole office open');
// Older saves had everything switched on and nothing explained. What Home offers them gets its card once,
// one at a time and six levels apart. Anybody who opened a letter or heard of it before is left alone.
{const s=load(base(96));assert.equal(dueIntro(s),null);assert.equal(s.schedule.open.mail,0);
 assert.match(nudges(s).join(''),/Night Mail.*A small mystery\. \d+ letters to open/s);assert.match(nudges(s).join(''),/nm-icon/);
 const f=lateIntro(s);assert.equal(f.id,'mail');assert.match(introCard(s,f,draw,''),/In case you missed it.*Night Mail/s);
 assert.equal(lateIntro({...s,highest:95}),null);assert.equal(lateIntro({...s,highest:100}),null);
 introduce(s,'goals');assert.equal(lateIntro(s),null,'not on the level of another card');for(let l=97;l<102;l++)assert.equal(lateIntro({...s,highest:l}),null);
 s.highest=102;assert.equal(lateIntro(s).id,'mail');introduce(s,'mail');s.highest=112;assert.equal(lateIntro(s),null);assert.ok(validSchedule(s));
 const knows=load(base(96));knows.extras.read[1]=true;assert.equal(lateIntro(knows),null);assert.doesNotMatch(nudges(knows).join(''),/small mystery/);
 const young=load(base(96));young.schedule={open:{shuffle:3,tools:7,mail:80}};assert.equal(lateIntro(young),null);}
console.log('One interruption at most between levels. Saves at 4, 12, 39, 120 and 1,500 keep every feature.');

// A name that 2.9.4 does not know would make it refuse the whole save. What came after it is open by its level alone.
{const KNOWN=new Set('shuffle tools payday hq card stamps staff goals shredder streak bring gold seals trips file mail pets daily races events shifts games'.split(' '));
 for(const highest of [1,3,4,62,141,142,160,1500])for(const schedule of [undefined,{open:{}},{open:{shuffle:3,tools:7,events:3}}]){
  const s=load({...base(highest),...(schedule?{schedule:JSON.parse(JSON.stringify(schedule))}:{})});
  for(const s2 of [s,load(JSON.parse(JSON.stringify(s)))]){
   for(const id of Object.keys(s2.schedule.open))assert.ok(KNOWN.has(id),id+' at '+highest);
   // So an old save waits for 142 like everybody, and whoever is past it keeps the page on every start.
   assert.equal(isOpen(s2,'watch'),highest>=142,'watch at '+highest);
  }
 }}
