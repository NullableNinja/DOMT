// One optional seal in each chapter starting with chapter 4. A win always counts.
const stats=(name,text,target,measure,add=false)=>({name,text,target,measure,add});
const lines=(i,n)=>[Math.floor(i/n),i%n];
const spans=(axis,min)=>(w,n)=>new Set(w.flatMap(f=>f.indices.map(i=>lines(i,n)[axis]))).size>=min?1:0;
const effects=w=>w.flatMap(f=>f.powerFX||[]);
const made=w=>w.flatMap(f=>(f.created||[]).filter(i=>f.state.tiles[i]?.p));
const best=(w,fn)=>Math.max(0,...w.map(fn));
const total=w=>w.reduce((v,f)=>v+f.indices.length,0);
const ends=(axis)=>(w,n)=>Number(w.some(f=>[0,n-1].every(x=>f.indices.some(i=>lines(i,n)[axis]===x))));
export const orders=[
 stats('Double take','Trigger two waves in one move',2,w=>w.length),
 stats('Assembly line','Make two power-ups',2,w=>made(w).length,true),
 stats('Bulk mail','Clear 12 pieces in one move',12,total),
 stats('Express service','Fire a power-up',1,w=>effects(w).length,true),
 stats('Across the aisle','Clear in five columns in one move',1,spans(1,5)),
 stats('Chain letter','Trigger three waves in one move',3,w=>w.length),
 stats('Page turner','Clear in six rows in one move',1,spans(0,6)),
 stats('Rubber band','Clear six pieces in one wave',6,w=>best(w,f=>f.indices.length)),
 stats('In triplicate','Make three power-ups',3,w=>made(w).length,true),
 stats('Overachiever','Clear 20 pieces in one move',20,total),
 stats('Side to side','Hit both outer columns in one wave',1,ends(1)),
 stats('Down to business','Hit the top and bottom in one wave',1,ends(0)),
 stats('Paper storm','Trigger four waves in one move',4,w=>w.length),
 stats('Double booking','Fire two powers in one move',2,w=>effects(w).reduce((c,f)=>c+(f.combined?2:1),0)),
 stats('Production run','Make two powers in one move',2,w=>made(w).length),
 stats('Merger','Combine two power-ups',1,w=>Number(effects(w).some(f=>f.combined))),
 stats('All hands','Clear 15 pieces in a single wave',15,w=>best(w,f=>f.indices.length)),
 stats('Paper trail','Make a power during a cascade',1,w=>Number(!!made(w.slice(1)).length)),
 stats('Rush order','Clear 30 pieces in one move',30,total),
 stats('Full house','Hit every row and column in one move',1,(w,n)=>spans(0,n)(w,n)*spans(1,n)(w,n))
];
export const assignments={"35":0,"45":0,"55":0,"65":1,"75":0,"85":1,"95":0,"105":1,"115":2,"125":0,"135":1,"145":2,"155":0,"165":3,"175":1,"185":2,"195":0,"205":3,"215":4,"225":1,"235":2,"245":0,"255":3,"265":5,"275":4,"285":1,"295":2,"305":0,"315":6,"325":3,"335":5,"345":4,"355":1,"365":7,"375":2,"385":0,"395":6,"405":3,"415":8,"425":5,"435":4,"445":1,"455":7,"465":9,"475":2,"485":0,"495":6,"505":3,"515":8,"525":10,"535":5,"545":4,"555":1,"565":7,"575":9,"585":11,"595":2,"605":0,"615":6,"625":3,"635":12,"645":8,"655":10,"665":5,"675":4,"685":13,"695":1,"705":7,"715":9,"725":11,"735":2,"745":14,"755":0,"765":6,"775":3,"785":12,"795":8,"805":10,"815":5,"825":4,"835":15,"845":13,"855":16,"865":1,"875":7,"885":9,"895":17,"905":2,"915":11,"925":14,"935":0,"945":18,"955":6,"965":3,"975":8,"985":12,"995":19};
export function orderFor(b){
 return b&&!b.custom&&b.day==null&&!b.lab&&!b.lesson&&!b.bonus&&!b.shift?orders[assignments[b.level]]:null
}
export function trackOrder(b,frames){
 const goal=orderFor(b);if(!goal)return;
 const v=goal.measure(frames.filter(f=>f.kind==='clear'),b.n);
 b.masteryCount=Math.min(goal.target,goal.add?(b.masteryCount||0)+v:Math.max(b.masteryCount||0,v));
}
