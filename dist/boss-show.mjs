// How a boss makes his entrance and how he takes it: he leans over his card, the two of you meet on a torn
// sheet, and he has something to say when a strike lands. Only a show. Nothing here reads or changes a rule,
// a board or a save, and nothing makes the next move wait.
import {BOSSES} from './office.mjs';
import {BIG,bigBoss} from './big-bosses.mjs';
import {bossAt} from './boss-order.mjs';

/* ---- What each of them looks like ---- */
// trim: the color of his card and its shadow. hand: what he holds on with, its color and the shade of its folds.
// lid: the color of his eyelids. eyes: where his eyes are on the smug portrait, in percent: left, top, width, height.
export const LOOKS={
 1:{trim:['#d94e24','#8f2b12'],hand:['wing','#e0352b','#a51f1a'],lid:'#d32d26',eyes:[[36,49,14,8],[59,43.5,10,8.5]]},
 2:{trim:['#b07035','#70431b'],hand:['mitt','#cf9657','#9a6632'],lid:'#2c1b12',lash:'#ffe066',eyes:[[40.5,51.5,11,9],[60.5,51.5,11,9]]},
 3:{trim:['#7b4526','#472411'],hand:['wing','#8f4f29','#5f3118'],lid:'#efc890',eyes:[[24.5,56.5,21,8],[56,57,21,8]]},
 4:{trim:['#a86d12','#6b4307'],hand:['mitt','#e0a32c','#a8700f'],lid:'#6d3a36',eyes:[[38,42,17.5,12],[60,39.5,16,12]]},
 6:{trim:['#8b3bb4','#551e76'],hand:['mitt','#9f45ca','#6f2893'],lid:'#9138bd',eyes:[[27.5,49.5,21,13.5],[58,45,19,14]]},
 7:{trim:['#7a4a86','#4a2954'],hand:['paw','#f4eaec','#cdb9c4'],lid:'#eadfe3',eyes:[[28.5,47,17.5,8.5],[57,46,18,9]]},
 8:{trim:['#a66f31','#6b4317'],hand:['paw','#cf9f63','#9b6d38'],lid:'#c6955a',eyes:[[33,48,13.5,8.5],[60,47,12,9]]},
 9:{trim:['#3a4778','#1e274a'],hand:['wing','#323a5e','#1c2240'],lid:'#2c3354',eyes:[[32.5,42.5,19,10.5],[63,40,15,11]]},
 10:{trim:['#cf3f67','#87203e'],hand:['paw','#f893ab','#cf5f7e'],lid:'#f48fa7',eyes:[[30,51,14.5,9.5],[56.5,49.5,14.5,9.5]]},
 12:{trim:['#8d2f3c','#561923'],hand:['paw','#efcb8c','#b98f4d'],lid:'#f3cd98',eyes:[[33.5,58.5,9,6.5],[58,56.5,13,7.5]]},
 14:{trim:['#7f6557','#4b3930'],hand:['paw','#cbaea0','#937669'],lid:'#dcc3b3',eyes:[[29.5,50,20,13],[56,49,17,12.5]]},
 15:{trim:['#c8262e','#7d1218'],hand:['mitt','#453a40','#241c21'],lid:'#cf2a31',eyes:[[21,51.5,20,11],[52,50,20.5,11]]},
 16:{trim:['#4a841b','#2b530c'],hand:['claw','#9bcf24','#62911a'],lid:'#93c81f',eyes:[[30.5,51,26.5,14],[73,45,15,14]]},
 18:{trim:['#2f8257','#165032'],hand:['mitt','#8fd6a3','#559c6c'],lid:'#f5e6c6',eyes:[[37,48.5,11,9],[62.5,48,11,9]]},
 19:{trim:['#6b3596','#40195e'],hand:['mitt','#9450c2','#643088'],lid:'#8f49bd',eyes:[[33.5,41.5,13.5,10],[67,42,9.5,10]]},
 20:{trim:['#1f6fc4','#103f77'],hand:['wing','#4db0ec','#2577b4'],lid:'#329fe0',eyes:[[33.5,44,17,10],[61,37,12,11.5]]},
 21:{trim:['#b92a31','#701217'],hand:['claw','#d8383d','#961f25'],lid:'#cf3135',eyes:[[27,27.5,18.5,10],[49.5,20,13.5,10]]},
 23:{trim:['#5a4763','#30243a'],hand:['paw','#3b353b','#1b171b'],lid:'#363134',eyes:[[24.5,49.5,23,9],[55.5,48.5,22.5,9]]},
 24:{trim:['#b92c2b','#741716'],hand:['paw','#dc4540','#9c2724'],lid:'#c83835',eyes:[[29.5,62,17,8.5],[56,61,16,9]]}
};
const PLAIN={trim:['#d8323f','#96202d'],hand:['mitt','#d8323f','#96202d'],lid:'#0000',eyes:[]};
export const lookOf=id=>LOOKS[id]||PLAIN;
export const trimOf=id=>{const [a,b]=lookOf(id).trim;return '--who:'+a+';--whod:'+b};

/* ---- He leans over his card ---- */
// Cut from one sheet, with the folds in a darker shade. The top of every hand lies behind the edge.
const HANDS={
 paw:['M5 24C4 8 18 2 36 2s33 6 31 22l1 12c0 9-14 10-15 1 0 12-16 13-17 1-1 12-17 11-17-1-2 9-15 8-15-1z','M19 24v13M36 25v13M53 24v13'],
 mitt:['M4 20C4 7 16 2 36 2s32 5 32 18v14c0 12-15 12-16 2 0 12-16 12-16 0 0 12-16 12-16 0-1 10-16 10-16-2z','M20 22v14M36 22v14M52 22v14'],
 wing:['M4 14 20 2h34l14 12-3 27-11-8-5 15-12-11-9 12-7-14-12 7z','M20 12l1 21M36 10l1 27M53 12l1 21'],
 claw:['M5 20 20 2h32l15 18 1 16-8 12-8-12-7 13-9-13-9 13-7-13-8 12-8-12z','M20 20v16M36 20v16M52 20v16']
};
const hand=([kind,color,fold],side)=>'<svg class="bs-hand '+side+'" viewBox="0 0 72 54" aria-hidden="true"><path class="bs-ink" d="'+HANDS[kind][0]+'"/><path d="'+HANDS[kind][0]+'" fill="'+color+'"/><path d="M8 20C9 9 20 6 36 6s27 3 28 14c-9-6-18-7-28-7S17 14 8 20z" fill="#fff" opacity=".2"/><path d="'+HANDS[kind][1]+'" fill="none" stroke="'+fold+'" stroke-width="3" stroke-linecap="round"/></svg>';
export const hands=id=>{const h=lookOf(id).hand;return hand(h,'l')+hand(h,'r')};
// On a phone held sideways he leans over the sign with the level instead, and holds on there.
export const leaning=(id,art)=>{
 const k=lookOf(id);
 return '<div class="bs-lean">'+art+'<span class="bs-lids" aria-hidden="true">'+k.eyes.map(([x,y,w,h])=>'<i style="left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%;--lid:'+k.lid+(k.lash?';--lash:'+k.lash:'')+'"></i>').join('')+'</span></div><div class="bs-side">'+hands(id)+'</div>';
};
