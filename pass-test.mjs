import assert from 'node:assert/strict';
import {readPass,writePass,passFor,passBoard,passOffer,passResult,passText,passButton,newRules,sendPass,isNew} from './dist/pass.mjs';
import {makeLevel,suggest,move,REDEAL} from './dist/engine.mjs';
import {init,finishBoard,dailyConfig,today} from './dist/progress.mjs';
import {encodeSave} from './dist/transfer.mjs';
import {COMP} from './dist/office.mjs';
import {keepFolds} from './dist/curriculum.mjs';

const fresh=()=>init({version:2,coins:180,highest:1,stars:{},streak:0,companions:{0:1},equipped:0,boosts:{cut:3,cross:3,prism:2},settings:{theme:'dark',music:true,sound:true,muted:false,musicVolume:40,soundVolume:72,motion:true,haptic:true,training:true},mode:'journey',journey:null,trial:null});
const veteran=n=>{const s=fresh();s.highest=n;for(let i=1;i<n;i++)s.stars[i]=3;delete s.seen['fold-pace'];keepFolds(s);return s};
const draw=i=>'<i>'+i+'</i>';
// Good links survive a round trip. Everything else is refused.
const good='#file/c/62/4210/7',p=readPass(good);
assert.deepEqual(p,{day:null,deal:0,variant:0,level:62,score:4210,face:7});assert.equal(writePass(p),good);
for(const bad of [null,undefined,7,{},[good],'','#file','#file/c/62/4210','#file/c/62/4210/7/','#file/c/62/4210/7/x','#file/c/0/4210/7','#file/c/062/4210/7','#file/c/-62/4210/7','#file/c/6.2/4210/7',
 '#file/c/1e3/4210/7','#file/c/100000/4210/7','#file/c/62/0/7','#file/c/62/99999999/7','#file/c/62/4210/24','#file/c/62/4210/07','#file/c/62/4210/99','#file/C/62/4210/7','#file/x/62/4210/7','#file/c/62/4210/7\n',
 '#file/c/62/4210/7?x=1',' '+good,'#file/c/62/4210/<img src=x onerror=alert(1)>','#file/c/%36%32/4210/7','#file/c/６２/4210/7','#file/d20820/1/4210/7','#file/d99999.0/147/4210/7','#file/d00001.0/147/4210/7',
 '#file/d20820.25/147/4210/7','#file/d20820.3/301/4210/7','#file/d20820.3/40/4210/7','#file/__proto__/62/4210/7',good+'0'.repeat(80)])assert.equal(readPass(bad),null,String(bad));
const shared=dailyConfig(20820);
assert.equal(readPass('#file/d20820.0/'+shared.board+'/500/0').variant,shared.variant);
assert.equal(readPass('#file/d20820.0/'+(shared.board%300+1)+'/500/0'),null,'the day decides its board');

// The friend gets the tuned board, tile for tile, plus the two moves everybody starts with.
const same=(a,b)=>{for(const k of ['tiles','mask','obstacles','goals','rng','colors'])assert.deepEqual(a[k],b[k],k)};
same(passBoard(good),makeLevel(62));assert.equal(passBoard(good).moves,makeLevel(62).moves+COMP[0].moves);
assert.equal(passBoard('#file/c/0/1/1'),null);
for(const level of [1,10,300,1129,3000,5000,99999])assert(passBoard('#file/c/'+level+'/100/0').tiles.length);

const play=b=>{while(b.status==='playing'){const m=suggest(b);if(!m)break;b=move(b,m.a,m.b,{record:false}).state}return b};
// Who can send what.
const s=veteran(90);s.equipped=7;s.mode='journey';
const won={...makeLevel(62),status:'won',score:4210};
assert.equal(passFor(s,won),good);assert.match(passText(good),/4,210 on level 62/);
for(const no of [{status:'lost'},{status:'playing'},{score:0},{variant:4},{custom:true},{lab:true},{level:9}])assert.equal(passFor(s,{...won,...no}),null);
for(const mode of ['trial','bonus','payday','rush']){s.mode=mode;assert.equal(passFor(s,won),null,mode)}
s.mode='challenge';
// Case of the Day links from before Today's File: the shared board, and a redeal made for one player.
for(const day of [20820,20830,20841,20910]){
 const d=dailyConfig(day),b={...makeLevel(d.board,d.variant),day,status:'won',score:900},link=passFor({...veteran(900),mode:'challenge'},b);
 assert.match(link,/\.0\//);same(passBoard(link),makeLevel(d.board,d.variant));assert.equal(passBoard(link).moves,b.moves);
 const old=readPass('#file/d'+day+'.5/47/900/0');assert.ok(old.variant>=REDEAL);
 const again=passFor({...veteran(60),mode:'challenge'},{...makeLevel(47,old.variant),day,status:'won',score:900});assert.match(again,/\.5\/47\//);same(passBoard(again),makeLevel(47,old.variant));
}

// A played pass pays nothing, and the rest of the save does not notice.
let wins=0,losses=0;
for(const link of [good,'#file/c/14/200/3','#file/c/33/900000/3','#file/c/10/100/1'])for(const save of [veteran(90),fresh()]){
 today(save);const before=structuredClone(save);
 save.trial=passBoard(link);save.mode='trial';save.trial=play(save.trial);
 if(save.trial.status==='playing')continue;
 finishBoard(save,save.trial);assert.equal(save.trial.reward,0);
 save.trial.status==='won'?wins++:losses++;
 const html=passResult(save,save.trial,draw);
 assert.equal(/Start from level 1/.test(html),isNew(save));assert.equal(/Send one back/.test(html),save.trial.status==='won');
 assert(!/undefined|NaN|null/.test(html));
 const back=passFor(save,save.trial);if(back)same(passBoard(back),passBoard(link));
 const {trial,mode,...after}=save,{trial:_,mode:__,...was}=before;assert.deepEqual(after,was);
 const raw=encodeSave(save),file=JSON.parse(typeof raw==='string'?raw:JSON.stringify(raw.save??raw)),inner=file.save??file;assert.equal(inner.trial??null,null);assert.equal(inner.mode,'journey');
}
assert(wins>1);
const end=(score,status='won')=>passResult(veteran(90),{...passBoard(good),score,status},draw);
assert.match(end(5000),/You beat it.*790 points clear/s);assert.match(end(4210),/perfect tie/);assert.match(end(4000),/210 points short/);assert.match(end(9999,'lost'),/Not finished/);

// A newcomer hears about swapping first, and never more than two rules.
const offer=passOffer(fresh(),good,draw);
assert(offer.includes('A friend scored 4,210 on level 62. Can you beat it?'));assert.match(offer,/Swap two neighbors/);assert((offer.match(/class="instruction/g)||[]).length<=1);
assert(offer.includes('data-action="pass-start"')&&!offer.includes('pass-leave'));assert(passOffer(veteran(90),good,draw).includes('pass-leave'));
assert.equal(newRules(veteran(3000),makeLevel(62)).length,0);assert(!passOffer(veteran(3000),good,draw).includes('pf-rules'));
assert.equal(passButton(null),'');assert(passButton(good).includes('aria-label="Pass this file along"'));

// Share sheet, clipboard, then a plain prompt. Cancelling stays quiet. A damaged link goes nowhere.
const env=(navigator,protocol='https:')=>{const log=[];return {log,location:{protocol,origin:'https://x.test',pathname:'/a/'},navigator,prompt:(...a)=>log.push(['prompt',...a])}};
const said=[];let e=env({share:async d=>e.log.push(d)});await sendPass(good,x=>said.push(x),e);assert.equal(e.log[0].url,'https://x.test/a/'+good);assert(!said.length);
e=env({share:async()=>{throw Object.assign(Error(),{name:'AbortError'})},clipboard:{writeText:async()=>said.push('bad')}});await sendPass(good,x=>said.push(x),e);assert(!said.length);
e=env({clipboard:{writeText:async t=>e.log.push(t)}},'file:');await sendPass(good,x=>said.push(x),e);assert(e.log[0].endsWith('https://nullableninja.github.io/DOMT/'+good));assert.equal(said.length,1);
e=env({});await sendPass(good,x=>said.push(x),e);assert.equal(e.log[0][0],'prompt');
e=env({share:async()=>e.log.push(1)});await sendPass('#file/c/62/4210/<b>',()=>{},e);assert(!e.log.length);
console.log('Strict links, identical boards, shared and redealt dailies, isolation ('+wins+' wins, '+losses+' losses), rule notes and sharing passed.');
