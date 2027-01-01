// Cut-paper drawings for the shop: desk treasures, helpers and office upgrades.
// Plain shapes without ids, so any number can share a page.
import {coinArt} from './cashart.mjs';
import {gem} from './art.mjs';
const svg=(body,cls='')=>'<svg class="tr-art '+cls+'" viewBox="0 0 100 100" aria-hidden="true" focusable="false">'+body+'</svg>';
const p=(fill,d,extra='')=>'<path fill="'+fill+'" d="M'+d+'Z" '+extra+'/>';
const all=(...cuts)=>cuts.map(([c,d])=>p(c,d)).join('');
const line=(d,c,w=2)=>'<path d="M'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const egg=(x,y,rx,ry,c,turn=0)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'" transform="rotate('+turn+' '+x+' '+y+')"/>';
const shadow=egg(50,95,32,4,'#140c1955');
const frond=(x,y,turn,s,a,b)=>'<g transform="translate('+x+' '+y+') rotate('+turn+') scale('+s+')">'+p(a,'0 0Q-15 -20 0 -46Q15 -20 0 0')+p(b,'0 0Q-15 -20 0 -46')+'</g>';
const ART={
 none:()=>svg(shadow+all(['#cdb787','16 78 52 70 86 78 50 90'],['#fff2d4','16 78 52 70 86 78 50 86'])+line('50 54V38M38 58L30 46M62 58L70 46','#ffc531',5)),
 plant:()=>svg(shadow+'<g class="tr-sway">'+frond(50,62,-58,.8,'#2f7f4b','#57b072')+frond(50,62,58,.8,'#256b3f','#3f9a5c')+frond(50,62,-30,1,'#2f7f4b','#6cc486')+frond(50,62,31,1,'#256b3f','#4aa867')+frond(50,62,0,1.15,'#2f7f4b','#7fd497')+dot(50,10,6,'#ff7fa8')+dot(48.5,8.5,2.4,'#ffd3e0')+'</g>'+all(['#8c3a22','28 60 72 60 66 94 34 94'],['#d9653b','28 60 52 60 50 94 34 94'],['#b34c2a','52 60 72 60 66 94 50 94'],['#f28a5c','25 56 75 56 74 66 26 66'],['#c95a33','52 56 75 56 74 66 52 66'])),
 lamp:()=>svg(shadow+p('#ffe79a66','38 50 74 56 98 92 30 92','class="tr-glow" opacity=".55"')+all(['#04453f','28 86 72 86 76 94 24 94'],['#0a746b','28 86 50 86 50 94 24 94'])+line('40 88L28 58 52 34','#04453f',7)+line('40 88L28 58 52 34','#17998c',4)+dot(28,58,5,'#ffc531')+'<g transform="rotate(28 56 32)">'+all(['#04453f','44 14 66 14 82 42 28 42'],['#17998c','44 14 55 14 55 42 28 42'],['#0a746b','55 14 66 14 82 42 55 42'],['#ffe79a','32 42 78 42 70 49 40 49'])+'</g>'),
 globe:()=>svg(shadow+all(['#5b2b1f','24 78 76 78 82 94 18 94'],['#a35a45','24 78 50 78 50 94 18 94'],['#7d3f38','50 78 76 78 82 94 50 94'],['#ffc531','38 84 62 84 60 90 40 90'])+dot(50,46,36,'#1c3a5e')+dot(50,46,33,'#2f6ea8')+p('#fff8ea','20 60Q50 46 80 60Q72 78 50 79Q28 78 20 60')+all(['#9f1f2f','36 40 50 28 64 40'],['#d8343c','36 40 50 28 50 40'],['#fff2d4','39 40 61 40 61 62 39 62'],['#e3c993','50 40 61 40 61 62 50 62'],['#2e1d2f','46 50 53 50 53 62 46 62'],['#ffc531','42 44 47 44 47 48 42 48'],['#ffc531','53 44 58 44 58 48 53 48'])+frond(28,64,0,.5,'#2f7f4b','#57b072')+frond(72,64,0,.44,'#256b3f','#3f9a5c')+'<g class="tr-snow">'+[[30,34],[40,22],[56,20],[68,30],[74,46],[26,50],[62,52],[36,54]].map(([x,y],i)=>dot(x,y,i%3?1.8:2.5,'#fff')).join('')+'</g>'+p('#ffffff55','26 32Q34 16 48 14Q36 24 32 40')),
 fish:()=>svg(shadow+'<path d="M28 16H72Q94 40 84 72Q78 92 50 92T16 72Q6 40 28 16Z" fill="#9fdcf088"/><path d="M15 42Q50 34 86 42Q88 62 82 74Q76 89 50 89T18 74Q12 60 15 42Z" fill="#2f9fc8cc"/>'+line('15 42Q50 34 86 42','#d5f4ff',3)+all(['#e0a95c','22 78Q50 70 78 78Q70 89 50 89T22 78'])+frond(30,82,-8,.6,'#2f7f4b','#57b072')+frond(36,82,12,.42,'#256b3f','#3f9a5c')+'<g class="tr-swim">'+all(['#c4501a','66 58 84 46 82 60 85 72'],['#ff8a3c','66 58 84 46 82 60'])+egg(56,58,17,11,'#f0702a')+p('#ffa85c','40 57Q50 44 70 54Q54 56 40 60')+p('#c4501a','52 47 62 40 66 50')+p('#fff2d4','56 48Q62 58 57 69Q52 60 56 48')+dot(46,56,3,'#fff')+dot(45,56,1.6,'#2e1d2f')+'</g>'+dot(36,46,2.4,'#d5f4ff')+dot(40,38,1.7,'#d5f4ff')+'<path d="M26 20H74" stroke="#e9fbff" stroke-width="5" stroke-linecap="round"/>'+p('#ffffff66','22 30Q14 46 20 64Q26 48 30 26')),
 gramophone:()=>svg(shadow+all(['#4b1a22','18 70 82 70 86 94 14 94'],['#a35a45','18 70 50 70 50 94 14 94'],['#7d3f38','50 70 82 70 86 94 50 94'],['#c67a58','16 66 84 66 82 73 18 73'])+egg(46,65,25,6,'#2e1d2f')+egg(46,64,9,2.4,'#d8343c')+line('68 62Q78 54 66 44','#b8741a',6)+line('68 62Q78 54 66 44','#ffc531',3.4)+'<g class="tr-horn">'+p('#b8741a','68 48 30 2 4 26 18 50')+p('#ffc531','68 48 30 2 14 12 12 34')+p('#e59f1c','68 48 12 34 18 50')+p('#ffe79a','68 48 30 2 22 7')+egg(16,26,8,26,'#7a4608',32)+egg(17,26,5,21,'#3a2440',32)+'</g>'+all(['#ffc531','42 80 58 80 56 87 44 87'])+line('86 84H94V76','#b8741a',3.4)+line('74 24Q80 18 86 24M78 14Q88 6 96 16','#ff7fa8',3)),
 statue:()=>svg(shadow+all(['#5c3405','22 82 78 82 82 95 18 95'],['#4a2430','22 82 50 82 50 95 18 95'],['#2f111b','50 82 78 82 82 95 50 95'],['#ffdf7c','38 86 62 86 60 92 40 92'])+
  // A faceted fox, sitting very straight.
  all(['#b8741a','66 82Q92 78 88 50Q84 62 70 64'],['#ffdf7c','88 50Q84 62 76 64L84 70'],['#e5a11f','34 82 36 52 64 52 68 82'],['#ffdf7c','34 82 36 52 50 54 50 82'],['#fff0ab','44 56 56 56 50 74'],['#e5a11f','22 24 30 2 44 16 58 16 70 2 78 24 66 44 50 54 34 44'],['#ffdf7c','22 24 30 2 44 16 50 16 50 54 34 44'],['#fff0ab','30 2 44 16 31 20'],['#b8741a','70 2 58 16 69 20'],['#fff6c8','50 30 62 40 50 54 38 40'],['#b8741a','46 47 54 47 50 52'])+dot(39,31,2.6,'#5c3405')+dot(61,31,2.6,'#5c3405')+line('38 74V82M62 74V82','#b8741a',2)+'<g class="tr-glint">'+p('#fff','84 12 87 20 95 23 87 26 84 34 81 26 73 23 81 20')+'</g>')
};
// Up to eight floors are drawn. The flag always tells the whole height.
function tower(n){
 const shown=Math.min(8,Math.max(1,n)),h=Math.min(13,70/shown),colors=[['#d8343c','#ff7a70'],['#ffc531','#ffe79a'],['#0a746b','#25c2b0'],['#4565b8','#7ea0ee']];
 const rows=Array.from({length:shown},(_,i)=>{const k=n-shown+i,y=94-h*(i+1),w=25-i*(12/shown),[a,b]=colors[k%4];
  return p(a,(50-w)+' '+(y+h)+' '+(50-w+1)+' '+y+' '+(50+w-1)+' '+y+' '+(50+w)+' '+(y+h))+p(b,(50-w)+' '+(y+h)+' '+(50-w+1)+' '+y+' 50 '+y+' 50 '+(y+h))+[-.62,-.2,.2,.62].map(f=>p('#fff2d4',(50+f*w-2)+' '+(y+h*.28)+' '+(50+f*w+2)+' '+(y+h*.28)+' '+(50+f*w+2)+' '+(y+h*.74)+' '+(50+f*w-2)+' '+(y+h*.74))).join('')}).join('');
 const top=94-h*shown;
 return svg(shadow+rows+line('50 '+top+'V'+(top-20),'#8a95a8',2.6)+p('#fff2d4','51 '+(top-20)+' 79 '+(top-18)+' 79 '+(top-4)+' 51 '+(top-6))+'<text x="65" y="'+(top-7.6)+'" text-anchor="middle" font-size="'+(n>999?8.5:n>99?10:11.5)+'" font-weight="900" fill="#2e1d2f" font-family="Nunito,sans-serif">'+n+'</text>');
}
export const treasureArt=(id,n=1)=>id==='tower'?tower(n):(ART[id]||ART.none)();

const HELP={
 start:()=>'<span class="tr-pair" aria-hidden="true">'+gem(0,'row')+gem(1,'bomb')+'</span>',
 saver:()=>svg(line('50 2V16','#8d7a93',4)+p('#7a1f43','50 16 20 26 20 54Q24 80 50 96')+p('#b8741a','50 16 80 26 80 54Q76 80 50 96')+p('#ffc531','50 23 27 31 27 54Q31 75 50 88')+p('#e59f1c','50 23 73 31 73 54Q69 75 50 88')+dot(50,54,19,'#2b1c33')+[['#ff5a52',-60],['#25c2b0',0],['#f76fa0',60],['#9a6bea',120],['#ffc531',180],['#4fb0f5',240]].map(([c,a])=>'<path d="M50 54L41.4 39.5A17 17 0 0 1 58.6 39.5Z" fill="'+c+'" stroke="#2b1c33" stroke-width="1.6" transform="rotate('+a+' 50 54)"/>').join('')+p('#ffffffaa','40 44Q44 38 51 38L49 42Q44 43 43 47')),
 slip:()=>svg(all(['#cdb787','18 8 78 4 84 88 24 94'],['#fff2d4','18 8 78 4 80 82 22 88'],['#d8343c','18 8 78 4 78.6 20 19 25'])+line('27 36L74 33M28 46L60 44','#b9a071',3.4)+'<g transform="rotate(-12 54 66)"><rect x="28" y="55" width="52" height="21" rx="4" fill="none" stroke="#0a746b" stroke-width="4"/>'+line('38 65L44 71 55 59','#0a746b',5)+line('61 65H72','#0a746b',4)+'</g>'+dot(32,15,3,'#fff2d4')+dot(64,12.6,3,'#fff2d4')),
 kit:()=>svg(shadow+all(['#5b2b1f','12 46 88 46 84 92 16 92'],['#a35a45','12 46 50 46 50 92 16 92'],['#7d3f38','50 46 88 46 84 92 50 92'])+line('34 46V34Q34 28 40 28H60Q66 28 66 34V46','#ffc531',6)+all(['#c67a58','8 42 92 42 91 56 9 56'],['#ffc531','42 50 58 50 58 66 42 66'],['#b8741a','50 50 58 50 58 66 50 66'])+dot(50,57,3,'#5b2b1f')),
 express:()=>svg(shadow+all(['#1d2c5c','8 34 74 30 78 78 12 82'],['#4565b8','8 34 74 30 42 60'],['#34509a','8 34 42 60 12 82'],['#34509a','74 30 78 78 42 60'],['#28407e','12 82 42 58 78 78'])+'<g transform="translate(56 8) rotate(9)">'+p('#fff2d4','0 0 36 0 36 40 0 40')+p('#d8343c','4 4 32 4 32 36 4 36')+p('#ffc531','20 7 9 23 17 23 15 33 27 17 19 17 24 7')+'</g>'+line('2 46H-6M6 58H-8M4 70H-4','#ffc531',4)),
 again:()=>svg(all(['#b8741a','8 30 92 22 96 68 12 76'],['#ffc531','8 30 92 22 94 62 11 70'])+dot(9,50,6,'#35273d')+dot(95,45,6,'#35273d')+line('70 27L73 70','#b8741a',2.6)+line('26 54Q24 38 42 38L54 37M48 30L56 37 49 44','#2e1d2f',5)+line('60 44Q61 60 46 61L34 62M40 55L32 62 41 68','#2e1d2f',5)),
 vending:()=>svg(shadow+all(['#7a1420','20 4 80 4 80 94 20 94'],['#d8343c','20 4 74 4 74 94 20 94'],['#ff7a70','20 4 26 4 26 94 20 94'],['#2b1c33','30 14 60 14 60 70 30 70'],['#9fdcf033','30 14 60 14 30 60'])+[24,42,60].map((y,r)=>line('30 '+(y+7)+'H60','#8d7a93',2)+[36,45,54].map((x,c)=>p(['#ffc531','#25c2b0','#ff8a3c','#f76fa0','#4fb0f5'][(r*3+c)%5],(x-3)+' '+(y-5)+' '+(x+3)+' '+(y-5)+' '+(x+3)+' '+(y+6)+' '+(x-3)+' '+(y+6))).join('')).join('')+all(['#fff2d4','64 18 71 18 71 30 64 30'],['#ffc531','64 36 71 36 71 46 64 46'],['#2b1c33','30 76 66 76 66 88 30 88'])+line('67.5 52V60','#2b1c33',3))
};
export const helperArt=id=>HELP[id]?.()||'';
export const coin=coinArt;
// On the home desk. Nothing when the desk is clear.
export function deskTreasure(home,id,n,note){
 const desk=home.querySelector('.hm-desk');
 if(!desk||id==='none')return;
 desk.insertAdjacentHTML('beforeend','<button class="hm-treasure t-'+id+'" data-action="window" data-id="treasures" aria-label="'+note+' on your desk. Change it in the shop">'+treasureArt(id,n)+'</button>');
}
