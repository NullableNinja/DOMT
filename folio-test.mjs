import assert from 'node:assert/strict';
import {CHAPTERS,init,prepBoard,finishBoard} from './dist/progress.mjs';
import {bookSample,storyScroll,latestLeaf,shelf} from './dist/folio.mjs';
import {makeLevel,extendBoard,move} from './dist/engine.mjs';
import {CAMPAIGN} from './dist/level-catalog.mjs';
import {newTrial} from './dist/testroom.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
import {shopContent} from './dist/counter.mjs';
const draw=n=>'<span>'+n+'</span>';
const s={highest:1,stars:{},paydays:{},stamps:{}};
for(let n=0;n<=CHAPTERS.length*10;n++){
 if(n){s.highest++;s.stars[n]=2}
 const page=Math.min(CHAPTERS.length-1,Math.floor(n/10)),progress=n-page*10;
 const html=storyScroll(s,false,draw);
 assert.equal(latestLeaf(s),page);
 assert.equal((html.match(/class="story-leaf"/g)||[]).length,page%5+1); // One volume at a time, opening on the current one.
 assert.equal((html.match(/class="binding"/g)||[]).length,1);
 assert.equal((html.match(/<option /g)||[]).length,page<5?0:1+Math.floor(page/5));
 assert.equal((shelf(s).match(/data-action="open-volume"/g)||[]).length,1+Math.floor(page/5));
 assert.ok(!html.includes('Chapter '+(CHAPTERS.length+1)));
 assert.ok(!html.includes('undefined'));
 const current=html.split('id="leaf-'+page+'">')[1].split('</article>')[0];
 for(const [count,key] of [[0,'intro'],[3,'third'],[6,'sixth'],[9,'face'],[10,'end']]){
  assert.equal(current.includes(CHAPTERS[page][key]),progress>=count,'Unlocked text at '+n+' / '+key);
 }
 // Chapters an unfinished volume leaves to the long file repeat earlier ones.
 if(page<CHAPTERS.length-1&&!CAMPAIGN[page*10+10].filed)assert.ok(!html.includes(CHAPTERS[page+1].intro));
 if(n===CHAPTERS.length*10){
  assert.match(html,/The End/);
  const book=Array.from({length:CHAPTERS.length/5},(_,v)=>storyScroll(s,false,draw,v)),all=book.join('');
  assert.deepEqual([...all.matchAll(/id="leaf-(\d+)"/g)].map(m=>+m[1]),CHAPTERS.map((_,i)=>i));
  assert.equal(all.match(/class="volume-cut"/g).length,18);assert.equal(all.match(/class="story-cut"/g).length,6);
  assert.equal(all.match(/The End</g).length,1);
  book.forEach((text,v)=>{
   assert.equal(text.includes('aria-label="Next volume" disabled'),v===CHAPTERS.length/5-1);
   assert.equal(text.includes('aria-label="Previous volume" disabled'),v===0);
   for(const id of [v-1,v+1])if(id>=0&&id<CHAPTERS.length/5)assert.ok(text.includes('data-action="open-volume" data-id="'+id+'"'));
  });
  for(const v of [-4,999])assert.equal(storyScroll(s,false,draw,v),book.at(v<0?0:-1));
 }
}
const demo=bookSample(),snapshot=JSON.stringify(demo);
const sample=storyScroll(demo,true,draw);
assert.equal(JSON.stringify(demo),snapshot);
assert.match(sample,/79 coins/);assert.match(sample,/postage/);
assert.doesNotMatch(sample,/data-action="(?:map-level|stamp|payday|to-chapter)/);
assert.match(sample,/Win level 16/);
const profile=init({highest:10,stars:Object.fromEntries(Array.from({length:9},(_,i)=>[i+1,2])),streak:9,mode:'journey',coins:180,boosts:{cut:0,cross:0,prism:0},equipped:0,settings:{theme:'dark',musicVolume:40,soundVolume:72}});
// Nobody has met the ball at level 10, so the count brings nothing of its own yet. See streak-test.mjs.
profile.schedule={open:{shuffle:3}};
const loadLevel=n=>prepBoard(profile,{...makeLevel(n),partner:0,charge:0,uses:0});
const ten=profile.journey=loadLevel(10);
assert.equal(ten.superConfetti,undefined);
ten.status='won';ten.bossHP=0;finishBoard(profile,ten);
assert.equal(profile.boosts.prism,1); // The chapter reward. Streak gifts of this kind start after level 30.
assert.equal(finishBoard(profile,ten),false);
assert.equal(profile.streak,10);
// From here on everything is open.
delete profile.schedule;
const eleven=profile.journey=loadLevel(11);
assert.equal(eleven.superConfetti,true);
assert.deepEqual(eleven.tiles,makeLevel(11).tiles);
const restored=await readSave(new Blob([encodeSave(profile)]));
assert.equal(restored.journey.superConfetti,true);
for(const mode of ['replay','trial','challenge']){
 profile.mode=mode;
 const other=loadLevel(11);assert.ok(!other.superConfetti);
 other.status='lost';finishBoard(profile,other);assert.equal(profile.streak,10)
}
profile.mode='trial';
const test=newTrial('super-confetti'),{a,b}=test.demoMove;
const {state,frames}=move(test,a,b);
assert.equal(frames.filter(f=>f.encore).length,1);
assert.equal(state.status,'won');
finishBoard(profile,state);
assert.equal(profile.streak,10);assert.equal(profile.boosts.prism,1);
profile.mode='journey';eleven.status='lost';eleven.moves=0;finishBoard(profile,eleven);
assert.equal(profile.streak,5,'A loss drops one step');
assert.ok(!extendBoard(eleven).superConfetti);
assert.ok(!loadLevel(11).superConfetti);
// Nothing happens in silence: until its card has been shown, ten wins in a row change no board.
{const keep=[profile.streak,profile.schedule];profile.streak=12;profile.schedule={open:{shuffle:3}};assert.ok(!loadLevel(11).superConfetti);profile.schedule.open.streak=11;assert.ok(loadLevel(11).superConfetti);[profile.streak,profile.schedule]=keep;if(!keep[1])delete profile.schedule}
const confetti=[{id:'prism',name:'Confetti',desc:'Color clear',cost:75}];
assert.match(shopContent({...profile,coins:74},confetti,draw),/need 1 more" disabled/);
assert.doesNotMatch(shopContent({...profile,coins:75},confetti,draw),/disabled/);
console.log('All '+(CHAPTERS.length*10+1)+' reading positions, '+CHAPTERS.length/5+' volumes, chapter secrets, sample isolation, rewards, tool prices and streak carry/reset verified.');
