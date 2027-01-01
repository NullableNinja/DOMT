import {benefitsBudgets} from './benefits-budgets.mjs';
// Each volume introduces a new die-cut. Keep the central nine squares intact
// so that mark placement is independent of the silhouette.
export const cutouts=[
 ['Union badge','557999975','A badge narrows toward the collar.'],
 ['Twin hooks','bb9999753','A pair of hooks meet above the point.'],
 ['Break bell','357999599','Cut through the clapper to ring the bell.'],
 ['Covered cup','777999775','Shallow edges leave a deep central cup.'],
 ['Fire escape','jjv999wkk','The stairs change direction at the landing.'],
 ['Transit pass','vv79997ww','Offset corners flank the ticket.'],
 ['Turnstile','aa79997aa','Split arms branch off the hub.'],
 ['Rain hood','3579999bb','Two long straps hang below the hood.'],
 ['Footbridge','bb99999aa','Wide planks join two pairs of posts.'],
 ['Train window','799777997','The frame dips inward midway down.'],
 ['Ink bottle','555999997','A short neck opens into a pool.'],
 ['Blotter pad','v9799979w','Two opposite corners are missing.'],
 ['Umbrella stand','dd9999755','Umbrella handles curl over the top.'],
 ['Bean sprout','aa9997555','Narrow tendrils feed a sturdy root.'],
 ['Garden gate','5799999dd','Split the gate from the rounded top.'],
 ['Pinwheel','jjn999okk','Two offset wings wrap around a pivot.'],
 ['Signal flag','nn99997jj','The flag wraps around a low pole.'],
 ['Parade float','5579999aa','Two wheels balance a broad platform.'],
 ['Round table','579999975','The widest lanes meet in the middle.'],
 ['Open door','7999999bb','An arch opens over two long steps.']
];
const jobs=[
 'walls repair mailrun duplicate frost network shutters late',
 'slime tapes storm rescue creases workshop magnetic meeting',
 'teatime spotlight interview allhands drawers delivery expense audit',
 'payday namebadges security fold audit legal current airmail',
 'scorch press repair shutters wind papertrail appeal chromatic',
 'delivery seams mailrun current network shutters tapes namebadges',
 'desks portals frost legal finalaudit news duplicate late',
 'slime restore magnetic drawers delivery wind legal repair',
 'walls security auditwind expense workshop allhands shutters rescue',
 'teatime spotlight double cashbox payday storm tapes archive',
 'papertrail press repair workshop duplicate interview fold delivery',
 'creases tapes allhands restore strongroom finalaudit audit network',
 'slime magnetic cashbox rescue frost shutters news meeting',
 'pods workshop fold walls current delivery mailrun shutters',
 'network auditwind duplicate late shutters appeal legal interview',
 'storm interview allhands rescue legal chromatic cashbox frost',
 'shredding mailrun repair double expense press scorch network',
 'meeting papertrail workshop delivery appeal shutters airmail spotlight',
 'desks magnetic duplicate security auditwind rescue timeclock namebadges',
 'late interview news finalaudit workshop shutters portals allhands'
].map(row=>row.split(' '));
const rules=['clips','ticket','blot','pin'];
const variations=['','wind','current','seams','portals'];
const starters=['row','plane','kite','bomb','col','stamp','fan','crane'];
export function drawBenefits(campaign,shapes,recipes,page,debuts){
 const combos=new Set(campaign.map(c=>[c.recipe,c.shape,c.extra].join('/')));
 const featureShapes=shapes.slice(100);
 for(const [volume,series] of jobs.entries()){
  const emblem=featureShapes[volume].id;
  debuts[1001+volume*50]=emblem;
  const era=Math.floor(volume/5);
  for(let chapter=0;chapter<5;chapter++){
   const used=new Set();
   const featured=chapter===0?0:chapter===1?3:chapter===2?6:chapter===3?8:9;
   const review=['seams','press','wind','current','first','restore','storm','magnetic','workshop','audit'].filter(id=>!series.includes(id)&&id!=='first')[chapter];
   for(let slot=0;slot<10;slot++){
    const level=campaign.length+1,boss=slot===9;
    const rule=slot===0?rules[era]:slot===6?rules[(volume+chapter)%(era+1)]:null;
    const id=rule?(slot?'benefits':'first'):boss?review:series[((slot>6?slot-2:slot-1)+3*chapter)%8];
    const spec=recipes[id],cargo=spec.feature.startsWith('cargo');
    const options=rule?[variations[(volume%5+chapter+(slot?1:0))%5],'','wind','current','seams','portals']:
     cargo?spec.feature==='cargo'?['','seams']:['']:
     ['wind','seams','portals','restore','current',''].filter(f=>f!==spec.feature&&
       (!['fold','portals','current'].includes(spec.feature)||!['portals','current'].includes(f)));
    const candidates=[featured===slot?emblem:spec.shapes[(slot+volume+chapter)%spec.shapes.length]];
    const length=100+volume+1;
    for(let k=0;k<length;k++)candidates.push(shapes[(level*23+k*37)%length].id);
    let sheet;
    for(const shape of candidates){
     if(used.has(shape)||slot!==featured&&shape===emblem)continue;
     const board=shapes.find(s=>s.id===shape);
     if(rule&&(board.n!==9||![30,31,32,39,40,41,48,49,50].every(i=>board.mask[i])))continue;
     if(!rule&&board.mask.filter(Boolean).length<47)continue;
     for(let k=0;k<options.length;k++){
      const extra=options[(k+(rule?0:level+volume+chapter))%options.length];
      if(['shelves','quadrants'].includes(shape)&&[extra,spec.feature].includes('restore'))continue;
      const key=[id,shape,extra].join('/');
      if(combos.has(key))continue;
      const colors=rule||boss||cargo||slot%3===1||extra==='restore'||spec.feature==='restore'?5:6;
      const amount=spec.types.length?Math.max(spec.types.length,boss?5:cargo?4:5+Math.floor(slot/3)):0;
      sheet=page(id,shape,45,amount,colors,extra);
      if(rule)sheet.fastener=rule;
      sheet.collection=18+era+Math.floor(slot/2);
      sheet.collectFoil=id==='foil';
      if(boss)sheet.bossHP=level===2000?430:300+volume*3+chapter*9;
      else if(['security','foil','strongroom'].includes(id))sheet.giftPower='crane';
      else if(slot===3||slot===7)sheet.giftPower=starters[(level+volume)%starters.length];
      used.add(shape);combos.add(key);break;
     }
     if(sheet)break;
    }
    if(!sheet)throw Error('Missing layout at '+level);
    const [seed,moves,colors,goal,obstacles]=benefitsBudgets[level-1001];
    Object.assign(sheet,{seed,moves,colors});
    if(goal)Object.assign(sheet,boss?{bossHP:goal}:{collection:goal,collectFoil:true});
    if(obstacles)sheet.amount=obstacles;
    campaign.push(sheet);
   }
  }
 }
}
