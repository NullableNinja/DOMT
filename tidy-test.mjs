// Life between levels: treasures on the map, the shop's advice, one count of medals, one place for goals.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {init,BADGES} from './dist/progress.mjs';
import {MEDALS,medalCount} from './dist/medals.mjs';
import {journal} from './dist/book.mjs';
import {treasuresOut,use,buy,validRewards} from './dist/spend.mjs';
import {shopPage} from './dist/shopfront.mjs';
import {wareCard,wareTile} from './dist/wares.mjs';
import {findGood,TREASURES,PAPERS} from './dist/catalog.mjs';
import {deskTreasure} from './dist/treasures.mjs';
import {benefitsPage} from './dist/benefits-ui.mjs';
import {eventsPage} from './dist/events-ui.mjs';
import {punchSheet} from './dist/punch.mjs';
import {prepEvents} from './dist/events.mjs';
import {aboutRow} from './dist/streak-ui.mjs';
import {prepBenefits} from './dist/benefits.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {SET_IDS,albumPage,setPage,setTop,itemCard,countSet,rewardState,claimSet,ownedItems,queueFinds,nextFind} from './dist/collect.mjs';
const draw=()=>'<i></i>',icon=()=>'<i></i>',fresh=(more={})=>{const s=init({coins:180,highest:147,stars:{},streak:0,companions:{0:1,1:1},equipped:0,boosts:{cut:3,cross:3,prism:2},settings:{},mode:'journey',...more});prepareExtras(s);prepBenefits(s);prepEvents(s);for(const k of ['seen','certified','finds','records','stamps','medals'])s[k]??={};return s};

{// Every treasure stays on the map, newest first. Choosing an old one brings it to the front.
 const s=fresh({coins:99999});assert.deepEqual(treasuresOut(s),[]);
 for(const id of ['plant','lamp','globe']){assert(buy(s,'treasure',id));assert(use(s,'treasure',id))}
 assert.deepEqual(treasuresOut(s),['globe','lamp','plant']);
 use(s,'treasure','plant');assert.deepEqual(treasuresOut(s),['plant','globe','lamp']);assert(validRewards(s));
 s.rewards.tower=3;assert.deepEqual(treasuresOut(s),['plant','globe','lamp','tower']);use(s,'treasure','tower');assert.equal(treasuresOut(s)[0],'tower');assert.equal(new Set(treasuresOut(s)).size,4);
 assert.match(wareTile(s,'treasure',findGood('treasure','lamp'),draw),/On the map/);assert.match(wareCard(s,'treasure','lamp',draw),/Put it next to Pip/);
 assert.match(wareCard(s,'treasure','fish',draw),/next to Pip\. The ones you have move down/);
 use(s,'treasure','none');assert.deepEqual(treasuresOut(s),[]);assert.doesNotMatch(wareTile(s,'treasure',findGood('treasure','lamp'),draw),/On the map/);
 assert.match(deskTreasure('lamp',0,'Reading lamp',false),/Reading lamp, on the map/);}

{// Before paying, a paper, outfit, effect or party says that the old one is kept.
 const s=fresh({coins:99999});for(const [kind,id] of [['paper',PAPERS.find(p=>p.cost).id],['effect','ink'],['show','tape'],['outfit','raincoat']]){if(!findGood(kind,id))continue;
  assert.match(wareCard(s,kind,id,draw),/You keep the one you have now/,kind);buy(s,kind,id);assert.doesNotMatch(wareCard(s,kind,id,draw),/You keep the one/)}
 assert.doesNotMatch(wareCard(s,'upgrade','express',draw),/You keep/);assert.doesNotMatch(wareCard(s,'treasure','plant',draw),/move down/);}

{// Next up is the dearest thing that can be paid for. With too little for anything, the cheapest to save for.
 const goal=s=>{const h=shopPage(s,draw,[],icon);return [h.match(/sf-goal[^>]*data-kind="(\w+)" data-id="([\w-]+)"/).slice(1),h]};
 for(const coins of [0,120,1100,2300,7000]){const s=fresh({coins}),[[kind,id],h]=goal(s),x=findGood(kind,id),ready=x.cost<=coins;assert.match(h,/Next up/);assert.doesNotMatch(h,/can get it now/);
  const better=['paper','outfit','effect','show','treasure','upgrade'].some(k=>{for(const y of TREASURES)if(k==='treasure'&&y.cost>x.cost&&y.cost<=coins)return true;return false});
  if(coins>=1100)assert(ready,coins+' coins buy something');if(ready)assert(!better);else assert.match(h,/to go/)}
 const s=fresh({coins:7000});s.rewards={goal:'treasure:statue'};assert.deepEqual(goal(s)[0],['treasure','statue']);}

{// One name, one list, one count.
 const s=fresh();for(let i=0;i<7;i++)s.medals[i]=true;const badge=benefitsPage(s,draw,'profile',false);
 assert.match(badge,/data-action="medals"[^]*7 of 19 medals/);assert.doesNotMatch(badge,/Achievement/);for(const [name] of BADGES)assert(!badge.includes('<b>'+name+'</b>'));
 assert(SET_IDS.includes('medals'));assert.match(albumPage(s,draw),/7 of 19/);
 s.equipped=1;assert.match(benefitsPage(s,draw,'wardrobe',false),/Pip wears this on the map/);assert.doesNotMatch(benefitsPage(s,draw,'wardrobe',false),/Equip Pip/);}

{// Nineteen medals. The three from trips were never stored, and whoever earned one has it.
 assert.equal(MEDALS.length,19);assert.deepEqual(MEDALS.slice(16).map(m=>m[0]),['Keys to the office','Career courier','All-weather fox']);
 const staff=(field,seasons)=>({crew:0,route:0,trip:null,last:null,field,seasons,suit:0,hat:0,badge:0,title:0,color:0}),open={gold:108,hq:68,trips:122,staff:22};
 const all=more=>{const s=fresh({schedule:{open},...more});for(let i=0;i<16;i++)s.medals[i]=true;return s};
 // All sixteen and the reward: nothing is taken back, and nothing is paid twice.
 const paid=all({rewards:{sets:{medals:true}}}),tools=JSON.stringify(paid.boosts);assert.equal(rewardState(paid,'medals'),'paid');assert.match(setTop(paid,'medals'),/16 of 19 found[^]*✓ Set reward collected/);assert.equal(claimSet(paid,'medals'),'');assert.equal(JSON.stringify(paid.boosts),tools);
 // All sixteen, not collected yet: the reward is ready without a single trip.
 const ready=all();assert.equal(rewardState(ready,'medals'),'ready');assert.equal(claimSet(ready,'medals'),'3 Confetti');assert.equal(ready.boosts.prism,5);assert.equal(rewardState(ready,'medals'),'paid');
 // The three alone: shown as found everywhere, and they do not count toward the reward.
 const three=fresh({schedule:{open}});three.benefits.staff=staff({0:10},15);assert.equal(medalCount(three),3);assert.equal(countSet(three,'medals').found,3);assert.equal(rewardState(three,'medals'),'open');
 for(const i of [16,17,18]){assert.match(setPage(three,'medals',draw),new RegExp(MEDALS[i][0]+', found'));assert.match(itemCard(three,'medals-'+i,draw),new RegExp(MEDALS[i][0]))}
 assert.match(setTop(three,'medals'),/All but the three trip medals: <b>3 Confetti/);assert.match(benefitsPage(three,draw,'profile',false),/3 of 19 medals/);assert.match(journal(three,true),/3 of 19/);
 for(let i=0;i<15;i++)three.medals[i]=true;assert.equal(rewardState(three,'medals'),'open','Fifteen and three are not the sixteen');
 assert.equal(medalCount(fresh()),0);const some=fresh();some.benefits.staff=staff({0:4,1:5},7);assert.equal(medalCount(some),1);
 // A first trip is news once, like any other find, and pays nothing.
 const s=fresh({schedule:{open}});s.benefits.staff=staff({},0);const seen=ownedItems(s),had=s.coins;s.benefits.staff.field={0:1};queueFinds(s,seen);assert.equal(nextFind(s),'medals-16');assert.equal(s.coins,had);
 // The save itself knows nothing new.
 assert.deepEqual(Object.keys(paid.medals).map(Number),Array.from({length:16},(_,i)=>i));}

{// The goals are behind the clock. Events says how many are done and opens it, once.
 const s=fresh(),page=eventsPage(s,draw),row=page.match(/<article class="ev-item[^>]*data-event="card">[^]*?<\/article>/)[0];
 assert.match(row,/Today’s goals: 0 of 3 done/);assert.equal(page.match(/data-action="punch"/g).length,1);assert.doesNotMatch(page,/<li[^>]*><span class="dg-art"/);
 assert.match(punchSheet(s,draw),/Today’s goals[^]*All three/);}

assert.match(aboutRow(fresh()),/Today’s File and bonus stages/);
for(const [,text] of BADGES)assert.doesNotMatch(text,/special|companion|chapter|daily|employee|Bomb/i);
assert.match(readFileSync('dist/renovate.css','utf8'),/#app \.rn-blueprint \.text-btn\{[^}]*color:var\(--dye\)/);
console.log('Tidy tests pass: treasures share the map, the shop points at what you can buy, medals and goals live in one place.');
