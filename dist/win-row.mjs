// One row for everything small on a win sheet: the ball, the cup, the prizes. Each keeps its picture and a
// word or two. Early on they still explain themselves, so this starts when a player has seen them often.
import {icon} from './book.mjs';
export const SEEN=100;
export const calm=(s,b)=>s.mode==='journey'&&b.level>SEEN&&!b.testId&&!b.bonus&&!b.payday;
// What the cup says in full becomes its minutes. Anything else it says stays as it is.
const short=el=>{const small=el.querySelector('small'),left=/(\d+|a|one) minutes?/.exec(small?.textContent||''),b=el.querySelector('b');if(left&&b){b.textContent=(/\d/.test(left[1])?left[1]:1)+' min';el.setAttribute('aria-label','Hot cocoa. '+small.textContent)}small?.remove()};
// Tools are their icons with a number, and a name only for somebody who cannot see them.
const TOOL={Scissors:4,Crosscut:5,Confetti:6};
const few=x=>{
 const list=x.textContent.split(', ').map(t=>/^\+(\d+) (Scissors|Crosscut|Confetti)$/.exec(t));
 if(list.every(Boolean)){x.classList.add('wn-tools');x.innerHTML=list.map(([,n,name])=>'<span class="wn-tool" aria-label="+'+n+' '+name+'" role="img">'+icon(TOOL[name])+'<b aria-hidden="true">+'+n+'</b></span>').join('')}
 else if(/ new medals$/.test(x.textContent))x.textContent=x.textContent.replace(' new','');
 else if(x.textContent.startsWith('Medal: '))x.textContent='New medal';
 else if(x.textContent.startsWith('New: '))x.textContent=x.textContent.slice(5);
 return x;
};
export function oneRow(root){
 const box=root.querySelector('.dk-end.win:has(.pictured),.dk-closed .dk-folder');if(!box)return null;
 const ball=box.querySelector('.sc-row'),cup=box.querySelector('.co-row'),prizes=[...box.querySelectorAll('.dk-loot>span')];
 if(!ball&&!cup&&!prizes.length)return null;
 const row=document.createElement('div');row.className='wn-row';
 if(ball){const text=ball.querySelector('small')?.textContent||'';ball.className='wn-chip wn-ball'+(ball.classList.contains('on')?' on':'');ball.querySelector('small')?.remove();ball.querySelector('i')?.remove();ball.setAttribute('aria-label','Super Confetti. '+ball.querySelector('b').textContent+'. '+text);row.append(ball)}
 if(cup){cup.className='wn-chip wn-cup';short(cup);row.append(cup)}
 for(const x of prizes){x.className='wn-chip wn-prize';row.append(few(x))}
 box.querySelector('.dk-loot')?.remove();const beside=box.querySelector('.sc-beside');if(beside&&!beside.children.length)beside.remove();
 (box.querySelector('.dk-actions')||box.querySelector('.dk-foot')).insertAdjacentElement('beforebegin',row);
 return row;
}
