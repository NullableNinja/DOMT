// The big bosses: 50, 100, 150, 200, 250, 300 and every hundredth up to 1,000. Each has a character of his own,
// made only from what a player knows by then: things that are thrown anyway, ways of marking that others use,
// another beat and another board. docs/big-bosses.md has the whole list.
//
//   throws  what he throws before half health and after it, one thing for each mark
//   marks   the ways he marks, see STYLES in boss-aim.mjs. With more than one he changes with every strike
//   beat    moves from one strike to the next, before half health and after it
//   sheet   what his board has of its own. The rest comes from the plan of the level
//   says    his one sentence on the card. short: what the line under his health calls a strike
//   shout   the large word over the board when it turns
//   then    what changes at half health. Nobody hears of it before it happens
const all=(what,n)=>Array(n).fill(what);
export const BIG={
 50:{throws:[['tape','bubble'],['tape','bubble']],marks:['color'],beat:[3,2],twist:'',
  says:'He marks two pieces that match and throws two things that don’t.',then:'Now his odd pairs come every second move.',short:'Odd pair',
  sheet:{shape:'left-sock',bossHP:330,moves:17}},
 100:{throws:[all('slime',2),all('slime',3)],marks:['row'],beat:[2,2],twist:'',
  says:'He strikes through a row with slime, every second move.',then:'Now he strikes out three spaces at once.',short:'Slime',
  sheet:{shape:'double-page',seed:3,bossHP:372,moves:16}},
 150:{throws:[all('tape',2),all('tape',3)],marks:['powers'],beat:[3,2],twist:'',
  says:'She locks your power-ups away with tape, because now is not the time.',then:'Now she locks three spaces at once.',short:'Tape',
  sheet:{shape:'keyhole',recipe:'s-color-order',set:null,pattern:null,extra:'',bossHP:497,moves:16}},
 200:{throws:[all('bubble',3),all('bubble',3)],marks:['column'],beat:[3,2],twist:'seams',
  says:'He spits three rolls of bubble wrap down one column.',then:'He cuts the board in half. Match beside the stitches.',short:'Bubble wrap',
  sheet:{shape:'tall-stacks',bossHP:327,moves:16}},
 250:{throws:[all('ink',1),all('ink',2)],marks:['near'],beat:[1,1],twist:'',
  says:'It never closes: one ink blot lands after every single move.',then:'Now two blots land after every move.',short:'Ink',
  sheet:{shape:'ticket',bossHP:420,moves:15}},
 300:{throws:[all('frost',2),all('frost',3)],marks:['row','corners','powers','column'],beat:[3,2],twist:'',
  says:'He borrows every trick in the building, so each frosty strike aims in a new way.',then:'Three cold paws at once.',short:'Frost',
  sheet:{shape:'crown',bossHP:460,moves:18}},
 400:{throws:[all('frost',2),all('frost',2)],marks:['opposite'],beat:[3,2],twist:'',
  says:'He books everything twice: frost in two opposite corners.',then:'Now he books every second move.',short:'Frost, twice',
  sheet:{shape:'butterfold',recipe:'s-plane-spotting',extra:'',set:{copier:2,cache:2},bossHP:399,moves:17},
  // A fight from 3.0 has another health. It goes on by the rule it began with.
  later:{marks:['inner'],says:'He books everything twice: two frosty corners, and double damage if you block one.'}},
 500:{throws:[all('crate',3),all('crate',3)],marks:['column'],beat:[4,3],twist:'',
  says:'He jams a column with three crates, but only every fourth move.',then:'Now the jam comes every third move.',short:'Paper jam',
  sheet:{shape:'binding-press',bossHP:520,moves:18}},
 600:{throws:[all('frost',3),all('frost',3)],marks:['powers'],beat:[4,2],twist:'',
  says:'He naps for three moves, then drops frost around your power-ups.',then:'He is awake, and cross. Frost every second move!',short:'Frost',
  sheet:{shape:'chair-back',set:{mailbox:3,memo:3},bossHP:576,moves:15}},
 700:{throws:[all('glue',2),all('glue',3)],marks:['row'],beat:[3,2],twist:'sideways',
  says:'He glues your pieces down, row by row.',then:'The board goes round. Pieces fall sideways!',shout:'Sideways!',short:'Glue',
  sheet:{shape:'ring',recipe:'only-spotlight',extra:'',set:{spotlight:3},bossHP:322,moves:16}},
 800:{throws:[all('ink',2),all('ink',3)],marks:['column'],beat:[3,2],twist:'reverse',
  says:'He drips coffee down one column, and it stains like ink.',then:'Now pieces fall up, and the board keeps turning.',shout:'Upstairs!',short:'Coffee stains',
  sheet:{shape:'staff-lift',bossHP:328,moves:19}},
 900:{throws:[all('scorch',2),all('scorch',3)],marks:['powers'],beat:[3,2],twist:'',
  says:'He plays with fire around your power-ups, and embers spread.',then:'Three embers at once.',short:'Embers',
  sheet:{shape:'red-carpet',bossHP:385,moves:19}},
 1000:{throws:[['ink','paperwork'],['ink','paperwork','ink']],marks:['row','column','corners'],beat:[3,2],twist:'',
  says:'He settles the whole book with ink and paperwork, in a new place every time.',then:'Now two blots for every sheet of paperwork.',short:'Ink and paperwork',
  sheet:{shape:'book-stand',bossHP:565,moves:16}}
};
const half=s=>s.phase===2?1:0;
// What a board carries of him. Told by it, a fight begun before he had his character keeps the old boss to the end.
export const tacticOf=p=>({hazard:p.throws[0][0],late:[...p.throws[1],...p.throws[0]].find(x=>x!==p.throws[0][0])||p.throws[0][0],twist:p.twist});
export function bigBoss(s){
 const p=s.boss!=null&&s.aims?BIG[s.level]:null,t=s.tactic;if(!p||s.shape!==p.sheet.shape||!t)return null;
 const own=tacticOf(p);return own.hazard===t.hazard&&own.late===t.late&&own.twist===t.twist?p.later&&s.maxHP!==p.sheet.bossHP?{...p,...p.later}:p:null;
}
export const beatOf=s=>(bigBoss(s)?.beat||[3,2])[half(s)];
// One thing for each mark of the next strike, or null for everybody else.
export const throwsOf=s=>bigBoss(s)?.throws[half(s)]||null;
// Which of his ways it is this time. Counted from the turns, so a stored board always agrees.
export function marksOf(s){
 const p=bigBoss(s);if(!p)return null;
 return p.marks[(Math.floor(Math.max(0,s.turn-(s.phaseTurn||0))/beatOf(s))+2*half(s))%p.marks.length];
}
// Lays his board over the page the plan has drawn. All other pages are drawn as if he were like everybody else.
export const bigPage=(level,page,list)=>{
 const p=BIG[level];if(!p)return page;
 const sheet={...page,...p.sheet,tactic:tacticOf(p)};if(p.sheet.set)sheet.amount=list(p.sheet.set).length;
 else if(p.sheet.set===null){delete sheet.set;delete sheet.room;delete sheet.pattern;sheet.amount=0}
 return sheet;
};
