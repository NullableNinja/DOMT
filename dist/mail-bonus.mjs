// The bonus stages of Employee Benefits and the Mail Room, as data. bonus.mjs lays them out.
import {cutouts} from './benefits-levels.mjs';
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
export const benefitsBonus={tag:'Picnic',cards:benefitsCards,shapes:cutouts.map(([name])=>name.toLowerCase().replaceAll(' ','-')),
 marks:['row','plane','kite','stamp','crane','bomb','prism','col','fan',0,1,2,3,4,5]};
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
export const mailBonus={tag:'Parcel',cards:mailCards,shapes:mailShapes,marks:['plane','stamp',4,'col','crane',2,'bomb','fan',0,'row','kite',5,'prism',3,1]};
