// Twenty-four seasons, one a month from February 2027. After the last one they come round again.
// A season is only a name, a look and a small story on top of the weekly stories. Everything here
// is data: seasons.mjs has the rules and season-ui.mjs draws it. The order is the calendar, so a
// season can be improved in place but never moved, added in the middle or taken out.
//
// pages: four short pages, one for each weekly story finished. A line starts with who says it: R for
//   Redline, P for Pip, N for the narrator. Every story stands alone and gives nothing away about
//   the main one. Weather stays indoors or works in both halves of the world.
// ps: one more line, for when the season comes round again.
// keep: the keepsake's name and note. fits: weekly stories that suit it, for planning the weeks.
// look: light is laid over the map by multiplying, so it must stay pale. sign is behind white
//   words and has to be dark. fall is how the scraps move: down, up or across.
// shape: cut paper on a 32 x 32 sheet, as [path, fill] or [path, color, width].
export const START=2027*12+1;
const S=(id,name,hook,look,keep,fits,shape,pages,ps)=>({id,name,hook,look:{light:look[0],sign:look[1],edge:look[2],sky:look[3],fall:look[4]},keep:{name:keep[0],note:keep[1]},fits,shape,pages,ps});
export const SEASONS=[
/* ---- February 2027 to January 2028 ---- */
S('love','Undelivered Love','A valentine from 1987 is finally out for delivery.',
 ['#ffc4d2','#a3265a','#6b1039','#431029','down'],['Stitched paper heart','It took the long way round. It got there.'],['note','snail','glove','sandwich'],
 [['M3 8h26v18H3z','#fff6e2'],['M3 26l10-10h6l10 10z','#f3dcbc'],['M3 8h26L16 19z','#ffb3c6'],['M16 22c-7-4.500-4.500-9-.1-6.200 4.600-2.800 7.100 1.700.1 6.200z','#d8344f']],[
 ['N:The mail room finds a valentine behind a radiator. The postmark says 1987.','R:It is addressed to “the one by the window.” That is not an address. That is a view.','P:Who sat by the window in 1987?','R:Everybody has moved desks since. So have the desks.'],
 ['N:Pip carries it to every window in the building. There are sixty-one.','P:The plant by window nine says it isn’t for her.','R:Plants cannot receive mail. I looked it up.','P:At window forty there’s an old photo. Two people, sharing one pair of gloves.'],
 ['R:I know that glove. It is in Lost Property, shelf two.','N:Inside is a name, in very small stitches. Odette, Accounts.','P:She still works here! She’s on the ground floor now.','R:The ground floor has no windows. We will bring the photo.'],
 ['N:Odette reads the card twice. Then she laughs until she has to sit down.','P:What does it say?','N:It says “Lunch?”','R:It is very late for lunch. I have approved it anyway.','N:The sender still works in Paper Supplies. He kept the other glove.']],
 'N:Odette has sent one back. It says “Dinner?” It took eleven minutes to arrive.'),
S('luck','The Lucky Department','One clerk never gets a paper jam. Redline wants to know how.',
 ['#d3f2c0','#1f6b3c','#0d4223','#0f3320','down'],['Four-leaf paper clip','Holds four things at once. Mostly luck.'],['clip','button','cookie','bell'],
 [['M16 17q1 7 6 11','#1f6b3c',2.600],['M16 16C7 17 2 13 5 9s8-1 11 7z','#2f9960'],['M16 16C15 7 19 2 23 5s1 8-7 11z','#57c07a'],['M16 16C25 15 30 19 27 23s-8 1-11-7z','#2f9960'],['M16 16C17 25 13 30 9 27s-1-8 7-11z','#3fae69'],['M16 16C15 7 11 2 8 4s0 9 8 12z','#57c07a']],[
 ['R:Every copier in this building jams. I have a chart. It is a sad chart.','N:There is one exception. Juniper, second floor. Nothing has ever jammed for her.','P:Maybe she’s just lucky.','R:Then I want it written down as a procedure.'],
 ['N:Step one of the procedure is to wear Juniper’s green cardigan.','R:I have worn it for an hour. I have jammed two copiers and a drawer.','P:Step two’s her penny. Step three’s the clover in her mug.','R:That was parsley. I have eaten the evidence.'],
 ['P:I watched her all morning. She does something before she presses the button!','R:A secret code. I knew it.','P:She straightens the paper. She pats the copier. Then she says “Whenever you’re ready.”','N:Nobody else has ever said that to a copier.'],
 ['N:Redline shuts the door and stands in front of the worst copier in the building.','R:Whenever you are ready.','N:One clean page slides out. Then a warm one, with a smiley nobody printed.','R:The procedure has one step. Be nice to it. Page two is blank on purpose.']],
 'N:Every hundredth copy comes out with a smiley now. Redline files them under L, for luck.'),
S('drip','Water Damage','The ceiling leaks. The leak has lovely handwriting.',
 ['#bcd9f2','#245a87','#123754','#122c44','down'],['Umbrella for a mug','Keeps the rain out of the tea.'],['umbrella','duck','teabag','mug'],
 [['M16 2Q27 16 25 22a9 8 0 0 1-18 0Q5 16 16 2z','#4f9fdb'],['M16 2Q17 18 16 30A9 8 0 0 1 7 22Q5 16 16 2z','#8fd0f7'],['M11 21q.5 4 4 5','#e8f8ff',2]],[
 ['N:There is a drip over desk fourteen. By morning it has filled in a form.','R:All of it. In ink. It even signed the box nobody signs.','P:What did it sign?','R:“Drip.” The handwriting is better than mine. I am not upset. I am damp.'],
 ['R:I have given it the backlog. Nine hundred forms. Let us see how it likes that.','N:It likes that very much. By Friday the tray is empty, and slightly wrinkled.','P:Under “Any other comments” it always puts the same word.','R:“Hello.” Nine hundred times.'],
 ['P:I followed the pipes! They go up to an old rain barrel with a face painted on.','R:That was for a roof party. It was before my time.','N:The paint is nearly gone. On the lid it says “Back soon!” Nobody was.','P:It’s been sending notes down to us ever since.'],
 ['N:The leak is not repaired. It gets a small copper pipe, a clean cup and a desk by the stairs.','R:It also has a chair. It does not use the chair.','N:Under “Any other comments” there is something new. “Good morning, everyone.”','R:Good morning, Drip. You are one minute early.']],
 'N:Drip has an assistant now. It is a smaller drip. Its letters are still a bit wobbly.'),
S('beans','The Stairwell Garden','Something green is climbing the back stairs, one step at a time.',
 ['#e3f0b4','#55701d','#31430d','#26330f','up'],['Bean in a hard hat','Safety is for everyone.'],['leaf','acorn','spoon','snail'],
 [['M16 30Q13 20 17 12','#4b7a24',2.800],['M17 15Q4 16 3 4q12-1 14 11z','#6fae3c'],['M17 15Q9 8 3 4q12-1 14 11z','#9bd35c'],['M16 21q12 2 14-9-11-2-14 9z','#5a9431'],['M16 21q7-6 14-9-11-2-14 9z','#86c04b']],[
 ['N:On Monday there is a bean plant on step one. On Tuesday it is on step two.','R:It has no pass for the second step.','P:It’s holding the handrail!','R:At least somebody does. Leave it. I want to see where it thinks it is going.'],
 ['P:People keep leaving it things. A cup of water. A bamboo stick. A tiny hard hat.','R:Who gives a hard hat to a plant?','N:Nobody answers. There is a small, hat-shaped gap on Redline’s own pegboard.','R:Safety is for everyone.'],
 ['N:By the third floor there are tomatoes, mint and one confused pineapple.','P:People take the stairs just to look! The elevator’s lonely.','R:Two departments met on the landing. In nine years, each had thought the other was a rumor.'],
 ['N:The bean has climbed a hundred and twelve steps, to a window nobody opens.','R:It is stuck. The window, not the bean. Everybody push.','N:The whole stairwell fills with fresh air and the smell of mint.','P:That’s where it was going. It wanted to show us the view.']],
 'N:The elevator has a fern now. It was only fair.'),
S('away','Out of Office','An automatic reply has started answering for itself.',
 ['#ffe7a3','#8f5108','#5c3203','#3f2a10','up'],['Jar of beach','Lid off for a small vacation.'],['duck','pin','hat','milk'],
 [['M16 1v5M16 26v5M1 16h5M26 16h5M5 5l4 4M23 23l4 4M27 5l-4 4M9 23l-4 4','#f0902a',3],['M8 8h16v16H8z','#ffc531'],['M8 8h16L8 24z','#ffe27a'],['M12.500 14v.1M19.500 14v.1','#7a3c08',2.600],['M12.500 18.500q3.500 3 7 0','#7a3c08',1.800]],[
 ['N:Marguerite from Payroll is on vacation. Her automatic reply is not.','R:It says “I am away until Monday.” A minute later it says “It is lovely here.”','P:Is that her?','R:It is her computer. It has never been anywhere. It has never been off the desk.'],
 ['R:I wrote back “Please return to work.” It sent me a picture of a beach.','P:It drew that itself! The sun’s got four corners.','N:By noon it has written to the whole building. Everybody is invited.','R:It says to bring a towel. I own a large napkin.'],
 ['P:Now it’s asking what sand feels like.','N:People write in. Warm sugar. A carpet that tickles. Something in your lunch.','R:I told it about the sea. I may have gone on a bit.','P:You wrote four pages!'],
 ['N:On Friday Marguerite is back, with a jar. She puts it by the computer and takes off the lid.','P:She brought it some beach.','N:The screen thinks for a long time. “I am back in the office. I had a wonderful time.”','R:So did I. I am putting it down as work.']],
 'N:It has asked for mountains this time. Somebody from Accounts is bringing a rock.'),
S('scoop','The Freezer Committee','Forty people have to agree on one ice cream.',
 ['#ffd9cf','#a8403f','#6e2022','#431a20','down'],['Tub of beige','It is vanilla with a little courage.'],['spoon','cookie','sandwich','milk'],
 [['M9 15h14l-7 16z','#d9954a'],['M9 15h7v16z','#f0b96e'],['M7 15a9 9 0 0 1 18 0q-2 3-4.500 0-2.200 3-4.500 0-2.200 3-4.500 0Q9 18 7 15z','#ff9fb0'],['M7 15a9 9 0 0 1 9-9v9q-2.200 3-4.500 0Q9 18 7 15z','#ffc8d0'],['M16 2a3 3 0 1 1 0 6 3 3 0 0 1 0-6z','#d8343c']],[
 ['N:The canteen can afford one flavor of ice cream, so there is a meeting.','R:Forty people. Forty flavors. One of them is “beige.”','P:I like beige.','R:We will vote until everybody agrees. I have canceled the afternoon.'],
 ['N:Round one ends in a forty-way tie. So does round two.','R:Somebody has voted for soup.','P:That was the new one, in the corner. They haven’t said a word yet.','N:The new one is looking at the table. It is a very long table.'],
 ['P:I asked about the soup. It’s their grandma’s. It’s cold and sweet, with melon!','R:Cold. Sweet. That is ice cream with better manners.','N:Somebody remembers a plum ice from home. Somebody else, red beans.','N:Nobody is voting now. Everybody is listening.'],
 ['N:In the end there are forty small tubs, with a name on the lid and a story on the back.','R:It costs the same. I did the sums. Then I ate the sums.','P:Which one’s yours?','R:Beige. It is vanilla with a little courage.']],
 'N:There is a tub forty-one now. It is soup. It has its own spoon and its own fans.'),
S('camp','Camp Carpet','The bus never came, so the tents went up on the third floor.',
 ['#e6dfb0','#6b5314','#423207','#1c2a1c','up'],['Folder campfire','Gives off no heat and very little smoke.'],['bulb','sock','candle','band'],
 [['M16 5L3 27h26z','#c9813a'],['M16 5L3 27h13z','#f0b45c'],['M16 13l-5 14h10z','#5a3314'],['M16 13l-5 14h3z','#ffe0a0'],['M16 5l-2-3M16 5l2-3','#7a4a12',2]],[
 ['N:The bus to the campsite does not come. Nobody wants to unpack.','R:The third floor has a carpet. It is green. It is practically a field.','P:There’s a waterfall, too, if you leave the tap on.','R:Do not leave the tap on. Fine. A small waterfall.'],
 ['N:By seven there are eleven tents between the desks.','R:I have built a campfire out of orange folders. It gives off no heat and very little smoke.','P:We toasted marshmallows on the laminator!','R:They are flat now. And waterproof.'],
 ['P:What’s that noise?','R:That is an owl.','N:It is the fax machine. It hoots when it is lonely. Somebody goes over to sit with it.','P:And somebody’s scared of the dark. I won’t say who. It’s me.','R:I have brought a lamp. For paperwork. It may stay on all night.'],
 ['N:The big lights go off. A hundred tiny green ones come on. Every charger, every sleeping screen.','P:Stars!','R:That one is the coffee machine. That one is the fire door. Wish on that one. It is very reliable.','N:Nobody misses the bus.']],
 'N:The fax machine has its own sleeping bag now. It does not hoot anymore.'),
S('class','The Beginners’ Class','Redline is learning something new. He is not the best in the class.',
 ['#e9dcff','#5d3f9e','#382264','#291b45','across'],['Leaning crane','It looks as if it is about to say something.'],['note','pencil','hat','key'],
 [['M21 18L31 6l-6 15z','#9a80dc'],['M11 20L3 6l11 13z','#b9a4ea'],['M3 6l-2.500 6.500L6 11z','#7d5fc9'],['M7 18h19l-8.500 9z','#cdbbf4'],['M17.500 27L26 18h-9z','#9a80dc'],['M12 19L18 2l5 17z','#ece3ff'],['M18 2l5 17h-5z','#b9a4ea']],[
 ['N:There is an evening class in room six. Paper folding, for beginners.','R:I am only here to inspect the chairs.','P:You’ve brought an apple.','R:The chairs may be hungry. Sit down. We are blocking the door.'],
 ['N:The teacher folds a crane. Pip folds a crane. Everybody folds a crane.','R:I have folded a rectangle.','P:That’s how it was when you got it.','R:Yes. I have kept it in excellent condition.'],
 ['N:In week two he makes a boat that was meant to be a hat.','R:I am good at things. I am known for it.','P:You’re good at things you’ve done a thousand times. You’ve done this three times!','R:Then I have nine hundred and ninety-seven to go. Pass the paper.'],
 ['N:On the last evening he leaves something small on the teacher’s desk.','R:It is a crane. It leans.','N:She puts it in the window, next to hers.','R:She has seen a thousand good ones, and she kept mine. I need a moment with the chairs.']],
 'N:Redline teaches the second class now. Lesson one is rectangles.'),
S('ghost','The Ghost in Accounts','Somebody is working nights. Nobody has ever seen them.',
 ['#ffd3a1','#9a4308','#612703','#2c1b3d','up'],['Pen that writes alone','It means well. It crosses out the “boo.”'],['candle','pencil','bulb','cookie'],
 [['M6 28V14a10 11 0 0 1 20 0v14l-3.500-3-3 3-3.500-3-3.500 3-3-3z','#fff8ea'],['M16 3a10 11 0 0 1 10 11v14l-3.500-3-3 3-3.500-3z','#e3d6ee'],['M12.500 13v2.500M19.500 13v2.500','#3a2848',3],['M14 20q2 1.800 4 0','#3a2848',1.800]],[
 ['N:At midnight the lights go on in Accounts. A pen is writing. Nobody is holding it.','R:A ghost. Without a badge.','P:Are you scared?','R:I am holding your paw for your sake.'],
 ['P:It’s doing sums. They’re all correct!','R:It found four coins we lost last year. It has also underlined my spelling.','N:In the margin is the word “boo.” It is crossed out. Under it is the word “sorry.”','P:I think it’s shy.'],
 ['N:They leave it a note. “Would you like some company?” The answer comes in very thin ink.','P:“I do not want to frighten anyone. People usually leave.”','R:People usually leave at five. It is not personal. That is just when the door is open.'],
 ['N:So one night all of Accounts stays late, with lanterns and a pumpkin cake.','R:We have saved you a chair. Please do not sit through it.','N:The pen lifts. It writes one line and does not cross it out.','P:“Best night in two hundred years.”','R:Same time tomorrow, then. I will bring the cake.']],
 'N:There is a second ghost now, in Archives. They pass notes through the wall. Straight through.'),
S('thanks','The Thank-You Backlog','Eleven sacks of thank-you notes were written. Nobody ever sent them.',
 ['#f8d0b8','#8f3b22','#5b200f','#3d1d17','down'],['Tiny thank-you tray','Emptied every day at four.'],['note','snail','bell','mug'],
 [['M5 3l2 2 2.500-2L12 5l2-2 2 2 2-2 2 2 2.500-2L25 5l2-2v26l-2-2-2.500 2-2.500-2-2 2-2-2-2 2-2-2-2.500 2L7 27l-2 2z','#fff6e2'],['M9 8h14v16H9z','#d9653b'],['M9 8h14L9 24z','#f0906a'],['M16 10.500l1.700 3.600 3.900.4-2.900 2.700.8 3.900-3.500-2-3.500 2 .8-3.900-2.900-2.700 3.900-.4z','#ffe27a']],[
 ['N:Behind the stationery cupboard are eleven sacks of thank-you notes. None was ever sent.','R:The form for the postage was never signed.','P:Who was meant to sign it?','R:I would like to look at the ceiling for a while.'],
 ['R:Then we send them now. All of them. By hand.','N:“Thank you for the pen.” “Thank you for holding the door.” “Thank you for not mentioning my hair.”','P:Everyone’s reading! Nobody’s at their desk.','R:I see that. I am choosing to see it slowly.'],
 ['N:The last note has no name on it. “Thank you for staying until it was done, so I could go home.”','P:It’s years old. Who stayed late that day?','N:Pip looks it up. Only one lamp was on.','P:Redline. It’s yours.'],
 ['N:Redline reads it standing up. Then he reads it sitting down.','R:I thought nobody had noticed.','P:Somebody did. They just couldn’t find a stamp.','N:There is a tray by the door now. It says “Thank you.” It is emptied every day at four.','R:The postage is free. I signed the form.']],
 'N:The tray needed a bigger tray. Redline has thanked it.'),
S('gift','Gift Wrapping, Room Twelve','One present is left over. Nobody knows who it is for.',
 ['#c6ecdd','#0d6a5b','#054338','#0c3330','down'],['The empty present','It was not empty by the time it arrived.'],['cookie','bell','candle','hat'],
 [['M4 13h24v16H4z','#1f9c85'],['M4 13h12v16H4z','#39c2a6'],['M2 9h28v6H2z','#17806d'],['M2 9h14v6H2z','#2dae95'],['M13.500 9h5v20h-5z','#ffd23f'],['M16 9Q6 9 7 4t9 5zM16 9q10 0 9-5t-9 5z','#ffb02e']],[
 ['N:Room twelve wraps presents for the whole building. Today there is one left over.','R:No name. No card. Excellent corners.','P:Shake it!','R:We do not shake evidence. I shook it a little. It went “thup.”'],
 ['N:They take it from door to door.','P:It isn’t the night cleaner’s. It isn’t the twins’ in Filing.','R:They all say the same. “Oh, I do hope you find out.”','P:And then they give us a cookie for it! It’s got nine cookies.'],
 ['N:By Thursday the present has its own chair, a paper crown and a small pile of cards.','R:People visit it at lunch. They tell it things.','P:Somebody sang to it.','R:It was a short song. I only know the one.'],
 ['N:Everybody is there when they open it. There is nothing inside but a note.','P:“I had paper left, and nobody to wrap for. I hope it finds someone.”','N:They look around. The room is full of people, cards and cookies.','R:It was empty when it set out. It was not empty when it arrived.']],
 'N:There is a box every year now. Nobody asks who it is for.'),
S('calendar','Last Year’s Calendar','The old calendar will not come off the wall.',
 ['#cfe3fb','#2f4f93','#1a2f5e','#16213f','down'],['One ordinary square','Would do again.'],['clip','pin','key','mug'],
 [['M4 6h24v23H4z','#fffaf0'],['M28 21v8H20z','#c9b68f'],['M4 6h24v7H4z','#d8343c'],['M4 6h12v7H4z','#ff6a60'],['M10 3v6M22 3v6','#4a5670',2.600],['M9 18h3M15 18h3M21 18h2M9 23h3M15 23h3','#8a95a8',2.400]],[
 ['N:It is a new year. The old calendar will not come off the wall.','R:I have pulled it. I have asked it. I have shown it the new one, which was a mistake.','P:It’s holding on with both nails.','R:It says it is not finished.'],
 ['P:There’s one square left, at the very bottom. It’s empty.','N:The others are full. Meetings. Birthdays. “Bring cake.” “Cake was late.” “Cake was worth it.”','P:What happened on the last day?','R:Nothing. We were all just here.'],
 ['N:They ask around. It turns out that a good deal happened.','P:The copier worked! The guard lent everybody his coat, one at a time.','R:I laughed at lunch. I had not planned to. There are witnesses.'],
 ['N:Pip writes very small. It all fits. “An ordinary day. Would do again.” Everybody signs.','N:The calendar lets go of the wall, all by itself, and lands quite softly.','P:Where does it go now?','R:On the shelf, with the others. You keep a year where you can reach it.']],
 'N:The new calendar has started to fill in its own squares. It likes Tuesdays.'),
/* ---- February 2028 to January 2029 ---- */
S('spare','The Spare Day','There is an extra day in the bottom drawer. It is still in its box.',
 ['#ffd6e6','#93336f','#5d1a45','#3a1534','up'],['Box for one day','It hums a little.'],['key','candle','milk','teabag'],
 [['M4 12l12-5 12 5v13l-12 5-12-5z','#c98f4e'],['M4 12l12 5v13l-12-5z','#f0c07c'],['M4 12l12-5 12 5-12 5z','#fff2c4'],['M16 12V2M10.500 11L7 4M21.500 11L25 4','#ffb02e',2.400]],[
 ['N:There is a box in the bottom drawer. The label says “One day. Spare.”','R:It is a whole day. Unused. Somebody has been saving it.','P:What’s it for?','R:Emergencies, I expect. It is not on any calendar I own.'],
 ['N:Everybody has a plan for it. Accounts would like a second Friday. The canteen wants a nap.','R:I would use it to catch up.','P:On what?','R:I have a list of everything I have not done. It is a scroll. It has handles.'],
 ['P:Nobody can agree, so the box just sits there and hums.','N:Then a small note comes up from the mail room. “Could Bertram have it? He missed his birthday. He was carrying parcels.”','R:That is not on my list.','P:No. It’s better than your list.'],
 ['P:Bertram got a cake, a nap and the whole crossword!','R:And everybody else had the day as well. It does not run out when you share it.','N:That evening Redline folds up the box and puts it back in the drawer.','R:In case somebody else misses one.']],
 'N:The box was humming again this morning. It is nice to know that it is there.'),
S('hour','The Missing Hour','An hour has gone from the clock on the stairs.',
 ['#c9ecee','#1c6470','#0c3d46','#12313a','across'],['Deck chair for an hour','Sit down. It will not take long.'],['snail','bulb','teabag','sock'],
 [['M16 3a13 13 0 1 1 0 26 13 13 0 0 1 0-26z','#2b8c9b'],['M16 6a10 10 0 1 1 0 20 10 10 0 0 1 0-20z','#fffaf0'],['M16 6a10 10 0 0 0-7 17L23 9a10 10 0 0 0-7-3z','#ffffff'],['M16 10v6l4.500 3','#2e1d2f',2.600]],[
 ['N:At two o’clock it was two o’clock. A moment later it was three.','R:An hour is missing. I had plans for that hour. I was going to be early.','P:Maybe it slipped out.','R:Check Lost Property. Check the sofa. Hours get into sofas.'],
 ['P:The night guard saw it go by! It was carrying a small suitcase.','R:Did it say anything?','N:It said it was tired. People are always trying to save it, spend it or kill it.','R:I have done all three. I have done them before lunch.'],
 ['N:They find the hour on the roof, in a deck chair, looking at the lights.','P:It isn’t doing anything.','R:Then it is being wasted.','P:Sit down a minute.','N:Redline sits down a minute. Then another. At first he counts them.'],
 ['N:They stay for exactly an hour. Nobody can say where it went.','R:That was the best one this week, and I have nothing to show for it.','P:That’s how you can tell.','N:The hour picks up its suitcase and comes home. Now there is a note on the clock. “Back at three. Or a little after.”']],
 'N:The hour still goes up to the roof on Thursdays. It has bought a second chair.'),
S('prank','Office of Harmless Pranks','There is a new department. Its door is painted on.',
 ['#f9e6a0','#7b4a9c','#4c2864','#33203f','across'],['Stapler with a mustache','Very convincing. Nobody knew him.'],['band','duck','hat','button'],
 [['M16 15q-3-5-7.500-3T4 17q-2 1.500-3.500 0Q2 25 9 23.500q6-1 7-5.500 1 4.500 7 5.500 7 1.500 8.500-6.500-1.500 1.500-3.500 0-.5-3-4.500-5T16 15z','#3c2a4d'],['M16 15q-3-5-7.500-3T4 17q5-4 12 1z','#7d5f96']],[
 ['N:There is a new door on the fourth floor. It says “Office of Harmless Pranks.”','R:I have knocked. I have pushed. I have sent it a letter.','P:It’s painted on.','R:I know that now. I have a flat nose and a good deal of respect.'],
 ['N:All week, small things happen. Every stapler is wearing a mustache.','P:The elevator says “Ooh, third floor!” And my chair told me I’m doing well!','R:Mine says “honk.” I have sat down eleven times, to be sure.'],
 ['R:I have struck back. I have moved every desk one inch to the left.','P:Redline, that’s a prank.','R:It is not. It is a measured response. I used a ruler.','N:In the morning he finds an envelope. It holds a mustache and an application form.'],
 ['N:He fills it in, of course. Under “Reason for applying” he writes “Honk.”','P:The painted door’s open!','N:Behind it is a broom closet. Seven people from seven departments are trying not to laugh.','R:I have an idea. It involves custard, and nobody getting any on them.','N:They move up to make room.']],
 'N:The door is on the fifth floor this time. Somebody has painted a window, too. It has a nice view.'),
S('grownup','Bring Your Grown-Up to Work','Everybody may bring whoever raised them. The form has given up.',
 ['#ffdcc0','#9c3f57','#652035','#3c1b28','down'],['Photo on the steps','Somebody is combing somebody.'],['mug','cookie','button','umbrella'],
 [['M4 4h24v25H4z','#fffaf0'],['M7 7h18v15H7z','#8fd0f7'],['M12 11.500a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM7 22q0-5 5-5t5 5z','#a8405c'],['M20 14.500a2.200 2.200 0 1 1 0 4.400 2.200 2.200 0 0 1 0-4.400zM16.500 22q0-3.500 3.500-3.500t3.500 3.500z','#f0a024']],[
 ['N:Today everybody brings their grown-up to work. There are mothers, uncles and one very proud neighbor.','R:There are too many kinds. The form has two boxes.','P:What do we do?','R:We get a better form. I have drawn one box. It says “Who looked after you?”'],
 ['N:They want to see everything. Somebody’s grandfather claps for the copier.','P:Two dads took a photo of a filing cabinet!','R:Somebody’s auntie has straightened my tie. I have asked her not to leave.'],
 ['P:Nobody came for the new clerk. He says it’s fine. He’s tidying the pencils very hard.','N:Pip tells the canteen. The canteen tells the stairs.','N:By three o’clock eleven grown-ups have asked him whether he is eating enough.'],
 ['N:Then there is a photo on the front steps. It takes a while. Somebody keeps combing somebody.','P:Redline, where’s yours?','R:I sent a postcard. It is a long way.','N:A taxi stops. A very small old lady with very straight eyebrows gets out.','R:They are polished, Nana. Look. Both of them.']],
 'N:Nana has sent notes. The corridor should be swept toward the door. She is right.'),
S('color','Full Color','The black-and-white copier has started to copy in color.',
 ['#e6dcff','#6a3fa8','#40226d','#2b1d4a','up'],['Page in every color','It did not want to pick one.'],['pencil','umbrella','glove','note'],
 [['M5 3h17l5 5v21H5z','#fffaf0'],['M5 9h22v3.500H5z','#e8453c'],['M5 12.500h22V16H5z','#ff9a2e'],['M5 16h22v3.500H5z','#ffd23f'],['M5 19.500h22V23H5z','#3fae69'],['M5 23h22v3H5z','#3f95cf'],['M5 26h22v3H5z','#8a5fd0']],[
 ['N:The oldest copier in the building does black and white. It has never done anything else.','R:This morning it did a memo in pink.','P:It’s pretty!','R:It is about gutters. I have never seen gutters look so happy.'],
 ['N:The next page is orange. The one after that is a green nobody has a name for.','R:I have asked it to pick one.','P:Maybe it doesn’t want to pick one.','N:The copier prints every color at once. Then it waits, very quietly, to see what they will say.'],
 ['R:I have worked beside this machine for years. I thought it was gray.','P:Maybe it knew, and nobody asked.','N:People bring it things to copy. A drawing. A ticket. A photo of somebody they love.','N:It does each one more carefully than the last.'],
 ['N:They hang the pages along the corridor, end to end. It takes the whole floor.','P:Everyone’s walking up and down, just to be in it!','R:The label on the machine said “Black and white only.” I have changed it.','N:Now it says “Ask me.”','R:I should have done that first.']],
 'N:The copier down the hall has just done a memo in purple. It says it had been thinking about it.'),
S('treaty','The Thermostat Treaty','Half the office is too hot. The other half is wearing the curtains.',
 ['#ffe0c2','#9b4a12','#612b05','#2a2438','across'],['Thermostat to pat','It does nothing. It likes the company.'],['hat','glove','milk','teabag'],
 [['M16 3a13 13 0 1 1 0 26 13 13 0 0 1 0-26z','#f4e3c4'],['M16 3a13 13 0 0 0 0 26z','#8fc8ef'],['M16 3a13 13 0 0 1 0 26z','#ff9a5c'],['M16 8a8 8 0 1 1 0 16 8 8 0 0 1 0-16z','#fffaf0'],['M16 17l3.500-5.500','#d8343c',2.600],['M16 16.500v.1','#2e1d2f',4]],[
 ['N:There is one thermostat and there are two sides. One is melting. One is wearing the curtains.','R:I have drawn a line down the carpet.','P:What’s in the middle?','R:There is no middle. There is only blame. It is a bit drafty.'],
 ['N:At night somebody turns it up. At dawn somebody turns it down. The thermostat has started to flinch.','R:I have put a box over it. I have put a box over the box.','P:I think it’s crying.','R:That is condensation. It may also be crying.'],
 ['P:I took the cover off. It isn’t connected to anything! There’s just a note.','N:“The real one is in the basement. This one is so you have something to do. Love, Maintenance.”','R:Eleven years. I have given speeches about that dial.'],
 ['N:They sign a treaty. It has one rule. If you are cold, say so. If you are warm, say so.','P:The warm ones lent their sweaters, and the cold ones lent their fans!','R:Then they swapped desks. It took four minutes.','N:The thermostat is still on the wall. People pat it when they go by.']],
 'N:Somebody has connected the thermostat. It was so surprised that it has not moved since.'),
S('slow','The Slow Week','Nothing is happening. Redline has called a meeting about it.',
 ['#dcecc8','#4f6b3a','#2d4020','#233021','across'],['Ceiling goose','It was there the whole time.'],['bulb','sock','snail','bell'],
 [['M4 17q5 9 15 9 8 0 11-7-4 1-8-2T10 15q-3 0-6 2z','#fffaf0'],['M10 17q7 4 14 2-3 5-9 4t-5-6z','#d5dde6'],['M9 16Q12 9 9 6q-2-3 2-4 5 0 4 7t-1 8z','#fffaf0'],['M8.500 4.500L2 6.500l6.500 1.500z','#f08a24'],['M11 5v.1','#2e1d2f',2.400]],[
 ['N:Half the building is away. A paper clip falls over on the second floor, and everybody hears it.','R:There is nothing to do. I have done it twice.','P:We could just wait.','R:I do not know how. Is there a course?'],
 ['N:They try it. Pip lies on the carpet and looks at the ceiling.','P:There’s a stain up there that looks like a duck!','R:I have worked under that ceiling for years.','P:And?','R:It is a goose.'],
 ['N:On Wednesday they race two drops down a window. On Thursday they measure the corridor in socks.','R:Nineteen socks. I took the corner badly.','P:You laughed all the way down!','R:That was an echo. The building is very empty.'],
 ['N:On Friday the phone rings once, thinks about it and stops.','N:The sun puts a stripe on every desk. Nobody files it.','R:Let the record show that nothing happened.','P:How was it?','R:Ten out of ten. I would like the goose in the minutes.']],
 'N:Nothing happened again this time. Redline says it was even better than the first one.'),
S('mouse','The New Starter','Somebody very small has got the job.',
 ['#f3dcc6','#7c4a2d','#4d2a16','#33211a','across'],['Very short chair','Sawn with great care. Sanded twice.'],['acorn','key','milk','pencil'],
 [['M25 25q7 1 5-7','#d98a94',2.200],['M3 20q3-8 13-8 10 0 10 9 0 6-7 6H9q-3-4-6-7z','#a3a0ad'],['M3 20q3-8 13-8 2 0 3 .4Q12 20 3 20z','#cbc8d4'],['M12 5a5 5 0 1 1 0 10 5 5 0 0 1 0-10z','#a3a0ad'],['M12 7.500a2.700 2.700 0 1 1 0 5.400 2.700 2.700 0 0 1 0-5.400z','#f2b5bd'],['M8 18v.1M3.500 20v.1','#2e1d2f',2.600]],[
 ['N:There is a new starter at reception. It is a mouse, with a briefcase the size of a stamp.','R:There has been a mistake. The advert said “Experience with cheese an advantage.”','P:So there hasn’t been a mistake.','R:Give it a badge. Give it half a badge.'],
 ['N:The chair is too high. The phone is too loud. The pencil takes two trips.','P:It hasn’t complained once.','N:There is a tiny note in the trash. “Is everybody else always this sure?”','R:I read it with a magnifying glass. Then I needed to sit down.'],
 ['R:Attention. What went wrong on your first day?','N:Nobody speaks. Then everybody does. Wrong floor. Wrong building. Wrong company.','P:I ate the welcome pack!','R:I was so nervous that I filed myself. They found me on Thursday, under R.'],
 ['N:The mouse laughs. It is the smallest laugh in the building, and everybody stops to listen.','P:It fixed the cabinet that’s been stuck since last year! It walked in and pushed.','N:On Friday there is a new chair at reception. Somebody has sawn the legs off, and sanded them twice.','R:Welcome to the department.']],
 'N:There is another new starter. The mouse is showing them round. It has told them about R.'),
S('costume','The Costume Policy','Costumes are allowed for one day. The rules are forty pages long.',
 ['#ffcf9e','#7a2f7d','#4b1650','#2e1638','down'],['Prize stapler','First prize, for coming as himself.'],['button','band','sock','glove'],
 [['M2 11q7-4 14 1 7-5 14-1 1 11-7 12-5 0-7-5-2 5-7 5-8-1-7-12z','#8a3f96'],['M2 11q7-4 14 1v6q-2 5-7 5-8-1-7-12z','#b868c2'],['M6 15q4-2 7 1.500-4 3-7-1.500zM26 15q-4-2-7 1.500 4 3 7-1.500z','#fff6e2'],['M16 12V4M16 4q4-3 7-1M16 4q-4-3-7-1','#ffc531',2.600]],[
 ['R:The costume policy is forty pages long. Page one says “Costumes are permitted.” The rest are my worries.','N:By nine there are three staplers, a cloud and a very convincing plant.','P:That is a plant.','R:Then it is the only one following the policy.'],
 ['P:What are you dressed as, Redline?','R:Nothing. I am the person who checks.','N:All morning people show him their paper wings and cardboard crowns. He ticks a list. He mends a wing.','N:Eleven people ask what he is. Eleven times he says “Nothing.”'],
 ['N:After lunch there is a small costume on his desk. A red pencil. Paper eyebrows. A badge that says “Redline.”','P:We all wanted to go as you, but there was only enough paper for one!','R:I cannot go as me.','P:Why not? You’d be really good.'],
 ['N:He puts it on over himself. It does not quite fit. He looks in the mirror for some time.','R:The eyebrows are excellent.','N:First prize is a stapler, painted gold. The vote is not close.','R:Best costume. For coming as me.','P:Nobody does it better!']],
 'N:The policy is one page now. It says “Costumes are permitted. So are you.”'),
S('table','The Long Table','Every department has brought its own table. No two are the same height.',
 ['#f6dfae','#8a4a14','#562b06','#38230f','across'],['Well-traveled salt','It has met everybody.'],['spoon','sandwich','teabag','cookie'],
 [['M9 11h14l3 18H6z','#dfe8f0'],['M9 11h7v18H6z','#ffffff'],['M9 11q0-8 7-8t7 8z','#8a95a8'],['M9 11q0-8 7-8v8z','#b9c4d2'],['M13 7v.1M16 6v.1M19 7v.1','#2e1d2f',1.800],['M19.500 17q-3-2.500-5.500-.5t2 4 1.500 4.200-5-.2','#d8343c',2.200]],[
 ['N:The whole building wants to eat together. No room is big enough, so everybody brings a table.','R:They are nine different heights. The gravy will not know what to do.','P:Put them in a row anyway!','R:I have a level. I have a ruler. I have a bad feeling.'],
 ['N:The row goes out of the canteen, along the corridor and into the elevator.','P:The fourth floor’s having lunch with the second!','R:The salt took twenty minutes to reach me. It came with notes.','N:“Good salt.” “Hello from Legal.” “Is there bread?”'],
 ['N:At the very end there is one chair over.','R:I counted. I counted properly. Who is missing?','N:Nobody, says the old caretaker. You always put one out. Somebody may be on the way.','R:That is not in the plan.','N:He looks at the chair a bit longer. Then he gives it a napkin.'],
 ['N:At half past eight there is a knock. The bread driver has been lost since noon. She only needs a signature.','R:You are late.','N:Then he pulls out the chair.','R:Sit down. This one is yours. We just did not know your name yet.','P:Pass the salt!']],
 'N:They put out two spare chairs this time. Both were taken before the soup.'),
S('lights','The Lights Committee','One bulb on the string is out. So all of them are.',
 ['#d2dcff','#3d4a9e','#232c66','#161b3d','down'],['Bulb five hundred','For whoever is still looking for the door.'],['bulb','candle','band','hat'],
 [['M11 3h10v8H11z','#2f7f4b'],['M11 3h5v8h-5z','#57b072'],['M16 30Q5 21 9.500 11h13Q27 21 16 30z','#ffb02e'],['M16 30Q5 21 9.500 11H16z','#ffe27a'],['M12.500 15q-1 4 1 7','#fffbe6',2]],[
 ['N:There are five hundred little lights for the stairs. One of them is broken. Nobody knows which.','R:When one goes out, they all go out. It is a terrible system.','P:Or a really loyal one.','R:Fetch a ladder. And five hundred spare bulbs.'],
 ['N:People come to help and bring lights of their own. A lantern. A row of candles. A glowing fish on a stick.','R:This is not in the plan.','P:Everyone’s is different!','R:They come from nine different grandmothers. I am not going to argue with nine grandmothers.'],
 ['N:They change the bulbs one by one. Whoever turns it says what it is for.','P:This one’s for my sister.','N:This one is for passing the exam. This one is for not passing, and being fine.','R:This one is for the ladder. It has been very good.'],
 ['N:It is the very last bulb. Of course it is. Redline is holding the new one.','P:What’s yours for?','R:Whoever is still out there in the dark, looking for the door.','N:The stairs light up from the cellar to the roof, lanterns, candles, fish and all.','R:There. Now they can see us.']],
 'N:A bulb went out this morning. There was a line to change it.'),
S('resolve','The Resolution Department','Everybody’s good intentions end up in room three. It is getting full.',
 ['#d8f0f5','#1f5f86','#0f3b57','#142a3d','up'],['Small brass trumpet','Knows one sound. Uses it.'],['bell','pin','note','button'],
 [['M3 14h15q6-1 11-7v18q-5-6-11-7H3z','#e59f1c'],['M3 14h15q6-1 11-7v9H3z','#ffd75e'],['M8 18v6h8v-6','#b8741a',2.600],['M10 13V9M13 13V9M16 13V9','#b8741a',2.600],['M29 6v20','#fff0a8',2.400]],[
 ['N:In January everybody makes a promise. By the end of the month most of them are in room three.','R:“Learn the trumpet.” “Run up the stairs.” “Be less like Redline.”','P:Who wrote that one?','R:I did. I was having a hard week.'],
 ['N:The room is so full that the door will not shut. A small “Learn to whistle” follows Pip down the corridor.','P:Can I keep it? They don’t want it.','R:They do. They are only embarrassed. I have a whole drawer of that.'],
 ['N:Redline gets out the small scissors.','R:“Learn the trumpet” is too big. Nobody can carry that. So I cut. This piece says “Find the trumpet.”','N:They cut all night. In the morning there is one small promise on every desk.'],
 ['N:By Friday somebody has found a trumpet. It makes one dreadful sound. The whole floor cheers.','P:And yours? “Be less like Redline”?','R:I cut it down.','N:He shows Pip the piece that was left. It says “Be.”','R:It is going quite well so far.']],
 'N:Room three is nearly empty. The trumpet knows two sounds now.')
];
// Ids in the shop's treasure list.
export const keepId=(id,gold=false)=>'s-'+id+(gold?'-gold':'');
export const SEASON_KEEPS=SEASONS.flatMap(({id,keep:{name,note}})=>[{id:keepId(id),name,note},{id:keepId(id,true),name:name+', in gold',note}]);
