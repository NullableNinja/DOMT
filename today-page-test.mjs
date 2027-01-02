// The page for today and what stamps pay: as much as before, less of the same, and nobody loses anything.
import assert from 'node:assert/strict';
import {stampPrize,prizeFor,worth,CARD,SMALL,STICKERS,ROW,TREAT,isSticker} from './dist/stamps.mjs';
import {prepEvents,finishLevel,newsDue,validEvents,keepsEvents,stickerCount,nthAt,monthOf,cardView} from './dist/events.mjs';
import {todayPage,upcoming,bestSoon,pipToday} from './dist/today-page.mjs';
import {eventsPage} from './dist/events-ui.mjs';
import {init,today,dayIndex} from './dist/progress.mjs';
import {prepBenefits} from './dist/benefits.mjs';
import {benefitsPage} from './dist/benefits-ui.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {prepSchedule,closedFeature} from './dist/schedule.mjs';
import {prepPets,validPets,keepsPets} from './dist/pets.mjs';
import {gems} from './dist/gems.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
const draw=i=>'['+i+']',clone=x=>JSON.parse(JSON.stringify(x)),win={status:'won',boss:null,level:5,moves:0,initialMoves:20},at=(m,d)=>dayIndex(new Date(2027,m-1,d)),date=(m,d)=>new Date(2027,m-1,d,12);
const make=(highest,open,more={})=>{const s={coins:0,highest,stars:Object.fromEntries(Array.from({length:highest-1},(_,i)=>[i+1,3])),streak:0,companions:{0:1,1:1},equipped:0,boosts:{cut:0,cross:0,prism:0},
 settings:{theme:'dark',music:true,sound:true,muted:false,musicVolume:40,soundVolume:72,motion:true,haptic:true,training:true},mode:'journey',journey:null,...more};
 if(open)s.schedule={open};init(s);today(s);prepareExtras(s);prepBenefits(s);prepSchedule(s);prepEvents(s,at(1,1));prepPets(s);for(const k of ['seen','certified','finds','records','stamps'])s[k]??={};return s};
const old=n=>CARD.find(([k])=>k===n)?.[1]||SMALL,sum=(f,n)=>Array.from({length:n},(_,i)=>worth(f(i+1))).reduce((a,b)=>a+b,0);
const pet={pets:{own:{snippet:0},looks:{snippet:[0,0,0,0]},wins:{},on:'snippet'}},EARLY={tools:7,card:13},ALL={tools:7,card:13,shredder:37,bring:102,gold:108,mail:136,pets:154};
const players=[make(14,EARLY),make(150,{tools:7,card:13,shredder:37,bring:102}),make(200,ALL,pet)];

// A month is worth what it was, for everybody, in every length of month. Anyone who stops early is never more than 5 coins behind.
for(const s of players){
 for(const n of [28,29,30,31])assert.ok(Math.abs(sum(k=>prizeFor(s,k),n)/sum(old,n)-1)<=.1,s.highest+' over '+n+' days');
 for(let n=1;n<=31;n++){const d=sum(k=>prizeFor(s,k),n)-sum(old,n);assert.ok(d>=-5&&d<=40,n+': '+d)}
}
// Where there were 26 tens there are at most ten, and five for somebody who has met everything. Never two alike in a row there.
const same=(s,p)=>Array.from({length:31},(_,i)=>JSON.stringify(prizeFor(s,i+1))).filter(x=>x===p).length;
assert.ok(players.every(s=>same(s,'{"coins":10}')<=10));assert.equal(same(players[2],'{"coins":10}'),5);
for(let n=1;n<31;n++)assert.notDeepEqual(prizeFor(players[2],n),prizeFor(players[2],n+1));
// The big five are where saves expect them. Nothing pays gems.
assert.deepEqual(CARD.map(x=>x[0]),[2,7,12,18,24]);for(let n=1;n<=31;n++)assert.ok(!('gems' in stampPrize(n)));

// A whole month, one win a day: every promise is kept, each stamp pays once, and a reload agrees.
for(const s of players){
 const g=gems(s);
 for(let d=1;d<=31;d++){
  const now=upcoming(s,at(1,d)),had=clone(s);assert.equal(now[0].at,d);
  const note=finishLevel(s,win,0,at(1,d)),p=now[0].prize;assert.match(note,/^Clocked in/);assert.doesNotMatch(note,/undefined|NaN|· $/);
  assert.equal(s.coins-had.coins,p.coins||0);if(p.sticker)assert.equal(!!p.tool,d===29);for(const k of ['cut','cross','prism'])assert.equal(s.boosts[k]-had.boosts[k],+(p.tool===k));
  for(const k of ['row','bomb'])assert.equal((s.rewards?.helpers?.[k]?.[0]||0)-(had.rewards?.helpers?.[k]?.[0]||0),+(p.help===k));
  assert.equal((s.pets?.wins.snippet||0)-(had.pets?.wins.snippet||0),p.treat?TREAT:0);
  const again=clone(s);assert.equal(finishLevel(s,win,0,at(1,d)),'');assert.equal(s.coins,again.coins);assert.ok(validEvents(s)&&validPets(s)&&keepsEvents(had,s)&&keepsPets(had,s));
  if(d<31)assert.deepEqual(upcoming(s,at(1,d))[1].prize,upcoming(s,at(1,d+1))[0].prize,'tomorrow is what it said');
  const html=todayPage(s,draw,date(1,d));assert.doesNotMatch(html,/undefined|NaN|null|missed|hurry|expires|streak/i);assert.equal((html.match(/ev-go red/g)||[]).length,0);assert.match(html,/ev-go plain" data-action="resume">Play level/,'there is always a way on');
 }
 assert.equal(gems(s),g);assert.equal(stickerCount(s),8);assert.equal(s.boosts.prism,1,'a full row pays one Confetti');
 const copy=await readSave(new Blob([encodeSave(s)]));assert.deepEqual(copy.events,clone(s.events));assert.equal(prepEvents(copy,at(1,31)),'');
}
// A desk that holds nine Rockets, or nobody at home to eat the treat: coins instead.
{const s=make(200,ALL);assert.deepEqual(prizeFor(s,5),SMALL);s.rewards={helpers:{row:[12,3],bomb:[9,1]}};assert.deepEqual(prizeFor(s,17),{coins:30});assert.deepEqual(prizeFor(s,6),{help:'bomb'});}
// A card that was under way keeps its stamps and what it paid, and only the next ones are new.
{const s=make(200,ALL),m=monthOf(at(1,1));s.events.cards[m]={d:2**10-1,p:3,g:[0,0,0],t:10};const was=clone(s);assert.equal(prepEvents(s,at(1,11)),'');assert.deepEqual(s.events.cards[m],was.events.cards[m]);assert.equal(s.coins,0);
 finishLevel(s,win,0,at(1,11));assert.equal(s.coins,15);assert.equal(cardView(s,at(1,11)).list.length,11);}
// The next sticker is always a new one, whenever somebody plays. Each row pays once, the sheet leaves its stamp on the badge.
{const s=make(200,ALL);let wins=0,rows=0,seen=new Set();
 for(let m=1;m<=12;m++)for(let d=1;d<=26;d+=2){const day=at(m,d),x=upcoming(s,day)[0],had=s.boosts.prism;finishLevel(s,win,0,day);
  const got=s.boosts.prism-had;rows+=got;if(x.prize.sticker){wins++;assert.equal(stickerCount(s),wins);assert.equal(x.nth,wins);assert.equal(got,+(wins<=STICKERS&&wins%ROW===0));if(wins<=STICKERS)seen.add(wins)}else assert.equal(got,0);
  const full=/sb-sheet/.test(benefitsPage(s,draw,'profile',false));assert.equal(full,wins>=STICKERS);const c=clone(s);prepEvents(s,day);prepEvents(s,at(1,2));assert.deepEqual(s.boosts,c.boosts)}
 assert.ok(wins>STICKERS);assert.equal(rows,3);assert.match(todayPage(s,draw,date(12,28)),/24 of 24[^]*The sheet is full/);
 // Somebody who first sees the sheet in February, after twenty January stamps under the older rules: those stickers
 // are there, the next one is new, and the first row still pays its Confetti once.
 const late=make(200,ALL),jan=monthOf(at(1,1));late.events.cards[jan]={d:2**20-1,p:15,g:[0,0,0],t:20};const there=stickerCount(late);assert.ok(there>0&&there<ROW);assert.equal(upcoming(late,at(2,1)).find(x=>x.prize.sticker).nth,there+1);
 for(let d=1;d<=28;d++){const was=stickerCount(late),had=late.boosts.prism;finishLevel(late,win,0,at(2,d));assert.equal(late.boosts.prism-had,+(was<ROW&&stickerCount(late)>=ROW))}assert.equal(late.boosts.prism,1);
 // Cards from before the stickers never count, even when the clock goes back to them.
 const t=make(200,ALL);for(let d=1;d<=31;d++)finishLevel(t,win,0,dayIndex(new Date(2026,9,d)));assert.equal(stickerCount(t),0);assert.equal(t.boosts.prism,0);}
{const s=make(60,{tools:7});s.journey={level:60,status:'playing',introduced:true};assert.match(todayPage(s,draw,date(1,6)),/>Continue level 60</);s.journey.level=59;assert.match(todayPage(s,draw,date(1,6)),/>Play level 60</);}
// "In 7 stamps" counts the one for today until it is there.
{const s=make(60,{tools:7,shredder:37});assert.match(todayPage(s,draw,date(1,6)),/In 7 stamps/);finishLevel(s,win,0,at(1,6));assert.match(todayPage(s,draw,date(1,6)),/In 6 stamps/);}
// The Events tab: whoever had it keeps it, and a new player gets it with the first event.
{for(const h of [13,20,36]){const s=make(h,{tools:7});assert.equal(s.schedule.open.events,2);assert.equal(closedFeature(s,{action:'events'}),null);assert.match(eventsPage(s,draw,date(1,6)),/Case of the Week<\/h3><p>Opens/);assert.deepEqual((await readSave(new Blob([encodeSave(s)]))).schedule,s.schedule)}
 const s=make(1,{});assert.equal(s.schedule.open.events,1);s.highest=20;prepSchedule(s);assert.equal(closedFeature(s,{action:'events'}).id,'shredder');assert.ok(!newsDue(s));s.schedule.open.shredder=37;assert.equal(closedFeature(s,{action:'events'}),null);
 const m=make(12,{tools:7});assert.equal(m.schedule.open.events,1);}

// The peek: across the end of a month it shows the new card. The best is never today or tomorrow.
{const s=make(200,ALL);for(let d=1;d<=20;d++)finishLevel(s,win,0,at(1,d));const l=upcoming(s,at(1,31));assert.equal(l[0].at,21);assert.equal(l[1].at,1);assert.match(todayPage(s,draw,date(1,31)),/New card/);
 assert.ok(bestSoon(upcoming(s,at(1,20))).prize.seal);assert.equal(bestSoon(upcoming(s,at(1,20))).away,4);}
// The page grows with the player, and daily things are on no other page.
{const a=make(14,EARLY),html=todayPage(a,draw,date(1,6));assert.match(html,/Play level 14/);assert.match(html,/Today’s goals<\/b><small>Opens at level 31/);assert.doesNotMatch(html,/tf-card|Crumple|data-today="page"/);
 assert.equal(closedFeature(a,{action:'events'}),null);assert.equal(closedFeature(a,{action:'punch'}),null);
 const b=make(300,ALL),page=todayPage(b,draw,date(1,6));for(const x of [/Today’s goals/,/tf-card/,/is at the door/,/data-today="page"/])assert.match(page,x);
 assert.doesNotMatch(eventsPage(b,draw,date(1,6)),/tf-card|dg-art|td-days/);
 b.pets.day=at(1,6);assert.match(todayPage(b,draw,date(1,6)),/comes tomorrow/);
 assert.match(pipToday(b,at(1,6)),/^Win any level/);finishLevel(b,win,0,at(1,6));assert.match(pipToday(b,at(1,6)),/^Stamped!/);}
console.log('Today: a month is worth what it was, most days bring something else, and every promise of tomorrow is kept.');
