// Portable inline cutouts. Each animated group gets its own coordinate space.
// No IDs, paint servers or external symbols, so any number can share a page.
import {INK,LINE} from './outline.mjs';
const svg=(cls,w,h,art,pad=0)=>'<svg class="'+cls+'" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="'+[-pad,-pad,w+2*pad,h+2*pad].join(' ')+'" aria-hidden="true" focusable="false" pointer-events="none">'+art+'</svg>';
const g=(cls,body)=>'<g class="'+cls+'">'+body+'</g>';
const place=(transform,body)=>'<g transform="'+transform+'">'+body+'</g>';
const sheet=(fill,d)=>'<path fill="'+fill+'" d="M'+d+'Z"/>';
const layers=(...cuts)=>cuts.map(([color,d])=>sheet(color,d)).join('');
const spot=(x,y,r,color)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'"/>';
const oval=(x,y,rx,ry,color)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+color+'"/>';
const gold='#ffbb28',lemon='#ffe468',glint='#fff9cd',bronze='#bd5915',edge='#62301f',ink='#281c32',cranberry='#851938';
const star='16 4.5 19.2 11 26.6 12.1 21.2 17.3 22.6 24.7 16 21.2 9.4 24.7 10.8 17.3 5.4 12.1 12.8 11';
const disk='9 1.3 22 1.3 30 9 30 21 22 29 10 29 2 21 2 9';
const coin=svg('pay-coin',32,32,'<path d="M9 .5H22.5L31 8.700V23.300L22.800 31.500H9.200L1 23.300V8.700Z" fill="'+INK+'" stroke="'+INK+'" stroke-width="'+LINE+'" stroke-linejoin="round"/>'+layers(
 [bronze,'2 16H30V23L22 30.6H10L2 23'],
 [lemon,disk],[gold,'2 21 22 1.3 30 9V21L22 29H10'],
 ['#fc9123','30 9 30 21 22 29H10L20 25 26 19'],
 [glint,'2 9 9 1.3H22L10 4 5 10 2 21'],
 ['#8e391c',star]
)+place('translate(16 15.4) scale(.76) translate(-16 -15.4)',layers(
 [glint,star],[gold,'16 4.5 19.2 11 26.6 12.1 16 16 9.4 24.7 10.8 17.3 5.4 12.1 16 16'],
 ['#fff6a0','16 16 26.6 12.1 21.2 17.3 22.6 24.7 16 21.2']
)),LINE/2);
// A much smaller set of cuts for the coins spilling over the drawer.
const looseCoin=layers([edge,'5 0H14L19 5V14L14 19H5L0 14V5'],
 [gold,'5 1H14L18 5V13L14 17H5L1 13V5'],[glint,'1 5 5 1H14L6 3 1 11'],
 ['#eb7b12','5 17 14 15 18 8V13L14 17'],[bronze,'9.5 3 11.2 7 15.8 7.2 12.4 10 13.5 14.7 9.5 12.3 5.5 14.7 6.6 10 3.2 7.2 7.8 7'],
 [lemon,'9.5 4.5 9.5 9.7 5 8 8.5 8 9.5 4.5M9.5 9.7 14 8 11.4 10 12.1 13.2']);
const token=(x,y,deg,scale=1)=>place('translate('+x+' '+y+') rotate('+deg+') scale('+scale+') translate(-9.5 -9.5)',looseCoin);
const flash=(x,y,r)=>place('translate('+x+' '+y+') scale('+r+')',layers(
 [gold,'0 -1 .25 -.25 1 0 .25 .25 0 1 -.25 .25 -1 0 -.25 -.25'],
 [glint,'0 -1 0 0 -1 0 -.25 -.25M0 0 1 0 .25 .25 0 1']));
const pile=(x,y,h,scale=1)=>place('translate('+x+' '+y+') scale('+scale+')',
 Array.from({length:h},(_,i)=>place('translate('+(i%2?-1:0)+' '+(-4*i)+')',layers(
 [edge,'-10 -4H10V0Q9 4 0 4T-10 0'],
 ['#e27510','-9 -4H9V0Q8 3 0 3T-9 0'],
 [gold,'-8 -3H-1V3L-8 1'],[glint,'-6 -3H-4V2H-6'])+oval(0,-3,9,3,lemon)+oval(1,-3,6.5,1.8,gold))).join(''));
const receipt=g('till-receipt',layers(
 [ink,'25 14Q30 6 49 9L70 12Q84 14 77 33L71 59 40 55 48 27 18 26'],
 ['#f6b764','20 24 28 13Q31 8 42 14L57 20 52 26'],
 ['#fff0c4','34 10 65 13Q78 14 72 32L67 56 41 53 46 31Q53 9 34 10'],
 ['#e7aa5d','34 10Q48 10 47 24L45 35 39 47 31 42 25 46 19 41 12 44 9 40 17 24Q22 9 34 10'],
 ['#fff5d1','34 10Q44 10 45 19L42 29 37 43 31 39 25 43 19 38 12 41 19 22Q24 10 34 10'],
 ['#fffef0','34 10Q26 10 22 26L12 41 19 22Q24 10 34 10'],
 ['#bd856a','26 18 41 19 40 21 25 20M24 23 31 23.5 30 25.5 23 25M33 23.5 40 24 39 26 32 25.5M22 28 37 29 36 31 21 30'],
 ['#d74d40','25 33 36 34 35 37 24 36']
));
// The back wheel sits on a folded metal arm behind the keyboard.
const handle=layers([ink,'139 60 151 56 154 37 161 35 161 60 140 70'],[bronze,'141 61 154 56 155 36 159 36 158 59 141 67'],[lemon,'142 61 154 56 155 37H157L156 58 142 64'])+
 layers([ink,'151 27 168 28 171 31 170 40 165 43 150 41 147 37 148 30'],
 [cranberry,'152 29 167 30 169 32 168 39 165 41 151 39 149 36 150 31'],
 ['#fa423b','152 29 166 30 163 37 149 35 150 31'],['#ff9d62','152 29 166 30 164 32 150 31'])+
 oval(165,35,4,5,'#a02236')+oval(165,34,2,3.5,'#fe6955');
const housing=layers(
 [ink,'35 72 46 49 48 40 74 29 126 33Q142 33 145 52L155 62 157 95 122 118 30 109 29 78'],
 [cranberry,'35 73 46 51 49 41 113 43 138 38 144 56 154 63 155 94 122 115 32 107 31 78'],
 ['#fa433e','47 51 50 42 106 44 120 58 126 81 32 74'],
 ['#f57448','47 50 50 41 111 44 118 59'],
 ['#b1233b','120 53 137 38 145 55 154 64 126 81 115 56'],
 ['#f7463a','121 54 139 41 143 53 149 62 128 73'],
 ['#ff8451','121 54 139 41 144 55 127 64'],
 ['#a32835','128 76 154 63 155 93 122 112'],
 [ink,'31 83 124 92 155 74 156 78 123 98 31 89'],
 [bronze,'31 82 124 91 155 73 155 77 123 96 31 87'],
 [lemon,'31 82 124 91 155 73 124 94 31 85'],
 [ink,'31 97 124 105 155 88 158 92 158 101 122 122 29 112 28 104'],
 [bronze,'32 99 125 107 155 90 156 94 156 99 122 119 31 110 30 105'],
 [gold,'31 102 124 110 156 92 156 95 123 115 30 107'],
 [glint,'30 102 124 110 122 112 30 104'])+
 place('matrix(1 -.61 0 1 132 94)',Array.from({length:18},(_,i)=>
  spot((i%6)*3.5+Math.floor(i/6)%2*1.75,Math.floor(i/6)*2.65,1.1-Math.floor(i/6)*.25,'#781a36')).join(''));
const dial=layers(
 [ink,'49 49 51 28Q52 21 66 21L78 20Q92 7 105 12L125 15Q132 16 134 23L137 44 115 57'],
 [bronze,'51 47 54 27 81 20 94 13 125 17Q131 19 132 26L135 43 115 54'],
 [gold,'52 36 55 25 78 22Q91 10 106 14L126 17 112 28 95 37'],
 [glint,'59 25 77 22Q92 10 106 14L126 17 101 16 89 21 81 26'],
 [cranberry,'51 48 54 28Q55 23 67 24Q85 9 101 26L111 27Q116 28 117 34L118 54'],
 ['#e73d35','53 44 55 28Q57 24 69 25Q85 11 99 27L111 28 115 34 115 51'],
 ['#ff8661','55 29 56 26 69 25Q86 10 99 27L109 28 95 29Q85 20 71 27'],
 [gold,'53 43 116 49 117 54 52 48'],
 [glint,'53 43 116 49 116 51 53 45'],
 [bronze,'60 25 107 29 110 32 111 47 58 43 58 29'],
 [lemon,'61 26 106 30 108 33 109 46 59 42 59 30'],
 [ink,'62 28 105 31 107 33 107 44 61 40'],
 ['#1d5455','63 30 105 33 105 42 63 39'],
 ['#317b72','63 30 91 32 66 39 63 39'])+
 place('translate(85 36) rotate(5) scale(.55) translate(-16 -15)',sheet(glint,star))+
 layers([lemon,'67 34 76 35 76 36.5 67 35.5M94 36 102 37 102 38.5 94 37.5'])+
 spot(85,22,3.6,bronze)+spot(85,21,2.7,lemon)+spot(84,20.5,1,glint);
const keys=place('matrix(1 .087 -.5 1 48 51)',
 layers([ink,'0 0H73L91 21H-1'],['#573043','2 1H72L85 20H2'])+
 Array.from({length:3},(_,r)=>Array.from({length:7},(_,c)=>{
  const x=9+11*c+r*2.6,y=3+r*6.7;
  const special=(c===6||c===0&&r===2);
  return oval(x,y+2,4.8,3.3,ink)+oval(x,y+.9,4.4,2.8,special?bronze:'#aa6951')+
   oval(x,y-.7,4.4,2.45,special?gold:'#ffeab5')+oval(x-.7,y-1.3,2.6,1,special?lemon:glint);
 }).join('')).join(''))+
 layers([ink,'30 72 127 81 154 62 156 68 127 89 29 80'],
 [bronze,'32 74 126 82 154 64 154 67 127 86 31 78'],
 [gold,'32 73 126 81 154 62 154 65 126 85 31 77'],
 [glint,'32 73 126 81 126 83 32 75']);
const drawer=g('till-drawer',layers(
 [ink,'13 96 41 81 122 88 124 101 99 126 13 119'],
 ['#96332c','15 97 42 83 120 90 122 101 97 122 15 117'],
 [gold,'14 97 42 82 122 89 102 108 14 102'],
 ['#42243b','20 97 43 85 115 91 96 104'])+
 pile(51,97,2,.94)+pile(91,99,2,.9)+token(36,95,-18,.89)+token(66,97,12)+token(83,96,2,.92)+token(101,97,36,.72)+
 layers([ink,'10 97 100 104 107 109 104 126 99 131 15 124 8 119 7 102'],
 [cranberry,'13 99 100 106 105 110 102 125 98 129 15 122 10 118 9 103'],
 ['#f24333','13 99 99 106 103 110 99 123 16 116 9 113 9 103'],
 ['#ff9452','13 99 99 106 102 109 11 102'],
 [bronze,'10 113 101 121 99 127 12 119'],
 [gold,'9 113 102 120 101 124 11 117'],[glint,'9 113 102 120 101 121.5 9 115'],
 [ink,'36 105 78 108 82 113 76 120 36 117 32 112'],
 [bronze,'37 106 77 109 80 113 75 118 37 115 34 111'],
 [gold,'37 106 77 109 79 112 75 115 37 112 34 110'],[lemon,'37 106 77 109 75 111 35 108'],
 [glint,'37 106 66 108 42 108'])+
 [21,92].map((x,i)=>spot(x,108+i*6,3,cranberry)+spot(x,107+i*6,2.5,lemon)+spot(x,107+i*6,1.25,bronze)).join(''));
const spill=g('till-spill',pile(146,118,4)+pile(128,128,3,1.07)+token(153,118,-14,1.03)+token(113,124,13,1.22)+token(137,130,-21)+pile(163,135,1,.86)+
 token(13,83,-16,.83)+token(25,63,14,.6)+token(161,83,27,.82)+token(110,72,22,.69));
const till=svg('pay-till',180,145,
 '<g opacity=".39">'+oval(91,119,80,13,'#180c1e')+oval(136,134,38,7,'#180c1e')+'</g>'+
 receipt+handle+housing+dial+keys+drawer+spill+
 g('till-sparks',flash(17,54,7)+flash(128,10,8)+flash(165,61,11)+flash(59,85,6)+flash(101,111,5)+flash(117,135,6)));

// Folds wrap clockwise around the center. A sliver of the underside is
// visible at each seam, with two larger gold stars pinned to the sphere.
const shell='18 60 30 35 51 23 68 18 92 27 108 48 111 73 97 96 75 108 49 106 27 91 17 74';
const ball=g('super-ball',
 place('translate(1 3)',sheet(ink,shell))+
 '<path fill="'+ink+'" d="M'+shell+'Z" stroke="'+glint+'" stroke-width="5.5" stroke-linejoin="round"/>'+
 layers(
 [gold,shell],
 ['#008dab','18 60 30 35 51 23 47 70 17 74'],
 ['#0dd1dd','18 60 30 35 41 31 37 73'],
 ['#98fbeb','18 60 30 35 41 31 31 38'],
 ['#cf4f0e','17 74 18 60 55 76 27 91'],
 ['#ffcb20','17 74 18 60 41 70 27 91'],
 ['#fff16f','18 60 41 70 28 69'],
 ['#492463','27 91 42 68 84 82 75 108 49 106'],
 ['#762bc6','28 90 69 82 61 107 49 106'],
 ['#bf60f5','35 91 66 82 54 100'],
 ['#a93517','67 77 97 96 75 108 59 107'],
 ['#ed591b','66 85 95 96 75 108 60 107'],
 ['#ff9232','61 106 68 86 80 100'],
 ['#831c49','62 82 111 73 97 96 82 100'],
 ['#ee3544','70 85 111 73 97 96 82 99'],
 ['#c04914','65 60 108 48 111 73 97 96 69 86'],
 [gold,'66 59 108 48 111 73 97 96 65 83'],
 ['#ffe855','98 55 108 48 111 73 97 96'],
 ['#fff48a','97 96 107 68 108 48 111 73'],
 ['#5c1a94','55 36 92 27 108 48 110 72 75 58'],
 ['#963ce0','60 36 91 27 108 48 105 60'],
 ['#d58fff','90 27 94 46 107 48'],
 ['#a92139','50 23 68 18 92 27 94 46 56 52'],
 ['#f63446','50 23 68 18 92 27 66 42 56 45'],
 ['#ff8962','50 23 68 18 92 27 62 25'],
 ['#b94c0c','42 31 54 21 63 19 60 44 37 73'],
 ['#ffba18','40 30 53 22 61 20 65 40 36 71'],
 ['#fff06b','40 30 61 20 64 38'],
 ['#fffdc3','40 30 54 22 61 20 47 31'],
 ['#a22a32','36 70 64 39 73 88 27 91'],
 ['#f43b38','36 69 64 39 71 86 27 91'],
 ['#ff784c','36 69 64 39 55 71'],
 ['#a42145','27 91 36 69 69 84'],
 ['#075458','64 39 105 60 69 94'],
 ['#13b797','64 39 105 60 69 90'],
 ['#52e6ad','64 39 105 60 70 64'],
 ['#affdd3','64 39 104 60 71 47'],
 ['#0c8e84','70 64 104 60 69 90']
 ));
const starBadge=place('translate(-16 -15)',
 '<path d="M'+star+'Z" fill="'+gold+'" stroke="'+edge+'" stroke-width="2.5" stroke-linejoin="round"/>'+
 layers([lemon,star],[gold,'16 16 26.6 12.1 21.2 17.3 22.6 24.7 16 21.2 9.4 24.7'],
 [glint,'16 4.5 16 16 5.4 12.1 12.8 11'],['#fff298','16 16 21.2 17.3 22.6 24.7'],
 ['#ee821c','9.4 24.7 16 16 16 21.2']));
const stars=g('super-stars',place('translate(30 32) rotate(-20) scale(1.48)',starBadge)+place('translate(100 90) rotate(15) scale(1.87)',starBadge));
const burst=g('super-burst',layers(
 ['#f94943','22 51 3 49 5 39M87 23 100 4 107 12M11 88 24 78 21 90'],
 [lemon,'36 29 16 10 26 7M107 45 123 27 126 37M97 113 81 108 86 124'],
 ['#ff9843','123 27 126 37 108 44M16 10 26 7 22 13'],
 ['#28dad5','45 22 45 6 53 5 53 26M116 71 126 74 123 80 115 79M47 111 43 120 53 124 55 114'],
 ['#b65bff','14 59 3 61 6 69 13 67M67 111 71 125 76 122 76 112M108 17 116 21 121 15 113 11'],
 ['#ec3666','86 26 76 12 81 9 91 19 84 2 74 6 71 1 88 0 96 23'],
 ['#a33364','71 1 88 0 81 9 76 12M91 19 96 23 86 26'],
 ['#12c7bc','24 87 4 103 16 106 8 120 17 124 27 102 15 100 31 94'],
 ['#078391','4 103 15 100 27 102 16 106'],
 ['#ff7945','104 69 124 64 116 57 127 51 124 45 109 55 114 62 102 61'],
 ['#c13540','114 62 124 64 116 57 109 55'],
 [glint,'12 23 5 26 8 32 15 29M28 109 32 116 38 111 35 106']
 )+flash(67,9,7)+flash(116,108,9)+flash(7,79,6));
const bomb=svg('pay-super',128,128,burst+ball+stars);
export function coinArt(){return coin}
export function tillArt(){return till}
export function superArt(){return bomb}
