// What a win sheet may hold. Stars, title, coins, picture, wins in a row and the buttons are always there.
// Besides those, two more things at the most, and one where the screen is small or sideways. The order:
// something won just now, the bar of the week, medals, the line about stars left, the rest.
// Nothing is lost by it: everything is already paid and saved, and what was won but does not fit is handed
// back to the caller, who says it later.
export const SMALL='(max-width:350px),(max-aspect-ratio:1/1) and (max-height:700px),(min-aspect-ratio:1/1) and (max-height:520px)';
const small=()=>globalThis.matchMedia?.(SMALL).matches??false;
// This many prizes share the one row.
const CHIPS={few:2,many:3};
const MEDAL=/medal/i;
// pure part: [{rank}] in any order -> the same, most important first. Equal ones keep their order.
export const WON=1,WEEK=2,MEDALS=3,SCORE=4,STARS=5,REST=6;
export const inOrder=list=>list.map((x,i)=>[x,i]).sort(([a,i],[b,j])=>a.rank-b.rank||i-j).map(([x])=>x);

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
 // Nobody speaks, so nobody stands there. A replay says its score instead.
 if(win&&said&&!said.querySelector('p')&&!said.querySelector('.pts-slip')){
  if(said.matches('.pictured')){said.classList.add('wr-bare');said.querySelector(':scope>.creature')?.remove()}
  else if(score||result){const face=said.querySelector('.creature');if(score)face?.after(score);else face?.insertAdjacentHTML('afterend',result)}
 }
 const row=sheet.querySelector('.wn-row,.dk-loot'),units=[],add=(el,rank)=>{if(el)units.push({el,rank})};
 const chips=row?[...row.children]:[],weight=x=>x.matches('.wn-cup')?2:MEDAL.test(x.textContent)?1:0,won=chips.filter(x=>!weight(x));
 if(row){for(const x of inOrder(chips.map(el=>({el,rank:weight(el)}))))row.append(x.el);chips.sort((a,b)=>weight(a)-weight(b));chips.forEach((x,i)=>x.dataset.chip=i<CHIPS.few?'few':i<CHIPS.many?'many':'over')}
 add(sheet.querySelector('.wr-week.up'),WON);
 add(row,won.length?WON:chips.some(x=>MEDAL.test(x.textContent))?MEDALS:REST);
 for(const x of sheet.querySelectorAll(':scope>.pz-after'))add(x,WON);
 add(sheet.querySelector('.wr-week:not(.up)'),WEEK);
 if(score&&!score.closest('.dk-said'))add(score,SCORE);
 add(sheet.querySelector('.ms-more'),STARS);
 add(sheet.querySelector(':scope>.co-row'),REST);
 const list=inOrder(units);
 list.forEach((x,i)=>{x.el.dataset.place=i<2?i+1:'more';if(x.el!==score)feet.before(x.el)});
 // What the screen of this moment leaves out.
 const most=small()?1:2,fits=small()?CHIPS.few:CHIPS.many,out=x=>list.findIndex(u=>u.el===x)>=most,hidden=[];
 if(row)chips.forEach((x,i)=>{if(!weight(x)&&(out(row)||i>=fits))hidden.push(x)});
 for(const x of sheet.querySelectorAll(':scope>.pz-after'))if(out(x))hidden.push(x);
 return {hidden,stars:!!sheet.querySelector('.ms-more')&&!out(sheet.querySelector('.ms-more'))};
}
// The words for what had no room. Gems have their own moment, so they are left out here.
export const saidLater=hidden=>hidden.filter(x=>!x.querySelector('.fg')).map(x=>([...x.querySelectorAll('[aria-label]')].map(y=>y.getAttribute('aria-label')).join(', ')||x.textContent).replace(/^New: /,'').trim()).filter(Boolean).join(', ');
