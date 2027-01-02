// Folded gems and pets: what is earned, that nothing is paid twice or lost, and that colours land
// where they should. Ends with simulated players against the amounts promised in docs/gems-and-pets.md.
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {SOURCES,ranksAt} from './dist/caseladder.mjs';
import {WAYS,earned,spent,gems,counts,keepsGems,gemSheet} from './dist/gems.mjs';
import {PETS,TAGS,petOf,owns,lookOf,setLook,offer,adopt,bring,stayHome,company,friendship,countWin,charmsOpen,validPets,prepPets,keepsPets,deedOf,waiting,doorOpen,nextUp,pickNext,petsNew} from './dist/pets.mjs';
import {petsPage,petPage,petAction,mapTrail,boardPal,boardWalk,WORDS} from './dist/pets-ui.mjs';
import {CHARMS,PET_POSES,petFigure} from './dist/pet-art.mjs';
import {SHEETS} from './dist/pet-sheets.mjs';
import {LINES,JOKES,STORIES,HELLO} from './dist/pet-story.mjs';
import {PAPERS,PATTERNS,recolour} from './dist/recolour.mjs';
import {init,today,prepBoard} from './dist/progress.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {prepBenefits} from './dist/benefits.mjs';
import {prepSchedule,isOpen} from './dist/schedule.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
import {makeLevel} from './dist/engine.mjs';
import {createVault} from './dist/safekeep.mjs';
const clone=x=>JSON.parse(JSON.stringify(x));
const base=(highest=200,x={})=>{const s={coins:180,highest,stars:Object.fromEntries(Array.from({length:highest-1},(_,i)=>[i+1,3])),streak:0,companions:{0:1,1:2,7:1},equipped:1,boosts:{cut:3,cross:3,prism:2},
 settings:{theme:'dark',music:true,sound:true,muted:false,musicVolume:40,soundVolume:72,motion:true,haptic:true,training:true},mode:'journey',journey:null,...x};
 init(s);today(s);prepareExtras(s);prepBenefits(s);prepSchedule(s);for(const k of ['seen','certified','finds','records','stamps'])s[k]??={};s.schedule.open.pets=150;prepPets(s);return s};

// Earning. Everything comes from records the save has always kept, so the past is paid.
{const s=base(101);assert.equal(earned(s),10*3+10*8+2*20+30*5);
 s.stats.dailies=4;s.events={weeks:{2900:{p:15},2901:{p:7}}};s.benefits.case={weeks:{2900:{n:30,p:6},2901:{n:18,p:4},2902:{n:17,p:3}}};
 assert.deepEqual(counts(s),{fives:10,bosses:10,fifties:2,stars:30,half:2,story:1,ranks:0,daily:4,goals:1,days:0});assert.equal(earned(s),300+10+5+8+6);
 // Jumping ahead to a later level earns nothing for the levels in between, and a replay pays only for its stars.
 const j=base(101);j.highest=900;assert.equal(earned(j),300);j.stars[100]=1;assert.equal(earned(j),295);
 assert.equal(earned({}),0);assert.ok(keepsGems(j,s)&&!keepsGems(s,j));
 // Retired ways are listed only for somebody they paid.
 assert.doesNotMatch(gemSheet(base(101)),/Weeks with every goal/);assert.match(gemSheet(s),/Weeks with every goal/);assert.match(gemSheet(base(101)),/Solve Today’s File/);}
// Getting a pet. Once, at the shown price, whatever the finger does.
{const s=base(200);const had=earned(s),c=PETS[0];assert.ok(had>=200);assert.equal(offer(s,c),'gems');
 const look=clone(lookOf(s,'crumple'));assert.equal(adopt(s,'crumple'),'gems');assert.deepEqual(s.pets.own,{crumple:200});assert.equal(gems(s),had-200);
 for(let i=0;i<5;i++)assert.equal(adopt(s,'crumple'),null);
 assert.equal(spent(s),200);assert.deepEqual(lookOf(s,'crumple'),look,'the look shown before is the look that comes home');
 const poor=base(20);assert.equal(offer(poor,c),'short');assert.equal(adopt(poor,'crumple'),null);assert.deepEqual(poor.pets.own,{});
 // A finished deed is free even for somebody with plenty of gems.
 poor.stats.clears=5000;s.benefits.case={weeks:Object.fromEntries([1,2,3,4].map(w=>[w+2900,{n:30,p:6}]))};
 assert.equal(adopt(poor,'crumple'),'deed');assert.equal(spent(poor),0);assert.equal(adopt(s,'snippet'),'deed');assert.equal(spent(s),200);assert.equal(poor.pets.on,'crumple');
 for(const id of ['dodo','nope','__proto__','constructor'])assert.equal(adopt(s,id),null);
}
// Pets that are free move in one a day, in the order the player likes. Nobody is lost by staying away.
{const s=base(1604),D=20000,at=d=>({day:d});s.stats.clears=9000;s.stats.made=900;s.stats.paired=900;s.stats.skills=900;
 const all=waiting(s).map(p=>p.id);assert.ok(all.length>6&&!s.pets.day);assert.ok(doorOpen(s,D)&&petsNew(s));assert.equal(nextUp(s).id,all[0]);
 assert.ok(pickNext(s,'vellum')&&!pickNext(s,'snippet')&&!pickNext(s,'nope'));assert.equal(nextUp(s).id,'vellum');assert.ok(validPets(s));
 // Anybody waiting may be let in today, the pick stands for the next day.
 assert.equal(adopt(s,'tack',at(D)),'deed');assert.equal(s.pets.on,'tack');assert.equal(s.pets.next,'vellum');assert.ok(!doorOpen(s,D));
 const same=clone(s.pets);for(const id of all)assert.equal(adopt(s,id,at(D)),null,'one a day');assert.deepEqual(s.pets,same);
 assert.equal(offer(s,petOf('vellum'),D),'soon');assert.equal(adopt(s,'vellum',at(D+1)),'deed');assert.equal(s.pets.on,'tack','a favourite stays');assert.equal(s.pets.next,undefined);
 // What is earned never costs a gem, however rich the player is. Gems still bring anybody else in, and do not use up the day.
 assert.ok(gems(s)>=900);assert.equal(spent(s),0);assert.equal(adopt(s,'quire',at(D+1)),null);assert.equal(adopt(s,'quire',at(D+2)),'deed');
 assert.equal(adopt(s,'snippet',at(D+2)),'gems');assert.equal(spent(s),200);assert.equal(s.pets.on,'snippet');assert.equal(s.pets.day,D+2);
 // A month away, or a clock set back a year: whoever waited is still there.
 const left=waiting(s).length;assert.ok(doorOpen(s,D+40)&&doorOpen(s,D-365));assert.equal(waiting(s).length,left);
 let days=0;for(let d=D+40;waiting(s).length;d++){assert.equal(adopt(s,nextUp(s).id,at(d)),'deed');days++}assert.equal(days,left);assert.equal(nextUp(s),null);assert.ok(validPets(s));
 const back=await readSave(new Blob([encodeSave(s)]));assert.deepEqual(back.pets,s.pets);}
const openPage=(s,id,ask)=>{const o={save:s,root:{querySelector:()=>null,querySelectorAll:()=>[]},navigate(){},render(){}};petAction('pet',{dataset:{id}},o);if(ask)petAction('pet-ask',{dataset:{}},o);return petPage(s)};
// What the page says about it.
{const s=base(1604);s.stats.clears=9000;const today0=petsPage(s);assert.match(today0,/is at the door/);assert.match(today0,/data-action="pet-in"/);assert.ok(today0.indexOf('pz-door')<today0.indexOf('pz-room'));
 adopt(s,nextUp(s).id);const then=petsPage(s);assert.match(then,/comes tomorrow/);assert.doesNotMatch(then,/data-action="pet-in"|at the door|hurry|last chance|only today|left!/i);assert.ok(then.indexOf('pz-door')>then.indexOf('pz-room'));
 for(const ask of [0,1])for(const p of waiting(s)){const page=openPage(s,p.id,ask);assert.match(page,/You earned this one/);assert.doesNotMatch(page,/pet-ask|pet-get|Or today|Adopt [^<]* for/,p.id+' is earned, so no gem button')}
 assert.match(openPage(s,'snippet'),/pet-ask/);assert.match(openPage(s,'snippet'),/Or free: /);openPage(s,'crumple');
 assert.ok(!petsNew(s)||Object.keys(s.pets.looks).length<2);}
// Each deed reads a record the save keeps anyway: just short of it is a price, at it the pet is free.
{const near=(id,f,n)=>{const s=base(150);f(s,n-1);assert.notEqual(offer(s,petOf(id)),'deed',id);f(s,n);assert.equal(offer(s,petOf(id)),'deed',id);assert.equal(adopt(s,id),'deed');assert.equal(spent(s),0)};
 near('crumple',(s,n)=>{s.stats.clears=n},5000);near('tack',(s,n)=>{s.stats.made=n},400);
 near('inkling',(s,n)=>{s.benefits.staff={...s.benefits.staff,field:{1:3,7:n-3}}},10);
 near('snippet',(s,n)=>{s.benefits.case={weeks:Object.fromEntries(Array.from({length:n},(_,i)=>[i+1,{n:30}]))}},4);
 near('greg',(s,n)=>{s.stars={};for(let i=0;i<n/3;i++)s.stars[i+1]=Math.min(3,n-i*3)},1500);
 near('quire',(s,n)=>{s.highest=n*10+1;s.stars=Object.fromEntries(Array.from({length:n},(_,i)=>[(i+1)*10,1]))},25);
 near('glimmer',(s,n)=>{s.stars=Object.fromEntries(Array.from({length:n+40},(_,i)=>[i+1,i<n?3:2]))},250);
 near('tome',(s,n)=>{s.stats.paired=n},150);
 near('mochi',(s,n)=>{s.stats.skills=n},300);
 near('vellum',(s,n)=>{s.highest=n+1;s.stars={[n]:1}},500);
 near('thunderclip',(s,n)=>{s.benefits.case={weeks:Object.fromEntries(Array.from({length:n},(_,i)=>[i+1,{n:30}]))}},30);
 near('ninethirty',(s,n)=>{s.pets.own=Object.fromEntries(PETS.filter(p=>p.id!=='ninethirty').slice(0,n).map(p=>[p.id,0]))},10);
 for(const p of PETS)assert.equal(deedOf({},p).n,0,p.id+' copes with a save that has no records');
 assert.deepEqual(PETS.map(p=>p.id+p.price),['crumple200','snippet200','tack200','inkling200','quire400','glimmer400','tome400','mochi400','vellum700','thunderclip700','greg900','ninethirty900']);}
// A pet is company and nothing else: the coworker, the tools and the board are the same with and without it.
{const s=base(200),before=clone({e:s.equipped,c:s.companions,b:s.boosts}),board=()=>{const b=makeLevel(200),t=clone(s);prepBoard(t,b);return JSON.stringify(b)},plain=board();
 adopt(s,'crumple');assert.equal(company(s).name,'Crumple','the one just adopted comes along');assert.deepEqual({e:s.equipped,c:s.companions,b:s.boosts},before);assert.equal(board(),plain,'the same board, moves and charge');
 assert.ok(!bring(s,'snippet'));assert.ok(!bring(s,'nope'));assert.match(boardPal(s,{status:'won'}),/^<button class="pz-pal".*data-pose="glad"/);assert.match(boardPal(s,{status:'playing'}),/data-pose="idle"/);assert.match(mapTrail(s),/data-pet="crumple"/);
 assert.ok(stayHome(s)&&!stayHome(s));assert.equal(boardPal(s,null)+boardWalk(s,null)+mapTrail(s),'');assert.ok(bring(s,'crumple'));
 assert.deepEqual([0,9,10,39,40,99,100,5000].map(n=>{s.pets.wins.crumple=n;return friendship(s,'crumple')}),['New friend','New friend','Good friend','Good friend','Close friend','Close friend','Best friend','Best friend']);
 for(const f of ['staffroom','app','places','progress'])assert.doesNotMatch(readFileSync('dist/'+f+'.mjs','utf8'),/petName|petMate|onDuty\(save\)|petDoor|Trained by/,f+' leaves the coworkers alone');}
// Looks: kept once picked. Charms open one at a time.
{const s=base(200);adopt(s,'crumple');const look=clone(lookOf(s,'crumple',()=>.99));for(let i=0;i<9;i++)assert.deepEqual(lookOf(s,'crumple'),look);
 assert.ok(!setLook(s,'crumple',2,1));const found=[];for(let i=1;i<=130;i++){const c=countWin(s);if(c)found.push([i,c])}
 assert.deepEqual(found,CHARMS.map((_,i)=>[i*10+10,i+1]));assert.equal(charmsOpen(s,'crumple'),CHARMS.length);assert.ok(setLook(s,'crumple',2,10));
 for(const [p,v] of [[0,6],[1,8],[2,11],[3,12],[4,0],[-1,0],[0,-1],[0,1.5],[0,NaN]])assert.ok(!setLook(s,'crumple',p,v));assert.ok(validPets(s));
 const seen=new Set();let n=0;const roll=()=>{n=(n*1103515245+12345)&0x7fffffff;return n/0x7fffffff};for(let i=0;i<4000;i++){const t={pets:{looks:{}}};const l=lookOf(t,'snippet',roll);seen.add(l.join());assert.equal(l[2],0)}
 assert.ok(seen.size>500);}
// Strict when a save comes in, gentle when the game starts.
{const s=base(200);adopt(s,'crumple');lookOf(s,'snippet');for(let i=0;i<12;i++)countWin(s);assert.ok(validPets(s)&&validPets({}));
 const bad=[null,[],{},{own:{},looks:{}},{...s.pets,x:1},{...s.pets,own:{crumple:199}},{...s.pets,own:{crumple:-200}},{...s.pets,own:{dodo:700}},{...s.pets,own:{}},{...s.pets,on:'snippet'},{...s.pets,on:null},{...s.pets,day:-1},{...s.pets,day:1.5},{...s.pets,day:'20000'},{...s.pets,day:null},{...s.pets,next:'crumple'},{...s.pets,next:'dodo'},{...s.pets,next:null},
  {...s.pets,wins:{crumple:1.5}},{...s.pets,wins:{snippet:3}},{...s.pets,looks:{crumple:[0,0,2,0]}},{...s.pets,looks:{crumple:[9,0,0,0]}},{...s.pets,looks:{crumple:[0,0,0]}},{...s.pets,looks:{crumple:'1,2,3,4'}},{...s.pets,own:JSON.parse('{"__proto__":0}')}];
 for(const pets of bad){const t={...clone(s),pets};assert.ok(!validPets(t),JSON.stringify(pets));prepPets(t);assert.ok(validPets(t));assert.throws(()=>encodeSave({...clone(s),pets}),/not a valid/,JSON.stringify(pets))}
 const t=clone(s);t.pets.looks.crumple=[99,0,0,0];t.pets.wins.crumple='many';prepPets(t);assert.deepEqual(t.pets.own,{crumple:200});assert.equal(t.pets.on,'crumple');assert.ok(t.pets.looks.snippet);
 // A record that went missing never costs the pet or the save.
 const r=clone(s);r.stars={};r.pets.own.crumple=200;assert.ok(validPets(r));prepPets(r);assert.ok(owns(r,'crumple'));assert.equal(gems(r),0);
 const back=await readSave(new Blob([encodeSave(s)]));assert.deepEqual(back.pets,s.pets);
 const old=clone(s);delete old.pets;delete old.schedule.open.pets;const o=await readSave(new Blob([encodeSave(old)]));assert.equal(o.pets,undefined);prepPets(o);assert.deepEqual(o.pets,{own:{},looks:{},wins:{}});
}
// Another device may add to the pets, never take away or pay twice.
{const s=base(200);adopt(s,'crumple');lookOf(s,'crumple');countWin(s);const more=clone(s);more.stars[200]=3;countWin(more);more.benefits.case={weeks:{1:{n:30},2:{n:30},3:{n:30},4:{n:30}}};adopt(more,'snippet');
 assert.ok(keepsPets(s,more)&&!keepsPets(more,s));assert.ok(keepsPets({stars:{}},s));assert.ok(!keepsPets(s,{...clone(s),pets:undefined}));
 const swaps=[x=>{x.pets.own.crumple=0},x=>{delete x.pets.own.crumple;delete x.pets.on},x=>{x.pets.wins.crumple=0},x=>{delete x.pets.looks.crumple},x=>{delete x.stars[150]},x=>{delete x.schedule.open.pets}];
 for(const f of swaps){const t=clone(s);f(t);assert.ok(!keepsPets(s,t),f.toString())}
 const look=clone(s);look.pets.looks.crumple[0]=(look.pets.looks.crumple[0]+1)%6;delete look.pets.on;assert.ok(keepsPets(s,look),'a new look or a day off is fine');
}
// Two tabs: the second cannot spend what the first one spent.
{const disk={},storage={getItem:k=>disk[k]??null,setItem:(k,v)=>{disk[k]=String(v)},removeItem:k=>{delete disk[k]}};
 const one=createVault('k','t',storage);one.load();const s=base(200);assert.ok(one.store(s));
 const two=createVault('k','t',storage),b=two.load();prepPets(b);adopt(s,'crumple');assert.ok(one.store(s));
 adopt(b,'snippet');assert.ok(!two.store(b),'a stale tab is refused, so the game puts its gems back');
 assert.deepEqual(createVault('k','t',storage).load().pets.own,{crumple:200});}
const adoptFree=(s,id)=>{s.pets.own[id]=0;lookOf(s,id)};
// The pages say nothing about money, work or ranks, and never call a pet "yours".
{const s=base(200);let all=petsPage(s)+petPage(s);assert.match(petsPage(s),/Who moves in first/);{const html=petsPage(s),cheap=PETS.filter(p=>p.price===200).length;assert.equal((html.match(/class="pz-card[" ]/g)||[]).length,cheap,'a new player meets the first few');assert.equal((html.match(/class="pz-fold"/g)||[]).length,new Set(PETS.map(p=>p.price)).size-1);for(const p of PETS)assert.ok(html.includes(p.name),p.id+' can be found')}
 
 adopt(s,'crumple');all+=petsPage(s)+petPage(s);assert.match(petsPage(s),/pz-spot with[^>]*data-id="crumple"/);assert.match(petPage(s),/stay home/);stayHome(s);assert.match(petPage(s),/Take Crumple along/);
 for(const p of PETS){assert.ok(all.includes(p.kind)||p.price>200);adoptFree(s,p.id)}
 all=(all+petsPage(s)).replace(/data:image[^)]*/g,'');assert.doesNotMatch(all,/undefined|NaN|\bbuy\b|coming soon|\$|£|€|your Crumple|this is your|on duty|\brank\b|trained|\bjob\b|\bskill\b/i);
 for(let n=0;n<=PETS.length;n++){const t=base(200);for(const p of PETS.slice(0,n))adoptFree(t,p.id);for(const on of [null,...PETS.slice(0,n)]){if(on)bring(t,on.id);const html=petsPage(t);assert.equal((html.match(/class="pz-spot/g)||[]).length,n,'everyone at home is in the room once');assert.equal((html.match(/With you/g)||[]).length,on?1:0)}}
 bring(s,'tack');assert.match(boardWalk(s,{status:'playing'}),/^<span class="pz-walk">.*data-action="pet-hi"/);assert.match(boardPal(s,{status:'playing'}),/data-pet="tack"/,'a seat for short screens');bring(s,'crumple');assert.equal(boardWalk(s,null),'');
 delete s.schedule.open.pets;s.pets.own={};delete s.pets.on;assert.ok(!isOpen(s,'pets'));s.pets.own={crumple:0};prepPets(s);assert.ok(isOpen(s,'pets'),'an owner can always reach the pet');}
// Quire only ever reads from a chapter that is finished, in one short line.
for(const h of [11,154,500,1500])for(let n=0;n<160;n++){const line=WORDS.quire({highest:h},n),at=+line.match(/^From chapter (\d+): “.+”$/)[1];assert.ok(at*10<h||at===1);assert.ok(line.length<125&&!/undefined/.test(line),line)}
// Every button on the pet pages is one the game listens to.
{const s=base(200),app=readFileSync('dist/app.mjs','utf8');let all=petsPage(s)+petPage(s);adopt(s,'crumple');all+=petPage(s)+boardPal(s,null);{const t=base(1604);t.stats.clears=9000;all+=petsPage(t);adopt(t,'vellum');all+=petsPage(t)}for(const [,a] of all.matchAll(/data-action="([\w-]+)"/g))assert.ok(app.includes("case '"+a+"'"),a);}
// Words and pictures are all there.
for(const p of PETS){assert.equal(new Set(LINES[p.id]).size,{200:12,400:16,700:20,900:LINES[p.id].length>20?24:20}[p.price]);assert.ok(LINES[p.id].every(l=>l.length<72),p.id);assert.equal(HELLO[p.id].length,3);for(const page of STORIES[p.id].pages)assert.ok(page.join(' ').split(' ').length<230,p.id);assert.match(SHEETS[p.id].v,/^[0-9a-f]{8}$/);
 assert.equal(SHEETS[p.id].pins.length,6);for(const f of [p.id,p.id+'-parts'])assert.ok(existsSync('dist/pet-'+f+'.webp'));for(const pose of PET_POSES)assert.match(petFigure(p.id,[0,0,1,0],{pose}),new RegExp('data-pose="'+pose+'"'))}
for(const f of ['','-parts'])assert.ok(existsSync('dist/petlets'+f+'.webp'));
assert.equal(new Set(JOKES).size,15);assert.equal(CHARMS.length,10);assert.equal(new Set(TAGS).size,12);
const css=readFileSync('dist/pets.css','utf8');['50% 0','100% 0','0 100%','50% 100%','100% 100%'].forEach((c,k)=>assert.ok(css.includes('[data-pose='+PET_POSES[k+1]+']>i{background-position:'+c+'}')));

// Recolouring: bare pixels in, each part gets its colour, the rest is left alone, in slices or at once.
{const w=96,h=64,px=new Uint8ClampedArray(w*h*4),parts=new Uint8ClampedArray(w*h*4);
 const K=i=>(i+(i/w|0))%4;for(let i=0;i<w*h;i++){const k=K(i);px.set(k===0?[200,150,80,255]:k===1?[60,90,140,255]:k===2?[250,30,40,255]:[9,9,9,0],i*4);parts.set(k===0?[255,0,0,255]:k===1?[0,255,0,255]:[0,0,0,255],i*4)}
 const pin={patch:{x:50,y:50,turn:0,rx:.01,ry:.01}},sheet={main:157,second:87,pins:Array(6).fill(pin)},outs=[];
 for(let p=0;p<PAPERS.length;p++){const out=recolour(px,parts,w,h,sheet,p,0);outs.push(out);
  const tone=(k,hex)=>{const want=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));let sum=[0,0,0],n=0;for(let i=0;i<w*h;i++)if(K(i)===k){for(let c=0;c<3;c++)sum[c]+=out[i*4+c];n++}sum.forEach((v,c)=>assert.ok(Math.abs(v/n-want[c])<45,PAPERS[p].name+' '+sum.map(v=>v/n|0)+' '+want))};
  tone(0,PAPERS[p].main);tone(1,PAPERS[p].second);
  for(let i=0;i<w*h;i++)if(K(i)===2)assert.deepEqual([...out.slice(i*4,i*4+4)],[250,30,40,255]);for(let i=0;i<w*h;i++)if(K(i)===3)assert.equal(out[i*4+3],0);
  const cut=new Uint8ClampedArray(px.length);for(let y=0;y<h;y+=10)recolour(px,parts,w,h,sheet,p,0,cut,y,Math.min(h,y+10));assert.deepEqual(cut,out)}
 // Blush goes back on top of any paper, a pattern can sit on the second colour, and one pose alone matches the sheet.
 const rosy=parts.slice();for(let i=0;i<w*h;i++)if(K(i)===0)rosy[i*4+2]=255;const pink={...sheet,blush:'#ff2060'},a=recolour(px,rosy,w,h,pink,0,0);let more=0,less=0;for(let i=0;i<w*h;i++)if(K(i)===0){more+=a[i*4]-outs[0][i*4];less+=a[i*4+1]-outs[0][i*4+1]}assert.ok(more>0&&less<0);
 const big={...pin,patch:{x:50,y:50,turn:0,rx:40,ry:40}},moved=(o,q)=>{let n=0;for(let i=0;i<w*h;i++)if(K(i)===q&&[0,1,2].some(c=>o[i*4+c]!==outs[1][i*4+c]))n++;return n};
 const on1=recolour(px,parts,w,h,{...sheet,pins:Array(6).fill(big)},1,0),on2=recolour(px,parts,w,h,{...sheet,pins:Array(6).fill(big),patch:'second'},1,0);assert.ok(moved(on1,0)&&!moved(on1,1)&&!moved(on2,0)&&moved(on2,1));
 const one=recolour(px,parts,w,h,sheet,2,0,undefined,0,h/2,w/3);for(let y=0;y<h/2;y++)for(let x=0;x<w/3;x++)for(let c=0;c<4;c++)assert.equal(one[(y*w+x)*4+c],outs[2][(y*w+x)*4+c]);
 assert.equal(new Set(outs.map(o=>o.join())).size,PAPERS.length);assert.equal(PATTERNS.length,8);}

// Simulated players, 400 of each kind for a year from level 150. The daily part is being replaced, so
// it is counted by itself: base is levels and weekly stories, daily is 2 for each day played.
// Stars are dealt evenly from one to three, as fair play on levels 150 to 2,600 does (2.0 a win). Replays are left out.
// 1.55 boards a win: some are lost and tough ones count twice (weekly-sim.mjs).
const PROMISE={casual:[15,3,51,65],regular:[40,5,130,152],keen:[98,7,280,312]};
let seed=7;const rnd=()=>{seed=Math.imul(seed^seed>>>15,seed|1);seed^=seed+Math.imul(seed^seed>>>7,seed|61);return((seed^seed>>>14)>>>0)/4294967296};
for(const [name,[levels,days,low,high]] of Object.entries(PROMISE)){
 let total=0,daily=0;const weeks=52,players=400,first=[];
 for(let p=0;p<players;p++){
  const s={highest:150,stars:{},benefits:{case:{weeks:{}}},stats:{dailies:0}};let got=0;
  for(let w=0;w<weeks;w++){
   const n=Math.round(levels*(.7+.6*rnd()));for(let i=0;i<n;i++)s.stars[s.highest++]=1+(rnd()*3|0);
   const t=w%SOURCES.length,k=Math.round(n*1.55*SOURCES[t].rate);s.benefits.case.weeks[w]={n:0,p:0,t,k,q:ranksAt(t,k)};for(let d=0;d<days;d++)if(rnd()<.9)s.stats.dailies++;
   if(earned(s)>=200&&!got)got=w+1;
  }
  const d=counts(s).daily*WAYS.find(x=>x.id==='daily').gems;total+=earned(s);daily+=d;first.push(got);
 }
 const week=total/players/weeks,part=daily/players/weeks;
 console.log(name+': '+week.toFixed(0)+' gems a week ('+(week-part).toFixed(0)+' without the daily part, promised '+low+' to '+high+'). First Rare after about '+first.sort((a,b)=>a-b)[players/2]+' weeks.');
 assert.ok(week>=low&&week<=high,name+' '+week);
}
console.log('Gems, pets, looks, saves, cloud rules and recolouring passed.');
