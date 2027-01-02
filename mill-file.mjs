// Writes dist/mill-budgets.mjs for plan-mill.mjs and mill-report.mjs.
import {writeFileSync} from 'node:fs';
export const file=new URL('./dist/mill-budgets.mjs',import.meta.url);
const head=`// Every Mill case, written out in full so edits elsewhere cannot move it.
// recipe shape extra rule tier amount types size collect collection cover colors seed moves
// \`size\` is the rule’s total or a guardian’s health. \`collect\` counts color goals of
// \`collection\` pieces, \`cover\` is a percentage to restore and a dash means none.
// plan-mill.mjs lays the cases out. Goals, seeds, colors and moves come from
// calibrate-mill.mjs, and a dash for moves marks a case that is still to be measured.
import {pressReady} from './press-budgets.mjs';
`;
export function writePlans(rows){
 const body=rows.map((r,k)=>(k%10?'':' // '+(5001+k)+'–'+(5010+k)+'\n')+" '"+r+"',").join('\n');
 writeFileSync(file,head+'export const millPlans=[\n'+body.slice(0,-1)+'\n];\n'+
  '// Players get the volume once every case has a move budget and the Print Shop is open.\n// Until then the long file deals 5,001–6,000. Tests and the preview can ask for it early.\n'+
  "export const millReady=pressReady&&(globalThis.volumeSixPreview===true||millPlans.every(row=>!row.endsWith(' -')));\n");
}
