// What a win sheet may hold. Stars, title, coins, picture and the buttons are always there. Under the picture stand
// two blocks at the most, on every screen, and most wins have one. This is the whole order:
//   1 a finished part of the world   2 the wins in a row   3 something won just now   4 the week
//   5 a medal   6 the line about stars left   7 a line that only looks ahead
// The second block has to be news. What is quiet (the week's bar without a new rank, stars left, looking ahead)
// stands there only when nothing else does.
// Nothing is lost by it: everything is already paid and saved. A prize without room is handed back to the caller, who
// says it on the next board, and gems get their own moment there. The week's gain shows on the map's bar, a page of
// its story stays unread and waits under Events, a medal is among the medals.
export const SMALL='(max-width:350px),(max-aspect-ratio:1/1) and (max-height:700px),(min-aspect-ratio:1/1) and (max-height:520px)';
const small=()=>globalThis.matchMedia?.(SMALL).matches??false;
// This many prizes share the one row.
const CHIPS={few:2,many:3};
const MEDAL=/medal/i;
// Spare moves are in the sum already, and the coworker names them. No prize of their own, and no news.
const SPARE=/ to spare: /;
export const WORLD=1,ROW=2,WON=3,WEEK=4,MEDALS=5,STARS=6,AHEAD=7,BLOCKS=2;
// pure part: [{rank}] in any order -> the same, most important first. Equal ones keep their order.
export const inOrder=list=>list.map((x,i)=>[x,i]).sort(([a,i],[b,j])=>a.rank-b.rank||i-j).map(([x])=>x);
// pure part: the ones that are shown. `quiet` ones only come first.
export const chosen=list=>{const [first,...rest]=inOrder(list);return first?[first,...rest.filter(x=>!x.quiet).slice(0,BLOCKS-1)]:[]};

// The bar of the week leaves the sentence and gets the full width, with its own line above it.
function weekRow(said,doc){
 const row=said?.querySelector('.cw-note>.cw-row');if(!row)return null;
 const note=row.parentElement,words=note.closest('p'),box=doc.createElement('div'),line=doc.createElement('p');
 box.className='wr-week'+(row.classList.contains('up')?' up':'');line.className='wr-line';
 const art=note.querySelector('.cw-art');art?.remove();row.remove();
 line.innerHTML=note.textContent.trim()?note.innerHTML:'<b class="cw-of">Case of the Week</b>';
 box.append(line,row);note.remove();
 if(!words.textContent.trim())words.remove();
 return box;
}
// result: the score as markup, for a replay whose sentence went to the bar.
export function roomOnWin(root,result=''){
 const win=root.querySelector('.dk-end.win'),sheet=win||root.querySelector('.dk-closed .dk-folder');if(!sheet)return {hidden:[]};
 const doc=root.ownerDocument,feet=sheet.querySelector(win?'.dk-actions':'.dk-foot'),said=sheet.querySelector('.dk-said,.dk-story');
 sheet.classList.add('wr');
 const week=weekRow(win?said:sheet,doc);if(week)feet.before(week);
 const score=sheet.querySelector('.pts-slip');
 // A replay without words says its score instead.
 if(win&&said&&!said.matches('.pictured')&&!said.querySelector('p')&&!said.querySelector('.pts-slip')&&(score||result)){const face=said.querySelector('.creature');if(score)face?.after(score);else face?.insertAdjacentHTML('afterend',result)}
 const row=sheet.querySelector('.wn-row,.dk-loot'),units=[],add=(el,rank,quiet=false)=>{if(el)units.push({el,rank,quiet})};
 const chips=row?[...row.children]:[],weight=x=>x.matches('.wn-cup')||SPARE.test(x.textContent)?2:MEDAL.test(x.textContent)?1:0,won=chips.filter(x=>!weight(x));
 if(row){for(const x of inOrder(chips.map(el=>({el,rank:weight(el)}))))row.append(x.el);chips.sort((a,b)=>weight(a)-weight(b));chips.forEach((x,i)=>x.dataset.chip=i<CHIPS.few?'few':i<CHIPS.many?'many':'over')}
 // What is said beside the picture: a page of the week, news of the world, a pet's find, or only what comes next.
 const words=win?said?.querySelector(':scope>p'):said,idle=words?.querySelector('.wt-idle');
 add(words,idle?idle.dataset.news===undefined?AHEAD:WON:words?.querySelector('.cw-note')?WEEK:WORLD,!!idle&&idle.dataset.news===undefined);
 const wins=sheet.querySelector('.st-row');add(wins,ROW);
 add(row,won.length?WON:chips.some(x=>MEDAL.test(x.textContent))?MEDALS:AHEAD,!won.length&&!chips.some(x=>MEDAL.test(x.textContent)));
 for(const x of sheet.querySelectorAll(':scope>.pz-after'))add(x,x.dataset.news===undefined?AHEAD:WON,x.dataset.news===undefined);
 const bar=sheet.querySelector('.wr-week');add(bar,WEEK,!bar?.matches('.up'));
 if(score&&!score.closest('.dk-said'))add(score,ROW);
 add(sheet.querySelector('.ms-more'),STARS,true);
 add(sheet.querySelector(':scope>.co-row'),AHEAD,true);
 const list=inOrder(units),shown=chosen(units),out=x=>!shown.some(u=>u.el===x);let place=0;
 // The row and the words have a place of their own. The rest stands above the buttons, in its order.
 for(const {el} of list){
  el.toggleAttribute('data-out',out(el));if(el===words||el===wins)continue;
  if(out(el))delete el.dataset.place;else el.dataset.place=++place;if(el!==score)feet.before(el);
 }
 sheet.classList.toggle('wr-norow',!wins);
 // Nobody speaks, so nobody stands there, and the picture has the width.
 if(win)said?.classList.toggle('wr-bare',said.matches('.pictured')&&(!words||out(words)));
 const fits=small()?CHIPS.few:CHIPS.many,hidden=[];
 if(row)chips.forEach((x,i)=>{if(!weight(x)&&(out(row)||i>=fits))hidden.push(x)});
 for(const x of sheet.querySelectorAll('.pz-after[data-news][data-out]'))hidden.push(x);
 if(idle?.dataset.news!==undefined&&out(words))hidden.push(idle);
 const stars=sheet.querySelector('.ms-more');
 return {hidden,stars:!!stars&&!out(stars)};
}
// Does the sheet say this page of the week? Without that it is not read yet.
export const pageSaid=root=>{const x=root.querySelector('.dk-said .cw-note,.dk-story .cw-note');return !!x&&!x.closest('[data-out]')};
// The words for what had no room. Gems have their own moment, so they are left out here.
export const saidLater=hidden=>hidden.filter(x=>!x.querySelector('.fg')).map(x=>([...x.querySelectorAll('[aria-label]')].map(y=>y.getAttribute('aria-label')).join(', ')||x.textContent).replace(/^New: /,'').trim()).filter(Boolean).join(', ');
