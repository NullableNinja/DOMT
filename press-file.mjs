// Writes dist/press-budgets.mjs for plan-press.mjs and press-report.mjs.
import {writeFileSync} from 'node:fs';
export const file=new URL('./dist/press-budgets.mjs',import.meta.url);
const head=`// Every Print Shop case, written out in full so edits elsewhere cannot move it.
// recipe shape extra rule tier amount types size collect collection cover colors seed moves
// \`size\` is the rule’s total or a guardian’s health. \`collect\` counts color goals of
// \`collection\` pieces, \`cover\` is a percentage to restore and a dash means none.
// plan-press.mjs lays the cases out. Goals, seeds, colors and moves come from
// calibrate-press.mjs, and a dash for moves marks a case that is still to be measured.
`;
export function writePlans(rows){
 const body=rows.map((r,k)=>(k%10?'':' // '+(3001+k)+'–'+(3010+k)+'\n')+" '"+r+"',").join('\n');
 writeFileSync(file,head+'export const pressPlans=[\n'+body.slice(0,-1)+'\n];\n'+
  '// Players get the volume once every case has a move budget. Until then the long file\n// deals 3,001–4,000. Tests and the preview can ask for it early.\n'+
  "export const pressReady=globalThis.volumeFourPreview===true||pressPlans.every(row=>!row.endsWith(' -'));\n");
}
