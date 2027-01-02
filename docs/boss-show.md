# The boss makes an entrance

Only a show. No rule, board, damage, move or save field is changed. The code is in `dist/boss-show.mjs` and `dist/boss-show.css`, the test is `boss-show-test.mjs`.

- **His card.** He leans over the edge, holds on, blinks and looks around, and the card sways on its strings. The card has his color and says what there is to beat. A phone held sideways has no room above the card, so there he leans over the level sign. How each of the 19 looks, hands and eyelids included, is one line in `LOOKS`.
- **The meeting.** Two puppets on sticks on a torn sheet, a "VS" stamp between them, gone after 1.3 seconds or at the first tap or key. For the 13 big bosses, and the first time each other boss turns up, on a first try only. 25 in the whole game. Calm mode shows one still picture for a second.
- **Redline has no meeting.** His first level opens with a scene in which he and Pip already face each other. One more screen would make the start longer.
- **What the meeting replaces.** On those 25 levels the card leaves out the boss's line, so there are about nine words less to read. He says the line when his first strike lands. On a retry it is back on the card.
- **Hits.** What is cleared flies up its own column as folded darts, all of a three, four or five and at most ten, turns in the gap above the board and comes at him from below, so that no paper flies over his health or his next strike. He is pushed away from where they came from. A hit that takes a twentieth of his health or more knocks papers off him, and the hat off Hoot, Memo and the CEO. The number and the health bar are those of `boss-hit.mjs`, no later than before.
- **Half health and the last hit** use the angry and the beaten picture he already had.
- **He talks** above his health bar, or under his card when the phone is sideways, never over a piece. At 568 x 320 the bubble covers the line with his next strike for a moment: at his first strike and every third one. A blocked mark gets a scribble over his head.
- **"Not again on a retry"** comes from the count of losses the save already has, and from memory while the game is open. Whoever restarts without losing and also reloads the page sees the meeting once more.

Speed, on a processor slowed down four times, without a graphics card: the meeting runs at 57 to 59 frames a second and drops none. Before the last changes to the paths of the darts, sixteen moves of two fights took as long as before, 21.8 against 22.0 seconds, with 90 slow frames against 98.
