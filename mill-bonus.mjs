// Mill floats, the bonus cases for chapters 501–600. Ten jobs about water, pulp and
// second looks, all inside the central 3×3. Jobs, die cuts, targets and starter powers
// rotate at different speeds so no two neighbors feel alike.
export const millCards=[
 ['First Splash','The belt carries the pieces along like a stream. Burst both bubbles on the way.','current','plane43 stamp44 row45','bubble34 bubble54'],
 ['Wet Floor','Two hits for each puddle of slime. The wind will help, in its own time.','wind','bomb43 kite44 col45','slime34 slime54'],
 ['Felt Room','Cut the stitches and peel both tapes off the felt.','seams','crane43 row44 fan45','tape34 tape54'],
 ['Good Yes','Each contract only takes a direct hit. Mean it.','first','stamp43 col45 plane54','contract33 contract35'],
 ['Soup Order','Spread the green repair to every table, and clear both memos for more moves.','restore','kite43 bomb44 crane45','memo34 memo54'],
 ['Ration Box','Hit each box from its left or its right. There is something nice behind it.','portals','row43 plane44 row45','archivebox34 archivebox54'],
 ['Red Pencil','Fire a power at each foil seal. Nothing smaller will change its mind.','current','crane43 bomb44 plane45','foil34 foil54'],
 ['Night Watch','Put out both blackouts before the dark gets ideas.','wind','fan43 stamp44 bomb45','blackout34 blackout54'],
 ['Leaky Bucket','Two crates, one seam and a great deal of water. Match beside the crates.','seams','col43 kite44 stamp45','crate34 crate54'],
 ['Clean Sheet','Two hits lift each laminate. Keep the green repair moving underneath.','restore','plane43 col44 kite45','laminate34 laminate54']
];
export const millShapes=[
 'bridge mouse-pad notice-board cloud-drive spool',
 'bookworm outbox heartfold abacus podium',
 'cliffs coat-rack time-badge folio lunch-pail',
 'double-page left-sock card-index binding-press modem',
 'cash-register blotter cuff-link crown water-cooler',
 'inbox necktie alarm-clock paper-bug tall-stacks',
 'butterfold director-seal rubber-stamp bean-bag board-bell',
 'punch-card hour-hand file-folder dust-jacket abacus',
 'accordion podium mittens bridge cloakroom',
 'heartfold credit-slip outbox coin-purse time-badge',
 'tax-bracket folio notice-board lunch-pail cliffs',
 'return-chute blotter binding-press chair-back spool',
 'card-index cloud-drive double-page paper-gavel bookworm',
 'water-cooler abacus cash-register coat-rack left-sock',
 'hourglass-stand inbox rubber-stamp mittens crown',
 'file-folder alarm-clock mouse-pad lost-mitten bean-bag',
 'paper-bug cuff-link power-plug punch-card podium',
 'board-table tall-stacks bridge director-seal modem',
 'time-badge red-carpet accordion dust-jacket heartfold',
 'bank-vault outbox folio abacus double-page'
].map(row=>row.split(' '));
