// Chunky office furniture, machines and two paper covers. Spread into materials.mjs.
// `state.open` is the shutter's turn. The required element is laid on by material().
const ink='#291a30';
const box=(x,y,w,h,c,r=4,more='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"'+more+'/>';
const rim=' stroke="'+ink+'" stroke-width="3" stroke-linejoin="round"';
const cut=(d,c,more='')=>'<path d="'+d+'" fill="'+c+'"'+more+'/>';
const line=(d,c,w=4)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
const dot=(x,y,r,c,more='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"'+more+'/>';
const word=(x,y,size,c,t)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-family="Grandstander,sans-serif" font-weight="800" font-size="'+size+'" fill="'+c+'">'+t+'</text>';
const plane=(x,y,k,c='#0a746b')=>'<g transform="translate('+x+' '+y+') scale('+k+')">'+cut('M0 12L40 0 28 30 18 21 11 29 11 17z',c)+line('M11 17L40 0 18 21','#fff',2)+'</g>';
// Rocket in the power-up ring: only powers open this. Foil uses the same badge.
const rocket='<circle cx="50" cy="50" r="21" fill="#0d5758" stroke="#60ffe0" stroke-width="5"/><g transform="rotate(45 50 50)">'+cut('M43 58l-6 7v-10l5-6zM57 58l6 7v-10l-5-6z','#ff8e16')+cut('M50 32q9 9 7 27H43q-2-18 7-27z','#fff7dc')+dot(50,47,3.5,'#c9252f')+'</g>';
// Guides have no required element, so they show a four-color chip instead.
const any=(x,y,r)=>['#f0503c','#3aa9e8','#6fbf3c','#8d55cf'].map((c,k)=>'<path transform="rotate('+k*90+' '+x+' '+y+')" d="M'+x+' '+y+'v-'+r+'a'+r+' '+r+' 0 0 1 '+r+' '+r+'z" fill="'+c+'" stroke="#fff" stroke-width="2"/>').join('');
// One fluted cardboard slab of the wall.
const flute=y=>box(3,y,94,33,'#c58a4c',3,rim)+box(5,y+7,90,17,'#5f3719',0)+line('M6 '+(y+15.5)+'q5.5-16 11 0t11 0 11 0 11 0 11 0 11 0 11 0 11 0','#f4cf94',4.5)+cut('M5 '+(y+2)+'h90v4H5z','#f0c88d');
const drawer=y=>box(6,y,88,31,'#8fa6c4',4,rim)+cut('M9 '+(y+2)+'h82v5H9z','#d3deec')+box(33,y+10,34,8,'#fff2d4',1)+box(29,y+20,42,6,'#33425c',3);
const link=(x,y,a)=>'<g transform="translate('+x+' '+y+') rotate('+a+')"><rect x="-21" y="-9" width="42" height="18" rx="9" fill="none" stroke="'+ink+'" stroke-width="14"/><rect x="-21" y="-9" width="42" height="18" rx="9" fill="none" stroke="#d3deec" stroke-width="8"/></g>';
const roll=box(3,4,94,20,'#d3deec',9,rim)+line('M12 11h76','#fff',4);

export const MATERIALS_B={
 envelope:n=>[n>1?
  box(3,14,94,76,'#f7f1e2',5,rim)+line('M8 84h84','#d9534f',7)+line('M20 84h10M44 84h10M68 84h10','#3c6fb0',7)+cut('M4 17L50 60 96 17z','#dccfae',rim)+dot(50,55,12,'#3c6fb0',rim)+dot(50,55,4,'#fff'):
  cut('M5 46L50 4 95 46z','#b9a67d',rim)+box(17,18,66,60,'#fff',2,rim)+line('M27 31h46M27 42h32','#7f96c4',5)+cut('M3 46L50 74 97 46V92a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z','#f7f1e2',rim)+line('M8 91h84','#d9534f',6)+line('M20 91h10M44 91h10M68 91h10','#3c6fb0',6),''],
 corrugated:n=>[[65,34,3].slice(0,n).map(flute).join('')+(n<3?cut('M12 '+(99-n*31)+'l7-13 9 8 8-11 10 16z','#f0c88d',rim):''),''],
 flap:n=>[n>1?
  [3,27,50,73].map((x,k)=>cut('M'+x+' '+(k%2?10:3)+'L'+(x+24)+' '+(k%2?3:10)+'V'+(k%2?97:90)+'L'+x+' '+(k%2?90:97)+'z',k%2?'#0a746b':'#35b3a2',rim)).join('')+box(28,41,44,19,'#ffd23c',5,rim)+line('M39 50h22',ink,5):
  cut('M30 8h40v84H30z','#1a1120')+line('M39 50h22M53 41l9 9-9 9','#ffd23c',7)+
  [3,16,71,84].map((x,k)=>cut('M'+x+' '+(k%2?14:3)+'L'+(x+13)+' '+(k%2?3:14)+'V'+(k%2?97:86)+'L'+x+' '+(k%2?86:97)+'z',k%2?'#0a746b':'#35b3a2',rim)).join(''),''],
 press:n=>[(n>1?box(7,20,15,66,'#7387a8',3,rim)+box(78,20,15,66,'#7387a8',3,rim)+box(3,18,94,17,'#8fa6c4',4,rim)+box(43,30,14,24,'#d3deec',0,rim):'')+
  (n>2?box(44,6,12,14,'#d3deec',0,rim)+line('M14 8h72','#291a30',15)+line('M14 8h72','#e2483f',9)+dot(12,8,8,'#e2483f',rim)+dot(88,8,8,'#e2483f',rim):'')+
  (n>1?box(25,50,50,17,'#d3deec',3,rim):box(18,38,64,27,'#d3deec',3,rim)+line('M26 46h48','#fff',5))+cut('M30 '+(n>1?67:65)+'h40v8q-3 9-7 1-4 12-9 1-5 8-9-1-5 8-9-1-5 2-6-8z','#7a4fc0')+
  box(3,79,94,18,'#4a5b7a',4,rim)+cut('M16 84q10-9 26-3t30-1q14 3 9 7z','#a985ea'),''],
 shutter:(n,{open}={})=>[(open?
   box(8,20,84,76,'#ffd978',2,rim)+cut('M10 22h80v12H10z','#e9a83a')+box(8,76,84,20,'#a56a35',2,rim)+cut('M34 76a16 16 0 0 1 32 0z','#fff',rim)+dot(50,57,4,ink)+(n>1?box(8,24,84,15,'#8fa6c4',2,rim)+line('M12 31h76','#d3deec',3)+line('M50 39v5',ink,5):''):
   box(8,20,84,76,'#1a1120',2,rim)+(n>1?[22,36,50,64,78]:[22,36]).map(y=>box(9,y,82,15,'#8fa6c4',2,rim)+line('M14 '+(y+4)+'h72','#d3deec',3)).join('')+
   (n>1?box(38,80,24,8,ink,4):cut('M9 50h36l-8 13H9zM62 50h29v24l-15-7z','#8fa6c4',rim)+line('M20 80l14 8M60 84l16-6','#8fa6c4',6)))+
  (n>1?roll:cut('M12 4h50l-6 9 9 11H12a9 9 0 0 1-9-10 9 9 0 0 1 9-10z','#d3deec',rim)),''],
 cache:n=>[n>1?
  box(5,34,90,62,'#d83f7d',5,rim)+box(2,24,96,20,'#f0649a',4,rim)+box(41,25,18,70,'#ffd23c',0)+cut('M50 25Q20 30 16 13 19-2 50 22 81-2 84 13 80 30 50 25z','#ffd23c',rim)+dot(50,22,8,'#fff2d4',rim):
  cut('M50 62L14 14 32 20 50 0 68 20 86 14z','#ffd23c')+cut('M50 8l7 15 17 2-12 12 3 17-15-8-15 8 3-17-12-12 17-2z','#fff',rim)+
  '<g transform="rotate(-24 16 40)">'+box(-2,34,42,15,'#f0649a',4,rim)+'</g>'+box(5,52,90,44,'#d83f7d',5,rim)+box(41,53,18,42,'#ffd23c',0)+line('M8 53h84','#291a30',7),''],
 colorlock:(n,{gem}={})=>[[[19,19,45],[81,81,45],[81,19,-45],[19,81,-45]].slice(0,n-1).map(a=>link(...a)).join('')+
  '<g transform="'+(n>1?'':'rotate(-22 30 40) translate(0 2)')+'">'+line('M32 40V27a18 18 0 0 1 36 0v'+(n>1?13:5),ink,17)+line('M32 40V27a18 18 0 0 1 36 0v'+(n>1?13:5),'#d3deec',10)+'</g>'+
  dot(50,60,36,'#d99a1c',rim)+dot(50,57,33,'#ffd23c')+dot(50,59,26,ink)+(gem?'':any(50,59,19)),''],
 pod:n=>[n>1?
  cut('M5 50C5 84 24 98 50 98S95 84 95 50z','#62a744',rim)+line('M18 66q4 15 15 22M50 66v22M82 66q-4 15-15 22','#3e7429',5)+line('M50 14V3q12-2 16 4',ink,13)+line('M50 14V3q12-2 16 4','#c58a4c',7)+
  cut('M3 48C3 22 24 10 50 10S97 22 97 48L82 60 72 50 61 62 50 50 39 62 28 50 18 60z','#b8d94f',rim)+line('M20 36q5-9 15-13','#f1ffb0',6):
  box(23,10,54,58,'#c58a4c',4,rim)+box(43,11,14,48,'#ffe6a8',0)+line('M29 20h9','#fff2d4',5)+cut('M4 44L18 56 28 44 40 58 50 46 61 58 72 44 82 56 96 44C100 84 78 98 50 98S0 84 4 44z','#62a744',rim)+line('M18 68q4 14 15 20M50 68v22M82 68q-4 14-15 20','#3e7429',5),''],
 safe:n=>[box(12,86,18,12,ink,3)+box(70,86,18,12,ink,3)+box(3,3,94,86,'#4f8a5b',7,rim)+(n>1?
  box(13,13,74,66,'#8cc48d',5,rim)+dot(40,46,21,'#fff2d4',rim)+word(40,58,34,'#2c5a37','$')+line('M73 32v28',ink,11)+line('M73 32v28','#ffd23c',6):
  box(24,13,63,66,'#162619',4)+word(61,48,34,'#fff','+1')+[74,62,50].map(x=>dot(x,69,11,'#ffd23c',rim)).join('')+cut('M24 10L4 1V97L24 83z','#8cc48d',rim)+dot(14,48,6,ink)),''],
 cabinet:n=>[box(3,1,94,98,'#55617a',5,rim)+box(10,7,80,88,'#1a1120',2)+(n<3?cut('M14 '+(99-n*31)+'V'+(78-n*31)+'h22l5 7h45V'+(99-n*31)+'z','#ffd23c',rim)+cut('M22 '+(99-n*31)+'V'+(90-n*31)+'h56v9z','#fff',rim):'')+[66,35,4].slice(0,n).map(drawer).join(''),''],
 copier:n=>[(n>1?cut('M8 38L16 4 96 12V26z','#fff2d4',rim)+cut('M16 31L21 12 84 18V24z','#8fa6c4'):'')+
  box(3,36,94,60,'#dfe3ea',6,rim)+(n>1?box(10,38,80,12,'#8dffc0',3)+line('M14 44h72','#fff',4):box(10,38,80,12,ink,3)+line('M28 38l8 6-5 6M62 38l-7 7 6 5','#8dffc0',3))+
  cut('M5 56h90v6H5z','#8290aa')+box(18,66,64,30,ink,2)+cut('M24 70h52l8 29H16z','#fff',rim)+plane(31,72,.9),''],
 shredder:n=>[n>1?
  box(24,2,52,40,'#fff',2,rim)+line('M34 13h32M34 23h32','#7f96c4',5)+box(3,31,94,29,'#c9252f',7,rim)+box(13,40,74,8,ink,2)+cut('M16 48l6-7 6 7 6-7 6 7 6-7 6 7 6-7 6 7 6-7 6 7 6-7 6 7z','#fff')+
   [11,24,37,50,63,76].map((x,k)=>cut('M'+x+' 60h11l'+(k%2?3:-3)+' '+(k%2?36:30)+'h-10z',k%2?'#ffe6a8':'#fff',rim)).join(''):
  cut('M3 44a7 7 0 0 1 7-7h24l8 11 10-15 8 13 7-9h23a7 7 0 0 1 7 7v19H3z','#c9252f',rim)+box(13,49,74,7,ink,2)+[16,45,70].map((x,k)=>cut('M'+x+' 63h11l'+(k%2?6:-5)+' '+(k%2?32:20)+'h-10z','#fff',rim)).join(''),''],
 mailbox:()=>[box(-1,32,102,38,'#a9dbe4',0,rim)+line('M2 40h96','#fff',5)+box(7,25,11,52,'#8fa6c4',2,rim)+box(82,25,11,52,'#8fa6c4',2,rim)+
  cut('M20 34a30 30 0 0 1 60 0V96H20z','#e2483f',rim)+box(28,26,44,9,ink,3)+cut('M34 30h32V14H34z','#fff',rim)+cut('M17 61l17-16v10h32V45l17 16-17 16V67H34v10z','#fff2d4',rim),''],
 archivebox:n=>[(n>2?box(1,24,32,52,'#e8b06d',4,rim)+line('M10 42v16',ink,7):'')+(n>1?box(67,24,32,52,'#e8b06d',4,rim)+line('M90 42v16',ink,7):'')+
  box(21,10,58,80,'#a56a35',2,rim)+cut('M25 50l20-19v38zM75 50L55 31v38z','#ffd23c',rim)+box(13,3,74,18,'#47536b',3,rim)+box(13,79,74,18,'#47536b',3,rim)+line('M20 8h60','#8fa6c4',4),''],
 desk:n=>[(n>1?box(7,62,28,35,'#a5532f',3,rim)+box(65,62,28,35,'#a5532f',3,rim)+line('M16 79h10M74 79h10','#ffd23c',6):'')+
  (n>2?cut('M6 54V42Q10 3 50 3t44 39v12z','#d98a4f',rim)+line('M12 33h76M9 43h82M20 21h60','#7c3a1e',4):cut('M14 50V30h12V16h48v8h12v26z','#fff2d4',rim)+line('M20 40h8M72 40h8','#7f96c4',4))+
  cut('M50 14l16 24H34zM50 94L35 72h30z','#ffd23c',rim)+box(2,47,96,20,'#8a4325',4,rim)+line('M8 53h84','#e7a06b',4),''],
 vault:n=>[(n>1?Array.from({length:8},(_,k)=>'<rect x="41" y="-1" width="18" height="16" rx="3" transform="rotate('+k*45+' 50 50)" fill="#d3deec"'+rim+'/>').join('')+dot(50,50,42,'#47536b',rim)+line('M50 14a36 36 0 0 1 36 36','#8fa6c4',5):'')+
  dot(50,50,n>1?29:34,'#8fa6c4',rim)+line('M50 28V72M28 50H72','#d3deec',8)+rocket+(n>1?'':line('M21 34l13 5-4 9M79 66l-12-5 2-9',ink,4)),''],
 // Both covers keep the lower left clear: that corner holds a power's element chip.
 receipt:(n,{gem}={})=>['',cut('M65 0H99V'+(20+n*11)+'l-5.7-6-5.6 6-5.7-6-5.7 6-5.6-6-5.7 6z','#fffdf3',' stroke="#5b2440" stroke-width="2.5"')+word(82,23,26,'#5b2440',n)+
  (n>1?line(Array.from({length:n-1},(_,k)=>'M72 '+(32+k*11)+'h20').join(''),'#7f96c4',4.5):'')+(gem?'':dot(36,62,27,'#fffdf3')+any(36,62,24))],
 elementseal:(n,{gem}={})=>['',cut(n>1?'M-1 7H101V33H-1z':'M101 7H34l8 7-10 6 9 5-8 8h68z','#d9bdff',' stroke="#4b2380" stroke-width="2.5"')+line(n>1?'M3 13H97M3 27H97':'M46 13H97M46 27H97','#8d55cf',4)+
  cut(Array.from({length:24},(_,k)=>(k?'L':'M')+(73+(k%2?24:29)*Math.sin(k*Math.PI/12)).toFixed(1)+' '+(27-(k%2?24:29)*Math.cos(k*Math.PI/12)).toFixed(1)).join('')+'z','#ffd23c',' stroke="#7a4c08" stroke-width="2.5"')+dot(73,27,20,'#fff2d4')+(gem?'':any(73,27,15))],
 permit:n=>[(n>1?'<g transform="rotate(14 88 50)">'+box(80,10,13,58,'#ffd23c',2,rim)+cut('M80 68h13l-6 15z','#fff2d4',rim)+'</g>':'')+
  box(6,10,76,88,'#0a746b',6,rim)+cut(n>1?'M14 22h60v68H14z':'M14 22h60v36l-9 7 2 9-12 1-4 11-10-3-6 7H14z','#fff',rim)+
  [34,60].map((y,k)=>box(20,y,18,18,n<2&&!k?'#0a746b':'#fff2d4',2,rim)+line('M46 '+(y+9)+'h20','#7f96c4',5)).join('')+(n<2?line('M24 43l4 5 8-11','#fff',4):'')+
  (n>1?box(24,3,40,16,'#8fa6c4',4,rim)+dot(44,8,4,ink):''),''],
 printer:()=>[cut('M20 46L26 30 16 18 32 20 38 2 50 15 66 1 67 18 86 13 74 32 82 46z','#fff',rim)+line('M34 30l10-8 7 12 12-10','#9fb0cb',4)+box(3,41,94,44,'#55617a',8,rim)+cut('M8 46h84v6H8z','#8fa6c4')+box(16,56,46,9,ink,3)+
  dot(79,65,13,'#e2483f',rim)+line('M79 58v7M79 71v.5','#fff',5)+cut('M18 76h42l6 20H12z','#ffe6a8',rim)+line('M22 88l9-5 8 6 9-5','#a56a35',3),'']
};
