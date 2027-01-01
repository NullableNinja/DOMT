// Paper fasteners live on the sheet, so refills and shuffles never move a mark.
// Keep the rule independent of rendering and animation frame recording.
export const fasteners={
 clips:{name:'Linked clips',text:'Release both clips',tip:'Clear both marked spaces in one move. Power-ups and cascades count.'},
 ticket:{name:'Punch ticket',text:'Punch three holes in order',tip:'Make a match on the gold number. The next number lights up on your next move. Power splashes alone do not count.'},
 blot:{name:'Blotting paper',text:'Absorb three different colors',tip:'Match three different elements directly on the blotter. The three wells show which colors you already used.'},
 pin:{name:'Split pin',text:'Turn the strip three times',tip:'Clear either gold tip of the strip. Each hit turns it a quarter turn around the pin. You can turn it once per move.'}
};
export function attachFastener(s,id){
 const mid=40;
 const {level:l}=s;
 const spots=id==='clips'?(l%2?[39,41]:[31,49]):
  id==='ticket'?[[30,40,50],[32,40,48],[39,40,41],[49,40,31]][l%4]:
  id==='pin'?[40,39,41,31,49]:[mid];
 s.concept={id,spots,inks:[],single:false};
 s.goals=[{kind:'concept',total:id==='clips'?1:3,done:0}];
}
export function pinTips(c,done){return done%2?c.spots.slice(3):c.spots.slice(1,3)}
export function hitFastener(s,set,direct){
 const {id,spots,inks}=s.concept,g=s.goals[0];
 if(g.done===g.total)return;
 const hits=spots.filter(i=>set.has(i));
 if(!hits.length)return;
 // Events reset at the start of each player action. They persist through
 // power chains and even a gravity change, but never into the next action.
 const last=s.events.find(e=>e.type==='fastener');
 const mark=(indices,detail)=>s.events.push({type:'fastener',indices,detail});
 if(id==='clips'){
  const both=new Set([...(last?.indices||[]),...hits]).size===2;
  s.concept.single=!both;
  if(both)g.done=1;
  mark(hits,both?'Clips released!':'Catch both clips!');
 }else if(id==='ticket'){
  if(last||!direct.includes(spots[g.done]))return;
  mark([spots[g.done++]],'Punched!');
 }else if(id==='pin'){
  const tips=pinTips(s.concept,g.done);
  if(last||!tips.some(i=>set.has(i)))return;
  g.done++;
  mark(spots,'Quarter turn!');
 }else if(direct.includes(spots[0])){
  const c=s.tiles[spots[0]].c;
  if(!inks.includes(c)){inks.push(c);g.done++;mark(spots,'Fresh ink!')}
 }
}
