// One row for everything small on a win sheet: the ball, the cup, the prizes. Each keeps its picture and a
// word or two. Early on they still explain themselves, so this starts when a player has seen them often.
export const SEEN=100;
export const calm=(s,b)=>s.mode==='journey'&&b.level>SEEN&&!b.testId&&!b.bonus&&!b.payday;
// What the cup says in full becomes its minutes. Anything else it says stays as it is.
const short=el=>{const small=el.querySelector('small'),left=/(\d+|a|one) minutes?/.exec(small?.textContent||''),b=el.querySelector('b');if(left&&b){b.textContent=(/\d/.test(left[1])?left[1]:1)+' min';el.setAttribute('aria-label','Hot cocoa. '+small.textContent)}small?.remove()};
export function oneRow(root){
 const box=root.querySelector('.dk-end.win:has(.pictured),.dk-closed .dk-folder');if(!box)return null;
 const ball=box.querySelector('.sc-row'),cup=box.querySelector('.co-row'),prizes=[...box.querySelectorAll('.dk-loot>span')];
 if(!ball&&!cup&&!prizes.length)return null;
 const row=document.createElement('div');row.className='wn-row';
 if(ball){const text=ball.querySelector('small')?.textContent||'';ball.className='wn-chip wn-ball'+(ball.classList.contains('on')?' on':'');ball.querySelector('small')?.remove();ball.querySelector('i')?.remove();ball.setAttribute('aria-label','Super Confetti. '+ball.querySelector('b').textContent+'. '+text);row.append(ball)}
 if(cup){cup.className='wn-chip wn-cup';short(cup);row.append(cup)}
 for(const x of prizes){x.className='wn-chip wn-prize';row.append(x)}
 box.querySelector('.dk-loot')?.remove();const beside=box.querySelector('.sc-beside');if(beside&&!beside.children.length)beside.remove();
 (box.querySelector('.dk-actions')||box.querySelector('.dk-foot')).insertAdjacentElement('beforebegin',row);
 return row;
}
