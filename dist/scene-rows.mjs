// Reads scenes from their rows: "Name | line | rules | pattern". Used by scenes.mjs and by volumes that bring more.
import {terrain} from './arrivals.mjs';
export const sceneId=name=>'s-'+name.toLowerCase().replace(/[^a-z]+/g,'-');
export const readScenes=text=>text.trim().split('\n').map(row=>{
 const [name,line,list='',pattern='']=row.split('|').map(x=>x.trim());
 return {id:sceneId(name),name,line,rules:list.split(' ').filter(Boolean),pattern};
});
// The same scene as an entry for RECIPES in level-catalog.mjs.
export const recipeRow=({id,name,line,rules,pattern})=>{
 const land=rules.find(r=>terrain[r]);
 return [id,name,line,['full-sheet','folio','corner-cut','postcard'],rules.filter(r=>!terrain[r]),land?terrain[land]:rules.length||pattern==='show'?'obstacles':'collect',24,4];
};
