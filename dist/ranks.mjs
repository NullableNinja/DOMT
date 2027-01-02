// What a coworker's rank looks like. Beating the boss a coworker once was adds a rank, and every rank
// brings one small thing to see or to read. It never touches moves, charge, coins or skills.
// save.crewLooks = {coworker: 1 or 2}: the color a coworker wears. Nobody in it means the first color.
// Everything about one coworker is one row in CREW, so a new coworker is one new row.
import {comma} from './numbers.mjs';
import {BOSSES,COMP} from './office.mjs';
import {CHARMS,charmIcon} from './pet-art.mjs';
import {bossAt} from './boss-order.mjs';

// What each rank brings. From 9 on it is another star, and every fifth rank after 10 another line or
// another pin in its place, for as long as the office is open.
const LADDER={2:'A line to say',3:'A new color',4:'A pin',5:'More to say',6:'One more color',7:'A bright portrait',8:'A gold frame'};
export const rankOf=(s,i)=>s.companions?.[i]||0;
const big=n=>n>10&&n%5===0,late=n=>Math.max(0,Math.floor(n/5)-2); // 15 is the first, 20 the second, and so on.
export const brings=n=>LADDER[n]||(n<9?'':!big(n)?'One more star':n%10?'Another line':'Another pin');
export const starsOf=n=>Math.max(0,n-8-late(n));
export const pinsOf=(s,i)=>{const n=rankOf(s,i);return !CREW[i]||n<4?[]:Array.from({length:Math.min(CHARMS.length,1+Math.floor(late(n)/2))},(_,k)=>(CREW[i][2]-1+k*3)%CHARMS.length+1)};
export const looksOpen=(s,i)=>CREW[i]?rankOf(s,i)>=6?2:rankOf(s,i)>=3?1:0:0;

const turn=(deg,sat=1)=>'hue-rotate('+deg+'deg)'+(sat===1?'':' saturate('+sat+')');
// White, gray and black paper has no color to turn, so it is dyed first.
const dye=(deg,light=1,much=.75)=>'sepia('+much+') '+(light===1?'':'brightness('+light+') ')+'hue-rotate('+deg+'deg) saturate(2.2)';
// coworker: [second color, third color, pin, line at rank 2, three more at rank 5]
export const CREW={
 1:[turn(200),turn(280),2,'I only set fire to the small memos now.',['Warm in here? That is me being nice.','I burned the toast. Then the toaster.','New feathers. Please do not file them.']],
 2:[turn(160),turn(320),7,'Box within tolerance. So are you.',['I measured lunch. It was one lunch.','I am not crying. I am leaking oil.','Beep means yes. Boop means also yes.']],
 3:[turn(120),turn(240),8,'I work nights. The days just keep happening.',['I read the whole manual. It was about me.','Whoo? Oh, it was me. Carry on.','Wisdom is mostly knowing where the lamp is.']],
 4:[turn(80),turn(240),6,'I only ate one form today. It was short.',['Your lunch is safe. Most of it.','I keep secrets. And two sandwiches.','Please knock before you open me.']],
 5:[turn(200),turn(80),4,'I have grown. Have you noticed? Half an inch.',['Mondays are just damp Sundays.','I am a fun guy. I had to say it once.','The plant and I are talking again.']],
 6:[turn(240),turn(40),3,'I found a pair. I may need to sit down.',['Left sock, right sock, wrong sock. Poetry.','I lend you my best sock. Only the one.','The dryer and I no longer speak.']],
 7:[dye(150),dye(290),5,'I counted it twice. It is still Tuesday.',['A penny saved is a penny I know by name.','I keep the receipts. All the receipts.','Lovely numbers today. Very round.']],
 8:[turn(200),turn(280),9,'You plus me makes two. I checked.',['I carried the one. It was heavy.','Everything adds up, except the printer.','Count on me. It is literally my job.']],
 9:[turn(130,2),turn(250,2),8,'I found nothing wrong. I am looking again.',['That was well done. Do not tell anyone.','I smiled once. There is a form about it.','Your desk is tidy. Suspiciously tidy.']],
 10:[turn(200),turn(45),2,'Give me a P! Give me a second! I lost the list.',['You are doing great, and it is only morning!','I clapped so hard that I sat down.','High five! I have four fingers. High four!']],
 11:[turn(120),turn(240),5,'You are on time. I wrote it down twice.',['I have a slot for naps. It is always full.','Ten past is the new on the hour.','I planned a surprise. It is at four.']],
 12:[turn(160),turn(280),1,'I asked to see the manager. It was me.',['This is a compliment. Please sign here.','I rate today four out of five.','I wrote to myself. I have not replied.']],
 13:[turn(160),turn(280),1,'I sat on your file. It is warm now.',['Filed under M, for mine.','That box was empty. Now it is perfect.','I knocked it off the desk. It was due.']],
 14:[dye(160),dye(290),4,'I kept everything. I no longer know why.',['Is that lamp new? It is lovely. So lovely.','These go back years. So do I.','I dusted. Now there is dust elsewhere.']],
 15:[turn(200),turn(280),9,'I read it first. Then I ate it.',['Strips are just paper with ideas.','I had a long letter for lunch.','No hard feelings. Only thin ones.']],
 16:[turn(160),turn(280),10,'I fixed a bug. We are friends now.',['It works on my branch.','I did not hide. I was loading.','Have you tried being a different color?']],
 17:[turn(200),turn(80),7,'I hear you. I hear everyone, in fact.',['Please hold. I like this song.','I put you through. To me.','I work best upside down.']],
 18:[turn(80),turn(200),5,'You are number one in the queue. I moved you.',['I have been open since last spring.','Nearly solved. It was nearly solved in May.','Thank you for waiting. I am still waiting.']],
 19:[turn(85),turn(200),9,'Approved! I have not read it, but approved!',['I stamped my sandwich. It was approved.','One more stamp, and I will be calm.','I walked here. The floor noticed.']],
 20:[turn(160),turn(80),10,'I had a letter for you. I had a snack, too.',['Rain, snow or stairs, I deliver.','I took the short way. It was very long.','Signed, sealed, slightly bent.']],
 21:[turn(200),turn(120),3,'We work well together. I made sure of it.',['I am very attached to this team.','That gap will hold. I had a word with it.','I bite. Only paper, and only twice.']],
 22:[dye(150),dye(300),6,'Honk. That was a motion, and it passed.',['I am acting. I am acting very well.','I had a good idea. Honk about it.','Every meeting needs one goose.']],
 23:[dye(80,1.5),dye(300,1.5),6,'You may go on. I was asleep anyway.',['I signed it with a paw. It is binding.','Your chair is warm. You are welcome.','I have decided. I have forgotten what.']]
};
// What anybody says who has been here long enough. Each coworker starts somewhere else in the list.
export const SEASONED=['We have been here a while, you and I.','I know which step creaks. I skip it for you.','I saved you the good chair.','Remember level one? We were so small.','I told the new pencil about you.','I water the plant for both of us now.',
 'Your coffee cup has its own shelf.','I still have your first paper clip.','Nobody folds a corner like you do.','I kept a cookie. Then I kept half.','If this gets hard, I am right here.','I like Mondays. Do not tell Monday.',
 'The printer asked about you. Kindly.','I wrote your name on the good tape.','You make the long hall feel short.','I practiced my high five at home.','We should get a bigger window.','I drew you on a sticky note. It is good.'];
export const linesOf=(s,i)=>{const c=CREW[i],n=rankOf(s,i);return !c||n<2?[]:n<5?[c[3]]:[c[3],...c[4],...Array.from({length:Math.min(SEASONED.length,Math.ceil(late(n)/2))},(_,k)=>SEASONED[(i*7+k)%SEASONED.length])]};

/* ---- The save ---- */
const plain=x=>!!x&&typeof x==='object'&&Object.getPrototypeOf(x)===Object.prototype;
const okLook=(s,i,v)=>String(+i)===i&&!!CREW[i]&&(v===1||v===2)&&v<=looksOpen(s,i);
export const validLooks=s=>s.crewLooks===undefined||plain(s.crewLooks)&&Object.entries(s.crewLooks).every(([i,v])=>okLook(s,i,v));
// At startup. A damaged entry goes by itself: it is only a color.
export function prepRanks(s){
 if(validLooks(s))return;
 const old=plain(s.crewLooks)?s.crewLooks:{};s.crewLooks={};
 for(const [i,v] of Object.entries(old))if(okLook(s,i,v))s.crewLooks[i]=v;
}
export function wearLook(s,i,v){
 if(!CREW[i]||!Number.isInteger(v)||v<0||v>looksOpen(s,i))return false;
 if(v)(s.crewLooks??={})[i]=v;else if(s.crewLooks)delete s.crewLooks[i];
 return true;
}
// A rank was just earned. A new color is put on for its first day; everybody hired before this
// stays as they were until the player picks.
export const rankUp=(s,i)=>{const n=rankOf(s,i);if(n===3)wearLook(s,i,1);if(n===6)wearLook(s,i,2)};

/* ---- When the next rank comes ---- */
// The one place that knows who is behind a boss. Levels already won never count twice.
const LOOK_AHEAD=60;
const behind=level=>BOSSES[bossAt(level)]?.recruit;
export function nextRank(s,i){
 if(!CREW[i]||!rankOf(s,i))return null;
 for(let l=Math.ceil(s.highest/10)*10,n=0;n<LOOK_AHEAD;n++,l+=10)if(behind(l)===+i&&!s.stars?.[l])return {level:l,rank:rankOf(s,i)+1};
 return null;
}
export function soonest(s){
 const l=Math.ceil(s.highest/10)*10,i=behind(l);
 return rankOf(s,i)&&!s.stars?.[l]?{i,level:l,rank:rankOf(s,i)+1}:null;
}

/* ---- What it looks like ---- */
const lookOn=(s,i)=>{const v=s.crewLooks?.[i]||0;return v<=looksOpen(s,i)?v:0};
// The same color for paper that belongs to this coworker, as a filter over their first color.
export const dyeOf=(s,i)=>{const v=lookOn(s,i);return v?CREW[i][v-1]:''};
const color=(html,i,v)=>v?html.replace('class="creature ','class="creature rk-dyed ').replace('style="','style="--dyed:'+CREW[i][v-1]+';'):html;
// Wraps the function that draws a coworker, so the color comes along wherever staff are shown.
export const worn=(s,draw)=>(i,extra='')=>color(draw(i,extra),i,lookOn(s,i));
const POINTS=Array.from({length:40},(_,k)=>{const a=k*Math.PI/20,r=k%2?61:66;return (r*Math.sin(a)).toFixed(1)+' '+(-r*Math.cos(a)).toFixed(1)}).join('L');
const RING='<svg class="rk-ring" viewBox="-70 -70 140 140" aria-hidden="true"><path fill-rule="evenodd" d="M'+POINTS+'zM0-50a50 50 0 1 0 .1 0z" fill="#b8741a"/><path fill-rule="evenodd" d="M0-62a62 62 0 1 0 .1 0zM0-53a53 53 0 1 0 .1 0z" fill="#ffd75e"/><path d="M-56-26A62 62 0 0 1-8-61.500L-7-53A53 53 0 0 0-48-23zM59 19A62 62 0 0 1 30 54L26 46A53 53 0 0 0 50.500 16z" fill="#fff3b8"/></svg>';
const BRIGHT=['#a8e0d6 #7fcabd','#ffc9b8 #f5a892','#c9d8ff #a5bcf3','#e2ccfa #c8a8ee','#d3ecaa #b4d881','#ffd9ea #f6b4d2'];
const pinOf=c=>'<span class="rk-pin" title="'+CHARMS[c-1].name+'">'+charmIcon(c)+'</span>';
// The round portrait on the Staff page and its cards, with everything the rank has brought to it.
export function framed(s,i,art){
 const n=rankOf(s,i),[a,b]=BRIGHT[i%6].split(' ');if(!CREW[i])return '<div class="tb-portrait">'+art+'</div>';
 return '<div class="tb-portrait rk'+(n>6?' bright':'')+(n>7?' gold':'')+'" style="--b1:'+a+';--b2:'+b+'">'+(n>7?RING:'')+art+pinsOf(s,i).slice(-3).map(pinOf).join('')+(n>8?'<b class="rk-stars">★ '+starsOf(n)+'</b>':'')+'</div>';
}
// The same, small: what a badge in the list adds to itself.
export const badgeClass=(s,i)=>CREW[i]&&rankOf(s,i)>7?' rk-goldcard':'';
export const badgePin=(s,i)=>pinsOf(s,i).slice(-1).map(pinOf).join('');

/* ---- What it says ---- */
const num=comma;
let told=0;
export function sayBox(s,i,next=false){
 const list=linesOf(s,i);if(!list.length)return '';
 if(next)told++;
 const line='“'+list[told%list.length]+'”';
 return list.length>1?'<button class="rk-say" data-action="crew-say" data-id="'+i+'" aria-live="polite">'+line+'</button>':'<p class="rk-say">'+line+'</p>';
}
export function colorRow(s,i,draw){
 const open=looksOpen(s,i),on=lookOn(s,i);
 return open?'<div class="rk-colors" role="group" aria-label="Color">'+[0,1,2].slice(0,open+1).map(v=>'<button data-action="crew-look" data-id="'+i+'" data-look="'+v+'" aria-pressed="'+(v===on)+'" aria-label="Color '+(v+1)+'">'+color(draw(i),i,v)+'</button>').join('')+'</div>':'';
}
// What this rank brought, and what the next one brings and when.
export function rankNote(s,i){
 const n=rankOf(s,i),x=nextRank(s,i);if(!n||!CREW[i])return '';
 return '<div class="rk-note">'+(n>1?'<span><small>Rank '+n+'</small><b>'+brings(n)+'</b></span>':'')+(x?'<span class="next"><small>Rank '+x.rank+' · Level '+num(x.level)+'</small><b>'+brings(x.rank)+'</b></span>':'')+'</div>';
}
// One line on the Staff page: whose turn it is next.
export function soonRow(s,draw){
 const x=soonest(s);if(!x)return '';
 return '<button class="rk-soon" data-action="coworker" data-id="'+x.i+'">'+worn(s,draw)(x.i)+'<span><small>Level '+num(x.level)+'</small><b>'+COMP[x.i].name+', rank '+x.rank+'</b>'+brings(x.rank)+'</span></button>';
}
// The boss's own sheet. `face` is the happy portrait that stands there anyway.
export const rankFace=(s,i,face)=>color(face,i,lookOn(s,i)).replace('class="creature ','class="creature'+(rankOf(s,i)>7?' rk-goldface ':' '));
export const rankLine=(s,i)=>{const n=rankOf(s,i);return '<span>'+COMP[i].name+' reaches rank '+n+'! <span class="rk-won">'+(CREW[i]?brings(n)+'. Next: '+brings(n+1).toLowerCase()+'.':'')+'</span></span>'};

// A tap on the card. It swaps only what changed, so the card never jumps.
export function crewAction(a,b,{save,root,persist,sound,redraw}){
 const i=+b.dataset.id;
 if(a==='crew-say'){b.outerHTML=sayBox(save,i,true);root.querySelector('.rk-say')?.focus({preventScroll:true});sound('turn');return}
 if(a==='crew-look'&&wearLook(save,i,+b.dataset.look)){persist();redraw();root.querySelector('[data-action="crew-look"][data-look="'+b.dataset.look+'"]')?.focus({preventScroll:true});sound('turn')}
}
