import {mailBudgets} from './mail-budgets.mjs';
// The Mail Room, cases 2,001–3,000. Same rhythm as Employee Benefits: a rule
// board opens every chapter, another lands in slot seven and a boss closes it.
// Keep the central nine squares intact so every rule fits every silhouette.
export const mailCutouts=[
 ['Parcel tag','3579999a9','A string hole sits below a pointed tab.'],
 ['Pillar box','799799979','Two collars pinch a wide post box.'],
 ['Mail sack','d57999997','Two tied corners open into a full sack.'],
 ['Airmail wing','v9999nnll','The sheet tapers along one trailing edge.'],
 ['Sorting rack','99a999a99','Two slots line up in the middle lane.'],
 ['Letter scale','995799977','A flat pan rests on a wide base.'],
 ['Wax stamp','x79999977','A short grip widens into a heavy seal.'],
 ['Postbag','bd9999997','Two straps hang over a deep bag.'],
 ['Trolley','oo99999aa','A raised rail rolls on two wheels.'],
 ['Turnpike','kk9999jjj','One lane enters high and leaves low.'],
 ['Express van','nnv99999d','A sloped hood sits over two wheels.'],
 ['Ferry ticket','9v9w9v9w9','Small notches alternate down both sides.'],
 ['Coin chute','llnv99755','Drops slide from one corner to the slot.'],
 ['Brass scoop','ww7777755','A long edge pours toward a narrow lip.'],
 ['Semaphore','jv99999wk','Two flags point in opposite directions.'],
 ['Lost shelf','9w99v99w9','Three bites break up a full cabinet.'],
 ['Bicycle bell','377999935','A round bell sits on a tiny clamp.'],
 ['Signal box','777999b99','A low window opens above the track.'],
 ['Pigeon loft','3579999q9','Two nesting holes sit under a steep roof.'],
 ['Grand sorting hall','a7999997a','Split doors open at both ends of the hall.']
];
const jobs=[
 'foil legal mailrun network shredding meeting interview timeclock',
 'slime retrieval current news expense finalaudit security appeal',
 'teatime airmail storm frost late fold cashbox archive',
 'chromatic portals duplicate drawers delivery spotlight tapes foil',
 'repair allhands wind payday desks namebadges security pods',
 'walls windows rescue mixed restore auditwind cashbox audit',
 'shutters creases expense workshop scorch finalaudit magnetic seams',
 'strongroom namebadges repair airmail press teatime wind retrieval',
 'papertrail restore chromatic auditwind double delivery windows archive',
 'appeal pods creases payday seams workshop drawers magnetic',
 'strongroom interview desks network rescue audit late timeclock',
 'current duplicate slime double walls news mailrun legal',
 'frost allhands security airmail teatime storm shutters fold',
 'meeting chromatic delivery mixed portals cashbox tapes spotlight',
 'slime foil payday archive scorch pods current news',
 'fold press frost storm rescue audit security drawers',
 'cashbox spotlight desks tapes papertrail mailrun portals legal',
 'foil finalaudit expense walls wind shredding repair namebadges',
 'delivery strongroom chromatic windows restore auditwind shutters late',
 'duplicate creases meeting seams payday double magnetic pods'
].map(row=>row.split(' '));
const rules=['address','postage','express','letters'],callbacks=['clips','ticket','blot','pin'];
const reviews=['seams','press','wind','current','restore','storm','magnetic','workshop','audit','repair','walls','payday'];
const variations=['','wind','current','seams','portals'];
const starters=['fan','row','crane','plane','stamp','col','kite','bomb'];
const center=[30,31,32,39,40,41,48,49,50];
export function drawMail(campaign,shapes,recipes,page,debuts){
 const combos=new Set(campaign.map(c=>[c.recipe,c.shape,c.extra].join('/')));
 const local=shapes.slice(120,140);
 for(const [volume,series] of jobs.entries()){
  const emblem=local[volume].id,era=Math.floor(volume/5),open=reviews.filter(id=>!series.includes(id));
  debuts[2001+volume*50]=emblem;
  for(let chapter=0;chapter<5;chapter++){
   const used=new Set(),featured=[0,2,5,8,9][chapter];
   for(let slot=0;slot<10;slot++){
    const level=campaign.length+1,boss=slot===9;
    // Slot seven revisits a mail rule. Once per volume it brings back a fastener.
    const rule=slot===0?rules[era]:slot!==6?null:chapter===2?callbacks[volume%4]:rules[(volume+chapter)%(era+1)];
    const id=rule?(slot?'mailroom':'first'):boss?open[(volume+chapter*2)%open.length]:series[((slot>6?slot-2:slot-1)*3+chapter*5)%8];
    const spec=recipes[id],cargo=spec.feature.startsWith('cargo');
    // Letters need straight drops, so they skip wind, foldgates and moving strips.
    const options=rule==='letters'?['','seams']:rule?[variations[(volume+chapter+(slot?2:0))%5],...variations]:
     cargo?spec.feature==='cargo'?['','seams']:['']:
     ['portals','restore','wind','current','','seams'].filter(f=>f!==spec.feature&&
      (!['fold','portals','current'].includes(spec.feature)||!['portals','current'].includes(f)));
    const teaching=slot===0&&chapter===0&&volume%5===0;
    const length=120+volume+1,candidates=[featured===slot?emblem:spec.shapes[(slot+volume*2+chapter)%spec.shapes.length]];
    for(let k=0;k<length;k++)candidates.push(shapes[(level*29+k*53)%length].id);
    let sheet;
    for(const shape of candidates){
     if(used.has(shape)||slot!==featured&&shape===emblem)continue;
     const board=shapes.find(s=>s.id===shape);
     if(rule&&(board.n!==9||!center.every(i=>board.mask[i])))continue;
     if(!rule&&board.mask.filter(Boolean).length<47)continue;
     for(let k=0;k<options.length;k++){
      const extra=teaching?'':options[(k+(rule?0:level+volume*2+chapter))%options.length];
      if(['shelves','quadrants'].includes(shape)&&[extra,spec.feature].includes('restore'))continue;
      const key=[id,shape,extra].join('/');
      if(combos.has(key))continue;
      const colors=rule||boss||cargo||slot%3===2||extra==='restore'||spec.feature==='restore'?5:6;
      const amount=spec.types.length?Math.max(spec.types.length,boss?5:cargo?4:5+Math.floor(slot/3)):0;
      sheet=page(id,shape,45,amount,colors,extra);
      if(rule){
       sheet.fastener=rule;
       // A fresh rule grows across its five volumes. Old ones return at full size.
       sheet.tier=teaching?0:rule===rules[era]?Math.min(4,Math.max(1,volume%5+(slot&&chapter>2?1:0))):2+(volume+chapter)%3;
      }
      sheet.collection=19+era+Math.floor(slot/2);
      sheet.collectFoil=id==='foil';
      if(boss)sheet.bossHP=level===3000?460:310+volume*4+chapter*9;
      else if(['security','foil','strongroom'].includes(id))sheet.giftPower='crane';
      else if(slot===3||slot===7)sheet.giftPower=starters[(level+volume)%starters.length];
      used.add(shape);combos.add(key);break;
     }
     if(sheet)break;
    }
    if(!sheet)throw Error('Missing layout at '+level);
    const [seed,moves,colors]=mailBudgets[level-2001]||[0,45,sheet.colors];
    Object.assign(sheet,{seed,moves,colors});
    campaign.push(sheet);
   }
  }
 }
}
