// Cut-paper scenery for the Mill’s pop-ups: five places, eight covers and a duck.
// Flat facets, no gradients or document ids.
import {STORY_ART} from './story-art.mjs';
import {path,dot,box,line,put,repeat} from './mail-scenes.mjs';
const gold='#f2ae32',light='#ffdf72',ivory='#fff1c6',cream='#f7e2b0',pulp='#f6ead0',red='#d3222b',brick='#8c1320',blue='#2f6fd0',dark='#23382f',moss='#3f6b4a',leaf='#5f9460',wet='#2c8fb8',pale='#a9dcec',wood='#8a5a34',plank='#b57c48';
const wheel=(r,turn=0)=>put(0,0,dot(0,0,r,dark)+dot(0,0,r*.9,plank)+dot(0,0,r*.72,dark)+dot(0,0,r*.64,'#c9dcc2')+repeat(8,k=>put(0,0,box(-r*.05,-r*1.1,r*.1,r*1.1,wood)+box(-r*.16,-r*1.14,r*.32,r*.16,plank),k*45))+dot(0,0,r*.16,dark)+dot(0,0,r*.08,gold),turn);
const mist=(y,a='#e9f3e6')=>path(a+'66','0 '+y+' 60 '+(y-7)+' 130 '+(y+2)+' 210 '+(y-8)+' 290 '+(y+1)+' 350 '+(y-6)+' 350 '+(y+14)+' 0 '+(y+14));
const hills=(a,b)=>path(a,'0 84 54 52 112 78 178 40 246 74 300 50 350 72 350 175 0 175')+path(b,'0 110 70 88 150 108 236 84 350 106 350 175 0 175');
const note=(x,y,turn=0,mark=red)=>put(x,y,box(-9,-6,18,12,ivory)+box(-7,-3.500,10,1.500,'#a58a6a')+box(-7,-.5,13,1.500,'#a58a6a')+dot(6.500,3.500,1.700,mark),turn);
// The mill from the lane: a stone house, a great wheel and a shoelace of river.
const millyard=()=>box(0,0,350,175,'#b9d8c2')+box(0,0,350,40,'#d6e8d2')+hills('#8db58c',leaf)+mist(86)+
 box(74,44,120,92,'#d9c9a4')+repeat(5,j=>repeat(6,k=>box(76+k*20-(j%2)*4,48+j*17,17,14,(j+k)%3?'#cdbb92':'#e5d8b6',2)))+path('#7a3f34','62 48 134 10 206 48')+path('#99513f','72 46 134 15 134 46')+box(100,92,24,44,dark,2)+box(103,95,18,41,wood)+box(146,66,26,24,dark,2)+box(149,69,20,18,light)+box(158,69,2,18,dark)+
 put(248,92,wheel(48))+path(moss,'0 138 120 132 230 142 350 134 350 175 0 175')+path(wet,'196 142 214 142 236 158 222 175 206 175 216 159')+line(pale,1.500,'205 143 226 158 214 175')+repeat(9,k=>path(leaf,(12+k*41)+' 150 '+(15+k*41)+' 138 '+(18+k*41)+' 150'));
// The vat room: steam, a copper lamp and a great tub of porridge.
const vats=()=>box(0,0,350,175,'#3d5a4c')+repeat(7,k=>box(k*52,0,26,130,'#44644f'))+box(0,0,350,12,dark)+
 [70,280].map(x=>box(x-.8,0,1.600,26,dark)+path('#ffe9a62b',(x-8)+' 32 '+(x+8)+' 32 '+(x+42)+' 130 '+(x-42)+' 130')+path('#b5652e',(x-13)+' 34 '+(x-5)+' 23 '+(x+5)+' 23 '+(x+13)+' 34')+dot(x,35,4,light)).join('')+
 path(dark,'96 62 254 62 242 132 108 132')+path(plank,'100 66 250 66 239 130 111 130')+repeat(5,k=>box(122+k*26,66,3,64,wood))+box(98,82,154,6,dark)+box(102,112,146,6,dark)+path(pulp,'92 66Q104 50 124 60Q142 44 166 58Q190 42 210 58Q234 48 258 66')+repeat(4,k=>dot(122+k*34,60+k%2*4,4,'#fffaf0'))+
 repeat(3,k=>path('#fff8',(140+k*34)+' 48q-10-12 0-20t0-20q12 10 2 20t4 20'))+box(0,128,350,47,'#5d4a38')+box(0,128,350,6,'#8b7050')+repeat(8,k=>box(k*48-8,140,38,2,'#4b3b2c'))+path(pulp,'262 140 300 136 318 144 284 150');
// The gatehouse: one long desk, a lamp at one end and a window at the other.
const gatehouse=()=>box(0,0,350,175,'#6c8a6a')+repeat(12,k=>box(k*30,0,2,130,'#64805f'))+box(0,0,350,11,dark)+
 box(206,20,108,76,dark,3)+box(210,24,100,68,'#c8e4d6')+path(leaf,'210 78 240 62 276 74 310 60 310 92 210 92')+put(284,62,wheel(15))+box(258,24,3,68,dark)+box(210,56,100,3,dark)+box(200,94,120,6,plank)+
 box(44,24,92,60,wood,2)+box(48,28,84,52,ivory)+repeat(5,j=>repeat(8,k=>box(52+k*9.600,31+j*9.400,8.600,8.400,(j*3+k*5)%7===0?dark:(j+k)%4===1?'#f5b9b2':(j+k)%4===3?'#b9cdf5':'#fff')))+
 box(24,106,302,10,plank,2)+box(24,114,302,4,wood)+box(34,118,10,57,wood)+box(306,118,10,57,wood)+line(red,1.500,'174 106V116')+line(blue,1.500,'178 106V108M178 110V112M178 114V116')+
 box(58,84,4,22,dark)+path('#b5652e','44 84 76 84 68 70 52 70')+path('#ffe9a63a','44 84 76 84 104 106 20 106')+put(128,101,box(-16,-3,32,6,ivory)+line(red,2.500,'-6 -5 12 -9'))+put(232,101,box(-16,-3,32,6,ivory)+line(blue,2.500,'-6 -5 12 -9'))+
 path('#a8643a','286 94 304 94 301 106 289 106')+path(leaf,'295 94Q282 84 286 74Q295 80 295 94Q296 78 306 76Q308 88 295 94')+box(0,160,350,15,'#4b5d48');
// The dam: sheets and sheets and sheets, each one with a small red mark.
const dam=()=>box(0,0,350,175,'#a9cbb9')+path('#82a884','0 20 62 8 84 60 84 175 0 175')+path('#82a884','350 14 292 4 264 60 264 175 350 175')+path(moss,'0 40 40 30 76 80 84 175 0 175')+path(moss,'350 36 312 26 272 80 264 175 350 175')+
 box(60,24,232,112,cream)+repeat(8,j=>repeat(13,k=>note(70+k*18-(j%2)*8,32+j*13,(k*7+j*5)%9-4)))+box(66,20,220,7,wet)+line(pale,2,'66 21H286')+path(wet,'176 70 182 70 186 136 172 136')+line(pale,1.500,'179 72V134')+
 path(moss,'0 134 120 138 230 132 350 138 350 175 0 175')+path(wet,'168 136 190 136 206 150 190 175 160 175 176 152')+line('#7a5636',4,'96 150 128 34M112 154 144 36')+repeat(7,k=>box(101+k*4.300,136-k*15,16,3,plank));
// The river coming down with a hundred years of pages on it.
const river=()=>box(0,0,350,175,'#ffe2a8')+box(0,0,350,34,'#ffd08a')+dot(96,58,24,'#fff0b8')+hills('#a8c68d','#6fa469')+put(290,86,wheel(40,20))+
 path(wet,'108 66 150 66 206 104 350 128 350 175 0 175 0 142 96 112')+path('#4bb0d6','120 68 142 68 190 108 330 138 330 158 120 158 60 140 122 112')+line(pale,2,'132 70 168 108 300 142M118 84 116 112 40 150M180 128 260 156M70 160 150 168')+
 [[130,84,-20],[152,104,14],[112,124,-8],[176,132,20],[226,140,-12],[70,148,10],[140,154,-18],[274,160,8],[206,166,-6],[318,148,16],[28,164,-14]].map(a=>note(...a,'#3aa05f')).join('')+mist(70,'#fff6dc')+repeat(5,k=>path('#3f6b4a',(6+k*7)+' 142 '+(8+k*7)+' '+(118+k%3*6)+' '+(11+k*7)+' 142'));
export const millRooms={millyard,vats,gatehouse,dam,river};

export const millProps={
 ladle:path(dark,'8 50Q12 92 46 92T84 50')+path('#b5652e','6 46Q10 88 46 88T86 46')+path('#e09a58','10 48Q16 76 36 84Q24 68 24 48')+'<ellipse cx="46" cy="47" rx="40" ry="13" fill="#23382f"/><ellipse cx="46" cy="46" rx="36" ry="10" fill="#f6ead0"/>'+dot(34,45,4,'#fffaf0')+dot(56,48,5,'#fffaf0')+path(wood,'74 44 88 4 97 7 84 48')+path(plank,'76 44 88 6 92 7 80 46')+dot(92,8,3,dark),
 bucket:line(dark,4,'14 34Q50 -14 86 34')+path('#4a6a72','10 32H90L80 94H20')+path('#7fa3aa','14 32H86L77 90H23')+path('#a8c6ca','18 32H38L40 90H25')+box(12,46,76,6,'#4a6a72')+box(18,74,64,6,'#4a6a72')+'<ellipse cx="50" cy="32" rx="40" ry="10" fill="#4a6a72"/><ellipse cx="50" cy="32" rx="35" ry="7" fill="#2c8fb8"/>'+line(pale,2,'28 32q8-4 16 0t16 0')+path(leaf,'60 30Q58 18 68 16Q80 18 76 30')+dot(64,18,4,ivory)+dot(74,18,4,ivory)+dot(64,18,1.700,dark)+dot(74,18,1.700,dark),
 ream:repeat(9,k=>put(50,86-k*8,box(-40,-4,80,7,k%2?cream:ivory)+box(-40,1.500,80,1.500,'#d0b483'),[1,-2,2,0,-1,3,-2,1,0][k]))+put(50,18,path(ivory,'-38 -4 30 -12 40 2 -30 9')+box(-16,-6,30,2,'#a58a6a')+box(-14,-2,36,2,'#a58a6a')+dot(26,1,3,red))+box(42,22,12,68,blue)+box(44,22,4,68,'#6fa0ee'),
 wellies:path(dark,'12 10H42V62Q58 64 60 88H10')+path('#2f7a5a','15 13H39V66Q54 68 56 84H14')+path('#4fa57c','17 13H25V80H17')+box(12,10,30,9,dark)+box(15,12,24,5,light)+path(dark,'48 6H80V60Q94 64 94 90H44')+path('#2f7a5a','52 10H76V64Q89 68 90 86H48')+path('#4fa57c','54 10H62V82H54')+box(48,6,32,9,dark)+box(52,8,24,5,light)+box(10,86,50,7,brick)+box(44,88,50,7,brick)+dot(70,92,3,pale),
 puzzle:box(6,8,88,84,dark,4)+box(10,12,80,76,ivory)+repeat(6,j=>repeat(6,k=>box(14+k*12,16+j*12,11,11,(j*2+k*3)%7===0?dark:'#fffdf4')))+path(red,'17 19 24 26 22 28 15 21')+path(red,'31 19 36 19 36 21 31 21')+line(blue,2,'64 78 68 84 74 74')+put(80,22,box(-4,-20,8,44,red)+path(ivory,'-4 24 4 24 0 34')+box(-4,-20,8,6,'#f2a0a8'),38)+put(20,80,box(-4,-20,8,44,blue)+path(ivory,'-4 24 4 24 0 34')+box(-4,-20,8,6,'#f2a0a8'),-140),
 duckling:path('#e08a2a','40 84 52 84 54 95 36 95')+path('#d99c22','14 50Q10 88 50 88T92 52Q76 60 66 46')+path(gold,'16 48Q14 82 50 84T88 54Q72 60 62 44')+dot(40,30,24,'#d99c22')+dot(40,29,22,'#ffcf4a')+path('#ffe48a','22 24Q28 10 44 10Q32 18 30 32')+path('#e0662a','14 30 0 36 14 42 22 38')+dot(32,26,4,dark)+dot(33,25,1.300,'#fff')+path('#f0b93a','44 58Q60 50 74 60Q64 76 46 72')+path(blue,'24 50Q42 58 60 46L62 53Q42 66 24 57')+path(blue,'54 50 70 58 62 66'),
 kettle:line(dark,5,'26 28Q50 -8 76 28')+path(dark,'20 34H80L90 86H10')+path('#b5652e','24 36H76L86 82H14')+path('#e09a58','28 36H42L36 82H18')+path(dark,'82 50 100 34 100 46 88 68')+path('#b5652e','83 54 97 40 97 44 87 64')+box(18,28,64,9,dark,3)+box(22,30,56,5,gold,2)+dot(50,24,6,dark)+dot(50,24,4,gold)+box(10,84,80,8,dark,3),
 yesstamp:path(dark,'34 6H66L62 44H38')+path(wood,'37 9H63L59 44H41')+path(plank,'40 9H48L47 44H43')+dot(50,10,16,dark)+dot(50,10,13,plank)+dot(45,6,4,'#d9a870')+box(10,44,80,24,dark,4)+box(14,47,72,17,blue,2)+box(14,47,72,5,'#6fa0ee',2)+put(50,82,box(-36,-9,72,19,ivory)+line(blue,3.500,'-22 -4 -17 1 -12 -4M-17 1V6M2 -4H-5V6H2M-5 1H0M19 -4H11V1H19V6H11'))
};
export const millNames={ladle:'big ladle',bucket:'bucket with a frog in it',ream:'stack of new paper',wellies:'wellingtons',puzzle:'crossword',duckling:'duck',kettle:'copper kettle',yesstamp:'blue stamp'};
// A duck in a small gray mitten, on her way to the front of the line.
export const duck='<svg class="pt-clerk" aria-hidden="true" viewBox="0 0 76 44" xmlns="http://www.w3.org/2000/svg">'+
 path('#e0662a','28 38 36 38 38 43 26 43')+path(dark,'8 20Q4 40 32 40T56 20Q58 6 44 5Q32 5 34 19Q20 24 8 20')+path('#fffaf0','11 22Q9 37 32 37T53 20Q55 9 44 8Q36 8 37 21Q22 27 11 22')+path('#e6dcc0','18 26Q28 24 36 28Q30 35 20 33')+path('#e0662a','54 13 66 16 54 20')+dot(47,13,1.900,dark)+path('#8d939c','30 20Q42 26 54 20L54 25Q42 31 29 25')+path(wet,'0 39Q12 35 24 39T48 39T76 38V44H0')+line(pale,1.300,'4 41q8-3 16 0t16 0t16 0')+'</svg>';
// Blueline stands in the chapters that mention her. Poses: 1 waiting, 2 holding a blank
// sheet, 3 marking, 4 surprised, 5 smiling, 6 asleep. Chapter numbers count from 501.
const poses={502:2,505:2,506:3,507:1,509:5,512:1,513:4,515:3,516:3,518:6,525:1,527:3,529:5,530:1,532:5,536:3,539:5,540:3,543:5,551:4,552:1,554:5,559:5,562:3,569:4,572:1,582:5,592:1,599:2};
const address=pose=>'story-blueline-'+pose+'.webp?v='+STORY_ART.blueline[pose-1];
// `left` moves her to the other gap, when Pip’s tail shows in her own.
export const blueline=(chapter,left=false)=>{
 const k=poses[chapter];
 return k?'<i class="mill-blueline'+(k===6?' asleep':left?' left':'')+'" style="background-image:url('+address(k)+')"></i>':'';
};
export const millSets=[
 ['millyard','#2f6a5a','wellies clock bucket','rain'],['gatehouse','#3f6fae','puzzle kettle files','plane'],
 ['millyard','#a8642e','ladle bucket duckling','duck'],['gatehouse','#8a3a52','yesstamp till ream','coins'],
 ['millyard','#46688c','bucket kettle wellies','rain'],['vats','#9a5a2e','ladle ream books','snow'],
 ['vats','#6a4a8c','ladle kettle parcel','stars'],['gatehouse','#b0482e','puzzle mail yesstamp','plane'],
 ['millyard','#1f6672','wellies lantern soup','duck'],['dam','#7a2f3a','ream mail files','rain'],
 ['dam','#35706a','yesstamp ream wellies','plane'],['dam','#4a4a8c','lantern files yesstamp','stars'],
 ['dam','#a8422e','puzzle ream umbrella','petals'],['dam','#5a7a3a','mail yesstamp books','plane'],
 ['vats','#586a7a','kettle lantern ladle','snow'],['dam','#8c2f3c','bucket umbrella ream','rain'],
 ['dam','#54408a','yesstamp soup duckling','duck'],['dam','#27646e','lantern puzzle mail','stars'],
 ['river','#9a3a2c','boat bucket yesstamp','duck'],['river','#2f7a5a','puzzle ladle boat','petals']
];
