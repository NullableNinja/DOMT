import {coinArt,tillArt} from './cashart.mjs';
import {paydayInfo,COIN_CAP} from './payday.mjs';

const amount=n=>Number(n??0).toLocaleString('en-US');
const caption=n=>n===-1?'Welcome bonus':'Chapter '+amount(n);
const moves=n=>amount(n)+(n===1?' move':' moves');
const coin=coinArt();
const pay=(n,prefix='')=>'<span class="ct-sum">'+coin+prefix+amount(n)+'<span class="sr-only"> coins</span></span>';
const action=(key,title,kind='ct-go')=>'<button type="button" class="'+kind+'" data-action="'+key+'">'+title+'</button>';
const header=(label,title,detail)=>`
 <header class="ct-head">
  <div><span class="ct-tag">${label}</span><h2>${title}</h2><div class="ct-detail">${detail}</div></div>
  <div class="ct-register" aria-hidden="true">${tillArt()}</div>
 </header>`;
const balance=save=>'<span class="ct-balance">'+pay(save.coins)+'<small>Balance</small></span>';
const activeRoom=save=>save.payday?.status==='playing'&&save.paydays?.[save.payday.payday]==null?save.payday:null;

export function shopContent(save,BOOST,icon,purchase){
 const message=purchase
  ? `<strong>+1 ${purchase.name}</strong> · ${amount(save.boosts[purchase.id])} in stock · ${amount(save.coins)} coins left`
  : save.highest<5?'Stock up now. Use tools from case 5.':'Use a tool without spending a move.';
 const rows=BOOST.map((b,k)=>{
  const short=b.cost-save.coins;
  return `<li class="ct-item${purchase?.id===b.id?' ct-new':''}">
   <span class="ct-tool">${icon(4+k)}<b aria-label="${amount(save.boosts[b.id])} in stock">×${amount(save.boosts[b.id])}</b></span>
   <div><strong>${b.name}</strong><small>${b.desc}</small></div>
   <button type="button" class="ct-price" data-action="buy" data-boost="${b.id}"
    aria-label="Buy one ${b.name} for ${b.cost} coins${short>0?', need '+short+' more':''}"${short>0?' disabled':''}>
    ${pay(b.cost)}<small>${short>0?short+' short':'Buy one'}</small>
   </button>
  </li>`;
 }).join('');
 return header('Paper tools','Supply shop',balance(save))+
  `<section class="ct-body">
   <div role="status" class="ct-note">${message}</div>
   <ul class="ct-items">${rows}</ul>
   ${action('window" data-id="papers','Board papers <span aria-hidden="true">›</span>','ct-next')}
   ${action('window" data-id="outfits','Pip’s outfits <span aria-hidden="true">›</span>','ct-next')}
   ${action('paydays','Payday rooms <span aria-hidden="true">›</span>','ct-next')}
  </section>`;
}

// `later` adds the one tap that moves on when the room turns up between two levels.
export function paydayIntro(s,{later=false}={}){
 const {name,desc}=paydayInfo(s.payday);
 const done=s.status==='won',practice=!!s.testId,resume=s.turn>0||s.introduced;
 const status=done?'Run complete':resume?moves(s.moves)+' left':moves(s.initialMoves??6);
 const button=done?'See results':resume?'Resume':practice?'Start practice':'Play for coins';
 return header(practice?'Payday practice':'Payday · '+caption(s.payday),name,
  `<strong>${status}</strong> · ${s.loot>0?pay(s.loot):'Up to '+pay(COIN_CAP)}`)+
  `<section class="ct-body ct-rules">
   <strong>Clear pieces on gold spots.</strong>
   <div class="ct-markers">
    <div>${coin}<b>1 coin</b></div>
    <div><span>${coin}<i>3</i></span><b>3 coins</b></div>
   </div>
   <p>Each spot pays every time you clear it, even during a cascade.</p>
   <div class="ct-tip">${desc}</div>
   <div class="ct-note">${practice?'Practice only. Coins won’t be added to your balance.':'Keep what you collect, up to '+amount(COIN_CAP)+' coins. Your win streak is safe.'}</div>
   ${action(done?'result':'start-board',button)}
   ${later?action('path-later','Maybe later','ct-next ct-later'):''}
  </section>`;
}

// `onward` names the next stop when this room was played on the way.
export function paydayReceipt(save,s,onward=''){
 const practice=!!s.testId;
 const paid=practice?0:save.paydays?.[s.payday]??s.reward??s.loot;
 const total=practice?s.loot:paid;
 const name=paydayInfo(s.payday).name;
 return header(practice?'Payday practice':'Payday · '+caption(s.payday),practice?'Practice complete':total===COIN_CAP?'Full payout!':'Coins banked!',balance(save))+
  `<section class="ct-body">
   <div class="ct-slip">
    <div><strong>${name}</strong><span>${moves(s.turn??s.initialMoves??6)}</span></div>
    <div class="ct-paid">${pay(total,practice?'':'+')}</div>
    <div><span>${practice?'Practice only':'New balance'}</span><strong>${practice?'No payout':amount(save.coins)+' coins'}</strong></div>
   </div>
   ${onward?action('path-next',onward):action('map','Back to cases')}
   <div class="ct-pair">${onward?action('map','Home','ct-next'):action('paydays','Payday rooms','ct-next')}${action('shop','Supply shop','ct-next')}</div>
  </section>`;
}

function roomRow(n,paid,active){
 const name=paydayInfo(n).name;
 const current=n===active?.payday;
 const detail=current?moves(active.moves)+' left · '+amount(active.loot)+' collected':caption(n);
 const title=`<span><small>${detail}</small><strong>${name}</strong></span>`;
 if(paid!=null)return `<li class="ct-room">${title}<span class="ct-filed">Banked ${pay(paid)}</span></li>`;
 return `<li class="ct-room">${title}
  <button type="button" class="ct-price" data-action="payday" data-id="${n}" aria-label="${current?'Resume':'Play'} ${name}, ${caption(n)}">${current?'Resume':'Play'}</button></li>`;
}

export function paydayDesk(save){
 const paid=save.paydays??{},active=activeRoom(save);
 // Work from the two ledgers so old saves and cleared rooms with zero payout
 // are handled without generating a row for every locked chapter.
 const ids=new Set([-1]);
 for(const [level,stars] of Object.entries(save.stars??{})){
  if(stars&&level>0&&level%10===0)ids.add(level/10);
 }
 for(const key of Object.keys(paid))if(paid[key]!=null)ids.add(+key);
 if(active)ids.add(active.payday);
 let next=1;
 while(ids.has(next))next++;
 const open=[],banked=[];
 for(const n of [...ids].sort((a,b)=>b-a)){
  if(paid[n]!=null)banked.push(roomRow(n,paid[n]));
  else if(!active?.turn||active.payday===n)open.push(roomRow(n,null,active));
 }
 const note=active?.turn?'Finish this run to open another room.':'Each room pays once. Beat a boss to earn another.';
 return header('Bonus rooms','Payday',balance(save))+
  `<section class="ct-body ct-desk">
   <div class="ct-note">${note}</div>
   ${open.length?'<ul class="ct-items">'+open.join('')+'</ul>':''}
   ${active?'':'<div class="ct-tip">Next room unlocks after case '+amount(next*10)+'.</div>'}
   ${banked.length?`<details class="ct-history"${banked.length<=3?' open':''}><summary>Banked rooms · ${amount(banked.length)}</summary>
    <ul class="ct-items">${banked.join('')}</ul></details>`:''}
   <div class="ct-pair">${action('try-payday','Practice for free','ct-next')}${action('shop','Supply shop','ct-next')}</div>
  </section>`;
}
