import {benefitsScenes} from './benefits-story.mjs';
import {mailScenes} from './mail-story.mjs';
import {pressBooks,pressScenes} from './press-story.mjs';
import {pressRooms,pressProps,pressNames,pressSets,devil} from './press-scenes.mjs';
import {trainBooks,trainScenes} from './train-story.mjs';
import {trainRooms,trainProps,trainNames,trainSets} from './train-scenes.mjs';
import {passer,guestOf} from './train-cast.mjs';
import {millBooks,millScenes,quietScenes} from './mill-story.mjs';
import {draftScenes} from './draft-story.mjs';
import {draftRooms,draftProps,draftNames,draftSets,scribbleGuest} from './draft-scenes.mjs';
import {millRooms,millProps,millNames,millSets,duck,blueline} from './mill-scenes.mjs';
import {mailRooms,mailProps,mailNames,mailSets,clerk} from './mail-scenes.mjs';
// Pip's pocket theater. Each scene is a set of mechanical cardboard flaps.
// Just the cast and caption are retained on distant pages of the long scroll.
import {BOSSES,COMP,REGIONS} from './office.mjs';

const lines=[
 // Lost & Found
 '“I found my badge! Which of the twelve is mine?”',
 '“That teabag has its own office.”',
 '“The desk ate the legend. We’re off the map.”',
 '“The sock wants its own mailbox.”',
 '“They billed us by the foot.”',
 // Accounting
 '“I’ve been watering the petty cash.”',
 '“Checking that bill just cost us another coin.”',
 '“The one walked here. I saw its little shoes.”',
 '“Page one is away on page two.”',
 '“Did they keep the receipt for me?”',
 // Human Resources
 '“If I’m stationery, why am I always running?”',
 '“Please don’t put me in the sharpener.”',
 '“I’ve been a person since lunchtime!”',
 '“A pigeon asked me to write back. Big mistake.”',
 '“I’m carrying the original copy of a copy.”',
 // Records
 '“My label’s gone. Am I still Pip?”',
 '“Found the third floor. It was a bookmark.”',
 '“That footnote just took my shoe.”',
 '“The floor needs a dentist.”',
 '“I’ve taped my tail to the help ticket.”',
 // IT Support
 '“One of the bugs asked for a desk.”',
 '“I can’t remember the password, but I can hum it.”',
 '“I put the mouse down. The ceiling clicked.”',
 '“Our new ticket needs a loading dock.”',
 '“The signature has four little toe beans.”',
 // Executive
 '“Someone stamped the ink pad MISSING.”',
 '“The stapler signed for the van.”',
 '“Who took minutes at the meeting we never had?”',
 '“I get to tell the cat? Oh, good.”',
 '“We found the office! Who lost the week?”',
 // Rain Check
 '“I’m drying the key. It squeaks when it rains.”',
 '“The luggage is ticking. Should I tip it?”',
 '“Redline shakes off like a very angry umbrella.”',
 '“One sock could fit the entire mail room.”',
 '“I’ve got a minute. It was in a sock.”',
 // Small Change
 '“We’re six minutes short. Check the sofa.”',
 '“My watch keeps bank hours now.”',
 '“Thursday has been out to lunch all week.”',
 '“The second lunch was wearing a disguise.”',
 '“It’s a lunch date! What day is it?”',
 // Lunch Break
 '“I rang the soup. A waiter came.”',
 '“The chair wants somewhere to sit.”',
 '“This bean has better postage than I do.”',
 '“The locker snores between shifts.”',
 '“My dressing gown travels first class.”',
 // Sea of Paper
 '“Starboard at the cookbooks!”',
 '“Thursday is a hole between thunder and thyme.”',
 '“I found the logbook. It floats!”',
 '“Can we borrow a little more battery?”',
 '“The emergency button is under a nap.”',
 // Low Battery
 '“The clock is calling. It sounds wound up.”',
 '“Eight cables, all labeled eight.”',
 '“Both ends were plugged into yesterday.”',
 '“Support says to switch the week off and on.”',
 '“The bell has booked the boardroom.”',
 // Last Call
 '“The echo sent me a reminder. Twice.”',
 '“My paws are blue. I’ve been taking notes.”',
 '“I can see a tiny whisker in the watermark.”',
 '“The chair is purring. Good sign.”',
 '“We got a reply! It’s a left mitten.”',
 // Cold Snap
 '“The mitten has its own tracking number.”',
 '“The gloves pointed. I waved back.”',
 '“I’m halfway across the filing cabinets.”',
 '“There’s a flag on the island. Oh. Underwear.”',
 '“The till rang. We’re on solid ground!”',
 // Pay Day
 '“It rained. Where do I send the bill?”',
 '“I counted the knots. Now my tail has one.”',
 '“Somebody saved up a whole Thursday.”',
 '“That staircase pays by the turn.”',
 '“The first time card has a very small signature.”',
 // Borrowed Time
 '“The night porter starts before yesterday ends.”',
 '“I kept the thank-you heart. Both sides.”',
 '“The porter needs a day off. I’ll take a shift.”',
 '“I’m waiting for the bell with you.”',
 '“I’ve got a light. Stay close.”',
 // Night Shift
 '“The moon is painted on. It still comes up.”',
 '“Tiny paw prints go right off the page.”',
 '“You can borrow a day with a library card?”',
 '“I put my name down for the night shift.”',
 '“I can hear a tiny cough in the server room.”',
 // Quiet Hours
 '“The cable blinks. I blink back.”',
 '“The switchboard has a secret staircase.”',
 '“I’ve got wings! Please move the lamp.”',
 '“Special delivery. It’s me.”',
 '“Every department signed. Even the chair.”',
 // The Seal
 '“Express mail says it’ll be here yesterday.”',
 '“I think I assembled the stamp upside down.”',
 '“The footnote has a footnote.”',
 '“The cat filed this under IMPORTANT NAPS.”',
 '“The key’s nearly as tall as I am.”',
 // The Missing Day
 '“I can hear the sand changing shifts.”',
 '“Every missing hour has a little claim tag.”',
 '“Redline’s sweeping. Someone take a picture.”',
 '“I gave the mouse a stamp the size of a pea.”',
 '“We owe one mouse a Thursday.”',
 // Time Served
 '“Thursday fits right back in. Mind the corners.”',
 '“I sent a plane to tell the alarm clock.”',
 '“Shh. Let the little fellow sleep.”',
 '“There’s a desk for every name on the rota.”',
 '“That new folder can wait. We’re going boating.”'
];
// Backdrop index, curtain dye, three playable folds, moving detail.
// Backdrops without any foxes keep the hide-and-seek clue unambiguous.
const sets=[
 [0,'#be282a','parcel files books','plane'],
 [1,'#146761','till clock files','coins'],
 [2,'#963257','flowers parcel mail','petals'],
 [3,'#65467a','books files lantern','plane'],
 [4,'#257487','screen parcel flowers','stars'],
 [5,'#9a2821','clock till mail','coins'],
 [0,'#246a83','boat umbrella mail','rain'],
 [1,'#803457','clock till parcel','coins'],
 [2,'#bf4432','soup flowers mail','petals'],
 [7,'#17567b','books boat files','stars'],
 [4,'#713587','screen lantern mail','stars'],
 [5,'#712843','mail clock parcel','plane'],
 [11,'#355685','parcel boat lantern','snow'],
 [1,'#287152','files till mail','coins'],
 [2,'#ba4930','clock flowers files','petals'],
 [9,'#453d85','lantern books parcel','stars'],
 [4,'#187277','lantern screen boat','stars'],
 [5,'#ab2527','files mail books','plane'],
 [3,'#206d75','clock books lantern','coins'],
 [10,'#b5352e','boat clock flowers','petals']
];
lines.push(...[...benefitsScenes,...mailScenes,...pressScenes,...trainScenes].map(c=>'“'+c.remark+'”'));
lines.push(...[...quietScenes(500-lines.length),...millScenes,...draftScenes].map(c=>'“'+c.remark+'”'));
// New scenes reuse the cut-paper cast with a separate curtain and ensemble.
sets.push(
 [4,'#285e8c','files mail books','plane'],[5,'#824a75','parcel umbrella mail','stars'],
 [0,'#207975','soup clock flowers','petals'],[1,'#96383b','till soup parcel','coins'],
 [2,'#794e93','umbrella books parcel','plane'],[3,'#b45231','clock mail till','coins'],
 [4,'#306b8f','screen clock books','stars'],[5,'#27767b','umbrella boat soup','rain'],
 [6,'#6a4168','boat parcel umbrella','rain'],[7,'#53559b','lantern flowers clock','stars'],
 [8,'#284c94','books flowers files','plane'],[9,'#217166','soup flowers mail','petals'],
 [10,'#884569','umbrella lantern parcel','rain'],[11,'#307753','flowers soup books','petals'],
 [0,'#654c78','mail files clock','stars'],[1,'#927038','till clock umbrella','plane'],
 [2,'#bf3e3b','mail screen boat','plane'],[3,'#b33f65','soup parcel flowers','petals'],
 [4,'#225971','files books clock','coins'],[5,'#b33336','parcel mail flowers','stars'],
 ...mailSets,...pressSets.slice(0,pressBooks.length),...trainSets.slice(0,trainBooks.length)
);
// A volume that has not shipped borrows the first sets until it brings its own.
if(millBooks.length)sets.push(...sets.slice(0,Math.max(0,100-sets.length)),...millSets);
if(draftScenes.length)sets.push(...draftSets);
const names={parcel:'parcel',files:'stack of papers',books:'books',clock:'clock',till:'cash register',flowers:'bouquet',lantern:'lantern',screen:'computer',boat:'paper boat',mail:'envelope',soup:'soup bowl',umbrella:'umbrella',...mailNames,...pressNames,...trainNames,...millNames,...draftNames};
const apart=['“Wrong desk!”','“Could you close that? I was asleep.”','“Try the one with a tail.”','“I’m on a very short break.”','“Did you check under the paperwork?”','“I saw two orange ears!”'];
// Individual facets keep the motion readable at 65 pixels. All geometry
// is local, without document-global SVG ids that might collide on replay.
const svg=(w,h,body,cls='')=>'<svg aria-hidden="true" class="'+cls+'" viewBox="0 0 '+w+' '+h+'" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>';
const path=(fill,d)=>'<path fill="'+fill+'" d="M'+d+'Z"/>';
const dot=(cx,cy,r,fill)=>'<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+fill+'"/>';
const group=(a,b)=>'<g transform="'+a+'">'+b+'</g>';
const repeat=(n,fn)=>Array.from({length:n},(_,j)=>fn(j)).join('');
const gold='#f2ae32',light='#ffdf72',ivory='#fff1c6',red='#c42027',brick='#8c1320',deep='#39222b',ink='#12363d',mint='#5bbbab';
const seal=dot(50,49,12,brick)+dot(50,47,11,'#e9462b')+dot(50,47,8,'#b41e1e')+path(light,'50 40 52 45 57 47 52 49 50 54 48 49 43 47 48 45');
const leaves=repeat(7,k=>group('rotate('+(k*21-63)+' 50 71)',path(k%2?'#1a7660':'#2c9975','50 72 Q33 55 50 28Q68 52 50 72')+path('#71c566','50 69V30Q65 54 50 69')));
const props={
 ...mailProps,...pressProps,...trainProps,...millProps,...draftProps,
 umbrella:path('#774427','47 7Q50 -1 53 7V77Q53 88 61 88Q68 88 69 78L75 78Q74 94 61 94Q47 94 47 78')+path(gold,'49 6H52V82H49')+
   path(brick,'2 57Q6 15 50 10Q95 14 98 57Q77 37 66 57Q50 40 32 57Q17 39 2 57')+
   path('#ffbe45','4 51Q14 14 51 10Q23 18 20 45Q10 45 4 51')+path('#fe4451','49 10Q26 22 21 45L32 54Q35 23 49 10')+
   path('#ffd862','50 10Q36 21 33 52Q46 39 66 52Q64 22 50 10')+path('#f0333f','50 10Q76 19 81 45Q73 45 66 53Q64 22 50 10')+
   path('#eb8e23','50 10Q86 13 97 52Q86 44 81 45Q76 19 50 10')+dot(50,10,4,light),

 parcel:path('#ad5727','7 28 75 20 93 29V81L74 93 7 84')+path('#ed9e45','7 27 75 32 74 93 7 84')+path('#f9c773','7 27 28 18 93 29 75 35')+path('#79301a','7 44 75 49 93 43V47L75 54 7 49')+path('#f6b359','4 25 76 32V49L4 43')+path('#c66b33','76 32 96 25V43L76 49')+path('#ffd183','4 25 24 15 96 25 76 32')+path(brick,'37 29 52 23 52 90 36 89')+path(red,'37 29 55 20 68 21 49 31 49 90 36 89')+path('#ff5642','37 29 55 20 68 21 49 31')+path(brick,'46 24Q10 24 27 9Q38 0 46 24Q67 -1 71 17Q73 30 46 24')+path('#f6452e','45 25Q14 20 28 8Q33 6 45 25Q56 6 67 10Q46 15 45 25')+dot(46,24,6,'#d62726')+path(ivory,'62 55 83 48 84 67 65 72')+path('#b36f42','65 59 80 54 80 57 65 62 M66 65 77 61 77 63 66 67'),
 files:repeat(6,j=>group('translate('+(j%2?1:-1)+' '+(92-j*11)+') rotate('+[1,-5,-2,6,0,-4][j]+' 50 0)',path('#b46a2b','6 -12H92V0H6')+path(j%2?'#ffd778':'#f9ae42','8 -11H94V-3H8')+path(ivory,'10 -10H89V-5H10')+path('#d89958','8 -8H92V-7H8 M26 -5H93V-4H26')+path('#ffebb7','6 -12 15 -19H96L92 -12')))+path(ivory,'10 24 16 13 93 16 85 28')+path(brick,'37 24 51 22 55 93H40')+path(red,'37 24 48 24 50 92 40 93 M37 24 49 14 60 15 48 26')+path('#f54e26','8 65 92 53 92 61 8 72')+group('translate(-5 12)',seal)+path(ivory,'59 33 85 37 82 56 56 52')+path('#a07552','64 38 80 40V42L64 40 M62 44 76 46V48L62 46'),
 books:repeat(4,k=>group('translate(0 '+(75-k*19)+') rotate('+[-2,4,0,-6][k]+' 50 9)',path(deep,'8 2H89V19H8')+path([red,'#278170','#d97624','#246479'][k],'7 1 Q2 8 7 18H92V14H24V4H92V1')+path(ivory,'22 4H91Q86 8 91 14H22')+path('#d19761','23 4H91V6H23 M50 9H90V10H50 M26 12H68V13H26')+path(light,'10 2H12V16H10 M17 2H18V16H17')))+path('#b21c28','60 38 76 37 76 74 67 65 60 74')+path('#f34a31','60 38 66 37 66 65 60 74'),
 clock:path('#633220','11 92 20 68H81L91 92')+path(gold,'14 86 23 69H78L88 86')+dot(50,46,42,'#804522')+dot(50,43,41,gold)+dot(50,43,37,'#e07525')+dot(50,43,33,ivory)+repeat(12,k=>group('rotate('+k*30+' 50 43)',path('#64252c','48 13H52V21H48')))+path(deep,'48 45V19H52V45')+'<g class="pt-hand">'+path(brick,'48 45V22H52V45')+'</g>'+dot(50,43,5,'#c04026')+dot(50,43,2,gold),
 till:path('#7b4422','5 70 14 28H83L95 72V91H5')+path('#d17825','13 27H85L89 49H11')+path('#efaa3a','11 50H89L95 72H5')+path('#834328','10 53H85L90 69H9')+path('#eaa442','6 76H94V87H6')+path('#623326','14 79H87V85H14')+path(light,'14 14H74V42H14')+path(ink,'19 19H69V37H19')+repeat(3,j=>dot(30+j*14,28,5,'#faca44')+dot(30+j*14,28,3,'#db8530'))+repeat(12,j=>dot(19+(j%6)*12,57+8*Math.floor(j/6),3,j%3?ivory:'#ff644c'))+path(ivory,'59 48Q50 15 65 7H90Q76 21 83 46')+path('#d29567','67 13H81L80 16H66 M64 21H77V23H64 M64 27H74V29H64')+dot(47,81,6,gold),
 flowers:leaves+repeat(3,k=>group('translate('+[26,72,49][k]+' '+[34,33,23][k]+')',repeat(5,i=>group('rotate('+i*72+')',path(['#f9462d','#ea3670','#f9bd31'][k],'0 1Q-17 -13 -4 -20Q12 -22 9 -5L0 1')+path('#ffffff40','0 0 -4 -20Q12 -22 9 -5')))+dot(0,0,6,light)))+path('#186454','26 57H74L68 93H32')+path(mint,'27 58H48L58 93H32')+path('#2a9474','48 58H68L58 93')+path(light,'21 51H79V62H21')+path('#e8812b','48 51H79V62H48'),
 lantern:dot(50,15,13,gold)+dot(50,15,9,brick)+path('#7c2534','15 34 37 13H63L85 34 78 82H22')+path(red,'14 35H86L78 80H22')+path('#ff722e','24 34H77L70 77H30')+path(light,'33 32H67L63 80H37')+path(ivory,'43 77 39 56 49 39 57 57 55 77')+path('#f35427','14 32 42 13H59L87 32')+path(brick,'15 31 40 15 31 32 M69 31 60 15 87 32')+path(gold,'11 29H89V35H11 M17 77H83V85H17 M27 85H73V92H27')+path(light,'15 29H45V34H15 M24 77H44V83H24'),
 screen:path(deep,'11 12H90V76H11 M35 76H65V87H75V94H25V87H35')+path('#53ada4','6 7H86V71H6')+path('#b3e3bd','6 7H86L81 13H13V64L6 71')+path('#1f655f','86 7 93 16V73L86 71 M6 71 16 77H93L86 71')+path(ink,'15 16H77V57H15')+path('#184b49','15 16H77L15 51')+path('#8efeb1','25 29H31V38H25 M57 29H63V38H57 M34 42H38V46H52V42H56V46H52V50H38V46H34')+dot(75,64,3,light)+path('#379490','24 83H69L81 90H9')+path('#acd589','9 91H81V94H9'),
 mail:path('#eec07b','4 35 49 7 96 35V89H4')+path('#ad592d','4 35H96L48 67')+path(ivory,'17 54 20 13H82V71L18 73')+path('#bb7755','26 23H74V26H26 M26 32H61V35H26 M26 41H72V44H26')+path('#edb968','4 35 52 65 96 35V89H4')+path('#ffdb8e','4 35 47 65 4 89')+path('#ffe3a0','4 88 49 52 96 88')+group('translate(0 16)',seal),
 boat:path('#ffe5ae','44 9 48 73 6 68')+path('#e23c26','49 10 90 65 50 71')+path('#f05e30','49 10 59 67 80 64')+path('#b46734','45 8H50V70H45')+path('#f8bf46','2 53 49 65 98 51 81 84H21')+path('#e68726','49 65 98 51 81 84H48')+path('#fff0c2','2 53 49 65 48 84')+path('#c5e7d7','1 88 19 84 34 88 56 84 75 87 93 82 99 91 6 93')+path('#399eaa','3 91 19 86 38 91 69 86 90 89 95 94 6 95'),
 soup:path('#ffde7f','15 85 85 85 82 93H18')+path('#246975','5 40H95Q90 89 50 89Q14 90 5 40')+path('#62bbb5','7 44H38Q35 75 60 87Q16 90 7 44')+'<ellipse cx="50" cy="41" rx="46" ry="16" fill="#fff1c6"/><ellipse cx="50" cy="42" rx="41" ry="11" fill="#d64522"/>'+path('#8ec350','35 38L49 32 52 41 63 36 58 44 46 43 38 47')+path('#e7dab9','62 46 80 6 88 10 67 47')+path(ivory,'25 24 Q18 18 22 11T25 1Q33 8 27 15T25 24')
};
const tail=svg(56,65,path('#a83a1c','49 62Q0 60 4 2Q45 13 49 62')+path('#ee7020','49 62Q19 50 4 2Q50 14 49 62')+path(ivory,'4 2Q27 9 36 23L21 18 22 29 12 22 8 36Q3 18 4 2'),'pt-tail');
const plane=svg(72,48,path('#fce1af','1 17 70 2 32 44 26 27')+path('#fdf6db','1 17 70 2 25 26')+path('#39ada2','25 26 70 2 31 31 32 45')+path('#dd892d','31 31 70 2 48 44')+path('#fed990','31 31 70 2 48 39'),'pt-airmail');
const wing=svg(90,260,path('currentColor','0 0H90Q79 95 25 158Q41 195 51 260H0')+
 path('#260a22a3','0 0H20Q40 87 12 158L33 260H0')+
 path('#ffbd784f','28 0H49Q43 91 8 149Q33 78 28 0')+
 path('#1c031b8c','55 0H77Q64 88 21 155Q51 79 55 0')+
 path('#fbaf6638','82 0H90Q78 88 27 155L44 252Q19 185 19 159Q61 93 82 0')+
 path(gold,'0 140 35 146 29 162 0 156')+path(light,'0 142 34 147 33 150 0 145')+
 path(gold,'26 151Q41 157 38 169L45 188 32 191 33 171Q33 162 26 151')+dot(36,168,4,light),'pt-wing');
const badge=svg(60,29,path('#481824','1 2H59L40 21 30 27 20 21')+path(gold,'2 0H58L39 19 30 24 21 19')+path('#872823','9 0H51L30 20')+path('#fbd26b','30 1 33 7 39 8 33 11 30 17 27 11 21 8 27 7'),'pt-badge');
const glints=repeat(5,j=>'<i style="--k:'+j+';left:'+((j*19+15)%86+6)+'%;top:'+(10+((j*7)%23))+'%"></i>');
const lift=svg(24,18,path('#662615','3 9 12 2 21 9 18 12 12 7 6 12'));
const spin=svg(30,28,path('#552318','7 9Q10 4 15 4A10 10 0 1 1 6 18L10 17A6 6 0 1 0 11 10L15 13 3 14 4 4'));
const sparks=repeat(9,k=>'<i style="--ix:'+k+';--angle:'+(k-4)*19+'deg"></i>');
const cue='Find Pip! Tap a hiding place.';
const volumeOf=i=>Math.floor(i/5);
const propAt=(i,k)=>sets[volumeOf(i)][2].split(' ')[(k+i%5)%3];
const target=i=>(1+(i*2+Math.floor(i/3))%3)%3;
const puppet=(idx,draw)=>'<span aria-hidden="true" data-part="'+idx+'" class="pt-puppet">'+draw(idx)+(idx===0?tail:'')+'</span>';
const info=(i,found)=>found?lines[i]:cue;
const handle=(i,k)=>'Lift the '+names[propAt(i,k)];
const chapterOf=node=>Number(node.dataset.chapter)-1;
const captionOf=node=>node.querySelector('.pt-note');
export function stage(i,draw,found=false){
 if(!Number.isInteger(i)||!lines[i])return '';
 const [room,dye,,detail]=sets[volumeOf(i)];
 const colleague=BOSSES[i%BOSSES.length].sprite,friend=BOSSES[(i+2)%BOSSES.length].sprite;
 const cast=[0,colleague,friend===colleague?3:friend];
 const controls=repeat(3,k=>{
  const who=cast[(k+3-target(i))%3];
  const open=found&&who===0;
  return '<button class="pt-fold" type="button" data-action="theater" data-flap="'+k+'" aria-label="'+(open?'Pip found':handle(i,k))+'" aria-expanded="'+open+'" style="--step:'+k+'">'+
    puppet(who,draw)+'<span class="pt-cover"></span><span class="pt-tab" aria-hidden="true">'+lift+'</span></button>'
 });
 const painted=typeof room==='string',world=painted?0:room%6;
 return '<section data-chapter="'+(i+1)+'" class="pt-stage'+(found?' pt-found':'')+'" style="--pt-dye:'+dye+'" aria-label="Pop-up scene · '+REGIONS[i].name+'">'+
 '<div class="pt-frame"><div class="pt-set">'+
 '<div aria-hidden="true" class="pt-layers"><div class="pt-backdrop '+(painted?'pt-painted':room>=6?'pt-out':'')+'" style="--wx:'+world%2*100+'%;--wy:'+([0,49,100][Math.floor(world/2)])+'%"></div><div class="pt-fall pt-'+detail+'"></div><div class="pt-floor"></div></div>'+
 '<div class="pt-actors">'+controls+'</div><div class="pt-curtains" aria-hidden="true"></div></div></div>'+
 '<div class="pt-rail"><span class="pt-note" role="status">'+info(i,found)+'</span>'+
 '<button type="button" aria-label="Replay pop-up in chapter '+(i+1)+'" data-action="theater" data-rewind>'+spin+'<small>Replay</small></button></div></section>';
}
function mount(node){
 if(node.dataset.mounted)return;
 const i=chapterOf(node);
 const [room,,,detail]=sets[volumeOf(i)];
 const painted=mailRooms[room]||pressRooms[room]||trainRooms[room]||millRooms[room]||draftRooms[room];
 if(painted)node.querySelector('.pt-backdrop').innerHTML=svg(350,175,painted())+blueline(i+1,target(i)===1)+scribbleGuest(i+1,target(i)===1);
 node.querySelector('.pt-curtains').innerHTML=wing+wing+badge;
 node.querySelector('.pt-fall').innerHTML=glints+(detail==='mole'||detail==='puffin'||i>399&&guestOf(i+1)?passer(i+1,detail):{plane,snail:clerk,smudge:devil(i),duck}[detail]||'');
 node.querySelectorAll('.pt-cover').forEach((cover,k)=>{
  const key=propAt(i,k);
  cover.innerHTML=svg(100,100,props[key],'pt-'+key);
 });
 node.dataset.mounted='1';
}
function unmount(node){
 if(!node.dataset.mounted)return;
 node.querySelectorAll('.pt-cover,.pt-fall,.pt-curtains,.pt-painted').forEach(el=>el.replaceChildren());
 delete node.dataset.mounted;
}
let watcher;
export function observeStages(){
 watcher?.disconnect();
 watcher=null;
 const stages=document.querySelectorAll('.pt-stage');
 if(!stages.length)return;
 if(typeof IntersectionObserver!=='function'){
  stages.forEach(node=>{mount(node);node.classList.add('pt-on')});
  return
 }
 // Distant scenes keep their exact layout and discoveries, with no active
 // animations and no vector scenery. Start the hinges on scroll into view.
 watcher=new IntersectionObserver((entries,observer)=>{
  if(observer!==watcher)return;
  for(const e of entries){
   const node=e.target;
   if(e.isIntersecting)mount(node);else unmount(node);
   node.classList.toggle('pt-on',e.isIntersecting);
  }
 },{threshold:0.12});
 stages.forEach(node=>watcher.observe(node));
}
function rewind(node,i){
 const buttons=Array.from(node.querySelectorAll('.pt-fold'));
 node.querySelector('.pt-sparkle')?.remove();
 const cast=buttons.map(button=>button.querySelector('.pt-puppet'));
 node.classList.remove('pt-found','pt-on');
 buttons.forEach((btn,k)=>{
  btn.prepend(cast[(k+2)%3]);
  btn.setAttribute('aria-expanded','false');
  btn.setAttribute('aria-label',handle(i,k));
 });
 captionOf(node).textContent=cue;
 // Commit the closed pose once, rather than racing the next scroll callback.
 void node.offsetWidth;
 node.classList.add('pt-on');
}
// Returns the one-based chapter number just once per opening. The caller
// owns save data and may preview the same scene in a separate sample.
export function playStage(button){
 const node=button.closest('.pt-stage');
 if(!node)return 0;
 const i=chapterOf(node);
 if(!lines[i])return 0;
 mount(node);
 if(button.hasAttribute('data-rewind')){rewind(node,i);return 0}
 const k=Number(button.dataset.flap);
 if(!Number.isInteger(k)||k<0||k>2)return 0;
 const who=Number(button.querySelector('.pt-puppet').dataset.part);
 const name=who===24?'Redline':COMP[who].name;
 const open=button.getAttribute('aria-expanded')==='true';
 if(who===0&&open){captionOf(node).textContent=lines[i];return 0}
 button.setAttribute('aria-expanded',String(!open));
 button.setAttribute('aria-label',open?handle(i,k):who?'Hide '+name:'Pip found');
 if(who===0){
  const splash=document.createElement('span');
  splash.className='pt-sparkle';
  splash.setAttribute('aria-hidden','true');
  splash.innerHTML=sparks;
  button.querySelector('.pt-puppet').append(splash);
  node.classList.add('pt-found');
  captionOf(node).textContent=lines[i];
  return i+1
 }
 captionOf(node).textContent=open?info(i,node.classList.contains('pt-found')):name+' '+apart[(i+k)%apart.length];
 return 0
}
