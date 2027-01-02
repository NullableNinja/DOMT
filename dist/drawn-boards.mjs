// Turns small drawings into boards. benefits-boards.mjs and mail-boards.mjs hold the drawings themselves.
import {recipeRow} from './scene-rows.mjs';
// A picture per line: its id, then rows of nine from the top. Rows left out at the bottom are empty.
export const art=text=>Object.fromEntries(text.trim().split('\n').map(line=>{const [id,...rows]=line.trim().split(/\s+/);return [id,rows]}));
const idOf=name=>'b-'+name.toLowerCase().replace(/[^a-z]+/g,'-').replace(/-$/,'');
// A board per line: name | line | picture | materials of a, b and c | terrain. The last material also does for letters without one.
export function readBoards(text,pictures,laterScenes){
 // Spaces a picture needs.
 const cellsOf=id=>pictures[id].flatMap((row,r)=>[...row].flatMap((c,x)=>c==='.'?[]:[r*9+x]));
 // {id, name, line, picture, rules, set, extra, materials, cells}
 const talkers=text.trim().split('\n').map(r=>r.split('|').map(x=>x.trim())).map(([name,line,picture,list,extra=''])=>{
  const given=list.split(' '),cells=pictures[picture].join(''),set={},rules=[...'abc'].filter(c=>cells.includes(c)).map((_,k)=>given[k]??given.at(-1));
  for(const [k,rule] of rules.entries())set[rule]=(set[rule]||0)+[...cells].filter(c=>c==='abc'[k]).length;
  return {id:idOf(name),name,line,picture,rules:[...new Set(rules)],set,extra,materials:rules,cells:cellsOf(picture)};
 }),byId=Object.fromEntries(talkers.map(t=>[t.id,t]));
 // How much a picture wants a kind of obstacle on a space. Nothing for a picture from another volume.
 const drawn=(id,r,c,type)=>{const t=byId[id];if(!t)return null;const k='abc'.indexOf(pictures[t.picture][r]?.[c]);return k>=0&&t.materials[k]===type?100:k>=0?-50:0};
 // The drawings and the later scenes, as entries for RECIPES.
 const boardRecipes=()=>[...laterScenes.map(recipeRow),...talkers.map(({id,name,line,rules})=>[id,name,line,['folio'],rules,'obstacles',24,4])];
 return {talkers,cellsOf,drawn,boardRecipes};
}
