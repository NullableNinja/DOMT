// Scenes keep familiar rules fresh. Each is a name, one line, a few known rules and a way to lay them out.
// The id in a save comes from the name, so add scenes freely but never rename one that has shipped.
import {terrain} from './arrivals.mjs';
const rows=`
Loose Leaves | Collect the marked pieces. Nothing is in the way today. |
Slow Monday | No obstacles. Just sort the pieces. |
Color Order | Fill a few small orders at once. |
Spring Cleaning | A clean sheet and a short list. |
Coffee First | An easy one. Collect the marked pieces. |
Stock Room | Break through the wall of crates. | crate | wall
Moving Day | The crates are stacked along the edges. | crate | edges
Box Seat | The crates are packed in the middle. | crate | core
Corner Office | There is a crate in every corner. | crate | corners
Bubble Bath | Pop one bubble and let it set off the rest. | bubble | core
Chain of Pops | The bubbles run from corner to corner. | bubble | diagonal
Popcorn | Pop the two tall stacks of bubbles. | bubble | twin
Do Not Cross | Somebody taped off the middle row. Match beside it. | tape | wall
Wrapped Twice | Match beside the tape to open the ring. | tape | ring
Loose Ends Only | Peel the tape off the corners. | tape | corners
Express Tubes | Match beside a mailbox and its rocket does the rest. | mailbox | column
Rocket Row | The mailboxes stand on both sides. Aim their rockets. | mailbox | edges
Low Tide | The slime has settled at the bottom. Match on it twice. | slime | low
Slow Leak | The slime drips from the top. Match on it twice. | slime | high
Puddle | One big puddle. Match on it from the edges in. | slime | core
Carry On | Match under the parcels and mind the edges. | cargo
Express Lift | Clear the way down for both parcels. | cargo
Double Sided | Hit a copier twice for two planes. | copier | twin
Plane Spotting | The copiers sit in the middle. Two planes each. | copier | core
Leaky Pen | The ink runs from corner to corner. | ink | diagonal
Coffee Ring | Clean up the ring of ink. | ink | ring
Split Seam | Match beside the stitches to open the middle. | seams
Night Deposit | The safes are in the corners. Each one pays a move. | safe | corners
Piggy Bank | Crack the safes in the middle for extra moves. | safe | core
Cold Front | The frost came in from the top. Match on it twice. | frost | high
Frosted Window | Thaw the ring of frozen pieces. | frost | ring
Merry-Go-Round | The strip moves after every turn. Plan one step ahead. | current
Conveyor Lunch | Set up matches where the strip will carry them. | current
Bubble Wrapped | Pop the bubbles to break the crates beside them. | crate bubble | core
Packing Peanuts | Bubbles and crates, stacked side by side. | crate bubble | twin
Taped Shut | Break the crates and peel the tape. | crate tape | wall
Return to Sender | Use the mailbox rockets to break the crates. | crate mailbox | wall
Soggy Boxes | The crates are standing in slime. | crate slime | low
Heavy Lifting | Clear the crates out of the parcels’ way. | crate cargo | wall
Print Room | The planes from the copiers can find the crates. | crate copier | edges
Messy Shelf | Break the crates and wipe up the ink. | crate ink | wall
Patchwork Boxes | Crates on both sides of the stitches. | crate seams | twin
Back Office | The safes are behind the crates. | crate safe | corners
Ice Box | Break the crates and thaw the ice. | crate frost | core
Freight Line | The strip moves past the crates. | crate current | edges
Easy Release | Every pop hits the tape next door. | bubble tape | core
Air Post | Pop the bubbles, then let the mailboxes fire. | bubble mailbox | diagonal
Soap Suds | Pop the bubbles to scrub the slime. | bubble slime | low
Handle Gently | Parcels above, bubbles below. | bubble cargo | wall
Copy Party | Pops and planes at the same desk. | bubble copier | ring
Pop the Pen | Bubbles and ink blots share the sheet. | bubble ink | checker
Pop and Stitch | Pop the bubbles near the stitches. | bubble seams | twin
Soft Landing | Each pop beside a safe counts as a hit. | bubble safe | core
Ice Breaker | Pops crack the ice beside them. | bubble frost | ring
Pop on the Move | The strip carries pieces past the bubbles. | bubble current | edges
Signed and Sealed | Rockets cut straight through the tape. | tape mailbox | wall
Stuck Twice | Tape and slime, both sticky. | tape slime | low
Fragile | Peel the tape, then lower the parcels. | tape cargo | wall
Out of Order | The copiers are taped off. | tape copier | ring
Blotter Strip | Peel the tape and clean the ink. | tape ink | wall
Cut and Paste | Stitches in the middle, tape on the sides. | tape seams | edges
Sealed Evidence | The safes are taped in. | tape safe | corners
Moving Parts | Peel the tape while the strip keeps moving. | tape current | edges
Slippery Post | A rocket takes a layer off every slime in its row. | mailbox slime | low
Outbound | Fire the rockets under the parcels. | mailbox cargo | wall
Reply to All | Rockets in the rows, planes everywhere else. | mailbox copier | twin
Inky Inbox | Send a rocket through the ink. | mailbox ink | wall
Registered Mail | A rocket cuts every stitch it crosses. | mailbox seams | twin
Pay by Post | Aim the mailbox rockets at the safes. | mailbox safe | wall
Winter Post | A rocket warms up a whole row at once. | mailbox frost | high
Sorting Line | The strip turns while the mailboxes wait. | mailbox current | edges
Wet Delivery | The parcels must cross the slime. | slime cargo | low
Toner Spill | Let the planes help with the slime. | slime copier | core
Double Spill | Slime takes two matches, ink takes one. | slime ink | checker
Damp Cuffs | Slime on both sides of the stitches. | slime seams | twin
Dirty Money | The safes are sitting in slime. | slime safe | core
Slush Pile | Slime and ice, both two matches deep. | slime frost | checker
Wet Floor | The strip moves. The slime does not. | slime current | edges
Copies to Go | Planes look for the parcels’ lanes. | cargo copier | edges
Smudged Label | Clean the ink on the way down. | cargo ink | wall
Loose Bundle | Cut the stitches and lower the parcels. | cargo seams
Armored Van | Crack the safes and deliver the mail. | cargo safe | edges
Frozen Goods | Thaw the lanes, then lower the parcels. | cargo frost | wall
Low Toner | The copiers are out of ink. The floor is not. | copier ink | core
Ripped Copy | Planes cut stitches too. | copier seams | edges
Petty Copies | Planes and extra moves, all in one room. | copier safe | ring
Frozen Screen | Send the planes to the ice. | copier frost | high
Print Run | Start the copiers and ride the strip. | copier current | edges
Spilled on Silk | Ink on both sides of the stitches. | ink seams | twin
Marked Bills | Clean the ink and crack the safes. | ink safe | core
Black Ice | Ink takes one match, ice takes two. | ink frost | diagonal
Ink Stream | The strip carries pieces past the ink. | ink current | edges
Secret Lining | The safes are sewn into the coat. | seams safe | twin
Winter Coat | Cut the stitches and thaw the sleeves. | seams frost | edges
Sewing Machine | The strip runs while you cut the stitches. | seams current | edges
Frozen Assets | The safes are iced over. | safe frost | ring
Cash Flow | Ride the strip to the safes. | safe current | corners
Cold Current | The strip moves. The ice holds still. | frost current | edges
The Whole Office | Everybody came to work today. | | show
Grand Opening | A bit of everything you know. | | show
Staff Meeting | All the old faces in one room. | | show
Class Photo | You have met everyone here before. | | show
`.trim().split('\n').map(r=>r.split('|').map(x=>x.trim()));
export const sceneId=name=>'s-'+name.toLowerCase().replace(/[^a-z]+/g,'-');
// {id, name, line, rules, pattern}
export const scenes=rows.map(([name,line,list='',pattern=''])=>({id:sceneId(name),name,line,rules:list.split(' ').filter(Boolean),pattern}));
export const sceneRecipes=scenes.map(({id,name,line,rules,pattern})=>{
 const land=rules.find(r=>terrain[r]);
 return [id,name,line,['full-sheet','folio','corner-cut','postcard'],rules.filter(r=>!terrain[r]),land?terrain[land]:rules.length||pattern==='show'?'obstacles':'collect',24,4];
});

// Where a pattern wants its obstacles. Bigger is better. The engine adds a little chance on top.
export function arrange(pattern,r,c,n){
 const m=(n-1)/2,y=Math.abs(r-m),x=Math.abs(c-m),far=Math.max(x,y);
 switch(pattern){
  case 'wall':return -3*y;
  case 'column':return -3*x;
  case 'twin':return -3*Math.abs(x-2);
  case 'ring':return -3*Math.abs(far-2);
  case 'core':return -2*(x+y);
  case 'edges':return 3*far;
  case 'corners':return 3*Math.min(x,y);
  case 'diagonal':return -3*Math.abs(r-c);
  case 'checker':return 4*((r+c)%2);
  case 'low':return 2*r;
  case 'high':return -2*r;
 }
 return 0;
}
