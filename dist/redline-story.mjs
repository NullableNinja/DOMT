import {pinsWon} from './pins.mjs';
// Redline’s story. Lines alternate speakers, Redline first, split by a bar.
// Nothing here touches boards, rewards or moves.
// His file on Pip, the carrot, Rule 12, the crooked ear and the red pencil all
// pay off later. Read the recaps in order before changing one.
import {onVolume} from './volumes.mjs';
export const ACTS=['The correction officer','The independent inspector','A day at the park','The letter','The column','Eleven letters','The river','First drafts','Races','Weekends'];
// The mill’s reviews start at 151 whether or not the volume before it has shipped.
// Races and weekends stand apart from the story and come last.
const ASIDE=ACTS.indexOf('Races');

// [level, before, after a win, after a loss, story so far]
const REVIEWS=[
 // Cases 1-300. He is guarding the CEO's door and cannot say so.
 [30,'I am Redline. I correct mistakes. Stop now, or your professor stays taped up.|I’m Pip. I’ll just have to untape him. Your ear is crooked, by the way.',
  'Take the owl. Keep your pencil. I am starting a file on you.|Is it a nice file?|It has one page. The page is cross.',
  'That was your first go. I marked it in pencil. Pencil rubs out.|Again? I will wait. I brought a chair, and a small chair for my pencil.',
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
  'He was given his first day off. He framed it instead of taking it.']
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
// Thirty reviews in every thousand levels. Later volumes bring theirs along.
const review=(n,[level,...rest],k)=>entry('b'+level,level<=300?0:n,level,'Review '+((n-1)*30+k+1),rest);
export const SCENES=[
 ...REVIEWS.map((row,k)=>review(1,row,k)),
 ...RACES.map((rest,i)=>entry('r'+(i+1),ASIDE,5+i*50,'Race '+(i+1),rest)),
 ...WEEKENDS.map((rest,i)=>entry('w'+i,ASIDE+1,0,'Weekend '+(i+1),rest))
];
// Redline leaves portrait 1 after level 55, portrait 2 after 105, and so on.
export const portraitAt=i=>i*50+5;
export const REVIEW_LEVELS=REVIEWS.map(r=>r[0]);
const byId=new Map(SCENES.map(s=>[s.id,s]));
onVolume(({n,reviews=[]})=>{
 const more=reviews.map((row,k)=>review(n,row,k));
 // Races and weekends stay last.
 SCENES.splice(SCENES.findIndex(x=>x.act>=ASIDE),0,...more);for(const x of more)byId.set(x.id,x);
 if(n<=3)REVIEW_LEVELS.push(...reviews.map(r=>r[0]));
});
export const sceneById=id=>byId.get(id);
// The scene that belongs to a board, if any. Trials, dailies and demos have none.
// A loss can have words of its own for the first time. They stand before the ones for every time after.
export const loseLine=(scene,losses=1)=>{const said=scene?.lose?.split('|')||[];return losses>1?said.at(-1):said[0]};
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
