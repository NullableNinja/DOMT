// Writes dist/train-budgets.mjs for plan-train.mjs and train-report.mjs.
import {writeFileSync} from 'node:fs';
export const file=new URL('./dist/train-budgets.mjs',import.meta.url);
const head=`// Every Night Train case, written out in full so edits elsewhere cannot move it.
// recipe shape extra rule tier amount types size collect collection cover colors seed moves
// \`size\` is the rule’s total or a guardian’s health. \`collect\` counts color goals of
// \`collection\` pieces, \`cover\` is a percentage to restore and a dash means none.
// plan-train.mjs lays the cases out. Goals, seeds, colors and moves come from
// calibrate-train.mjs, and a dash for moves marks a case that is still to be measured.
import {pressReady} from './press-budgets.mjs';
`;
export function writePlans(rows){
 const body=rows.map((r,k)=>(k%10?'':' // '+(4001+k)+'–'+(4010+k)+'\n')+" '"+r+"',").join('\n');
 writeFileSync(file,head+'export const trainPlans=[\n'+body.slice(0,-1)+'\n];\n'+
  '// Players get the volume once every case has a move budget and the Print Shop before it\n// is open. Until then the long file deals 4,001–5,000. Tests and the preview can ask early.\n'+
  "export const trainReady=pressReady&&(globalThis.volumeFivePreview===true||trainPlans.every(row=>!row.endsWith(' -')));\n");
}
