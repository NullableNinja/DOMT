// Flying drafts, the bonus cases for chapters 601–700. Ten jobs that hold for about
// twelve moves: every one has two layers or two parts, all inside the central 3×3.
// Jobs, die cuts, targets and starter powers rotate at different speeds.
export const draftCards=[
 ['Wet Paint','Two hits for each ink spill. Mind the brush.','current','stamp43 plane44 col45','ink34 ink54'],
 ['Spare Stairs','Hit both boxes from the left or the right. There is a stair in each.','portals','row43 kite44 plane45','archivebox34 archivebox54'],
 ['Lamp Oil','Put out both blackouts, so that the lamp has something to do.','wind','fan43 bomb44 stamp45','blackout34 blackout54'],
 ['Sunday Best','Two hits lift each laminate. The drafts like to look nice.','seams','crane43 plane44 row45','laminate34 laminate54'],
 ['Spoon Room','Spread the green repair right across the gallery. Both memos pay in moves.','restore','kite43 stamp44 bomb45','memo34 memo54'],
 ['Wrong Floor','Send both orders back with a direct hit.','portals','stamp43 row44 crane45','contract33 contract35'],
 ['Sea Spray','Two hits for each puddle. The current is on your side, mostly.','current','bomb43 plane44 kite45','slime34 slime54'],
 ['Old Tape','Peel both tapes, and the last draft can go and stretch its legs.','wind','fan43 col44 crane45','tape34 tape54'],
 ['Private Drawer','Only a power can open a foil seal. Knock first, out of politeness.','seams','plane43 bomb44 stamp45','foil34 foil54'],
 ['Tea Crates','Match beside both crates, and keep the green repair moving.','restore','row43 crane44 col45','crate34 crate54']
];
export const draftShapes=[
 'hourglass-stand bridge inbox cloud-drive mittens',
 'abacus heartfold spool outbox podium',
 'card-index cliffs bookworm time-badge folio',
 'necktie double-page lunch-pail binding-press alarm-clock',
 'crown blotter mouse-pad water-cooler cuff-link',
 'paper-bug accordion cash-register left-sock notice-board',
 'bean-bag butterfold rubber-stamp modem director-seal',
 'dust-jacket hour-hand spool punch-card file-folder',
 'cloakroom bridge coin-purse podium abacus',
 'outbox time-badge heartfold mittens credit-slip',
 'folio cliffs tax-bracket lunch-pail card-index',
 'binding-press spool return-chute bookworm chair-back',
 'paper-gavel cash-register cloud-drive blotter double-page',
 'left-sock inbox coat-rack crown water-cooler',
 'rubber-stamp hourglass-stand alarm-clock bridge mouse-pad',
 'lost-mitten punch-card bean-bag file-folder paper-bug',
 'podium tall-stacks power-plug cuff-link director-seal',
 'dust-jacket heartfold modem board-table red-carpet',
 'abacus accordion bank-vault time-badge outbox',
 'mittens folio double-page heartfold cliffs'
].map(row=>row.split(' '));
