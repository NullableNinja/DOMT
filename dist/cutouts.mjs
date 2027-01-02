// The paper cutouts that furnish the offices, drawn in six colors that each floor picks.
// Names and art only. Which floor gets which is in floors.mjs, and buying is in fitout.mjs.
// For each of the first six floors: two for the desk, two for the lights, two showpieces.
export const designs=[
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
export const schemes=[
 ['#12827e','#4ad6ae','#184351','#ffc145','#b53938','#ff684d'],
 ['#b54030','#ff7960','#592431','#ffd14e','#17665a','#2ac199'],
 ['#ba3461','#ff8592','#6e2243','#ffd855','#148583','#66e2bc'],
 ['#763c85','#c485d4','#42264e','#ffac43','#b72d34','#f96552'],
 ['#4654ad','#9c8cfa','#252044','#6aebca','#c83e87','#ff82bf'],
 ['#17624d','#30b094','#143a38','#ffc643','#952847','#e86165']
];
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
// Three ways to hang it: one long garland, two swags, or pendants on a rail. The piece itself
// hangs once and large. Its companion and the small ones are always something else.
const HANG=[
 {line:'-5 3 Q150 62 305 3',at:[[14,10],[44,20],[78,28],[112,32],[150,33],[188,32],[222,28],[256,20],[286,10]],big:[2,6]},
 {line:'-5 3 Q62 64 130 4 Q201 57 305 6',at:[[15,17],[46,29],[73,31],[103,22],[135,4],[164,17],[199,26],[239,28],[278,17]],big:[2,6]},
 {line:'-5 4 L305 4',at:[[18,4],[52,4],[86,4],[120,4],[150,4],[184,4],[218,4],[250,4],[282,4]],big:[1,7]}
];
export function lighting(id,mate='stars',how=1,right=false){
 const h=HANG[how],[a,b]=right?h.big.slice().reverse():h.big,small=charms[mate]||star;
 return line(ink,2.6,h.line)+line(how===2?gold:lemon,1.6,h.line.replace(/(-5|305) (\d)/g,(_,x,y)=>x+' '+(y-1)))+
 repeat(9,k=>{
  const [x,y]=h.at[k],main=k===a,drop=how===2?[14,20,10,18,8,18,10,20,14][k]:12;
  return at(x,y,1,0,moving('hang'+k%3,line(cream,1,'0 0V'+drop)+at(0,drop+5,main?1.62:k===b?1.02:.62,0,main?charms[id]:k===b?small:k%2?star:sparkle)));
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

// Paint comes in a pot. The brush lies across it.
export const pot=c=>'<svg aria-hidden="true" focusable="false" class="ft-art" viewBox="0 0 100 100">'+
 dot('#0002',50,92,34,5)+line('#8d93a5',3,'20 44 Q50 -6 80 44')+paper('#c9ccd8','18 42H82L76 92H24')+paper('#eef0f6','18 42H40L40 92H24')+paper('#9aa0b4','70 42H82L76 92H68')+
 dot('#9aa0b4',50,42,32,9)+dot(c,50,42,29,7.5)+paper(c,'22 42H78V58Q74 68 69 58Q66 50 62 60Q60 76 53 74Q47 72 47 60Q42 50 37 58Q33 66 28 58Q22 54 22 42')+dot('#fff6',40,40,10,2)+
 at(68,26,1,38,pad(brass,-4,-30,8,30,3)+pad(gold,-9,-2,18,8,2)+pad(cream,-9,6,18,10,1)+paper(c,'-9 12H9L7 24H-7'))+'</svg>';
export const cutout=(id,cls='ft-art')=>'<svg aria-hidden="true" focusable="false" class="'+cls+'" viewBox="0 0 100 100">'+(front[id]||showpiece[id]||(charms[id]?at(50,53,2.05,0,charms[id]):''))+'</svg>';
export const garland=(...x)=>'<svg aria-hidden="true" focusable="false" class="ft-art" viewBox="0 0 300 96">'+lighting(...x)+'</svg>';
export const isCharm=id=>Object.hasOwn(charms,id);
export const colorsOf=i=>schemes[i].map((v,k)=>'--rn-'+'abcdef'[k]+':'+v).join(';');
// The shapes above, for the furniture in rooms.mjs.
export const kit={paper,pad,dot,line,at,repeat,moving,rivet,star,token,sparkle,wheel,leaf,present,platter,mug,balloon,ink,cream,light,gold,lemon,brass,choc,front};
