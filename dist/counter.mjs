import {coinArt,tillArt} from './cashart.mjs';
import {paydayInfo,COIN_CAP} from './payday.mjs';

const amount=n=>Number(n??0).toLocaleString('en-US');
const caption=n=>n===-1?'Welcome coins':'World '+amount(n);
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
// Numbers on a receipt that count up. See payoff.mjs.
const sum=n=>'<span class="po-sum" data-count="'+n+'">'+amount(n)+'</span>';

export function shopContent(save,BOOST,icon,purchase){
 const message=purchase
  ? `<strong>+1 ${purchase.name}</strong> · ${amount(save.boosts[purchase.id])} in stock · ${amount(save.coins)} coins left`
  : save.highest<5?'Stock up now. Use tools from level 5.':'Use a tool without spending a move.';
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
 return header(practice?'Payday practice':'Payday · '+caption(s.payday),practice?'Practice complete':total===COIN_CAP?'Full payout!':'Coins banked!',practice?balance(save):balance(save).replace(amount(save.coins),sum(save.coins)))+
  `<section class="ct-body">
   <div class="ct-slip">
    <div><strong>${name}</strong><span>${moves(s.turn??s.initialMoves??6)}</span></div>
    <div class="ct-paid">${pay(total).replace(amount(total),'<span data-count="'+total+'" data-plus="'+(practice?'':'+')+'">'+(practice?'':'+')+amount(total)+'</span>')}</div>
    <div><span>${practice?'Practice only':'New balance'}</span><strong>${practice?'No payout':sum(save.coins)+' coins'}</strong></div>
   </div>
   ${onward?action('path-next',onward):action('map','Back to the map')}
   <div class="ct-pair">${onward?action('map','Map','ct-next'):''}${action('shop','Supply shop','ct-next')}</div>
  </section>`;
}
