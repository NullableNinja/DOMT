// The board fit, the large setting, and what a screen reader hears.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeLevel,move,legalMoves} from './dist/engine.mjs';
import {bounds,frameBoard,step,place,spoken,layers,stutters,swipeTo,SWIPE,drawKit,aheadFits,stillThere,stirredBy,unsettled,afterFall} from './dist/pieces.mjs';
import {readSave,encodeSave} from './dist/transfer.mjs';
import {init,prepBoard,today} from './dist/progress.mjs';
import {OBSTACLES} from './dist/engine.mjs';
import {obstacleMarkup} from './dist/art.mjs';
import {prepareExtras} from './dist/overtime.mjs';

// Cropping only ever hides whole empty outer lines, and never touches the board itself.
let cropped=0;
for(let level=1;level<=3000;level++){
 const s=makeLevel(level),before=JSON.stringify(s),props={};
 const el={style:{setProperty:(k,v)=>props[k]=v}},shown=frameBoard(el,el,s),b=bounds(s);
 assert.equal(JSON.stringify(s),before);
 const seen=s.mask.map((_,i)=>shown(i));
 assert.equal(seen.filter(Boolean).length,props['--cols']*props['--rows'],'cells fill the frame on '+level);
 s.mask.forEach((on,i)=>{if(on||s.fold?.cells?.includes(i))assert(shown(i),'hidden play space on '+level)});
 // Each edge line holds at least one usable space, so nothing more could go.
 const used=i=>s.mask[i]||s.fold?.cells?.includes(i),line=(fixed,at)=>s.mask.some((_,i)=>used(i)&&(fixed?i%s.n:Math.floor(i/s.n))===at);
 for(const [col,at] of [[1,b.left],[1,b.right],[0,b.top],[0,b.bottom]])assert(line(col,at));
 if(props['--cols']<s.n||props['--rows']<s.n)cropped++;
}
assert(cropped>50);

// The setting travels with a save, old saves lack it, and junk is refused.
const save=init({highest:5,mode:'journey',coins:200,stars:{1:2,2:2,3:3,4:2},boosts:{cut:3,cross:2,prism:1},equipped:0,settings:{theme:'dark',musicVolume:30,soundVolume:50},stamps:{},finds:{},seen:{},records:{},certified:{}});
today(save);prepareExtras(save);save.journey=prepBoard(save,{...makeLevel(5),partner:0,charge:0,uses:0});
const load=x=>readSave(new Blob([encodeSave(x)])),wide=structuredClone(save);
assert.equal((await load(save)).settings.large,undefined);
wide.settings.large=true;assert.equal((await load(wide)).settings.large,true);
for(const bad of ['yes',1,null,{}]){wide.settings.large=bad;await assert.rejects(async()=>load(wide))}

// Keyboard steps jump gaps, stop at the edge, and every usable space can be reached.
for(const level of [5,62,99,105,166,279,400]){
 const s=makeLevel(level),first=s.mask.findIndex(Boolean),seen=new Set([first]),todo=[first];
 while(todo.length){const i=todo.pop();for(const key of ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown']){
  const to=step(s,i,key),near=step(s,i,key,true);
  assert(to===-1||s.mask[to]);assert(near===-1||near===to);
  if(to>=0&&!seen.has(to)){seen.add(to);todo.push(to)}
 }}
 assert.equal(seen.size,s.mask.filter(Boolean).length,'keyboard misses a space on '+level);
 assert.equal(step(s,first,'Enter'),null);assert.equal(step(s,first,'toString'),null);
 assert.match(place(s,first),/^row 1 column \d$/);
}
const clear=n=>({kind:'clear',indices:Array(n).fill(0)});
assert.equal(spoken([clear(4),{kind:'fall'},clear(3)],['Ink 2 of 9'],{status:'playing',moves:1}),'Cleared 7 in 2 waves. Ink 2 of 9. 1 move left.');
assert.equal(spoken([],[],{status:'playing',moves:12}),'12 moves left.');

// Layer classes stand in for the slow :has() rules. Every obstacle must get the right ones.
for(const [id,d] of Object.entries(OBSTACLES)){
 const html=obstacleMarkup(makeLevel(62),0,{type:id,hp:d.hp,color:2,goal:true},!!d.solid),cls=layers(html);
 assert.equal(cls.includes('has-under'),/mat-under/.test(html),id);assert.equal(cls.includes('has-over'),/mat-over/.test(html),id);
 assert.equal(cls.includes('has-mask'),[...html.matchAll(/class="([^"]*)"/g)].some(m=>{const c=m[1].split(' ');return c.includes('blocker')&&c.includes('mask')}),id);
}
// Only a turn that really drags counts as rough.
assert(!stutters([]));assert(!stutters(Array(60).fill(17)));assert(!stutters([...Array(50).fill(17),...Array(9).fill(120)]));assert(stutters(Array(12).fill(90)));

// A swipe starts once the finger is far enough, along the stronger direction, and never over the edge.
{const tile=40,far=tile*SWIPE,go=(i,x,y,wait)=>swipeTo(8,i,x,y,far,wait);
 assert.ok(SWIPE>=.35&&SWIPE<=.5);
 assert.deepEqual([[17,0],[-17,0],[0,17],[0,-17]].map(([x,y])=>go(27,x,y)),[28,26,35,19]);
 for(const [x,y] of [[0,0],[9,0],[11,-11],[16,3],[0,-16]])assert.equal(go(27,x,y),null,'a tap or a wobble is no swipe');
 assert.equal(go(27,400,30),28,'one swipe is one step, however far it goes');
 assert.equal(go(27,18,-16),null,'a slanted start waits for its direction');assert.equal(go(27,26,-22),28);assert.equal(go(27,18,-16,false),28);
 assert.deepEqual([go(0,-20,0),go(0,0,-20),go(7,20,0),go(63,0,20),go(8,-20,0)],[-1,-1,-1,-1,-1],'over the edge is no move, and never the next row');
 assert.equal(swipeTo(8,27,11,0,4),null,'tiny tiles still need a real swipe');}

// While a move plays out the tools are blocked but not redrawn. What is really not available stays as it is.
{const button=(...on)=>{const a=new Map(on.map(k=>[k,'true']));return {a,setAttribute:(k,v)=>a.set(k,v),removeAttribute:k=>a.delete(k),toggleAttribute:(k,v)=>v?a.set(k,''):a.delete(k)}};
 const free=button(),gone=button('disabled'),waits=button('aria-disabled'),all=[free,gone,waits];let drawn=0;
 const kit={set innerHTML(x){drawn++},querySelectorAll:q=>all.filter(b=>q==='[data-busy]'?b.a.has('data-busy'):!b.a.has('disabled')&&b.a.get('aria-disabled')!=='true')};
 drawKit(kit,'tools',true);assert.deepEqual([...free.a],[['data-busy',''],['aria-disabled','true']]);
 drawKit(kit,'tools',true);drawKit(kit,'tools',false);assert.equal(drawn,1,'nothing changed, nothing is drawn');
 assert.equal(free.a.size,0);assert.deepEqual([...gone.a.keys()],['disabled']);assert.deepEqual([...waits.a.keys()],['aria-disabled']);
 drawKit(kit,'other',false);assert.equal(drawn,2);drawKit(null,'',true);
 const app=readFileSync('dist/app.mjs','utf8'),tools=app.slice(app.indexOf('function deskTools'),app.indexOf('const life=paperLife'));
 assert.doesNotMatch(tools,/disabled:busy|busy\?'disabled'/);}

// A swipe made ahead: every one that is noted really plays, on the two pieces the player saw.
{let noted=0,dropped=0;
 for(const level of [12,45,104,140,300,777]){let s=makeLevel(level);
  for(let turnNo=0;turnNo<4&&s.status==='playing';turnNo++){
   const all=legalMoves(s);if(!all.length)break;const m=all[turnNo*5%all.length],r=move(s,m.a,m.b,{}),next=r.state,turn={frames:r.frames,next};if(!r.valid||next.status!=='playing')break;
   const whole=JSON.stringify(next);
   for(const shown of [{state:s},...r.frames.map(f=>({state:f.state,frame:f,at:0}))])for(let a=0;a<s.mask.length;a++)for(const b of [a+1,a+s.n]){
    if(b>=s.mask.length||b===a+1&&b%s.n===0)continue;
    const legal=()=>move(next,a,b,{}).valid,fits=aheadFits(turn,shown,a,b,{legal,now:500});
    if(!fits){dropped++;continue}noted++;
    const after=r.frames.slice(r.frames.findIndex(f=>f.state===shown.state)+1);
    for(const i of [a,b]){assert.equal(shown.state.tiles[i].c,next.tiles[i].c);assert.equal(shown.state.tiles[i].p,next.tiles[i].p);
     for(const f of after)assert.ok(!f.falling?.some(x=>x.i===i)&&!f.created?.includes(i)&&!(f.kind==='clear'&&f.indices.includes(i))&&f.state.tiles[i],'nothing moves it any more')}
    assert.ok(legal());
   }
   assert.equal(JSON.stringify(next),whole,'asking changes nothing, not even the random order');s=next;
  }}
 assert.ok(noted>100&&dropped>noted,noted+' noted, '+dropped+' dropped');
 const board=(c,o=[])=>({tiles:c.map(x=>x===null?null:{c:x}),obstacles:o}),was=board([1,2,3]),next=board([1,2,3]),shown={state:was};
 const ask=(frames,end=next,more={})=>aheadFits({frames,next:end},shown,0,1,more);
 assert.ok(ask([]));assert.ok(!ask([],next,{legal:()=>false}),'not a move');
 assert.ok(!ask([{kind:'attack',state:board([1,2,3],[{type:'ink'}])}],board([1,2,3],[{type:'ink'}])),'the boss covered it');
 assert.ok(ask([{kind:'attack',state:board([1,2,3],[,,{type:'ink'}])}],board([1,2,3],[,,{type:'ink'}])),'the boss hit something else');
 for(const f of [{kind:'fall',falling:[{i:1}]},{kind:'fall',created:[0]},{kind:'clear',indices:[1]},{kind:'shuffle'},{kind:'book'}])assert.ok(!ask([{...f,state:next}]),'the same colour may come back, but it is not the same piece');
 assert.ok(!ask([],next,{was:board([2,2,3])}),'another piece lay there when the finger came down');
 assert.ok(!ask([],board([1,null,3])));
 const late={state:was,frame:{falling:[{i:0}]},at:1000,drops:{by:new Map([[0,{near:150}]])}},fly=now=>aheadFits({frames:[late.frame],next},late,0,1,{now});late.frame.state=was;
 assert.ok(!fly(1149)&&fly(1150),'still in the air, then close enough');
 assert.deepEqual([unsettled(late,3,1100),unsettled(late,3,1200),unsettled(null,3,0)],[[0],[],[]]);
 // A finger that rested through the move swipes only what it came down on.
 assert.ok(stillThere(was,next,new Set(),0,1));assert.ok(!stillThere(board([2,2,3]),next,new Set(),0,1),'another piece under the finger');
 assert.ok(!stillThere(was,next,new Set([1]),0,1),'the same colour fell in beside it');assert.ok(!stillThere(was,board([1,null,3]),new Set(),0,1)&&!stillThere(undefined,next,new Set(),0,1));
 assert.deepEqual(stirredBy({kind:'fall',falling:[{i:1}],created:[2]},3),[1,2]);assert.deepEqual(stirredBy(null,3),[]);assert.deepEqual(stirredBy({kind:'shuffle'},2),[0,1]);
 // Everything waits for the landing. News and a new power get a little more, at the end of a move hardly any.
 assert.deepEqual([{created:[1]},{events:[{type:'mail'}]},{events:[{type:'unfold'}]},{}].map(f=>[afterFall(f,false,160),afterFall(f,true,160),afterFall(f,true,390)]),[[280,230,390],[420,230,390],[420,420,420],[160,160,390]]);}

// A redrawn tray leaves the keyboard on the same button.
{const row=[['hint'],['boost','cut'],['boost','cross']],make=off=>row.map(([action,boost],k)=>({off:off===k,offsetWidth:40,dataset:{action,...(boost?{boost}:{})},focus(){globalThis.document.activeElement=this},removeAttribute(){},toggleAttribute(){}}));
 let live=make();const kit={contains:x=>live.includes(x),set innerHTML(x){live=make(x==='gone'?2:-1);globalThis.document.activeElement=null},querySelectorAll:q=>q==='[data-busy]'?[]:live.filter(b=>!b.off)};
 const had=globalThis.document;globalThis.document={activeElement:live[2]};
 drawKit(kit,'again',false);assert.equal(document.activeElement,live[2]);
 drawKit(kit,'gone',false);assert.equal(document.activeElement,live[0],'a used up button hands over');
 document.activeElement={};drawKit(kit,'more',false);assert.equal(document.activeElement,null,'focus elsewhere is left alone');
 if(had)globalThis.document=had;else delete globalThis.document;}

// Both files ship and load last.
const html=readFileSync('dist/index.html','utf8');
assert(html.includes('pieces.css'));
console.log('Board fit: '+cropped+' shapes lose empty edges, every space stays reachable. Large setting validated.');
