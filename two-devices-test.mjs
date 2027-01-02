// Two devices, one game: what 3.0 added must not vanish because one of them knows less. For every field two
// saves, the second one short of something. docs/feature-schedule.md has the same list with the reasons.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {canAdvance} from './dist/cloud.mjs';
import {readSave,encodeSave} from './dist/transfer.mjs';
import {codeScreen} from './dist/records.mjs';
import {init,prepBoard,today} from './dist/progress.mjs';
import {makeLevel} from './dist/engine.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {prepBenefits} from './dist/benefits.mjs';
import {prepSchedule} from './dist/schedule.mjs';
import {welcome,allCards} from './dist/cards.mjs';
import {thisWeek} from './dist/caseweek.mjs';
import {kindAt} from './dist/stage-kinds.mjs';
import {gems} from './dist/gems.mjs';
const at=level=>{
 const s=init({highest:level,mode:'journey',coins:500,stars:Object.fromEntries(Array.from({length:level-1},(_,i)=>[i+1,3])),
  boosts:{cut:3,cross:2,prism:1},equipped:0,settings:{theme:'dark',musicVolume:30,soundVolume:50},stamps:{},finds:{},seen:{},records:{},certified:{}});
 today(s);prepareExtras(s);prepSchedule(s);prepBenefits(s);s.schedule.open.pets??=154;if(level<154)delete s.schedule.open.pets;
 s.journey=prepBoard(s,{...makeLevel(level),partner:0,charge:0,uses:0});return s;
};
const stage=kind=>{for(let n=3;n<200;n++)if(kindAt(n)===kind)return n};
const week=thisWeek(),rush=stage('rush');assert(rush);
const full=()=>{
 const s=at(401);welcome(s);Object.assign(s.cards,{base:20,opened:6,scraps:[30,10]});
 s.cards.books.office.have='11111011'+'0'.repeat(32);s.cards.books.office.paid='1'+'0'.repeat(7);
 s.cards.books.away={have:'11'+'0'.repeat(38),paid:'0'.repeat(8)};
 s.rewards??={};s.rewards.treasures={...s.rewards.treasures,'c-office':true,'c-away':true};
 s.stamps[rush]=1004501;s.stats.row=31;
 (s.benefits.case??={roses:0,weeks:{}}).weeks[week]={n:0,p:0,t:0,k:40,q:3};
 s.seen['fav-44']=s.seen['fav-120']=true;
 return s;
};
const LESS={
 'a card':s=>s.cards.books.office.have='11110011'+'0'.repeat(32),
 'a card of a later collection':s=>s.cards.books.away.have='1'+'0'.repeat(39),
 'a whole later collection':s=>delete s.cards.books.away,
 'the prize of a full set':s=>s.cards.books.office.paid='0'.repeat(8),
 'scraps that were found':s=>s.cards.scraps=[20,10],
 'scraps that were spent':s=>s.cards.scraps=[30,0],
 'an opened pack':s=>s.cards.opened=5,
 'all cards':s=>delete s.cards,
 'the prize of the first collection':s=>delete s.rewards.treasures['c-office'],
 'the prize of a later collection':s=>delete s.rewards.treasures['c-away'],
 'a better Rush Hour':s=>s.stamps[rush]=1003001,
 'a side stage':s=>delete s.stamps[rush],
 'every heart in the scrapbook':s=>{delete s.seen['fav-44'];delete s.seen['fav-120']},
 'the best row':s=>s.stats.row=30,
 'what the week found':s=>s.benefits.case.weeks[week].k=39,
 'a paid rank of the week':s=>s.benefits.case.weeks[week].q=2,
 'stars, and the gems for them':s=>s.stars[44]=2,
};
const a=full();assert(canAdvance(a,full()),'the same save goes through');
for(const [what,take] of Object.entries(LESS)){
 const b=full();take(b);b.coins+=500;
 assert(!canAdvance(a,b),what+' would vanish without a question');assert(canAdvance(b,a),what+' may be added');
}
// What the help of a row added to the week, and the place in the race, sit in n. See caseweek.mjs.
{const x=full(),y=full();x.benefits.case.weeks[week].n=35;y.benefits.case.weeks[week].n=32;assert(!canAdvance(x,y)&&canAdvance(y,x),'row and place')}

// One heart less is the player's own choice, and needs no question.
{const b=full();delete b.seen['fav-44'];assert(canAdvance(a,b))}

// The choice itself names what each side has.
{const mine=full(),other=at(401),page=codeScreen({stage:'conflict',head:{revision:2,savedAt:1,save:other},linked:true},mine);
 const [one,two]=page.split('class="sync-slip"').slice(1);
 assert.deepEqual(allCards(mine),[9,80]);assert(one.includes('9 of 80 cards')&&!/ cards/.test(two),'cards');
 assert(gems(mine)>0&&one.includes(gems(mine).toLocaleString('en-US')+' gems')&&two.includes(' gems'),'gems');
 // Nobody hears of gems before level 154.
 assert(!/gems| cards/.test(codeScreen({stage:'conflict',head:{revision:2,savedAt:1,save:at(60)},linked:true},at(60))))}
// A file carries all of it.
{const s=full(),back=await readSave(new Blob([encodeSave(s)]));assert.deepEqual(back.cards,s.cards);assert(canAdvance(s,back)&&canAdvance(back,s))}
console.log('Two devices passed: '+Object.keys(LESS).length+' losses are asked about, and the choice shows cards and gems.');
