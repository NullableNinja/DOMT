// Obstacles drawn as office materials. `under` sits below the piece, `over` on top.
// Each lost layer changes the silhouette, so it reads at 38px and without color.
import {MATERIALS_A} from './materials-a.mjs';
import {MATERIALS_B} from './materials-b.mjs';
import {outlined} from './outline.mjs';
const art=b=>'<svg viewBox="-3 -3 106 106" focusable="false" aria-hidden="true">'+outlined(b)+'</svg>';
const line=(d,c,w)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round"/>';
const seal=(x,y)=>'<g transform="translate('+x+' '+y+')"><path d="M-2 -21c12-5 24 5 20 15 6 9-3 21-13 18-9 8-23 1-22-10-9-9 1-23 15-23z" fill="#c9252f" stroke="#7d1420" stroke-width="2.5"/>'+line('M-9 -3l6 7 12-13','#ffd2ca',5)+'</g>';
const staple=d=>line(d,'#3d4f6b',13)+line(d,'#fff',7);
const card='<path d="M36 74h28v-8a14 14 0 0 0-28 0z" fill="none" stroke="#dfe6f2" stroke-width="5"/><rect x="27" y="72" width="46" height="28" rx="5" fill="#fff2d4" stroke="#5b2440" stroke-width="3"/><circle cx="39" cy="83" r="5" fill="#5b2440"/><path d="M30 97q9-12 18 0z" fill="#5b2440"/><path d="M53 82h14M53 91h10" stroke="#5b2440" stroke-width="4" stroke-linecap="round"/>';
const strip=d=>'<path d="'+d+'" fill="#ffe6a8e0" stroke="#c79a4d" stroke-width="1.5"/>';
export const MATERIALS={
 contract:n=>[[2,1,0].filter(k=>k<n).map(k=>'<path d="M'+(2+k*9)+' '+(20-k*9)+'h78v78h-78z" fill="'+['#e6eefa','#7f96c4','#3f5488'][k]+'" stroke="#2c3a5e" stroke-width="2"/>').join('')+line('M9 86c8-14 12 8 20-3s8 8 18-2','#c9252f',5),
  line('M58 12v20a7 7 0 0 0 14 0v-16a5 5 0 0 0-10 0v14','#2c3a5e',5)],
 lanyard:n=>[n>1?'<rect x="1" y="1" width="98" height="98" rx="16" fill="#f0648c"/><rect x="8" y="8" width="84" height="84" rx="11" fill="#8f1f49"/><rect x="14" y="14" width="72" height="72" rx="8" style="fill:var(--pp-cell,#5b4a66)"/><path d="M5 20v60M95 20v60M20 5h60" stroke="#ffd3df" stroke-width="2.5" stroke-dasharray="6 5"/>':
  '<path d="M7 46V84a9 9 0 0 0 9 9H84a9 9 0 0 0 9-9V46" fill="none" stroke="#f0648c" stroke-width="12"/><path d="M1 46l6-7 6 7zM87 46l6-7 6 7z" fill="#f0648c"/><path d="M7 50v32M93 50v32" stroke="#ffd3df" stroke-width="2.5" stroke-dasharray="6 5"/>',card],
 memo:()=>['<path d="M4 4h92v66L70 96H4z" fill="#ffd23c"/><path d="M70 96V70h26z" fill="#c98b13"/><path d="M4 4h92v13H4z" fill="#f2b51f"/>',
  '<text x="6" y="92" font-family="Grandstander,sans-serif" font-weight="800" font-size="34" fill="#54300a" stroke="#ffd23c" stroke-width="6" paint-order="stroke">+1</text>'],
 tape:()=>['',strip('M2 78L96 46l6 20L8 99z')],
 staple:n=>[n>1?'<rect x="3" y="3" width="94" height="94" rx="6" fill="#8fa6c4"/>':'<path d="M40 3H91a6 6 0 0 1 6 6V91a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6V40z" fill="#8fa6c4"/><path d="M40 3V40H3z" fill="#d3deec"/>',
  (n>1?staple('M10 26V12H38V26'):'')+staple('M62 74v14h28V74')],
 wax:n=>['<path d="M4 8h92v84H4z" fill="#fff2d4"/><path d="M4 8l46 40L96 8" fill="none" stroke="#c9a871" stroke-width="3"/>',(n>1?seal(20,22):'')+seal(79,76)],
 crate:()=>['<rect x="3" y="3" width="94" height="94" rx="8" fill="#a56a35"/><path d="M3 34h94M3 66h94" stroke="#6f4220" stroke-width="4"/><path d="M38 3h24v94H38z" fill="#ffe0a0"/><path d="M38 20h24M38 80h24" stroke="#d4a557" stroke-width="3"/>',''],
 ...MATERIALS_A,
 ...MATERIALS_B
};
export const hasMaterial=id=>Object.hasOwn(MATERIALS,id);
// state: gem (markup of the required element), open (shutter), cls and title for the top sheet.
export function material(id,hp=1,state={}){
 const [under,over]=MATERIALS[id](hp,state),{gem='',cls='',title=''}=state;
 const sheet=(side,body,top)=>body?'<span class="obstacle mat mat-'+side+(top&&cls?' '+cls:'')+'" data-ob="'+id+'"'+(top&&title?' title="'+title+'"':'')+' aria-hidden="true">'+art(body)+(top&&gem?'<span class="mat-color">'+gem+'</span>':'')+'</span>':'';
 return sheet('under',under,!over)+sheet('over',over,true);
}
