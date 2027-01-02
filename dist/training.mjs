import {markCard} from './boss-marks.mjs';
import {pageHead,plain} from './sheets.mjs';
import {makeLevel,COLORS,OBSTACLES,POWERS,FOLDS,POWER_RULES,BOSSES} from './engine.mjs';
import {gem,guideIcon} from './art.mjs';
export const machines=['row','plane','prism','bomb','kite','fan','stamp','crane'];
export const lessons=[...machines,'col','slime','foil'];
const basics={
 intro:['Swap neighbors','Drag one tile onto its neighbor or tap two neighbors. Match at least three of the same shape. The number at the top is your move budget.'],
 socket:['Ready to fire','Teal circle and play tab? Tap it to fire.'],
 mix:['Special delivery','Swipe two powers together. The plane carries a rocket to a target, then fires along the direction of its nose.'],
 cargo:['Out for delivery','Match under a parcel to lower it to an exit. It cannot be swapped.'],
 current:['Conveyor','Arrows move this strip one step after every turn. Set up a match where the pieces will land.'],
 wind:['Rotating gravity','Check the direction above the board. Every third turn changes where pieces fall.'],
 seams:['Stitched edges','Match next to a stitch to cut it. You can swap across that edge once it opens.'],
 portals:['Foldgates','The entrance sends pieces to the exit with the same number. Clear below the exit to make space.'],
 fold:['Secret pocket','Match beside the gate twice or use Tear Away. A whole new section of the board unfolds.'],
 restore:['Spread the repair','Include a green space in a match to patch the other spaces in it.'],
 skill:['Call a coworker','Clear pieces to fill the staff gauge. When ready, tap the portrait and choose a target for a free tool.'],
 boss:['Boss review','Every piece you clear deals damage. One move before a strike, the boss marks the spaces. Clear a piece on one to block that hit.'],
 air:['Air joins the tray','The cream wind swirl is a sixth element. Match it like the others.'],
 folds:['One fold per board','Tap Folds. Preview a technique, then tap the marked pieces. It costs no moves and the boss clock stays still.']
};
const forms={row:'1111',col:'1/1/1/1',plane:'11/11',prism:'11111',bomb:'111/010/010',kite:'1111/0010/0010',stamp:'1111/0011',fan:'111/011',crane:'11111/00100/00100'};
export function diagram(p){
 const rows=forms[p].split('/');
 return '<span class="diagram" aria-hidden="true">'+rows.map(r=>'<span>'+[...r].map(c=>'<i class="d'+c+'"></i>').join('')+'</span>').join('')+'</span>';
}
export function lesson(k){
 if(Object.hasOwn(POWER_RULES,k)){
  const r=POWER_RULES[k];return [POWERS[k],r.make+'. '+r.rule,gem(0,k)+diagram(k)];
 }
 if(Object.hasOwn(OBSTACLES,k)){
  const r=OBSTACLES[k];return [r.name,r.rule,guideIcon(k,r)];
 }
 if(k.startsWith('fold-')){
  const r=FOLDS[k.slice(5)];return [r.name,r.rule,'<b class="crease-mark">◩</b>'];
 }
 const g={intro:gem(0),socket:gem(1,'row'),mix:gem(1,'plane'),air:gem(5),folds:'<b class="crease-mark">◩</b>',skill:'✦',boss:'★',cargo:'✉',wind:'↻',current:'⟳',portals:'↪',fold:'<b class="crease-mark">◩</b>',seams:'<i class="stitch-icon"></i>',restore:'<i class="patch-icon"></i>'};
 return [...(basics[k]||basics.intro),g[k]||'✧']
}
export function card(k,compact=false){
 const [name,text,art]=lesson(k);
 return '<div class="instruction '+(compact?'mini':'')+'"><span>'+art+'</span><div><b>'+name+'</b><small>'+text+'</small></div></div>'
}
export function encounterKeys(b){
 const out=[];
 if(b.level===1&&!b.lesson)out.push('intro');
 if(b.opening?.power)out.push(b.opening.power);
 if(b.opening?.pair||b.lab||b.shift==='jam')out.push('mix');
 if(b.level===5&&!b.foldUsed)out.push('folds');
 if(b.boss!==null&&!b.lab)out.push('boss');
 // The secret pocket card already explains its gate.
 for(const o of b.obstacles)if(o&&o.type!=='flap')out.push(o.type);
 if(b.fold&&!b.fold.opened)out.push('fold');
 if(b.gravity?.rotates)out.push('wind');
 if(b.current?.length)out.push('current');
 if(b.seams?.length)out.push('seams');
 if(b.portals?.length)out.push('portals');
 if(b.exits?.length)out.push('cargo');
 if(b.patches)out.push('restore');
 if(b.tiles.some(t=>t?.p))out.push('socket');
 for(const t of b.tiles)if(t?.p&&t.p!=='dragon')out.push(t.p);
 if(b.colors===6)out.push('air');
 if(b.level===11)out.push('skill');
 return [...new Set(out)]
}
export function lookAt(b,i,gold=true){
 const t=b.tiles[i],o=b.obstacles[i];
 return '<h2>On this space</h2>'+markCard(b,i)+
 (gold&&t?.gilded?'<p><b>Golden Paper</b> · Match this '+COLORS[t.c]+' like any other. Clear it to collect the foil edition.</p>':'')+
 (o?card(o.type)+'<p>'+o.hp+' hit'+(o.hp===1?'':'s')+' left'+(o.color!=null?' · '+COLORS[o.color]:'')+'</p>':'')+
 (t?.cargo?card('cargo'):t?.p?card(t.p)+'<p>Tap to fire or swipe into another power. '+(t.p==='prism'?'Swap with an element to pick the color.':'The small '+COLORS[t.c]+' chip shows which element it can match.')+'</p>':t?'<div class="instruction"><span>'+gem(t.c)+'</span><div><b>'+COLORS[t.c]+'</b><small>Match 3 or more of this shape.</small></div></div>':'')+
 (b.current?.includes(i)?card('current'):'')+(b.seams?.some(e=>e.hp&&[e.a,e.b].includes(i))?card('seams'):'')+(b.portals?.some(p=>[p.from,p.to].includes(i))?card('portals'):'')+
 '<button class="primary" data-action="close">Got it</button>';
}
export function school(s,tab){
 const done=Object.keys(s.certified).length,next=lessons.find(p=>!s.certified[p])||lessons[0];
 return '<section class="sh-page">'+pageHead('Training')+
 '<div class="sh-tabs">'+[['lessons','Lessons'],['mix','Mixes'],['folds','Folds'],['library','Tiles']].map(([k,v])=>'<button data-action="train" data-id="'+k+'" aria-pressed="'+(tab===k)+'">'+v+'</button>').join('')+'</div>'+
 (tab==='library'?'<div class="sh-list">'+[...Object.keys(basics),...Object.keys(OBSTACLES)].map(k=>'<article class="sh-card">'+card(k)+'</article>').join('')+'</div>':
 tab==='folds'?'<p class="sh-note">One free fold per board, from level 5. Tap one to try it.</p><div class="sh-list">'+Object.keys(FOLDS).map(k=>'<button class="sh-card" data-action="test-fold" data-id="'+k+'">'+card('fold-'+k)+'<em>Try</em></button>').join('')+'</div>':
 tab==='mix'?'<article class="sh-card sh-feature"><div>'+gem(0,'plane')+'<b aria-hidden="true">+</b>'+gem(2,'row')+'</div><h2>Special delivery</h2><p>Swipe the plane into the rocket. It carries the rocket to the best line and launches it there.</p><button class="tb-go" data-action="try-pair" data-a="plane" data-b="row">Fly the rocket</button>'+plain('pairs','All combinations')+'</article>':
 '<p class="sh-note">'+(done?done+' of '+lessons.length+' signed off.':lessons.length+' tiny lessons. Your own level stays saved.')+'</p><button class="tb-go" data-action="lesson" data-id="'+next+'">'+(done>=lessons.length?'Start again':done?'Next lesson':'Start training')+'</button>'+
 '<div class="sh-list">'+lessons.map((p,i)=>'<button class="sh-card'+(s.certified[p]?' done':'')+'" data-action="lesson" data-id="'+p+'" aria-label="Lesson '+(i+1)+', '+lesson(p)[0]+(s.certified[p]?', signed off':'')+'">'+card(p)+'<em>'+(s.certified[p]?'✓':i+1)+'</em></button>').join('')+'</div>')+'</section>'
}


// One turn in the real resolver. Give the plane a full line of foil to deliver to.
export function combinationBoard(pair){
 const s=makeLevel(10,0,{shape:'full-sheet',recipe:'first',boss:false});
 s.lab=s.combinationDemo=true;s.pair=pair;s.moves=s.initialMoves=1;
 s.tiles[18].p=pair[0];s.tiles[19].p=pair[1];
 s.opening={a:18,b:19,pair:true};
 s.goals=[{kind:'mix',total:1,done:0}];
 for(const i of pair.includes('col')?[5,29,61]:[41,45,47])s.obstacles[i]={type:'foil',hp:1,goal:false};
 return s;
}
export function combinationRule(pair){
 const [p,q]=pair;
 if(pair.includes('prism'))return p===q?'Two Confetti Bombs burst across the entire board.':'The Confetti Bomb turns a matching color into copies of its partner and fires them all.';
 if(pair.includes('plane')){
  if(p===q)return 'Three planes fly to separate targets.';
  const other=p==='plane'?q:p;
  if(other==='row'||other==='col')return 'The plane carries the rocket to the '+(other==='row'?'row':'column')+' with three foil seals. The rocket clears the whole line.';
  return 'The plane delivers the '+POWERS[other]+' to a target and fires it there.';
 }
 if(pair.includes('crane'))return p===q?'The cranes fly to six targets.':'Three cranes each deliver a copy of the other power.';
 if(pair.some(k=>['kite','fan','stamp'].includes(k)))return p===q?'The powers fire twice and cut an extra pattern around the landing.':'Both powers fire and clip the neighboring tiles.';
 if(pair.includes('bomb'))return p===q?'Two poppers burst in overlapping seven-by-seven patches.':'The popper sends rockets through three rows and three columns.';
 return 'The rockets clear a row and a column through the landing tile.';
}
