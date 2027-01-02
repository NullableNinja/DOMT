import {CAMPAIGN_LENGTH} from './level-catalog.mjs';
// Everything up to the first drafts is in the campaign. Future ideas are listed separately.
// Every 250 cases reserve one unfamiliar rule, with a quiet teaching board.
export const roadmap=[
 ['Paper fasteners',
  ['Linked clips','Hit both ends during a single move.'],
  ['Punch ticket','Punch the numbered spaces in order.'],
  ['Blotter','Absorb three different colors on the same square.'],
  ['Split pin','Clear a gold tip to turn the strip. Make three quarter turns.']],
 ['Mail room',
  ['Return address','Clear the spaces beside a parcel to slide it to its matching stamp.'],
  ['Postage due','Clear a parcel together with its printed number of pieces in one move.'],
  ['Express lane','Load letters onto a cart that rolls after every move.'],
  ['Dead letters','Lower each letter into its tray. Match the letter and it loops to the top.']],
 ['Print shop',
  ['Ink roller','After each move the roller rolls toward the side where you cleared more.'],
  ['Headline','Set the next letter with the size of your match. Three is small, four is a capital.'],
  ['Lantern','Match beside Smudge’s light and she walks to the matched space nearest the lamp.'],
  ['Letterpress','Gather four of one element on the plate. Swaps across its edge are always allowed.']],
 ['Night train',
  ['Quiet cars','Tuck in every passenger. The car you just matched in sleeps for a move.'],
  ['Points','The train stays on its track after a sideways match and changes tracks after an up-and-down one.'],
  ['Timetable','The train stops on every third move. Only then can you load the platform.'],
  ['Tunnel','Clear a dark space to learn how far away the lost thing is.']],
 ['The mill',
  ['Sluice','Every space you clear becomes a channel. Lead the water to the wheel.'],
  ['Pulp','Push lumps together until there is enough for a sheet.'],
  ['Rejects','Match four or more to approve a red-marked piece. Three sends it back.'],
  ['High water','All three mill rules at once, and everything learned on the way there.']],
 ['First drafts',
  ['Tracing paper','Make a match, then make the same shape again with your next match. Any color will do.'],
  ['Pip’s own drafts','Some shapes are drawn already, with ears on. Trace those just once.'],
  ['A page behind','Scribble walks where you were one move ago. Lead him to his notes.'],
  ['In his footsteps','No new rule. Both drafts take turns, with everything learned on the way.']],
 ['Night shift',
  ['Afterimage','A faded copy repeats the last line clear.'],
  ['Night light','Keep two lamps lit at once.'],
  ['Carbon shadow','Match the silhouette of a power-up to claim it.'],
  ['Alarm clock','Wind the clock with a match before its hand returns.']],
 ['The sorting machine',
  ['Switch point','Choose which lane receives the next refill.'],
  ['Paper gears','Two circles turn in opposite directions.'],
  ['Staple bridge','Bridge two edges with a matched strip.'],
  ['Circuit sheet','Carry a spark along a trail of foil.']],
 ['The final filing',
  ['Double spread','A fold trades two halves of facing pages.'],
  ['Wax impression','Copy the seal before breaking the original.'],
  ['Signature line','Trace a continuous path from nib to stamp.'],
  ['Closing bell','Finish a chapter in two short acts with shared spare moves.']]
];
export const milestones=roadmap.flatMap(([name,...pitches],index)=>pitches.map(([title,rule],i)=>({
 name,title,rule,level:1001+index*1000+i*250
})));
export function planView(concepts){
 return '<h2><small>10,000 cases</small>The long file</h2>'+
 '<p>Cases 1–'+CAMPAIGN_LENGTH.toLocaleString('en-US')+' are in the campaign. Try every rule made so far here. The rest are planned for later chapters. Endless cases start at '+(CAMPAIGN_LENGTH+1).toLocaleString('en-US')+'.</p>'+
 '<p>Introduce one rule every 250 cases at most, on a quiet board. Add a variation every 50. Keep a boss and a bonus every ten.</p>'+
 roadmap.map(([name],i)=>'<details class="plan" '+(!i?'open':'')+'><summary><small>'+((i+1)*1000+1).toLocaleString()+'–'+((i+2)*1000).toLocaleString()+'</small>'+name+'</summary>'+
 milestones.slice(i*4,i*4+4).map(({title,rule,level})=>{
  const trial=concepts.find(c=>c.level===level);
  return '<div><b>'+level.toLocaleString()+' · '+(trial?.name||title)+'</b><p>'+rule+'</p>'+
  (trial?'<button class="secondary" data-action="trial" data-id="future-'+trial.id+'">Practice</button>':'')+'</div>'
 }).join('')+'</details>').join('')+
 '<p>Case 10,000 brings back your rival for a final review of familiar rules.</p><button class="primary sh-stick" data-action="close">Back to tests</button>'
}
