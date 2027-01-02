// Ten cases earn one optional intermission. Each layout has its own little
// arrangement of props. Coordinates are row then column, both zero-based.
// Every prop is part of the objective. All powers are free, already on the tray.
import {makeLevel,OBSTACLES} from './engine.mjs';
import {benefitsScenes} from './benefits-story.mjs';
import {mailScenes} from './mail-story.mjs';
import {pressScenes} from './press-story.mjs';
import {pressCards,pressShapes} from './press-bonus.mjs';
import {cutouts} from './benefits-levels.mjs';
const cards=[
 // Lost & Found
 ['Express return','Rocket Post','Send the plane and rocket together to clear a whole line of seals.','plane','envelope','first',15,'plane33 row34','foil50 foil54 foil57','0:13'],
 ['Unclaimed wings','Found Feather','Open the crates caught under the arch. The crane can target all three.','crane','arch','first',15,'crane33','crate51 crate56 crate72','1:10'],
 ['Midnight reading','The Night Owl','Collect moons from both shelves. The numbered gates link the two halves.',4,'shelves','portals',16,'prism13','ink52 ink56','4:11'],
 ['Lunch leak','Soup of the Day','A popper and a fan can mop up the two layers of spilled soup.','bomb','coffee-mug','first',17,'bomb43 fan44','slime32 slime35 slime53','1:9'],
 ['Sock drop','One Clean Sock','Drop the missing pair into the two mail slots. Clear pieces below the parcels.','col','left-sock','delivery',20,'col30 col51','bubble41 bubble42','3:8'],
 // Accounting
 ['Growing interest','Mint Condition','Match through the repaired green strip to grow a garden of paper money.',3,'coin-slot','restore',17,'kite33 fan55','memo26 memo62','3:11'],
 ['Petty cash dash','The Brass Penny','Crack both safes beside the center counter. Each one refunds a move.','stamp','open-safe','first',17,'stamp44','safe22 safe66 payroll26 payroll62','2:9'],
 ['Bead rush','Golden Abacus','Roll through the four corners. Bubbles pop their neighbors.','kite','abacus','first',19,'kite44 prism34','bubble22 bubble66 payroll26 payroll62','2:11'],
 ['Signed in triplicate','Three Signatures','Break every stitch. A match on a contract voids the whole thing.',0,'credit-slip','seams',18,'fan34 col57','contract22 contract64',''],
 ['Mystery expense','Raspberry Audit','Account for two red receipts. Collecting red pieces pays down both at once.',0,'tax-bracket','first',18,'prism44','receipt23 receipt65 audit45','0:13'],
 // Human Resources
 ['Break room blitz','The Big Squeeze','Burst the linked bubbles to clear the break room in a chain reaction.','fan','water-cooler','first',17,'fan43','bubble33 bubble34 bubble35 bubble44 bubble54 bubble64','1:13'],
 ['A minute early','Clock Watcher','Hit both clocks before they grow fresh layers. The belt advances every move.',2,'time-card','current',19,'plane53 stamp54','clock32 clock66 memo42','2:11'],
 ['Exit stamp','The Out Pass','A wax seal sits in each corner of the stamp’s impression.','stamp','punch-card','first',18,'stamp44','wax22 wax26 wax62 wax66',''],
 ['All staff email','Featherweight','Open both mailboxes to fire a row of rockets across the inbox.','row','inbox','first',19,'plane44 plane45','mailbox20 mailbox68 foil26 foil63','5:11'],
 ['Filed under fun','After Hours','Unfold the surprise pocket. Desk lamps turn into poppers when cleared.',4,'bow-tie','fold',20,'crane41 bomb47','spotlight32 spotlight46','4:10'],
 // Records
 ['Open drawers','The Side Hustle','Strike side drawers from the left or right. Your paper fan covers three rows.','fan','card-index','first',22,'fan43 plane44 crane54','archivebox31 archivebox47 cabinet55','1:9'],
 ['Chewed corners','Bookmark Bandit','The bookworm ate the margins. Spread green repairs and collect leaves.',3,'bookworm','restore',19,'bomb43 prism46','glue22 glue66','3:13'],
 ['Read between lines','Invisible Ink','Remove the files twice. Each completed file wipes its row clean.','col','binding-press','first',20,'col34 row44','paperwork24 paperwork64 ink21 ink27 ink61 ink67','0:8'],
 ['Cold storage','Certified Chilly','Thaw the ice and deliver the chilled mail to the exits below.',1,'dust-jacket','delivery',20,'col31 plane53 crane34 col62','frost33 frost35',''],
 ['Shred party','The Last Strip','Tear every central stitch and disable the two shredders before scraps pile up.','kite','accordion','seams',21,'kite34 bomb36','shredder23 shredder67',''],
 // IT
 ['Debug the wings','Bug Collector','The kite cuts both diagonals. Aim through clusters of ink.','kite','paper-bug','first',20,'kite44 crane54','ink22 ink26 ink62 ink66 bubble43 bubble45','2:11'],
 ['On hold','Hold Please','Collect wind and water as the board turns. The hold music has outlasted four supervisors.',5,'cooling-fan','wind',19,'fan44 prism24','','5:13 1:11'],
 ['Lost connection','Packet Delivery','Use the foldgates to route paper between islands. A copier releases two planes.','plane','quadrants','portals',20,'crane22 plane66','copier12 blackout57 blackout75','5:11'],
 ['Power cycle','Department of Thunder','Clear the two banks of foil. Each column rocket points straight at a bank.',2,'power-plug','wind',23,'col31 col37 fan54','foil11 foil17 foil21 foil27','2:12'],
 ['Ticket closed','One Last Glider','Cut the stitches and deliver both tickets to their marked exits.','plane','ticket','rescue',22,'plane33 col34 row64 col41 col42','','5:13'],
 // Executive
 ['Grand entrance','The Velvet Rope','Free the carpet by loosening the ribbons and matching the stage lights.',0,'red-carpet','first',20,'bomb34 bomb44','ribbon13 ribbon15 spotlight43 spotlight55','0:12'],
 ['Executive lunch','Reserved Seating','Pass the folders around the rotating table. Clear the contracts and the tea.',1,'board-table','current',21,'stamp44 crane45','contract33 contract55 bubble35 bubble53','1:13'],
 ['Motion carried','Gavel of Approval','The court needs two hits per docket. A cascade dismisses a docket at once.','stamp','paper-gavel','first',21,'stamp34 fan65','docket22 docket63 contract44','4:13'],
 ['To the rafters','Standing Ovation','Repair the podium and free the lights. Each one leaves a popper behind.',5,'podium','restore',21,'crane23 bomb54','spotlight31 spotlight47 spotlight65','5:14'],
 ['Everybody wins','CEO of Confetti','Combine the two Confetti Bombs to clear the floor. Finish off the glitter stuck in the corners.','prism','crown','first',21,'prism43 prism44 crane75','slime22 slime26 slime62 slime66','0:12 4:12']
];
// The first thirty keep their names, stamps and sheets, but use only rules and powers the player
// has met by then: [line, recipe, powers, props]. Later editions play the cards above.
const early={
 1:['Send the plane and rocket together to clear a whole line of crates.','first','plane33 row34','crate50 crate54 crate57'],
 2:['Open the crates caught under the arch. Each plane finds one for you.','first','plane33 plane34','crate51 crate56 crate72'],
 3:['Collect moons from both shelves. Pop the bubbles on the way.','first','prism13','bubble52 bubble56'],
 4:['The soup is bubbling over. Burst it with a popper and a rocket.','first','bomb43 row44','bubble32 bubble35 bubble53'],
 5:['Match beside the mailboxes. Their rockets shake the missing pair loose.','first','col30 col51','mailbox32 mailbox61 bubble42'],
 6:['Somebody taped up the paper money. Peel it off and collect the leaves.','first','plane33 bomb55','tape26 tape62'],
 7:['The petty cash moved to cardboard. Break the four boxes around the counter.','first','bomb44 row45','crate22 crate26 crate62 crate66'],
 8:['Roll through the four corners. Bubbles pop their neighbors.','first','kite44 prism34','bubble22 bubble26 bubble62 bubble66'],
 9:['Three signatures, all under tape. Match beside each strip.','first','plane34 col57','tape22 tape44 tape64'],
 10:['Two spills and a pile of red receipts. Collecting red pays for everything.','first','prism44','slime23 slime65'],
 11:['Burst the linked bubbles to clear the break room in a chain reaction.','first','kite43','bubble33 bubble34 bubble35 bubble44 bubble54 bubble64'],
 12:['Copy the time card twice. Each copier gives you two planes.','first','plane53 fan54','copier32 copier66'],
 13:['There is tape in each corner of the card. Clear the middle first.','first','bomb44 fan45','tape22 tape26 tape62 tape66'],
 14:['Open both mailboxes to fire a row of rockets across the inbox.','first','plane44 plane45','mailbox20 mailbox68 crate26 crate63'],
 15:['Stay a little late. The copiers still have four planes in them.','first','kite41 bomb47','copier32 copier46'],
 16:['Break the boxes in the drawer. Your paper fan covers three rows.','first','fan43 plane44 kite54','crate31 crate47 crate55'],
 17:['The bookworm ate the margins. Somebody taped what is left. Collect the leaves.','first','bomb43 prism46','tape22 tape66'],
 18:['Ink on two rows. One good rocket wipes a whole row clean.','first','col34 row44','ink21 ink24 ink27 ink61 ink64 ink67'],
 19:['Pop the bubbles and deliver the chilled mail to the exits below.','delivery','col31 plane53 stamp34 col62','bubble33 bubble35'],
 20:['Tear every central stitch and peel off the last two strips.','seams','kite34 bomb36','tape23 tape67'],
 21:['The kite cuts both diagonals. Aim through clusters of ink.','first','kite44 plane54','ink22 ink26 ink62 ink66 bubble43 bubble45'],
 22:['Collect wind and water while you wait. The hold music has outlasted four supervisors.','first','fan44 prism24',''],
 23:['The islands have lost contact. Hit the copier twice and two planes cross the gaps.','first','plane22 plane66','copier12 ink57 ink75'],
 24:['Clear the two banks of crates. Each column rocket points straight at a bank.','first','col31 col37 fan54','crate11 crate17 crate21 crate27'],
 26:['Free the carpet. Peel the tape and start both copiers.','first','bomb34 bomb44','tape13 tape15 copier43 copier55'],
 27:['Lunch is over. Clear the boxes and the bubbly tea off the table.','first','stamp44 crane45','crate33 crate55 bubble35 bubble53'],
 28:['The heating broke, so court is brief. Ice takes two hits and ink takes one.','first','stamp34 fan65','frost22 frost63 ink44'],
 29:['Three safes up in the rafters. Each one you crack pays a move.','first','crane23 bomb54','safe31 safe47 safe65']
};
// Keep the original edition stable, including existing endless file seeds.
export const BONUS_COUNT=cards.length;
const specials=[
 // Rain Check
 ['Canopy patrol','Rain Cap','The umbrella is leaking. Break both ice patches and catch the blue drops.',1,'unclaimed-umbrella','wind',20,'crane34 bomb35','frost22 frost26 bubble23 bubble25','1:11'],
 ['Key exchange','Brass Teeth','Match on or beside each badge twice. Match next to the stitches to open the tag.','kite','key-tag','seams',19,'stamp34 plane35 fan53','lanyard52 lanyard56','2:8'],
 ['Empty hangers','Dry Cleaning','Swipe the plane into the rocket to hit all three foil clips on the coat rack.','row','coat-rack','first',18,'plane23 row24','foil41 foil44 foil47','5:12'],
 ['Slip and slide','Return Receipt','Both dripping parcels need a clear chute. Tap a rocket under each one.','col','return-chute','delivery',20,'col42 col63 plane24','memo32 memo53','1:10'],
 ['Wardrobe change','Ticket to Dry','Open the folded corner and match beside each of the three crates.','crane','cloakroom','fold',20,'crane34 fan35','crate21 crate27 crate42','3:9'],
 // Small Change
 ['Loose change','Copper Rain','Roll the pay stubs around the purse. Match directly on them to cash out.','stamp','coin-purse','current',18,'stamp44 kite45','payroll23 payroll25 payroll63 payroll65','2:10'],
 ['Pocket money','Tip Jar','Drop the parcel through the left slot. Match beside the safe twice to earn a move.','col','pocket','delivery',16,'col30 bomb33','safe32 memo22','2:7'],
 ['Teller windows','Vault Key','Combine the two cranes. Their six targets can reach every foil seal in the vault.','crane','bank-vault','first',19,'crane43 crane44','foil11 foil17 foil31 foil37 foil71 foil77','4:8'],
 ['On the spool','Golden Thread','Include a green space in a match to spread the repair across the spool.',3,'spool','restore',20,'stamp44 row24','memo23 memo25 ink53 ink55','3:11'],
 ['Expense pair','Matching Cuffs','Flames pay for both receipts at once. Complete the paperwork to erase the ink.',0,'cuff-link','first',20,'prism44 crane23','receipt22 receipt26 paperwork74 ink71 ink77','0:12'],
 // Lunch Break
 ['Soup to go','Soup Spoon','Send both lunches down to the delivery slots. Burst the bubbles under the parcels.','bomb','lunch-pail','delivery',21,'col42 col43 fan64','bubble22 bubble23 bubble24 bubble25','1:11'],
 ['Pin parade','Push Pin','Gravity turns on the notice board. Clear all three memos to reclaim three moves.',5,'notice-board','wind',18,'bomb24 row25','memo21 memo41 memo47','5:11'],
 ['Bean spill','Jelly Bean','Pop the chain of bubbles to open the middle of the bag. Collect leaves as it fills.','fan','bean-bag','first',19,'fan43','bubble23 bubble24 bubble25 bubble34 bubble44 bubble45 bubble46','3:10'],
 ['Express elevator','Up Button','Use foldgates to travel between lifts. The copier can send planes to both banks.','plane','staff-lift','portals',22,'crane23 bomb65','copier21 foil62 foil66','5:10'],
 ['Dress code','Staff Tie','Unfasten both security badges on the tie. Clear its central stitches.',4,'necktie','seams',20,'plane55 bomb56 kite24','lanyard23 lanyard64','4:10'],
 // Sea of Paper
 ['Open the trunk','Travel Lock','Match to the left or right of each drawer three times. Powers also count.','fan','archive-trunk','first',22,'fan52 plane53 crane71 row23 bomb22','archivebox32 archivebox36 memo74','3:10'],
 ['Book crossing','Page Turner','Route wind through the pages. Clear the lamps to leave poppers behind.',5,'double-page','portals',19,'plane31 plane32','spotlight21 spotlight27 spotlight76','5:12'],
 ['Up to the rafters','Shelf Life','Spread repairs through the tower. Match on redactions to stop the ink.',3,'tall-stacks','restore',21,'prism44 stamp63','blackout31 blackout37','3:14'],
 ['Heavy reading','Paper Weight','The two volumes need a clear path down the stand. Unwrap the desk lights.','col','book-stand','delivery',20,'col31 col52 kite45','spotlight61 spotlight62','4:9'],
 ['Bent out of shape','Silver Clip','Tear through the spine and deliver the files. A mailbox fires across its row.','row','paper-clip','rescue',23,'col41 col42 fan33 crane36','mailbox38',''],
 // Low Battery
 ['Current events','Power Surge','Chase the lightning around the switch. The two clocks gain layers when left alone.',2,'power-button','current',20,'crane22 crane23','clock42 clock46','2:10'],
 ['Signal boost','Signal Bars','Fire the vertical rockets into the antennas. Both columns hide foil.','col','modem','first',19,'col62 col66 plane43','foil12 foil16 foil22 foil26','5:11'],
 ['Crossed wires','Patch Cable','Two ink spills interrupt the cable. Clear them as gravity turns.','kite','cable-tray','wind',20,'kite44 plane45','ink32 ink36 bubble52 bubble56','1:11'],
 ['Backup copy','Silver Lining','Fold the cloud open. Two hits on the copier print a pair of planes.','plane','cloud-drive','fold',21,'plane42 crane43','copier24 ink31 ink37','1:12'],
 ['Drag and drop','Pointer Finger','Drop the two mouse buttons into their slots. The lamps can blast the path clear.','bomb','mouse-pad','delivery',20,'col32 col33 prism46','spotlight52 spotlight53','4:11'],
 // Last Call
 ['Chime in','Dinner Bell','Open the hidden pocket. Match beside the clocks before they grow a layer.','stamp','board-bell','fold',20,'plane34 bomb35','clock42 clock46 bubble43 bubble45','2:10'],
 ['Priority post','Priority Mail','Deliver the stamped envelopes. A hit from either mailbox sends a rocket through its row.','row','letterhead','delivery',20,'col41 col42 crane64','mailbox20 mailbox28','0:10'],
 ['Spilled ink','Ink Well','Clear both files twice. Each one sweeps away ink on the same row.',4,'blotter','first',21,'bomb34 row35','paperwork24 paperwork64 ink21 ink27 ink61 ink67','4:9'],
 ['Musical chairs','Empty Seat','Collect wind as the music turns the board. Each pay stub is worth 500 points.',5,'chair-back','wind',20,'fan34 stamp55','payroll22 payroll26 payroll42 payroll46','5:14'],
 ['Send all','Postmaster','Open the parcel of tools and clip the stitches. Keep the mail moving to both exits.','plane','outbox','rescue',23,'col31 col40 crane44 fan45','cache36',''],
 // Cold Snap
 ['Thumb warmer','Warm Hands','The mitten needs a warm patch. Spread repairs while collecting flames.',0,'lost-mitten','restore',20,'prism24 kite43','frost42 frost46 memo53','0:11'],
 ['Pair of gloves','Left and Right','Combine the crane and rocket to warm both gloves. Ice takes two direct hits.','crane','mittens','first',21,'crane43 row44','frost12 frost16 bubble22 bubble26 frost64','1:10'],
 ['Thin ice','Ice Floe','Collect water on the turning shoreline. Burst the bubbles to loosen the ice.',1,'shore','wind',19,'plane32 bomb33','bubble23 frost24 bubble25','1:11'],
 ['Under the bridge','Toll Token','Connect the banks through the gates. Break both safes for two extra moves.',2,'bridge','portals',21,'plane43 stamp44 crane67','safe21 safe27','2:13'],
 ['Island hopping','Post Boat','Break up the central ice and deliver the parcels from the left island.','col','islets','delivery',20,'col40 col41 bomb35 crane36 fan15','frost34 bubble33 bubble44','5:10'],
 // Pay Day
 ['Drawer full','Lucky Penny','Cash the pay stubs and release the till. Both safes award extra moves.','stamp','cash-register','first',21,'stamp44 crane45','safe52 safe56 payroll23 payroll25 payroll73','2:11'],
 ['Sliding scale','Scale Model','Follow the numbered gates. Clear the two memos and gather purple moons.',4,'stagger','portals',18,'plane41 row42','memo16 memo61','4:11'],
 ['Cut the ribbon','Blue Ribbon','Free both ends of the ribbon and break every central stitch.','fan','ribbon','seams',21,'fan33 bomb43 crane45','ribbon21 ribbon56',''],
 ['Facets','Diamond Cut','The diamond turns every third move. Hit all four tips with powers.','kite','diamond','wind',19,'crane33 crane34 plane41 plane42','foil03 foil30 foil37 foil74','2:12'],
 ['Round trip','Full Circle','Collect leaves around the ring. Shut down both redactions to stop new ink.',3,'ring','current',21,'plane12 fan13 crane76','blackout41 blackout47','3:13'],
 // Borrowed Time
 ['Clock away','Punch In','Both clocks are ticking. Open the folded pocket to find the rest of the shift.','col','time-badge','fold',20,'col32 crane33','clock52 clock56 lanyard24','5:11'],
 ['Window seat','Daylight','Use the window gates to connect the two banks. Hit the lamps for extra poppers.',0,'window','portals',20,'bomb22 plane23','spotlight32 spotlight45 spotlight54','0:11'],
 ['Heart to heart','Lunch Date','Match on green spaces to mend the heart. Match twice on each wax seal.',3,'heartfold','restore',20,'prism34 plane45','wax22 wax26','3:10'],
 ['Time zones','North Star','Use rockets to hit all three foil seals. Gravity turns every third move.','row','compass','wind',20,'row33 col34 crane53','foil30 foil37 foil63','4:12'],
 ['After the bell','Key to HR','Unlock two badges and send both files down the keyhole to the collection desk.','col','keyhole','delivery',21,'col42 col53 bomb23 prism24','lanyard31 lanyard36','1:9'],
 // Night Shift
 ['Festival lights','First Light','Light the paper lantern. The three desk lamps each leave a popper.',0,'paper-lantern','first',18,'crane43 stamp44','spotlight24 spotlight42 spotlight46','0:14'],
 ['Moonrise','Moonbeam','Gather moons along the crescent. Watch where pieces land after each gate.',4,'crescent','portals',20,'plane32 row33 crane65','memo15 memo75','4:12'],
 ['In the margin','Side Note','Unfold the secret corner. Pop linked bubbles to clear the border.','bomb','fold-margin','fold',19,'bomb43 fan44','bubble22 bubble23 bubble24 bubble25 bubble35','1:11'],
 ['Midnight due','Late Fee','Send both books back down the bookmark. Match on each pay stub to settle the fee.',2,'long-bookmark','delivery',22,'col42 col43 prism65','payroll34 payroll54 payroll74','2:9'],
 ['Inclined to file','Steep Grade','Cut every stitch on the stairs. Powers can reach the two foil markers.','kite','cliffs','seams',21,'plane43 plane44 plane36','foil22 foil66','5:10'],
 // Quiet Hours
 ['Stereo sound','In Stereo','Two rockets point down the two earpieces. Hit the foil in each channel.','col','headphones','first',19,'col32 col36 crane24','foil62 foil66 foil72 foil76','5:10'],
 ['Light show','Server Light','Match lightning as the rack rotates. Two hits on the copier give you extra planes.',2,'server-rack','wind',21,'plane23 kite24','copier52 spotlight62 spotlight66','2:11'],
 ['Follow the arrow','Right of Way','Find the hidden tip of the arrow. A mailbox shoots a rocket through its row.','row','arrowhead','fold',20,'plane42 bomb43 crane23','mailbox31 bubble33 bubble34','5:9'],
 ['Wing beats','Silent Flight','Repair the paper wings from the middle. The crane can reach both clips.','crane','butterfold','restore',18,'crane34 fan35','foil22 foil26','3:11'],
 ['Mail run','Priority Cart','Drop the two packages. The pneumatic mailboxes blast the strips beneath them.','plane','mail-cart','delivery',19,'col52 col53 crane23 fan34','mailbox40 mailbox70','1:12'],
 // The Seal
 ['Seal of office','Emblem','Match beside the stitches. Each stamp hits the edge and center of a 5×5 square.','stamp','director-seal','seams',22,'stamp44 stamp45 crane24','wax22 wax26 wax62 wax66',''],
 ['Carbon copies','Twin Engines','Combine a Confetti Bomb with a plane to launch copies around the folio.','prism','folio','first',20,'prism43 plane44','receipt22 carbon26 receipt62 carbon66','0:13'],
 ['All in a row','Clean Slate','Combine the rocket with the popper. Three rows and three columns can cover all six seals.','bomb','full-sheet','first',17,'row33 bomb34 crane55','foil14 foil63 foil21 foil36 foil42 foil53','2:12'],
 ['Back and forth','Footnote','Move through the notebook gates. Strike each shutter as it opens, or fire a power.','kite','open-notebook','portals',20,'kite42 plane43 crane66','shutter22 shutter46 shutter62','4:12'],
 ['In plain sight','Hidden Tab','Reveal the hidden corner. A copier prints two more planes when it opens.','crane','file-folder','fold',22,'crane43 stamp44','copier31 cache56 contract25','3:14'],
 // The Missing Day
 ['Bell tower','Clock Face','Cut the stitches on the tower. Match on or beside the three clocks before they grow.',2,'clock-tower','seams',22,'crane34 bomb35 col63','clock32 clock36 clock64','2:11'],
 ['Nine to five','Sands of Time','Drop both parcels down the hourglass. Match beside the tape to unlock it.','col','hourglass','delivery',22,'col52 col63 fan21','tape22 tape55 memo65','5:10'],
 ['Shift change','Early Bird','Gravity rotates. Clear the overtime slips quickly or they regain their layers.',5,'corner-cut','wind',21,'plane33 fan34','overtime22 overtime55 memo25 memo52','4:12'],
 ['Stamp duty','Counterstamp','The stamp reaches the bottom two corners. A direct match voids a contract.','stamp','rubber-stamp','first',20,'stamp64 crane34','contract53 contract55 contract82 contract86','0:11'],
 ['Stand still','Paid Leave','Match on the green squares to repair the stand. Use the cranes on hard-to-reach lamps.',3,'hourglass-stand','restore',20,'crane34 crane35 prism54','spotlight22 spotlight26 spotlight64','3:11'],
 // Time Served
 ['Counterclockwise','Minute Hand','Time turns the board. Clear the handle with the vertical rocket and watch the two clocks.','col','hour-hand','wind',22,'col24 plane25 fan34','clock32 clock36 foil64 foil84','2:12'],
 ['Written notice','Air Letter','Open the fold and gather air swirls. Match beside the sealed letter twice.',5,'postcard','fold',20,'kite23 bomb33','envelope31 bubble32 bubble42','5:10'],
 ['Snooze button','Quiet Morning','Clear each clock before it grows a layer. Memos refund one move each.',1,'alarm-clock','current',20,'crane43 plane44','clock12 clock16 clock64 memo42 memo46','1:12'],
 ['Around the dial','Leap Day','Use the gates to reach the other side of the dial. The ticking clocks gain layers.',4,'hour-wheel','portals',21,'crane22 crane23 prism65','clock14 clock42 clock74','4:11'],
 ['Time off','The Thousandth','Mix both Confetti Bombs to deliver the two documents. Finish by matching flames and leaves.','prism','twin-desks','delivery',24,'prism24 prism25 col61 crane56','memo32 memo36 spotlight62 spotlight66','0:13 3:13'],
];
// Five optional games on the new local die cut. All coordinates are in
// the central 3×3 reserved by the artist. A different motif, target element
// and set of starter powers distinguish each sheet in the book.
const benefitsCards=[
 ['Bell','Collect the marked color and clear the two memos for extra moves.','first','bomb43 row44 plane55','memo33 memo35'],
 ['Ferry','Work through the foldgates. Match beside each mailbox to send a rocket.','portals','plane43 bomb44 col35','mailbox33 mailbox55'],
 ['Kite','Catch the changing wind and use a power on both foil seals.','wind','kite44 prism45 crane34','foil33 foil55'],
 ['Patch','Spread the green repair while collecting the marked pieces.','restore','stamp43 bomb44 fan35',''],
 ['Ticker','Tear the stitches and stop the clocks before they gain layers.','seams','crane44 crane45 col33','clock34 clock54']
];
for(const [k,scene] of benefitsScenes.entries()){
 const v=Math.floor(k/5),shape=cutouts[v][0].toLowerCase().replaceAll(' ','-');
 const [motif,tip,recipe,powers,props]=benefitsCards[(k+v)%5];
 const mark=['row','plane','kite','stamp','crane','bomb','prism','col','fan',0,1,2,3,4,5][(k*7+v)%15];
 specials.push(['Picnic · '+scene.name,scene.name+' '+motif,tip,mark,shape,recipe,24,powers,props,(v+k)%6+':'+(10+(k+2*v)%6)]);
}
// Mail Room parcels. Ten postal jobs, again using only the central 3×3. Jobs,
// die cuts, targets and starter powers rotate at different speeds.
const mailCards=[
 ['Postmark','Cancel both wax seals. Each one takes two direct matches or power hits.','first','bomb43 row44 plane55','wax33 wax35'],
 ['Address Label','Open both sealed letters. Match beside each one twice, or fire a power.','portals','plane43 bomb44 col35','envelope33 envelope55'],
 ['Airmail','The wind turns as you go. Keep a power for each foil seal.','wind','kite43 plane45 row34','foil33 foil55'],
 ['Gift Ribbon','Untie the ribbon while the green repair spreads. Collect the marked pieces too.','restore','stamp43 bomb44 fan35','ribbon34'],
 ['String Parcel','Cut the stitches and unwrap the tool parcel. There is a power inside.','seams','crane44 crane45 col33','cache34'],
 ['Pneumatic Tube','Match beside a mailbox to send a rocket along its row.','first','plane43 kite44 bomb45','mailbox33 mailbox55'],
 ['Return Slip','Both receipts want flames. Collecting seven pays them off together.','current','prism34 stamp43 plane54','receipt33 receipt55'],
 ['Packing Tape','Match beside the tape to peel it off. Deliver the cargo to the slots below.','delivery','plane34 col43 col45 crane44 bomb54','tape33 tape35'],
 ['Carbon Copy','Match on a carbon sheet and it prints new pieces around itself.','first','fan43 col44 crane45','carbon33 carbon55'],
 ['Bubble Mailer','Pop one bubble to set off the next. The memo refunds a move.','portals','stamp44 plane45 row53','bubble33 bubble34 bubble35 memo55']
];
const mailShapes=[
 'inbox red-carpet alarm-clock water-cooler outbox',
 'credit-slip spool blotter file-folder inbox',
 'rubber-stamp butterfold cuff-link lunch-pail mittens',
 'bank-vault coin-purse abacus accordion board-table',
 'lost-mitten bean-bag director-seal bridge heartfold',
 'tax-bracket dust-jacket double-page card-index bookworm',
 'punch-card podium tall-stacks bean-bag notice-board',
 'paper-gavel cloud-drive binding-press file-folder crown',
 'lunch-pail coat-rack cliffs return-chute left-sock',
 'cash-register lunch-pail credit-slip folio mouse-pad',
 'necktie blotter rubber-stamp outbox heartfold',
 'time-badge dust-jacket abacus cliffs paper-bug',
 'modem bridge cable-tray power-plug punch-card',
 'hour-hand cloud-drive podium coin-purse coat-rack',
 'cloakroom bean-bag double-page return-chute hourglass-stand',
 'outbox cash-register spool notice-board board-bell',
 'chair-back folio director-seal water-cooler card-index',
 'bookworm accordion tall-stacks left-sock tax-bracket',
 'paper-bug alarm-clock butterfold time-badge modem',
 'board-table cliffs binding-press mittens crown'
].map(row=>row.split(' '));
for(const [k,scene] of mailScenes.entries()){
 const v=Math.floor(k/5),[motif,tip,recipe,powers,props]=mailCards[(k*3+v)%10];
 const mark=['plane','stamp',4,'col','crane',2,'bomb','fan',0,'row','kite',5,'prism',3,1][(k*4+v+7*Math.floor(k/15))%15];
 specials.push(['Parcel · '+scene.name,scene.name+' '+motif,tip,mark,mailShapes[v][k%5],recipe,24,powers,props,(v+2*k)%6+':'+(10+(k+v)%6)]);
}
for(const [k,scene] of pressScenes.entries()){
 const v=Math.floor(k/5),[motif,tip,recipe,powers,props]=pressCards[(k*3+v)%10];
 const mark=['kite',2,'bomb','row',0,'plane',5,'fan','stamp',1,'crane',3,'col','prism',4][(k*4+v+7*Math.floor(k/15))%15];
 specials.push(['Proof · '+scene.name,scene.name+' '+motif,tip,mark,pressShapes[v][k%5],recipe,24,powers,props,(v+2*k)%6+':'+(10+(k+v)%6)]);
}
export const CAMPAIGN_BONUSES=cards.length+specials.length;

function edition(chapter){
 if(!Number.isInteger(chapter)||chapter<1||chapter>10000000)throw RangeError('Chapter must correspond to a playable boss case.');
 if(chapter>BONUS_COUNT&&chapter<=CAMPAIGN_BONUSES)return {loop:0,i:chapter-1,card:specials[chapter-BONUS_COUNT-1]};
 // Multiplying the cycle by 11 visits all 30 stage positions before repeating
 // their order. A new seed, revised goal and power variation distinguish editions.
 const loop=Math.floor((chapter-1)/cards.length);
 const i=(chapter-1+11*loop)%cards.length;
 const card=cards[i],swap=!loop&&early[chapter];
 return {loop,i,card:swap?Object.assign(card.slice(),{2:swap[0],5:swap[1],7:swap[2],8:swap[3]}):card};
}
export function bonusInfo(chapter){
 const {loop,card:[name,stamp,desc,motif]}=edition(chapter);
 const suffix=loop?' · '+(loop+1):'';
 return {name:name+suffix,desc,stamp:stamp+suffix,motif};
}
const cells=(s,entries,fn)=>{
 for(const code of entries.split(' ').filter(Boolean)){
  const i=Number(code.at(-2))*s.n+Number(code.at(-1));
  if(!s.mask[i]||!s.tiles[i]||s.tiles[i].cargo||s.obstacles[i])throw Error('Invalid bonus position '+code+' on '+s.bonus);
  fn(code.slice(0,-2),i);
 }
};
export function bonusBoard(chapter){
 const {loop,i,card:[,,,,shape,recipe,moves,powers,props,collection]}=edition(chapter);
 const level=chapter*10,seed=(Math.imul(chapter,48419)+1823)>>>0;
 // Replace recipe obstacles with the exact bonus arrangement, keeping the
 // engine's lane, gate, belt, portal or repair geometry on a settled board.
 const plan={shape,recipe,boss:false},s=makeLevel(level,seed,plan);
 const plain=recipe==='first'?s:makeLevel(level,seed,{...plan,recipe:'first'});
 Object.assign(s,{bonus:chapter,partner:0,charge:0,uses:0,moves,initialMoves:moves});
 s.tiles=plain.tiles.map((t,j)=>!s.mask[j]||s.fold?.gate===j?null:s.tiles[j]?.cargo?s.tiles[j]:t);
 s.obstacles=s.obstacles.map((o,j)=>s.fold?.gate===j?o:null);
 s.goals=s.goals.filter(g=>['seams','unfold','restore','cargo'].includes(g.kind));
 if(s.patches)s.goals.find(g=>g.kind==='restore').total=Math.min(19,12+Math.floor(i/4));
 const goal=(kind,total,fields={})=>s.goals.push({kind,total,done:0,...fields});
 cells(s,props,(type,j)=>{
  const def=OBSTACLES[type];
  s.obstacles[j]={type,hp:def.hp,goal:true,...(type==='receipt'?{color:0}:{})};
  if(def.solid)s.tiles[j]=null;
 });
 if(props)goal('obstacles',s.obstacles.filter(o=>o?.goal).length);
 // A seed changes the distribution of colors, never the wording of a case.
 for(const spec of collection.split(' ').filter(Boolean)){
  const [c,total]=spec.split(':').map(Number);
  goal('color',total,{c});
 }
 cells(s,powers,(type,j)=>{s.tiles[j].p=type});
 if(loop){
  s.moves=s.initialMoves=moves+4;
  const options=['plane','row','bomb','col','kite','stamp','crane','fan'];
  const places=s.tiles.flatMap((t,j)=>t&&!t.p&&!t.cargo&&!s.obstacles[j]?[j]:[]);
  const choose=((seed>>>5)+loop)%places.length;
  s.tiles[places[choose]].p=options[(loop+i)%options.length];
  for(const g of s.goals)if(g.kind==='color')g.total+=loop%4;
 }
 return s;
}
