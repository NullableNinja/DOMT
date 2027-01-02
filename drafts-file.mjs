// Writes dist/draft-budgets.mjs for plan-drafts.mjs and drafts-report.mjs.
import {writeFileSync} from 'node:fs';
export const file=new URL('./dist/draft-budgets.mjs',import.meta.url);
const head=`// Every First Drafts case, written out in full so edits elsewhere cannot move it.
// recipe shape extra rule tier amount types size collect collection cover colors seed moves
// \`size\` is the rule’s pages, notes or total, or a guardian’s health. \`collect\` counts color
// goals of \`collection\` pieces, \`cover\` is a percentage to restore and a dash means none.
// plan-drafts.mjs lays the cases out. Goals, seeds, colors and moves come from
// calibrate-drafts.mjs, and a dash for moves marks a case that is still to be measured.
import {millReady} from './mill-budgets.mjs';
`;
export function writePlans(rows){
 const body=rows.map((r,k)=>(k%10?'':' // '+(6001+k)+'–'+(6010+k)+'\n')+" '"+r+"',").join('\n');
 writeFileSync(file,head+'export const draftPlans=[\n'+body.slice(0,-1)+'\n];\n'+
  '// Players get the volume once every case has a move budget and the Mill is open.\n// Until then the long file deals 6,001–7,000. Tests and the preview can ask for it early.\n'+
  "export const draftsReady=millReady&&(globalThis.volumeSevenPreview===true||draftPlans.every(row=>!row.endsWith(' -')));\n");
}
