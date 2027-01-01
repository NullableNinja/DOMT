// Desk hazards drawn as office materials. Same shape as MATERIALS: hp => [under, over].
// The piece covers the middle, so every shape is told by its rim, corners and edges.
const line=(d,c,w)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
const shape=(d,fill,edge='none',w=3)=>'<path d="'+d+'" fill="'+fill+'"'+(edge==='none'?'':' stroke="'+edge+'" stroke-width="'+w+'" stroke-linejoin="round"')+'/>';
const dot=(x,y,r,fill,edge='none',w=3)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"'+(edge==='none'?'':' stroke="'+edge+'" stroke-width="'+w+'"')+'/>';
const turn=(deg,body,x=50,y=50)=>'<g transform="rotate('+deg+' '+x+' '+y+')">'+body+'</g>';
const page=(fill,edge)=>shape('M14 6h72v86H14z',fill,edge,2.5);
// A notary star: points around a rim, used for the foil seal.
const star=(n,r,q)=>'M'+Array.from({length:n*2},(_,k)=>{const a=k*Math.PI/n,d=k%2?q:r;return (50+d*Math.sin(a)).toFixed(1)+' '+(50-d*Math.cos(a)).toFixed(1)}).join('L')+'z';
const bubble=(x,y)=>dot(x,y,15,'#6f9dc4','#cfeaff',3)+line('M'+(x-8)+' '+(y-3)+'q2-6 8-7','#fff',4);
const ticks=Array.from({length:12},(_,k)=>turn(k*30,line('M50 13v'+(k%3?4:8),'#3b2233',k%3?3:6))).join('');
const bell=(x,deg)=>turn(deg,shape('M'+(x-15)+' 15a15 14 0 0 1 30 0z','#ffc93c','#6d3d10'),x,12);
export const MATERIALS_A={
 // Goo hangs from the top, then only the puddle is left.
 slime:n=>['<rect x="3" y="3" width="94" height="94" rx="18" fill="#3f7f2c"/>',
  shape('M1 72q10 9 19 2t22 8 22-3 17-3 18-5v17q0 13-13 13H14Q1 99 1 86z','#8fe03c','#2c5a1c')+dot(15,87,5,'#eaffb8')+dot(82,86,6,'#eaffb8')+
  (n>1?shape('M1 16Q1 1 16 1h68q15 0 15 15v36q-1 9-7 9t-7-9V29q-1-8-7-9t-9 1-8 2-7-6-9-5-9 5-8 4-8-2-8 7v26q0 8-7 8t-7-8z','#8fe03c','#2c5a1c')+line('M14 11q4-3 14-3','#eaffb8',5):'')],
 // A clear pouch with a badge slot. The second layer is already peeling.
 laminate:n=>['<rect x="3" y="3" width="94" height="94" rx="12" fill="#a9dbe833"/>',
  n>1?'<rect x="4" y="4" width="92" height="92" rx="12" fill="none" stroke="#c9f4ff" stroke-width="8"/>'+line('M39 15h22','#c9f4ff',13)+line('M41 15h18','#47364f',6)+shape('M12 62L62 12h16L12 78z','#ffffff73')+shape('M12 86L86 12v7L19 86z','#ffffff73'):
   line('M52 4H16A12 12 0 0 0 4 16V84a12 12 0 0 0 12 12H84a12 12 0 0 0 12-12V50','#c9f4ff',8)+shape('M52 4q16 18 8 38 20-10 36 8z','#effcff','#5c93a8',2.5)],
 // White glue straight from the bottle, stretched over the piece.
 glue:()=>[shape('M10 24Q6 5 27 8q12-8 28-3 18-4 24 9 20 2 17 20 6 12-1 25 4 17-11 22-4 16-23 12-15 8-28 0-20 5-23-11Q0 76 5 59-2 43 10 24z','#fffaf0','#8b7c88')+shape('M24 27q25-12 48 1 12 22-1 45-22 13-46 0-12-23-1-46z','#cdbfcf'),
  line('M9 47Q20 66 9 82M27 92q20-10 44 0','#fffdf3',8)+shape('M99 1v25l-12 9-22-22L75 1z','#fffdf3','#3c2a55')+shape('M67 16l18 18-9 4-14 2 2-15z','#f2801e','#6e2f08')],
 ink:()=>[['#aab3ff','#2a2c8c'].map((c,k)=>{const g=k?0:4;return dot(48,52,35+g,c)+[[13,18,9,18],[39,9,6,12],[86,14,10,15],[88,57,8,16],[73,89,9,18],[30,92,5,10],[12,66,8,16]].map(([x,y,r,w])=>line('M48 52L'+x+' '+y,c,w+g*2)+dot(x,y,r+g,c)).join('')+dot(62,7,4+g,c)+dot(93,86,5+g,c)}).join('')+line('M20 44q2-11 10-17','#dfe3ff',5),''],
 // Wound in string. Each hit unwinds one bundle.
 cocoon:n=>[(n>2?line('M50 6V0','#fff0cf',7):'')+shape(n>2?'M50 4C82 4 96 26 96 52S78 98 50 98 4 78 4 52 18 4 50 4z':n>1?'M4 44l11-11 8 13 10-17 9 17h20l10-17 8 15 9-10 7 11C98 80 78 98 50 98S2 80 4 44z':'M4 64l16 6 11-5 18 7 18-7 13 5 16-6Q92 98 50 98T4 64z','#f2e2bb','#4f361f')+
   (n>1?shape(n>2?'M50 17q31 0 31 34T50 80 19 51 50 17z':'M19 48q31 9 62 0 0 32-31 32T19 48z','#6b5038'):'')+
   ['M7 64Q24 84 54 91','M11 78Q30 93 62 95','M94 62Q84 80 62 88',...(n>1?['M5 50Q8 62 17 70','M95 49Q92 58 84 64']:[]),...(n>2?['M6 42Q14 18 40 9','M10 50Q16 26 44 14','M58 6Q82 16 92 36','M66 16Q84 26 92 48']:[])].map(d=>line(d,'#a47b45',3.5)).join(''),
  n>1?'':line('M93 72Q104 58 90 50T96 32','#fff0cf',6)],
 // Bow, cross, single band.
 ribbon:n=>[(n>1?shape('M37 0h26v100l-13-10-13 10z','#ee4359','#6f0f26')+line('M43 2v87M57 2v87','#ff9dac',2.5):'')+shape(n>1?'M0 37h100v26H0z':'M0 36h100l-9 14 9 14H0l9-14z','#ee4359','#6f0f26')+line('M8 43h84M8 57h84','#ff9dac',2.5),
  n>2?shape('M50 15Q24-10 15 5t35 16Q76-10 85 5T50 21z','#ff6b7e','#6f0f26')+shape('M42 7h16v17H42z','#c31e38','#6f0f26'):''],
 // A burnt sheet. The edge still glows.
 scorch:()=>[shape('M9 9l16-5 10 6 14-6 12 7 17-6 15 7-3 16 6 12-8 11 8 14-7 11 4 15-16 5-12-5-13 7-14-7-13 5-16-6 3-15-7-12 8-12-8-14 7-11z','#ff7a1c','#ffb54a',2)+
  shape('M15 14l12-3 10 7 12-7 12 8 14-6 11 5-4 13 6 11-8 12 7 13-6 11 3 9-11 3-12-6-12 7-14-7-12 5-10-4 3-13-7-11 8-13-8-12 7-11z','#2b1518')+shape('M25 25q12 5 24-1 14 6 26 1-5 13 1 25-6 13-1 25-13-5-26 1-12-6-24-1 5-12-1-25 6-12 1-25z','#a5744a'),''],
 // Stamped metal. The rocket says what opens it.
 foil:()=>[shape(star(16,50,41),'#dde6ef','#4d5b70')+Array.from({length:8},(_,k)=>turn(k*45+11,shape('M50 50L43 10h14z',k%2?'#fff':'#93a5ba'))).join('')+dot(50,50,31,'#8496ad','#f5f9fc'),
  dot(81,81,18,'#1c4a53','#67ffde',4)+turn(45,shape('M81 67q7 7 6 16l6 7-7-1-5 7-5-7-7 1 6-7q-1-9 6-16z','#fff')+dot(81,80,3,'#e23a34'),81,81)],
 // Ice with icicles. One hit knocks the top off.
 frost:n=>[n>1?'<rect x="2" y="2" width="96" height="96" rx="9" fill="#4f9fca"/>':shape('M2 52l17-9 11 12 18-13 15 10 15-13 20 10v42q0 7-7 7H9q-7 0-7-7z','#4f9fca','#d8f6ff'),
  (n>1?shape('M1 9q0-8 8-8h82q8 0 8 8v28l-6 25-8-34-8 7-7-12-9 7-8-9-10 8-8-7-8 11-8-5-8 33-7-24z','#e4f9ff','#2f7199',2.5):line('M68 97l-7-15 11-9-5-12','#e4f9ff',4))+
  shape('M1 99V76l12 13 9-12 9 13 9-5 7 14zM99 99V80L87 90l-7-9-7 18z','#e4f9ff','#2f7199',2.5)],
 // Accordion pleats. A hit flattens all but one fold, and it folds back if ignored.
 crease:n=>[n>1?[0,1,2,3,4,5].map(k=>{const x=2+k*16,a=k%2?3:14,b=k%2?14:3;return shape('M'+x+' '+a+'L'+(x+16)+' '+b+'V'+(b+83)+'L'+x+' '+(a+83)+'z',k%2?'#c98a68':'#ffe3c9','#6b3a28',2)}).join(''):
  shape('M4 5l46 12v80L4 85z','#ffe3c9','#6b3a28',2.5)+shape('M96 5L50 17v80l46-12z','#c98a68','#6b3a28',2.5),''],
 payroll:()=>[shape('M1 17h98v66H1z','#a9dcae','#1e5a37',4)+shape('M9 25h82v50H9z','none','#3f8a58',3)+dot(50,50,23,'#5fa873'),
  dot(18,80,17,'#ffcf3f','#7a4a08',4)+line('M24 74q-11-5-12 1t6 5 5 6-12 1M18 68v24','#7a4a08',4)],
 // The lamp clips to a corner and lights the piece.
 spotlight:()=>[shape('M26 16L96 8v88H36z','#ffdc55')+shape('M34 28L84 21v66H43z','#fff0a8'),
  line('M9 92V60L15 30','#123a42',13)+line('M9 92V60L15 30','#45b3b5',7)+shape('M1 99q0-11 13-11t13 11z','#45b3b5','#123a42')+shape('M2 20L24 1q12 0 18 8L9 43Q0 34 2 20z','#45b3b5','#123a42')+shape('M9 43L42 9q8 9-4 22T9 43z','#fffbe0','#123a42')],
 // Tractor-feed copies: the purple sheet first, then the torn copy below.
 carbon:n=>[n>1?shape('M2 3h96v94H2z','#f7f3ff','#35286e')+shape('M18 3h80v52Q70 58 67 97H18z','#5546b8','#35286e',2)+shape('M98 55Q74 52 67 97 78 78 98 55z','#b4a8f5','#35286e',2)+line('M27 14h60','#a99df0',5)+line('M81 89h10','#5546b8',5):
   shape('M2 3h72l-6 10 8 10-8 11 8 11-8 11 8 11-8 11 7 10-5 8H2z','#f7f3ff','#35286e')+shape('M26 26h35v50H26z','#cfc6e4')+line('M18 5v90','#a99df0',3)+line('M27 15h32M27 86h32','#5546b8',6),
  [13,31,50,69,87].map(y=>dot(10,y,4,'#47364f')).join('')],
 // An in-tray, full then nearly empty.
 paperwork:n=>[(n>1?turn(-9,page('#d9cfc4','#584a5a'))+turn(8,page('#fff','#584a5a'))+shape('M17 10h66v80H17z','#fbf3e4','#584a5a',2.5)+line('M25 20h50','#93879a',4):turn(-14,shape('M15 32h68v60H15z','#fbf3e4','#584a5a',2.5)+line('M23 42h50','#93879a',4)))+shape('M27 33h46v50H27z','#cbbfc0'),
  shape('M1 66h10v14h78V66h10v27q0 6-6 6H7q-6 0-6-6z','#7c8ba6','#2b3348')+line('M15 90h70','#c7d2e4',4)],
 // Redacted lines run off both sides, along the row it stains.
 blackout:()=>[shape('M10 2h80v96H10z','#f4ead6','#a8977f',2)+shape('M0 11h88v17H0zM12 41h88v18H12zM0 72h100v17H0z','#0d0a12','#f4ead6',2.5),''],
 bubble:()=>['<rect x="1" y="1" width="98" height="98" rx="10" fill="#466f96"/>'+[17,50,83].flatMap(y=>[17,50,83].map(x=>x===50&&y===50?'':bubble(x,y))).join(''),''],
 // An alarm clock. It grows bells, then starts ringing.
 clock:n=>[(n>2?line('M20 84L10 96M80 84l10 12','#ffc93c',11):'')+(n>1?bell(20,-38)+bell(80,38):'')+dot(50,52,43,'#fff4da','#d8472f',8)+dot(50,52,22,'#d9c6b8')+'<g transform="translate(0 2)">'+ticks+'</g>',
  n>2?line('M3 31q-5 19 0 38M97 31q5 19 0 38','#ffe07a',6)+line('M50 10V2M39 2h22','#ffc93c',7):''],
 // Horseshoe, tips down. The first hit snaps a leg.
 magnet:n=>[n>1?shape('M3 97V47a47 46 0 0 1 94 0v50H73V49a23 23 0 0 0-46 0v48z','#cf2738','#5f1018')+shape('M3 74h24v23H3zM73 74h24v23H73z','#f4f7fb','#5f1018'):
  shape('M3 97V47A47 46 0 0 1 90 24l-9 5 3 9-13 2A23 23 0 0 0 27 49v48z','#cf2738','#5f1018')+shape('M3 74h24v23H3z','#f4f7fb','#5f1018'),''],
 // Hourglass: lose the top and the sand stops. Left alone, it is turned over again.
 overtime:n=>[(n>1?shape('M11 9h78q2 26-29 41 31 15 29 41H11Q9 65 40 50 9 35 11 9z','#bfe0e6','#2f4a5c')+shape('M17 22h66Q78 38 50 48 22 38 17 22z','#e8a93a'):shape('M11 91Q8 62 9 45l11 12 9-14 11 14 11-9 10 10 10-15 10 14 10-11Q92 66 89 91z','#bfe0e6','#2f4a5c'))+shape('M15 90Q18 70 50 66q32 4 35 24z','#e8a93a'),
  (n>1?shape('M3 1h94v13H3z','#8d4a2b','#3d1c14'):'')+shape('M3 86h94v13H3z','#8d4a2b','#3d1c14')],
 // Case folders with a gavel on top.
 docket:n=>[(n>1?shape('M9 60V2h32l7 9h43v60z','#4f8f7e','#1d4238')+shape('M14 50V20h72v30z','#fff8e6','#1d4238',2):'')+shape('M2 97V33h32l8 10h56v54z','#e9c27c','#6b4719')+line('M9 52h80','#b98b43',3),
  turn(-40,shape('M69 78h9v32h-9z','#8a4a24','#35160c',2.5)+shape('M55 62h37v19H55z','#a55a2c','#35160c',2.5)+shape('M61 62h5v19h-5zM81 62h5v19h-5z','#ffcf5e'),73,76)],
 // Clipboard. Sign-here tabs point at the cells to match, one for each layer.
 audit:n=>[shape('M14 6h72q5 0 5 5v82q0 5-5 5H14q-5 0-5-5V11q0-5 5-5z','#8a5536','#321a14')+shape('M17 14h66v76H17z','#f2eee6')+shape('M28 27h44v50H28z','#cdc3c8'),
  shape('M33 12V7h9q1-8 8-8t8 8h9v5q0 6-6 6H39q-6 0-6-6z','#b9c5d6','#2b3348')+shape('M81 42h10l9 11-9 11H81z','#ff4b3e','#6b0f14')+(n>1?shape('M19 42H9L0 53l9 11h10z','#ff4b3e','#6b0f14'):'')]
};
