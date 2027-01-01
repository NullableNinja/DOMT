# Boss art agenda

Check a boss off when both master PNGs are published and pass the frame checks. Art approval and in-game integration are separate. The order below is the drawing order. Use the sprite ID in `bossFor(s).sprite` to pick the art. The practice route opens the first encounter for each sprite.

**4 of 19 pairs checked. The Sock Collector is next.** See the [Claude handoff](boss-sprites-claude.md) for the frame order and integration checks.

## Production checklist

- [x] **Redline** · ID 24 · `#test/boss-30` · Slash with a giant red pencil. [Combat](../art-source/boss-redline.png) · [Portraits](../art-source/boss-redline-portraits.png)
- [x] **Emberfold** · ID 1 · `#test/boss-10` · Fan wings and throw folded paper embers. [Combat](../art-source/boss-emberfold.png) · [Portraits](../art-source/boss-emberfold-portraits.png)
- [x] **Boximus** · ID 2 · `#test/boss-20` · Hurl a crate. [Combat](../art-source/boss-boximus.png) · [Portraits](../art-source/boss-boximus-portraits.png)
- [x] **Nibble** · ID 4 · `#test/boss-40` · Lunge to bite with glue on the teeth. [Combat](../art-source/boss-nibble.png) · [Portraits](../art-source/boss-nibble-portraits.png)
- [ ] **The Sock Collector** · ID 6 · `#test/boss-50` · Whip ribbons and socks. Use `boss-sock` as the filename stem.
- [ ] **Pearl** · ID 7 · `#test/boss-70` · Fling coins and crates with calculator in paw. Use `boss-pearl` as the filename stem.
- [ ] **Abacus** · ID 8 · `#test/boss-80` · Splash ink from a giant numeral one. Use `boss-abacus` as the filename stem.
- [ ] **The Auditor** · ID 9 · `#test/boss-100` · Slam a wax seal. Use `boss-auditor` as the filename stem.
- [ ] **Pep** · ID 10 · `#test/boss-110` · Blow a storm of bubbles. Use `boss-pep` as the filename stem.
- [ ] **Stampede** · ID 19 · `#test/boss-130` · Charge and stamp ink. Use `boss-stampede` as the filename stem.
- [ ] **Memo** · ID 20 · `#test/boss-140` · Throw sticky letters. Use `boss-memo` as the filename stem.
- [ ] **Karen** · ID 12 · `#test/boss-150` · Point and yell as ribbons fly. Use `boss-karen` as the filename stem.
- [ ] **Dusty** · ID 14 · `#test/boss-170` · Beat wings to scatter archive boxes and dust. Use `boss-dusty` as the filename stem.
- [ ] **Professor Hoot** · ID 3 · `#test/boss-180` · Flick ink from a quill. Use `boss-hoot` as the filename stem.
- [ ] **The Shredder** · ID 15 · `#test/boss-200` · Open jaws and spray paper strips. Use `boss-shredder` as the filename stem.
- [ ] **Byte** · ID 16 · `#test/boss-210` · Snap tongue and whip blackout bars. Use `boss-byte` as the filename stem.
- [ ] **The Eternal Ticket** · ID 18 · `#test/boss-250` · Unroll like a whip. Use `boss-ticket` as the filename stem.
- [ ] **Stapleton** · ID 21 · `#test/boss-280` · Chomp and fire ink. Use `boss-stapleton` as the filename stem.
- [ ] **The CEO** · ID 23 · `#test/boss-300` · Sweep everything off a desk. Use `boss-ceo` as the filename stem.

## Before checking off each pair

1. Match the character from `dist/staff.webp` (IDs 0–15, 4 × 4), `dist/staff-b.webp` (IDs 16–23, 4 × 2), or `dist/redline.webp` (ID 24). Count row by row starting at zero in each atlas. Use the original character art for the palette, proportions, folds, outfit and lighting. Draw one boss at a time. Keep each silhouette readable at phone size. Leave out text, scenery, outlines and ground shadows.
2. Export `art-source/boss-<key>.png` and `art-source/boss-<key>-portraits.png`. Both files must be 1536 × 1024 transparent RGBA PNGs. Use three columns and two rows of 512 × 512 pixels.
3. Check all six cells on both light and dark backgrounds. Keep every visible pixel at least 24 px from each edge, including projectiles. Center each pose, keep a consistent character scale and place the feet or bust base 40 px above the bottom. A sitting defeat can be shorter.
4. Compare the six actions and expressions against the handoff. Link both files in the checklist, update the review status and run `node tools/check-boss-art.mjs` with ImageMagick installed. Verify both committed files. Keep the roster in this order.

The roster covers all 19 distinct boss sprites in the first 30 hearings after rival substitutions. Shared IDs include Hoot's alternate title, Abacus II, Pep 2.0 and Memo Express. Redline's first encounter replaces the original scheduled boss at case 30. The rescued employee can be a different character.
