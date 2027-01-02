// Short training boards share the campaign resolver, including fasteners and mail.
import {makeLevel,move,legalMoves,suggest,COLORS} from './engine.mjs';
import {isMarked,markProgress,markStatus,ruleMarks} from './rulebook.mjs';

import {pinTips} from './fasteners.mjs';
import {CAMPAIGN_LENGTH} from './volumes.mjs';
export const concepts=[
 {id:'clips',level:1001,name:'Linked clips',tip:'Clear both clips in one move. Swap the flame and leaf to make two rows at once.'},
 {id:'ticket',level:1251,name:'Punch ticket',tip:'Match on 1, then 2, then 3. Only a direct match on the gold number punches the ticket.'},
 {id:'blot',level:1501,name:'Blotting paper',tip:'Match three different colors on the blotter. Try swiping down in the same place three times.'},
 {id:'pin',level:1751,name:'Split pin',tip:'Clear a gold tip to turn the strip. Make three quarter turns. Try swiping down just above the pin.'},
 {id:'address',level:2001,name:'Return address',tip:'Clear the arrows next to a parcel. It slides to its matching stamp. Start with the blue parcel.'},
 {id:'postage',level:2251,name:'Postage due',tip:'Clear the parcel and as many pieces as its tag says in one move. Make a power-up, then fire it.'},
 {id:'express',level:2501,name:'Express lane',tip:'Clear the space under the cart. It rolls one space after every move. Load three letters.'},
 {id:'letters',level:2751,name:'Dead letters',tip:'Clear the pieces below each letter to drop it in the tray. Don’t match the letter itself.'},
 {id:'roller',level:3001,name:'Ink roller',tip:'Clear more on the left and the roller rolls left. Roll it onto the gold plate, then onto the next one.'},
 {id:'headline',level:3251,name:'Headline',tip:'Match three for the small letter. Match four for the capital, then fire the power you made for the gold one.'},
 {id:'lantern',level:3501,name:'Lantern',tip:'Match inside the light. Smudge walks along your match toward the lamp.'},
 {id:'plate',level:3751,name:'Letterpress',tip:'Gather four of one element on the plate. You can slide pieces across its edge without a match.'},
 {id:'quiet',level:4001,name:'Quiet cars',tip:'Clear a passenger’s space to tuck them in. That car then goes quiet, so play in another one next.'},
 {id:'points',level:4251,name:'Points',tip:'Match sideways and the train stays on its track. Match up and down and it changes tracks. Stop at both stations.'},
 {id:'timetable',level:4501,name:'Timetable',tip:'The train stops on every third move. Save your best match on the platform for it.'},
 {id:'tunnel',level:4751,name:'Tunnel',tip:'Clear a dark space to look there. The number says how many steps away the lost thing is.'},
 {id:'sluice',level:5001,name:'Sluice',tip:'Every space you clear becomes a channel. Dig from the water drop to the wheel, one space beside the next.'},
 {id:'pulp',level:5251,name:'Pulp',tip:'Push a lump and it rolls until something stops it. Lumps that touch stick together. Press three into a sheet.'},
 {id:'rejects',level:5501,name:'Rejects',tip:'Match four or more to approve a red-marked piece. A power works too. A match of three sends it back to the top.'},
 {id:'tracing',level:6001,name:'Tracing paper',tip:'Make a match. Then make the same shape again with your next match, in any color.'},
 {id:'behind',level:6501,name:'A page behind',tip:'Scribble walks over the spaces of your last match. Match beside a note, then make one more move and he picks it up.'}
// A volume that is not open yet keeps its rules to itself.
].filter(c=>c.level<=CAMPAIGN_LENGTH);

const layouts={
 clips:{rows:['145520','503535','330232','133002','154524','453115'],spots:[13,21],route:[14]},
 ticket:{rows:['135112','141022','032011','300110','533401','241244'],spots:[3,19,34],route:[2,12,27]},
 blot:{rows:['542215','421243','410145','303052','203343','020204'],spots:[20],route:[14,14,14]},
 pin:{rows:['542215','421243','410145','303052','203343','020204'],spots:[20,19,21,14,26],route:[14,8,14]}
};
// Mail, press, train and mill boards carry their whole starting state and the first swipe.
const mail={
 address:{rows:layouts.blot.rows,start:[22,28],total:2,concept:{id:'address',spots:[7,28],ends:[19,16],from:[7,28],more:0}},
 postage:{rows:layouts.clips.rows,start:[8,14],total:2,concept:{id:'postage',spots:[14,21],fees:[4,6],paid:[false,false],count:0,hit:[],more:0}},
 express:{rows:layouts.blot.rows,start:[14,20],total:3,concept:{id:'express',spots:[19,20,21],ring:false,at:1,step:1,hit:false}},
 letters:{rows:layouts.ticket.rows,start:[18,19],total:2,concept:{id:'letters',spots:[7,10],home:[false,false],from:[7,10],more:0}},
 roller:{rows:['200110','320532','351013','532115','101535','145100'],start:[14,15],total:2,concept:{id:'roller',spots:[19,20,21,22],at:2,count:[0,0],rolled:true,plates:[0],more:1}},
 headline:{rows:['004054','354534','210303','152432','500120','050331'],start:[2,3],total:3,concept:{id:'headline',spots:[],words:'PIP',need:'012',last:-1}},
 lantern:{rows:['005344','510351','130235','351320','415045','223345'],start:[15,16],total:2,concept:{id:'lantern',spots:[20],reach:3,lamp:33,last:1}},
 plate:{rows:['115240','023155','350405','312433','225112','141102'],start:[9,15],total:2,concept:{id:'plate',spots:[14,15,16,20,21,22,26,27,28],need:4,want:0}},
 quiet:{rows:['143531','215322','413242','435413','121522','515044'],start:[0,1],total:4,concept:{id:'quiet',spots:[13,15,22],quiet:[false,false,false],loud:[],more:1}},
 points:{rows:['134505','310450','352143','410025','224302','055143'],start:[0,1],total:2,concept:{id:'points',spots:[12,13,14,15,16,17,18,19,20,21,22,23],at:0,way:1,rail:0,stops:[8,4],last:-1,more:0}},
 timetable:{rows:['232530','544545','400132','145504','552311','501351'],start:[15,21],total:6,concept:{id:'timetable',spots:[19,20,21,22,25,26,27,28],wait:2,load:0}},
 tunnel:{rows:['123200','413351','522040','521413','332025','345155'],start:[19,20],total:2,concept:{id:'tunnel',spots:[7,8,9,10,13,14,15,16,19,20,21,22,25,26,27,28],clue:Array(16).fill(0),hide:27}},
 sluice:{rows:['345101','140105','203351','440413','242533','304205'],start:[7,13],total:2,concept:{id:'sluice',spots:[13],dug:[],wheel:22,reach:3}},
 pulp:{rows:['543504','440515','p25p03','034255','3p00p3','342324'],start:[12,18],total:2,concept:{id:'pulp',spots:[],hold:4,need:3,sent:4}},
 rejects:{rows:['432423','243015','425321','151551','253210','110323'],start:[14,20],total:3,red:[14,27],concept:{id:'rejects',spots:[],hold:2,sent:2}},
 tracing:{rows:['123402','430312','351551','431001','043214','512523'],start:[2,8],total:2,concept:{id:'tracing',spots:[],page:'rc',filed:[false,false],draft:-1,clean:true,pages:1,more:[]}},
 behind:{rows:['033150','410532','41n315','240n21','012404','432554'],start:[19,25],total:2,concept:{id:'behind',spots:[],hold:2,lay:'',sent:2}}
};
const swipe=a=>({a,b:a+6});
export function futureBoard(id){
 const spec=concepts.find(c=>c.id===id);
 if(!spec)throw RangeError('Unknown concept');
 const post=mail[id],{rows,spots,route}=post||layouts[id];
 const s=makeLevel(3,8,{recipe:'first',shape:'pocket',boss:false});
 s.tiles=[...rows.join('')].map(c=>c==='p'?{c:-1,p:null,cargo:true,pulp:1}:c==='n'?{c:-1,p:null,cargo:true,note:true}:{c:Number(c),p:null});
 for(const i of post?.red||[])s.tiles[i].red=true;
 return Object.assign(s,{custom:true,level:spec.level,demoTip:spec.tip,demoMove:post?{a:post.start[0],b:post.start[1]}:swipe(route[0]),
  rng:3271498806,initialMoves:8,moves:8,partner:0,charge:0,uses:0,
  concept:post?structuredClone(post.concept):{id,spots:[...spots],inks:[],single:false},
  goals:[{kind:'concept',total:post?post.total:id==='clips'?1:3,done:0}]});
}

export function afterConceptMove(prev,next,frames){
 if(!prev?.concept||!prev.custom||prev===next)return;
 delete next.demoMove;
 if(isMarked(next)){
  const hint=next.status==='playing'&&suggest(next);
  if(hint)next.demoMove={a:hint.a,b:hint.b};
  return;
 }
 if(next.status==='playing'&&next.goals[0].done>prev.goals[0].done){
  const a=layouts[next.concept.id].route[next.goals[0].done];
  if(a!=null&&advances(next,swipe(a)))next.demoMove=swipe(a);
 }
}

function advances(s,{a,b}){
 const r=move(s,a,b);
 if(!r.valid)return false;

 return r.state.goals[0].done>s.goals[0].done||markProgress(r.state)>markProgress(s);
}
export function conceptHint(s){
 if(!s?.concept||!s.custom||s.status!=='playing')return;
 return s.demoMove||legalMoves(s).find(m=>advances(s,m));
}

export function conceptStatus(s){
 if(!s?.concept)return '';
 if(isMarked(s))return markStatus(s);
 const {id,single}=s.concept,{done,total}=s.goals[0];
 if(done===total)return {clips:'Clips released!',ticket:'Ticket punched!',blot:'3 colors absorbed!',pin:'Strip turned!'}[id];
 const label=id==='clips'?(single?'Hit both together':'Both clips in one move'):
  id==='pin'?done+' / 3 turns':id==='ticket'?'Punch '+(done+1)+' of 3':done+' / 3 colors';
 return s.status==='lost'?'Out of moves · '+label:label;
}

const clip='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12 11 20a5.5 5.5 0 0 1-8-8L13 2a4 4 0 0 1 6 6L9 18a2.25 2.25 0 0 1-3-3l8-8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
const swatches=['#ff5e47','#3fbaff','#ffce18','#83d93f','#b17aff','#fff4db'];
// The same words a sighted player gets from the mark, for the space's own label.
export const conceptLabel=(s,i)=>conceptMarks(s,i).match(/aria-label="([^"]*)"/)?.[1]||'';
export function conceptMarks(s,i){
 if(isMarked(s))return ruleMarks(s,i);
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
