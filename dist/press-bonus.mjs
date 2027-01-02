// Print Shop proofs, the bonus cases for chapters 301–400. Ten jobs around the
// press, all inside the central 3×3. Jobs, die cuts, targets and starter powers
// rotate at different speeds so no two neighbors feel alike.
export const pressCards=[
 ['Front Page','The wind turns as you go. Keep a power for each foil seal.','wind','plane43 bomb44 crane45','foil34 foil54'],
 ['Proof Sheet','Each carbon sheet prints new pieces around itself when you match on it.','portals','col43 kite44 row45','carbon34 carbon54'],
 ['Ink Well','Spread the green repair, and clear both memos for extra moves.','restore','bomb43 stamp44 plane45','memo34 memo54'],
 ['Type Tray','Cut the stitches. Match beside each crate to get at the pieces behind it.','seams','row43 fan44 crane45','crate34 crate54'],
 ['Masthead','Two bubbles, one tool parcel. Pop a bubble beside the parcel to unwrap it.','first','kite43 row45 bomb54','bubble33 cache34 bubble35'],
 ['Small Ad','Match beside each letter twice, or fire a power at it.','current','fan43 bomb44 col45','envelope34 envelope54'],
 ['Crossword','Both receipts want flames. Collecting seven pays them off together.','portals','stamp43 prism44 plane45','receipt34 receipt54'],
 ['Late Edition','Stop both clocks before they gain another layer.','wind','crane43 stamp44 row45','clock34 clock54'],
 ['Column Inch','Match beside a mailbox to send a rocket along its row.','seams','plane43 bomb44 kite45','mailbox34 mailbox54'],
 ['Corrections','Peel off both tapes while the green repair spreads. Collect the marked pieces too.','restore','crane43 col44 bomb45','tape34 tape54']
];
export const pressShapes=[
 'notice-board cuff-link outbox double-page bridge',
 'abacus time-badge cloud-drive coat-rack inbox',
 'folio card-index blotter podium left-sock',
 'bookworm lunch-pail heartfold rubber-stamp cliffs',
 'binding-press spool water-cooler necktie crown',
 'paper-bug bean-bag credit-slip director-seal alarm-clock',
 'file-folder tall-stacks accordion cash-register mittens',
 'cliffs dust-jacket board-bell punch-card coin-purse',
 'modem inbox bridge tax-bracket lunch-pail',
 'board-table abacus hour-hand double-page cloakroom',
 'podium time-badge notice-board spool return-chute',
 'heartfold blotter outbox binding-press chair-back',
 'mouse-pad card-index rubber-stamp cloud-drive butterfold',
 'coat-rack bean-bag folio water-cooler cash-register',
 'director-seal left-sock file-folder bookworm abacus',
 'credit-slip mittens tall-stacks hourglass-stand cuff-link',
 'punch-card crown inbox paper-gavel dust-jacket',
 'accordion bridge alarm-clock coin-purse power-plug',
 'lost-mitten cliffs time-badge red-carpet card-index',
 'outbox double-page lunch-pail heartfold bank-vault'
].map(row=>row.split(' '));
