import {pinsWon} from './pins.mjs';
// Redline’s story. Lines alternate speakers, Redline first, split by a bar.
// Nothing here touches boards, rewards or moves.
// His file on Pip, the carrot, Rule 12, the crooked ear and the red pencil all
// pay off later. Read the recaps in order before changing one.
import {pressReviews} from './press-redline.mjs';
import {trainReviews} from './train-redline.mjs';
import {millReviews} from './mill-redline.mjs';
import {draftReviews} from './draft-redline.mjs';
export const ACTS=['The correction officer','The independent inspector','A day at the park','The letter','The column','Eleven letters','The river','First drafts','Races','Weekends'];
// The mill’s reviews start at 151 whether or not the volume before it has shipped.
// Races and weekends stand apart from the story and come last.
const ASIDE=ACTS.indexOf('Races');

// [level, before, after a win, after a loss, story so far]
const REVIEWS=[
 // Cases 1-300. He is guarding the CEO's door and cannot say so.
 [30,'I am Redline. I correct mistakes. Your margins are crooked.|So’s your ear. I’m Pip. I reopen lost cases.|Then stop. I have taped up your professor until you do.|I’ll just have to untape him.',
  'Take the owl. Keep your pencil. I am starting a file on you.|Is it a nice file?|It has one page. The page is cross.',
  'Again? I will wait. I brought a chair, and a small chair for my pencil.',
  'Redline the compliance hare wants Pip to stop reopening cases. He taped up Professor Hoot and started a file.'],
 [60,'You again. Rule 12 says I come back every thirty cases, or so.|Why is the mushroom wrapped up?|It grew by half. I round down.|It’s a mushroom. Growing is the job.',
  'One mushroom, released. Your file has nine pages now.|What’s on them?|You, mostly. Smiling in the wrong places.',
  'I have rounded that down to a loss. Do come again.',
  'He says Rule 12 makes him come back every thirty cases. Nobody else has heard of Rule 12.'],
 [90,'The stapler is on hold. His pliers said something rude.|Is that a carrot in your pocket?|It is an orange pencil.|It’s got leaves.',
  'The pliers may go. We have had words.|There are crumbs on your orange pencil.|Those are shavings.',
  'You left a gap. I have filled it with disappointment and some tape.',
  'He carries a carrot everywhere and swears it is an orange pencil. It has leaves.'],
 [120,'I have penciled you in for a disciplinary breakfast.|Will there be toast?|Strict toast. And stop asking the way upstairs.|I didn’t ask.',
  'You won the breakfast. I have eaten the evidence.|Why can’t I go upstairs?|Stairs. Terribly uneven. Say no more.',
  'Breakfast is postponed. You may keep the napkin.',
  'He told Pip not to go upstairs. Pip hadn’t asked.'],
 [160,'Somebody has spelled my name “Redlime.” That is a fruit.|It’s quite a nice name.|You are under investigation.|It was Tabby. She fell asleep on the keys.',
  'Tabby is cleared. She slept through the trial.|I fixed your badge. Look. Redline.|Hm. You even left a margin. Noted.',
  'The lime stands, then. I am no happier about it than you.',
  'Somebody spelled him Redlime. Pip mended the badge, and he wrote that down.'],
 [190,'I am crossing out the archive. It is quicker than reading it.|You’ve crossed out the word “welcome.”|It was leaning. Now go home, please.|You said please.',
  'Take your box. He was shivering and it looked untidy.|You gave him your scarf.|I filed it on him.',
  'Stand near the paperwork. It is mostly hot air.',
  'He froze a shipment, then gave the coldest box his scarf. He says he filed it there.'],
 [220,'Nobody move. I have taped the culprit to the floor.|You’ve taped your own foot.|Then the culprit is very well dressed.|Hold still. I’ll peel it.',
  'You could have left me there.|You’d have missed lunch.|I will file that under “unexplained.”',
  'I win. I cannot leave, but I win.',
  'He taped his own foot to the floor. Pip peeled it off, and he has no form for that.'],
 [260,'I drew a line. I am this side. You are that side. The lift is mine.|All the pencils up here have bite marks.|They fell. Onto some teeth.|Redline, what’s upstairs?',
  'Take your stamp. I hid it for your own good.|Who from?|From whom. And I cannot say. It has whiskers.',
  'Good. Stay on this floor. It is a lovely floor.',
  'Bitten pencils, a hidden stamp and no answers. Something upstairs frightens him.'],
 [290,'Last door. I have taped it eleven times. Please go home.|You’re shaking.|The cat in there eats pencils. You only have the one.|You were looking after my pencil?',
  'Here is the key. Tell the cat I resigned.|And the carrot?|A decoy. Cats can’t stand them. Good luck, Pip.',
  'Good. I mean, bad luck. Mostly good. The pencil is safe.',
  'He was never guarding the office from Pip. He was guarding Pip’s pencil from the cat. Then he resigned.'],
 // Cases 301-1,000. Thursday is missing. So, it turns out, are his days off.
 [330,'Do not ask why I am on a coat hook.|Why are you on a coat hook?|I resigned with my ears up. I am an independent inspector now.|Inspect with us, then. We’ve lost a whole day.',
  'I will help. Rule 12 still stands. You will be reviewed.|Even though you quit?|Especially though I quit.',
  'I charge for that. Leave it on the hook.',
  'Redline went freelance and joined Pip’s side. He insists on keeping the reviews.'],
 [360,'This purse is leaking minutes. Nobody leaves until I count them.|There’s one on your nose.|That is a second. It is resting.|Is this a review or a search?',
  'We are six minutes short.|You smiled when you counted the last one.|It was a good minute.',
  'That cost us four minutes. I have written them down. In pencil.',
  'He sealed the exits to count some runaway minutes. He liked one of them very much.'],
 [390,'I have put a year of lunches up on the wall. Sit.|Why is there an ear in every picture?|That is me. I eat behind the door, so as not to be in the way.|Every day?',
  'The film is over. You may go.|Come and sit at the table next time.|I would need to see that in writing.',
  'You blinked. I will rewind it to the part where I was winning.',
  'He was in every lunch photo, just out of frame. Pip saved him a seat.'],
 [420,'No badge, no beans. That includes you.|You haven’t got one either.|I handed mine in. It left a clean patch.|So neither of us gets beans.',
  'The chair gets a badge. Rules are rules.|I made you one too. It says Visitor.|I am not crying. This is bean steam.',
  'No beans. I have put some aside for you. That is different.',
  'Pip made him a badge that says Visitor. He blamed the bean steam.'],
 [460,'My clipboard is now a raft. It seats one and a half.|The trunk just knocked twice.|Two knocks is mail. Three knocks is swimming.|Can you swim?',
  'I cannot swim. It felt late to bring it up.|I had hold of your collar the whole time.|I know. I have reviewed that grip. It was good.',
  'We have sunk by one point. Bail, please.',
  'He set sail on a clipboard without being able to swim. Pip had him by the collar.'],
 [490,'I am holding page nine with one ear and page ninety with the other.|What does it say in the middle?|I cannot look. If I move, we lose our place.|I’ll read it to you.',
  'You read well. You do all the voices.|Which was your favorite?|The fuse box. Do not tell the other appliances.',
  'We have lost our place. We will say it was the wind.',
  'Pip read him the maintenance log aloud. He asked for the fuse box again.'],
 [520,'Quiet. I am receiving.|You’ve got a coat hanger on each ear.|Antennas. I can hear rain, and somebody eating toast.|That’s me.',
  'The signal says to unplug cable eight.|It said something else. I wrote it down. “Well done, hare.”|Interference. May I keep the note?',
  'We have lost the signal. I am getting mostly toast.',
  'His ears picked up a signal that said well done. He called it interference and kept the note.'],
 [560,'The echo agrees with everything I say. At last.|At last.|Was that the echo or you?|Or you.',
  'Motion carried. Everyone in favor, including the wall.|I move that we do this with biscuits.|Seconded. Do not echo that.',
  'I have been outvoted by a wall before. It passes.',
  'He chaired a meeting nobody came to, except Pip and an echo. They voted for biscuits.'],
 [590,'That chair is spinning without a permit.|It’s purring.|Then I will stand over here, behind you, for safety.|Whose safety?',
  'The cat said good afternoon to me.|What did you do?|I gave him the carrot. We are both still thinking about it.',
  'Stop the chair. No, that is me. I will sit down a minute.',
  'He met the CEO again and gave him the decoy carrot. Neither has recovered.'],
 [630,'The ice is two pages thick. I tested it with a pencil.|Why’s the pencil down there?|It found a thin page.|Take my paw. We’ll go round.',
  'We did not fall in. I would like that minuted.|You were humming.|That was the ice.',
  'You slipped. I slipped too, but with better paperwork.',
  'They crossed the ice paw in paw. He says it was the ice that hummed.'],
 [660,'Somebody has taken a minute from every shift. Even mine.|You work through lunch.|Exactly. I had very few to spare.|What would you do with them back?',
  'I am owed eleven hours.|You could take a morning off.|And put it where?',
  'There goes another minute. I did see which way it went.',
  'He is owed eleven hours and has no idea where a morning off would go.'],
 [690,'There are twelve of you in this glass. All the hats are crooked.|There’s only one of me.|Correct. One is the right number.|The little ones are waving at you.',
  'I waved back. For accuracy.|All twelve of me think you’re doing well.|Tell eleven of them to stand up straight.',
  'All twelve of you lost. It was quite a sight.',
  'He met twelve reflections of Pip and waved at every one. For accuracy.'],
 [720,'I have been waving at my reflection for an hour.|Does it wave back?|Late. I have written it up.|Redline, I think that’s somebody else.',
  'They passed out a paper heart. It says thank you on both sides.|It’s for you. You held the lamp.|I checked it for errors. There are none. I checked twice.',
  'We startled the window. Approach again, politely.',
  'Somebody behind the porter’s window thanked him. He checked the note twice for errors.'],
 [760,'I have made lanterns. Walk in single file.|Mine’s got my name on it.|All equipment is labeled.|You drew a little star.',
  'The light stops here, at a painted moon.|That was the nicest walk I’ve had all week.|It was an inspection. With moonlight.',
  'Your lantern went out. Take mine. I can see by the exit sign.',
  'He made Pip a lantern with a star on it. All equipment is labeled, he said.'],
 [790,'This book is overdue. “How to Take a Day Off.”|Have you read it?|I read the index. “Rest” comes after “paperwork.”|That’s just the alphabet.',
  'Late fee waived. Page forty has its corner folded down.|That was you.|I was resting the page. Only the page.',
  'This attempt is overdue. I will pretend it is still yesterday.',
  'He read a library book about taking a day off. He only folded one corner.'],
 [820,'Somebody is signaling. Blink, blink, long blink.|What does it mean?|Either “help” or “soup.” I am rusty.|I’ll bring a spoon just in case.',
  'They were pointing at my badge. It shines.|That’s your Visitor badge. You kept it!|It was the nearest pin.',
  'Lights out. I am blinking at you. Kindly.',
  'The lights led the way by the shine of his badge. He had polished it. It was the one that says Visitor.'],
 [860,'What a seal. Perfect edges. Whoever carved this was a genius.|It says Redline on the bottom.|Does it? Well. There you are.|Your ears have gone pink.',
  'I made it on my first day. Nobody ever mentioned it.|It’s beautiful. I’m mentioning it.|Noted. I have written down the time.',
  'The seal holds. I am sorry to say I did excellent work.',
  'Pip admired a seal he carved on his first day. Nobody had before. He wrote down the time.'],
 [890,'The footnote says, “See Pip’s file.” We need not do that.|You’ve still got my file?|It has its own drawer. It fell over and hurt a chair.|Can I read it?',
  'One page. An early one.|“Pip laughed in the corridor today. Nobody laughs here.”|It was an observation. Give it back.',
  'The file stays shut. It takes two paws and a run-up.',
  'Pip’s file fills a drawer now. One early page says, “Pip laughed in the corridor today.”'],
 [930,'That mouse swept all night so somebody else could rest. Why?|To be kind.|On which form?|There wasn’t a form.',
  'Give me the broom. The porter needs a holiday.|You’re being kind.|I am sweeping. They look the same from a distance.',
  'You missed a spot. So did I. It is a shy spot.',
  'He learned that kindness needs no form, then took over the night porter’s broom.'],
 [960,'I am crossing out every meeting I see.|You love meetings.|I love the biscuits. I have been sitting through the rest.|Here. Ginger.',
  'There is room in Thursday again.|What’ll you do with yours?|Mine? I did not know they made them in my size.',
  'That ran over. We will cross it out and start again.',
  'They put Thursday back. It had not occurred to him that he would get one too.'],
 [990,'Every job on this rota has a name beside it.|There’s yours. “Redline. Thursday. Off.”|There has been a mistake.|There hasn’t. You can check it.',
  'I checked it three times. It is correct.|So you’ll take the day?|I have put it in a frame. One step at a time.',
  'The rota is patient. Have another go. I will hold your hat.',
  'He was given his first day off. He framed it instead of taking it.'],
 // Cases 1,001-2,000. The building goes on leave and he learns to visit.
 [1020,'The breeze is not a witness. It will not stay on the stand.|All these old leave slips say no, in red pencil.|Plenty of people own a red pencil.|Yours is taller than me.',
  'The building may go on leave. I approve.|Do you know who signed those slips?|I know the handwriting. Ask me another time.',
  'The breeze says you nearly had it. I have struck that from the record.',
  'A century of leave was refused in red pencil. He knows the handwriting and will not say whose.'],
 [1060,'This coat is four floors long. Where is the care label?|Third floor. It says do not tumble.|Sound advice for a building.|You’ve brought a suitcase. Are you coming with us?',
  'I am only coming to supervise the sleeves.|What’s in the suitcase?|One rule and eleven sandwiches.',
  'A button popped. That was me. I leaned on it.',
  'The building put its coat on for the park. He is coming to supervise the sleeves.'],
 [1090,'This key opens one door, one trolley and, I suspect, some jam.|The trolley looks as surprised as you do.|I am not surprised. My ears are simply up.|They’ve been up since Tuesday.',
  'The trolley has joined us. It brought its own cup.|You saved me a biscuit!|Half of one. The other half was reviewed.',
  'We have been run over by a trolley. Very politely.',
  'A tea trolley joined the trip. He saved Pip a biscuit and reviewed half of it.'],
 [1120,'The spoons want a break. I respect how they line up.|They got seventeen seconds.|An insult. I have drafted an offer of eighteen.|You’re on their side!',
  'The cups have elected me. I did not run.|You’re good at standing up for people.|For spoons. People are further on in the course.',
  'The tea is still going round. So is my head. Once more.',
  'The teacups elected him to speak for them. He won the spoons an extra second.'],
 [1160,'Four hundred guests, four sandwiches. I did the sum and sat down.|We’ll cut them thinner.|This one is a window.|It’s cucumber.',
  'There is a name missing from your guest list.|Yours! You said inspectors don’t picnic.|I said “shouldn’t.” Put me down in pencil.',
  'We are out of crumbs. I will write a stern letter to the loaf.',
  'He noticed a name missing from the picnic list. It was his own.'],
 [1190,'Who put an exchange in the basement? I should have been told.|You could come down without a review, you know.|To do what?|Nothing. That’s called visiting.',
  'I tried it. I visited for four whole minutes.|How was it?|Exhausting. Next time I will bring a list of things not to do.',
  'Nothing gained. We are both getting better at nothing.',
  'Pip explained visiting. He did nothing for four minutes and needed a lie-down.'],
 [1230,'That shoe weighs more than my career.|Stand back. It’s coming down.|I have marked where it will land with an X.|You’re standing on the X.',
  'It missed me by a whole ear.|You pushed me out of the way first.|You were on my X.',
  'The shoe won. It had the height.',
  'A giant shoe fell. He pushed Pip clear, then complained about his X.'],
 [1260,'Three punches, in order. Finally, a ticket with manners.|I punched number two first.|I felt it. In my teeth.|Look, there’s an address underneath.',
  'The ticket has forgiven you. I spoke to it.|What did you say?|That you mean well and count badly.',
  'One, three, two. We have invented a new number. Again, please.',
  'Pip punched a ticket out of order. He put in a good word with the ticket.'],
 [1290,'The fare is one brass button. You have none. I have checked.|You’ve got two on your waistcoat.|They are a pair. They came together.|It’s all right. I know where there’s another.',
  'I offered him one of mine in the end. He took yours.|You’d have split up the pair?|Briefly. I had warned the other one.',
  'The fare has gone up by one lost game. Buttons, please.',
  'The building’s fare was one brass button. He offered his own, which is a pair.'],
 [1320,'Those doors have gone round ninety times. I have a ruler and a plan.|What’s the plan?|The ruler. I may have oversold it.|Ready when the pigeon is.',
  'It snapped. I have had that ruler since school.|You can share mine.|It is marked in biscuits. How long is a biscuit?',
  'Round we go again. Wave to the pigeon. We are on good terms.',
  'He gave up his school ruler to free the building. Pip’s ruler measures in biscuits.'],
 [1360,'It is raining in the lobby. That is the wrong side of a lobby.|Come under the hood. There’s room.|It is a hood for a roof. I have no chimney.|You’ve got ears. Close enough.',
  'I am dry. I had not planned for that.|The squirrel’s sewing you a pocket.|For my tape? Ask him to make it deep.',
  'Soaked. Wring me out and we will go again.',
  'Pip shared a rain hood with him. He had not planned on being dry.'],
 [1390,'Pull on three. One. Two.|Splash!|That was before three.|I got excited about the boat.',
  'We rowed in a circle. A very accurate one.|You were laughing.|I was breathing in rhythm.',
  'We are going backward at an excellent speed.',
  'They rowed in a perfect circle. He says he was breathing in rhythm, not laughing.'],
 [1420,'There is a gap under every step. I have taped forty of them.|Then why are you walking behind me?|In case I missed one.|And then what?',
  'Forty-one gaps. Forty-one strips. Nobody fell.|I thought tape was for stopping people.|So did I. It also holds.',
  'Mind the gap. I have named it after you. It is a nice gap.',
  'He taped over forty-one gaps so Pip could cross. Tape, he found, also holds.'],
 [1460,'Shh. Even the whistle has a sock on.|(Can I borrow your pillow?)|No talking in brackets.|(Sorry.)',
  'Eleven people slept. I counted them very quietly.|You were number eleven.|I was resting my counting.',
  'You crunched. In the quiet car. Now the whistle is awake.',
  'He counted eleven sleepers in the quiet car. He was one of them.'],
 [1490,'The park has washed off the timetable. So there is no park.|I can still see a bit of green.|Where?|Behind your clipboard.',
  'I lowered the clipboard. There was a hill.|It was there the whole time.|I have been holding this clipboard for years.',
  'Our record has run in the rain. We will wait for a dry patch.',
  'He could not find the park on paper. Then he lowered his clipboard.'],
 [1530,'I authorized one field of grass. It has spread.|Grass does that.|I gave it a margin.|It’s gone over the margin, and it’s lovely.',
  'I took my shoes off. To measure the grass.|And?|One field. Two feet. No complaints.',
  'You have been outgrown by a lawn. It happens to fences too.',
  'He took his shoes off in the grass. Two feet, he reported. No complaints.'],
 [1560,'This blotter copied our map backward.|So now it shows the way home.|I do not want to go home yet.|You don’t?',
  'Forget what I said about home. It was the ink.|I don’t want to go yet either.|Then I have not forgotten it. Noted.',
  'We are lost in both directions. I find that tidy.',
  'He let slip that he did not want to go home yet. Neither did Pip.'],
 [1590,'That plant sneezed on me. I need its full name.|Did you say bless you?|It was a reflex.|It’s holding your sleeve.',
  'It needs a bigger bowl. Take my lunchbox.|What about your lunch?|It is mostly salad. They can talk.',
  'The plant has outgrown us. We will try again, looking up.',
  'A small plant took hold of his sleeve. He gave it his lunchbox.'],
 [1620,'The sun is inside this umbrella. I knocked.|It’s hiding from the rain.|I know the feeling. I asked for an office with no windows.|You asked for that?',
  'It came out. It asked for you.|It asked for both of us.|Then I will need a brim. Oh. I have one.',
  'The sun has gone back in. Nobody stare. Give it a minute.',
  'He once asked for an office with no windows. Today he helped coax out the sun.'],
 [1660,'These leaves have little boxes to tick. I have never been so happy.|Tick one!|What if it is the wrong one?|Then it’s still a leaf.',
  'I ticked all of them. In no order. Look at me.|You’re shaking again.|This is the good sort.',
  'You ticked “lose.” They should not print that so near “win.”',
  'He ticked every leaf on the tree, in no order. He shook the whole time. The good sort.'],
 [1690,'Sixty seconds until closing. Enough for one joke.|You have a joke?|I have been saving it. Why did the form cross the road?|I don’t know. Why?',
  'It was told to. In triplicate. That is the joke.|That’s really good.|I have two more copies.',
  'Time. You have not heard the end of my joke, so you must come back.',
  'With a minute to spare, he told his first joke. It came in triplicate.'],
 [1720,'This gate answers every form with another form.|Does that remind you of anyone?|I do not follow. Fill this in to explain.|Redline.',
  'I have met my own system. I did not care for it.|It’s nicer from this side.|I told the gate I was sorry. It sent me a form.',
  'Denied. I would admire it if I were not standing here as well.',
  'He met a gate that runs on forms and finally saw what he has been like.'],
 [1760,'Three turns of the pin and the gate opens.|You do the last one.|I only check things after other people do them.|Not today.',
  'Click. That was me. I did the click.|How was it?|Better than a tick. Please do not tell the ticks.',
  'It will not turn. I know that mood. Ask it nicely.',
  'Pip let him turn the last pin. He had only ever checked other people’s clicks.'],
 [1790,'Our plane flew for two seconds and landed in the soup.|I need more paper.|Use this. It is page one of your file.|You’d fly my file?',
  'It cleared the fence. It is still going.|That was the cross page, wasn’t it?|Was it? I have others. They are less cross.',
  'Straight into the soup. Four out of ten. Good soup, though.',
  'He folded the cross first page of Pip’s file into a plane and let it go.'],
 [1830,'I did not authorize a flying tablecloth.|Nobody did. Grab a corner!|If I hold on, I will leave the ground.|Yes!',
  'I left the ground. Eleven inches. I want that in writing.|I wrote it down.|You were holding my foot at the time. Thank you.',
  'It got away. Look at it go. I forgot to be annoyed.',
  'He flew eleven inches on a tablecloth with Pip holding his foot.'],
 [1860,'A desk may not be a parade float. It has drawers.|We’ve put you down as Grand Marshal.|Does the Marshal get a whistle?|And a sash.',
  'Twice around the fountain. Nobody was steering.|You were waving with both arms.|I was directing traffic. There was a duck.',
  'The float has sunk. On dry land. I will inform the duck.',
  'He was Grand Marshal of a desk. He waved with both arms and blamed a duck.'],
 [1890,'Review fifty-seven. As Rule 12 requires, I have returned.|I looked up Rule 12.|Ah.|The page is blank. Somebody’s written “come back” in pencil.',
  'There is no Rule 12. I needed a reason to come back.|You could just say you like coming.|I like coming. There. I need a chair.',
  'Rule 12 says try again. I have just added that.',
  'Pip looked up Rule 12. It does not exist. He made it up so he could keep coming back.'],
 [1920,'All in favor of open Thursdays, raise a paw. I am counting.|Where’s yours?|I do not vote. I count.|You’ve got two paws.',
  'I voted yes. My paw went up by itself.|I saw. It was a good paw.|Nobody had ever asked it before.',
  'Recount. I lost my place. I was looking at the picnic.',
  'He has counted every vote for years. Today Pip asked him for his.'],
 [1960,'The machine ate the vote. I brought my last roll of tape.|I found the word “every.”|I found “Thursday.” It was on my sleeve.|We’ve nearly got a sentence.',
  'There. You can hardly see the joins.|I can see all of them.|Good. They show where it was mended.',
  'The strips came loose. So did I, a little. Hold this end.',
  'The Thursday vote was shredded. He spent his last roll of tape putting it back together.'],
 [1990,'Every strip is in place but one. I have one piece of tape left.|Will it reach?|If I hold one end and you hold the other.|Ready. Don’t let it bite.',
  'That was the last of my tape.|I got you a new roll. It’s got carrots on.|Those are orange pencils. Thank you, Pip.',
  'We ran short. Hold my end. I trust you with it.',
  'They held the last strip of tape together. Pip gave him a new roll with little carrots on.'],
 // Cases 2,001-3,000. The building's letter, and one that he sent himself.
 [2020,'Show me the permit for this hole.|It’s a hatch. It’s been here a hundred years.|Then it is a hundred years late with its permit.|You’ve brought two helmets.',
  'We may go down. You first, or me first, or both.|Are you scared of the dark?|I am inspecting the dark. From just behind you.',
  'Back up the ladder. The hole gets a point. It is a deep one.',
  'A hatch turned up under the doormat. He brought two helmets and no explanation.'],
 [2060,'Nobody opens a stranger’s letter. I have a form for strangers.|What does it ask?|“Who are you?” and “Would you like to sit down?”|That second bit’s new.',
  'The building will say thank you first. I did not suggest it.|You nodded quite hard.|I have a loose neck.',
  'The flap stays shut. I admire a flap with standards.',
  'A hundred letters came for the building. His form for strangers now offers them a chair.'],
 [2090,'Every flap says “P.S.” and then nothing. I have not slept.|Maybe they ran out of room.|A blank is never just a blank. Somebody is waiting behind it.|You’ve always minded about blanks.',
  'The search party is back. We found a biscuit.|Why do blanks bother you so much?|I sent something with a blank on it, once. Never mind.',
  'Still no postscript. P.S. Try again.',
  'He cannot leave a blank alone. He once sent something with a blank on it, and changed the subject.'],
 [2130,'I check every pair twice. Left, right. Then right, left.|They’re two halves of one view.|So somebody was looking at us while we looked at them.|And nobody waved.',
  'All matched. I feel oddly complete.|We’re a bit of a pair ourselves.|I am a left half. I have long suspected it.',
  'Two left halves. That makes a very confusing bridge.',
  'The stamps show two windows facing each other. He thinks he may be a left half.'],
 [2160,'Somebody paid this rent on time for a hundred years. I am in love.|With who?|With the receipts. Look at the edges.|Ours have got jam on.',
  'I would like to meet whoever pays this.|To check their sums?|To shake their paw. The sums are perfect.',
  'Late, by one game. I will waive it. Once. Fine, twice.',
  'A neighbor has paid rent on a mailbox every spring. He wants to shake their paw.'],
 [2190,'I do not lose streets. I have a drawer for them.|Somebody folded this one away.|In a perfectly straight line. I do hope it was not me.|You’ve checked, haven’t you?',
  'It was not my fold. I checked. I was relieved.|Will the crease come out?|Most do. You keep a warm paw on them and wait.',
  'We folded. So did the map. Open it out and go again.',
  'A whole street was lost in the crease of a map. He was relieved it was not his fold.'],
 [2220,'The chairs have seen a lamp across the tracks. Dusk until nine.|Nobody asked them before?|Nobody interviews a chair. I am ashamed of us.|You gave the footstool some water.',
  'Somebody has left a light on for this building. For years.|We could put one on for them.|I already have. It is an inspection lamp. It only looks friendly.',
  'Nine o’clock. Lamp off. We will try again at dusk.',
  'Somebody across the tracks leaves a lamp on. He has put one on for them.'],
 [2260,'One penny short, on every letter. And that sticker has my cuff.|Pull!|I am pulling. It is so well applied. I could weep.|Good weep or bad weep?',
  'The sticker kept my cuff link. It earned it.|I’ve got a paper clip you can wear.|Two, please. I have a reputation.',
  'The sticker wins. It has my cuff, and now it has your turn.',
  'Every letter is a penny short. A sticker took his cuff link, and Pip lent him a paper clip.'],
 [2290,'They returned the letter about the penny, for want of a penny.|You look happy.|It is the finest mistake I have ever seen. Nobody touch it.|You used to tape mistakes up.',
  'I wrote it down. I did not correct it.|Are you feeling all right?|Some mistakes only want a little rope and a nice lamp.',
  'That was a good mistake too. I have put it next to the other one.',
  'He found the finest mistake of his life and left it exactly as it was.'],
 [2320,'Chin up. No, the one above the door. Hold that.|You’re good at this.|I drew a great deal when I was small.|What did you draw?',
  'The porch took three lines. I am pleased with the porch.|You never said what you used to draw.|Ears, mostly. Hold still.',
  'You moved. So did the building. Take it from the chimney.',
  'He drew the building’s portrait for its stamp. He used to draw when he was small. Ears, mostly.'],
 [2360,'The board has a question. What kind of penny?|A round one!|Forty minutes, and that is the best answer so far.|Did you read them the whole request?',
  'They want it in ink, by air, before lunch.|You rolled your eyes at a rule!|I was checking the ceiling.',
  'I move that we try again. Seconded. Also by me.',
  'The board argued over one penny for forty minutes. He rolled his eyes at a rule.'],
 [2390,'The clerk once asked for a penny. Somebody wrote LATER on it.|In red pencil.|That is my great-grandfather’s handwriting.|So the building’s letter never went.',
  'He refused the leave, too. My family has said no for a century.|You’re not him.|This is his pencil, Pip. I have never written a yes with it.',
  'Later, then. No. Sorry. Not that word. Now, please.',
  'His great-grandfather refused the penny that would have posted the building’s letter. The red pencil was his.'],
 [2430,'The squirrel’s accounts are all leaves. He says it is a branch.|You laughed!|I breathed out sharply at a bank.|That’s twice this year.',
  'He gave us everything he had. For a stranger’s stamp.|People do that.|So I keep finding. I may need a bigger form.',
  'Overdrawn, by one game and several acorns.',
  'The squirrel gave his savings for a stranger’s stamp. Redline is running out of reasons to be surprised.'],
 [2460,'Ninety-nine. I counted three ways, and once backward.|You’re going very fast.|My family lost them one penny. I will not lose them another.|Then we’ll find it. Turn out your pockets.',
  'Nothing in my pockets. I still have the pencil.|You could put it down.|Not yet. It owes somebody a word.',
  'Ninety-nine again. There is always one more. Go on.',
  'One penny short of a hundred, he would not stop counting. He says his pencil owes somebody a word.'],
 [2490,'Listen. “I saw your light come on. I am new here too.”|Your voice has gone funny.|There is a draft in my eye.|I’ve got a hanky. It’s only a bit biscuity.',
  'Every letter leaves a space at the end, for an answer.|They waited all that time.|It is a long time to look at a mailbox. I imagine.',
  'I lost my place. Read me that last bit again.',
  'He read the letters aloud until his voice gave out. He knows about waiting for a reply.'],
 [2520,'I trimmed your letter. One word survived.|“The.”|It is a very good “the.”|It was four pages, Redline. It said hello.',
  'I was nervous. I tidy when I am nervous.|You’re always tidying.|Yes.',
  'Crossed out. Sorry. Habit. Go again. I will sit on my paws.',
  'He corrected the reply down to one word. He tidies, he told Pip, when he is nervous.'],
 [2560,'One clerk on the old rota. The name is Express.|You’ve drawn a star next to it.|It is an asterisk.|It’s got a smiley face.',
  'Never late. I should like that on a badge.|You’re never late.|No. I have been on time at a great many wrong places.',
  '“Back in five minutes,” it says. We can beat that. Go.',
  'The old clerk was called Express. Redline gave the name a star and would like to race him.'],
 [2590,'I am stretching in the card catalog. My leg is under L.|Why d’you want to race so much?|If you are quick enough, nothing has to come too late.|What came too late?',
  'To the gate and back. A pity nobody timed it.|Eleven seconds. I timed it.|You did? Hm. Put that in your file. I mean mine.',
  'I ran past the finish and into a coat stand. We are both fine.',
  'He wants to be fast so that nothing comes too late. Pip timed him to the gate and back.'],
 [2620,'On my whistle. That was the kettle. On my whistle.|Your whistle’s in the other pocket.|That one is the duck. Watch for my nod, then.|You’re nodding at the cart.',
  'Your third throw stayed on. I stepped over my own line.|You cheered.|It was a loud nod.',
  'Into the fern again. That fern gets more mail than I do.',
  'He drew a line on the platform, then jumped over it to cheer for Pip.'],
 [2660,'I have fined the cart for speeding tomorrow.|It hasn’t left yet.|That is called planning. The fine is one carrot.|You mean one orange pencil.',
  'Paid. Go on. I am holding the lift.|The whole way?|I have held plenty of doors shut. This is my first one open.',
  'Caught, in advance. I had already let you off.',
  'He has held plenty of doors shut. He held this one open until the cart was through.'],
 [2690,'One card, one pillow, one cloak. Explain the cloak.|The cloak’s got whiskers.|Then I will speak to it. I am not afraid of that cat.|You’re standing on my foot.',
  'He asked if I had a pencil on me.|You didn’t!|I gave him a carrot. He ate it, out of respect. It was awful for us both.',
  'The sack has declined to give up. So must you.',
  'The CEO stowed away with the letter. He and Redline made peace over a carrot.'],
 [2730,'“No such street.” They sent it back. They sent it back!|You’ve gone redder. I didn’t know you could.|I unfolded that street personally. I have a sore thumb.|Then we’ll find another way.',
  'I used to be the one with that stamp.|I know.|It is much louder from underneath.',
  'Return to sender. I am the sender. I am sending you again.',
  'The reply came back stamped “No such street.” He used to own stamps like that.'],
 [2760,'Ten thousand letters, going round and round.|They look tired.|They only lack a word or two. A number. A street.|Are you looking for one in particular?',
  'Mind the step. There is a tray for everybody.|You said that very softly.|They have had a long wait. It does not do to shout.',
  'Round they go again. So do we. Nobody gets left on the belt.',
  'They found a room of letters going in circles. He seemed to be looking for one in particular.'],
 [2790,'Wrong street. Wrong town. Right town, wrong Tuesday.|You’re having a lovely time.|Every one of them was on its way to somebody. I used to miss that.|What did you see?',
  'Smudges. I only ever saw the smudges.|And now?|Now I wonder who was holding the pen.',
  'Right idea, wrong Tuesday. You are on the chart. Near the top.',
  'He charted every mistake in the room and began to wonder who had made them.'],
 [2820,'No address, no stamp, no name. I will deal with this one.|It’s a crayon drawing of a hare.|With very long ears. They were never that long. It is evidence.|It’s in your hat, Redline.',
  'I do not wish to discuss the hat.|All right.|You may sit here while I do not discuss it.',
  'Keep sorting. I am fine. The hat is fine.',
  'A crayon drawing of a hare turned up with no name on it. He put it in his hat and went quiet.'],
 [2860,'One biscuit a day, for a hundred years. Why did he not give up?|He’d promised.|Most people post a thing, hear nothing, and stop.|Is this about the drawing?',
  'I was six. I drew me and posted it here. I wanted to come and play.|And nobody wrote back.|I left off the address. I have not left a blank since.',
  'One biscuit back. To a snail that is a whole day. Onward.',
  'The drawing was his. He posted it here at six, left off the address, and never left a blank again.'],
 [2890,'I trained for this race my whole life. He is a snail.|He’s been walking it over himself.|All because nobody would lend him a penny.|Say hello, Redline.',
  'I told him I was sorry about the penny.|What did he say?|“Nearly there.” Then he offered me some lettuce.',
  'Overtaken. The snail says you are doing well. He means it, too.',
  'He caught up with Express, who is a snail. He said sorry for a hundred-year-old penny.'],
 [2920,'I shall win by a mile, then walk back and keep him company.|Then why race?|Because he said yes. It is always me who asks.|Go on, then. Don’t sit under any trees.',
  'I sat under a tree.|I put a blanket on you.|Beaten by a snail, and the best nap of my life. Leave it in the minutes.',
  'It happens to the quick. Dust off. He is only just past the lamppost.',
  'He lost a race to a snail and had the best nap of his life.'],
 [2960,'One day off a week, and the building wants to spend it on a letter.|Every hand went up.|Mine was first. I brought the slip that says LATER. And the pencil.|What are you going to write?',
  'I crossed it out and wrote YES. The pencil squeaked.|It’s a bit crooked.|I know. I left it crooked. It matches my ear.',
  'The sandwiches are safe. Once more, for the letter.',
  'He crossed out his great-grandfather’s LATER and wrote YES. It came out crooked, and he left it.'],
 [2990,'Review ninety. I have taped down the minute hand.|That’s against the rules. The real ones.|He needed one more minute. I had a roll with carrots on.|Orange pencils.',
  'Review ninety. No corrections. I looked twice.|The office answered your drawing. “Dear Hare. Yes. Come and play.”|Then I have you down for next time, Pip. In pen.',
  'The minute hand will hold. So will I. Take your time, Pip.',
  'He broke a real rule for a snail and found nothing to correct. His drawing got its answer, and he writes Pip down in pen now.']
];

// Twenty races. Nobody had ever asked him to play, so he called it an audit.
// [before, after, loss, story so far]
const RACES=[
 ['I am Redline, compliance. This is a speed audit. Same board, same moves.|It sounds like a race.|It is not a race. I am wearing these shoes for grip.','You won the audit.|Race!|Fine. Race. Best of twenty.','I win the audit. I did a small lap. You were not meant to see it.','He invented the speed audit. Pip called it a race. He has nineteen more planned.'],
 ['I have rounded my score up. Also my chances.|Can I round mine up too?|You may round your hopes.','Beaten by a decimal. I have taken the decimal in for questioning.|Good race!|It was adequate. Good. Adequately good.','Rounded to the nearest winner, that is me.','He rounded up his score and lost anyway. The decimal is helping with inquiries.'],
 ['No running in the corridor. This is brisk filing.|You’ve got a number on your back.|That is my extension.','Beaten by a clerk in a small hat.|You could race in one too.|I tried. It sits between the ears and wobbles.','Properly dressed and properly first. Tuck in and try again.','No running in the corridor, he said, with a race number on his back.'],
 ['I filed these by smell. The start is at Cheese.|Where’s the finish?|Old Raincoat.','Cheese to Raincoat in one go. Nobody skips Soup.|I like Soup. I was saving it.|That is the best thing anyone has ever said about filing.','First by a nose. That was a filing joke. Take your time.','He filed an entire cabinet by smell. Pip understood it at once.'],
 ['All lines are busy. That is me, ringing to say I am winning.|Hello? Yes. I’ll tell him. It’s for you.|For me? Nobody rings me.','I rang to say congratulations and hung up.|I knew it was you.|It was a wrong number. I rang it twice.','Your call is important. You are second in the queue.','Nobody ever rings Redline. He rang Pip twice to say well done, and hung up both times.'],
 ['Two chairs, one corridor. My wheels are oiled.|Mine squeaks. He’s called Trevor.|Then may the best chair win. Good luck, Trevor.','Trevor is faster than he sounds.|D’you want a go on him?|For safety reasons only. Wheee. That was the wheels.','The chair did most of it. I only steered and shouted.','Pip raced a squeaky chair called Trevor. Redline tested him afterward, for safety.'],
 ['Race postponed for rain, unless you have an umbrella.|It’s big enough for two.|We are opponents. Tilt it left a bit.','You won, and I am dry. I have no form for this.|Same again tomorrow?|If it rains. I will have a word with the clouds.','I win, damply. Stand under here and we will go again.','They raced under one umbrella. He has asked the clouds for a rematch.'],
 ['Heads I win. Tails you owe me a race.|That’s just more races.|Is it? How clumsy of me.','The coin landed on its edge. I had to sit down.|Best of three?|I hoped you would say that. I mean, rules are rules.','Heads. I win. We could go again. I brought a pocketful of coins.','He rigged a coin toss so that every side meant another race.'],
 ['Three courses. Carrot, carrot and a lighter carrot.|I brought a spare sandwich.|Nobody brings a spare sandwich. Who is it for?','The sandwich was for me. I understood halfway round.|Did it slow you down?|It was cheese. Yes. Completely.','I won on a full stomach. Your half is in the napkin.','Pip packed him a sandwich. He worked it out halfway through the race.'],
 ['I have a permit to float, a permit to race and a permit to get wet.|I’ve got armbands.|Those are not regulation. Do they come in my size?','You win by a length. We never agreed a length of what.|That’s halfway! Ten races.|I kept all ten programs. For the recycling. In an album.','I drifted over the line first. I was asleep. It still counts.','Ten races in, he has kept every program. He says they are for the recycling.'],
 ['I trained all night. I am extremely awake.|Your mug’s upside down.|That is why it is so light.','You win. I am told people sleep for eight hours. In a row?|Try the sofa. I’ll keep watch.|One minute, then. Wake me if anything is crooked.','I won with my eyes shut. I would like them to stay that way.','He trained all night and lost by breakfast. Pip kept watch while he tried the sofa.'],
 ['We both stop at the bell. That is manners.|When do we start?|I have started. That was not manners. Sorry. Again.','You crossed the line before the echo did.|You waited for me at the corner.|My lace was undone. I do not have laces. Moving on.','That bell was for me. I have asked it to ring once for you as well.','He waited for Pip at the corner to do up a lace. His shoes have no laces.'],
 ['It is cold, so I am wearing two scarves.|Mine’s got a hole in it.|Hold this one for me. I need my neck free for speed.','Beaten, and one scarf down.|Here, have it back.|Keep it. It clashes with my tape.','First, and slightly frozen. Stamp your feet and line up.','He wore two scarves to a race and went home with one. It clashed with his tape.'],
 ['I asked for a raise. They gave me a taller desk.|Can you see over it?|I can see you losing. No, that is a plant.','First prize is one coin.|Let’s split it. I’ll buy a bun.|Half a bun. So this is what it is like to win.','I win one coin. I have already spent it on a rematch.','The prize was one coin. They spent it on a bun and had half each.'],
 ['I clocked in early. Then I clocked out, so I could clock in again.|What for?|I like the noise. Ready? Clunk.','Clunk. That was you, winning.|You can do the next one.|Clunk. Thank you. I will sleep well.','I clocked the faster time. The clock and I are very close.','He clocks in twice because he likes the noise. Pip let him do the clunk.'],
 ['Everyone has gone home. We could race until the lights go out.|Don’t you want to go home?|There is only a stapler there. It does not race.','You win. It is very dark. Nobody saw.|The stars did.|Then I will ask them for the footage.','I win. It is quiet, winning. Shall we go again?','There is only a stapler waiting at his house. They raced until the lights went out.'],
 ['Testing. Testing. You are going to lose. Is this on?|It’s on in every room.|Then hello, everyone. I said “good luck.”','Listen. That is the sound of me not minding.|I can’t hear anything.|Exactly. It is new.','Please hold for applause. That was me. I used both paws.','He lost a race and listened to himself not minding. It was a new sound.'],
 ['My prediction is in this envelope. Open it at the end.|Does it say you’ll win?|It says what it says. I licked it myself.','Go on. Open it.|“Pip, by a bit.” You backed me!|I only read the odds. I do not argue with them.','The envelope was wrong. I have never been so cross about winning.','He sealed his prediction in an envelope. It said, “Pip, by a bit.”'],
 ['The second hand says nobody counts seconds.|You do.|I collect them. Some of my best ones are from these races.','You took my record. It had been up there a long time.|I’ll put yours next to it.|Next to it. Not under it. Yes. That would look right.','Ahead by a tick. I have saved you the tock.','Pip broke his record and hung it up beside the new one. Not under it.'],
 ['One last race. The winner gets Thursday off.|What about the loser?|Thursday off. I checked. It is an excellent rule.','Twenty races. I printed a program.|It says “with friends” at the bottom.|That is a typo. I have decided to leave it in.','I win a Thursday off and have nobody to spend it with. Rematch?','Twenty races. The last program said “with friends.” He called it a typo and left it in.']
];

// One short weekend per department roster. New players may meet him here first.
const WEEKENDS=[
 ['I am Redline. I correct things. On weekends I do it with a cape.|It’s Friday. I was just going home.|Not without my signature. I have taped it to the door.','You may go home. Straight home. No skipping.|I’m going to skip.|I knew it. I have put “skipped” in your file.','Nobody leaves yet. I did bring biscuits. They are also taped down.','He tried to cancel the weekend. Pip skipped home.'],
 ['I am Redline, and this is my revenge. I have a cape and a schedule.|The cape’s a tablecloth.|It is a cape until Monday. Then it has lunch.','Defeated. The cape is caught in the door.|Want a hand?|Yes. Gently. I only borrowed it.','Revenge is mine. I had it down for three o’clock.','His cape was a tablecloth and it got caught in the door. Pip let him out.'],
 ['Redline, compliance. I have practiced a wicked laugh. Ha. Ha. Ha.|You’re reading that off a card.|It says “pause for effect.” You are standing on my effect.','You have foiled me. Is “foiled” right? It is on the card.|That’s right.|Good. Then it says, “Same time next weekend.”','Ha. Ha. Ha. I had one left over and did not want to waste it.','He practiced a wicked laugh from a card. The card also said, “Same time next weekend.”'],
 ['I am Redline. I have taped up the whole weekend. Saturday fought back.|You missed a bit.|That is Sunday. I was saving it.','There. You can have your weekend back. It is a little sticky.|What about your weekend?|This was it. I had a very nice time.','The weekend stays shut. I left a small flap for air.','He taped up the whole weekend. Being foiled was the best part of his.'],
 ['They told me to switch off on weekends. I switched off the lifts.|They meant you, Redline.|I do not have a switch. I looked behind both ears.','The lifts are on again. I rode up and down for a while.|Was it fun?|It had its ups. That was a joke. The rest was downs.','I switched you off and on again. Have another go.','He was told to switch off, so he switched off the lifts. Then he rode them for an hour.'],
 ['Redline here. This weekend I am in charge. The chair spins.|Who made you the boss?|It was empty. It was also warm, and there was fur on it.','I do not recommend being in charge.|What happened?|People kept asking me things. Please take the chair.','As acting boss, I order a rematch. Please. It is quiet up here.','He put himself in charge for a weekend. He gave the chair back early.']
];

const split=s=>s.split('|').map((text,i)=>({who:i%2?'pip':'redline',text}));
const entry=(id,act,level,title,[before,after,lose,recap])=>({id,act,level,title,before:split(before),after:split(after),lose,recap});
export const SCENES=[
 ...[...REVIEWS,...pressReviews,...trainReviews,...millReviews,...draftReviews].map(([level,...rest],i)=>entry('b'+level,level<=300?0:level<=1000?1:level<=2000?2:level<=3000?3:level<=4000?4:level<=5000?5:level<=6000?6:7,level,'Review '+(level>5000?151+i-REVIEWS.length-pressReviews.length-trainReviews.length:i+1),rest)),
 ...RACES.map((rest,i)=>entry('r'+(i+1),ASIDE,5+i*50,'Race '+(i+1),rest)),
 ...WEEKENDS.map((rest,i)=>entry('w'+i,ASIDE+1,0,'Weekend '+(i+1),rest))
];
// Redline leaves portrait 1 after level 55, portrait 2 after 105, and so on.
export const portraitAt=i=>i*50+5;
export const REVIEW_LEVELS=REVIEWS.map(r=>r[0]);
const byId=new Map(SCENES.map(s=>[s.id,s]));
export const sceneById=id=>byId.get(id);
// The scene that belongs to a board, if any. Trials, dailies and demos have none.
export function sceneOf(s){
 if(!s)return;
 if(s.rival)return byId.get('r'+s.rival);
 if(s.weekEvent)return s.weekEvent==='revenge'?byId.get('w'+s.weekId%WEEKENDS.length):undefined;
 if(s.boss==null||s.custom||s.lab||s.testId||s.shift)return;
 return byId.get('b'+s.level);
}

// extras.redline holds {sceneId:true} for scenes already shown. It is optional:
// a save without it counts every review already won and every race already run.
export const sceneKey=k=>/^[brw](0|[1-9]\d{0,8})$/.test(k);
export function metRedline(save,id){
 if(save.extras?.redline?.[id])return true;
 const n=+id.slice(1);
 return id[0]==='b'?!!save.stars?.[n]:id[0]==='r'?(save.extras?.rivals?.[n]??0)>0:false;
}
export function markScene(save,id){
 if(!byId.has(id))return;
 save.extras??={};(save.extras.redline??={})[id]=true;
}
// Only a fresh, real attempt opens with dialogue.
export function sceneToShow(save,s){
 const scene=sceneOf(s);
 if(!scene||s.turn||s.introduced||s.status!=='playing'||s.practiceRival||s.practiceWeek||s.weekStage>0||metRedline(save,scene.id))return;
 return scene;
}
// A player whose update landed mid-story gets one line of catching up.
export function lastTime(save,scene){
 const i=SCENES.indexOf(scene),prior=SCENES[i-1];
 return scene.id[0]==='b'&&i>0&&!save.extras?.redline?.[prior.id]?prior.recap:'';
}

const NAME={redline:'Redline',pip:'Pip'};
const words=line=>'<b>'+NAME[line.who]+'</b> '+line.text;
// Pose hooks: idle, windup, strike, hurt, rage, defeated. Art can key off data-pose.
export const actor=(who,art,pose='idle')=>'<span class="rs-actor '+who+'" data-who="'+who+'" data-pose="'+pose+'">'+art+'</span>';
const bubble=(line,i,on)=>'<p class="rs-bubble '+line.who+(on?' on':'')+'" data-who="'+line.who+'" data-line="'+i+'">'+line.text+'</p>';

// Redline's face for a line: the words decide, and he softens as the story goes on.
export function moodOf(line,scene){
 const t=line.text,level=scene.level||0;
 if(/^(Ah|Oh|What|Wait)\b|\?!/.test(t))return 'surprised';
 if(/\b(sorry|apolog|blush|my ear|the hat|not wish|do not discuss|crumbs|leaves)\b/i.test(t))return 'embarrassed';
 if(/\?$/.test(t))return 'thoughtful';
 if(/!$/.test(t)||/\b(stop|never|wrong|disciplin|penalty)\b/i.test(t))return level<=1000?'angry':'smug';
 if(/\b(thank|friend|glad|like you|yes)\b/i.test(t))return 'happy';
 const calm=level<=300?['smug','angry']:level<=1000?['smug','thoughtful','smug','angry']:level<=2000?['thoughtful','smug','happy']:['happy','thoughtful'];
 return calm[Math.max(0,scene.before.filter(l=>l.who==='redline').indexOf(line))%calm.length];
}
const faceRedline=(stage,line,scene)=>{const art=stage.querySelector('.rs-actor.redline .boss-art');if(art&&line.who==='redline')art.dataset.pose=moodOf(line,scene)};

// One card for reviews, races and weekends. `facts` is the tally, `rules` the small print.
export function sceneCard({scene,level,title,art,rules='',facts='',recap='',go,room=''}){
 const [first]=scene.before;
 return '<div class="dk-card boss rs-card" style="'+room+'"><span class="dk-tab">'+level+'</span>'+
  '<section class="rs-stage" data-speaker="'+first.who+'" data-scene="'+scene.id+'" aria-label="Redline and Pip talking"><div class="rs-lines" aria-hidden="true">'+scene.before.map((line,i)=>bubble(line,i,!i)).join('')+'</div>'+
  '<div class="rs-cast" aria-hidden="true">'+actor('pip',art.pip)+actor('redline',art.redline)+'</div>'+
  '<div class="sr-only" role="status" id="rs-said">'+words(first)+'</div></section>'+
  '<div class="dk-sheet"><h2>'+title+'</h2>'+(recap?'<p class="dk-tip rs-recap"><b>Last time</b> '+recap+'</p>':'')+rules+facts+'</div>'+
  '<div class="rs-actions"><button class="dk-plain" data-action="start-board">Skip</button><button class="dk-go rs-next" data-go="'+go+'" aria-describedby="rs-said">Next</button></div></div>';
}
// A scene with no board behind it: everything they said, before and after. It comes with a portrait or a pin.
export function talkCard(scene,{art,key,set=''}){
 const lines=[...scene.before,...scene.after];
 return '<div class="dk-card boss rs-card" data-found="'+key+'"><span class="dk-tab">Redline drops by</span>'+
  '<section class="rs-stage" data-all data-speaker="'+lines[0].who+'" data-scene="'+scene.id+'" aria-label="Redline and Pip talking"><div class="rs-lines" aria-hidden="true">'+lines.map((line,i)=>bubble(line,i,!i)).join('')+'</div>'+
  '<div class="rs-cast" aria-hidden="true">'+actor('pip',art.pip)+actor('redline',art.redline)+'</div><div class="sr-only" role="status" id="rs-said">'+words(lines[0])+'</div></section>'+
  '<div class="rs-actions"><button class="dk-plain" data-action="found-done" data-id="'+set+'">Skip</button><button class="dk-go rs-next" data-go="'+(set?'Collect it':'Keep it')+'" data-then="found-done" data-id="'+set+'" aria-describedby="rs-said">Next</button></div></div>';
}
export function playScene(root){
 const stage=root.querySelector('.rs-stage'),next=root.querySelector('.rs-next');
 if(!stage||!next)return;
 const scene=byId.get(stage.dataset.scene),lines=[...stage.querySelectorAll('.rs-bubble')],said='all' in stage.dataset?[...scene.before,...scene.after]:scene.before;
 let i=0;
 faceRedline(stage,said[0],scene);
 const advance=e=>{
  if(i>=lines.length-1)return;
  // The click that reveals the last line must not also start the board.
  e.stopPropagation();
  lines[i].classList.remove('on');lines[++i].classList.add('on');
  stage.dataset.speaker=said[i].who;faceRedline(stage,said[i],scene);
  stage.querySelector('[role=status]').innerHTML=words(said[i]);
  if(i===lines.length-1){
   stage.querySelector('.rs-actor.redline').dataset.pose='windup';
   next.textContent=next.dataset.go;next.dataset.action=next.dataset.then||'start-board';
  }
 };
 stage.addEventListener('click',advance);next.addEventListener('click',advance);
 next.focus({preventScroll:true});
}
// After a win the lines sit still, all visible, above the usual buttons.
export const epilogue=scene=>'<div class="rs-after">'+scene.after.map(line=>'<p class="rs-said '+line.who+'">'+words(line)+'</p>').join('')+'</div>';

/* ---- Redline’s file, opened from the Stamps page ---- */
const beaten=(save,x)=>x.id[0]==='b'?!!save.stars?.[x.level]:x.id[0]==='r'?(save.extras?.rivals?.[x.id.slice(1)]??0)>0||!!save.stars?.[portraitAt(+x.id.slice(1))]||!!save.extras?.redline?.[x.id]:!!save.extras?.redline?.[x.id]||pinsWon(save).has(+x.id.slice(1));
export const fileEntries=save=>SCENES.filter(x=>beaten(save,x));
export const storySoFar=save=>fileEntries(save).filter(x=>x.act<ASIDE).at(-1)?.recap||'';
export function redlineFile(save,creature){
 const open=fileEntries(save),last=open.filter(x=>x.act<ASIDE).at(-1);
 const line=x=>'<details class="rs-entry"><summary><b>'+x.title+'</b><small>'+(x.act<ASIDE?'Level '+x.level.toLocaleString('en-US'):x.recap)+'</small></summary>'+(x.act<ASIDE?'<p>'+x.recap+'</p>':'')+
  '<div class="rs-after">'+[...x.before,...x.after].map(l=>'<p class="rs-said '+l.who+'">'+words(l)+'</p>').join('')+'</div></details>';
 return '<h2>Redline’s file</h2><div class="rs-sofar">'+creature(24)+'<div><h3>The story so far</h3><p>'+(last?last.recap:'Nothing on him yet. He turns up at level 30 with a lot of tape.')+'</p></div></div>'+
  ACTS.map((name,act)=>{
   const group=open.filter(x=>x.act===act),all=SCENES.filter(x=>x.act===act).length;
   return group.length?'<details class="rs-act" '+(act===last?.act||!last?'open':'')+'><summary><b>'+name+'</b><small>'+group.length+' of '+all+'</small></summary>'+group.map(line).join('')+'</details>':'';
  }).join('')+'<button class="primary" data-action="close">Close the file</button>';
}
