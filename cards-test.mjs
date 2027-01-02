// Card packs: the promise, the data, the luck, the save, and what the screens say.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {BOOKS,SIZE,cardsOf,CARD_KEEPS} from './dist/card-data.mjs';
import {PACK,ODDS,FIRST_LEVEL,record,welcome,welcomeDue,openPack,packs,pick,canPick,priceOf,scraps,has,countOf,isFull,running,setState,keepState,claim,validCards,keepsCards,prepCards,prizesReady} from './dist/cards.mjs';
import {cardsTop,setSheet,pickSheet,packCard,packPrompt,cardsNote,cardFace,fetchFurniture,SHOW} from './dist/cards-ui.mjs';
import {findGood,GOODS} from './dist/catalog.mjs';
import {buy,validRewards,keepsRewards,onSale} from './dist/spend.mjs';
import {treasureArt} from './dist/treasures.mjs';
import {OBSTACLES} from './dist/engine.mjs';
import {GAP,dueIntro,closedFeature,prepSchedule} from './dist/schedule.mjs';
import {albumPage} from './dist/collect.mjs';
import {thingsPage} from './dist/places.mjs';
import {createLater} from './dist/later.mjs';
import {init,today} from './dist/progress.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {prepBenefits} from './dist/benefits.mjs';
import {prepEvents} from './dist/events.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
import {weeksFor} from './cards-report.mjs';
import {DRAWN,drawing} from './dist/card-draw.mjs';
// It is January 2027 in here, whenever this runs. The second collection comes in February.
const Real=Date,JAN=2027*12,FEB=JAN+1;globalThis.Date=class extends Real{constructor(...a){a.length?super(...a):super(2027,0,10)}};
const clone=x=>JSON.parse(JSON.stringify(x)),draw=i=>'['+i+']';
const clean=h=>{assert.ok(!/undefined|NaN|null|\[object/.test(h),h.match(/.{0,60}(undefined|NaN|null|\[object).{0,40}/)?.[0]);return h};
let seed=5;const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
const save=(highest=100,x={})=>{const s={coins:100,highest,stars:Object.fromEntries(Array.from({length:highest-1},(_,i)=>[i+1,3])),streak:0,companions:{0:1},equipped:0,boosts:{cut:0,cross:0,prism:0},settings:{theme:'dark',music:true,sound:true,motion:true,musicVolume:40,soundVolume:72,muted:false},mode:'journey',journey:null,trial:null,seen:{},finds:{},stamps:{},mastery:{},...x};
 init(s);today(s);prepareExtras(s);prepBenefits(s);prepSchedule(s);prepEvents(s);return s};
const climb=(s,to)=>{for(let l=s.highest;l<to;l++)s.stars[l]=3;s.highest=to};
const week=(s,w,q)=>{s.benefits.case.weeks[w]={n:0,p:0,t:0,k:1e6,q}};

// The furniture comes later than the start. Until then its place is empty and nothing breaks.
assert.match(cardFace(cardsOf(BOOKS[0])[8],draw),/data-cut="cake:2"><\/span>/);await fetchFurniture();assert.match(cardFace(cardsOf(BOOKS[0])[8],draw),/data-cut="cake:2" style=.*<svg/);

// The data. Ids are places in the list, so its size is part of every save.
const office=BOOKS[0],away=BOOKS[1],all=cardsOf(office);
assert.deepEqual(BOOKS.map(b=>[b.id,b.from]),[['office',0],['away',FEB]]);
const every=BOOKS.flatMap(cardsOf);assert.equal(new Set(every.map(c=>c.name)).size,80);assert.equal(new Set(every.map(c=>c.art)).size,80);assert.equal(new Set(every.map(c=>c.line)).size,80);
const light=h=>{const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(c=>c<=.03928?c/12.92:((c+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2]};
for(const book of BOOKS){const list=cardsOf(book);
 assert.equal(list.length,40);assert.equal(book.sets.length,8);assert.deepEqual([1,2,3].map(n=>list.filter(c=>c.stars===n).length),[16,16,8]);
 // White words on the rays.
 assert.ok(1.05/(light(book.color)+.05)>=4.5,book.id);assert.equal(book.sets.reduce((n,x)=>n+(x.pay.coins||0),0),260);
 for(const x of book.sets)assert.equal(x.cards.length,SIZE);
 for(const c of list){assert.ok(c.name.length<=22&&c.line.length>5&&c.line.length<=50,c.name+' '+c.line.length);assert.ok(!/['"]/.test(c.name+c.line),c.name);clean(cardFace(c,draw));if(c.art.startsWith('ob:'))assert.ok(Object.hasOwn(OBSTACLES,c.art.slice(3)),c.art);if(c.art.startsWith('draw:'))assert.ok(DRAWN.includes(c.art.slice(5)),c.art);if(/^(pic|photo):/.test(c.art))assert.match(cardFace(c,draw),/\.webp/)}}
assert.deepEqual(DRAWN.filter(id=>!every.some(c=>c.art==='draw:'+id)),[]);for(const id of DRAWN)clean(drawing(id));

// The promise. Nothing sells a pack: no shop has one, the rules take only scraps, and the words say so.
for(const g of Object.values(GOODS))for(const x of g.list)assert.ok(!/\bpack\b|\bcards?\b(?! box)/i.test(x.name)&&!CARD_KEEPS.some(k=>k.id===x.id&&onSale(x)),x.name);
{const code=fs.readFileSync('dist/cards.mjs','utf8').replace(/^\s*\/\/.*$/gm,'');assert.ok(!/coins\s*-=|gems/.test(code),'packs never cost coins or gems');
 const s=save();s.coins=1e9;assert.equal(buy(s,'treasure','c-office'),false);welcome(s);openPack(s,{rnd});assert.match(packCard(true),/--ray:#[0-9a-f]{6}/);const words=(cardsTop(s,draw)+packCard(true)+packCard(false)+pickSheet(s,draw)).replace(/<[^>]+>/g,' ');
 assert.match(words,/never for sale/);assert.ok(!/\b(buy|shop|price|gems|offer|hurry|only today|last chance)\b/i.test(words));
 assert.match(words,new RegExp('about '+ODDS[0]+' have one star, '+ODDS[1]+' have two and '+ODDS[2]+' has three'))}

// Packs come from new bosses, floors and weeks. What was done before pays none, and nothing pays twice.
{const s=save(FIRST_LEVEL);s.schedule.open={};assert.equal(packs(s),0);welcome(s);assert.equal(packs(s),1);const was=clone(s);welcome(s);assert.deepEqual(s,was);
 openPack(s,{rnd});assert.equal(openPack(s,{rnd}),null);climb(s,31);assert.equal(packs(s),1);climb(s,41);assert.equal(packs(s),2);climb(s,51);assert.equal(packs(s),4);
 week(s,2975,7);assert.equal(packs(s),4);week(s,2975,8);assert.equal(packs(s),5);week(s,2975,24);assert.equal(packs(s),6);s.stars[30]=3;assert.equal(packs(s),6)}
// The welcome keeps its distance, and the next introduction keeps its distance from the welcome.
{const s=save(28);s.schedule.open={staff:22,tools:7};assert.ok(welcomeDue(s));s.schedule.open.staff=23;assert.ok(!welcomeDue(s));s.schedule.open.staff=22;welcome(s);assert.ok(!welcomeDue(s));
 climb(s,37);assert.equal(dueIntro(s)?.id,'shredder');const t=save(34);t.schedule.open={staff:22,tools:7};welcome(t);climb(t,34+GAP-2);assert.equal(dueIntro(t),null);climb(t,42);assert.equal(dueIntro(t)?.id,'shredder')}
for(const n of [30,31,35])assert.ok(!welcomeDue(Object.assign(save(n),{schedule:{open:{}}})));
// Far past it the welcome comes at the first chance, but never before a boss or over a board that has begun.
for(const n of [51,151,155,1595])assert.ok(welcomeDue(Object.assign(save(n),{schedule:{open:{pets:n-1}}})));assert.ok(!welcomeDue(Object.assign(save(160),{schedule:{open:{}}})));assert.ok(!welcomeDue(Object.assign(save(151),{schedule:{open:{}},journey:{level:151,turn:1}})));

// The luck is what the page says. Four different cards, and every card can come.
{const s=save(200);welcome(s);const seen=Array(40).fill(0),byStars=[0,0,0];let n=0;
 for(let i=0;i<20000;i++){s.cards.base=0;s.cards.opened=0;s.cards.books.office={have:'0'.repeat(40),paid:'00000000'};const got=openPack(s,{rnd}).cards;assert.equal(new Set(got.map(g=>g.card.n)).size,PACK);for(const g of got){assert.ok(g.fresh);seen[g.card.n]++;byStars[g.card.stars-1]++;n++}}
 ODDS.forEach((k,i)=>assert.ok(Math.abs(byStars[i]/n-k/10)<.01,'stars '+(i+1)+': '+byStars[i]/n));
 for(const stars of [1,2,3]){const list=all.filter(c=>c.stars===stars).map(c=>seen[c.n]),mean=list.reduce((a,b)=>a+b)/list.length;assert.ok(list.every(v=>Math.abs(v/mean-1)<.08),'equal within '+stars)}
 for(const r of [0,.5,.999999999])assert.equal(openPack(Object.assign(save(200),{cards:{at:1,base:0,opened:0,scraps:[0,0],books:{}}}),{rnd:()=>r}).cards.length,4)}

// Doubles, scraps, choosing, prizes, and the end. The save stays valid after every step.
{const s=save(100);welcome(s);let cards=0,level=100;const coins=s.coins;
 while(!isFull(s,'office')){climb(s,level+=10);while(packs(s)){const before=clone(s),had=scraps(s),got=openPack(s,{rnd});assert.ok(validCards(s)&&keepsCards(before,s)&&!keepsCards(s,before));assert.equal(scraps(s)-had,got.cards.reduce((n,g)=>n+(g.fresh?0:g.card.stars),0))}
  const miss=all.find(c=>canPick(s,'office',c.n));if(miss){const before=clone(s);assert.equal(pick(s,'office',miss.n).n,miss.n);assert.equal(scraps(before)-scraps(s),priceOf(miss));assert.equal(pick(s,'office',miss.n),null);assert.ok(validCards(s)&&keepsCards(before,s)&&!keepsCards(s,before))}
  clean(cardsTop(s,draw)+pickSheet(s,draw)+setSheet(s,'office',3,draw));assert.ok(++cards<99)}
 assert.equal(running(s),null);climb(s,level+50);assert.equal(packs(s),0);assert.equal(openPack(s),null);assert.equal(packPrompt(s),null);
 assert.equal(prizesReady(s),9);for(let k=0;k<8;k++){assert.equal(setState(s,'office',k),'ready');const before=clone(s);assert.ok(claim(s,'office',k));assert.equal(claim(s,'office',k),null);assert.ok(validCards(s)&&!keepsCards(s,before))}
 assert.equal(s.coins,coins+260);assert.deepEqual(s.boosts,{cut:2,cross:1,prism:1});assert.equal(keepState(s,office),'ready');assert.ok(claim(s,'office','keep'));assert.equal(claim(s,'office','keep'),null);
 assert.ok(validRewards(s)&&s.rewards.treasure==='c-office'&&findGood('treasure','c-office'));clean(treasureArt('c-office'));clean(cardsTop(s,draw));assert.equal(prizesReady(s),0);
 const back=await readSave(new Blob([encodeSave(s)]));assert.deepEqual(back.cards,s.cards);assert.ok(back.rewards.treasures['c-office']);assert.ok(keepsRewards(s,back))}
// Everybody finishes: a hand that only ever finds the same four cards still gets there with scraps.
{const s=save(100);welcome(s);let l=100;while(!isFull(s,'office')){climb(s,l+=10);while(packs(s))openPack(s,{rnd:()=>0});const c=all.find(c=>canPick(s,'office',c.n));if(c)pick(s,'office',c.n);assert.ok(l<20000)}}

// Strict save. A damaged one is refused in a file and put away at the start.
{const s=save(100);assert.ok(validCards(s));assert.ok(keepsCards(s,s));welcome(s);openPack(s,{rnd});await readSave(new Blob([encodeSave(s)]));
 for(const spoil of [c=>c.opened=99,c=>c.opened=-1,c=>c.base=999,c=>c.base=1.5,c=>c.at=0,c=>c.at=101,c=>c.scraps=[1,2],c=>c.scraps=[1e6,0],c=>c.scraps=[1],c=>c.extra=1,c=>delete c.at,c=>c.books.other={have:'0',paid:'0'},c=>c.books.other={have:'2'.repeat(40),paid:'0'.repeat(8)},c=>c.books['no-id']={have:'0'.repeat(40),paid:'0'.repeat(8)},c=>c.books.other={have:'1'.repeat(40),paid:'0'.repeat(8)},c=>c.books.office.have='1'.repeat(40),c=>c.books.office.have+='0',c=>c.books.office.have=c.books.office.have.replace('1','2'),c=>c.books.office.paid='11111111',c=>c.books.office.x=1,c=>c.books=[],c=>c.books={constructor:{have:'',paid:''}}]){
  const t=clone(s);spoil(t.cards);assert.ok(!validCards(t),String(spoil));assert.throws(()=>encodeSave(t),String(spoil));prepCards(t);assert.equal(t.cards,undefined)}
 const t=clone(s);delete t.cards;assert.ok(!keepsCards(s,t)&&keepsCards(t,s))}

// A collection this version has never heard of: kept whole at the start, in a file and by the cloud.
{const s=save(200);welcome(s);s.cards.base=0;s.cards.opened=18;s.cards.books.office.have='1'.repeat(40);s.cards.books.unheard={have:'11110'.repeat(4)+'0'.repeat(20),paid:'0'.repeat(8)};s.rewards={treasures:{'c-office':true,'c-away':true}};
 const was=clone(s.cards);prepCards(s);assert.deepEqual(s.cards,was);const back=await readSave(new Blob([encodeSave(s)]));assert.deepEqual(back.cards,was);assert.ok(back.rewards.treasures['c-away']);
 const less=clone(s);delete less.cards.books.unheard;assert.ok(!keepsCards(s,less));clean(cardsTop(s,draw));assert.equal(packs(s),0);clean(treasureArt('c-away'))}

// The second collection. Before February nobody has it. At most three packs that piled up come along, and the first one stays.
{const s=save(200);welcome(s);s.cards.base=0;s.cards.opened=12;s.cards.books.office.have='1'.repeat(40);assert.ok(validCards(s));
 prepCards(s,JAN);assert.equal(running(s,JAN),null);assert.equal(packs(s,JAN),0);assert.deepEqual(Object.keys(s.cards.books),['office']);assert.ok(!cardsTop(s,draw,JAN).includes('cp-books'));
 climb(s,401);const before=clone(s);prepCards(s,FEB);assert.equal(running(s,FEB).id,'away');assert.equal(packs(s,FEB),3);assert.equal(countOf(s,'office'),40);assert.ok(validCards(s)&&keepsCards(before,s));
 const again=clone(s);prepCards(s,FEB);assert.deepEqual(s,again);openPack(s,{rnd,month:FEB});assert.equal(countOf(s,'away'),4);assert.equal(packs(s,FEB),2);
 // Both stay on the page, and the prizes of the first can still be collected.
 const page=clean(cardsTop(s,draw,FEB));assert.match(page,/data-id="away" aria-pressed="true"/);assert.match(page,/Office Supplies<i class="cp-dot">/);assert.match(clean(cardsTop(s,draw,FEB,'office')),/Collect the golden card box/);
 assert.ok(page.includes('cards-open')&&!cardsTop(s,draw,FEB,'office').includes('cards-open'),'a pack belongs to the collection that runs');
 assert.equal(prizesReady(s),9);assert.ok(claim(s,'office',0)&&claim(s,'office','keep'));
 const back=await readSave(new Blob([encodeSave(s)]));assert.deepEqual(back.cards,s.cards);
 // Somebody still busy with the first one keeps it, with every pack.
 const t=save(200);welcome(t);climb(t,301);const had=packs(t,FEB);prepCards(t,FEB);assert.equal(running(t,FEB).id,'office');assert.equal(packs(t,FEB),had)}
// Finishing the first one in February starts the second at once, and no pack that was won meanwhile is lost.
for(const last of ['pack','scraps']){const s=save(200);welcome(s);climb(s,351);s.cards.base=0;s.cards.opened=12;s.cards.books.office.have='0'+'1'.repeat(39);const had=packs(s,FEB);assert.ok(had>4);
 if(last==='pack'){assert.ok(openPack(s,{rnd:()=>0,month:FEB}).done);assert.equal(packs(s,FEB),had-1)}else{s.cards.scraps=[10,0];assert.ok(pick(s,'office',0,FEB));assert.equal(packs(s,FEB),had)}
 const at=packs(s,FEB);assert.equal(running(s,FEB).id,'away');prepCards(s,FEB);assert.equal(packs(s,FEB),at);assert.ok(validCards(s))}
// The whole way through both, and then nothing more.
{const s=save(100);welcome(s);let l=100;while(running(s,FEB)){climb(s,l+=10);while(packs(s,FEB))openPack(s,{rnd,month:FEB});const b=running(s,FEB),c=b&&cardsOf(b).find(c=>canPick(s,b.id,c.n));if(c)pick(s,b.id,c.n,FEB);assert.ok(l<5000);assert.ok(validCards(s))}
 assert.equal(prizesReady(s),18);for(const b of BOOKS)assert.ok(claim(s,b.id,'keep'));assert.ok(validRewards(s));clean(cardsTop(s,draw,FEB));clean(treasureArt('c-away'));assert.notEqual(treasureArt('c-away'),treasureArt('c-office'));await readSave(new Blob([encodeSave(s)]))}

// Where it is found. Long before Golden Paper the Collection opens with the cards and nothing else.
{const s=save(40);s.schedule.open={hq:11};assert.ok(closedFeature(s,{action:'collection'}));assert.match(thingsPage(s,draw),/later" data-action="collection"/);welcome(s);assert.equal(closedFeature(s,{action:'collection'}),null);assert.ok(closedFeature(s,{action:'set'}));
 assert.match(thingsPage(s,draw),/1 pack to open/);const page=clean(albumPage(s,draw));assert.ok(page.includes('cp-top')&&!page.includes('data-id="medals"'));
 const t=save(200);welcome(t);const both=clean(albumPage(t,draw));for(const id of ['medals','seals','stamps','rosettes'])assert.match(both,new RegExp('data-action="set" data-id="'+id));assert.equal(cardsNote(save(200)),null)}
// The news queue takes a pack, keeps it over a reload, and drops anything odd.
{const m=new Map(),store={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)},o={store,show:()=>null,free:()=>false,stays:()=>true,pause:()=>0,clock:()=>0};
 const a=createLater(o);a.add({kind:'pack',n:2});a.add({kind:'pack',n:0});a.add({kind:'pack',n:3});assert.equal(a.waiting,1);assert.equal(createLater(o).waiting,1);a.told('pack');assert.equal(a.waiting,0)}
assert.ok(360+SHOW.end<=2500,'pack in, paper, cards and stamps within 2.5 seconds');

// A regular player needs five to six weeks, and nobody waits for ever.
{const t=Array.from({length:600},()=>weeksFor(40).weeks).sort((a,b)=>a-b),mean=t.reduce((a,b)=>a+b)/t.length;assert.ok(mean>=4.8&&mean<=6,'mean '+mean);assert.ok(t.at(-1)<10);console.log('40 new levels a week: '+mean.toFixed(1)+' weeks on average, '+t[540].toFixed(1)+' for nine in ten')}
console.log('Card packs: promise, luck, save and pages hold.');
