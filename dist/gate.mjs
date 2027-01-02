// The one gate for grown-ups: a sum, not a password. It keeps small children out, and nobody can forget it.
// Whoever needs it takes newSum() for a sheet of its own, or createGate() with the sheet below.
// Two digits times one, 108 at most, so it can be done without paper. None comes twice until all have been.
const SUMS=[];
for(let a=11;a<=15;a++)for(let b=3;b<=9;b++)if(a*b<=108)SUMS.push([a,b]);
export const ALL=SUMS.length;
const asked=new Set();
export function newSum(random=Math.random){
 if(asked.size>=ALL)asked.clear();
 const left=SUMS.filter(x=>!asked.has(x)),pick=left[Math.min(left.length-1,Math.floor(random()*left.length))],[a,b]=pick;
 asked.add(pick);return {a,b,text:a+' × '+b,answer:a*b};
}
export const gateCard=(sum,{wrong=false,back='close'}={})=>'<form class="gr-gate" data-gate><h2>For grown-ups</h2><label for="grSum">'+(wrong?'Not quite. Try this one: what':'What')+' is '+sum.text+'?</label><input id="grSum" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" aria-label="'+sum.a+' times '+sum.b+'"><button class="primary" type="submit">Go on</button><button class="secondary" type="button" data-action="'+back+'">Back</button></form>';
// ask(then,{back,own}): back is the action of the Back button. own: these are somebody's own settings, and grown()
// says whether that somebody is known to be 16 or over. Then there is nothing to ask.
export function createGate({modal,grown=()=>false,random=Math.random}){
 let sum=null,then=null,back='close';
 const draw=wrong=>{sum=newSum(random);modal(gateCard(sum,{wrong,back}),false,'gr-dialog');globalThis.document?.getElementById('grSum')?.focus()};
 // What somebody typed. A wrong answer brings another sum.
 const answer=text=>{const said=String(text).trim();if(!sum||!said)return false;if(Number(said)!==sum.answer){draw(true);return false}const f=then;sum=then=null;f?.();return true};
 globalThis.document?.addEventListener('submit',e=>{if(e.target.matches('[data-gate]')){e.preventDefault();answer(document.getElementById('grSum').value)}});
 return {answer,ask(f,o={}){if(o.own&&grown())return f();then=f;back=o.back||'close';draw(false)}};
}
