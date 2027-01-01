// Short training boards share the campaign resolver, including the four fasteners.
import {makeLevel,move,legalMoves,COLORS} from './engine.mjs';

import {pinTips} from './fasteners.mjs';
export const concepts=[
 {id:'clips',level:1001,name:'Linked clips',tip:'Clear both clips in one move. Swap the flame and leaf to make two rows at once.'},
 {id:'ticket',level:1251,name:'Punch ticket',tip:'Match on 1, then 2, then 3. Only a direct match on the gold number punches the ticket.'},
 {id:'blot',level:1501,name:'Blotting paper',tip:'Match three different colors on the blotter. Try swiping down in the same place three times.'},
 {id:'pin',level:1751,name:'Split pin',tip:'Clear a gold tip to turn the strip. Make three quarter turns. Try swiping down just above the pin.'}
];

const layouts={
 clips:{rows:['145520','503535','330232','133002','154524','453115'],spots:[13,21],route:[14]},
 ticket:{rows:['135112','141022','032011','300110','533401','241244'],spots:[3,19,34],route:[2,12,27]},
 blot:{rows:['542215','421243','410145','303052','203343','020204'],spots:[20],route:[14,14,14]},
 pin:{rows:['542215','421243','410145','303052','203343','020204'],spots:[20,19,21,14,26],route:[14,8,14]}
};
const swipe=a=>({a,b:a+6});
export function futureBoard(id){
 const spec=concepts.find(c=>c.id===id);
 if(!spec)throw RangeError('Unknown concept');
 const {rows,spots,route}=layouts[id];
 const s=makeLevel(3,8,{recipe:'first',shape:'pocket',boss:false});
 s.tiles=[...rows.join('')].map(c=>({c:Number(c),p:null}));
 return Object.assign(s,{custom:true,level:spec.level,demoTip:spec.tip,demoMove:swipe(route[0]),
  rng:3271498806,initialMoves:8,moves:8,partner:0,charge:0,uses:0,
  concept:{id,spots:[...spots],inks:[],single:false},
  goals:[{kind:'concept',total:id==='clips'?1:3,done:0}]});
}

export function afterConceptMove(prev,next,frames){
 if(!prev?.concept||!prev.custom||prev===next)return;
 delete next.demoMove;
 if(next.status==='playing'&&next.goals[0].done>prev.goals[0].done){
  const a=layouts[next.concept.id].route[next.goals[0].done];
  if(a!=null&&advances(next,swipe(a)))next.demoMove=swipe(a);
 }
}

function advances(s,{a,b}){
 const r=move(s,a,b);
 if(!r.valid)return false;

 return r.state.goals[0].done>s.goals[0].done;
}
export function conceptHint(s){
 if(!s?.concept||!s.custom||s.status!=='playing')return;
 return s.demoMove||legalMoves(s).find(m=>advances(s,m));
}

export function conceptStatus(s){
 if(!s?.concept)return '';
 const {id,single}=s.concept,{done,total}=s.goals[0];
 if(done===total)return {clips:'Clips released!',ticket:'Ticket punched!',blot:'3 colors absorbed!',pin:'Strip turned!'}[id];
 const label=id==='clips'?(single?'Hit both together':'Both clips in one move'):
  id==='pin'?done+' / 3 turns':id==='ticket'?'Punch '+(done+1)+' of 3':done+' / 3 colors';
 return s.status==='lost'?'Out of moves · '+label:label;
}

const clip='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12 11 20a5.5 5.5 0 0 1-8-8L13 2a4 4 0 0 1 6 6L9 18a2.25 2.25 0 0 1-3-3l8-8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
const swatches=['#ff5e47','#3fbaff','#ffce18','#83d93f','#b17aff','#fff4db'];
export function conceptMarks(s,i){
 const c=s?.concept,k=c?.spots.indexOf(i)??-1;
 if(k===-1)return '';
 const {done,total}=s.goals[0];
 const checked=done===total||c.id==='ticket'&&k<done;
 const cls=checked?' punched':c.id==='ticket'&&k>done?' pending':' active';
 let label,mark;
 if(c.id==='pin'){
  const active=pinTips(c,done);
  if(k&&!active.includes(i))return '';
  label=k?'Turn the strip here':'Split pin';
  const symbol=k?done%2?k===3?'↑':'↓':k===1?'←':'→':'↻';
  const ribbon='position:absolute;background:#ffa82d;border:1px solid #62382b;box-shadow:0 1px 2px #3c1c296b;border-radius:2px;'+
   (done%2?'right:1px;top:-3px;bottom:-3px;width:4px':'bottom:1px;left:-3px;right:-3px;height:4px');
  mark=(checked?'':'<span style="'+ribbon+'"></span>')+'<span class="punch-tab">'+(checked?'✓':symbol)+'</span>';
 }else if(c.id==='blot'){
  label='Blotter'+c.inks.map(v=>', '+COLORS[v]).join('');
  mark='<span class="ink-wells">'+[0,1,2].map(j=>'<i'+(j<done?' style="background:'+swatches[c.inks[j]]+'"':'')+'>'+(j<done?'✓':'')+'</i>').join('')+'</span>';
 }else{
  label=c.id==='clips'?'Linked clip':'Punch '+(k+1);
  mark='<span class="punch-tab">'+(checked?'✓':c.id==='clips'?clip:k+1)+'</span>';
 }
 return '<span role="img" aria-label="'+label+(checked?', done':'')+'" class="concept-mark '+c.id+cls+'">'+mark+'</span>';
}
