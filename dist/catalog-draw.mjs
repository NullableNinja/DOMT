// Draws every numbered level sheet. That takes a phone seconds, so make-worker.mjs writes the finished sheets
// down and the browser never loads this file. Tests and tools always draw. sheets-test.mjs compares the two.
import {drawBenefits} from './benefits-levels.mjs';
import {drawMail} from './mail-levels.mjs';
import {drawPress} from './press-levels.mjs';
import {drawTrain} from './train-levels.mjs';
import {drawMill} from './mill-levels.mjs';
import {drawCurriculum,SETTLED} from './curriculum.mjs';
import {drawClassic} from './curve-classic.mjs';
import {budgets as first} from './curriculum-budgets.mjs';
import {budgets as second} from './curriculum-budgets-2.mjs';
import {budgets as third} from './curriculum-budgets-3.mjs';
import * as benefitsBoards from './benefits-boards.mjs';
import * as mailBoards from './mail-boards.mjs';
// What level-catalog.mjs already knows comes as arguments, so the two files never wait for each other.
export function drawSheets({SHAPES,SHAPE_BY_ID,RECIPE_BY_ID,page,gifts,roll,longPage}){
const CAMPAIGN=[
 // Orientation. Keep unrelated features off each introductory board.
 page('first','pocket',18,0,5),
 page('first','postcard',18,0,5),
 page('droplets','postcard',19,3,5),
 page('blot','postcard',19,4,5),
 page('first','full-sheet',20,0,5),
 page('first','full-sheet',22,0,5),
 page('first','full-sheet',23,0,5),
 page('first','full-sheet',22,0,5),
 page('packing','full-sheet',23,4,5),
 page('first','full-sheet',20,0,5),
 // New rules return beside familiar obstacles and in new silhouettes.
 page('walls','corner-cut',22,5,5),
 page('slime','diamond',21,5,5),
 page('thread','full-sheet',24,0,5),
 page('post','postcard',23,0,5),
 page('unlock','fold-margin',22,0,5),
 page('seal','full-sheet',22,2,5),
 page('press','arch',24,5,5),
 page('restore','heartfold',23,4,5),
 page('portals','shelves',25,0,5),
 page('thread','diamond',23,0,5),
 // Air arrives alone. More challenging terrain follows it.
 page('blot','full-sheet',22,6,6),
 page('current','window',23,5,5),
 page('wind','compass',25,5,6),
 page('delivery','ribbon',23,4,6),
 page('shutters','envelope',25,5,6),
 page('frost','diamond',26,5,5),
 page('chromatic','full-sheet',24,5,6),
 page('pods','folio',26,4,5),
 page('portals','islets',24,4,6),
 page('first','bridge',24,0),
 // Inkdeep. Ink and the repair of increasingly divided pages.
 page('restore','ring',23,6,6,'',11),
 page('windows','stagger',23,8,5,'seams',4),
 page('chromatic','double-page',24,7,6,'portals'),
 page('press','cliffs',25,7,6,'restore',4),
 page('seams','ticket',23,6,5,'current',16),
 page('fold','folio',25,6,6,'restore',10),
 page('archive','arch',25,8,5,'seams',3),
 page('portals','quadrants',26,7,6,'current'),
 page('mixed','stagger',26,10,6,'wind',3),
 page('current','ring',24,6,6,'',1),
 // Sunlit Scraps. Relay mail and break apart stubborn paper.
 page('scorch','arrowhead',23,7,5,'',3),
 page('delivery','bridge',27,6,6,'',2),
 page('workshop','compass',22,9,6,'seams',22),
 page('creases','accordion',26,7,5,'wind',4),
 page('shutters','double-page',27,7,6,'current',14),
 page('pods','keyhole',26,6,5,'seams'),
 page('press','folio',23,8,6,'portals',14),
 page('foil','arrowhead',29,9,5,'restore',10),
 page('storm','butterfold',25,8,6,'seams',1),
 page('press','quadrants',27,5,5,'',12),
 // Frosted Edges. Break the last folds, then face Emberfold again.
 page('frost','shore',24,8,5,'seams',1),
 page('chromatic','crescent',23,7,5,'wind',14),
 page('restore','diamond',22,7,6,'current',3),
 page('fold','fold-margin',26,7,6,'seams',3),
 page('archive','ring',26,9,6,'portals',1),
 page('rescue','bridge',27,7,5,'',11),
 page('creases','hourglass',24,9,5,'restore',14),
 page('mixed','heartfold',26,11,6,'seams',11),
 page('storm','cliffs',24,8,6,'current',1),
 page('wind','folio',25,6,6,'seams',28)
];
// Every tray has nine case types chosen in sequence and one hearing. The first
// office case introduces the rule alone. Later cases layer terrain onto it.
const trays=[
 // Accounting
 'expense delivery payday current double foil portals audit creases',
 'strongroom seams cashbox wind expense restore payday shutters auditwind',
 'double frost strongroom delivery chromatic mixed current cashbox audit',
 'payday scorch auditwind seams double foil storm strongroom pods',
 // Human Resources
 'meeting portals namebadges wind teatime chromatic legal press timeclock',
 'spotlight seams double windows namebadges shutters legal pods allhands',
 'interview meeting foil wind expense archive spotlight restore legal',
 'allhands strongroom teatime storm legal rescue timeclock press meeting',
 'interview portals auditwind frost namebadges creases spotlight mixed timeclock',
 // Records
 'retrieval delivery drawers windows papertrail current shredding fold tapes',
 'appeal wind retrieval seams shutters strongroom drawers news papertrail',
 'tapes chromatic shredding archive namebadges pods audit appeal press',
 'drawers legal news seams retrieval scorch tapes foil appeal',
 'papertrail allhands retrieval shutters news mixed shredding rescue drawers',
 // IT Support
 'repair current magnetic creases duplicate seams desks foil mailrun',
 'late wind repair shutters mailrun chromatic duplicate airmail desks',
 'network archive magnetic retrieval duplicate restore appeal desks late',
 'mailrun interview network windows repair mixed desks tapes duplicate',
 'airmail press magnetic double late storm drawers network mailrun',
 // Executive
 'security delivery spotlight scorch duplicate retrieval legal news auditwind',
 'finalaudit cashbox late frost security chromatic news desks allhands',
 'auditwind network rescue drawers duplicate mailrun timeclock strongroom finalaudit',
 'security seams magnetic foil interview tapes storm appeal airmail',
 'finalaudit press news allhands legal creases network rescue security'
].map(row=>row.split(' '));
const hearings=[
 ['first','portals'],['seams','current'],['wind','portals'],['current','seams'],['press','wind']
];
for(const [level,power] of [[31,'kite'],[34,'fan'],[37,'stamp'],[41,'crane']])CAMPAIGN[level-1].giftPower=power;
for(let i=0;i<10;i++)CAMPAIGN[50+i].shape=SHAPES[30+i%8].id;
CAMPAIGN[50]=page('cashbox','key-tag',24,6,5);
CAMPAIGN[59].bossHP=260;
for(const [chapter,row] of trays.entries()){
 const branch=Math.floor((chapter+6)/5);
 for(let slot=0;slot<10;slot++){
  const level=CAMPAIGN.length+1,kind=(chapter+6)%5,boss=slot===9;
  const id=boss?hearings[kind][0]:row[slot],spec=RECIPE_BY_ID[id];
  let shape=SHAPES[30+branch*8+(slot+chapter*3)%8].id;
  if(spec.feature==='fold'||spec.feature.startsWith('cargo')||(!boss&&slot>1&&slot%3===2))shape=spec.shapes[(slot+chapter)%4]||spec.shapes[0];
  const amount=!spec.types.length?0:Math.max(spec.types.length,5+Math.floor(slot/3)+Math.floor(branch/2));
  const colors=(level+chapter)%4===0||slot===0||spec.feature.startsWith('cargo')?5:6;
  const moves=24+branch+Math.floor(slot/2)+(colors===6?1:0);
  const extras=spec.feature==='obstacles'?['wind','seams','current','portals','restore']:['seams'];
  const extra=boss?hearings[kind][1]:slot>1&&slot%2===0&&spec.feature!=='seams'&&spec.feature!=='cargo-seams'?extras[(level+chapter)%extras.length]:'';
  const config=page(id,shape,moves,amount,colors,extra);
  if(boss)config.bossHP=240+6*chapter+(level===300?75:0);
  if(slot===3||slot===7&&branch>=4)config.giftPower=gifts[(slot+chapter+branch)%4];
  CAMPAIGN.push(config);
 }
}
CAMPAIGN[51].shape="crescent";CAMPAIGN[58].shape="shore";
// Each offset below was selected with the no-tool hint solver. Keep a legal
// opening fold and enough headroom for recovery, including all 30 hearings.
const certified=[
 [23,18],[1863,18],[262,19],[6,19],[0,20],[3835,22],[2512,23],[3,22],[4,23],[21,20], // 1–10
 [1,22],[5,21],[4,24],[9,23],[7,22],[2,22],[0,24],[5,23],[1,25],[28,23], // 11–20
 [3,22],[1,23],[4,25],[4,23],[7,25],[5,26],[2,24],[2,26],[2,24],[0,24], // 21–30
 [12,23],[7,23],[0,24],[6,25],[21,23],[10,25],[3,25],[0,26],[7,26],[1,24], // 31–40
 [7,23],[2,27],[22,22],[4,26],[14,27],[1,26],[14,23],[15,29],[1,25],[12,27], // 41–50
 [8,24],[16,23],[3,22],[3,26],[2,26],[12,27],[18,24],[13,26],[1,24],[28,25], // 51–60
 [20,22],[0,23],[13,24],[3,23],[0,25],[13,25],[0,23],[10,20],[0,25],[5,25], // 61–70
 [0,25],[3,24],[0,22],[0,24],[17,20],[2,28],[0,29],[0,29],[14,20],[1,30], // 71–80
 [1,24],[1,24],[0,27],[3,23],[0,28],[7,23],[0,23],[0,28],[0,20],[5,25], // 81–90
 [16,20],[0,25],[11,20],[0,26],[4,24],[6,26],[4,23],[0,26],[1,26],[0,29], // 91–100
 [1,21],[0,27],[11,25],[0,24],[0,26],[4,25],[0,28],[1,25],[1,27],[2,29], // 101–110
 [30,20],[4,23],[20,28],[0,27],[0,22],[0,23],[0,20],[6,25],[8,20],[4,31], // 111–120
 [8,22],[0,24],[11,23],[1,28],[4,24],[1,23],[5,27],[1,30],[10,21],[2,26], // 121–130
 [1,26],[8,24],[6,25],[0,25],[4,22],[4,28],[2,23],[0,25],[2,20],[2,27], // 131–140
 [19,24],[2,27],[0,23],[2,27],[7,29],[0,26],[5,23],[21,23],[1,28],[1,31], // 141–150
 [12,22],[1,27],[0,23],[6,27],[0,28],[4,28],[1,24],[0,26],[18,20],[0,26], // 151–160
 [17,27],[0,23],[4,28],[0,25],[1,28],[8,21],[1,25],[12,24],[6,23],[8,20], // 161–170
 [7,23],[5,28],[25,22],[1,25],[26,22],[0,29],[7,20],[0,26],[1,24],[2,27], // 171–180
 [6,23],[14,22],[10,24],[2,23],[0,30],[0,29],[0,25],[20,20],[1,23],[4,30], // 181–190
 [9,24],[0,25],[0,29],[25,22],[8,20],[0,30],[3,23],[0,27],[1,20],[0,32], // 191–200
 [8,21],[2,24],[0,28],[3,24],[46,24],[23,24],[6,25],[51,22],[0,20],[1,26], // 201–210
 [7,20],[7,23],[25,24],[5,23],[36,20],[2,29],[19,24],[1,25],[2,33],[0,27], // 211–220
 [14,20],[12,25],[2,26],[1,29],[35,20],[9,24],[0,25],[13,21],[49,20],[6,29], // 221–230
 [9,23],[6,29],[37,20],[0,30],[5,20],[0,28],[3,25],[15,25],[22,20],[7,25], // 231–240
 [8,22],[16,25],[1,25],[4,30],[25,21],[13,25],[6,25],[29,20],[50,20],[10,26], // 241–250
 [22,21],[5,30],[26,20],[10,28],[17,20],[0,26],[12,21],[59,20],[6,22],[0,34], // 251–260
 [35,20],[2,20],[6,20],[17,23],[1,32],[11,30],[34,24],[0,24],[2,25],[5,27], // 261–270
 [26,20],[2,20],[0,27],[9,21],[15,20],[1,20],[2,27],[1,25],[13,25],[5,26], // 271–280
 [1,29],[10,25],[1,31],[12,20],[0,26],[4,20],[1,24],[0,24],[6,21],[15,22], // 281–290
 [24,20],[15,24],[3,20],[4,21],[12,20],[2,32],[17,20],[1,27],[0,35],[2,35], // 291–300
];
certified.forEach(([seed,moves],i)=>Object.assign(CAMPAIGN[i],{seed,moves}));
const FIRST_RUN=CAMPAIGN.length;
// Second and third tours, then two final volumes. Each line is a distinct
// sequence of nine jobs. A different job gets the feature board in each chapter.
const volumes=[
 'windows walls delivery shutters meeting fold retrieval repair mixed',
 'payday expense auditwind pods cashbox mailrun double audit strongroom',
 'teatime spotlight meeting interview timeclock legal airmail namebadges allhands',
 'papertrail retrieval drawers seams archive news rescue shredding appeal',
 'repair wind magnetic mailrun network duplicate delivery desks late',
 'cashbox security workshop legal scorch storm interview airmail finalaudit',
 'slime shutters fold wind meeting seams pods windows foil',
 'double strongroom magnetic audit expense rescue payday chromatic cashbox',
 'teatime namebadges current timeclock frost meeting airmail interview allhands',
 'tapes appeal restore drawers creases mailrun retrieval press archive',
 'repair network portals magnetic duplicate pods frost late desks',
 'expense legal shutters auditwind spotlight rescue security allhands finalaudit',
 'meeting wind creases portals timeclock delivery current shutters storm',
 'payday interview audit restore press security airmail current finalaudit'
].map(r=>r.split(' '));
const crossTraining=['wind','current','portals','seams','restore'];
const arrivals=['row','plane','bomb','col','prism','stamp','kite','fan','crane'];
const NEW_LAYOUTS=Object.fromEntries(SHAPES.slice(78,100).map((s,i)=>[i<14?301+50*i:Math.min(326+100*(i-14),976),s.id]));
function drawCampaign(){
 const premieres=new Map(Object.entries(NEW_LAYOUTS).map(([n,id])=>[id,+n]));
 const filed=new Set(CAMPAIGN.map(c=>[c.recipe,c.shape,c.extra].join('/')));
 for(const [i,series] of volumes.entries()){
  const emblem=SHAPES[78+i].id,local=30+(i%6)*8;
  for(let chapter=0;chapter<5;chapter++){
   const used=new Set();
   for(let slot=0;slot<10;slot++){
    const level=CAMPAIGN.length+1,hearing=slot===9;
    const hearingType=hearings[chapter][0];
    const id=hearing?(series.includes(hearingType)?['repair','payday','walls','first'].find(r=>!series.includes(r)):hearingType):series[(slot*4+chapter*2)%9];
    const spec=RECIPE_BY_ID[id],cargo=spec.feature.startsWith('cargo');
    const options=cargo?(spec.feature==='cargo'?['','seams']:['']):crossTraining.filter(f=>f!==spec.feature&&
     (!['current','portals','fold'].includes(spec.feature)||!['current','portals'].includes(f)));
    if(!cargo&&(spec.feature!=='obstacles'||slot===0))options.push('');
    const extras=options.map((_,k)=>options[(k+i+chapter+slot)%options.length]);
    if(NEW_LAYOUTS[level]&&spec.feature==='obstacles'&&!extras.includes(''))extras.unshift('');
    if(NEW_LAYOUTS[level]&&extras.includes(''))extras.sort((a,b)=>Number(!!a)-Number(!!b));
    // Start and end each volume with the local silhouette. Alternate office
    // props, earlier cutouts and the original job-specific boards in between.
    const featured=slot===[0,2,5,7,9][chapter];
    const localShape=SHAPES[local+(slot+chapter*3+i)%8].id;
    const staple=spec.shapes[roll(level,0,2,spec.shapes.length)];
    const shapes=NEW_LAYOUTS[level]?[NEW_LAYOUTS[level]]:featured?[emblem]:[slot%2===0?localShape:staple,localShape,staple];
    for(let k=0;k<98;k++)shapes.push(SHAPES[2+((level*17+k*13)%98)].id);
    let config;
    for(const shape of shapes){
     if(premieres.get(shape)>level||used.has(shape)||(!featured&&shape===emblem)||hearing&&SHAPE_BY_ID[shape].mask.filter(Boolean).length<47)continue;
     for(const extra of extras){
      if(['shelves','quadrants'].includes(shape)&&[extra,spec.feature].includes('restore'))continue;
      const key=[id,shape,extra].join('/');
      if(filed.has(key))continue;
      const amount=spec.types.length?Math.max(spec.types.length,hearing?5:cargo?4:5+Math.floor(slot/3)+Number(i>=6)):0;
      const colors=cargo||hearing||slot===0||slot===4||slot===8||extra==='restore'||['restore','fold'].includes(spec.feature)?5:6;
      config=page(id,shape,42,amount,colors,extra);
      config.collection=17+Math.floor(slot/2)+Math.floor(i/4);
      config.collectFoil=id==='foil';
      if(hearing)config.bossHP=level===1000?405:275+i*4+chapter*8;
      else if(slot===3||slot===7||['strongroom','security','foil'].includes(id))config.giftPower=spec.types.includes('vault')||id==='foil'?'crane':arrivals[(i+chapter+slot)%arrivals.length];
      used.add(shape);filed.add(key);break;
     }
     if(config)break;
    }
    if(!config)throw Error('No available case '+level);
    CAMPAIGN.push(config);
   }
  }
 }
}drawCampaign();
drawBenefits(CAMPAIGN,SHAPES,RECIPE_BY_ID,page,NEW_LAYOUTS);
drawMail(CAMPAIGN,SHAPES,page,NEW_LAYOUTS);
drawPress(CAMPAIGN,NEW_LAYOUTS,SHAPES);
drawTrain(CAMPAIGN,NEW_LAYOUTS,SHAPES);
drawMill(CAMPAIGN,NEW_LAYOUTS,SHAPES,longPage);
// Budgeted case data [seed, move limit, colors, optional obstacle cap, optional gift].
// Each chapter is reproducible without loading a file or running a solver in play.
const officeFiles=[
 [0,18,5],[0,18,6],[2,16,6],[1,29,5],[1,10,5],[0,14,5],[0,20,6],[0,14,6],[0,13,5],[1,15,5], // 301–310
 [0,35,5],[0,11,6],[1,22,5],[0,9,5],[0,26,5],[0,14,6],[0,24,6],[0,30,6],[1,13,5],[0,19,5], // 311–320
 [5,19,6,8],[0,22,6],[0,22,5],[0,13,6],[0,23,5],[1,14,5],[0,26,6],[0,11,5],[0,24,5],[0,19,5], // 321–330
 [0,12,5],[0,12,5],[1,25,5],[0,28,6],[1,10,5],[0,29,6],[0,25,5],[0,17,6],[0,24,5],[0,13,5], // 331–340
 [0,17,5],[1,21,5],[0,10,6],[0,12,5],[0,18,5],[0,9,5],[0,21,5],[1,19,5],[0,10,5],[1,17,5], // 341–350
 [0,9,5],[0,24,6],[0,19,6],[0,29,5],[1,9,5],[0,13,6],[0,29,6],[0,11,6],[0,10,5],[0,19,5], // 351–360
 [2,11,5],[1,13,5],[3,16,6,8],[1,11,5],[0,10,5],[0,13,6],[0,26,6],[0,35,5],[2,9,5],[0,16,5], // 361–370
 [0,11,5],[0,12,5],[0,19,5],[2,9,6],[0,15,5],[2,22,6],[1,10,5],[0,10,6],[1,9,5],[1,15,5], // 371–380
 [0,21,5],[0,10,6],[1,12,5],[7,11,6,8],[0,11,5],[0,13,5],[2,35,5],[0,10,6],[0,12,5],[5,13,5], // 381–390
 [0,18,5],[0,14,5],[0,10,6],[2,9,5],[1,17,5],[1,10,5],[0,25,6],[0,15,6],[2,13,5],[8,12,5], // 391–400
 [0,15,5],[1,15,5],[2,11,6],[0,9,6],[6,15,6,8],[0,20,6],[0,18,5],[0,25,6],[0,9,5],[1,17,5], // 401–410
 [0,20,5],[0,11,5],[0,30,6],[2,9,6],[0,14,5],[0,23,5],[0,20,6],[0,10,5],[2,10,5],[0,17,5], // 411–420
 [0,13,5],[0,12,6],[0,13,5],[0,9,6],[0,16,5],[0,12,5],[0,9,5],[0,10,6],[0,15,5],[0,22,5], // 421–430
 [0,28,5],[0,22,5],[0,17,6],[0,12,6],[1,26,5],[0,14,6],[0,20,6],[2,12,6],[1,17,5],[0,16,5], // 431–440
 [2,12,5],[0,13,6],[0,11,5],[0,17,5],[0,26,5],[2,31,6],[0,14,6],[0,30,6],[0,15,5],[0,16,5], // 441–450
 [0,9,5],[0,16,5],[0,15,6],[0,18,6],[2,19,5],[0,17,6],[0,13,5],[0,31,6],[0,9,5],[2,14,5], // 451–460
 [0,14,5],[0,29,5],[0,13,6],[5,12,6,8],[0,11,5],[0,16,5],[0,16,6],[0,24,5],[0,12,5],[0,18,5], // 461–470
 [0,16,5],[0,16,6],[0,18,6],[0,11,6],[0,13,5],[1,22,5],[2,22,6],[0,10,5],[0,9,5],[0,17,5], // 471–480
 [1,29,5],[0,19,6],[0,12,5],[0,15,6],[0,17,5],[0,11,6],[0,20,6],[0,17,6],[0,21,5],[2,13,5], // 481–490
 [0,11,5],[0,12,5],[0,10,5],[0,20,6],[0,23,5],[0,19,6],[1,10,5],[0,9,5],[0,30,5],[0,22,5], // 491–500
 [0,14,5],[2,9,6],[0,9,6],[0,10,6],[0,11,5],[1,13,5],[0,19,5],[0,18,6],[0,9,5],[1,15,5], // 501–510
 [0,10,5],[0,13,5],[0,23,6],[12,11,6,8],[0,15,5],[1,9,5],[0,9,6],[2,9,6],[0,16,5],[0,19,5], // 511–520
 [0,11,5],[2,9,6],[4,14,6,8],[0,12,5],[0,9,5],[0,19,5],[0,23,6],[2,10,6],[0,9,5],[1,25,5], // 521–530
 [0,25,5],[0,15,5],[0,11,5],[0,15,6],[0,9,5],[0,16,6],[0,22,6],[0,25,5],[0,14,5],[0,17,5], // 531–540
 [10,26,6,8],[0,9,5],[0,26,6],[0,19,6],[0,21,5],[0,23,6],[2,18,6],[0,17,6],[0,11,5],[1,32,5], // 541–550
 [0,9,5],[0,19,6],[0,21,6],[2,9,6],[0,16,5],[0,19,6],[0,23,6],[1,15,5],[0,22,5],[6,15,5], // 551–560
 [0,9,5],[0,12,6],[0,11,6],[1,10,5],[0,9,5],[0,20,6],[0,19,6],[3,14,6,8],[0,10,5],[4,14,5], // 561–570
 [0,10,5],[0,9,5],[0,9,5],[1,18,5],[2,9,5],[2,14,6],[0,17,6],[0,23,6],[1,9,5],[0,19,5], // 571–580
 [0,12,5],[2,13,5],[0,21,6],[2,9,6],[0,9,5],[0,21,5],[0,10,5],[0,15,5],[1,9,5],[0,14,5], // 581–590
 [0,14,5],[0,10,6],[0,13,5],[0,9,6],[0,9,5],[0,17,5],[0,22,6],[2,9,6],[0,19,5],[1,20,5], // 591–600
 [1,16,5],[0,21,6],[0,16,6],[0,14,6],[0,19,5],[0,11,5],[0,28,5],[0,18,5],[0,15,5],[0,19,5], // 601–610
 [0,22,5],[0,31,5],[1,15,5],[0,21,6],[1,10,5],[0,14,6],[0,15,6],[1,19,5],[1,17,5],[0,15,5], // 611–620
 [0,13,5],[1,11,5],[0,18,6],[1,29,5],[0,17,5],[0,21,5],[0,15,5],[0,32,6],[0,14,5],[22,9,5,null,"crane"], // 621–630
 [5,17,5],[0,32,6],[0,19,6],[0,18,6],[0,20,5],[0,13,6],[0,14,6],[0,34,6],[0,10,5],[3,14,5], // 631–640
 [0,11,5],[0,22,6],[0,25,6],[0,18,5],[0,21,5],[1,20,5],[0,23,6],[0,23,6],[1,11,5],[3,12,5], // 641–650
 [1,15,5],[0,10,6],[2,9,5],[0,16,6],[0,21,5],[0,12,5],[0,14,6],[0,13,5],[0,17,5],[0,18,5], // 651–660
 [0,17,5],[0,10,5],[0,10,6],[0,20,5],[0,11,5],[0,9,6],[1,12,5],[0,10,6],[0,11,5],[0,25,5], // 661–670
 [2,11,5],[2,11,6],[0,16,6],[0,23,6],[0,9,5],[0,11,5],[0,29,6],[0,33,5],[1,18,5],[0,14,5], // 671–680
 [0,13,5],[0,19,6],[0,29,5],[0,15,6],[0,9,5],[0,16,6],[0,17,6],[0,28,6],[0,17,5],[17,12,5], // 681–690
 [1,15,5],[0,9,6],[0,11,6],[0,9,6],[1,10,5],[0,13,6],[0,20,5],[0,17,6],[1,10,5],[1,18,5], // 691–700
 [0,15,5],[0,17,5],[1,12,5],[7,13,6,8],[1,12,5],[0,21,6],[0,22,5],[0,12,6],[0,9,5],[2,16,5], // 701–710
 [0,17,5],[0,13,5],[0,12,6],[1,14,5],[0,17,5],[0,23,6],[0,19,6],[0,9,6],[1,10,5],[0,23,5], // 711–720
 [0,20,5],[1,13,5],[1,16,5],[0,14,6],[0,23,5],[0,15,5],[1,9,5],[0,14,5],[0,13,5],[0,14,5], // 721–730
 [0,30,5],[0,13,6],[0,21,6],[0,11,5],[0,24,5],[0,9,6],[0,9,6],[0,9,5],[0,10,5],[3,10,5], // 731–740
 [6,18,6,8],[0,18,6],[1,9,5],[0,15,6],[0,13,5],[0,9,6],[0,28,6],[0,29,5],[1,15,5],[1,21,5], // 741–750
 [1,9,5],[1,28,5],[0,15,6],[0,13,6],[0,10,5],[0,15,5],[0,28,6],[0,29,6],[0,9,5],[1,15,5], // 751–760
 [0,9,5],[0,17,6],[0,20,6],[2,13,6],[0,20,5],[2,35,6],[0,25,6],[0,23,6],[0,10,5],[0,23,5], // 761–770
 [0,29,5],[0,30,6],[0,21,6],[0,13,6],[0,9,5],[0,28,6],[0,17,6],[0,10,6],[0,10,5],[0,22,5], // 771–780
 [0,19,5],[0,9,6],[1,10,5],[0,11,6],[0,16,5],[0,20,6],[4,25,5],[0,19,6],[1,11,5],[2,14,5], // 781–790
 [0,11,5],[0,10,5],[0,28,6],[1,11,5],[0,22,5],[0,41,6],[1,10,5],[2,13,5],[0,12,5],[0,16,5], // 791–800
 [0,26,5],[2,9,6],[0,24,6],[0,16,6],[1,9,5],[0,23,6],[0,19,6],[1,9,5],[0,27,5],[0,18,5], // 801–810
 [0,16,5],[0,26,6],[0,21,6],[0,16,5],[1,10,5],[4,11,6,8],[0,29,6],[0,16,5],[0,18,5],[1,14,5], // 811–820
 [1,9,5],[0,20,6],[0,14,6],[1,18,6],[0,14,5],[3,21,5],[0,10,5],[1,29,5],[0,10,5],[0,18,5], // 821–830
 [0,26,5],[0,11,6],[1,20,5],[0,14,6],[2,9,5],[4,22,5],[0,17,6],[2,13,5],[1,17,5],[1,13,5], // 831–840
 [0,18,5],[0,14,6],[2,9,5],[0,19,6],[0,22,5],[0,9,6],[0,24,5],[0,11,6],[0,10,5],[0,31,5], // 841–850
 [2,9,5],[0,9,6],[0,11,5],[0,14,6],[0,16,5],[0,19,6],[0,28,6],[0,22,6],[0,26,5],[4,20,6], // 851–860
 [0,20,5],[0,22,6],[0,10,5],[0,25,5],[1,9,5],[0,9,6],[0,13,5],[0,12,6],[1,10,5],[1,16,5], // 861–870
 [0,24,5],[0,17,6],[0,12,6],[0,9,6],[0,14,5],[0,15,6],[0,12,5],[0,27,5],[0,9,5],[1,18,5], // 871–880
 [1,9,5],[0,11,6],[3,21,5],[1,9,6],[0,9,5],[0,18,6],[1,11,6],[0,12,6],[0,20,5],[2,20,6], // 881–890
 [0,14,5],[0,17,6],[0,15,6],[2,18,5],[0,21,5],[0,9,6],[0,21,5],[0,9,6],[6,22,6,8],[0,18,5], // 891–900
 [2,17,5],[1,10,5],[0,24,6],[3,21,5],[1,13,5],[0,22,6],[0,14,5],[0,20,6],[0,10,5],[2,22,6], // 901–910
 [0,15,5],[0,14,6],[0,16,6],[0,17,5],[0,15,5],[0,10,6],[1,29,6],[4,21,5],[0,16,5],[2,27,6], // 911–920
 [1,9,5],[0,25,6],[0,18,6],[0,18,6],[0,20,5],[2,15,5],[0,20,6],[0,16,5],[0,9,5],[0,23,5], // 921–930
 [0,14,5],[0,19,6],[0,29,5],[1,10,6],[1,11,5],[0,24,6],[0,25,6],[1,23,6],[0,22,5],[0,20,5], // 931–940
 [0,16,5],[0,19,6],[0,25,6],[0,24,5],[0,12,5],[0,13,5],[0,18,5],[2,23,5],[2,9,5],[1,17,5], // 941–950
 [0,11,5],[0,15,5],[0,21,6],[0,10,5],[0,13,5],[0,28,6],[0,23,5],[0,14,6],[0,15,5],[0,22,5], // 951–960
 [1,14,5],[0,18,5],[0,14,6],[0,21,6],[0,9,5],[0,17,6],[0,18,6],[0,10,5],[0,13,5],[0,15,5], // 961–970
 [0,18,5],[0,20,6],[1,9,5],[0,12,5],[0,11,5],[0,32,5],[0,11,6],[0,29,6],[0,17,5],[0,16,5], // 971–980
 [0,18,5],[0,20,6],[0,30,6],[0,9,5],[0,17,5],[1,18,6],[0,12,5],[0,15,6],[2,9,5],[0,17,5], // 981–990
 [0,12,5],[0,10,5],[0,21,6],[2,12,5],[0,16,5],[0,14,6],[0,24,6],[0,9,5],[0,16,5],[3,27,6], // 991–1000
];
officeFiles.forEach(([seed,moves,colors,amount,giftPower],index)=>{
 const sheet=CAMPAIGN[FIRST_RUN+index];
 Object.assign(sheet,{seed,moves,colors});
 if(amount!=null)sheet.amount=amount;
 if(giftPower)sheet.giftPower=giftPower;
});
// The pages above still shape every later level, the dailies and the board lab.
// Levels up to SETTLED of the campaign itself follow the learning curve.
const CLASSIC=CAMPAIGN.slice(0,1000);
const combos=(from,to)=>CAMPAIGN.slice(from,to).map(c=>[c.recipe,c.shape,c.extra].join('/'));
const classic=drawClassic({shapes:SHAPES,recipes:RECIPE_BY_ID,layouts:NEW_LAYOUTS,filed:combos(1000,2000),mailed:combos(2000,3000)});
const key=c=>[c.recipe,c.shape,c.extra].join('/');
// 1,001–2,000 steps around the boards the volumes after it have today, not around what may replace them.
CAMPAIGN.splice(0,SETTLED,...drawCurriculum({shapes:SHAPES,recipes:RECIPE_BY_ID,layouts:NEW_LAYOUTS,classic,budgets:[...first,...second,...third],boards:[benefitsBoards,mailBoards],last:SETTLED,
 filed:combos(1000,3000),was:classic.slice(300).map(key),later:combos(3000,6000),beyond:combos(2000,6000)}));
return {campaign:CAMPAIGN,classic:CLASSIC,layouts:NEW_LAYOUTS};
}
