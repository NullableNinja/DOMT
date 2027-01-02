// The spare-move show: how fast it runs, and the running total. It counts points and never
// praises, because the player has already made the last move. The big words stay with them.
export const LIMIT=4200;
const INTRO=420,END=800,GIFTS=850,WAVES=LIMIT-INTRO-END-GIFTS;
// How long each part may take. Nothing is left out: a long show runs quicker, and picks up
// speed as it goes. A slow phone may still run over, so the caller also stops at LIMIT.
export function pace(frames){
 const gifts=frames.filter(f=>f.kind==='gift').length,n=frames.filter(f=>f.kind==='clear').length,speed=k=>n>1?1.3-.6*k/(n-1):1;
 // One share for a clear, half for a fall, one more for a power going off.
 let k=-1,shares=0;
 for(const f of frames)if(f.kind==='clear')shares+=speed(++k)*(f.powerFX?.length?2:1);else if(f.kind!=='gift')shares+=speed(Math.max(0,k))/2;
 const share=Math.min(190,WAVES/Math.max(1,shares));
 return {intro:INTRO,end:END,gift:Math.min(150,GIFTS/Math.max(1,gifts)),
  clear:k=>share*speed(k),fall:k=>share*speed(k)/2,blast:k=>share*speed(k)};
}
export const lasts=(frames,p=pace(frames))=>{
 let k=-1,sum=p.intro+p.end;
 for(const f of frames)sum+=f.kind==='gift'?p.gift:f.kind==='clear'?(k++,p.clear(k)+(f.powerFX?.length?p.blast(k):0)):p.fall(Math.max(0,k));
 return sum;
};
const fmt=n=>n.toLocaleString('en-US');
// The slip at the top of the board that fills up while pieces go off.
export function openTotal(shell,moves,name=''){
 const el=document.createElement('div');el.className='sp-total';el.setAttribute('aria-hidden','true');
 el.innerHTML='<small>'+(name||moves+' spare '+(moves===1?'move':'moves'))+'</small><b>+0</b>';
 shell.append(el);return el;
}
export function setTotal(el,points){
 const b=el.querySelector('b'),text='+'+fmt(points);if(b.textContent===text)return;
 b.textContent=text;b.classList.remove('hit');void b.offsetWidth;b.classList.add('hit');
}
export function closeTotal(el,points){setTotal(el,points);el.classList.add('done')}
