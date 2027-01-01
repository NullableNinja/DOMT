// Six rows let the player focus on the rule. A downward swap in column
// three clears the middle with flame, then water, then lightning. The center
// tile slides into the same place after each clear, so fingers can stay put.
// Only the starting position is authored. All clears and drops use move().
import {makeLevel,OBSTACLES} from './engine.mjs';

const layout=['542215','421243','410145','303052','203343','020204'];
const match={a:14,b:20},wait={a:0,b:1},tap=i=>({a:i,b:i});
const goal=(kind,total,extra={})=>({kind,total,done:0,...extra});
function tray(id,type){
 const s=makeLevel(3,8,{recipe:'first',shape:'pocket',boss:false});
 s.tiles=[...layout.join('')].map(c=>({c:Number(c),p:null}));
 s.goals=[];s.rng=3271498806;
 return Object.assign(s,{custom:true,demoType:type,demoId:id,demoMove:{...match},
  partner:0,charge:0,uses:0,initialMoves:10,moves:10});
}
function place(s,type,i,extra={}){
 const def=OBSTACLES[type];
 s.obstacles[i]={type,hp:def.hp,goal:true,...extra};
 if(def.solid)s.tiles[i]=null;
}
function pocket(s){
 const cells=[23,29,35];
 for(const i of cells){s.mask[i]=false;s.tiles[i]=null}
 s.fold={gate:22,cells,opened:false};s.reserved.push(22);
 place(s,'flap',22,{goal:false});
 s.goals=[goal('unfold',1)];
 s.demoTip='Match beside the flap twice. Swipe down in the same place for both hits.';
}
export function obstacleDrill(id){
 if(!Object.hasOwn(OBSTACLES,id))throw RangeError('Unknown obstacle');
 const s=tray(id,'obstacle'),def=OBSTACLES[id];
 // Anchors and locked tiles sit alongside the swipe path. Only the
 // unlocked center tile needs to move to form the match.
 const spot=id==='desk'?26:def.solid||['tape','audit'].includes(id)?22:19;
 const extra={};
 if(['colorlock','elementseal','receipt'].includes(id))extra.color=0;
 if(id==='shutter')extra.phase=0;
 if(id==='crease')extra.lastHit=0;
 place(s,id,spot,extra);
 s.goals=[goal('obstacles',1)];
 s.demoTip=(spot===19?'Match through the marked tile.':'Match beside the marked tile.')+
  (def.hp>1?' Repeat the downward swipe for each layer.':'');
 switch(id){
  case 'flap':pocket(s);break;
  case 'permit':
   // A tiny real permit fight. The first match would be lethal if not for the form.
   Object.assign(s,{level:50,boss:4,phase:1,phaseTurn:0,maxHP:3,bossHP:3,permitFiled:false,goals:[]});
   s.obstacles[spot].goal=false;
   s.demoTip='Watch the boss stop at 1 HP. Repeat the swipe to finish the form and the fight.';
   break;
  case 'pod':
   s.exits=[34];s.obstacles[spot].exit=34;s.goals.push(goal('cargo',1));
   s.tiles[34].p='col';
   s.demoTip='Swipe down twice to open the pod. Fire the rocket underneath to deliver the parcel.';
   break;
  case 'archivebox':s.demoTip='Match to the left of the drawer three times. Hits from above or below miss it.';break;
  case 'desk':s.demoTip='Match directly above the desk three times. Hits from the sides miss it.';break;
  case 'shutter':s.demoTip='The shutter opens on alternate moves. Repeat the swipe three times and watch the middle hit bounce off.';break;
  case 'foil':case 'vault':
   s.tiles[18].p='row';s.demoMove=tap(18);
   if(id==='vault')s.tiles[28].p='col';
   s.demoTip=id==='vault'?'Tap the horizontal rocket, then the vertical one. Each hit removes a layer.':'Tap the rocket to pierce the foil. Ordinary matches leave the seal intact.';
   break;
  case 'audit':s.demoTip='Match beside the notice twice. A direct match on the notice misses it.';break;
  case 'contract':s.demoTip='Match directly through the contract to tear all three layers in one swipe.';break;
  case 'elementseal':case 'colorlock':case 'receipt':
   s.tiles[31].p='prism';
   s.demoTip='Match the three flames. Then slide the Confetti Bomb right onto another flame.';
   break;
  case 'cabinet':s.demoTip='Match beside the cabinet. Repeat for each drawer or use a power to remove two.';break;
  case 'paperwork':
   place(s,'ink',22);place(s,'ink',23);
   s.goals[0].total=3;
   s.demoTip='Repeat the swipe. When the last sheet tears, both ink blots on this row disappear.';
   break;
  case 'bubble':
   place(s,'bubble',18);place(s,'bubble',12);
   s.goals[0].total=3;
   s.demoTip='Clear one bubble and watch the pop travel around the corner.';
   break;
  case 'copier':case 'spotlight':case 'cache':
   s.demoTip=id==='spotlight'?'Match on the spotlight to reveal a Paper Popper.':
    id==='copier'?'Swipe down twice beside the copier to print a pair of planes.':'Swipe down twice beside the parcel to unpack a surprise power.';
   break;
  case 'magnet':
   s.turn=2;s.demoMove={a:1,b:7};
   s.demoTip='Swap at the top to see the magnet pull a matching tile and start a cascade.';
   break;
  case 'press':case 'scorch':case 'shredder':case 'blackout':case 'clock':{
   s.turn=id==='blackout'?1:2;s.demoMove={...wait};
   const event={press:'add an ink blot',scorch:'spread',shredder:'scatter scraps',blackout:'stain a nearby tile',clock:'gain a layer'}[id];
   s.demoTip='Swap at the top left to see the '+def.name.toLowerCase()+' '+event+'. Then match the flames in the middle.';
   break;
  }
  case 'printer':s.demoTip='Match next to the printer block to unjam it. In Paper Jam another row arrives every third move.';break;
  case 'memo':case 'safe':s.demoTip='Watch the move counter. '+(id==='safe'?'The second adjacent match opens the safe and earns a move back.':'Match through the memo to earn a move back.');break;
  case 'payroll':s.demoTip='Match through the pay stub for an extra 500 points.';break;
 }
 return s;
}

export function terrainDrill(id){
 const s=tray(id,'terrain');
 switch(id){
  case 'cargo':
   s.tiles[24]={c:-1,p:null,cargo:true};s.exits=[30];s.cargoStarts=[24];s.reserved.push(24,30);
   s.goals=[goal('cargo',1)];s.demoMove={a:25,b:31};
   s.demoTip='Clear the bottom row under the parcel. Gravity drops it into the marked exit.';
   break;
  case 'fold':pocket(s);break;
  case 'seams':
   s.seams=[{a:21,b:22,hp:1},{a:19,b:25,hp:1}];s.goals=[goal('seams',2)];
   s.demoTip='Match on the near side of both stitches. They tear wherever the row touches them.';
   break;
  case 'portals':
   s.tiles[13]=null;s.mask[13]=false;
   s.portals=[{from:7,to:19}];s.reserved.push(7,19,31);s.goals=[goal('cargo',1)];
   s.tiles[7]={c:-1,p:null,cargo:true};s.cargoStarts=[7];s.exits=[31];s.tiles[31].p='col';
   s.demoTip='Clear the lower foldgate. The parcel jumps the gap. Fire the rocket underneath to deliver it.';
   break;
  case 'current':
   s.current=[22,23,29,35,34,28];s.reserved.push(...s.current);
   s.goals=[goal('color',3,{c:0}),goal('color',3,{c:1})];
   s.demoTip='Match the flames. The arrow loop moves one place. Repeat the swipe to match water.';
   break;
  case 'wind':
   s.turn=2;s.gravity={dir:'down',rotates:true};s.demoMove={a:1,b:7};s.goals=[goal('color',3,{c:0})];
   s.demoTip='This is the third move. Match at the top to turn gravity left, then match the flames in the middle.';
   break;
  case 'restore':
   s.patches=s.mask.map((_,i)=>i===19);s.goals=[goal('restore',3,{done:1})];
   s.demoTip='Match across the green patch to restore the other two spaces in the line.';
   break;
  default:throw RangeError('Unknown terrain');
 }
 return s;
}
