// The one schedule for everything new a player meets, across 10,000 levels.
// Why it looks like this: docs/arrivals.md. After a change run arrivals-test.mjs.

// Levels up to here are dealt from this schedule. After it the older boards still run.
export const SETTLED=2000;

// Board rules, easiest to read first. A rule is an obstacle id, or one of cargo, seams, current, restore, portals and wind.
// None may come earlier than in formerRules, or a player who is past its level would never have met it. Parcels
// are the exception: they bring a second kind of goal early. Anyone past 24 gets the card with their first parcel.
export const rules=[
 // Six by level 100.
 [4,'crate'],[12,'bubble'],[24,'cargo'],[42,'tape'],[62,'mailbox'],[84,'slime'],
 // Twelve by 300.
 [112,'copier'],[142,'ink'],[172,'seams'],[204,'safe'],[236,'frost'],[272,'current'],
 // Twenty-five by 1,000.
 [322,'spotlight'],[374,'cache'],[428,'flap'],[482,'memo'],[534,'wind'],[586,'glue'],[638,'foil'],
 [692,'corrugated'],[746,'portals'],[802,'ribbon'],[856,'scorch'],[908,'envelope'],[956,'paperwork'],
 // The rest share 1,001–3,000 with the eight rules of those volumes.
 [1064,'restore'],[1128,'payroll'],[1192,'laminate'],[1304,'cabinet'],[1358,'carbon'],[1408,'lanyard'],[1454,'pod'],
 [1564,'wax'],[1628,'desk'],[1692,'elementseal'],[1804,'press'],[1858,'clock'],[1908,'contract'],[1954,'archivebox'],
 [2064,'staple'],[2128,'vault'],[2192,'magnet'],[2304,'crease'],[2358,'receipt'],[2408,'cocoon'],[2454,'blackout'],
 [2564,'shutter'],[2628,'docket'],[2692,'shredder'],[2804,'colorlock'],[2868,'overtime'],[2934,'audit']
];
// Each later volume's own rules. Add yours here, and ask castOf() which old rules a board may use.
export const volumeRules=[
 [1001,'clips'],[1251,'ticket'],[1501,'blot'],[1751,'pin'],
 [2001,'address'],[2251,'postage'],[2501,'express'],[2751,'letters'],
 [3001,'roller'],[3251,'headline'],[3501,'lantern'],[3751,'letterpress'],
 [4001,'quiet'],[4251,'points'],[4501,'timetable'],[4751,'tunnel'],
 [5001,'sluice'],[5251,'pulp'],[5501,'rejects'],
 // Two in a thousand levels from here on. 6,251 brings a new side of the first one.
 [6001,'tracing'],[6501,'behind']
];
// Folds, and the level that starts with each of the fancier powers, have quiet levels of their own.
export const foldLevels={book:5,tear:28,accordion:94,fusion:156,copy:218};
export const giftLevels={9:'col',74:'kite',123:'fan',184:'stamp',254:'crane'};
// The sixth piece.
export const AIR=58;
// What bosses do. The first is a plain fight, and the others arrive with these reviews.
export const bossMoves=[[10,'boss'],[30,'redline'],[50,'permit'],[80,'recolor']];
// Coworkers, by portrait number: three by level 60, then further and further apart. Each joins after a boss with
// their own face, which comes round every 300 levels. arrivals-test.mjs checks that. Pip is there from the start.
export const staffLevels={1:10,3:30,5:60,9:100,13:160,18:250,4:340,20:440,19:560,10:710,22:890,15:1100,12:1350,11:1620,14:1970,21:2380,8:2780,
 16:3210,7:3970,2:6020,17:7120,6:8150,23:9900};
// One colleague from each later volume. Places only. Nobody here can be hired yet.
export const laterStaff=[[3500,'Smudge'],[4250,'The conductor'],[4750,'Mr. Puffin'],[5500,'Blueline'],[6500,'Scribble'],[7500,'volume eight'],[8500,'volume nine'],[9500,'volume ten']];
// What a boss pays when nobody joins and nobody gains a rank.
export const BOUNTY=30;
// Features around the board are in schedule.mjs. Rules, folds and powers stay off their levels. arrivals-test.mjs checks it.

// Rules that look or play alike. Two of a family never arrive back to back or share a cast.
export const families=[
 ['crate','corrugated','envelope'],['tape','glue','staple','frost','lanyard'],['slime','laminate','wax','crease'],
 ['ink','carbon','blackout','scorch'],['safe','cabinet','archivebox','desk','vault'],['memo','payroll','contract','docket'],
 ['receipt','audit','colorlock','elementseal'],['clock','overtime','shutter'],['press','shredder']
];
export const alike=(a,b)=>a!==b&&families.some(f=>f.includes(a)&&f.includes(b));
// Rules that change how pieces move. Two at once is plenty, and some pairs get in each other's way.
export const terrain={flap:'fold',cargo:'cargo',seams:'seams',current:'current',restore:'restore',portals:'portals',wind:'wind'};
export const apart=[['cargo','wind','restore'],['cargo','current'],['cargo','portals'],['cargo','flap'],['pod','wind'],['pod','current'],['pod','portals'],['pod','flap'],['pod','restore'],
 ['portals','current','flap'],['foil','vault'],['colorlock','receipt','elementseal'],['press','blackout','shredder'],['clock','overtime','crease','shutter'],['tape','glue','staple','frost','lanyard']];
export const clash=(a,b)=>apart.some(g=>g.includes(a)&&g.includes(b));
// What a rule brings along. A press is also an ink board.
export const brings={press:['ink'],blackout:['ink'],shredder:['ribbon'],pod:['cargo']};
// What a boss can throw.
export const thrown=['crate','slime','bubble','ink','ribbon','frost','glue','staple','wax','paperwork'];

// The cast: the few old rules that twenty levels may use, bosses included.
export const STRETCH=20,AWAY=40;
export const castSize=level=>level<=80?4:level<=300?5:6;
const casts=[];
function cast(k){
 for(let i=casts.length;i<=k;i++){
  const from=i*STRETCH+1,to=from+STRETCH-1,size=castSize(from);
  const open=rules.filter(([n])=>n<=to),known=open.filter(([n])=>n<from).map(([,r])=>r);
  const fresh=open.filter(([n])=>n>=from).map(([,r])=>r),last=open.filter(([n])=>n>=from-STRETCH&&n<from).map(([,r])=>r);
  const list=[],gone=r=>{let n=1;while(n<=i&&!casts[i-n].includes(r))n++;return n};
  const fits=r=>!list.some(x=>x===r||alike(x,r)||clash(x,r))&&list.filter(x=>terrain[x]).length+!!terrain[r]<=2;
  const add=(r,must)=>{
   const all=[r,...(brings[r]||[]).filter(x=>!list.includes(x))];
   if(list.length+all.length<=size&&(must||all.every(fits)))list.push(...all.filter(x=>!list.includes(x)));
  };
  for(const r of fresh)add(r,true);
  for(const r of last)add(r);
  // Somebody the boss can throw, then whoever has been away longest.
  const waiting=known.filter(r=>!list.includes(r)).map((r,at)=>({r,wait:gone(r)+at*.01+(i*7+at*5)%3*.3})).sort((a,b)=>b.wait-a.wait).map(x=>x.r);
  if(!list.some(r=>thrown.includes(r)&&known.includes(r))){const r=waiting.find(r=>thrown.includes(r)&&fits(r));if(r)add(r)}
  for(const r of waiting)add(r);
  casts.push(list);
 }
 return casts[k];
}
export const castOf=level=>cast(Math.floor((level-1)/STRETCH)).slice();

// Everything in order: [level, sort, id].
export const timeline=(features=[])=>[
 ...rules.map(([n,id])=>[n,'rule',id]),...volumeRules.map(([n,id])=>[n,'rule',id]),
 ...Object.entries(foldLevels).map(([id,n])=>[n,'fold',id]),...Object.entries(giftLevels).map(([n,id])=>[+n,'power',id]),
 [AIR,'piece','air'],...bossMoves.map(([n,id])=>[n,'boss',id]),...features.map(f=>[f.at,'feature',f.id])
].sort((a,b)=>a[0]-b[0]);

// What the game taught before this schedule. Saves from then keep what their level had given them.
export const formerRules=[
 [4,'crate'],[12,'bubble'],[18,'mailbox'],[24,'tape'],[33,'slime'],[42,'cargo'],[51,'safe'],[58,'seams'],[66,'copier'],[74,'ink'],[82,'cache'],[92,'frost'],
 [112,'flap'],[132,'spotlight'],[152,'current'],[172,'foil'],[192,'cabinet'],[212,'restore'],[234,'memo'],[252,'portals'],[272,'ribbon'],[292,'wind'],
 [314,'envelope'],[334,'payroll'],[354,'corrugated'],[374,'pod'],[394,'glue'],[414,'carbon'],[434,'laminate'],[454,'paperwork'],[474,'lanyard'],[494,'press'],
 [513,'archivebox'],[534,'desk'],[554,'staple'],[574,'elementseal'],[594,'scorch'],[614,'wax'],[634,'cocoon'],[653,'contract'],[674,'shutter'],[694,'vault'],
 [713,'shredder'],[734,'crease'],[754,'clock'],[774,'docket'],[794,'blackout'],[814,'colorlock'],[842,'receipt'],[872,'overtime'],[903,'magnet'],[933,'audit']
];
// Two older fold tables, oldest first.
export const formerFolds=[{book:5,copy:12,accordion:16,tear:19,fusion:24},{book:5,tear:15,accordion:29,fusion:55,copy:78}];
export const formerGifts={9:'col',21:'kite',31:'fan',44:'stamp',63:'crane'},FORMER_AIR=37;
