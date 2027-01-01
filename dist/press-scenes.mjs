// Cut-paper scenery for the Print Shop’s pop-ups: five rooms, eight covers and
// Smudge on her rounds. Flat facets, no gradients or document ids.
import {path,dot,box,line,put,repeat} from './mail-scenes.mjs';
const gold='#f2ae32',light='#ffdf72',ivory='#fff1c6',cream='#f7e2b0',red='#c42027',brick='#8c1320',ink='#1d1838',iron='#2b2f4a',steel='#4a5278',blue='#8fb4ff',pink='#e58a8f';
const words=(w,rows,tint='#a58a6a')=>repeat(rows,k=>box(-w/2,k*4,k===rows-1?w*.6:w,1.8,tint));
// A newspaper: masthead, one picture, two columns.
const sheet=(w=30,h=38,turn=0)=>put(0,0,box(-w/2,-h/2,w,h,ivory)+box(-w/2+3,-h/2+3,w-6,4.5,ink)+box(-w/2+3,-h/2+10,w*.42,h*.3,pink)+put(w*.24,-h/2+11,words(w*.32,3))+put(0,h*.1,words(w-6,Math.floor(h*.36/4))),turn);
const sort=(x,y,tint='#c9a983')=>box(x,y,7,9,'#3a2a36')+box(x+1,y+1,5,6,tint);
const bulb=(x,y)=>box(x-.8,0,1.6,y,ink)+path('#ffe9a62b',(x-8)+' '+y+' '+(x+8)+' '+y+' '+(x+36)+' 130 '+(x-36)+' 130')+path('#3f6f66',(x-13)+' '+(y+3)+' '+(x-5)+' '+(y-7)+' '+(x+5)+' '+(y-7)+' '+(x+13)+' '+(y+3))+dot(x,y+4,4,light);
// The press itself: two drums, a flywheel and tomorrow coming out of the front.
const hall=()=>box(0,0,350,175,'#3b2f57')+repeat(6,k=>box(k*60+4,18,50,108,'#43366300')+box(k*60,0,3,130,'#332849'))+box(0,0,350,12,'#241c3a')+
 box(18,26,46,52,'#241c3a',2)+box(21,29,40,46,'#6d86c9')+path('#a7b9ea','21 29 44 29 21 58')+box(40,29,2,46,'#241c3a')+box(21,51,40,2,'#241c3a')+dot(52,39,5,ivory)+
 box(96,40,168,90,iron,6)+box(102,46,156,10,steel,3)+dot(146,82,27,'#161a30')+dot(146,82,23,steel)+dot(146,82,17,'#6b75a6')+dot(146,82,4,gold)+dot(206,82,27,'#161a30')+dot(206,82,23,steel)+dot(206,82,17,'#6b75a6')+dot(206,82,4,gold)+
 path(ivory,'118 62 146 55 206 55 234 62 234 66 206 59 146 59 118 66')+box(112,112,128,8,'#161a30',2)+repeat(5,k=>dot(122+k*27,116,2.6,gold))+
 dot(286,84,34,'#161a30')+dot(286,84,29,'#8c1320')+dot(286,84,24,'#3b2f57')+repeat(6,k=>put(286,84,box(-2,-27,4,54,brick),k*30))+dot(286,84,7,gold)+
 path('#d8c49a','84 108 112 100 112 112 72 130 60 130')+put(78,118,sheet(30,20),-18)+bulb(80,24)+bulb(232,18)+
 box(0,128,350,47,'#5a3a4c')+box(0,128,350,6,'#8a5c6c')+repeat(7,k=>box(k*54-8,140,42,2,'#48303e'))+put(40,152,sheet(34,24),6)+put(312,154,sheet(34,24),-7);
// The type loft: ninety little drawers and a lamp on every shelf.
const loft=()=>box(0,0,350,175,'#2b2749')+path('#1f1b38','0 0 350 0 350 22 175 4 0 22')+path('#4a3552','0 26 175 8 350 26 350 34 175 16 0 34')+
 box(34,40,282,88,'#5b3a34',3)+repeat(45,k=>{const x=39+k%9*30.6,y=44+Math.floor(k/9)*16.6;return box(x,y,27.6,14,(k*7)%5?'#7d5244':'#6c4439',1)+box(x+10,y+8,8,2.6,gold,1)+(k%4===1?sort(x+3,y+2,cream):'')+(k===22?box(x,y,27.6,14,ink,1)+dot(x+8,y+7,2.6,'#fff')+dot(x+16,y+7,2.6,'#fff')+dot(x+9,y+7,1.2,ink)+dot(x+17,y+7,1.2,ink):'')})+
 repeat(5,k=>{const x=56+k*59;return dot(x,35,11,k<3?'#ffe9a63d':'#00000000')+path(k<3?light:'#5f5a80',(x-5)+' 40 '+(x-4)+' 29 '+(x+4)+' 29 '+(x+5)+' 40')+box(x-3,26,6,3,gold)})+
 line('#c98f52',4,'300 128 322 30M318 128 340 30')+repeat(6,k=>box(303+k*3.4,114-k*15,19,3,'#c98f52'))+
 box(0,128,350,47,'#6a4540')+box(0,128,350,6,'#a06c58')+repeat(12,k=>sort(14+k*29,146+(k*5)%12,k%3?cream:pink));
// Drying lines: tomorrow, pegged up until the ink is dry.
const drying=()=>box(0,0,350,175,'#3f6f8c')+repeat(8,k=>box(k*48,0,24,130,'#457994'))+box(0,0,350,10,'#24465c')+
 line('#1f3a4d',2,'0 24Q90 42 175 30T350 24')+line('#1f3a4d',2,'0 76Q90 94 175 82T350 76')+
 [[32,50,-3],[84,57,2],[138,54,-2],[196,48,3],[250,49,-2],[306,46,3]].map(([x,y,t],k)=>put(x,y,sheet(34,38)+box(-9,-21,4,8,'#c98f52',1)+box(6,-21,4,8,'#c98f52',1),t)).join('')+
 [[54,104,3],[116,106,-2],[236,98,2],[292,98,-3]].map(([x,y,t])=>put(x,y,sheet(30,34)+box(-8,-19,4,8,'#c98f52',1)+box(5,-19,4,8,'#c98f52',1),t)).join('')+
 box(0,128,350,47,'#7a5a48')+box(0,128,350,6,'#b28a66')+repeat(4,k=>path('#6b4d3d',(30+k*86)+' 142 '+(74+k*86)+' 142 '+(68+k*86)+' 168 '+(24+k*86)+' 168'))+dot(28,158,6,ink)+dot(38,162,3,ink)+dot(330,156,5,ink);
// The cellar: pipes, a wire machine nobody has met, and a ribbon of holes.
const cellar=()=>box(0,0,350,175,'#263a45')+repeat(6,j=>repeat(11,k=>box(k*35-(j%2)*17,j*22,33,20,(j+k)%3?'#2c434f':'#324c59',1)))+
 line('#16242c',12,'0 24H92Q104 24 104 36V128M350 40H262Q250 40 250 52V128')+line('#5f8a8a',7,'0 24H92Q104 24 104 36V128M350 40H262Q250 40 250 52V128')+
 box(0,128,350,47,'#3f4f52')+box(0,128,350,5,'#62787a')+repeat(8,k=>box(k*46-6,142+k%2*12,38,3,'#35444a'))+
 box(126,58,100,70,'#6a3f2c',4)+box(130,62,92,62,'#8f5a3c',3)+box(138,68,46,26,'#1a2630',3)+repeat(3,k=>line(['#7fd6c0','#7fd6c0',gold][k],1.6,'142 '+(74+k*7)+'h'+[30,20,36][k]))+dot(204,80,12,'#16242c')+dot(204,80,9,gold)+put(204,80,box(-1,-8,2,9,brick),38)+repeat(4,k=>dot(144+k*11,108,3.6,k===1?red:cream))+
 box(188,100,26,12,'#16242c',2)+path(ivory,'190 106 212 106 236 138 292 140 292 150 230 148')+repeat(7,k=>dot(216+k*10,116+Math.min(28,k*7),1.5,'#8a6a4a'))+
 dot(176,28,26,'#ffe9a626')+box(175,0,2,16,'#16242c')+path(gold,'166 28 170 16 182 16 186 28')+box(168,27,16,4,light,2)+
 put(54,130,box(-22,-16,44,26,'#8a5a34',2)+line('#6a4226',2,'-22 -3h44M-8 -16v26M8 -16v26'));
// The platform after midnight: two rails, a bench and a light a long way off.
const platform=()=>box(0,0,350,175,'#1e2450')+box(0,60,350,50,'#2c3569')+repeat(18,k=>dot((k*67)%346,(k*23)%56+4,k%4?.9:1.5,ivory))+dot(292,30,15,ivory)+dot(299,26,13,'#1e2450')+
 path('#161b3d','0 100 48 76 92 94 148 66 204 92 262 72 350 98 350 130 0 130')+dot(152,97,14,'#ffe9a633')+dot(152,97,5,light)+
 path('#3b3050','148 102 156 102 300 175 30 175')+repeat(6,k=>path('#6d4a4a',(148-k*k*3)+' '+(104+k*12)+' '+(157+k*k*3.6)+' '+(104+k*12)+' '+(160+k*k*3.8)+' '+(107+k*13)+' '+(146-k*k*3.2)+' '+(107+k*13)))+path('#b9c2e6','150 101 151 101 92 175 86 175')+path('#b9c2e6','154 101 155 101 236 175 229 175')+
 path('#5c4668','210 128 350 112 350 175 262 175')+path('#8a6c8e','210 128 350 112 350 118 214 132')+
 box(300,86,4,40,ink)+box(286,62,34,22,brick,2)+put(303,67,words(24,4,ivory))+box(262,118,50,5,'#a8643a',1)+box(262,108,50,5,'#c27a48',1)+box(266,122,4,12,ink)+box(304,120,4,12,ink)+
 box(34,40,5,96,ink)+path(ink,'24 44 49 44 45 26 28 26')+path(light,'28 42 45 42 42 29 31 29')+dot(36,37,21,'#ffe9a62b')+box(20,134,34,5,ink,1);
export const pressRooms={hall,loft,drying,cellar,platform};

export const pressProps={
 gazette:path('#a07a52','14 12 84 6 92 88 20 95')+path(ivory,'10 10 80 5 87 85 16 91')+path('#e9cf98','80 5 86 8 92 88 87 85')+put(48,0,box(-32,15,62,11,ink),-4)+put(33,52,box(-15,-19,28,28,pink)+path(brick,'-15 9 -4 -8 3 1 8 -5 13 9')+dot(6,-12,3.5,light),-4)+put(66,34,words(24,6,'#8c7056'),-4)+put(51,70,words(58,4,'#8c7056'),-4),
 typecase:path('#3a2430','6 24H94V90H6')+path('#7d5244','6 20H94V86H6')+repeat(12,k=>{const x=11+k%4*20.5,y=25+Math.floor(k/4)*20;return box(x,y,17,17,'#3a2430',1)+(k!==6?sort(x+1,y+4,k%3?cream:gold)+sort(x+8,y+5,k%2?pink:cream):'')})+box(38,84,24,7,gold,3),
 inkpot:path(ink,'20 40Q14 92 24 94H76Q86 92 80 40')+path(iron,'24 42Q20 88 30 90H52V42')+box(28,26,44,16,'#161a30',3)+box(30,26,20,16,steel,3)+box(26,54,48,24,ivory,2)+put(50,60,words(36,3,ink))+line(ink,6,'62 30Q66 12 82 8')+path('#e6ecff','66 26Q64 6 90 2Q84 22 70 30')+line(blue,1.6,'68 28 88 4')+dot(16,88,5,ink)+dot(88,82,3,ink),
 visor:path('#0c3b2c','4 62Q50 92 96 62Q92 78 50 88Q10 80 4 62')+path('#1f8a5c','6 60Q12 34 50 34T94 60Q50 84 6 60')+path('#57c48c','14 58Q20 40 46 38Q30 50 30 66Q20 64 14 58')+path(brick,'14 46Q16 22 50 22T86 46L84 52Q78 34 50 34T16 52')+path(red,'16 44Q20 24 48 24Q26 30 20 48')+put(66,26,box(-3,-20,6,26,gold)+path(ivory,'-3 -20 3 -20 0 -28'),28),
 drum:box(8,40,84,34,'#161a30',16)+box(10,38,80,30,iron,14)+box(14,42,72,8,steel,4)+box(4,46,8,16,gold,2)+box(88,46,8,16,gold,2)+line('#7c4a17',5,'8 54H2V20H98V54H92')+box(40,2,20,22,brick,5)+box(43,4,6,18,red,3)+repeat(3,k=>dot(28+k*22,78+k%2*6,5-k,ink)),
 block:path('#5b3320','14 26 78 26 92 16 92 80 78 92 14 92')+path('#d9a866','14 26H78V92H14')+path('#f0cf92','14 26 28 16 92 16 78 26')+path('#9a6a3c','78 26 92 16 92 80 78 92')+path(ink,'26 36H66V46H37V54H60V63H37V73H66V83H26')+line('#f5dfae',2,'17 29H75'),
 pass:path('#7c4a17','6 34 92 22 96 74 12 88')+path(gold,'4 31 90 19 94 71 9 84')+path(light,'10 36 84 25 87 66 14 78')+put(38,46,box(-20,-4,42,7,brick)+put(0,9,words(40,3,brick)),-8)+put(78,46,repeat(6,k=>box(-1,k*7-20,2,4,'#7c4a17')),-8)+dot(6,57,5,'#3b1a22')+dot(92,46,5,'#3b1a22')+path(red,'82 34 85 40 91 41 87 45 88 51 82 48 77 51 78 45 74 41 80 40'),
 trunk:path('#4a2a22','6 36H94V90H6')+path('#a8643a','6 32H94V86H6')+path('#c98350','9 35H46V83H9')+box(6,50,88,6,'#6a3a26')+box(20,32,8,54,gold)+box(72,32,8,54,gold)+line('#4a2a22',6,'36 32V22Q36 16 42 16H58Q64 16 64 22V32')+box(44,48,12,12,light,2)+dot(50,54,2.5,brick)+put(59,70,sheet(17,18),12)+put(38,71,box(-7,-6,14,12,'#5bb0a6')+path(ivory,'-5 4 0 -4 5 4'),-9)
};
export const pressNames={gazette:'newspaper',typecase:'tray of type',inkpot:'ink pot',visor:'green visor',drum:'ink roller',block:'wooden letter',pass:'train ticket',trunk:'suitcase'};
// Smudge, going along the shelf with her lantern.
export const devil='<svg class="pt-clerk" aria-hidden="true" viewBox="0 0 76 44" xmlns="http://www.w3.org/2000/svg">'+
 dot(57,27,15,'#ffe9a633')+path(ink,'12 41Q5 22 18 13Q20 5 27 10Q39 6 44 18Q50 30 42 40Q36 45 30 41Q22 46 12 41')+line(blue,1.2,'12 41Q5 22 18 13Q20 5 27 10Q39 6 44 18Q50 30 42 40Q36 45 30 41Q22 46 12 41')+
 dot(22,22,5,'#fff')+dot(35,22,5,'#fff')+dot(24,22.5,2.3,ink)+dot(37,22.5,2.3,ink)+line('#fff',1.8,'25 32q4 3 8 0')+line(ink,3.5,'44 24Q50 18 56 21')+
 line(gold,1.5,'52 22q5-7 10 0')+path(light,'52 23 62 23 65 37 49 37')+path('#fff7d0','54 26 60 26 61 34 53 34')+box(48,37,18,3,'#7c4a17',1)+put(20,41,path('#ee4a3a','-5 -2 3 -2 4 3 -5 3'))+'</svg>';
export const pressSets=[
 ['hall','#7c2f4a','gazette drum inkpot','plane'],['hall','#2c5f8c','gazette visor clock','stars'],
 ['drying','#a8422e','gazette umbrella typecase','petals'],['loft','#2f6a5a','visor typecase inkpot','smudge'],
 ['drying','#5a468c','gazette scale books','coins'],['hall','#9a5a22','gazette block mail','plane'],
 ['loft','#8c2f3c','block lantern typecase','smudge'],['drying','#27646e','inkpot gazette umbrella','rain'],
 ['loft','#46508c','typecase postbox block','stars'],['loft','#a8323a','lantern block inkpot','smudge'],
 ['loft','#1f6672','typecase lantern block','smudge'],['drying','#8a3a62','gazette parcel visor','petals'],
 ['drying','#3c6a3a','soup gazette drum','snail'],['hall','#54408a','mail visor pennies','coins'],
 ['hall','#b0542c','gazette umbrella drum','plane'],['hall','#2f4f88','visor drum lantern','smudge'],
 ['cellar','#8a2a34','clock drum lantern','rain'],['cellar','#35706a','block books files','stars'],
 ['loft','#7a4a8c','trunk lantern parcel','petals'],['platform','#a62c2c','pass trunk lantern','smudge']
];
