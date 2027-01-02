// Scenes for levels from 1,001 on, mostly for two rules that meet there for the first time. They come with volume 2,
// so that no older level changes and no start gets longer when one is added. See scenes.mjs for the patterns.
// The id in a save comes from the name, so never rename one that has shipped.
import {readScenes} from './scene-rows.mjs';
export const laterScenes=readScenes(`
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
`);
