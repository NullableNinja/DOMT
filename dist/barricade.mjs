// The barricade: a trial, only in the test room. The boss sits behind office furniture that stands above the
// board. What is cleared flies straight up its own column and hits what stands there. Where nothing stands any
// more it hits him. docs/barricade.md has the idea, the numbers and what a real one would need.
//   wall: [{kind, from, to, hp, max}]  from and to are columns, both included. Pieces never overlap.
export const KINDS={cabinet:'Filing cabinet',cooler:'Water cooler',tower:'Paper tower'};
export const standing=(s,col)=>s.wall?.find(w=>w.hp>0&&col>=w.from&&col<=w.to)||null;
export const openColumns=s=>Array.from({length:s.n},(_,c)=>c).filter(c=>!standing(s,c));
// Takes the damage of one wave and gives back what reaches the boss. `extra` is what powers and blocked marks
// add: it goes where most of the wave went. Whatever is left of a hit that breaks a piece flies on to him.
export function hitWall(s,cleared,extra){
 const per=new Map();for(const i of cleared){const c=i%s.n;per.set(c,(per.get(c)||0)+1)}
 if(extra){const most=[...per].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0];if(most)per.set(most[0],most[1]+extra);else return extra}
 let through=0;
 for(const [c,n] of [...per].sort((a,b)=>a[0]-b[0])){
  const w=standing(s,c);if(!w){through+=n;continue}
  const took=Math.min(w.hp,n);w.hp-=took;through+=n-took;
 }
 return through;
}
export function build(s){
 const third=Math.floor(s.n/3);
 s.wall=[['cabinet',0,third-1,50],['cooler',third,s.n-third-1,20],['tower',s.n-third,s.n-1,50]].map(([kind,from,to,hp])=>({kind,from,to,hp,max:hp}));
 return s;
}
const whole=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
// Strict, for a save: nothing but a trial may carry a wall.
export const validWall=b=>b.testId==='barricade'&&b.boss!==null&&Array.isArray(b.wall)&&b.wall.length>0&&b.wall.length<=4&&b.wall.every((w,k)=>
 w!==null&&typeof w==='object'&&Object.keys(w).sort().join()==='from,hp,kind,max,to'&&Object.hasOwn(KINDS,w.kind)&&whole(w.from,0,b.n-1)&&whole(w.to,w.from,b.n-1)&&
 whole(w.max,1,999)&&whole(w.hp,0,w.max)&&(!k||w.from>b.wall[k-1].to));

/* ---- How it looks ---- */
const ART={
 cabinet:'<path d="M6 8h108v64H6z" fill="#4f8a86"/><path d="M6 8h108l-6 6H12z" fill="#8cc4bb"/><path d="M96 8h18v64H96z" fill="#2f625f" opacity=".5"/><path d="M14 18h36v23H14zM56 18h36v23H56zM14 46h36v21H14zM56 46h36v21H56z" fill="#6fb0a8"/><path d="M25 26h14v5H25zM67 26h14v5H67zM25 54h14v5H25zM67 54h14v5H67z" fill="#fff0cf"/>',
 cooler:'<path d="M34 34h52v38H34z" fill="#f4ead6"/><path d="M74 34h12v38H74z" fill="#cdbb97"/><path d="M41 2h38l6 8v20l-9 6H44l-9-6V10z" fill="#68c3ec"/><path d="M41 2h12v34h-9l-9-6V10z" fill="#b5e7fa"/><path d="M50 44h8v8h-8z" fill="#3c8fd0"/><path d="M62 44h8v8h-8z" fill="#d8434a"/><path d="M45 56h28v5H45z" fill="#8a7a63"/>',
 tower:'<path d="M12 62h96v10H12z" fill="#fff6e2"/><path d="M18 52h92v10H18z" fill="#f2cf73"/><path d="M8 42h94v10H8z" fill="#fff6e2"/><path d="M20 32h86v10H20z" fill="#e9797a"/><path d="M14 22h88v10H14z" fill="#fff6e2"/><path d="M26 12h72v10H26z" fill="#9fd0e6"/><path d="M34 3h60v9H34z" fill="#fff6e2"/><path d="M98 3v69h10V62h2V52h-8V42h4V32h-4V22h-4z" fill="#7b5a3a" opacity=".28"/>'
};
export const wallLabel=s=>'In his way: '+(s.wall.filter(w=>w.hp).map(w=>KINDS[w.kind]+' '+w.hp+' of '+w.max).join(', ')||'nothing')+'.';
const piece=(w,k,n)=>'<div class="bw-piece" data-w="'+k+'" style="left:'+100*w.from/n+'%;width:'+100*(w.to-w.from+1)/n+'%"><svg viewBox="4 0 112 74" preserveAspectRatio="none" aria-hidden="true"><g stroke="#2a1422" stroke-width="2.5" stroke-linejoin="round">'+ART[w.kind]+'</g></svg><b></b></div>';
// Draws the row once and then only changes what was hit. The hits are still in the air, so it waits for them.
export function drawWall(shell,s,motion=true,late=130){
 if(!shell)return;let row=shell.querySelector('.bw');
 if(!s.wall){row?.remove();shell.classList.remove('walled');return}
 if(!row){row=document.createElement('div');row.className='bw';row.setAttribute('role','img');row.innerHTML=s.wall.map((w,k)=>piece(w,k,s.n)).join('');shell.append(row);shell.classList.add('walled');late=0}
 const now=s.wall.map(w=>({...w}));
 setTimeout(()=>{if(!row.isConnected)return;row.setAttribute('aria-label',wallLabel({wall:now}));
  now.forEach((w,k)=>{const el=row.children[k],b=el.querySelector('b'),was=b.textContent===''?w.hp:+b.textContent;if(was<w.hp&&late)return;b.textContent=w.hp;el.style.setProperty('--left',w.hp/w.max);el.classList.toggle('gone',!w.hp);
   if(w.hp<was&&motion&&el.animate)el.firstChild.animate([{transform:'none'},{transform:'translateY(-5px) rotate(-3deg) scaleY(.92)'},{transform:'translateY(1px) rotate(2deg)'},{transform:'none'}],{duration:260,easing:'ease-out'})});
 },late);
}
