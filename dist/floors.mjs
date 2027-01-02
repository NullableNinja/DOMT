// What each of the 200 floors looks like. The first six are written down, and every later one is
// dealt from shuffled decks with its own number as the seed, so a floor is the same on every
// phone and for ever. Never change the dealing once it is out: a player has paid for these rooms.
import {designs} from './cutouts.mjs';
import {VOLUMES,DEPARTMENTS,BOSSES} from './office.mjs';
export {FLOORS} from './fitout.mjs';
const mix=(...x)=>{let h=2166136261;for(const n of x){h^=n+0x9e37;h=Math.imul(h,16777619);h^=h>>>13}return h>>>0};
const dice=seed=>()=>{seed=seed+0x6d2b79f5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const shuffled=(list,roll)=>{const a=list.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(roll()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

// Every piece by its drawing: [name, line, drawing].
const column=(from)=>designs.flatMap(d=>d.slice(from,from+2));
export const DESKS=column(0),LIGHTS=column(2),SHOWS=column(4);
// Paint turns the colors of a whole painting, lamp and chair included. [name, line, hue of the wall].
const COLORS={
 teal:['Deep end','Two coats. The second one is a raincoat.',176],navy:['Night ink','The darkest blue that still turns up for work.',222],
 plum:['Plum job','Everybody applied for it.',300],cocoa:['Milk chocolate','Please stop licking the walls.',22],
 moss:['Quiet moss','It grew on us.',128],fern:['Fresh fern','It waters itself. Do not tell the plants.',158],
 gold:['Petty gold','The cheapest way to look expensive.',38],olive:['Office olive','Comes without the stone.',66],
 ocean:['High tide','The skirting boards asked for armbands.',200],violet:['Ultraviolet','Only a little ultra.',262],
 rose:['Paper rose','No thorns. Somebody checked.',336],coral:['Warm coral','A reef without the paperwork.',8],
 rust:['Honest rust','It was going to happen anyway.',18],red:['Red tape','Finally, some we like.',352],
 berry:['Jam session','Raspberry. Rehearsed twice.',322],emerald:['Greener pastures','On our side of the wall, for once.',146]
};
// For each painting: how far to turn it, how much color to keep, and what that gives. The first is the original.
const TURNS=[
 [[0,1,'teal'],[92,.9,'plum'],[235,.85,'moss'],[35,1,'navy'],[155,.85,'cocoa'],[325,.95,'fern']],
 [[0,1,'gold'],[166,.72,'ocean'],[300,.75,'rose'],[132,.68,'emerald'],[226,.72,'violet'],[42,.72,'olive']],
 [[0,1,'coral'],[172,.72,'teal'],[32,.85,'gold'],[238,.75,'violet'],[118,.68,'moss'],[322,.9,'berry']],
 [[0,1,'red'],[205,.95,'navy'],[28,.95,'rust'],[150,.85,'fern'],[258,.9,'violet'],[310,.9,'berry']],
 [[0,1,'violet'],[290,.9,'ocean'],[112,.8,'cocoa'],[238,.8,'moss'],[52,.9,'berry'],[325,.95,'navy']],
 [[0,1,'fern'],[160,.8,'red'],[62,.8,'navy'],[325,.95,'moss'],[112,.8,'plum'],[222,.75,'cocoa']]
];
// [name, line, room, filter for the painting, two colors for the boards, color in the pot]
export const PAINTS=TURNS.flatMap((list,room)=>list.map(([turn,keep,id])=>{
 const [name,text,h]=COLORS[id];
 return [name,text,room,turn?'hue-rotate('+turn+'deg) saturate('+keep+')':'none',['hsl('+h+' 30% 25%)','hsl('+h+' 32% 33%)'],'hsl('+h+' 62% 46%)'];
}));
export const PARTIES=[
 ['Balloons','Ninety-nine of them. One is on sick leave.','balloons'],
 ['Red carpet','Shoes optional. Socks by appointment.','carpet'],
 ['Palm court','The palms are fake. So are their references.','palms'],
 ['Curtain up','Act one: everybody finds their desk.','drapes'],
 ['Flower show','First prize went to the stapler.','flowers'],
 ['Mirror ball','It works nights, but it sparkles all day.','mirror']
];
const byId=Object.fromEntries([...DESKS,...LIGHTS,...SHOWS,...PARTIES].map(x=>[x[2],x]));
// Things that look alike. They are never the two choices of one spot and never share a room.
const ALIKE=[['clock','tower'],['train','royal'],['sun','moon'],['tree','garden'],['arcade','crt'],['tea','morale'],['safe','coins'],['planes','crane'],['tube','capsule'],['lamps','lantern'],['cake','cakeVend'],['books','library'],['stars','crystal'],['pixel','arcade'],['lantern','lamps']];
const alike=(a,b)=>a===b||ALIKE.some(g=>g.includes(a)&&g.includes(b));

// A deck hands out pairs. Nothing comes back within two floors, and no pair looks like twins.
function deck(ids,key,twins=alike,before=[]){
 const half=ids.length/2,apart=half>3?4:2,rounds=[];
 return n=>{
  const k=Math.floor(n/half);
  for(let r=rounds.length;r<=k;r++)for(let t=0;;t++){
   const cards=shuffled(ids,dice(mix(key,r,t))),last=r?rounds[r-1].slice(-apart):before;
   if(cards.slice(0,apart).some(x=>last.includes(x))||Array.from({length:half},(_,i)=>twins(cards[i*2],cards[i*2+1])).some(Boolean))continue;
   rounds.push(cards);break;
  }
  return rounds[k].slice(n%half*2,n%half*2+2);
 };
}
const ids=list=>list.map(x=>x[2]);
const near=from=>[4,5].flatMap(f=>ids(designs[f]).slice(from,from+2));
const desks=deck(ids(DESKS),1,alike,near(0)),lights=deck(ids(LIGHTS),2,alike,near(2)),shows=deck(ids(SHOWS),3,alike,near(4)),parties=deck(ids(PARTIES),4,()=>false);
const roomOrder=[];
function roomFor(n){
 const k=Math.floor(n/6);
 for(let r=roomOrder.length;r<=k;r++)for(let t=0;;t++){
  const a=shuffled([0,1,2,3,4,5],dice(mix(5,r,t))),last=r?roomOrder[r-1].slice(-2):[4,5];
  if(a.slice(0,2).some(x=>last.includes(x)))continue;
  roomOrder.push(a);break;
 }
 return roomOrder[k][n%6];
}
const made=[];
export function floorPlan(f){
 if(made[f])return made[f];
 const roll=dice(mix(77,f)),pick=list=>list[Math.floor(roll()*list.length)],first=f<6,n=f-6,visit=Math.floor(f/6);
 const room=first?f:roomFor(n),looks=PAINTS.map((x,i)=>i).filter(i=>PAINTS[i][2]===room);
 let D,L,S;
 if(first){const d=ids(designs[f]);D=d.slice(0,2);L=d.slice(2,4);S=d.slice(4,6)}
 else{
  D=desks(n);L=lights(n);S=shows(n);
  // Two that look alike may still meet in one room. Then the showpiece shows its other side first.
  if(alike(D[0],S[0]))S=[S[1],S[0]];
 }
 const a=visit*2%looks.length,mate=ids(LIGHTS).filter(x=>!L.some(y=>alike(x,y)));
 return made[f]={f,room,
  crop:first?50:[50,0,100][visit%3],mirror:!first&&visit%2===1,
  scheme:first?f:Math.floor(roll()*6),
  // Which side the desk stands on, how the lights hang and what the floor is made of.
  flip:!first&&roll()<.5,how:first?1:Math.floor(roll()*3),right:roll()<.5!==(f===0),mates:[pick(mate),pick(mate)],
  table:f%3,boards:(f+visit)%5,
  options:[D,L,S,[looks[a],looks[(a+1)%looks.length]],parties(f)]
 };
}
export const pieceOf=(f,spot,design)=>floorPlan(f).options[spot][design-1];
// [name, line] of a piece.
export function pieceInfo(f,spot,design){const id=pieceOf(f,spot,design),x=spot===3?PAINTS[id]:byId[id];return {name:x[0],line:x[1],id}}
export const floorName=f=>VOLUMES[f]||DEPARTMENTS[floorPlan(f).room].landmark;
// Whoever was beaten on this floor works here once it reopens. Redline only inspects.
export const crewOf=f=>[...new Set(Array.from({length:5},(_,k)=>BOSSES[(f*5+k)%BOSSES.length]).filter(b=>!b.rival).map(b=>b.sprite))].slice(0,3);
