// Stars that bring gems: what is counted, told once, never taken back, and the list of levels with stars left.
// Given a folder with an older dist, it also checks the way back: node star-gems-test.mjs /path/to/old/dist/
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {WAYS,earned,gems,spent,starsOf,starSteps,toStep,keepsGems,gemSheet,STEP,STEP_GEMS} from './dist/gems.mjs';
import {missingStars,missingCard,missingDoor,starHint,starGain,starNews,starNewsSeen,starNewsCard,TOLD} from './dist/stars-left.mjs';
import {init,today,finishBoard} from './dist/progress.mjs';
import {prepareExtras} from './dist/overtime.mjs';import {prepBenefits} from './dist/benefits.mjs';import {prepSchedule} from './dist/schedule.mjs';
import {prepPath} from './dist/stops.mjs';import {prepEvents} from './dist/events.mjs';import {prepPets,adopt,validPets} from './dist/pets.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
import {stopCard,worldsCard} from './dist/map.mjs';
const clone=x=>JSON.parse(JSON.stringify(x)),draw=()=>'',words=h=>h.replace(/<svg.*?<\/svg>/g,'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
const ALL='shuffle tools payday hq card stamps staff goals shredder file streak bring gold seals trips mail pets'.split(' ');
const at=(highest,star=()=>3,pets=true)=>{
 const s={coins:500,highest,stars:{},streak:0,companions:{0:1},equipped:0,boosts:{cut:3,cross:3,prism:2},settings:{theme:'dark',music:false,sound:false,muted:false,motion:true,haptic:true,training:true,musicVolume:40,soundVolume:70},mode:'journey',journey:null,schedule:{open:Object.fromEntries(ALL.filter(k=>pets||k!=='pets').map(k=>[k,1]))}};
 for(let l=1;l<highest;l++)s.stars[l]=star(l);
 init(s);today(s);prepareExtras(s);prepBenefits(s);prepSchedule(s);prepPath(s);prepEvents(s);prepPets(s);for(const k of ['seen','certified','finds','records','stamps'])s[k]??={};return s};
assert.equal(STEP,10);assert.equal(STEP_GEMS,5);
// Every star counts, whenever it was won, and only whole steps pay.
{const s={stars:{}};let n=0;assert.equal(earned(s),0);assert.equal(toStep(s),10);
 for(const [l,k] of [[1,3],[2,3],[3,3]]){s.stars[l]=k;n+=k}assert.equal(starSteps(s),0);assert.equal(toStep(s),1);assert.equal(earned(s),0);
 s.stars[4]=1;assert.equal(starSteps(s),1);assert.equal(toStep(s),10);assert.equal(earned(s),5);s.stars[4]=3;assert.equal(toStep(s),8)}
// The old rates are as they were: this only adds.
assert.deepEqual(Object.fromEntries(WAYS.map(w=>[w.id,w.gems])),{fives:3,bosses:8,fifties:20,stars:5,half:5,story:5,ranks:1,days:1,daily:2,goals:6});
// A replay can add a star and never take one, so a step stays reached.
{const s=at(200,l=>l%3?3:1),b={level:3,status:'won',moves:0,initialMoves:20,goals:[],boss:null,score:10,variant:0,tiles:[],obstacles:[]};
 const a=clone(s),had=starsOf(s);b.moves=0;s.mode='replay';s.replay=b;s.stars[6]=3;
 finishBoard(s,b);assert.ok(starsOf(s)>=had+2);assert.equal(s.stars[3],1);
 assert.ok(keepsGems(a,s));assert.ok(!keepsGems(s,{...clone(s),stars:{}}))}
// The hint on a finished level, and nothing where nothing is left.
{const s=at(200,l=>l===7?1:l===8?2:3);assert.equal(starsOf(s),594);
 assert.equal(words(starHint(s,7)),'2 more stars here. 6 to go for 5 gems');assert.equal(words(starHint(s,8)),'1 more star here. 6 to go for 5 gems');
 assert.equal(starHint(s,9),'');assert.equal(starHint(s,200),'');
 assert.match(words(stopCard(s,7,draw)),/2 more stars here/);assert.doesNotMatch(stopCard(s,9,draw),/ms-hint/);
 // Gems have no name before there is anything to spend them on.
 const early=at(120,l=>l===7?1:3,false);assert.equal(words(starHint(early,7)),'2 more stars here.');assert.doesNotMatch(missingDoor(early)+missingCard(early),/gem/);
 assert.equal(starGain(early,0),0);assert.ok(!starNews(early));
 assert.match(words(gemSheet(s)),/Every 10 stars, replays too 59 so far \+5/)}
// The list: nearest to where the map is, only levels that were won, and a long one comes in parts.
{const s=at(200,l=>l%10===4?2:3);delete s.stars[50];
 assert.deepEqual(missingStars(s).slice(0,3).map(x=>x.level),[194,184,174]);assert.deepEqual(missingStars(s,45).slice(0,4).map(x=>x.level),[44,54,34,64]);
 assert.ok(!missingStars(s).some(x=>x.level===50));assert.match(worldsCard(s,0),/data-action="stars-left"/);
 assert.equal(missingDoor(at(200)),'');assert.doesNotMatch(worldsCard(at(200),0),/stars-left/);assert.match(missingCard(at(200)),/every star so far/);
 const big=at(900,()=>2),first=missingCard(big,900),next=missingCard(big,900,120);assert.equal((first.match(/map-stop/g)||[]).length,60);assert.match(first,/data-show="120"/);assert.equal((next.match(/map-stop/g)||[]).length,120)}
// Told once, with the total, and the mark goes along to another phone.
{const s=at(200,()=>3);assert.ok(starNews(s));const card=starNewsCard(s,'');assert.match(words(card),/For your 597 stars \+295 gems/);assert.match(card,/data-intro=/);
 starNewsSeen(s);assert.ok(!starNews(s));const back=await readSave(new Blob([encodeSave(s)]));assert.equal(back.seen[TOLD],true);assert.ok(!starNews(back))}

/* ---- The way back ---- */
if(process.argv[2]){
 const old=f=>import(new URL(f,pathToFileURL(process.argv[2].replace(/\/?$/,'/'))));
 const [G,P,T,C]=await Promise.all(['gems.mjs','pets.mjs','transfer.mjs','cloud.mjs'].map(old));
 assert.ok(!G.WAYS.some(w=>w.id==='stars'),'that is an older version');
 const s=at(200,()=>3);starNewsSeen(s);s.seen['fav-12']=true;
 // Spend all there is, far more than the older version thinks was ever earned.
 for(const id of ['quire','glimmer','tome','mochi','crumple','snippet','tack','inkling'])if(gems(s)>=400)adopt(s,id);
 assert.ok(spent(s)>G.earned(s),'spent '+spent(s)+', the older version counts '+G.earned(s));
 const own=clone(s.pets.own);
 assert.equal(G.gems(s),0,'never below zero');assert.ok(P.validPets(s));P.prepPets(s);assert.deepEqual(s.pets.own,own,'no pet goes home');
 // Nothing can be bought until the older ways have caught up, and a deed still lets a pet in.
 assert.equal(P.offer(s,P.petOf('greg')),'short');
 const raw=T.encodeSave(s),there=await T.readSave(new Blob([raw]));
 assert.deepEqual(there.pets.own,own);assert.equal(there.seen['fav-12'],undefined);assert.equal(there.seen[TOLD],undefined);assert.equal(s.seen['fav-12'],true,'the save on the phone keeps its hearts');
 // A file made by this version opens there, and the other way around.
 const ours=await T.readSave(new Blob([encodeSave(s)]));assert.deepEqual(ours.pets.own,own);
 const again=await readSave(new Blob([raw]));assert.equal(gems(again),earned(s)-spent(s));assert.ok(validPets(again));
 assert.ok(P.keepsPets(s,{...clone(s),stars:{...s.stars,200:3}}));assert.ok(C.createSync);
 console.log('Way back: spent '+spent(s)+', older version counts '+G.earned(s)+' earned and shows '+G.gems(s)+'. Pets, backup and sync rules hold.');
}
console.log('Star gems passed.');
