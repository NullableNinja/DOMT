// Cut-paper scenery for the Mail Room’s pop-ups: five painted rooms, eight
// hinged covers and the clerk. Flat facets, no gradients or document ids.
export const path=(fill,d)=>'<path fill="'+fill+'" d="M'+d+'Z"/>';
export const dot=(x,y,r,fill)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>';
export const box=(x,y,w,h,fill,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'"'+(r?' rx="'+r+'"':'')+'/>';
export const line=(stroke,w,d)=>'<path fill="none" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linejoin="round" d="M'+d+'"/>';
export const put=(x,y,body,turn=0,size=1)=>'<g transform="translate('+x+' '+y+') rotate('+turn+') scale('+size+')">'+body+'</g>';
export const repeat=(n,fn)=>Array.from({length:n},(_,j)=>fn(j)).join('');
const gold='#f2ae32',light='#ffdf72',ivory='#fff1c6',cream='#f7e2b0',red='#c42027',brick='#8c1320',teal='#1f6a62',pine='#12433f',plum='#3a2145';

const letter=(seal=red)=>box(-11,-7,22,14,cream,1)+path('#e0bd80','-11 -7 11 -7 0 3')+path(ivory,'-9 -7 9 -7 0 1')+dot(0,2,2.6,seal);
const lamp=x=>box(x-1,0,2,22,'#2a1a2c')+path('#ffe9a633',(x-9)+' 30 '+(x+9)+' 30 '+(x+42)+' 120 '+(x-42)+' 120')+path('#b5352e',(x-14)+' 32 '+(x-6)+' 20 '+(x+6)+' 20 '+(x+14)+' 32')+box(x-7,32,14,4,light,2);
// The sorting room: pigeonholes, brass tubes and a bell on the counter.
const sorting=()=>box(0,0,350,175,'#1b4f4b')+box(0,0,350,16,pine)+
 box(66,24,218,104,'#5b3320',3)+repeat(32,k=>{
  const x=71+k%8*26.5,y=29+Math.floor(k/8)*24.6,mail=(k*5+3)%7;
  return box(x,y,23,21,'#2c1713',1)+(mail>1?put(x+11.5,y+14-mail%3,letter(k%3?red:'#1e7a70'),k%2?-6:5,.82):'')+(mail===5?put(x+13,y+12,letter(gold),9,.78):'');
 })+
 line('#7c4a17',13,'24 0V62Q24 84 46 84V128')+line('#e2a23a',9,'24 0V62Q24 84 46 84V128')+line('#ffe28c',2,'21 0V62Q22 86 43 87V128')+
 line('#7c4a17',13,'326 0V62Q326 84 304 84V128')+line('#e2a23a',9,'326 0V62Q326 84 304 84V128')+line('#ffe28c',2,'323 0V62Q323 81 301 82V128')+
 [[24,30],[326,30],[46,106],[304,106]].map(([x,y])=>box(x-8,y,16,7,'#b56d1e',2)).join('')+lamp(122)+lamp(228)+
 box(0,128,350,47,'#8a4a28')+box(0,128,350,7,'#d98e4b')+repeat(6,k=>box(12+k*57,142,44,30,'#6e3720',2));
// The postage counter: a stamp machine, scales and a wall of penny stamps.
const stampCard=(x,y,tint,turn)=>put(x,y,box(-13,-16,26,32,ivory)+box(-10,-13,20,22,tint)+path('#8c1320','-7 0 0 -8 7 0')+box(-5,0,10,8,cream)+box(-8,11,16,2,'#8c5b38'),turn);
const postage=()=>box(0,0,350,175,'#74263a')+repeat(12,k=>box(k*30+13,0,3,130,'#842f45'))+box(0,0,350,13,'#4a1526')+
 box(112,20,126,80,'#4a1526',4)+box(116,24,118,72,'#c98f52',2)+
 [[134,46,'#5bb0a6',-5],[165,44,'#f2b53f',4],[196,46,'#7f9ed0',-3],[219,62,'#e0735b',8],[150,76,'#e0735b',5],[184,78,'#5bb0a6',-6]].map(a=>stampCard(...a)).join('')+
 box(20,44,70,86,'#1f6a62',8)+box(25,49,60,24,ivory,3)+box(31,55,48,3,red)+box(31,62,32,3,'#b98a58')+repeat(6,k=>dot(37+k%3*18,86+Math.floor(k/3)*15,5,k===4?'#ff7a54':light))+box(33,110,44,8,'#0d3532',3)+path(ivory,'39 114 71 114 69 127 41 127')+
 box(292,54,8,74,'#9a5a22')+line(gold,5,'256 62 296 52 336 66')+line('#7c4a17',1.5,'256 62 246 92M256 62 266 92M336 66 326 96M336 66 345 96')+path('#e2a23a','242 92 270 92 264 101 248 101')+path('#e2a23a','322 96 350 96 344 105 328 105')+put(256,86,letter())+dot(336,91,5,'#c0692b')+dot(331,93,4,'#dd8a3f')+
 box(0,128,350,47,'#8a4a28')+box(0,128,350,7,'#e0954c')+repeat(9,k=>dot(20+k*39,151,8,'#a65a2e')+dot(20+k*39,150,5,'#e9a948'));
// The express tunnel: a brick arch, two rails and a green light.
const express=()=>box(0,0,350,175,'#4a2c4f')+repeat(7,j=>repeat(13,k=>box(k*30-(j%2)*15,j*19,28,17,(j+k)%3?'#573459':'#623b62',1)))+
 path('#241430','64 175 64 84Q64 14 175 14Q286 14 286 84L286 175')+path('#39204a','78 175 78 86Q78 27 175 27Q272 27 272 86L272 175')+path('#191024','128 175 140 92Q146 62 175 62Q204 62 210 92L222 175')+
 dot(175,86,11,'#ffe9a6')+dot(175,86,7,'#fffbe0')+path('#ffe9a61f','169 90 181 90 250 175 100 175')+
 repeat(5,k=>path('#6d4130',(162-k*15)+' '+(104+k*16)+' '+(188+k*15)+' '+(104+k*16)+' '+(192+k*16)+' '+(109+k*17)+' '+(158-k*16)+' '+(109+k*17)))+
 path('#d9a34a','168 96 171 96 129 175 116 175')+path('#d9a34a','179 96 182 96 234 175 221 175')+
 [[38,'#3aa05f'],[312,'#3aa05f']].map(([x,c])=>box(x-3,58,6,117,'#2a1a2c')+box(x-12,26,24,42,'#2a1a2c',6)+dot(x,38,7,'#5a2430')+dot(x,55,8,c)+dot(x,54,4,'#b6f5b6')).join('')+
 repeat(4,k=>put(94+k*54,42+k%2*11,letter(k%2?red:gold),k%2?14:-12,.85)+line('#fff1c655',1.5,(70+k*54)+' '+(42+k%2*11)+'h11'));
// Dead letters: a belt that never ends, drifts of mail, one hanging lantern.
const lost=()=>box(0,0,350,175,'#203a58')+repeat(9,k=>box(k*42,0,20,130,k%2?'#24415f':'#1b3350'))+box(0,0,350,12,'#14253c')+
 line('#101d31',20,'-10 42H284Q318 42 318 68T284 94H-10')+line('#35577b',14,'-10 42H284Q318 42 318 68T284 94H-10')+line('#4f79a0',1.5,'-10 37H284Q323 37 323 68T284 99H-10')+
 repeat(6,k=>put(24+k*47,34,letter([red,gold,'#1e7a70'][k%3]),[-7,5,0,10,-4,7][k]))+repeat(6,k=>put(42+k*45,86,letter(['#7f6bb0',red,gold][k%3]),[6,-8,3,-3,9,-6][k]))+put(318,66,letter(gold),80)+
 repeat(6,k=>dot(20+k*54,58,4,'#14253c')+dot(20+k*54,58,2,gold))+
 box(174,0,2,14,'#101d31')+path('#ffe9a62e','166 26 184 26 232 130 118 130')+path(gold,'164 28 168 14 182 14 186 28')+box(167,26,16,5,light,2)+
 path('#ccb78b','0 175 0 128 40 116 84 131 128 121 178 134 226 118 270 131 318 117 350 129 350 175')+
 repeat(17,k=>put(8+k*21,132+(k*7)%13,letter([red,gold,'#1e7a70','#7f6bb0'][k%4]),(k*47)%60-30,1.05));
// Ink Lane at ten to five. The shop sits between our hill and the tracks.
const lane=()=>box(0,0,350,175,'#e88a5c')+box(0,0,350,34,'#8a4a78')+box(0,34,350,30,'#c4607a')+dot(64,92,30,'#ffe08a')+dot(64,92,23,'#fff0b0')+
 path('#6a3a63','0 112 46 92 96 108 150 88 210 106 350 92 350 175 0 175')+path('#4b2a50','0 128 90 116 200 126 350 114 350 175 0 175')+
 box(196,38,112,100,'#2c6f73')+path('#174246','186 42 204 18 302 18 320 42')+box(280,4,14,20,'#8c4a33')+box(277,2,20,5,'#5a2b22')+
 box(204,48,96,17,'#241430',2)+path(gold,'214 52h3v10h-3zM217 52q7 0 7 3.4t-7 3.4v-2.2q3.6 0 3.6-1.2t-3.6-1.2')+line(gold,2.8,'264 53.5q-6-1.6-6 1.4 0 2 3.2 2.2 3.3.3 3.3 2.3 0 3-6.7 1.4')+repeat(3,k=>box(229+k*8,55,4,5,'#57425f')+(k<2?box(272+k*9,55,5,5,'#57425f'):''))+
 box(206,72,44,40,'#ffdf72',1)+repeat(4,k=>box(206,72+k*5,44,4,k%2?'#a3502e':'#b9603a'))+box(212,98,32,10,'#7a4a2c')+repeat(4,k=>box(214+k*7.4,100,5,6,ivory))+
 box(262,72,32,66,'#8c1320',2)+box(266,77,24,24,'#ffe9a6',1)+box(268,112,10,3,gold)+dot(288,112,2.4,gold)+box(256,136,44,7,'#c9a983')+box(250,143,56,7,'#b08f6e')+
 box(150,66,4,76,'#241430')+path('#241430','142 52 162 52 158 68 146 68')+path(light,'145 54 159 54 156 66 148 66')+dot(152,60,15,'#ffe9a640')+
 path('#8d6478','0 175 0 150 350 146 350 175')+repeat(14,k=>box(k*27-(k%2)*6,155+(k%2)*9,19,5,'#a67b8a',2))+
 line('#3c2340',3,'0 145 140 141')+repeat(9,k=>box(k*16,141,4,8,'#5a3340'));
export const mailRooms={sorting,postage,express,lost,lane};

export const mailProps={
 sack:path('#8a5a2c','20 30Q2 60 10 88Q50 99 90 88Q98 60 80 30')+path('#c98f4b','22 29Q6 58 13 86Q46 94 74 90Q88 56 73 29')+path('#e7b56c','24 30Q12 56 17 82Q34 88 46 88Q34 58 42 29')+path('#8c1320','17 24Q50 34 83 24L81 33Q50 42 19 33')+path('#a86f36','22 24Q16 10 30 14Q40 4 50 13Q62 3 71 13Q84 10 78 24Q50 32 22 24')+put(38,13,letter(),-18,.9)+put(62,11,letter(gold),14,.9)+path(ivory,'32 54 70 54 70 76 32 76')+path('#c42027','32 54 70 54 51 68')+path(cream,'35 54 67 54 51 65'),
 scale:path('#7c4a17','24 92 30 78H70L76 92')+path(gold,'27 89 32 79H68L73 89')+box(44,38,12,42,'#c77a25')+box(46,38,4,42,light)+dot(50,58,20,'#7c4a17')+dot(50,57,17,ivory)+repeat(9,k=>put(50,57,box(-1,-15,2,4,brick),k*30-120))+put(50,57,path(red,'-2 2 0 -13 2 2'),34)+dot(50,57,3,brick)+path('#9a5a22','10 30H90L82 40H18')+path('#f4bd55','7 26H93V32H7')+put(46,18,letter(),-6,1.5),
 postbox:path('#5a0d17','18 90V34Q18 8 50 8T82 34V90')+path(red,'18 88V34Q18 10 46 10T74 34V88')+path('#ee4a3a','22 86V34Q22 16 36 13Q32 20 32 36V86')+box(13,84,74,10,'#3b1a22',3)+path(brick,'14 34Q50 24 86 34V42Q50 32 14 42')+box(29,46,36,8,'#2a0c14',3)+put(48,46,box(-11,-12,22,13,cream,1)+box(-7,-8,10,2,'#b98a58'))+box(28,61,38,17,ivory,2)+box(33,65,28,2.5,'#a07552')+box(33,70,20,2.5,'#a07552'),
 cart:path('#7c4a17','6 34H90L82 72H16')+path(teal,'8 32H84L77 70H17')+path('#2f9488','11 35H42L40 67H19')+box(4,27,86,8,gold,3)+put(28,20,letter(),-9,1.25)+put(52,17,letter(gold),6,1.25)+put(71,21,letter('#1e7a70'),-4,1.1)+line('#5a2b22',5,'88 30Q98 28 97 14')+repeat(2,k=>dot(28+k*39,80,13,'#3b1a22')+dot(28+k*39,80,9,gold)+dot(28+k*39,80,3.5,brick)+put(28+k*39,80,box(-8,-1,16,2,brick)+box(-1,-8,2,16,brick)))+put(47,52,path(light,'0 -9 3 -3 9 -2 4 2 6 9 0 5 -6 9 -4 2 -9 -2 -3 -3')),
 tube:path('#7c4a17','30 95V24Q30 4 50 4T70 24V95')+path('#e2a23a','32 92V24Q32 7 47 7T62 24V92')+path(light,'35 90V25Q35 14 41 11V90')+box(25,76,50,15,'#8f551c',4)+box(25,76,50,5,'#f4bd55',2)+box(25,18,50,9,'#8f551c',3)+box(25,18,50,3.5,'#f4bd55',2)+box(39,34,24,36,'#12363d',9)+box(41,36,20,32,'#8fd3cf',8)+put(51,52,letter(),-80,1.05)+box(43,38,4,26,'#e6fbf4',2),
 stamp:repeat(8,k=>dot(15+k*10,8,5,ivory)+dot(15+k*10,92,5,ivory)+dot(10,15+k*10,5,ivory)+dot(90,15+k*10,5,ivory))+box(10,8,80,84,ivory)+box(18,16,64,58,'#5bb0a6')+path('#8ed0c4','18 16H82L18 60')+path('#c9673c','18 74 18 62Q46 52 82 64L82 74')+box(34,38,32,30,cream)+path(red,'28 40 50 22 72 40')+path('#ee4a3a','28 40 50 22 50 40')+box(61,22,6,12,brick)+box(45,54,10,14,brick)+repeat(2,k=>box(37+k*19,44,7,7,'#12363d'))+box(20,79,24,5,brick)+box(66,78,14,7,gold,2),
 pennies:path('#8fc3c4','22 22H78L84 32V88Q50 97 16 88V32')+path('#c5e7df','25 24H48L44 90Q28 90 20 86V34')+repeat(16,k=>dot(27+k%4*15+(Math.floor(k/4)%2?4:0),82-Math.floor(k/4)*11,8,'#8f431a')+dot(27+k%4*15+(Math.floor(k/4)%2?4:0),81-Math.floor(k/4)*11,6,k%3?'#d4803c':'#eda757'))+box(20,10,60,14,brick,4)+box(20,10,60,5,red,3)+box(40,13,20,3,'#2a0c14')+path(ivory,'32 58 69 55 70 72 33 75')+box(38,62,26,3,'#a07552')+box(40,67,18,3,'#a07552'),
 card:line('#7c4a17',2.5,'50 6 18 30M50 6 82 30')+dot(50,7,5,gold)+path('#7a3b20','7 31 92 27 94 87 9 91')+path(ivory,'5 28 90 25 92 84 7 87')+path('#e9cf98','7 87 92 84 92 78 7 81')+box(17,36,62,6,brick)+box(29,47,38,5,'#6d4030')+dot(48,66,13,'#6d4030')+dot(48,66,10.5,'#fffbe6')+line(brick,2.5,'48 58V66L54 70')+box(17,64,10,4,gold)+box(69,62,10,4,gold)
};
export const mailNames={sack:'mail sack',scale:'postal scale',postbox:'mailbox',cart:'mail cart',tube:'brass tube',stamp:'giant stamp',pennies:'penny jar',card:'door sign'};
// Express, still nearly there.
export const clerk='<svg class="pt-clerk" aria-hidden="true" viewBox="0 0 76 44" xmlns="http://www.w3.org/2000/svg">'+
 path('#8a5a8c','2 42Q8 34 24 36H52Q58 34 58 22Q62 14 69 18Q75 24 71 34Q68 43 58 43')+path('#b583b0','20 40 52 38Q61 36 61 23Q64 18 69 22Q72 27 68 34Q64 40 56 41')+
 dot(33,22,17,'#7c3a1c')+dot(33,21,15,'#d97e35')+line('#8f431a',3,'33 21q3-4 6 0t-4 8-12-2 1-14 16 2 1 14')+
 line('#8a5a8c',2,'65 18 63 9M70 19 73 10')+dot(63,8,2.6,ivory)+dot(73,9,2.6,ivory)+dot(63.5,8,1.2,plum)+dot(73.5,9,1.2,plum)+path('#1f7a55','60 17Q66 9 74 16L76 18 60 19')+line(plum,1.3,'65 29q3 3 5 0')+
 put(30,6,letter(),-8,.9)+'</svg>';
// One ensemble per volume: backdrop, curtain dye, three covers, moving detail.
export const mailSets=[
 ['sorting','#8f3a24','sack card tube','plane'],[5,'#27604f','mail stamp card','stars'],
 ['postage','#35508c','stamp parcel postbox','coins'],['sorting','#a4452f','books postbox files','stars'],
 [2,'#2c7a86','postbox flowers mail','petals'],['postage','#1f5a66','pennies scale files','coins'],
 [4,'#9c3f6b','stamp screen pennies','stars'],[5,'#5f3f86','till scale card','plane'],
 [7,'#a83f2a','pennies lantern soup','petals'],['postage','#2f6a3e','till pennies mail','coins'],
 [2,'#54489c','mail stamp soup','plane'],[3,'#1e6e66','card files lantern','stars'],
 ['express','#b8632a','cart sack tube','plane'],['express','#8c2440','cart scale lantern','stars'],
 ['sorting','#4a4a8f','clock cart umbrella','rain'],['lost','#96581f','sack tube parcel','plane'],
 ['lost','#a33a52','postbox sack flowers','petals'],[9,'#3d6f4a','lantern card books','stars'],
 ['lane','#36487e','clock lantern postbox','snail'],['lane','#a8292c','mail card stamp','snail']
];
