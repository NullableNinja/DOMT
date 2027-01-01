// All collectible rules are derived from existing achievements or stable ids.
// No prices, prose, sprite URLs or generated markup are stored in a save.
import {isOpen,opensText} from './schedule.mjs';
import {stage} from './theater.mjs';
import {VOLUMES,REGIONS,DEPARTMENTS} from './office.mjs';
import {rivalInfo,rivalWon} from './rival.mjs';
import {roomCount,roomTier} from './renovate.mjs';
import {stampArt} from './album.mjs';

export function prepareExtras(s){
 const x=s.extras??={};
 for(const key of ['found','rooms','rivals','mixes','read'])x[key]??={};
 return x
}
const count=obj=>Object.keys(obj||{}).length;
const pad=n=>String(n).padStart(2,'0');
const series=(n,get)=>Array.from({length:n},(_,i)=>get(i+1));
const link=(a,title,id='',style='ah-gold')=>'<button class="'+style+'" data-action="'+a+'" data-id="'+id+'">'+title+'</button>';
const envelope=(i,extra='')=>'<span aria-hidden="true" class="ah-envelope '+extra+'"><b>'+pad(i)+'</b><i>✦</i></span>';
export const mixes=['barrage','squadron','big-pop','confetti-storm'];
export function collectMixes(s,board,frames){
 if(!['journey','replay','payday','bonus'].includes(s.mode)||board.testId||board.practiceRival||board.lab||board.previewBonus)return;
 for(const frame of frames)for(const fx of frame.powerFX||[]){
  if(fx.combined&&mixes.includes(fx.combo))s.extras.mixes[fx.combo]=true
 }
}
const tales=[
 ['A Chair With Benefits','Earn a star on level 3.',s=>!!s.stars[3],
 'Pip found the chair at six. It was still warm. He took it to Lost & Found, where it promptly took a number.',
 'The clerk put a label on the seat. “If unclaimed after thirty days, return to owner.” Under Owner, the chair wrote “Me.”'],
 ['A Small Deduction','Bank coins in any Payday room.',s=>Object.values(s.paydays||{}).some(n=>n>0),
 'A blue envelope arrived for Mr. C. Hair. Inside were three coins and a bill for standing desks.',
 'Pip checked the back. Somebody had been paying this chair for eleven years. Somebody else had been sitting on its wages.'],
 ['Escape Clause','Mix a Rocket with a Popper.',s=>s.extras.mixes.barrage,
 'The noise in the mailroom gave the chair its chance. It rolled down the hall, towing eleven years of receipts.',
 'Pip went after it. On the third landing he found a little wheel, still turning.'],
 ['The Only Witness','Install your first HQ renovation.',s=>roomCount(s)>0,
 'The lamp had seen everything. It had also seen nothing. Its pull cord had been within easy reach of the suspect.',
 'Pip put the wheel in its pool of light. On the axle, in tiny brass letters, was the word “Nights.”'],
 ['Return Flights','Mix two Paper Airplanes.',s=>s.extras.mixes.squadron,
 'Pip sent a plane to every floor asking who worked nights. Two came back, both addressed to each other.',
 'He held them against the window. The perforations lined up to make a single word. “Up.”'],
 ['The Expense Detective','Beat Redline in any prize race.',s=>series(20,i=>rivalWon(s,i)).some(Boolean),
 'Redline billed the investigation for one magnifying glass. He spent the next hour making the bill look smaller.',
 'Under the lens the wheel was covered in tiny gray hairs. “Mouse,” said Redline. “Or a very old wheel.”'],
 ['Floor Thirteen and a Half','Find Pip in a completed pop-up.',s=>count(s.extras.found)>0,
 'Pip stepped into the lift. One of the buttons was asleep. He pressed it gently.',
 'The doors opened between floors. A narrow streak of red paint led down the long hall to Night Reception.'],
 ['The Night Porter','Collect three chapter stamps.',s=>count(s.stamps)>=3,
 'The chair was holding a sleeping mouse. His feet were bandaged. A time card beside him said he had been on duty since Tuesday.',
 '“Which Tuesday?” whispered Pip. The chair put one wooden arm across the little mouse and pointed to the year.'],
 ['Under Review','Mix two Paper Poppers.',s=>s.extras.mixes['big-pop'],
 'Pip sent a request for paid leave. The shredder ate it, sighed, and spat out a small blue strip marked Duplicate.',
 'The chair had applied every week for eleven years. Every week, the request had been filed under Furniture.'],
 ['A Standing Ovation','Mix two Confetti Bombs.',s=>s.extras.mixes['confetti-storm'],
 'At nine the next morning every chair in the Department rolled into the boardroom. The directors had to stand.',
 'The vote took seven minutes. The minutes took seven hours. In the end the porter got his leave, and the chairs got their own union.'],
 ['Terms of Employment','Finish all three projects on one HQ floor.',s=>DEPARTMENTS.some((_,i)=>roomTier(s,i)===3),
 'Pip shook the chair’s arm. “What will you do with your back pay?”',
 '“A ramp,” the chair wrote. Then, after some thought, “And a cushion for the lift button.”'],
 ['The First Morning','Stamp the other eleven letters.',s=>series(11,i=>s.extras.read[i]).every(Boolean),
 'At sunrise the chair took the empty office by the window. Someone had left it a mug of coffee.',
 'A mouse in slippers padded in carrying a little wheel. He fitted it, gave it a spin, and pulled up a chair. For once, nobody asked either of them to work.']
];
export const secretAt=(s,i)=>!!(tales[i-1]&&tales[i-1][2](s));
export const availableSecrets=s=>series(tales.length,i=>i).filter(i=>secretAt(s,i));
export function stampSecret(s,i){
 if(!Number.isInteger(i)||!secretAt(s,i)||s.extras.read[i])return false;
 s.extras.read[i]=true;return true
}
export const printIds=[...series(20,i=>'r'+i),...series(12,i=>'h'+i),...series(6,i=>'e'+i)];
export function ownsPrint(s,id){
 if(!printIds.includes(id))return false;
 const i=+id.slice(1);
 return id[0]==='r'?rivalWon(s,i):id[0]==='h'?!!s.extras.read[i]:!!roomTier(s,i-1)
}
const rush=['High Filing','The Other Penny','Dress Rehearsal','By the Book','Plug & Pray','Rolling Stock','Indoor Weather','Pocket Change','Soup Supervisor','Pirate Radio','Battery Included','Last Orders','Snowed In','Open Drawer','Clocked Out','Two Lights','Quiet, Please','Maximum Approval','A Little Behind','Paid Vacation'];
const mistakes=[
 [2,'Boximus','Director of Unpacking','Has not emerged from his office since shipping.'],
 [8,'Abacus','Chief Rounding Error','There are three kinds of numbers. Large and small.'],
 [11,'Rota','Monday Inspector','Made the week nine days long. Took two off.'],
 [15,'Shredder','Document Preservation','Every record is now available in seventeen parts.'],
 [16,'Byte','Pest Control','Found the bug. Built it a terrarium.'],
 [23,'CEO','Unpaid Intern','Asked for a raise. Approved it personally.']
];
function printInfo(id){
 const i=+id.slice(1),t=id[0],r=t==='r',h=t==='h',m=mistakes[i-1];
 const title=r?rush[i-1]:h?tales[i-1][0]:m[1];
 const type=r?'Rival portrait':h?'Holographic stamp':'Incorrect ID';
 const sub=r?VOLUMES[i-1]:h?'Night Mail':m[2];
 const detail=r?rivalInfo(i).quote:h?'The postmark only appears when the light hits the paper.':m[3];
 const how=r?'Win “'+rivalInfo(i).name+'” after level '+rivalInfo(i).level+'.':h?'Open and stamp Night Mail '+pad(i)+'.':'Install one renovation in '+DEPARTMENTS[i-1].name+'.';
 return {i,t,title,type,sub,detail,how}
}
function redPortrait(i){
 const k=i-1;
 return '<span class="ah-red" style="--x:'+k%4*(100/3)+'%;--y:'+Math.floor(k/4)*25+'%"></span>'
}
export function mailArt(i){
 const k=i-1;
 return '<span role="img" aria-label="'+tales[k][0]+'" class="ah-art" style="--x:'+k%3*50+'%;--y:'+Math.floor(k/3)*(100/3)+'%"></span>'
}
function printArt(id,draw){
 const {i,t,title,sub}=printInfo(id);
 return '<span class="ah-print ah-'+t+'">'+(t==='r'?redPortrait(i):t==='h'?mailArt(i)+stampArt(i):draw(mistakes[i-1][0]))+
  '<span class="ah-nr">'+(t==='r'?'R':t==='h'?'H':'ID')+' · '+pad(i)+'</span><strong>'+title+'</strong>'+(t==='e'?'<small>'+sub+'</small>':'')+'</span>'
}
export function pinnedPrint(s,draw){
 return ownsPrint(s,s.extras.display)?'<button class="ah-pinned" data-action="print-view" data-id="'+s.extras.display+'" aria-label="View pinned Misprint">'+printArt(s.extras.display,draw)+'</button>':''
}
export function pinPrint(s,id){
 if(!ownsPrint(s,id))return false;
 if(id===s.extras.display)delete s.extras.display;
 else{s.pin=0;s.extras.display=id}
 return true
}
const head=(title,sub,back='extras')=>'<header class="ah-header">'+'<button class="ah-back" data-action="'+back+'" aria-label="'+(back==='map'?'Back to cases':'Back to After Hours')+'">‹</button>'+'<div><small>'+sub+'</small><h1>'+title+'</h1></div></header>';
export function printsPage(s,draw,seriesId='r',demo=false){
 const received=printIds.filter(id=>ownsPrint(s,id)),list=printIds.filter(id=>id[0]===seriesId);
 return '<section class="sectionwrap ah">'+head('Misprints',demo?'Sample collection · No rewards':received.length+' / '+printIds.length+' collected')+
 '<div class="ah-filter">'+['Portraits','Foil stamps','Staff IDs'].map((label,k)=>'<button aria-pressed="'+('rhe'[k]===seriesId)+'" data-action="print-filter" data-id="'+'rhe'[k]+'">'+label+'</button>').join('')+'</div>'+
 '<p class="ah-guide">'+(demo?'Tap a sample to inspect its artwork.':({r:'Win Redline’s races to collect limited portraits.',h:'Stamp letters in Night Mail to reveal the foil artwork.',e:'Renovate a department to uncover a faulty employee badge.'})[seriesId])+'</p>'+
 '<div class="ah-prints">'+list.map(id=>{
  const has=demo||ownsPrint(s,id),i=+id.slice(1);
  return '<button data-action="print-view" data-id="'+id+'" aria-label="'+(has?printInfo(id).title:'Locked '+printInfo(id).type+' '+i)+'">'+(has?printArt(id,draw):'<span class="ah-reverse"><b>✦</b><strong>'+pad(i)+'</strong><small>Under seal</small></span>')+'</button>'
 }).join('')+'</div>'+link(demo?'prints':'sample-prints',demo?'My collection':'Preview all artwork','','ah-plain')+'</section>'
}
export function printDetails(s,id,draw,demo=false){
 const {t,i,type,title,sub,detail,how}=printInfo(id),has=ownsPrint(s,id);
 return '<div class="ah-detail"><small>'+(demo?'Sample · ':'')+type+' &nbsp; '+pad(i)+'</small><h2>'+(has||demo?title:'Under seal')+'</h2>'+
 (has||demo?'<button class="ah-inspect" data-action="shine" aria-label="Tilt the print">'+printArt(id,draw)+'</button><h3>'+sub+'</h3><p>'+detail+'</p>':'<p>'+how+'</p>')+
 (demo?'':has?link('print-pin',s.extras.display===id?'Remove from desk':'Pin to desk',id):link(t==='r'?'rivals':t==='h'?'mail':'studio',t==='r'?'See races':t==='h'?'Night Mail':'Renovate HQ',i-1))+
 link(demo?'sample-prints':'prints','Browse Misprints',t,'ah-plain')+'</div>'
}
export function mailPage(s,demo=false){
 const available=availableSecrets(s),seen=count(s.extras.read);
 return '<section class="sectionwrap ah">'+head('Night Mail',demo?'Sample edition · All letters open':seen+' / 12 letters stamped')+
 '<div class="ah-mail-cover">'+mailArt(1)+'<div><small>The midnight case files</small><h2>The Chair That Quit</h2></div></div>'+
 '<p class="ah-guide">'+(demo?'Read freely. Stamps and rewards stay in the sample.':'Open a letter to read it and stamp it for your collection. Tap a seal for its clue.')+'</p>'+
 '<div class="ah-mails">'+tales.map(([title,clue],k)=>{
 const id=k+1,open=demo||secretAt(s,id),read=!demo&&s.extras.read[id];
 return '<button class="ah-letter '+(open?'ready':'')+'" data-action="letter" data-id="'+id+'">'+(open?mailArt(id):envelope(id))+
  '<span><small>'+pad(id)+' &nbsp; '+(read?'Stamped ✓':open?'Open letter':'Sealed')+'</small><b>'+(open?title:clue)+'</b></span><em>›</em></button>'
 }).join('')+'</div>'+link(demo?'mail':'mail-demo',demo?'My letters':'Read a sample edition','','ah-plain')+'</section>'
}
export function letterPage(s,id,demo=false){
 const [title,clue,,start,end]=tales[id-1],open=demo||secretAt(s,id),read=!!s.extras.read[id];
 if(!open)return '<div class="ah-detail">'+envelope(id)+'<h2>Sealed letter '+pad(id)+'</h2><p>'+clue+'</p><p>Practice and sample runs keep your case file unchanged.</p>'+
 (id===2?link('paydays','Find a Payday room'):id===6?link('rivals','Race Redline'):id===7?link('journal','Open storybook'):id===8?link('album','Collect stamps'):id===4||id===11?link('studio','Renovate HQ',0):id===12?link('close','Find the missing letters'):link('map','Back to cases'))+'</div>';
 return '<div class="ah-open"><small>'+(demo?'Sample · ':'')+'Night Mail &nbsp; '+pad(id)+' / 12</small><h2>'+title+'</h2>'+mailArt(id)+'<p>'+start+'</p><p>'+end+'</p>'+
 (demo?'':read?link('print-view','View foil stamp','h'+id):link('stamp-letter','Stamp this letter',id))+
 '<div class="ah-letter-nav">'+(id>1?link('letter','‹ Previous',id-1,'ah-plain'):'')+link('close','Letters','','ah-plain')+(id<12&&(demo||secretAt(s,id+1))?link('letter','Next ›',id+1,'ah-plain'):'')+'</div></div>'
}
export function theaterSample(i,draw){
 return '<section class="sectionwrap ah ah-sample">'+head(REGIONS[i].name,'Sample · Chapter '+(i+1)+' / '+REGIONS.length)+
 stage(i,draw,false)+'<div class="ah-skip">'+'<button class="ah-back" data-action="turn-sample" data-id="'+(i+REGIONS.length-1)%REGIONS.length+'" aria-label="Previous scene">‹</button>'+
 '<select aria-label="Choose a volume" id="playbill">'+VOLUMES.map((v,k)=>'<option value="'+k+'" '+(Math.floor(i/5)===k?'selected':'')+'>'+pad(k+1)+' · '+v+'</option>').join('')+'</select>'+'<button class="ah-back" data-action="turn-sample" data-id="'+(i+1)%REGIONS.length+'" aria-label="Next scene">›</button>'+'</div>'+
 '<p class="ah-guide">Lift a flap to find Pip. Replay to shuffle the hiding spots. Sample discoveries stay here.</p>'+link('book-demo','See it in the book')+link('journal','My storybook','','ah-plain')+'</section>'
}
export function lobby(s,draw){
 const ready=availableSecrets(s).filter(i=>!s.extras.read[i]).length,won=series(20,i=>rivalWon(s,i)).filter(Boolean).length;
 const racing=isOpen(s,'races');
 const card=(action,sample,name,desc,art,cta)=>'<article class="ah-tile'+(action==='rivals'&&!racing?' later':'')+'"><button data-action="'+action+'"><span class="ah-icon" aria-hidden="true">'+art+'</span><span><strong>'+name+'</strong><small>'+desc+'</small></span><em>›</em></button>'+link(sample,cta||'Try sample','','ah-sample-chip')+'</article>';
 return '<section class="sectionwrap ah ah-lobby">'+head('After Hours','Dept. of Matching Things  •  v2.4','map')+
 '<article class="ah-marquee"><button data-action="showtime" aria-label="Try a pop-up">'+mailArt(1)+'<span><small>✦ &nbsp; The paper theater &nbsp; ✦</small><strong>Where’s Pip?</strong><b>Try a pop-up &nbsp; ›</b></span></button></article>'+
 '<div class="ah-book-bar">'+link('journal','My book · '+count(s.extras.found)+'/'+REGIONS.length+' found','','ah-plain')+link('book-demo','Sample book','','ah-plain')+'</div>'+
 card('rivals','quick-race','Redline’s races',racing?won+' of 20 portraits won':opensText(s,'races'),draw(24),'Practice')+
 card('mail','mail-demo','Night Mail',ready?ready+(ready===1?' letter':' letters')+' to stamp':count(s.extras.read)+' of 12 letters stamped',envelope(1),'Read sample')+
 card('studio','studio-demo','Renovate HQ',roomCount(s)+' of 18 installed','<span class="ah-chair">'+mailArt(12)+'</span>','Free trial')+
 card('prints','sample-prints','Misprints',printIds.filter(id=>ownsPrint(s,id)).length+' of 38 collected',redPortrait(13),'See all art')+
 '<div class="ah-book-bar">'+link('testroom','Test room','','ah-plain')+link('shop','Supply shop','','ah-plain')+'</div></section>'
}
