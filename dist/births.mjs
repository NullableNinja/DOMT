// What each size of match looks like when it folds a power: four, a corner and five are one step apart.
// None of it takes longer, and nobody waits for it.
const GRADE={row:1,col:1,plane:1,bomb:2,stamp:2,fan:2,kite:2,prism:3,crane:3};
export const gradeOf=p=>GRADE[p]||0;
// swell: how far the pieces stretch before they snap together. scraps, far: how much paper and how wide.
// pop: how big the power jumps out. rest: how big it still is when the board takes over. knock: the board.
export const STEPS=[
 {swell:1.12,scraps:0,far:0,rays:0,rings:0,pop:1,rest:1,bounce:0,settle:0,knock:0},
 {swell:1.14,scraps:12,far:1.2,rays:0,rings:1,pop:1.2,rest:1.06,bounce:.1,settle:110,knock:0},
 {swell:1.22,scraps:22,far:1.65,rays:1.5,rings:2,pop:1.42,rest:1.14,bounce:.17,settle:170,knock:.42},
 {swell:1.3,scraps:36,far:2.2,rays:2.3,rings:3,pop:1.62,rest:1.2,bounce:.24,settle:220,knock:.62}
];
// Every new power of a wave: [space, grade].
export const bornOn=frame=>frame?.kind==='clear'||frame?.created?.length?(frame.created||[]).map(i=>[i,gradeOf(frame.state?.tiles?.[i]?.p)]).filter(x=>x[1]):[];
export const topGrade=frame=>Math.max(0,...bornOn(frame).map(x=>x[1]));

// The name of a pair stands over the three rows where the least is about to be hit, and at the top if it is all the same.
export function quietRow(hit,rows,n){
 const at=new Map(rows.map(r=>[r,0]));for(const i of hit){const r=Math.floor(i/n);if(at.has(r))at.set(r,at.get(r)+1)}
 let best=null;
 for(let k=0;k<Math.max(1,rows.length-2);k++){
  const [a,b=a,c=b]=rows.slice(k,k+3),bad=at.get(a)+at.get(b)*1.5+at.get(c)+Math.min(k,rows.length-3-k)*.6+k*.01;
  if(!best||bad<best.bad)best={row:b,bad};
 }
 return best.row;
}
export function seatBanner(overlay,board,frame){
 const el=overlay?.querySelector('.pw-banner');if(!el||!board)return;
 const n=frame.state.n,top=overlay.getBoundingClientRect().top,rows=new Map();
 for(const c of board.children){const i=+c.dataset.i,r=Math.floor(i/n);if(rows.has(r)||!frame.state.mask[i])continue;const b=c.getBoundingClientRect();if(b.height)rows.set(r,b.top+b.height/2-top)}
 const hit=new Set([...frame.indices,...(frame.powerFX||[]).flatMap(e=>e.targets||[])]);
 if(rows.size)el.style.marginTop=Math.max(0,rows.get(quietRow(hit,[...rows.keys()].sort((a,b)=>a-b),n))-el.offsetHeight/2)+'px';
}
