// The same tool won twice on one level is one prize. The reason is only worth saying when there is one.
const TOOL=/^(?:.* · )?\+(\d+) (Scissors|Crosscut|Confetti)$/;
export function joinPrizes(list){
 const won={};
 for(const x of list){const m=x.match(TOOL);if(m){const w=won[m[2]]??={n:0,times:0};w.n+=+m[1];w.times++}}
 const told={};
 return list.flatMap(x=>{
  const m=x.match(TOOL);if(!m||won[m[2]].times<2)return [x];
  if(told[m[2]])return [];
  told[m[2]]=true;return ['+'+won[m[2]].n+' '+m[2]];
 });
}
