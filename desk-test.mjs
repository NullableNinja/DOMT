// Openings, materials and home rules. Every obstacle demo is replayed on the real engine.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {OBSTACLES,makeLevel,move} from './dist/engine.mjs';
import {demoPlan,demoFrames,sceneFor,winSheet,bossWin,openingCall} from './dist/desk.mjs';
import {MATERIALS,material} from './dist/materials.mjs';
import {describeGoals} from './dist/objectives.mjs';
import {homeView,nudges,firstDays} from './dist/home.mjs';
import {staffRoom,staffCard} from './dist/staffroom.mjs';
import {COMP} from './dist/office.mjs';
import {prepBenefits} from './dist/benefits.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {init} from './dist/progress.mjs';

let demos=0;
for(const [id,def] of Object.entries(OBSTACLES)){
 const plan=demoPlan(id);
 if(!plan){assert.ok(['foil','vault','shutter'].includes(id),id);assert.deepEqual(demoFrames(id),[]);continue}
 let hp=def.hp;
 for(const step of plan){
  const s=makeLevel(7),sc=sceneFor(id,step.at),at=i=>(2+Math.floor(i/3))*8+2+i%3;
  s.opening=null;s.goals=[{kind:'obstacles',total:9,done:0}];s.obstacles=s.obstacles.map(()=>null);
  // Fillers never use the demo's matching colors, so the first clear is only the row being taught.
  s.tiles=s.tiles.map((_,i)=>({c:1+(i%8+2*Math.floor(i/8))%3,p:null}));
  sc.tiles.forEach((c,i)=>{s.tiles[at(i)]={c:c??4,p:null}});
  if(def.solid)s.tiles[at(4)]=null;
  const o={type:id,hp,goal:true,lastHit:0};if(['elementseal','colorlock','receipt'].includes(id))o.color=0;
  s.obstacles[at(4)]=o;
  const r=move(s,at(sc.from),at(sc.to));assert.ok(r.valid,id+' demo swap');
  const clear=r.frames.find(f=>f.kind==='clear'),left=clear.state.obstacles[at(4)]?.type===id?clear.state.obstacles[at(4)].hp:0;
  assert.equal(Math.max(0,left),step.left,id+' '+step.at+' hit');
  hp=step.left;
 }
 const frames=demoFrames(id);assert.equal(frames.length,plan.length*4);assert.ok(frames.every(f=>(f.html.match(/dk-mini/g)||[]).length===9));demos++;
}
for(const id of Object.keys(MATERIALS)){
 const seen=new Set(Array.from({length:OBSTACLES[id].hp},(_,i)=>material(id,i+1)));
 assert.equal(seen.size,OBSTACLES[id].hp,id+' shows each layer');
}
const fresh=()=>{const s={coins:180,highest:1,stars:{},streak:0,companions:{0:1},equipped:0,boosts:{cut:3,cross:3,prism:2},settings:{}};init(s);prepareExtras(s);prepBenefits(s);return s};
const save=fresh();
const creature=i=>'<i>'+i+'</i>';
assert.ok(firstDays(save));
let html=homeView(save,creature);
assert.match(html,/Play level 1</);assert.doesNotMatch(html,/hm-due|mp-where/);
for(const highest of [4,11,47,1000,1005,9999]){
 const s={...fresh(),highest,stars:Object.fromEntries(Array.from({length:Math.min(1000,highest-1)},(_,i)=>[i+1,3]))};
 html=homeView(s,creature);
 assert.match(html,new RegExp('Play level '+highest.toLocaleString('en-US')+'<'));
 assert.ok((html.match(/hm-due/g)||[]).length<=1,'one prompt at a time');assert.equal((html.match(/data-slot="clock"/g)||[]).length,1);assert.doesNotMatch(html,/undefined|NaN/);
}
const b=makeLevel(7),art=()=>'';
assert.match(openingCall(b,describeGoals(b),art),new RegExp('<strong>'+b.goals[0].total+'</strong><b>in '+b.moves+' moves'));
assert.match(winSheet({title:'x',stars:2,coin:0,mate:'',line:'',loot:['a','b','c','d'],main:{action:'next',label:'n'},map:{action:'map',label:'m'}}),/\+2 more/);
assert.doesNotMatch(bossWin({boss:{art:''},stars:3,coin:100,line:'',story:'',loot:[],payday:null,stamp:null,main:{action:'next',label:'n'},map:{action:'map',label:'m'},room:''}),/undefined|dk-ticket/);
// Staff: every coworker has a badge and a card, and only hired ones can go on duty.
{const s={...fresh(),companions:{0:1,1:2}},tools=['cut','cross','prism'].map(id=>({id,desc:'Clears paper.'}));
 const room=staffRoom(s,i=>'['+i+']',tools);
 // The two who are here and the next three to join. The row above the list may name one of them once more.
 assert.equal(room.match(/class="tb-badge[" ]/g).length,5);
 for(let i=0;i<COMP.length;i++){const card=staffCard(s,i,x=>'['+x+']',tools);assert.doesNotMatch(card+room,/undefined|NaN/);assert.equal(/data-action="equip"/.test(card),!!s.companions[i])}}
// A finished trip outranks every other prompt.
{const s={...fresh(),highest:47};Object.assign(s.benefits.staff,{trip:{start:1,crew:0,route:0}});
 assert.match(nudges(s)[0]||'',/Trip complete/)}
const css=readFileSync('dist/desk.css','utf8');
assert.match(css,/prefers-reduced-motion:reduce/);
console.log(demos+' obstacle lessons match the engine. Materials, home, openings and endings passed.');
