// Scenes keep familiar rules fresh. Each is a name, one line, a few known rules and a way to lay them out.
// The id in a save comes from the name, so add scenes freely but never rename one that has shipped.
import {terrain} from './arrivals.mjs';
import {drawn,talkerRecipes} from './benefits-boards.mjs';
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
const later=`
Shiny Reminder | The memos pay moves. The foil only opens for a power-up. | foil memo | diagonal
Warm Delivery | Open the parcels before the scorch gets to them. | cache scorch | core
Drafty Archive | The cabinets stay put. Gravity does not. | cabinet wind | edges
Cardboard Storm | The sheet turns. The walls take three hits each. | corrugated wind | corners
Strong Room | Three drawers here, three layers there. Powers help a lot. | cabinet corrugated | wall
Ink in the Wind | The stains stay. Everything else slides. | ink wind | checker
Stained Cartons | Wipe the ink first, then work on the walls. | corrugated ink | twin
Inbox Zero | Two matches for every letter and every pile. | envelope paperwork | checker
Seed Delivery | Open the pods and bring all the parcels down. | cargo pod
Cold Snap | The ice holds on while the sheet turns. | frost wind | ring
Slime Behind the Gate | Open the fold, then mop up. | flap slime | low
Burning Letters | Match beside the letters and keep the scorch small. | envelope scorch | diagonal
Security Mail | Badges and letters, both two hits deep. | envelope lanyard | twin
Waxed Tunnel | Pieces come out of the gate on the other side. | portals wax | ring
Mail on the Desk | Letters from any side. Desks from above or below. | desk envelope | wall
Fresh Print | Stop the press and wipe up after it. | ink press | core
Glued to the Safe | Free the glued pieces and crack the safes. | glue safe | ring
Bundle of Mail | Letters and parcels. Something good is inside. | cache envelope | corners
Payday Blues | The stubs pay points. The ink just stains. | ink payroll | checker
Cold Storage | Ice on the pieces, drawers in the way. | cabinet frost | twin
Copied Memo | The carbon prints, the memos pay moves. | carbon memo | core
Frozen Bow | Thaw the pieces and untie the ribbons. | frost ribbon | diagonal
Cold and Hot | One of them melts. The other one spreads. | frost scorch | twin
Spotlight Seals | Let the lamps make the powers for the foil. | foil spotlight | ring
Mended Memo | Spread the repair and pick up a few moves. | memo restore | corners
Crate Repair | Patch the sheet and clear the crates. | crate restore | edges
Foil Parade | The strip brings new pieces past the seals. | current foil | edges
Shiny and Scorched | Two layers of laminate. One small fire. | laminate scorch | wall
Laminated Copies | The planes take a layer off. | copier laminate | core
Ice Wall | Cold in front, cardboard behind. | corrugated frost | high
Stitched Gate | Open the fold and cut the stitches. | flap seams
Gift Wrap | A rocket unties everything in its row. | mailbox ribbon | twin
Rocket Key | The mailbox rockets open the foil. | foil mailbox | edges
Late Light | Lamps on, tape everywhere. | spotlight tape | ring
Foil and Tape | Peel one, blast the other. | foil tape | corners
Moving Memo | The strip turns past the memos. | current memo | edges
Sender Unknown | Open the parcels. Lower the others. | cache cargo | wall
Loose Change Outside | The stubs pay. The wind rearranges. | payroll wind | checker
Lamp and Memo | A few extra moves and a few free poppers. | memo spotlight | twin
Sealed and Laminated | Two hits each, one from beside and one from on top. | envelope laminate | checker
Hard Money | The stubs are easy. The walls are not. | corrugated payroll | twin
Lights On | Patch the sheet under the lamps. | restore spotlight | corners
Paid by the Drawer | Empty the cabinets and cash the stubs. | cabinet payroll | wall
Ink Drawer | There is more ink on the floor than in the drawer. | cabinet ink | ring
Foil Shipment | Clear the lanes and save a power for the seals. | cargo foil | edges
Gate Lamps | The lamps light both sides of the gate. | portals spotlight | twin
Copies Elsewhere | The carbon prints here. The gate leads there. | carbon portals | diagonal
Memo from Afar | A few extra moves on the other side of the gate. | memo portals | corners
Hot Glue | Free the pieces before the scorch spreads. | glue scorch | diagonal
Bonus Parcels | Cash the stubs and open the parcels. | cache payroll | ring
Badge and Paperwork | Two matches for the badge, two for the form. | lanyard paperwork | wall
Mail Belt | The strip carries new pieces past the letters. | current envelope | corners
Tied Cabinet | Untie the ribbon and pull out the drawers. | cabinet ribbon | core
Reserved Desk | Badges in front of every desk. | desk lanyard | twin
Seal on the Far Side | Every seal wants its own color. | elementseal portals | core
Color and Wax | The seals want a color. The wax takes any. | elementseal wax | checker
Hazard Pay | Put out the fire and cash the stubs. | payroll scorch | diagonal
Letters Above | Open the letters in the parcels’ way. | cargo envelope | wall
Two-Way Wall | The gate leads around the cardboard. | corrugated portals | edges
Turning Tunnel | The sheet turns and the gates stay open. | portals wind
Filed in Cardboard | Piles of paper between thick walls. | corrugated paperwork | checker
Stained Passage | Match on the ink on both sides of the gate. | ink portals | twin
Copy the Combination | The planes help with the safes. | copier safe | diagonal
Frozen Parcel | Thaw the ring and open what is inside. | cache frost | core
Ribbon and Thread | Untie one, cut the other. | ribbon seams | edges
Laminated Safe | Extra moves under a shiny cover. | laminate safe | wall
Sticky Ribbon | Slime under the bow. | ribbon slime | core
Shiny Gate | Open the fold and peel the laminate. | flap laminate | twin
Smoke Under the Door | Open the gate before the scorch spreads. | flap scorch | low
Glued Shut | Free the pieces and open the gate. | flap glue | ring
Pay Conveyor | The strip turns past the stubs. | current payroll | edges
Badge Belt | Two hits for each badge while the strip turns. | current lanyard | corners
Wrapped Wall | Ribbon and cardboard, three hits each. | corrugated ribbon | twin
Ribbon in the Wind | The bows stay where they are. Nothing else does. | ribbon wind | ring
Carbon and Foil | Match on the carbon and save a power for the foil. | carbon foil | wall
Parcel Behind the Gate | Open the fold. Then open the parcels. | cache flap | corners
Color Copies | Match the seal’s color next to the carbon. | carbon elementseal | ring
Sticky Stubs | The stubs pay. The glue holds. | glue payroll | twin
Memo for the Carrier | Pick up a few moves on the way down. | cargo memo | wall
Lit Seals | The lamps leave a popper beside the seals. | elementseal spotlight | corners
Wind and Fire | The sheet turns and the scorch creeps. | scorch wind | diagonal
Foil Bow | Powers for the seals, matches for the bows. | foil ribbon | twin
Patched and Sealed | Spread the repair up to the foil. | foil restore | edges
Glue and Patch | Free the pieces and spread the repair. | glue restore | corners
Toasted Copies | Let the planes put out the fire. | copier scorch | twin
Filed Elsewhere | Piles on both sides of the gate. | paperwork portals | core
Scattered Files | The piles stay. The sheet turns. | paperwork wind | edges
Pay at the Gate | Open the fold and cash the stubs. | flap payroll | corners
Slimy Stubs | Two matches for the slime, one for the money. | payroll slime | low
Planes and Patches | Spread the repair. The planes do the far corners. | copier restore | corners
Glued Copier | Free the pieces around the machine. | copier glue | ring
Cold Letters | Match beside the letters and on the ice. | envelope frost | wall
Overdue Pay | File the piles and cash the stubs. | paperwork payroll | twin
Hot Lane | Keep the scorch out of the parcels’ lanes. | cargo scorch | edges
Bow on the Gate | Untie the ribbons and open the fold. | flap ribbon | core
Burnt Forms | File the piles before the scorch gets there. | paperwork scorch | ring
Money from Nowhere | Cash the stubs on both sides of the gate. | payroll portals | diagonal
Drawer and Tunnel | The gate leads behind the cabinets. | cabinet portals | twin
Patched Copies | The carbon prints. The repair spreads. | carbon restore | twin
Carbon by Lamplight | The carbon prints and the lamps leave poppers. | carbon spotlight | diagonal
Foil at Both Ends | Send a power through to the foil. | foil portals | edges
Waxed Memo | Two matches for the wax, one for the move. | memo wax | twin
Crate by Lamplight | Crates in the dark and a lamp on each side. | crate spotlight | wall
Sticky Parcel | Free the pieces and open the parcels. | cache glue | twin
Rolltop Files | Desks from above, piles from anywhere. | desk paperwork | core
Desk on Rails | Hit the desks from above or below. The strip helps. | current desk | corners
Moving Files | The strip brings new pieces to the piles. | current paperwork | edges
Inky Ribbon | One match for the ink, three for the bow. | ink ribbon | diagonal
Carbon and Wax | Two matches each, straight on top. | carbon wax | checker
Hot Slime | One of them spreads. Start there. | scorch slime | low
Parcel in the Slime | Somebody has to reach in. | cache slime | core
Shiny Desk | Peel the cover and open the desks. | desk laminate | wall
Laminated Badge | Two hits each. One of them locks its piece. | laminate lanyard | ring
Foil and Ink | Ink takes a match. Foil takes a power. | foil ink | twin
Drawer Notes | Side drawers left and right, memos in between. | archivebox memo | core
`.trim().split('\n').filter(Boolean).map(r=>r.split('|').map(x=>x.trim()));
export const sceneId=name=>'s-'+name.toLowerCase().replace(/[^a-z]+/g,'-');
// {id, name, line, rules, pattern}
export const scenes=rows.map(([name,line,list='',pattern=''])=>({id:sceneId(name),name,line,rules:list.split(' ').filter(Boolean),pattern}));
// From 1,001 on. Kept apart, so that no older level changes when one is added here.
export const laterScenes=later.map(([name,line,list='',pattern=''])=>({id:sceneId(name),name,line,rules:list.split(' ').filter(Boolean),pattern}));
export const sceneRecipes=[...[...scenes,...laterScenes].map(({id,name,line,rules,pattern})=>{
 const land=rules.find(r=>terrain[r]);
 return [id,name,line,['full-sheet','folio','corner-cut','postcard'],rules.filter(r=>!terrain[r]),land?terrain[land]:rules.length||pattern==='show'?'obstacles':'collect',24,4];
}),...talkerRecipes];

// Where a pattern wants its obstacles. Bigger is better. The engine adds a little chance on top.
export function arrange(pattern,r,c,n,type){
 if(pattern.startsWith('b-'))return drawn(pattern,r,c,type);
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
