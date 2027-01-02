// The notes of a win: the sting under "Just in time!", one note for each star, the coin count
// and the slam of a closed case. They are played on the pack's own plink, tap and stamp, and on
// five notes that belong to the music that is running. Nothing here makes a sound by itself.
import {NOTE,climb} from './soundpacks.mjs';
// The home note under the five notes of each key. See SCALES in soundpacks.mjs.
const HOME={open:72,bright:67};
// How strong a pack's plink stays per semitone above the note it is made on, in dB.
const LIFT={paper:.06,arcade:.17,soft:.22};
// The recorded stamp takes this long to hit, so it starts early.
const LEAD={paper:.3};
// A slam is announced this many milliseconds ahead.
export const AHEAD=400;
// Steps of the five-note scale above home: do re mi so la.
const STEP=[0,2,4,7,9];
const midi=(pack,key,step)=>HOME[key]-(NOTE[pack]<79?12:0)+12*Math.floor(step/5)+STEP[(step%5+5)%5];
export function note(pack,key,step,volume,delay=0){
 let up=midi(pack,key,step)-NOTE[pack];
 // Slower than half speed a sample turns to mud.
 if(up<-12)up+=12;
 return ['plink',+(volume*Math.pow(10,LIFT[pack]*up/20)).toFixed(3),Math.pow(2,up/12),delay];
}
// Each tune is [step, seconds, strength].
const TUNES={
 // A word of praise with more to come.
 lift:[[3,0,.3],[5,.07,.34]],
 // Won with moves to spare: straight up.
 easy:[[3,0,.34],[5,.08,.36],[7,.16,.38],[8,.25,.42]],
 // One move left: two steps and a landing.
 near:[[3,0,.36],[5,.13,.38],[7,.3,.44]],
 // The very last move: it holds its breath, then lets go.
 last:[[3,0,.36],[3,.1,.36],[3,.2,.38],[5,.36,.36],[7,.36,.42],[8,.5,.34]]
};
const STARS=[7,8,10];
// kind: lift, easy, near, last, star (k of n), gift (k of n), tick (0 to 1), ring, slam.
export function notesOf(kind,pack='paper',key='open',k=0,n=3,paid=false){
 if(TUNES[kind])return TUNES[kind].map(([step,at,strength])=>note(pack,key,step,strength,at));
 switch(kind){
  case 'star':return [note(pack,key,STARS[Math.min(2,k)],.42+.03*k),...k===2?[note(pack,key,5,.26)]:[]];
  // With a coin, a clink right behind it.
  // Up to eight notes, spread over however many moves are left.
  case 'gift':{const rate=climb(pack,1+(n<=8?k:Math.round(k*7/(n-1))),key);return [['plink',.4,rate,0],...paid?[['plink',.2,rate*1.5,.05]]:[]]}
  // One more in a row: a step higher each time, and from ten on with a note under it.
  case 'link':return [note(pack,key,Math.min(10,1+k),.34+.01*Math.min(8,k)),...k>=10?[note(pack,key,Math.min(8,k-5),.22)]:[],...k>=20?[note(pack,key,5,.24,.09)]:[]];
  // The big wins in a row, four sizes: every one climbs further and ends on more notes.
  case 'fan':{const climbs=[[3,5,7,10],[0,3,5,7,10],[0,3,5,7,10,12],[0,3,5,7,8,10,12]][Math.min(3,k)],step=.085,end=climbs.length*step;
   return [...climbs.map((s,i)=>note(pack,key,s,.32+.02*i,i*step)),note(pack,key,5,.3,end),...k>0?[note(pack,key,7,.3,end)]:[],...k>1?[note(pack,key,10,.36,end+.16)]:[],...k>2?[note(pack,key,3,.28,end+.16),note(pack,key,12,.34,end+.3)]:[]]}
  case 'present':return [note(pack,key,5,.3),note(pack,key,7,.34,.08),note(pack,key,10,.36,.16)];
  case 'best':return [note(pack,key,3,.32),note(pack,key,5,.36,.09),note(pack,key,7,.4,.18),note(pack,key,10,.44,.3),note(pack,key,5,.28,.3)];
  // A coin that lands, 0 to 1 of a stream: each a little higher.
  case 'clink':return [['plink',.13+.07*k,1.2*Math.pow(2,.9*k),0],['tap',.1,1.3+.3*k,0]];
  case 'tick':return [['tap',.15,1.1+.3*k,0]];
  case 'ring':return [note(pack,key,8,.24),note(pack,key,10,.3,.07)];
  case 'slam':{const hit=AHEAD/1000,rate=.78,lead=(LEAD[pack]||0)/rate;return [['stamp',.88,rate,Math.max(0,hit-lead)],note(pack,key,0,.3,hit),note(pack,key,3,.22,hit)]}
 }
 return [];
}
