// Where a simulated player uses a coworker's skill. Shared by measure.mjs and tune-bosses.mjs.
const wants=(s,c)=>s.goals.some(g=>g.kind==='color'&&g.c===c&&g.done<g.total);
// `marks` are the spaces a boss is about to hit, for a player who blocks.
let marks=new Set();
function worth(s,i){
 if(i<0||!s.mask[i])return 0;const o=s.obstacles[i],t=s.tiles[i];
 let v=.25+(o?.type==='permit'?9:o?.goal?4.5:o?1:0);
 if(t){if(wants(s,t.c))v+=1.65;if(t.p)v+=3;if(s.boss!==null)v+=.6}
 if(marks.has(i))v+=12;
 if(s.patches&&!s.patches[i])v+=1;
 for(const e of s.seams||[])if(e.hp>0&&(e.a===i||e.b===i))v+=2;
 return v;
}
// Where a player would use the skill, from what is on the board only.
export function aim(G,s,tool,blocks=[]){
 marks=new Set(blocks);
 let best=-1,at=-1;
 for(let i=0;i<s.tiles.length;i++){
  const t=s.tiles[i];let v=0;if(!s.mask[i])continue;
  if(['cut','cross','prism'].includes(tool)){
   if(!t||t.cargo||t.c<0)continue;
   if(tool==='cut')v=worth(s,i);
   else if(tool==='cross')for(let k=0;k<s.n;k++)v+=worth(s,i-i%s.n+k)+worth(s,i%s.n+k*s.n);
   else s.tiles.forEach((x,j)=>{if(x?.c===t.c)v+=worth(s,j)});
  }else{
   const cells=G.skillCells(s,tool,i);if(!cells.length)continue;
   if(tool==='paint'){if(cells.length<3)continue;v=5+cells.length*((wants(s,t.c)?1.9:.3)+(s.boss!==null?.6:0));for(const j of new Set(cells.flatMap(j=>[j,...G.neighbors(s,j)])))if(s.obstacles[j])v+=worth(s,j)*.8}
   else if(tool==='pair'){if(cells.length<2)continue;v=6;for(const j of cells)for(const k of [j,...G.neighbors(s,j)])v+=worth(s,k)}
   else if(tool==='planes'||tool==='pause')v=10;
   else for(const j of cells)v+=worth(s,j);
  }
  if(v>best){best=v;at=i}
 }
 return at;
}
