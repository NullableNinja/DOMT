// Cut-paper scenery for the Night Train’s pop-ups: six views, nine covers, and two
// people on their rounds. Flat facets, no gradients or document ids.
import {path,dot,box,line,put,repeat} from './mail-scenes.mjs';
const gold='#f2ae32',light='#ffdf72',ivory='#fff1c6',cream='#f7e2b0',red='#c42027',brick='#8c1320',ink='#16183a',night='#232a5e',dusk='#3a4a8c',haze='#5f72b8',wood='#7a4630',plank='#9c6040',steel='#8d9ccc',slate='#3c466e';
const stars=(n,w=346,h=60,y0=4)=>repeat(n,k=>dot((k*67)%w,(k*23)%h+y0,k%4?.9:1.5,ivory));
const lampshade=(x,y)=>dot(x,y+8,20,'#ffe9a626')+box(x-1,y-12,2,8,gold)+path(light,(x-9)+' '+(y+6)+' '+(x-5)+' '+(y-5)+' '+(x+5)+' '+(y-5)+' '+(x+9)+' '+(y+6))+box(x-9,y+5,18,2.5,gold,1);
// Hills through a window, in three layers. `drawn` runs from 3 to 0 as the paper runs out.
const hills=(w,h,drawn=3)=>box(0,0,w,h,drawn?night:'#dfe3ee')+(drawn?stars(9,w-4,h*.45,3)+dot(w*.78,h*.24,h*.13,drawn>1?light:ivory):'')+
 path(drawn>2?'#31477f':drawn?'#59648f':'#eceff6','0 '+h*.66+' '+w*.2+' '+h*.42+' '+w*.42+' '+h*.62+' '+w*.68+' '+h*.4+' '+w+' '+h*.6+' '+w+' '+h+' 0 '+h)+
 path(drawn>2?'#2c5a5e':drawn?'#8d97b8':'#f6f7fb','0 '+h*.84+' '+w*.3+' '+h*.64+' '+w*.6+' '+h*.82+' '+w+' '+h*.7+' '+w+' '+h+' 0 '+h)+
 (drawn>1?repeat(3,k=>{const x=w*(.16+k*.3),y=h*(.78-k%2*.06);return box(x-1,y,2,7,wood)+path('#1d4547',(x-6)+' '+(y+2)+' '+x+' '+(y-12)+' '+(x+6)+' '+(y+2))}):'');
const pane=(x,y,w,h,drawn)=>box(x-4,y-4,w+8,h+8,wood,5)+put(x,y,hills(w,h,drawn))+box(x+w/2-1.5,y,3,h,wood)+path(brick,(x-4)+' '+(y-4)+' '+(x+8)+' '+(y-4)+' '+(x+3)+' '+(y+h+2)+' '+(x-4)+' '+(y+h+2))+path(brick,(x+w+4)+' '+(y-4)+' '+(x+w-8)+' '+(y-4)+' '+(x+w-3)+' '+(y+h+2)+' '+(x+w+4)+' '+(y+h+2));
const carpet=()=>box(0,128,350,47,'#54203a')+box(0,128,350,5,gold)+repeat(10,k=>path('#6e2c4c',(k*36)+' 152 '+(k*36+14)+' 141 '+(k*36+28)+' 152 '+(k*36+14)+' 163'));
const panels=()=>box(0,0,350,130,plank)+repeat(8,k=>box(k*46,0,2.5,130,'#85502f'))+box(0,0,350,13,'#4a2a22')+box(0,13,350,3,gold)+box(0,96,350,32,wood)+box(0,94,350,3.5,gold);
// The sleeping car: bunks, curtains and a lamp for each.
const berths=()=>panels()+pane(132,28,86,54,3)+
 [[16,0],[238,1]].map(([x,f])=>box(x,24,96,98,'#4a2a22',4)+box(x+4,28,88,42,ink)+box(x+4,76,88,42,ink)+repeat(2,r=>box(x+4,58+r*48,88,12,cream,3)+box(f?x+64:x+8,50+r*48,24,11,'#fff',4)+path(['#2f6a8c','#8c2f5a'][(r+f)%2],(x+(f?4:34))+' '+(56+r*48)+' '+(x+(f?62:92))+' '+(56+r*48)+' '+(x+(f?62:92))+' '+(70+r*48)+' '+(x+(f?4:34))+' '+(70+r*48)))+path(brick,(x+4)+' 28 '+(x+18)+' 28 '+(x+10)+' 70 '+(x+4)+' 70')+path(brick,(x+92)+' 76 '+(x+78)+' 76 '+(x+86)+' 118 '+(x+92)+' 118')+line(gold,2.5,(x+48)+' 72V122M'+(x+56)+' 72V122')+repeat(4,k=>box(x+48,80+k*11,9,2.5,gold))).join('')+
 lampshade(122,42)+lampshade(228,42)+carpet();
// The dining car: white cloths and a view from every table.
const dining=()=>panels()+pane(22,26,84,50,3)+pane(133,26,84,50,2)+pane(244,26,84,50,1)+lampshade(119,46)+lampshade(231,46)+carpet()+
 [[62],[175],[288]].map(([x],k)=>path('#fffaf0',(x-44)+' 104 '+(x+44)+' 104 '+(x+49)+' 140 '+(x-49)+' 140')+path('#e7d9bd',(x-49)+' 140 '+(x-37)+' 134 '+(x-25)+' 140 '+(x-13)+' 134 '+x+' 140 '+(x+13)+' 134 '+(x+25)+' 140 '+(x+37)+' 134 '+(x+49)+' 140 '+(x+49)+' 143 '+(x-49)+' 143')+box(x-46,101,92,5,'#fff',2)+dot(x-20,101,9,'#cfdcf2')+dot(x-20,100,5.5,'#fff')+(k===1?box(x+8,86,24,3,steel)+repeat(3,j=>box(x+9+j*8,80,5,14,'#c98243',1)):box(x+12,90,12,12,red,2)+box(x+14,85,2,6,'#2c8a5a'))).join('');
// A junction at night: rails that part, a hut with its light on and a hook for the mail.
const junction=()=>box(0,0,350,175,night)+box(0,64,350,50,dusk)+stars(20)+dot(284,30,15,light)+dot(291,26,13,night)+path('#1a2150','0 104 50 78 96 98 150 70 210 96 268 74 350 100 350 132 0 132')+
 box(0,124,350,51,'#2f5a58')+path('#5a4a5c','150 124 162 124 130 175 40 175')+path('#5a4a5c','158 124 170 124 320 175 226 175')+repeat(5,k=>box(128-k*19,132+k*9,38+k*7,3.5,wood))+repeat(5,k=>box(166+k*18,132+k*9,38+k*7,3.5,wood))+
 path(steel,'152 124 154 124 66 175 58 175')+path(steel,'160 124 162 124 116 175 108 175')+path(steel,'160 124 162 124 252 175 244 175')+path(steel,'168 124 170 124 312 175 304 175')+
 box(28,76,54,54,brick)+path('#5a1626','20 78 55 54 90 78')+box(40,88,17,18,light)+box(47.5,88,2,18,brick)+box(62,92,13,38,'#4a1520',2)+dot(48,97,26,'#ffe9a61f')+
 box(292,62,5,72,ink)+path(red,'294 64 326 58 326 68 294 74')+dot(294,82,6,'#4bd08a')+box(226,90,4,44,ink)+line(gold,2.5,'228 92h16q5 0 5 6t-5 5')+box(236,98,16,11,cream,1)+path('#d8b276','236 98 252 98 244 105');
// The cab: one seat, one lever, one cup of tea and a coat on a hook.
const cab=()=>box(0,0,350,175,'#2d3156')+repeat(7,k=>box(k*52,0,2,130,'#252947'))+box(0,0,350,12,ink)+
 box(52,22,100,60,ink,6)+put(57,27,hills(90,50,2))+box(198,22,100,60,ink,6)+put(203,27,hills(90,50,1))+
 box(0,128,350,47,'#4a3550')+box(0,128,350,5,'#6c4f70')+repeat(7,k=>box(k*54-8,142,42,2,'#3b2941'))+
 box(20,92,112,38,slate,4)+[[40,106,13],[74,104,10],[104,108,12]].map(([x,y,r],k)=>dot(x,y,r+2,gold)+dot(x,y,r,ivory)+put(x,y,box(-1,-r+2,2,r-2,red),[-40,25,80][k])).join('')+
 box(168,92,14,38,ink)+box(150,84,50,10,brick,4)+box(154,54,42,32,brick,6)+
 line(steel,5,'226 130 240 88')+dot(241,85,7,red)+box(216,126,22,6,ink,2)+box(268,110,46,5,wood,1)+box(274,115,4,15,wood)+box(304,115,4,15,wood)+path('#fff','282 98 300 98 298 110 284 110')+line('#fff',2.5,'300 101q6 0 5 4t-7 4')+
 box(324,30,18,5,wood,2)+dot(333,38,3,gold)+path('#2b56b8','322 46 333 40 344 46 348 104 318 104')+path('#1d3f8c','333 42 335 104 348 104 344 46')+dot(330,62,1.8,light)+dot(330,76,1.8,light)+dot(330,90,1.8,light)+box(320,80,8,10,'#1d3f8c',1);
// Inside the tunnel, with a tick of blue chalk.
const tunnel=()=>box(0,0,350,175,'#15132c')+repeat(6,j=>repeat(9,k=>box(k*44-(j%2)*22,j*21,41,18,(j*3+k)%4?'#211e40':'#28254c',2)))+
 path('#0b0a1a','104 130V74Q104 24 175 24T246 74V130')+path('#3a3566','96 130V74Q96 16 175 16T254 74V130H246V74Q246 24 175 24T104 74V130')+repeat(9,k=>put(175,76,box(-5,-66,10,9,'#4b4580',1),k*22.5-90))+
 dot(175,86,30,'#ffe9a61a')+dot(175,86,13,'#ffe9a640')+dot(175,86,5,light)+
 box(0,128,350,47,'#2a2442')+path('#3c3458','150 128 200 128 268 175 82 175')+repeat(4,k=>box(140-k*16,133+k*11,70+k*32,4,wood))+path(steel,'162 128 165 128 126 175 117 175')+path(steel,'185 128 188 128 233 175 224 175')+
 line('#6fb2ff',5,'34 74 46 88 72 52')+line('#6fb2ff',4,'286 92h28M304 82l11 10-11 10')+repeat(5,k=>dot(20+k*78,146+k%2*13,3.5,'#3c3458'));
// The valley at the end of the line. Nobody has drawn it in, and the wheel is still.
const valley=()=>box(0,0,350,175,'#dfe5f2')+dot(284,32,17,'#fff7df')+path('#cfd7ea','0 88 60 52 118 84 190 44 262 82 350 54 350 130 0 130')+path('#eef1f8','0 112 90 84 180 108 268 86 350 106 350 140 0 140')+
 box(190,66,96,66,'#b9a48e')+path('#7d6a6c','180 70 238 38 296 70')+repeat(3,k=>box(204+k*26,82,14,18,'#5e6a88',1))+box(228,108,20,24,'#6b4a3c',2)+box(262,36,12,24,'#a08c7c')+
 dot(150,88,45,'#6b4a3c')+dot(150,88,38,'#dfe5f2')+repeat(8,k=>put(150,88,box(-2.5,-45,5,90,'#8a6450')+box(-9,-50,18,9,'#6b4a3c',1)+box(-9,41,18,9,'#6b4a3c',1),k*22.5))+dot(150,88,10,'#6b4a3c')+dot(150,88,4,gold)+
 box(0,128,350,47,'#f7f8fc')+box(0,128,350,4,'#c4cde2')+path('#c9b7a8','0 138 128 138 128 146 0 146')+repeat(5,k=>box(8+k*25,146,5,18,'#a08c7c'))+box(112,120,5,22,ink)+box(102,110,26,12,'#2b56b8',2)+box(106,115,18,2,'#fff')+line('#c4cde2',2,'150 152q20 -6 40 0t40 0 40 0 40 0');
export const trainRooms={berths,dining,junction,cab,tunnel,valley};

export const trainProps={
 berthlamp:box(44,46,12,34,gold,2)+box(28,78,44,10,'#7c4a17',4)+box(32,80,36,3,light,2)+path('#b8442f','18 50 34 12 66 12 82 50')+path('#e8684a','18 50 34 12 46 12 38 50')+box(16,47,68,6,gold,3)+dot(50,56,5,light)+line(gold,2,'68 53V68')+dot(68,70,3,light),
 toastrack:path('#8d9ccc','10 72H90V80H10')+box(6,78,88,8,slate,4)+repeat(4,k=>path('#7a4a22',(14+k*20)+' 74V38Q'+(13+k*20)+' 26 '+(22+k*20)+' 27Q'+(32+k*20)+' 26 '+(30+k*20)+' 38V74')+path('#e5a75a',(16+k*20)+' 74V40Q'+(16+k*20)+' 30 '+(22+k*20)+' 30Q'+(29+k*20)+' 30 '+(28+k*20)+' 40V74')+dot(22+k*20,46,2,'#c98243')+dot(21+k*20,58,1.5,'#c98243'))+line(steel,3,'12 74V54M32 74V54M52 74V54M72 74V54M90 74V54'),
 cap:path('#14204a','8 66Q50 82 92 66Q90 80 50 86Q10 80 8 66')+path('#2b56b8','10 60Q6 28 50 24Q94 28 90 60Q50 72 10 60')+path('#4a78da','14 54Q12 34 42 28Q26 40 26 60Q18 58 14 54')+path(ink,'10 58Q50 72 90 58V67Q50 80 10 67')+line(gold,3,'12 64Q50 77 88 64')+dot(50,48,9,gold)+path(ivory,'45 52V44L50 49 55 44V52'),
 timetable:path('#5b3320','10 8H92V94H10')+path('#8a5638','7 5H89V91H7')+box(13,11,70,74,ivory)+box(17,15,62,9,night)+put(48,18,box(-20,0,40,3,ivory))+repeat(5,k=>dot(22,32+k*10,2.5,k%2?red:'#2b56b8')+box(28,30+k*10,[26,20,30,22,16][k],3,'#a58a6a')+(k===3?'':box(64,30+k*10,13,3,'#7c5f46')))+box(62,27,1.5,54,'#d8bd90'),
 coat:box(38,2,24,6,wood,3)+dot(50,11,4,gold)+path('#14204a','22 26 50 12 78 26 90 92 10 92')+path('#2b56b8','18 24 48 10 76 24 86 90 6 90')+path('#1d3f8c','48 12 50 90 86 90 76 24')+path('#4a78da','18 24 34 16 26 90 6 90')+path('#14204a','34 17 48 32 62 17 48 11')+repeat(3,k=>dot(42,44+k*14,2.6,light))+box(58,56,18,16,'#14204a',2)+path('#e5a75a','61 58 64 49 74 50 73 58')+box(20,34,19,13,ivory,1)+put(29,38,box(-7,0,14,1.8,'#a58a6a')+box(-7,4,9,1.8,'#a58a6a')),
 signal:box(44,10,9,84,ink,2)+box(30,88,38,7,slate,3)+path(red,'48 12 94 4 94 20 48 28')+path('#fff','78 7 86 5.500 86 21.500 78 23')+dot(48,46,14,ink)+dot(48,46,9.500,'#4bd08a')+dot(45,43,3,'#d6ffe6')+dot(48,70,10,ink)+dot(48,70,6.500,'#5a2230')+dot(48,20,4,gold),
 pillow:path('#8d9ccc','8 42Q6 30 20 34Q50 26 80 34Q96 30 92 44Q96 60 92 74Q94 88 80 84Q50 92 20 84Q4 88 8 72Q4 58 8 42')+path('#f5f7ff','8 38Q6 27 20 31Q50 23 80 31Q95 27 91 41Q95 56 91 69Q94 83 80 79Q50 87 20 79Q4 83 8 68Q4 54 8 38')+path('#dbe2f7','20 74Q50 66 80 74Q50 82 20 74')+line('#b9c5ea',2,'18 40Q30 46 28 56M82 40Q72 46 72 54')+path('#2b56b8','57 46a11 11 0 1 0 7 16A11 11 0 0 1 57 46'),
 bell:line('#7c4a17',5,'50 2V20')+path('#7c4a17','22 72Q28 62 28 44Q28 20 50 20T72 44Q72 62 80 72')+path(gold,'18 70Q26 60 26 42Q26 17 50 17T74 42Q74 60 82 70')+path(light,'25 66Q33 56 33 40Q34 24 46 20Q27 20 27 42Q27 58 21 68')+box(15,68,70,8,'#d8912a',4)+dot(50,82,7,brick)+dot(48,80,2.500,red),
 envelopes:path('#c9a06a','12 30H84V82H12')+put(50,54,box(-38,-22,70,44,'#e4c48e',2),-8)+put(50,50,box(-36,-22,70,44,ivory,2)+path('#e9cf98','-36 -22 34 -22 -1 8')+line('#c9a06a',1.500,'-36 -22 -1 8 34 -22')+dot(-1,6,6,'#2b56b8')+line('#fff',2,'-4 6 -2 8.500 2.500 3'),4)
};
export const trainNames={berthlamp:'bedside lamp',toastrack:'toast rack',cap:'driver’s cap',timetable:'timetable',coat:'big blue coat',signal:'signal',pillow:'pillow',bell:'driver’s bell',envelopes:'bundle of letters'};
const walker=body=>'<svg class="pt-clerk" aria-hidden="true" viewBox="0 0 76 44" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>';
// The conductor, going along the train with his ticket clipper.
export const mole=walker(path('#3b3552','14 42Q8 20 26 14Q44 8 50 24Q54 36 50 42')+path('#2b56b8','16 42Q14 30 24 27H46Q52 34 50 42')+dot(33,33,1.5,light)+dot(33,38,1.5,light)+path('#e58a8f','49 19Q58 19 59 23Q56 28 48 26')+line('#2a2440',1.6,'40 19q3 2 6 0')+path(ink,'20 15Q34 2 47 12L46 16Q34 10 21 19')+box(26,4,17,8,'#2b56b8',2)+box(25,10,20,3,gold)+path('#e58a8f','50 31 58 29 57 35 51 36')+line(steel,3,'57 32 67 27M57 32 67 36')+box(66,28,8,8,cream,1));
// Mr. Puffin, still running.
export const puffin=walker(path('#1d1f3c','20 30Q14 10 32 7Q48 5 48 22Q48 36 34 37Q24 38 20 30')+path('#fff','30 34Q24 24 33 20Q45 18 45 26Q44 35 34 36')+dot(38,14,7,'#fff')+dot(40,13,2,ink)+path('#ee6a2a','44 10Q60 11 62 18Q54 24 44 20')+path(light,'44 10 49 10.500 49 20.500 44 20')+path('#1d1f3c','22 20 6 12 10 22 22 28')+line('#ee6a2a',3.5,'30 36 22 42 16 40M38 35 48 40 54 37')+repeat(3,k=>line('#ffffffa0',1.8,(2+k*3)+' '+(28+k*5)+'h8')));
export const trainSets=[
 ['berths','#2c3f8c','berthlamp pillow clock','mole'],['berths','#7c2f4a','timetable books berthlamp','stars'],
 ['dining','#2f6a5a','toastrack bell parcel','plane'],['berths','#54408a','pillow envelopes berthlamp','mole'],
 ['dining','#a8422e','toastrack cap soup','petals'],['junction','#1f6672','signal envelopes lantern','stars'],
 ['junction','#8a3a62','signal pillow mail','plane'],['junction','#3c6a3a','signal books berthlamp','snail'],
 ['dining','#b0542c','envelopes bell toastrack','coins'],['cab','#8c2f3c','coat bell clock','stars'],
 ['cab','#2f4f88','timetable toastrack cap','petals'],['junction','#9a5a22','timetable clock umbrella','coins'],
 ['junction','#5a468c','coat cap signal','puffin'],['berths','#27646e','envelopes books timetable','stars'],
 ['cab','#7a3030','bell coat signal','puffin'],['tunnel','#46508c','lantern pillow envelopes','mole'],
 ['tunnel','#8a2a34','lantern parcel toastrack','stars'],['tunnel','#35706a','envelopes berthlamp cap','petals'],
 ['tunnel','#7a4a8c','coat lantern signal','puffin'],['valley','#a62c2c','coat envelopes cap','puffin']
];
