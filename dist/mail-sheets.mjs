// Scenes for levels from 2,001 on, mostly for two rules that meet there for the first time. They come with volume 3.
// See scenes.mjs for the patterns. The id in a save comes from the name, so never rename one that has shipped.
import {readScenes} from './scene-rows.mjs';
export const laterScenes=readScenes(`
Stapled Shut | Match directly on each staple twice. Your piece is under it. | staple | twin
Staple Row | Somebody was thorough. Start in the middle. | staple | wall
Corner Staples | One in each corner would have been enough. | staple | corners
Old Vault | Two hits from powers open it. Matches just knock. | vault | core
Second Lock | Save both halves of a good combo for the vaults. | vault | twin
Pull of the Desk | Every third turn a magnet pulls in a piece of its color. | magnet | twin
Opposite Poles | The magnets pull from both sides. Match on them twice. | magnet | edges
Iron Filing | The magnets want all your pieces. Take them back. | magnet | diagonal
Won’t Lie Flat | A crease comes back if you look away. Finish one first. | crease | wall
Ironing Day | Two quick matches flatten a crease for good. | crease | core
Crumpled Edges | The middle is smooth. The edges are not. | crease | edges
Seven Items | Collect seven of the marked kind, anywhere on the sheet. | receipt | core
Long Receipt | Every receipt has a favorite. Or use a power. | receipt | column
Nothing Hatched Yet | Match beside each cocoon three times. Something is in there. | cocoon | twin
Warm Corner | The cocoons like it in the corners. | cocoon | corners
Blacked Out | Match on the bars before they stain the row. | blackout | twin
Closing Time | Match beside a shutter while it is open. | shutter | twin
Half Open | The shutters take turns. So do you. | shutter | checker
Court in Session | Two matches for a docket, or one lucky cascade. | docket | wall
Case Dismissed | Let things fall. A cascade closes a docket at once. | docket | core
Shred This | Two matches beside it, before it throws scraps. | shredder | core
Office Confetti | The ribbons are what is left of last week. | shredder | twin
Third Color | Each lock wants five of its own color, from anywhere. | colorlock | twin
Nobody Went Home | Untouched overtime starts all over. Finish what you begin. | overtime | ring
Just One More Hour | Two matches each, and do not take a break. | overtime | twin
Do Not Touch the Notice | Match beside the audit twice. Never on it. | audit | twin
Under Inspection | The auditors are in the corners. Work around them. | audit | corners
Left and Right Drawers | These drawers open sideways. Match beside them in the row. | archivebox | twin
Sideways Filing | A whole wall of drawers. A rocket opens the row. | archivebox | wall
Printed Twice | The carbon puts your color next door. | carbon | diagonal
Carbon Corners | Match on a sheet and it prints its neighbors. | carbon | corners
Ticking Desk | Stop each clock before it gains a layer. | clock | wall
Freshly Laminated | Two matches, right on the shine. | laminate | ring
Wet Floor Sign | Laminated, so the floor may stay wet. | laminate | low
Sticky Corners | Free the glued pieces. They were only visiting. | glue | corners
Lamps Around | Every lamp leaves a popper behind. | spotlight | ring
Stack of Memos | Each one pays a move. The office sends many. | memo | column
Small Print | One match right on a contract and it is void. | contract | diagonal
Sign Here | Contracts all the way down. | contract | column
Candle Shop | Two matches for every seal. | wax | diagonal
Small Fire Drill | Put it out before the third move. | scorch | core
Paper Mountain | File it from the top. | paperwork | high
Badge Check | Two matches and the piece is free to go. | lanyard | checker
Staples in the Wind | The staples hold. Everything else slides. | staple wind | twin
Foil in the Wind | Save a power for the turn that fits. | foil wind | corners
Strips and Bows | Stop the machine and untie what it made. | shredder ribbon | ring
Two Copies by Five | The clock gains layers. The planes do not wait. | clock copier | twin
Vault Next Door | Send your power through the gate. | portals vault | edges
Magnetic Receipt | The magnet pulls one color. The receipt counts another. | magnet receipt | twin
Rockets and Weather | The sheet turns. Look where the mailbox points now. | mailbox wind | corners
Night Guard | The clocks are easy. The vault wants a power. | clock vault | core
Forms on the Magnet | File the piles and pull the magnets off. | magnet paperwork | wall
Magnet and Bow | Two matches on one, three beside the other. | magnet ribbon | ring
Night Light | A cocoon sleeps better with a lamp on. | cocoon spotlight | twin
Inked Vault | Wipe the floor and blow the door. | ink vault | ring
Bars and Blots | The bars make new stains. Start with the bars. | blackout ink | checker
Carbon Clock | The prints help you stop the clocks. | carbon clock | twin
Seal on Ice | Thaw the sheet and match each seal’s color. | elementseal frost | diagonal
Memo from the Elements | The seals want their color. The memos take any. | elementseal memo | corners
Payday at the Bank | The stubs pay points and the safes pay moves. | payroll safe | ring
Belt and Staples | Cardboard, and somebody stapled it too. | corrugated staple | twin
Itemized Filing | File the piles while the receipt counts. | paperwork receipt | wall
Overtime Ink | Stop the clock, then wipe the desk. | clock ink | ring
Vault by Lamplight | The lamps make poppers. The vault wants two. | spotlight vault | corners
Tape and Copies | The carbon prints beside the tape. | carbon tape | twin
Shiny Cabinet | Peel the cover and empty the drawers. | cabinet laminate | twin
Pop the Foil | The bubbles do the small work. Keep a power for the foil. | bubble foil | ring
Filed by Color | The seals want a color. The drawers want you beside them. | archivebox elementseal | wall
Drawers in the Lane | Open the drawers and the parcels come down. | archivebox cargo | edges
Waxed Vault | Two kinds of seals. Only one takes a match. | vault wax | core
Vault in a Crate | It was delivered. Nobody ordered it. | crate vault | ring
Mended Pay | Spread the repair and cash the stubs. | payroll restore | corners
Mended Safe | Spread the repair up to the safes. | restore safe | twin
Weather on Rails | The strip moves and the sheet turns. Hold on. | current wind
Planes Through the Gate | The planes do not need the gate. You do. | copier portals | diagonal
Singed Desk | Keep the fire away from the desks. | desk scorch | core
Creased Desk | The crease comes back. The desk stays open. | crease desk | twin
Cocoon on a Thread | Cut the stitches near the cocoons. | cocoon seams | corners
Careful, Cocoon | Parcels above, cocoons below. Mind your step. | cargo cocoon | edges
Copies for the Parcel | The prints help you open the parcels. | cache carbon | core
Pop and Close | Pop beside a shutter while it is open. | bubble shutter | twin
Waxed Thread | Two seals here, one seam there. | seams wax | twin
Carbon Docket | The prints fall into place. That counts as a cascade. | carbon docket | core
Cocoon and Candle | Wax on top, silk beside it. | cocoon wax | checker
Cocoon in the Drawer | Somebody filed it under “later.” | archivebox cocoon | twin
Crate at the Gate | The crates stand on both sides of the gate. | crate portals | edges
Time Is Money | Every clock you stop is next to a safe. | clock safe | core
Carbon Crate | The prints help you break the boxes. | carbon crate | wall
Signed and Filed | Void the contracts and file the rest. | contract paperwork | checker
Desk in the Slime | Start with the slime. The desks will not swim away. | desk slime | low
Sticky Badge | Free the badge and wipe the slime. | lanyard slime | diagonal
Letters in the Slime | Dry the floor before the letters land on it. | envelope slime | low
Glossy Wall | Peel the shine and take down the wall. | corrugated laminate | wall
Ribbon Belt | The strip brings new pieces to the bows. | current ribbon | corners
Stapled Laminate | Who staples a laminated page? We know who. | laminate staple | checker
Foil and Staples | Powers for the foil, patience for the staples. | foil staple | twin
Frosty Memo | Thaw the page to read it. It says plus one move. | frost memo | ring
Clock in a Crate | It is still ticking in there. | clock crate | twin
Carbon Vault | Print your way to a power, then spend it. | carbon vault | corners
Copies of Copies | The carbon prints. The copier flies. | carbon copier | twin
Letters Behind the Gate | Open the fold and the mail is yours. | envelope flap | twin
Magnetic Badge | The badge locks a piece and the magnet wants it. | lanyard magnet | ring
Contract and Bow | Void one, untie the other. | contract ribbon | twin
Strip of Staples | The strip moves on. The staples do not. | current staple | edges
Foil Drawers | Blast the foil. The drawers feel it too. | archivebox foil | twin
Cocoon Delivery | Light the way for the parcels. | cargo spotlight | corners
Clock at Both Gates | It is later on the other side. | clock portals | twin
Scorched Crease | One comes back and one spreads. Be quick. | crease scorch | core
Badge and Contract | One match voids the contract. The badge takes two. | contract lanyard | checker
Contract Behind the Gate | Open the fold and void the small print. | contract flap | corners
Laminated Receipt | It will outlast the thing you bought. | laminate receipt | ring
Receipt with a Bow | It was a gift. You can see the price. | receipt ribbon | twin
Laminated Bow | The ribbon takes three. The shine takes two. | laminate ribbon | twin
Creased Carbon | Flatten the crease before you print on it. | carbon crease | wall
Taped Desk | Peel the tape to reach the desks. | desk tape | wall
Badge and Receipt | Free the pieces and let the receipt count them. | lanyard receipt | wall
Elements by Mail | The rockets find the seals in their row. | elementseal mailbox | twin
Pop the Seals | Pop beside a seal to soften it up. | bubble elementseal | ring
Shutter Memo | The memos are open all day. The shutters are not. | memo shutter | corners
Drawer and Shutter | One opens sideways. One opens when it wants. | archivebox shutter | twin
Waxed Parcel | Clear the wax out of the parcels’ lanes. | cargo wax | wall
Waxed Drawer | Two matches for the wax, three for the drawer. | archivebox wax | checker
Redacted Hours | Stop the clocks and wipe out the bars. | blackout clock | twin
Docket and Safe | Let things fall. Both of them like it. | docket safe | corners
Parcel in Court | Open the evidence. | cache docket | ring
Tape on the Gate | Peel the tape and open the fold. | flap tape | twin
Creased File | Flatten the page and empty the drawers. | cabinet crease | twin
Foil Express | The strip brings your power to the foil. | current foil | corners
Night Shift Filing | The overtime comes back. The drawers stay empty. | cabinet overtime | twin
Badge and Shutter | Two hits for each. Watch the shutter. | lanyard shutter | diagonal
Audited Drawers | Match beside everything and on nothing. | archivebox audit | edges
`);
