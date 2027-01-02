// The renovations are cosmetic. One saved digit per project records the chosen
// cutout. Either paid variant can be fitted again without another coin charge.
import {pageHead} from './sheets.mjs';
import {DEPARTMENTS,officeStatus} from './office.mjs';
import {coinArt} from './cashart.mjs';
import {worldStyle} from './book.mjs';

const costs=[65,120,200], milestones=[0,10,30];
const projects=['Desk','Lighting','Showpiece'];
const designs=[
 [
  ['Parcel express','The parcels are now delivering each other.','mail'],
  ['Tea for two','One cup for Pip. One for whoever owns this spoon.','tea'],
  ['Flight school','The mail is learning to land on the right desk.','planes'],
  ['Night shift','Pip put the moon on the payroll.','moon'],
  ['Sock exchange','Deposit one sock. Withdraw a completely different sock.','socks'],
  ['Pneumatic post','The last letter got here before it was sent.','tube']
 ],[
  ['Money tree','The fruit is taxable. The fruit knows.','tree'],
  ['Petty vault','For small change and very small bank robbers.','safe'],
  ['Bonus stars','Every point of every star has its own account.','stars'],
  ['Time is money','Payroll insists that all seconds be itemized.','clock'],
  ['Coin fountain','Please wish for your own money back.','coins'],
  ['Dividend train','Interest arrives hourly on platform nine percent.','train']
 ],[
  ['Birthday tower','One slice per employee. The cake has hired more staff.','cake'],
  ['Morale kettle','The tea is giving an excellent pep talk.','morale'],
  ['Party lights','The party stays up until morale improves.','lamps'],
  ['Rainbows','The sun renewed its contract for another afternoon.','rainbow'],
  ['Snack machine','Biscuits return from lunch at two.','cakeVend'],
  ['Mandatory fun','The prize crane has taken the afternoon off.','claw']
 ],[
  ['Book dragon','Three books in a trench coat, and one tiny dragon.','books'],
  ['Typewriter','It writes its own policies. None apply to it.','type'],
  ['Midnight oil','All overdue books glow in the dark.','lantern'],
  ['Paper flock','Unfiled documents migrate south every winter.','crane'],
  ['Book lift','An express elevator for incredibly short stories.','library'],
  ['Time capsule','Records has already filed tomorrow’s mail.','capsule']
 ],[
  ['Tiny terminal','The computer is playing a game about a fox.','crt'],
  ['Bug report','All three bugs have been found and promoted.','jar'],
  ['Pixel parade','Eight festive bits make one very happy Byte.','pixel'],
  ['Solar power','We installed our own sun. The fan is concerned.','sun'],
  ['Arcade cabinet','The high score belongs to a keyboard.','arcade'],
  ['Server orchard','Please water the roots of the network.','garden']
 ],[
  ['Golden inbox','Every executive decision starts with a letter opener.','inbox'],
  ['Fish director','Ten seconds of memory. Perfect for meetings.','fish'],
  ['Chandelier','Maximum sparkle. Minimum oversight.','crystal'],
  ['Clock tower','All meetings now finish before they start.','tower'],
  ['Royal railway','First class all the way to the other side of the desk.','royal'],
  ['CEO’s throne','Nobody sits here until the cat gets up.','throne']
 ]
];
const schemes=[
 ['#12827e','#4ad6ae','#184351','#ffc145','#b53938','#ff684d'],
 ['#b54030','#ff7960','#592431','#ffd14e','#17665a','#2ac199'],
 ['#ba3461','#ff8592','#6e2243','#ffd855','#148583','#66e2bc'],
 ['#763c85','#c485d4','#42264e','#ffac43','#b72d34','#f96552'],
 ['#4654ad','#9c8cfa','#252044','#6aebca','#c83e87','#ff82bf'],
 ['#17624d','#30b094','#143a38','#ffc643','#952847','#e86165']
];
const department=i=>Number.isInteger(i)&&i>=0&&i<6;
export function validRooms(data){
 return !!data&&typeof data==='object'&&!Array.isArray(data)&&
  [null,Object.prototype].includes(Object.getPrototypeOf(data))&&Object.entries(data).every(
   ([key,value])=>/^[0-5]$/.test(key)&&typeof value==='string'&&/^[012]{3}$/.test(value)
  );
}
// A newer version may fit out the whole office and keep it in save.fit = {spots, day}: one digit for
// each finished world, and the day a floor last reopened. Nothing here uses it or changes it. It only
// travels along in backups and cloud copies, because somebody paid coins for it.
export function validFit(s){
 const x=s.fit;
 return x===undefined||!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>k==='spots'||k==='day')&&
  typeof x.spots==='string'&&/^[012]{0,1000}$/.test(x.spots)&&(x.day===undefined||Number.isSafeInteger(x.day)&&x.day>0);
}
// No copy without the furniture may replace one that has it.
export const keepsFit=(a,b)=>[...(a.fit?.spots||'')].every((v,w)=>v==='0'||(b.fit?.spots?.[w]||'0')!=='0');
function choices(s,i){
 const code=s.extras?.rooms?.[i];
 return department(i)&&typeof code==='string'&&/^[012]{3}$/.test(code)?Array.from(code,Number):[0,0,0];
}
export function roomTier(s,i){return choices(s,i).filter(Boolean).length}
export function roomCount(s){return DEPARTMENTS.reduce((n,_,i)=>n+roomTier(s,i),0)}

// Only the purchase below touches a real save. The sample has an isolated
// notebook and never reads selections or balances from the player.
let sample,focus;
export function resetStudio(){sample={extras:{rooms:{}}};focus=null}
resetStudio();
function selectRoom(s,dept,demo){
 const owner=demo?sample:s;
 const installed=choices(owner,dept);
 const status=demo?{wins:50,open:true}:officeStatus(s,dept);
 if(!focus||focus.dept!==dept||focus.owner!==owner){
  const slot=Math.max(0,installed.findIndex((v,k)=>!v&&canBuy(status,k)));
  focus={owner,dept,slot,option:installed[slot]||1,before:false,fitted:false};
 }
 return {owner,installed,status};
}
function canBuy(status,k){return status.open&&status.wins>=milestones[k]}
export function renovate(s,dept,demo,data){
 const result={dept,changed:false,toast:''};
 if(!department(dept)||!data)return result;
 const {owner,installed,status}=selectRoom(s,dept,demo);
 const k=focus.slot,current=installed[k],n=Number(data.id);
 switch(data.action){
  case 'ren-floor':
   if(department(n)){focus=null;result.dept=n}
   break;
  case 'ren-slot':
   if([0,1,2].includes(n))focus={owner,dept,slot:n,option:installed[n]||1,before:false,fitted:false};
   break;
  case 'ren-pick':
   if([1,2].includes(n))Object.assign(focus,{option:n,before:false,fitted:false});
   break;
  case 'ren-compare':
   focus.before=!focus.before;focus.fitted=false;
   break;
  case 'ren-fit':{
   // A stale purchase button must agree with the currently previewed design.
   if(focus.before||!canBuy(status,k)||current===focus.option||
      data.id!==[dept,k,focus.option].join('-'))break;
   const cost=demo||current?0:costs[k];
   if(!demo&&(!Number.isSafeInteger(s.coins)||s.coins<cost)){
    result.toast='You need '+cost+' coins for this project.';break
   }
   installed[k]=focus.option;
   owner.extras??={};owner.extras.rooms??={};
   owner.extras.rooms[dept]=installed.join('');
   if(!demo){s.coins-=cost;result.changed=true}
   focus.fitted=true;
   if(!current&&installed.every(Boolean))result.toast=DEPARTMENTS[dept].name+' fully renovated!';
   break;
  }
 }
 return result;
}

// Paper cutouts share a 100-unit square. Each layer has a lighter crease,
// a darker reverse face, and a separate moving part where it makes sense.
const A='var(--rn-a)',B='var(--rn-b)',C='var(--rn-c)',D='var(--rn-d)',E='var(--rn-e)',F='var(--rn-f)';
const cream='#fff1bd',light='#fff9e1',gold='#ffbf39',lemon='#ffe570',brass='#ac5227',ink='#261b34',choc='#592738';
const paper=(c,d)=>'<path fill="'+c+'" d="M'+d+'Z"/>';
const pad=(c,x,y,w,h,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
const dot=(c,x,y,r,ry=r)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+ry+'" fill="'+c+'"/>';
const line=(c,w,d)=>'<path d="M'+d+'" fill="none" stroke="'+c+'" stroke-linejoin="round" stroke-linecap="round" stroke-width="'+w+'"/>';
const at=(x,y,scale,angle,part)=>'<g transform="translate('+x+' '+y+') rotate('+angle+') scale('+scale+')">'+part+'</g>';
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const moving=(name,part)=>'<g class="rn-'+name+'">'+part+'</g>';
const sparkle=paper(light,'0 -9 2 -2 7 0 2 2 0 9 -2 2 -7 0 -2 -2');
const star=paper(lemon,'0 -11 3 -4 11 -3 5 2 7 10 0 6 -7 10 -5 2 -11 -3 -3 -4')+
 paper(gold,'-11 -3 0 0 0 -11 3 -4 11 -3 0 0 7 10 0 6 -7 10 0 0')+paper(brass,'0 0 11 -3 5 2 7 10');
const rivet=(x,y,r=2)=>dot(brass,x,y+1,r)+dot(gold,x,y,r)+dot(light,x-.4*r,y-.45*r,r*.38);
const token=dot(brass,0,1,9)+dot(lemon,0,0,9)+dot(gold,0,0,7)+at(0,0,.5,0,star);
const envelope=pad(brass,-17,-9,34,22,2)+pad(cream,-17,-11,34,22,2)+
 paper('#f2b869','-17 -10 0 1 17 -10 17 -7 0 6 -17 -7')+paper(light,'-16 -11 0 2 16 -11')+dot(E,0,1,3.1)+dot(F,0,0,2.6);
const leaf=paper('#67d882','0 0Q-5 -15 -24 -14Q-23 4 0 0')+paper('#218269','0 0 -24 -14Q-23 4 0 0');
const steam=moving('steam',line(light,2.5,'20 36 C32 25 10 22 22 11 M34 38 C46 25 23 20 36 6'));
const base=(x,y,w)=>pad(C,x,y,w,7,2)+pad(D,x-2,y-3,w+4,5,2)+pad(cream,x-1,y-3,w,1);
const rays=moving('spark',at(15,25,.9,0,sparkle)+at(80,13,.65,0,sparkle)+at(92,56,.75,0,sparkle));
const wheel=dot(ink,0,0,10)+dot(C,0,-1,8)+rivet(0,-1,5);
const piston=pad(cream,0,0,4,9,1)+pad(gold,0,0,4,3);
const dial=dot(choc,0,1,15)+dot(gold,0,0,15)+dot(cream,0,0,12)+
 repeat(12,k=>at(0,0,1,k*30,pad(brass,-.65,-11,1.3,2)))+
 line(C,1.7,'-5 -3 L0 0 5 -7')+rivet(0,0);
const book=(x,y,w,c)=>pad(c,x,y,w,11,3)+pad(cream,x+5,y+2,w-5,7,2)+pad('#edba7f',x+8,y+5,w-8,1)+pad(gold,x+3,y+1,2,9);
const balloon=dot(B,0,0,11,14)+paper(A,'-1 13 Q10 6 6 -12 Q18 4 1 13 L3 17 -3 17')+dot(cream,-4,-6,2.5,4);
const present=paper(brass,'-17 -13 17 -13 17 13 -17 13')+paper('#e99647','-17 -13 10 -13 10 13 -17 13')+
 paper(cream,'-18 -14 17 -14 16 -10 -17 -10')+pad(E,-6,-14,5,27)+pad(F,-6,-14,2,26)+
 line(F,3,'-4 -13Q-17 -26 -4 -20L-4 -13Q6 -28 8 -20Q10 -16 -4 -13');
const platter=dot(brass,50,85,46,9)+dot(gold,50,82,46,9)+dot(cream,50,81,42,8);
const mug=pad(E,0,0,25,19,6)+paper(F,'0 0 H14 L10 19 Q0 21 0 13')+line(cream,2,'2 3 H23')+
 line(gold,3,'25 3 Q39 6 24 14')+dot(cream,12,-1,13,3)+dot(choc,12,-1,11,2);
const fox=paper('#ff812d','-14 -13 -3 -8 4 -8 14 -13 12 4 0 13 -12 4')+
 paper('#d44620','14 -13 7 -6 12 -4')+paper(cream,'-12 4 -4 2 0 8 4 2 12 4 0 13')+
 dot(ink,-5,-1,1.6)+dot(ink,5,-1,1.6)+dot(ink,0,7,1.7);
const front={
 mail:at(31,35,.95,0,present)+moving('rock',at(27,16,.65,-12,envelope))+
  pad(C,5,48,56,31,4)+pad(A,5,46,56,27,3)+pad(B,4,46,58,4,2)+
  paper(E,'58 38 L77 38 86 57 95 62 95 79 58 79')+paper(F,'58 38H77L73 42H62V72L58 79')+
  paper(cream,'64 43H75L81 56H64')+paper('#79e6dc','75 43L81 56H64')+
  pad(gold,89,63,7,5,2)+pad(D,2,72,93,5,2)+at(31,61,.65,0,envelope)+at(22,81,1,0,wheel)+at(75,81,1,0,wheel),
 tea:platter+line(gold,7,'66 44C96 18 99 71 75 66')+paper(A,'41 46Q23 55 18 33L5 32 21 58 35 68')+
  line(D,3,'7 32L20 32')+dot(C,52,58,31,26)+dot(A,52,54,31,26)+dot(B,44,48,17,15)+
  paper(cream,'22 61 Q54 71 82 61 L79 68 Q50 78 25 68')+
  at(48,53,.9,0,star)+moving('rock',dot(C,52,31,23,5)+dot(B,52,28,21,7)+dot(A,52,26,14,4)+rivet(52,18,6))+
  at(8,64,.95,0,mug)+at(-2,1,.76,0,steam),
 tree:paper(choc,'39 78 46 49 27 21 49 40 66 8 60 41 82 27 58 58 61 76')+
  paper(brass,'46 76 52 43 67 10 55 46 51 76')+
  [[39,49,19],[27,20,65],[56,31,111],[63,47,147],[79,33,90],[50,21,33]].map(([x,y,r])=>at(x,y,1,r,leaf)).join('')+
  moving('rock',[[19,39],[34,22],[53,15],[72,24],[81,43],[53,35]].map(([x,y])=>at(x,y,1.32,0,token)).join(''))+
  paper(C,'25 65H76L68 92H34')+paper(A,'27 66H53L47 90H34')+pad(D,22,60,57,9,3)+pad(lemon,23,61,55,3,1)+rivet(50,79,7),
 safe:pad(ink,15,19,73,75,5)+pad(C,13,14,73,75,5)+pad(A,17,15,65,69,5)+
  pad(B,20,20,58,58,4)+pad(C,22,22,54,54,3)+pad(A,24,25,50,48,4)+
  pad(gold,14,25,9,15,3)+pad(gold,14,57,9,15,3)+moving('spin',dot(C,50,50,19)+
  repeat(5,k=>at(50,50,1,k*72,pad(lemon,-2,-18,4,18,2)+rivet(0,-17,3)))+rivet(50,50,7))+
  at(78,79,1.35,0,token)+at(64,86,.95,0,token)+rays,
 cake:platter+pad(E,15,59,70,24,5)+pad(cream,14,57,72,11,5)+repeat(8,k=>dot(cream,20+k*8.5,67,5,5+(k%3)*2))+
  pad(F,24,36,52,23,4)+pad(light,23,34,54,10,5)+repeat(6,k=>dot(light,29+k*8.4,42,5,6-k%2*2))+
  repeat(3,k=>at(30+16*k,20,1.2,0,piston)+moving('rock',paper(gold,(32+16*k)+' 7 q-13 14 1 13 q8 -1 -1 -13')))+
  repeat(5,k=>dot(E,27+k*11,57,4)+dot(cream,26+k*11,56,1))+at(63,71,1,7,star),
 books:book(7,79,79,A)+book(13,68,80,E)+book(8,57,69,C)+book(12,46,71,D)+
  moving('rock',paper(B,'25 29 Q15 6 35 14 L54 35 78 6 Q91 22 70 38 L44 45')+
   paper(A,'25 40Q8 44 10 18 Q19 36 37 21 L50 7 54 22 65 9 67 26 87 27 83 42 42 45')+
   paper(B,'51 27 67 26 87 27 78 36 51 42')+dot(cream,56,27,5)+dot(ink,58,28,2.5)+dot(C,79,31,2)+
   paper(cream,'64 40 69 46 71 39 76 44 78 37'))+paper('#dc3142','57 60H69V77L63 73 57 77'),
 type:pad(C,27,5,46,43,2)+at(27,4,1,-5,pad(cream,0,0,42,33,1)+repeat(4,k=>pad(brass,4,6+k*5,32-k*2,1)))+
  pad(C,9,31,82,10,3)+pad(gold,5,28,5,17,2)+pad(gold,90,28,5,17,2)+
  paper(A,'18 41 H82 L96 73 V88 H4 V73')+paper(C,'4 73H96V88H4')+pad(B,4,73,92,4,2)+
  repeat(3,j=>repeat(6,k=>rivet(25+k*10+(j%2)*3,46+j*9,4)))+pad(cream,32,68,36,4,2)+rivet(50,83,4),
 crt:pad(C,10,12,80,63,10)+pad(A,8,8,80,63,10)+pad(B,10,10,76,58,7)+pad(ink,15,14,62,50,7)+
  pad(C,18,17,56,44,6)+moving('rock',at(46,39,1.3,0,fox))+rivet(81,55,3)+
  paper(A,'18 69 H80 L94 86 V92 H5 V86')+pad(C,4,85,91,8,3)+
  repeat(2,j=>repeat(8,k=>pad(cream,18+k*8+j*2,73+j*6,6,4,1)))+pad(D,32,80,34,4,2),
 jar:pad(C,20,21,60,72,13)+pad(B,22,21,56,66,11)+pad(A,26,27,48,56,10)+
  repeat(3,k=>at([37,61,46][k],[40,55,69][k],1,15*k,moving('rock',
   line(C,2,'-9 -5L9 5 M-9 5 L9 -5 M-9 0H9')+dot(C,0,0,6,9)+dot(F,0,3,6,6)+dot(cream,-2,-3,1.7)+dot(cream,2,-3,1.7))))+
  line(cream,3,'30 29 V47')+pad(D,21,11,58,12,4)+repeat(6,k=>pad(brass,27+k*8,14,2,6)),
 fish:dot(brass,51,86,27,7)+dot(B,50,50,40)+dot(A,51,55,38,33)+dot(C,51,86,25,3)+
  at(50,53,1,0,moving('rock',paper(E,'-10 0 -28 -15 -28 13')+dot(F,3,-1,19,14)+
   paper(D,'-14 0 3 -3 -7 8 M-5 -14 2 -22 10 -14')+dot(cream,12,-3,5)+dot(ink,14,-3,2)))+
  dot(cream,72,36,4)+dot(cream,65,27,2)+dot(cream,50,14,27,8)+dot(A,50,14,23,5)+line(light,4,'22 30Q15 42 18 56')
};
const crown=paper(brass,'-16 -10 -7 -4 0 -14 7 -4 16 -10 11 9 -11 9')+
 paper(gold,'-15 -11 -7 -5 0 -15 7 -5 15 -11 10 7 -10 7')+
 paper(lemon,'-15 -11 -7 -5 0 -15 -3 4 -11 5')+pad(cream,-10,4,20,2)+
 dot(E,0,-2,3.2)+dot(F,-1,-3,1.1);
front.inbox=at(28,31,1.3,-28,envelope)+at(67,35,1.23,26,envelope)+
 moving('rock',at(50,24,1.53,0,envelope))+
 paper(brass,'19 37H81L96 69V85L6 85V69')+paper(gold,'23 37H77L91 66H11')+
 paper(A,'26 41H74L83 63H17')+at(53,53,1.18,9,envelope)+
 pad(D,6,67,89,16,2)+pad(lemon,5,65,91,5,2)+pad(C,32,70,36,9,2)+
 at(51,72,.8,0,crown)+base(9,85,83)+rays;
front.morale=line(cream,1.4,'14 30 L45 88 M85 27L56 80')+
 moving('hang1',at(16,20,1,-23,balloon)+at(81,16,.85,17,balloon))+
 at(11,9,.86,0,front.tea);

// Festoon rails span the top of the scene. To avoid flat scaling, each
// pendant swings at its own fulcrum while the cables remain fixed.
const plane=paper(cream,'-19 -3 19 -12 -2 16 -5 4')+
 paper(A,'-5 4 19 -12 -7 12')+paper(light,'-2 4 19 -12 -2 16')+paper(B,'-5 4 -7 12 -2 6');
const moon=paper(gold,'8 -14A16 16 0 1 0 15 9 A15 15 0 0 1 8 -14')+paper(lemon,'8 -14A16 16 0 0 0 -3 16Q-9 -2 8 -14')+at(8,-1,.65,0,star);
const sun=repeat(8,k=>at(0,0,1,k*45,paper(gold,'-3 -11 0 -18 3 -11')))+dot(lemon,0,0,11)+dot(gold,1,1,9)+dot(C,-3,-2,1.3)+dot(C,3,-2,1.3)+line(C,1.2,'-4 3 Q0 7 4 3');
const rainbow=repeat(4,k=>line([F,D,B,A][k],5,'-'+(19-k*5)+' 4 a'+(19-k*5)+' '+(19-k*5)+' 0 1 1 '+(38-k*10)+' 0'))+
 dot(cream,-15,6,10,5)+dot(light,-18,2,6)+dot(cream,12,6,9,5);
const lamp=dot(cream,0,0,12,14)+pad(D,-12,-2,24,8,4)+pad(gold,-7,-14,14,4,2)+pad(gold,-6,11,12,4,2)+
 paper(F,'-6 14 H6 L9 23 0 20 -9 23')+pad(light,-8,-8,3,14,2);
const crystal=repeat(5,k=>at(-16+k*8,0,1,0,pad(gold,-1,-12,2,14)+paper(B,'0 0 4 6 0 '+(13+(2-Math.abs(k-2))*3)+' -4 6')+
 paper(cream,'0 0 4 6 0 '+(13+(2-Math.abs(k-2))*3))))+line(gold,4,'-18 -2 Q0 -14 18 -2')+at(0,3,.66,0,sparkle);
const pixel=['0100010','0010100','1111111','1011101','1111111','0100010','1100011'].map((row,y)=>[...row].map((v,x)=>v==='1'?pad(y<3?light:D,x*4-14,y*4-14,4.1,4.1):'').join('')).join('');
const crane=paper(B,'-20 -12 -3 -4 0 2 12 -15 9 -7 16 -7 21 -3 13 -3 8 4 -3 12')+
 paper(cream,'-20 -12 0 2 -3 12 M-3 12 12 -15 7 4')+paper(A,'-3 12 0 2 -11 -5');
const tower=pad(C,-11,-9,22,26,2)+paper(gold,'-15 -10 0 -21 15 -10')+
 at(0,0,.74,0,dial)+pad(D,-13,12,26,5,1)+rivet(0,-19,2);
const lantern=line(D,2,'-7 -8 L-7 -14 Q0 -22 7 -14 L7 -8')+
 pad(cream,-10,-8,20,23,4)+pad(gold,-8,-6,16,19,5)+
 paper(light,'-4 6 Q-2 -6 2 -4 Q1 1 5 4 Q6 11 0 11 Q-4 11 -4 6')+
 pad(A,-13,12,26,4,2)+pad(B,-12,11,24,2)+pad(A,-12,-10,24,4,2);
const charms={planes:plane,stars:star,moon,clock:dial,rainbow,lamps:lamp,pixel,sun,crystal,crane,tower,lantern};
function lighting(id){
 const middle=charms[id]||star;
 return line(ink,2.2,'-5 3 Q62 64 130 4Q201 57 305 6')+line(lemon,1.5,'-5 1 Q62 62 130 2Q201 55 305 4')+
 repeat(9,k=>{
  const x=[15,46,73,103,135,164,199,239,278][k],y=[17,29,31,22,4,17,26,28,17][k];
  const charm=k===2||k===6?middle:k%2===1?(id==='stars'?token:star):sparkle;
  return at(x,y,1,0,moving('hang'+(k%3),line(cream,1,'0 0V12')+at(0,17,k===2||k===6?1.24:.72,0,charm)));
 });
}
const sock=paper(E,'-8 -14 H8 V8 Q4 21 -16 17 Q-24 15 -18 6 L-7 0')+
 paper(F,'-8 -14 H-2 V7 L-17 13 -19 10 -7 0')+pad(cream,-10,-16,20,6,2)+pad(cream,-8,-6,16,3)+paper(cream,'-17 6 Q-24 15 -14 17 L-9 15 Z');
const shell=(c=A)=>pad(ink,12,10,76,84,7)+pad(C,9,8,76,83,6)+pad(c,10,7,71,79,6)+
 pad(B,10,8,4,76,2)+pad(D,8,10,76,12,4)+pad(cream,10,10,72,2)+
 pad(C,17,26,57,42,3)+pad(ink,20,28,51,37,3)+pad(C,19,72,37,11,2)+rivet(67,77,5);
const machine=pad(C,14,61,71,24,4)+pad(A,13,62,66,18,2)+pad(B,14,63,62,3)+pad(D,11,77,71,6,2)+
 rivet(21,70)+rivet(71,70)+pad(ink,30,68,33,5,1);
const showpiece={
 socks:shell()+pad(cream,24,13,44,5,1)+
  moving('spin',dot(B,46,47,23)+dot(C,46,47,20)+dot(A,46,47,17)+at(48,47,.92,-23,sock))+
  dot(cream,35,35,3)+dot(cream,58,52,2)+at(82,73,1,-23,sock)+at(64,77,.93,28,sock),
 tube:pad(C,17,5,40,84,5)+pad(B,20,5,29,84,5)+pad(A,31,5,17,84,4)+
  moving('lift',at(35,51,.9,-18,envelope))+pad(cream,23,6,3,66)+base(13,7,47)+base(10,73,72)+
  line(C,14,'57 22Q81 22 81 40 V53')+line(D,6,'57 21Q81 21 81 40 V53')+machine+at(78,33,.84,0,dial)+
  moving('rock',at(79,74,.9,12,envelope)),
 coins:platter+dot(brass,50,75,23,8)+pad(D,43,37,14,41)+pad(lemon,45,37,4,40)+
  paper(brass,'15 50H85Q51 91 15 50')+paper(gold,'15 50H85Q51 76 15 50')+
  dot(lemon,50,50,36,5)+dot(brass,50,49,31,3)+
  line(D,4,'16 73Q28 13 50 47Q72 3 86 74 M35 49 Q46 -9 63 51')+
  repeat(7,k=>at(10+k*13,[66,36,45,16,46,36,70][k],1,0,moving(k%2?'hang1':'rock',token)))+rays,
 train:pad(ink,9,66,83,16,2)+pad(A,8,58,85,18,2)+pad(E,13,38,44,26,5)+
  pad(F,13,40,39,8,2)+pad(D,19,25,13,14)+pad(brass,17,21,17,5,1)+
  pad(A,51,18,36,48,2)+pad(D,48,15,42,6,2)+pad(C,56,25,25,27,3)+at(68,39,.8,0,fox)+
  base(6,66,89)+at(22,82,.9,0,wheel)+at(42,82,.9,0,wheel)+at(71,78,1.5,0,wheel)+
  moving('steam',dot(light,23,15,5)+dot(cream,33,8,7)+dot(light,44,7,5)),
 cakeVend:shell(E)+repeat(2,y=>repeat(3,x=>at(26+x*17,35+y*17,1,0,dot(gold,0,0,7)+dot(brass,0,1,6)+
  dot(x%2?D:F,0,-1,6)+dot(ink,0,0,2.8)+pad(cream,-4,-4,3,1.5))))+
  pad(cream,20,43,50,2)+pad(cream,20,60,50,2)+at(45,15,.85,0,star)+moving('rock',at(78,79,.78,8,mug)),
 claw:shell()+line(D,2,'47 27V38')+moving('rock',line(cream,3,'47 34 37 43 41 49 M47 34 56 43 51 49')+rivet(47,35,4))+
  at(32,56,.7,10,fox)+at(57,58,.76,-15,present)+at(48,59,.8,0,star)+rays,
 library:shell()+repeat(4,k=>book(23,30+8*k,42-k*2,[F,D,B,E][k]))+moving('lift',at(80,60,1.05,-10,plane))+
  pad(gold,22,13,44,4,2)+rivet(24,15)+rivet(62,15)+at(69,79,1.5,0,star),
 arcade:shell()+pad(B,14,9,62,12,4)+repeat(5,k=>at(21+k*12,15,.5,0,star))+
  moving('rock',at(45,46,1,0,pixel))+paper(C,'13 65 H79 L94 79 H4')+pad(D,4,79,90,6,1)+
  pad(cream,24,64,4,10)+dot(E,26,63,6)+dot(F,24,61,3)+dot(F,67,74,6,3)+dot(D,53,74,6,3)+rays,
 garden:pad(C,13,48,70,45,5)+repeat(3,k=>pad(A,15,49+14*k,66,11,2)+pad(B,20,52+14*k,22,4,1)+
  dot(k===2?F:D,73,55+k*14,3)+dot(D,64,55+k*14,3))+
  line(D,3,'27 47Q14 15 48 16Q71 15 66 50 M47 48 V13')+
  repeat(6,k=>at([28,48,60,69,47,34][k],[41,28,35,39,20,33][k],1,k*93,leaf))+
  moving('rock',at(44,26,.96,0,pixel))+at(71,11,.7,0,sparkle),
 throne:paper(brass,'24 89 16 21 34 7 68 7 85 21 76 89')+paper(gold,'20 23 36 6 67 6 81 23 72 73 27 73')+
  pad(E,27,14,46,54,18)+pad(F,28,16,16,43,12)+at(50,17,1.1,0,star)+
  repeat(6,k=>rivet(34+(k%3)*16,31+Math.floor(k/3)*13))+
  pad(E,16,59,68,24,6)+pad(F,21,56,58,13,7)+pad(D,12,48,14,29,5)+pad(D,74,48,14,29,5)+base(15,79,70)+
  moving('rock',at(50,48,1.3,0,fox))+rays
};
showpiece.capsule=base(14,82,72)+pad(C,24,16,52,65,5)+pad(B,28,18,44,61,5)+
 pad(A,38,19,31,60,4)+dot(C,50,43,19)+moving('rock',at(50,43,.95,-15,envelope))+
 line(cream,2,'31 26V64')+base(19,14,62)+base(19,68,62)+
 at(56,10,.56,10,dial)+at(72,73,1.23,0,dial)+rays;
showpiece.royal=showpiece.train+at(68,13,.95,0,crown)+at(35,47,.91,0,star)+rays;
showpiece.throne+=moving('rock',at(50,37,.63,0,crown));
function cutout(id,k,thumb=false){
 const wide=k===1&&!thumb;
 const piece=wide?lighting(id):k===1?at(50,53,2.05,0,charms[id]):k===0?front[id]:showpiece[id];
 return '<svg aria-hidden="true" focusable="false" class="rn-art" viewBox="0 0 '+(wide?'300 80':'100 100')+'">'+piece+'</svg>';
}
function colors(i){return schemes[i].map((v,k)=>'--rn-'+('abcdef'[k])+':'+v).join(';')}
function additions(i,plan,fresh=-1){
 return plan.map((selected,k)=>selected?'<div class="rn-prop rn-prop-'+k+(fresh===k?' rn-arrive':'')+'">'+
  cutout(designs[i][2*k+selected-1][2],k)+'</div>':'').join('');
}
export function roomDressing(s,i){
 if(!department(i)||!roomTier(s,i))return '';
 return '<div class="rn-hq" aria-hidden="true" style="'+colors(i)+'">'+additions(i,choices(s,i))+'</div>';
}

const lock='<svg viewBox="0 0 20 22" width="14" height="15" aria-hidden="true"><path d="M5 11V7a5 5 0 0 1 10 0v4" fill="none" stroke="currentColor" stroke-width="3"/><rect x="2" y="9" width="16" height="12" rx="3" fill="currentColor"/><path fill="#372434" d="M8 12h4v6H8z"/></svg>';
function installBurst(){
 return '<div class="rn-shower" aria-hidden="true">'+repeat(16,k=>
  '<i style="left:'+(4+(k*37)%92)+'%;--l:'+(((k%5)-2)*9)+'px;--d:'+(k%6)*.055+'s;background:'+([D,F,B,cream][k%4])+'"></i>')+'</div>';
}
function stampButton(action,id,cls,content,description='',props=''){
 return '<button class="rn-'+cls+'" data-action="ren-'+action+'" data-id="'+id+'"'+
  (description?' aria-label="'+description+'"':'')+' '+props+'>'+content+'</button>';
}
export function studio(s,dept,demo,draw){
 if(!department(dept))dept=0;
 const {installed,status,owner}=selectRoom(s,dept,demo);
 const {before,slot,option,fitted}=focus;
 const options=designs[dept].slice(2*slot,2*slot+2);
 const [name,quip]=options[option-1];
 const tier=roomTier(owner,dept);
 const can=canBuy(status,slot),paid=!!installed[slot];
 const same=installed[slot]===option;
 const plan=installed.slice();plan[slot]=option;
 const price=costs[slot],amount=demo?0:price-s.coins,winsLeft=milestones[slot]-status.wins;
 const isPreview=!before&&!same;
 const label=before?'Original':isPreview?'Preview':tier===3?'Complete':'Installed';
 const message=!status.open?'Open this floor at level '+(dept*50+1):!can?'Win '+winsLeft+' more level'+(winsLeft===1?'':'s')+' on this floor':
  same?'Installed':demo?'Try this design':paid?'Switch design · Free':amount>0?'Need '+amount+' more coin'+(amount===1?'':'s'):'Install for '+coinArt()+price;
 const disabled=!can||before||same||!demo&&!paid&&amount>0;
 const next=installed.findIndex((v,k)=>!v&&canBuy(status,k));
 const projectButtons=projects.map((target,k)=>stampButton('slot',k,'project',
  (installed[k]?'<i>✓</i>':!canBuy(status,k)?lock:'')+target,
  target+(installed[k]?' installed':!canBuy(status,k)?' locked':''),'aria-pressed="'+(slot===k)+'"')).join('');
 const cards=options.map(([title,,art],n)=>stampButton('pick',n+1,'option',
  cutout(art,slot,true)+'<span>'+title+'</span>'+(installed[slot]===n+1?'<i>✓</i>':''),
  title+(installed[slot]===n+1?', installed':''),'aria-pressed="'+(option===n+1)+'"')).join('');
 return '<section class="sh-page rn-studio" style="'+colors(dept)+'">'+
  pageHead(DEPARTMENTS[dept].name,{small:(demo?'Free sample':'Renovate')+' · Floor '+(dept+1),back:'ren-exit',id:dept,label:'Leave renovations',
   aside:'<div class="sh-count" aria-label="'+roomCount(owner)+' of 18 projects installed">'+roomCount(owner)+'/18</div>'})+
  '<div class="rn-canvas">'+
  '<div class="rn-scene'+(before?' rn-before':'')+'" style="'+worldStyle(dept*5)+'">'+
   '<div class="world"></div><div class="rn-bench"></div>'+
   (!before?additions(dept,plan,fitted?slot:-1):'')+
   '<div class="rn-foreman">'+draw([0,8,10,13,16,23][dept])+'</div>'+
   (fitted?installBurst():'')+
  '</div>'+
  '<div class="rn-board">'+
   stampButton('floor',(dept+5)%6,'arrow','‹','Previous department')+
   '<span class="rn-title">'+label+'<small aria-label="'+tier+' of 3 projects installed">'+
    repeat(3,k=>'<b class="'+(installed[k]?'rn-checked':'')+'">◆</b>')+'</small></span>'+
   stampButton('compare',0,'compare',before?'Show design':'See original','','aria-pressed="'+before+'"')+
   stampButton('floor',(dept+1)%6,'arrow','›','Next department')+
  '</div></div>'+
  '<div class="rn-blueprint">'+
   '<div class="rn-tabs">'+projectButtons+'</div>'+
   '<div class="rn-samples">'+cards+'</div>'+
   '<div class="rn-talk" aria-live="polite"><strong>'+name+'</strong> · '+quip+'</div>'+
   (before?stampButton('compare',0,'fit','Return to design'):
    same&&next>=0?stampButton('slot',next,'fit','Next project · '+projects[next]+' ›'):
    stampButton('fit',[dept,slot,option].join('-'),'fit',same?'✓ '+message:message,!disabled&&!demo&&!paid?'Install '+name+' for '+price+' coins':'',disabled?'disabled':''))+
   '<div class="rn-help">'+(demo?'Try every floor here. Your real coins and rooms stay safe.':!can?'Preview either design while you wait.':paid?'You own both designs. Switch them anytime for free.':'Buy once to keep both designs. Switch anytime for free.')+'</div>'+(demo?'':'<button class="text-btn" data-action="studio-demo">Try a free sample</button>')+
  '</div></section>';
}
