// Wins in a row: one true number everywhere, gifts paid once, a best that cheers once, and old saves.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {init,prepBoard,finishBoard} from './dist/progress.mjs';
import {prepBenefits,openCase} from './dist/benefits.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {prepSchedule,isOpen} from './dist/schedule.mjs';
import {prepEvents} from './dist/events.mjs';
import {makeLevel,extendBoard} from './dist/engine.mjs';
import {dropStep} from './dist/ladder.mjs';
import {rescueStreak} from './dist/helpers.mjs';
import {buyMoves} from './dist/spend.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
import {createSync} from './dist/cloud.mjs';
import {ballButton} from './dist/ball.mjs';
import {SHOWN,MOST,MILESTONES,giftAt,nextGift,coinsFor,runPay,inARow,shownRow,heatOf,momentOf,bestRow,isBest} from './dist/streak.mjs';
import {rowTag,winRow,levelRow,slipRow,aboutRow,chainArt,giftWords} from './dist/streak-ui.mjs';
import {rowPlan} from './dist/streak-show.mjs';
import {sheetPlan} from './dist/payoff.mjs';
import {notesOf} from './dist/payoff-sounds.mjs';
import {career} from './streak-report.mjs';
const fresh=(highest=147,x={})=>{
 const s={version:2,mode:'journey',coins:500,highest,stars:Object.fromEntries(Array.from({length:highest-1},(_,i)=>[i+1,2])),streak:0,companions:{0:1},equipped:0,boosts:{cut:0,cross:0,prism:0},settings:{theme:'dark',music:true,sound:true,muted:false,musicVolume:40,soundVolume:72,motion:true},seen:{},
  // No tools from the map, so that what is counted comes from the row.
  milestones:Object.fromEntries(Array.from({length:200},(_,c)=>[3,6,10].map(n=>[c+'-'+n,true])).flat()),...x};
 init(s);prepareExtras(s);prepBenefits(s);prepSchedule(s);prepEvents(s);return s;
};
const early=(highest,x)=>fresh(highest,{schedule:{open:{shuffle:3}},...x});
const deal=(s,l=s.highest)=>{const b=makeLevel(l);Object.assign(b,{partner:0,charge:0,uses:0});prepBoard(s,b);openCase(s,b);return s.journey=b};
const end=(s,status)=>{const b=s.journey;b.status=status;if(status==='lost')b.moves=0;finishBoard(s,b);return b};
const win=s=>{deal(s);return end(s,'won')},lose=s=>{deal(s);return end(s,'lost')};
// These boards are won by word alone, which no file may say, so the next one is dealt first.
const trip=async s=>{if(s.journey?.status==='won')deal(s);return readSave(new Blob([encodeSave(s)]))};
const clean=html=>{assert.doesNotMatch(html,/undefined|NaN|null|\[object/);return html};
const tools=s=>[s.boosts.cut,s.boosts.cross,s.boosts.prism].join();

/* ---- The list ---- */
assert.deepEqual(MILESTONES,[3,5,10,15,20,25,30,40,50,75,100]);
assert.deepEqual([125,150,1000].map(n=>giftAt(n)),Array(3).fill(giftAt(125)));assert.equal(giftAt(124),null);assert.equal(giftAt(110),null);assert.equal(giftAt(0),null);
for(let n=0;n<400;n++){const x=nextGift(n);assert.ok(x.at>n&&x.left===x.at-n&&x.gift===giftAt(x.at));for(let k=n+1;k<x.at;k++)assert.equal(giftAt(k),null);assert.ok(giftWords(x.gift))}
assert.deepEqual([0,2,3,9,10,11,500].map(coinsFor),[0,0,3,9,10,10,10]);assert.equal(MOST,10);
assert.deepEqual([0,4,5,9,10,19,20,300].map(heatOf),[0,0,1,1,2,2,3,3]);

/* ---- One number ---- */
{const s=fresh();let coins=0;
 for(let n=1;n<=130;n++){
  const had=s.coins,kept=tools(s),b=win(s),g=giftAt(n)||{};
  assert.equal(inARow(s),n);assert.equal(shownRow(s),n<SHOWN?0:n);
  const row=runPay(s,b.level);assert.equal(row.coins,coinsFor(n)+(g.coins||0));coins+=row.coins;
  assert.ok(s.coins-had>=b.reward&&b.reward>row.coins,'the coins of the row are in the one total of the sheet');
  if(!b.medals?.length)assert.equal(s.coins-had,b.reward);
  assert.equal(tools(s),['cut','cross','prism'].map((k,i)=>+kept.split(',')[i]+(g[k]||0)).join(),n+' wins');
  // Filing the same board again, or looking at the sheet again, pays nothing.
  const now=JSON.stringify(s);assert.equal(finishBoard(s,b),false);winRow(s);winRow(s);assert.equal(JSON.stringify(s),now);
  if(n<SHOWN)for(const f of [rowTag,winRow,levelRow])assert.equal(f(s),'');
  else for(const html of [rowTag(s),winRow(s),ballButton(s),aboutRow(s),slipRow(n,true)])assert.match(clean(html),new RegExp('\\b'+n+'\\b'));
 }
 assert.ok(coins>0);await trip(s)}
// Two things, two words: "in a row" is the count, "lit" the ball. After a caught ball they differ.
{const s=fresh(147,{streak:12});lose(s);assert.equal(s.streak,5);assert.equal(inARow(s),0);deal(s);assert.equal(rowTag(s)+winRow(s),'');
 end(s,'won');win(s);win(s);assert.equal(s.streak,8);assert.equal(inARow(s),3);assert.match(rowTag(s),/<b>3<\/b><span> in a row/);assert.match(ballButton(s),/8 of 10 tiles lit\. 3 wins in a row\./);
 assert.match(winRow(s),/Gift: 10 coins/);assert.match(winRow(s).replace(/<[^>]+>/g,''),/^3in a row!Gift: 10 coins/);
 win(s);assert.match(winRow(s),/1 more win: Scissors/);}

/* ---- What neither adds nor breaks ---- */
{const s=fresh(147,{streak:7}),was=()=>[s.streak,s.stats.row,inARow(s)].join();deal(s);const at=was();
 for(const [mode,level,mark] of [['replay',100,{}],['trial',60,{}],['challenge',60,{day:3}],['bonus',60,{bonus:1}],['payday',60,{payday:1}]])for(const status of ['won','lost']){
  s.mode=mode;const b={...makeLevel(level),partner:0,...mark,status};if(mode==='replay')s.journey=b;if(['replay','trial','challenge'].includes(mode))finishBoard(s,b);assert.equal(was(),at,mode+' '+status)}
 // An old level played again inside the journey pays no row either.
 s.mode='journey';deal(s,100);end(s,'won');assert.equal(was(),at);assert.equal(runPay(s,100).coins,coinsFor(7))}

/* ---- A loss, and the ways back ---- */
for(const way of ['moves','saver']){
 const s=fresh(147,{streak:14});for(let k=0;k<2;k++)win(s);assert.equal(inARow(s),16);const kept=tools(s);
 const b=lose(s);assert.equal(inARow(s),0);assert.equal(winRow(s)+rowTag(s),'','nothing about it on the sheet of a lost level');assert.equal(bestRow(s),16);
 if(way==='moves')s.journey=buyMoves(s,b,extendBoard);else assert.ok(rescueStreak(s,b));
 assert.equal(inARow(s),16);assert.equal(tools(s),kept,'no gift is paid for coming back');
 if(way==='saver')deal(s);end(s,'won');assert.equal(inARow(s),17);await trip(s)}
// A restart after a move is a loss for the row, and a gift is earned again in the next one.
{const s=fresh(147,{streak:9});dropStep(s);assert.equal(inARow(s),0);assert.equal(s.stats.row,9);for(let k=0;k<5;k++)win(s);assert.equal(s.boosts.cut,1);dropStep(s);for(let k=0;k<5;k++)win(s);assert.equal(s.boosts.cut,2)}

/* ---- The best row ---- */
{const s=fresh();const cheers=()=>{let n=0;return {play(k){for(let i=0;i<k;i++){win(s);if(/New best!/.test(winRow(s)))n++}return n}}};
 assert.equal(cheers().play(8),0,'the very first row has nothing to beat');lose(s);
 assert.equal(cheers().play(8),0);assert.equal(s.stats.row,8);const c=cheers();assert.equal(c.play(1),1,'the ninth beats it');assert.match(winRow(s),/Your best so far\./);assert.equal(c.play(20),1,'once in a run');assert.equal(bestRow(s),29);
 // Passed, lost and bought back: still cheered once.
 const b=lose(s);assert.equal(bestRow(s),29);s.journey=buyMoves(s,b,extendBoard);end(s,'won');assert.equal(inARow(s),30);assert.ok(!isBest(s));
 lose(s);assert.equal(s.stats.row,8,'not written down while it can come back');deal(s);assert.equal(s.stats.row,30);assert.equal(bestRow(s),30);
 const back=await trip(s);assert.equal(back.stats.row,30)}
{const s=fresh(147,{stats:{row:3}});for(let k=0;k<4;k++)win(s);assert.ok(!/New best/.test(winRow(s)),'a short row is nothing to cheer about')}

/* ---- Saves from before ---- */
// A running row goes on with its number, and what it has passed is not paid in a heap.
{const s=fresh(147,{streak:42,longest:42});delete s.stats.row;assert.equal(shownRow(s),42);assert.match(rowTag(s),/>42</);assert.match(ballButton(s),/42 wins/);
 const coins=s.coins,b=win(s);assert.equal(inARow(s),43);assert.equal(tools(s),'0,0,0');assert.equal(runPay(s,b.level).coins,10);assert.ok(s.coins-coins-(b.medals?.length||0)*30<=150);assert.match(winRow(s),/7 more wins: a big gift/);
 assert.equal(s.stats.row,42);await trip(s)}
{const s=fresh();assert.equal(s.stats.row,undefined,'nothing is written before it is needed');deal(s);assert.equal((await trip(s)).stats.row,undefined)}
{const s=fresh(147,{stats:{row:20}});deal(s);assert.equal((await trip(s)).stats.row,20);const raw=JSON.parse(encodeSave(s));
 for(const row of [-1,1.5,'20',null,1e30])await assert.rejects(readSave(new Blob([JSON.stringify({...raw,stats:{...raw.stats,row}})])),undefined,String(row));
 const m={},storage={getItem:k=>m[k]??null,setItem:(k,v)=>{m[k]=String(v)},removeItem:k=>{delete m[k]}};let server={revision:1,savedAt:5,save:raw,account:'a'},pulled=null;
 const sync=createSync({key:'k',storage,snapshot:()=>encodeSave(s),available:()=>true,safeToApply:()=>true,notify(){},replace:x=>{pulled=x;return true},request:async({save})=>{if(save)server={revision:server.revision+1,savedAt:6,save,account:'a'};return structuredClone(server)}});
 await sync.run('inspect');await sync.run('push');server={...server,revision:server.revision+1,save:{...server.save,coins:server.save.coins+5,stats:{...server.save.stats,row:19}}};await sync.run();
 assert.equal(pulled,null);assert.equal(sync.view().stage,'conflict','the cloud never lowers it unasked')}

/* ---- The first levels ---- */
// The count from the third win, no gift, no rule, nothing to tap; and the tools they always had.
{const s=early(4);for(let n=1;n<=12;n++){const b=win(s);delete s.schedule.open.streak;assert.ok(!isOpen(s,'streak'));assert.equal(runPay(s,b.level).coins,0);assert.equal(tools(s),(n>=10?1:0)+',0,0');
  const html=winRow(s);if(n<3)assert.equal(html,'');else{assert.match(html,/^<div class="st-row[^>]*role="img"/);assert.doesNotMatch(clean(html),/more win|Gift|<small|data-action/);assert.match(levelRow(s),new RegExp('aria-label="'+n+' wins in a row"'))}}}
assert.equal(levelRow(fresh(147,{streak:8})),'','the ball carries it');

/* ---- Words and looks ---- */
for(const n of [1,2,3,24,25,400]){const svg=chainArt(n,{fresh:true});clean(svg);assert.equal(svg.match(/class="st-link/g).length,Math.min(24,n));assert.equal(svg.match(/st-link new/g).length,1)}
{const s=fresh(147,{streak:12,stats:{row:31}}),text=clean(aboutRow(s)).replace(/<[^>]+>/g,' ');assert.match(text,/12 in a row![^]*Your best: 31[^]*Today’s File and bonus stages don’t count/);
 // No word that scolds, hurries or sells.
 for(const html of [text,winRow(s),slipRow(12,true),rowTag(s)])assert.doesNotMatch(html,/streak(?!")|lost|hurry|don’t lose|buy|last chance/i)}
{const css=readFileSync(new URL('./dist/streak.css',import.meta.url),'utf8'),html=readFileSync(new URL('./dist/index.html',import.meta.url),'utf8');assert.match(css,/prefers-reduced-motion/);assert.match(css,/html:not\(\.still\)/);assert.match(html,/streak\.css/)}

/* ---- The moment ---- */
// It plays while the stars land, takes half a second in full view, and 1.2 at most where there is a party.
assert.deepEqual([3,5,9,15,20,30,40].map(momentOf),Array(7).fill(0));assert.deepEqual([10,25,50,75,100,125,150,200].map(momentOf),[1,2,3,2,4,2,3,4]);
{let last=0;for(const n of [12,10,25,50,100]){const p=rowPlan(n),all=p.done-p.at;assert.ok(all>last&&all<=1200,n+': '+all);last=all;assert.ok(p.lands<sheetPlan({stars:3,coins:90}).star[0],'before the first star');assert.ok(Math.abs(p.lands-sheetPlan({stars:3}).star[0])>50);}
 const b=sheetPlan({stars:3,coins:90,boss:true}),p=rowPlan(12,{boss:true,slam:b.slam});assert.ok(p.at>b.slam&&p.lands<b.star[0]-50,'between the stamp and the first star');
 for(const pack of ['paper','arcade','soft'])for(const key of ['open','bright']){let was=0;for(let k=0;k<4;k++){const notes=notesOf('fan',pack,key,k);assert.ok(notes.length>was);was=notes.length;for(const [,v,rate,at] of notes)assert.ok(v>0&&v<=1&&rate>=.45&&rate<=4.2&&at<1.1,[pack,key,k,v,rate,at].join())}}}

/* ---- Small change ---- */
// See streak-report.mjs. Nine of ten first tries won: a tenth more coins at most, and no more tools than before.
{const t={coins:0,row:0,spare:0,tools:0,before:0};for(let seed=1;seed<=4;seed++){const r=career({first:60,last:160,perDay:10,wins:.9,seed});for(const k in t)t[k]+=r[k]}
 const share=t.row/(t.coins-t.row-t.spare);assert.ok(share>.03&&share<=.1,'the row adds '+(share*100).toFixed(1)+'%');assert.ok(t.tools<=t.before)}
console.log('Win streak passed: one count, '+MILESTONES.length+' gifts and then every 25, one cheer for a best, and old rows go on.');
