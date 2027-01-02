// What a big move sounds like, as plain lists of [voice, volume, rate, seconds from now].
// Nothing here plays anything: audio.mjs does, and it also keeps the number of voices in check.
import {degree,lift} from './soundpacks.mjs';

// The fanfares and runs of Arcade and Soft are made of C E G A. At full and double speed they
// fit the open scale, at one and a half times the bright one. Paper noises have no key.
const SUNG={arcade:['flutter','shuffle','celebrate','snap','unfold'],soft:['flutter','celebrate','unfold']};
export function inKey(pack,name,rate,key){
 if(!SUNG[pack]?.includes(name))return rate;
 const fits=key==='bright'?[.75,1.5,3]:[.5,1,2],far=x=>Math.abs(Math.log2(x/rate));
 return fits.reduce((a,b)=>far(b)<far(a)?b:a);
}
// The same two helpers everywhere: a voice that stays in key, and a note of the scale.
const kit=(pack,key)=>({
 voice:(name,volume,rate=1,at=0)=>[name,volume,inKey(pack,name,rate,key),at],
 note:(n,volume,at=0,octave=1)=>{const rate=degree(pack,n,key);return ['plink',volume*lift(pack,rate),rate*octave,at]}
});

// Which match made this power. Bigger ones count first when a wave holds several.
const SHAPE={crane:'six',prism:'five',kite:'corner',stamp:'corner',fan:'corner',bomb:'corner',row:'four',col:'four',plane:'four'};
const RANK=Object.keys(SHAPE);
export function bornIn(frame,before){
 const hit=new Set(frame.indices||[]);
 return [...new Set((frame.created||[]).filter(i=>hit.has(i)||!before).map(i=>frame.state?.tiles?.[i]?.p).filter(p=>SHAPE[p]))].sort((a,b)=>RANK.indexOf(a)-RANK.indexOf(b));
}
export const shapeOf=born=>SHAPE[born[0]]||'three';
// On top of the note of the chain: one more for four, two and a shimmer for five, a body for a corner.
export function shapeNotes(pack,key,shape,chain=1){
 const {voice,note}=kit(pack,key),n=Math.max(1,Math.min(8,chain)),up=k=>n+k<=8?n+k:n-k;
 const low=[note(n,.3,0,.5),voice('pop',.24,.8)];
 switch(shape){
  case 'four':return [note(up(2),.34,.055)];
  case 'corner':return low;
  case 'five':return [note(up(2),.34,.055),note(up(4),.36,.11),voice('flutter',.3,1.6,.13)];
  case 'six':return [...low,note(up(2),.34,.055),note(up(4),.36,.11),voice('flutter',.3,1.6,.13)];
 }
 return [];
}
// A new power says what it is the moment it is folded.
const MADE={
 row:k=>[k.voice('tear',.3,1.7),k.note(5,.2,.07)],
 plane:k=>[k.voice('flutter',.42,1.2),k.voice('snap',.34,1.3,.1)],
 bomb:k=>[k.voice('pop',.5,1.15),k.voice('shuffle',.2,1.9,.05)],
 kite:k=>[k.voice('tear',.36,.95),k.note(4,.22,.08)],
 stamp:k=>[k.voice('stamp',.5,1.05)],
 fan:k=>[k.voice('turn',.34,1.2),k.voice('turn',.38,1.5,.08)],
 crane:k=>[k.voice('flutter',.45,1),k.note(3,.24,.05),k.note(6,.26,.13)],
 prism:k=>[k.voice('pop',.42,1.1),k.voice('celebrate',.5,1,.03),k.note(8,.2,.16)]
};
MADE.col=MADE.row;
export const madeNotes=(pack,key,born,at=.12)=>born.slice(0,2).flatMap(p=>MADE[p](kit(pack,key))).map(([name,volume,rate,late])=>[name,volume,rate,late+at]);

// One power: s is when it starts, h is its first hit.
const ONE={
 row:(k,s,h)=>[k.voice('flutter',.85,.78,s+.06),k.voice('tear',.62,1.35,h)],
 plane:(k,s,h)=>[k.voice('flutter',.9,.69,s),k.voice('snap',.59,1.25,h)],
 bomb:(k,s,h)=>[k.voice('shuffle',.54,1.8,s),k.voice('pop',.9,.88,h)],
 prism:(k,s,h)=>[k.voice('flutter',.66,1.25,s),k.voice('pop',.85,1.07,h),k.voice('shuffle',.63,1.43,h+.2)],
 crane:(k,s,h)=>[k.voice('flutter',.78,1.1,s),k.voice('tear',.55,.8,h)],
 fan:(k,s)=>[0,1,2].map(j=>k.voice('turn',.4,1.18+.17*j,s+j*.115)),
 stamp:(k,s,h)=>[k.voice('stamp',.94,.74,h)],
 cut:(k,s)=>[k.voice('snap',.74,1.55,s)]
};
ONE.col=ONE.row;ONE.dragon=ONE.bomb;ONE.kite=ONE.crane;
// What one more power of a volley adds.
const MORE={row:['tear',1.2],col:['tear',1.4],bomb:['pop',.95],dragon:['pop',.95],plane:['snap',1.15],prism:['pop',1.1],crane:['tear',.9],kite:['tear',.9],stamp:['stamp',.85],fan:['turn',1.2],cut:['snap',1.5]};
const spread=(list,n)=>list.length<=n?list:Array.from({length:n},(_,k)=>list[Math.round(k*(list.length-1)/(n-1))]);
// Each pair opens in its own way, before its volley.
const PAIR={
 squadron:(k,s,h)=>[k.voice('flutter',.6,1.15,s+.07),k.voice('stamp',.5,.85,h)],
 airmail:(k,s)=>[k.voice('turn',.5,1.1,s+.05)],
 airburst:(k,s)=>[k.voice('turn',.5,.9,s+.05)],
 'double-duty':(k,s)=>[k.voice('flutter',.5,1.5,s+.08),k.note(4,.24,s+.12)],
 overtime:(k,s,h)=>[k.voice('flutter',.5,1.5,s+.08),k.note(4,.24,s+.12),k.note(6,.28,s+.2),k.voice('stamp',.5,.8,h)],
 crossfire:(k,s,h)=>[k.voice('stamp',.7,.78,h),k.voice('pop',.6,.8,h+.03)],
 barrage:(k,s)=>[k.voice('stamp',.6,.78,s+.05)],
 'big-pop':(k,s,h)=>[k.voice('pop',.8,.62,h+.05),k.voice('stamp',.75,.66,h)],
 'confetti-chain':(k,s)=>[k.note(1,.24,s),k.note(3,.28,s+.06),k.note(5,.32,s+.12)],
 // The biggest moment of the game: a run up, one huge pop and everything coming down.
 'confetti-storm':(k,s,h)=>[...[1,2,3,5,6].map((n,j)=>k.note(n,.24+.05*j,s+j*Math.min(.05,h/5))),
  k.voice('pop',.9,.6,h),k.voice('stamp',.72,.62,h),k.voice('celebrate',.72,1,h+.03),k.voice('pop',.62,.85,h+.16),k.voice('shuffle',.5,1,h+.34),k.note(8,.34,h+.2)]
};
const BOOM=['barrage','confetti-chain'];
export function powerNotes(pack,key,events,plan=null,on=true){
 if(!events?.length)return [];
 const k=kit(pack,key),usual={cut:0,stamp:240,bomb:260,dragon:260,prism:180,plane:400,crane:380,kite:380};
 const when=e=>{const t=plan?.of(e)||{start:e.delay||0,hit:(e.delay||0)+(usual[e.type]??140)};return {s:on?t.start/1000:0,h:on?t.hit/1000:0}};
 const lead=events[0],combo=events.find(e=>e.combined)?.combo,out=[];
 // Alone or in a chain, every kind is heard in full once, three kinds at most.
 const kinds=combo?[lead.type]:[...new Set(events.map(e=>e.type))].slice(0,3),full=new Set(kinds.map(t=>events.find(e=>e.type===t)));
 for(const e of full){const t=when(e);out.push(...(ONE[e.type]?.(k,t.s,t.h)||[]))}
 if(combo){const t=when(lead);out.push(...(PAIR[combo]?.(k,t.s,t.h)||[k.voice('stamp',.68,.78,on?.18:0)]))}
 // All the others swell: later ones are louder and a little higher, and never two at once.
 const rest=!on||combo==='confetti-storm'?[]:spread(events.filter(e=>!full.has(e)&&MORE[e.type]).map(e=>({e,h:when(e).h})).sort((a,b)=>a.h-b.h),combo?7:4);
 let at=-1;
 rest.forEach(({e,h},j)=>{
  const [name,rate]=MORE[e.type],share=rest.length>1?j/(rest.length-1):1;
  at=Math.max(h,at+.045);
  out.push(k.voice(name,combo?.3+.42*share:.22+.2*share,rate*(1+.3*share),at));
 });
 if(rest.length&&BOOM.includes(combo))out.push(k.voice('pop',.8,.66,Math.max(at,(plan?.last||0)/1000)+.05));
 return out.sort((a,b)=>a[3]-b[3]);
}
// How far the music steps back for it: how much is left, and for how long.
export function duckFor(events){
 const combo=events?.find(e=>e.combined)?.combo;
 return !combo?null:combo==='confetti-storm'?[.3,1.1]:[.5,.55];
}
// Small news. Every one has its own shape, so `goal` only ever means a goal.
export function newsNotes(pack,key,kind,n=1){
 const k=kit(pack,key);
 switch(kind){
  // Coins tick up within a wave, and a little higher each wave.
  case 'coin':return Array.from({length:n>=6?3:n>=3?2:1},(_,j)=>k.note(5+j,.2,.05+j*.06,pack==='paper'?1:2));
  case 'buy':return [k.voice('tap',.3,1.1),k.note(6,.26,.05),k.note(5,.28,.13)];
  case 'gift':return [k.voice('turn',.5,1),k.note(3,.3,.1),k.note(5,.34,.19)];
  case 'ready':return [k.voice('snap',.3,1.2),k.note(5,.32,.05),k.note(5,.3,.17)];
  case 'praise':return [k.note(1,.28),k.note(3,.3,.06),k.note(5,.33,.12)];
  case 'filed':return [k.voice('stamp',.7,.95),k.note(1,.3,.12)];
  case 'skill':return [k.voice('turn',.55,1.35),k.note(1,.3,.04),k.note(4,.34,.12)];
 }
 return null;
}
