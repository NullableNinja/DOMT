// DOMT paper pieces. Sprites use a 100-unit cutting grid. SVG groups are separate
// sheets so a fin, handle or feather can move without distorting the whole prop.
import {OBSTACLES} from './engine.mjs';
import {hasMaterial,material} from './materials.mjs';
import {outlined} from './outline.mjs';

const svg=(body,cls='')=>'<svg class="die '+cls+'" viewBox="0 0 100 100" focusable="false" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>';
const path=(d,fill,extra='')=>'<path d="'+d+'" fill="'+fill+'" '+extra+'/>';
const edge=(d,fill='#fff6d8',width=1)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+fill+'" stroke-width="'+width+'" stroke-linejoin="round"/>';
const stroke=(d,color,w=4)=>'<path d="'+d+'" fill="none" stroke="'+color+'" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+w+'"/>';
const dot=(x,y,r,color)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'"/>';
const group=(body,cls,transform='')=>'<g class="'+cls+'" transform="'+transform+'">'+body+'</g>';
const sheets=(...colors)=>colors.map(([d,c])=>path('M'+d,c)).join('');
const red='#f13848',wine='#ae153f',ivory='#fff7dc',sun='#ffce21',gold='#ff8e16',pink='#fc4497',teal='#04bbbc',navy='#1f3961',purple='#a54ee1';
const jet=group(sheets(['35 75L39 94 49 85 55 98 65 75',gold],['41 76L44 91 55 81 59 87 62 77',sun],['45 76L51 86 56 76',ivory]),'burn');
const rocket=jet+edge('M50 4L74 34H67V55L82 67 85 86 65 75H55L50 81 44 75H35L14 86 18 67 33 55V34H26Z')+
 sheets(['18 67L34 54 38 72 14 86',red],['67 55L82 67 85 86 63 73',wine],
 ['33 33H67V74L49 78 33 74',ivory],['33 34H67V39L33 56',gold],['33 65L67 48V62L38 75 33 74',gold],
 ['50 32H67V74L50 78','#8f362b3b'],['50 4L74 34H26',red],['50 4L74 34H50',wine],
 ['33 34H67L35 42','#6c201747'],['46 68L51 60 55 69 51 83 46 81',red],['51 60L55 69 51 83',wine]);
const plane=edge('M6 40L91 9 71 85 48 69 29 85 28 53Z')+
 sheets(['6 40L91 9 28 53',ivory],['28 53L91 9 29 85','#1ddac9'],['29 85L42 62 91 9 54 66','#037c86'])+
 group(sheets(['42 62L91 9 71 85','#ffe28a'],['42 62L91 9 65 76',ivory],['67 63L81 47 79 56 71 66',red]),'wing');
const popper=edge('M16 29L24 17H75L84 29 78 49 85 72 77 83H23L15 72 22 50Z')+
 sheets(['19 28H81L76 51 83 76H17L23 50',gold],['25 30L31 50 26 70 37 75 39 50 34 26',sun],
 ['44 27L47 50 44 73H57L56 50 58 26',sun],['66 27L61 50 64 75 74 69 69 50 75 28',sun],
 ['16 29L24 17H75L84 29 75 37 66 30 52 38 38 30 28 36',purple],['22 23L24 17H75L80 24 51 22',pink],
 ['15 72L26 65 36 72 49 65 64 72 75 64 85 72 77 83H23',red],['77 83H23L19 78 53 79 81 76',wine])+
 group(sheets(['2 31L21 48 0 40M98 69L79 52 100 60',ivory],['0 61L21 52 4 71M100 38L79 48 97 29',red]),'snap');
const ball=edge('M9 45L24 23 46 14 57 10 80 22 92 50 79 77 55 90 24 79 11 64Z')+
 group(sheets(['9 45L24 23 67 13 86 34 92 50 79 77 55 90 24 79 11 64',gold],
 ['9 45L24 23 34 20 26 53','#00b9ec'],['9 45L26 53 20 72',sun],['20 72L26 53 57 66 23 79',red],
 ['23 79L57 66 53 90',purple],['53 90L57 66 79 77','#df5817'],['57 66L92 50 79 77','#ffb601'],
 ['49 30L92 50 57 71','#3bd285'],['49 30L80 22 92 50',purple],['46 14L57 10 80 22 49 32',red],
 ['34 20L57 10 49 32 26 53',sun],['49 32L57 71 26 53',gold],['34 20L57 10 49 22','#fff37f']),'spinball')+
 group(sheets(['9 14L20 20 14 9M90 82L99 87 96 77',sun],['5 84L15 77 14 88M92 24L96 12 85 20',pink]),'fizz');
const kite=group(stroke('M50 65Q24 80 55 86T80 92',ivory,3)+sheets(['26 81L37 74 38 85',pink],['55 85L67 77 67 92',sun]),'tail')+
 edge('M48 5L90 32 50 74 10 32Z')+sheets(['48 5L10 32 50 34',ivory],['48 5L90 32 50 34',pink],['10 32L50 34V74',teal],['90 32L50 34V74',purple])+
 stroke('M35 23L65 50M65 23L35 50',navy,10)+stroke('M35 23L65 50M65 23L35 50',sun,6);
const stamp=edge('M31 25Q30 8 49 8T68 25L60 52 81 58 90 78 78 86H20L10 78 18 58 39 52Z')+
 group(sheets(['31 23Q30 6 49 6T68 23L60 56H39',wine],['31 23Q31 6 49 6L46 55H39',red],['32 30H67L65 39H34',gold],['39 44L54 44 39 47',ivory]),'handle')+
 sheets(['18 58L49 49 81 58 90 78H10',sun],['18 58H81L90 78H10',gold],['12 70H88L90 78H10',navy],['11 78H90L78 86H20',red])+
 stroke('M40 63L47 69 60 57',ivory,5);
const fan=group(edge('M5 45L10 27 27 15 47 12 68 13 90 27 95 45 50 88Z')+
 Array.from({length:8},(_,i)=>{
 const p=k=>[50+46*Math.sin((k-4)*.307),61-47*Math.cos((k-4)*.307)];
 const [x,y]=p(i),[a,b]=p(i+1);
 return path('M50 87L'+x+' '+y+' '+a+' '+b+'Z',[purple,'#5524aa',pink,wine,red,'#dc341e',sun,gold][i])
 }).join('')+stroke('M17 50Q50 19 83 50',ivory,5),'pleats')+dot(50,82,9,ivory)+dot(50,82,6,navy);
const crane=edge('M8 32L19 21 34 28 38 54 52 44 58 7 70 40 93 33 74 59 55 76 30 91 34 66 23 55 20 32Z')+
 sheets(['8 32L19 21 34 28 21 32',red],['20 32L34 28 38 54 23 55',ivory],['20 32L28 31 23 55','#f6afaf'],
 ['52 44L58 7 70 42',pink],['53 41L93 33 74 59 55 76','#ffbbbe'],['52 44L93 33 62 53',ivory],['23 55L52 44 74 59 55 76 35 66',red])+
 group(sheets(['30 91L44 40 74 59',ivory],['30 91L44 40 54 52','#ffada5'],['30 91L74 59 55 76','#f57481']),'flap')+dot(25,31,2.5,navy);
const devices={row:group(rocket,'','rotate(90 50 50)'),col:rocket,plane,bomb:popper,prism:ball,kite,stamp,fan,crane,dragon:popper};
const launcher=svg(dot(50,50,47,'#09444a')+dot(50,50,42,'#0d5758')+stroke('M10 71A45 45 0 0 1 80 16M94 40A45 45 0 0 1 25 87','#60ffe0',4)+
 group(sheets(['13 4L16 13 25 16 16 19 13 27 10 19 2 16 10 13M91 66L94 73 100 76 94 78 91 85 89 79 82 76 89 73',ivory]),'twinkle'),'launch-ring');
const trigger=svg(dot(50,50,49,'#1a2934')+dot(50,49,42,'#67ffde')+path('M36 23L78 49 36 76Z','#0b3e4a'),'tap-tab');
const icons=Object.fromEntries(Object.entries(devices).map(([id,art])=>[id,launcher+svg(outlined(art),'machine')+trigger]));
export function gem(c,p){
 const n=Number.isInteger(c)&&c>=0&&c<=5?c:0;
 const key=Object.hasOwn(icons,p)?p:'';
 const chip=key&&key!=='prism'?'<span class="origin-chip">'+gem(n)+'</span>':'';
 return '<span aria-hidden="true" class="gem c'+n+(key?' special '+key+' ready':'')+'">'+(key?icons[key]+chip:'')+'</span>';
}

// Locked cells sit below the play surface. Blocks share a heavy square silhouette,
// an inset edge and a printed label. Their HP tabs move up to make room for powers.
const ink='#362937',iron='#6f7e99',fog='#c2cbd5',tan='#e1ac68',wood='#9f593a',stock='#f4e8c9';
const slab=(top,front,base)=>sheets(['6 22L16 6H85L94 22V88L87 95H13L6 88',base],['6 22L16 6H85L94 22',top],['6 22H94V88H6',front]);
const ironBox=slab(fog,iron,ink);
const drawer=n=>sheets(['13 '+n+'h74v18H13',ink],['15 '+n+'h70v14H15',fog],['35 '+n+'h30v9H35',iron],['39 '+n+'h22v5H39',stock]);
const brass=dot(50,55,30,ink)+dot(50,54,25,tan)+dot(50,54,17,iron)+dot(50,54,11,ink);
const device=slab(fog,iron,ink)+sheets(['16 29H84V51H16',ink],['20 36H45V43H20','#9bdc8d'],['17 60H83V84H17','#2f384c']);
const typebar=stroke('M26 31H66M26 41H73M26 51H48',iron,4);
const letter=sheets(['24 11H76V84H24',stock],['24 11L35 11 31 84 24 84',tan]);
const solids={
 safe:ironBox+brass+stroke('M41 43Q57 37 58 48Q57 54 47 55T45 67L58 65M50 36V74',stock,5),
 vault:slab(iron,ink,'#11131c')+brass+path('M49 27L34 58H46L40 78 67 47H55L64 27',sun),
 cabinet:ironBox+drawer(26)+drawer(48)+drawer(70),
 copier:device+letter+typebar+sheets(['54 23L90 22 87 33H54',iron],['7 42H93V65H7',ink],['12 46H88V58H12',fog],['30 65L76 65 83 85 34 85',stock],['30 63L74 63 68 72 23 72',tan])+dot(73,52,5,teal),
 shredder:device+letter+typebar+sheets(['6 37H94V53H6',ink],['8 40H92V46H8',red],['17 51H83V57H17',tan])+group(Array.from({length:6},(_,k)=>path('M'+(19+k*11)+' 55h8l-2 '+(36-8*(k%2))+'h-8Z',k%2?tan:stock)).join(''),'shreds'),
 printer:device+group(sheets(['24 56L70 57 76 78 22 84',stock],['24 56L70 57 78 64 30 69',tan],['30 69L80 65 69 74 19 78',stock],['20 78L69 74 76 84 26 89',tan]),'printout')+dot(72,40,13,red)+stroke('M72 32V39M72 47V46',stock,5),
 mailbox:slab('#ef9779','#b43e40','#823537')+sheets(['14 28H86V50H14',ink],['21 37H78V76H21',stock],['21 37L51 64 78 37',tan],['21 37L51 58 78 37',ivory])+dot(51,58,6,red),
 archivebox:slab(stock,tan,wood)+sheets(['8 21H92V32H8','#78492e'],['12 34H86V80H12',wood])+stroke('M18 57H81M32 44L18 57 32 70M66 44L81 57 66 70',stock,7),
 desk:slab(tan,wood,ink)+sheets(['19 24H81V88H19',ink],['22 24H78V88H22',tan])+stroke('M49 30V81M36 45L49 31 62 45M36 68L49 81 62 68',ink,7),
 colorlock:stroke('M26 45V30C26 1 74 1 74 30V45',fog,11)+sheets(['7 30H93V88L85 95H14L7 88',ink],['7 30H93V84H7',iron]),
 permit:slab(tan,wood,ink)+letter+typebar+sheets(['35 6H64V20H35',iron])+group(dot(60,63,18,'#b93942')+stroke('M50 62L57 70 71 56',stock,5),'signoff')
};
// These are masks, not replacement pieces. Edges tell the player which squares
// are affected, leaving the element visible in the center. Each has a paper badge.
const slime=path('M3 21Q6 3 30 5T68 6Q97 1 98 27L96 70Q101 96 75 96L26 95Q-1 101 3 68Z','#77d34542')+
 group(path('M2 54L2 19Q2 3 22 3H82Q98 3 98 22L96 47Q83 76 83 34C82 24 81 16 69 19S55 13 44 22Q32 28 22 20Q16 19 16 42Q16 57 2 54','#549936')+path('M2 41V17Q2 1 20 1H82Q99 1 98 21V41Q87 57 87 29Q88 12 72 14T55 14Q40 10 30 18Q11 6 11 35Q8 43 2 41','#adef4e')+stroke('M14 11Q20 6 34 9M82 9H85',ivory,4),'ooze')+
 group(path('M27 12Q40 7 40 17C37 37 29 36 27 12','#8de939'),'drip')+
 path('M1 69Q16 86 31 80C39 73 49 86 61 83Q90 85 97 65V82Q98 99 78 99H18Q2 98 1 80','#4b9838')+
 path('M2 69Q16 80 31 76C39 70 51 84 61 81Q90 83 97 65V77Q95 91 78 92H16Q4 93 2 80','#adec4d')+
 [16,38,56,78].map((x,k)=>group(dot(x,80,6+k%3,'#78c336')+dot(x-1,79,5+k%3,'#dfffa2')+dot(x-2,77,2,'#fff'),'bead b'+k)).join('');
const streak=group(path('M3 25L23 4H44L4 47 M57 96L96 56V79L78 96','#ffffff85'),'glint');
const bindings={
 slime,laminate:streak,frost:streak+sheets(['3 30V3H40L24 23 23 14','#c8f6ff'],['4 91L14 64 22 86 46 96H4','#abddf7'],['75 3H97V37L84 16 77 28','#e1faff']),
 glue:group(sheets(['0 63Q23 89 55 79T100 57V100H0','#dfbd68'],['2 63Q23 89 55 79T98 57Q95 83 70 87T2 78','#fff6a4']),'ooze'),
 staple:stroke('M14 82L40 90M60 9L82 14M7 42V65M92 34V57','#d7d8de',7),
 foil:streak+stroke('M10 81L18 91 52 91M91 47L91 14 67 10',fog,6),
 cocoon:stroke('M1 46L57 1M2 78L31 94 85 84 94 45M14 80L36 91M46 3L83 12 95 35','#f7dca4',6),
 ribbon:stroke('M1 40L41 1M0 56L52 1M45 99L99 44M60 99L99 60','#df546d',7),
 scorch:group(sheets(['2 99V55L17 82 27 66 46 89 53 82 65 85 92 66 98 99','#ff7229'],['4 96L8 73 24 94 29 83 46 96',sun]),'fireline'),
 crease:stroke('M3 92L34 68 45 69 55 39 81 30 95 9','#feffdb75',6),
 tape:sheets(['4 74L24 94 94 27 72 6','#ffdc9382'],['8 77L12 81 80 12 76 8','#fff5c687']),
 blackout:group(sheets(['0 17L94 6 96 23 0 34M0 75L91 63 96 79 2 92','#171621']),'censor'),
 bubble:group(dot(50,50,46,'#acbeff18')+stroke('M6 48A44 44 0 0 1 77 15M94 54A43 43 0 0 1 35 91','#d3f9ff',5)+dot(68,22,7,ivory)+dot(78,33,4,ivory),'soap'),
 lanyard:stroke('M8 0L31 37 78 0','#dc5677',8),
 ink:group(sheets(['3 94L13 78Q1 58 21 72T39 80Q55 77 76 88L94 74V98H2','#392354'])+dot(12,50,7,'#573c85')+dot(43,69,4,'#483271'),'inkflow'),
 magnet:group(sheets(['49 5H65L55 14H70L41 26 50 16 35 14M23 83H41L36 89H40L18 95 27 88H13',sun]),'snap'),
 carbon:group(sheets(['1 60V99H50L17 86 6 67M99 39V1H50L85 14 94 36','#726fd5']),'inkflow'),
 paperwork:stroke('M7 94H86M8 84H80M3 75H64',stock,5),
 spotlight:group(path('M9 32L43 7 98 94 20 91','#ffd93452'),'glint')
};
const clockFace=dot(50,50,38,stock)+stroke('M50 21V50L72 59',ink,11);
const badges={
 laminate:sheets(['16 25H67V76H16','#aacbea'],['33 14H84V65H33',stock],['34 64L84 15V64','#7ba4d3']),
 glue:path('M50 8Q103 84 50 88Q-3 84 50 8',sun),
 staple:stroke('M19 68V29H81V68',stock,15),
 ink:stroke('M50 15V85M15 50H85M23 23L77 77M77 23L23 77','#e2cef6',12)+dot(50,50,26,'#e2cef6'),
 wax:dot(50,50,36,'#da3f43')+dot(50,50,24,'#973733')+path('M50 21L57 40H78L61 54 68 74 50 61 32 74 39 54 22 40H43',stock),
 cocoon:path('M14 43Q25 10 65 14L88 37 75 74 44 86 13 66',stock)+stroke('M30 22L80 49M11 40L70 75M24 65L47 84',tan,10),
 ribbon:sheets(['50 50Q3 100 12 18Q29 16 50 50Q85 9 89 25Q90 90 50 50M43 42L29 85 49 78 56 53 63 89 80 77 56 42',pink])+dot(50,49,12,stock),
 scorch:path('M17 56L27 23 42 41 54 5 68 39 78 27 87 63Q67 100 29 84',gold)+path('M25 73L44 51 47 66 60 44 72 75Q43 102 25 73',sun),
 foil:path('M46 8H81L56 41H90L19 93 39 57H10Z',sun),
 frost:stroke('M49 11V89M14 29L86 71M14 71L86 29M32 17L49 30 66 17M33 84L49 70 66 84','#caf5ff',10),
 elementseal:path('M51 6L87 50 51 94 13 50',stock)+path('M51 29L68 50 51 71 34 50',purple),
 crease:stroke('M14 83L37 39 54 64 85 19',stock,12),
 tape:sheets(['9 51L52 8 88 47 47 86',tan],['15 58L59 17 79 36 37 77',stock]),
 memo:sheets(['16 14H85V66L62 87H16',sun],['62 87V66H85',gold])+stroke('M30 47H69M49 27V67',ink,10),
 payroll:dot(50,50,39,sun)+stroke('M63 29Q33 20 35 39Q36 46 53 50T65 67Q64 76 34 71M50 16V84',wood,9),
 spotlight:sheets(['10 51L35 13H65L90 51',sun],['41 54H60V77H79V86H21V77H41',stock])+dot(50,55,11,gold),
 carbon:sheets(['11 23H65V88H11','#877eda'],['22 12H76V77H22','#b693f4'],['33 1H87V66H33',stock]),
 paperwork:sheets(['13 11H86V87H13',stock])+stroke('M30 31H69M30 50H69M30 69H50',iron,9),
 blackout:sheets(['13 11H86V87H13',stock])+stroke('M17 38H74M29 67H84',ink,14),
 lanyard:sheets(['13 20H86V85H13',stock],['40 9H60V32H40',tan])+dot(50,44,11,iron)+path('M28 77Q50 29 72 77',iron),
 clock:clockFace,
 magnet:stroke('M25 20V56Q27 88 53 81Q76 81 76 56V20',red,19)+stroke('M25 18V31M76 18V31',stock,20),
 contract:sheets(['16 13H81V91H16',stock])+stroke('M27 69L36 39 49 62 72 33',wine,9),
 overtime:sheets(['17 20H83L21 80H79',stock])+stroke('M23 17H77M23 83H77',gold,13),
 docket:stroke('M42 49L77 83',tan,12)+path('M7 53L54 7 79 29 29 77',tan)+stroke('M31 84H73',stock,9),
 audit:dot(43,43,31,stock)+dot(43,43,18,iron)+stroke('M63 63L83 83',stock,14),
 receipt:sheets(['14 7H86V95L70 81 49 92 33 82 14 95',stock])+stroke('M32 27H69M32 49H53',iron,10)
};
const coats={
 slime:'#ceed56',laminate:'#a6d5d9',glue:'#eed677',staple:'#cfbfaa',ink:'#9a7ccd',wax:'#ef8c84',cocoon:'#d8bd8a',ribbon:'#ee7892',scorch:'#ea8c47',
 foil:'#c4baca',frost:'#a1dcff',elementseal:'#bc8fdb',crease:'#cda083',tape:'#dbbf84',memo:'#eec344',payroll:'#c6af66',spotlight:'#eec865',
 carbon:'#958ae1',paperwork:'#e2d4c7',blackout:'#735c65',bubble:'#afdaf7',lanyard:'#f092aa',clock:'#e1bc8a',magnet:'#e07b70',contract:'#cdafd8',
 overtime:'#df9765',docket:'#c6ac7e',audit:'#e4af9a',receipt:'#cfc0a9',permit:'#cdad8a',printer:'#bb7b79'
};
export const materialTone=id=>Object.hasOwn(coats,id)?coats[id]:tan;
const sprite=i=>'<span class="tile-art" style="--sx:'+((i%4)*100/3)+'%;--sy:'+Math.floor(i/4)*50+'%"></span>';
const prop=(id,def,guide=false)=>{
 if(def.solid)return solids[id]?svg(solids[id],'fitted'):sprite(def.sprite);
 const inset=bindings[id]?svg(bindings[id],'fitted'):'';
 const badge=badges[id]?svg('<rect x="1" y="1" width="98" height="98" rx="21" fill="'+ink+'"/>'+badges[id],guide?'seal large-seal':'seal'):'';
 return inset+badge;
};
const cache=new Map();
function artFor(id,def,guide=false){
 const key=id+guide;
 if(!cache.has(key))cache.set(key,prop(id,def,guide));
 return cache.get(key);
}
export function guideIcon(id,def=OBSTACLES[id]){
 if(!Object.hasOwn(OBSTACLES,id))return '';
 if(hasMaterial(id))return '<span class="guide-art sample mat-guide '+id+'" aria-hidden="true">'+material(id,def?.hp||1)+'</span>';
 return '<span class="guide-art sample '+id+'" style="--tone:'+materialTone(id)+'" aria-hidden="true">'+artFor(id,def,true)+'</span>';
}
export function obstacleMarkup(s,i,o,solid){
 if(!o||!Object.hasOwn(OBSTACLES,o.type))return '';
 const id=o.type,def=OBSTACLES[id],optional=s.boss===null&&!o.goal&&['ink','scorch'].includes(id);
 const open=id==='shutter'&&s.turn%2===(o.phase||0);
 const hp=Math.max(1,Math.min(99,Number(o.hp)||1));
 if(hasMaterial(id))return material(id,hp,{open,optional,title:def.rule,gem:o.color===undefined?'':gem(o.color),
  cls:[optional?'optional-hazard':'',open?'shutter-open':''].filter(Boolean).join(' ')});
 const tint=o.color!==undefined?'<span class="ob-color '+(solid?'large-color':'')+'">'+gem(o.color)+'</span>':'';
 const keys=[id,'obstacle','blocker',optional?'optional-hazard':'',solid?'solid-obstacle':'mask',open?'shutter-open':'',hp<def.hp?'worn':''].join(' ');
 const chip='<span class="hp">'+hp+'</span>';
 return '<span class="'+keys+'" style="--tone:'+materialTone(id)+';--delay:'+(-(i*137%1900))+'ms" title="'+def.rule+'" aria-hidden="true">'+artFor(id,def)+tint+chip+(open?'<span class="shutter-tag">OPEN</span>':'')+'</span>';
}
