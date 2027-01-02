import {staffLevels} from './arrivals.mjs';
import {bossAt,seatOf} from './boss-order.mjs';
import {onVolume,TITLES,CAMPAIGN_LENGTH} from './volumes.mjs';
// One branch per fifty levels. A chapter is ten cases, ending in an intervention.
// Art ids are stable save ids: v1 players keep their original six co-workers.
export const DEPARTMENTS=[
 ['Lost & Found','The Sorting Hall','#429c8d','Reunite the socks and find out who misplaced the office.'],
 ['Accounting','The Counting House','#cf7841','The petty cash is becoming vindictive. Follow the receipts.'],
 ['Human Resources','The Break Room','#c95778','Someone filed the staff under office supplies.'],
 ['Records','The Stacks','#8370b3','Recover the originals before the shredder gets seconds.'],
 ['IT Support','The Server Garden','#3f92bf','Bring the help desk back online. Then help the desk.'],
 ['Executive','The Corner Office','#c19a3d','Track a signature to the very top of the food chain.']
].map(([name,landmark,color,desc])=>({name,landmark,color,desc}));
export const departmentIndex=level=>Math.floor((level-1)/50)%6;
export const EQUIPMENT=[
 ['Brass key','Start with 3 skill charge.'],
 ['Receipt roll','Earn 10 extra coins for each new case.'],
 ['Tea trolley','Play a level again and get one extra move.'],
 ['Index cards','Gain 2 extra skill charge per clearing move.'],
 ['Turbo modem','Start with 5 more skill charge.'],
 ['Corner desk','Face a boss again and get two extra moves.']
].map(([name,desc])=>({name,desc}));
// Recomputed from first clears so imported progress and replaying never double-pay.
export function officeStatus(save,i){
 let wins=0,stars=0;
 for(let level=i*50+1;level<=i*50+50;level++){
  const value=save.stars[level]||0;
  if(value)wins++;
  stars+=value;
 }
 return {wins,stars,stage:Math.floor(wins/10),open:save.highest>i*50,equipped:wins===50,next:Math.min(50,10*(1+Math.floor(wins/10)))};
}
// [portrait, chapter, name, job, hazard, complaint, admission]
const hearings=[
 [1,'The First Fold','Emberfold','Fire drill coordinator','scorch','The fire drill is scheduled for nine. I brought my own fire.','The emergency exit sign points into an unclaimed box.'],
 [2,'Handle With Care','Boximus','Parcel inspector','crate','I cannot release that box until it releases me.','The box contains a map, a teabag and eleven square feet of office.'],
 [3,'Night School','Professor Hoot','Night supervisor','ink','You must pass a written exam to borrow this pen.','Hoot inks the map. A very hungry desk is sitting on the evidence.'],
 [4,'Unclaimed Lunch','Nibble','Desk drawer','glue','I can account for every sandwich except the delicious ones.','Inside the bottom drawer, Pip finds a sock with a return address.'],
 [6,'The Missing Pair','The Sock Collector','Head of Lost & Found','ribbon','Apply for permission to defeat me. One copy per foot.','Two socks walk out together. One is carrying a suspiciously heavy invoice.'],
 [5,'Compound Interest','Sporelord','Growth specialist','slime','I grew the petty cash by watering it twice a day.','Sprouting coins lead right to a little pearl-handled till.'],
 [7,'Petty Cash','Pearl','Office treasurer','crate','I give you my word. It counts as legal tender.','The missing invoice shows a charge for counting the invoice.'],
 [8,'Carry the One','Abacus','Senior counter','ink','Please collect the one. I have carried it since Tuesday.','The one claims a mileage allowance. The numbers do not add up.'],
 [21,'Binding Agreement','Stapleton','Contractor','staple','You signed here, here and halfway through my sandwich.','A three-page bill comes apart. Every page says page two.'],
 [9,'Books on Trial','The Auditor','Chief of Accounting','wax','You spent two stamps on a one-stamp problem. Explain.','A single receipt survives. HR has bought the entire staff.'],
 [10,'Mandatory Fun','Pep','Morale officer','bubble','Your smile is three minutes late.','The attendance sheet lists the whole staff under stationery.'],
 [11,'Split Shift','Rota','Scheduling officer','crate','You are working your day off. On the bright side, it is a short day.','Pip has been assigned to sharpen the pencils. Pip is listed as a pencil.'],
 [19,'Exit Interview','Stampede','Stamp specialist','ink','Please stand still while I approve your departure.','One stamp later, the staff are officially people again. Except the delivery team.'],
 [20,'Reply All','Memo','Message carrier','glue','This meeting could have been a pigeon.','The last pigeon arrives with a note requesting permission to leave.'],
 [12,'A Word With HR','Karen','Destroyer of Morale','ribbon','Choose a more appropriate time to enjoy yourself.','Karen signs the release. The original has already gone to Records.'],
 [13,'Open and Shut','Tabby','File clerk','paperwork','I fit in this drawer. The files will have to find another home.','A loose tab leads to the archive. Something has been eating the labels.'],
 [14,'A Light Snack','Dusty','Archive keeper','crate','These papers are strictly for internal consumption.','Dusty coughs up a table of contents. The entire third floor is missing.'],
 [3,'Fine Print','Dean Hoot','Tiny type expert','ink','You agreed to this part when you blinked.','A magnifying glass reveals a conveyor belt in the footnotes.'],
 [2,'Deep Storage','Boximus Prime','Senior parcel inspector','frost','That floor is in cold storage. Keep the door closed.','The floor thaws out, revealing rows of paper teeth.'],
 [15,'Last Shreds','The Shredder','Director of Records','ribbon','The original is safe. Which half would you like?','Pip tapes the tiny strips together. They spell out a help desk ticket number.'],
 [16,'Missing Bytes','Byte','Bug collector','blackout','I have eaten three bugs today. The printer still squeaks.','A fourth bug hops out of the toner and runs down the cable.'],
 [17,'Hold Music','Ping','Switchboard operator','crate','Your call is important. I wrote you a twelve-hour song.','At the end of the chorus, a human voice whispers a password.'],
 [8,'Mouse Trouble','Abacus II','Wireless mouse','ink','Have you tried feeding me cheese and turning me back on?','The little arrow starts moving. It points straight at the ceiling.'],
 [10,'System Restart','Pep 2.0','Reboot officer','glue','Help me turn the building off and on again.','The lights come back on. There is one unread ticket. It is enormous.'],
 [18,'Still Pending','The Eternal Ticket','Head of IT Support','overtime','We have closed your request because it is still open.','The ticket names the person who authorized everything. The signature is a paw print.'],
 [19,'Rubber Stamp','Stampede Jr.','Approval officer','scorch','The stamp gets hot after the first thousand approvals.','Only one approval is missing. Someone has stolen the ink pad.'],
 [20,'Air Mail','Memo Express','Executive courier','crate','The ink pad is out for delivery. So is the delivery van.','An entire van lands on the roof. It is addressed to a stapler.'],
 [21,'Loose Ends','Sir Stapleton','Board secretary','ink','The minutes are ready. The hours will take a little longer.','The final page says there has never been a meeting.'],
 [22,'Acting Director','Vice','Deputy to the deputy','glue','I am one promotion away from being somebody else’s problem.','Vice steps aside. A single black cat is sitting on a warm photocopier.'],
 [23,'Permission to Win','The CEO','CEO of Absolutely Nothing','scorch','You may defeat me as soon as I receive my signed permission to lose.','The CEO signs with a paw. Pip hangs the permission slip over the door. A new case slides underneath it.']
];
const fieldNames={scorch:'scorched paper',crate:'crates',ink:'ink',glue:'glue',ribbon:'ribbons',slime:'slime',staple:'staples',wax:'wax',bubble:'bubbles',paperwork:'paperwork',frost:'frost',blackout:'blackouts',overtime:'overtime'};
const phase=['Gravity turns sideways.','A new stitched seam appears.','Gravity reverses and pieces change color.','Frost joins the attack.','Glue joins the attack.'];
const redlineCases=[30,60,90,120,160,190,220,260,290];
const objections=[
 'Your margins are crooked. I will straighten them personally.',
 'I see you kept the pencil. I kept your file.',
 'You left a space blank. That was my favorite space.',
 'I have penciled you in for a disciplinary breakfast.',
 'I found a typo in my own name. You are under investigation.',
 'I am crossing out the archive. It is quicker than reading it.',
 'The password needs one uppercase carrot.',
 'I drew a line between us. You keep matching through it.',
 'I was trying to keep you out of that office. The cat eats pencils.'
];
export const BOSSES=hearings.map(([sprite,,name,title,hazard,intro,defeat],i)=>{
 const kind=i===29?0:i%5,permit=i===4||i===29;
 const ability='Adds '+fieldNames[hazard]+'. At half health, '+(i===29?'frost joins and gravity reverses.':phase[kind].toLowerCase())+(permit?' Clear the permit before the final hit.':'');
 const rival=redlineCases.indexOf((i+1)*10);
 if(rival>=0)return {sprite:24,recruit:sprite,rival:true,name:'Redline',title:'Compliance hare · Review '+(rival+1),hazard:'tape',intro:objections[rival],defeat:rival===8?'Redline hands over the key and a spare eraser. “Tell the cat I resigned.”':name+' is free of the red tape. '+defeat,ability:'Throws red tape in a slanted line. Match beside it to free the pieces. At half health, three pieces at a time.',kind,permit};
 return {sprite,recruit:sprite,name,title,hazard,intro,defeat,ability,kind,permit};
});
export const REGIONS=hearings.map(([,name],i)=>{
 const d=DEPARTMENTS[Math.floor(i/5)];
 return {...d,name,landmark:d.name+' · '+name,department:d.name};
});
// The crew. Everyone brings the same two extra moves and a skill that works once a level, so nobody
// is simply bigger: they differ in what the skill does, how soon it is ready and what they pay.
// Three share each kind of skill. The quick one pays nothing, the slowest pays most.
// [name, job, skill, kind (crew.mjs), pieces until ready, coins per first win]
export const COMP=[
 ['Pip','Intake clerk','Quick snip','square',20],
 ['Emberfold','Fire warden','Fire line','lines',34],
 ['Boximus','Parcel inspector','Box cutter','mend',22],
 ['Professor Hoot','Night supervisor','Moonburst','near',34],
 ['Nibble','Hungry drawer','Snack attack','square',32,10],
 ['Sporelord','Growth specialist','Wild growth','paint',32],
 ['Sock Collector','Pairing expert','Double darn','paint',26],
 ['Pearl','Treasurer','Petty cash','near',42,15],
 ['Abacus','Senior counter','Long division','lines',28],
 ['Auditor','Chief accountant','Red pen','mend',44,20],
 ['Pep','Morale officer','Pep rally','paint',38,5],
 ['Rota','Scheduler','Short shift','pause',25],
 ['Karen','HR director','Formal warning','mend',30,5],
 ['Tabby','File clerk','Paper clip','pair',22],
 ['Dusty','Archive keeper','Mothball','pause',33,5],
 ['Shredder','Records director','Fine strips','lines',22],
 ['Byte','Bug collector','Hot fix','planes',36,10],
 ['Ping','Switchboard operator','Dial tone','planes',30],
 ['Eternal Ticket','IT director','On hold','pause',40,10],
 ['Stampede','Approval officer','Official seal','square',26,10],
 ['Memo','Courier','Air drop','planes',24],
 ['Stapleton','Contractor','Binding clause','pair',30],
 ['Vice','Acting director','Honk','near',28],
 ['CEO','Executive cat','Executive order','pair',40,20]
].map(([name,title,skill,tool,cost,scraps=0],sprite)=>{
 // first: the floor they work on. unlock: when they join, see arrivals.mjs.
 const first=sprite?(BOSSES.findIndex(b=>b.recruit===sprite)+1)*10:0,unlock=staffLevels[sprite]||0;
 const desc=['Ready after '+cost+' pieces',scraps&&'+'+scraps+' coins per new win'].filter(Boolean).join(' · ');
 return {sprite,first,unlock,name,title,moves:2,skill,tool,cost,scraps,desc};
});

// The first six departments keep their save IDs, artwork, staff and equipment.
// Each returning department takes a different assignment on its next circuit.
export const VOLUMES=[
 ...DEPARTMENTS.map(d=>d.name),
 'Rain Check','Small Change','Lunch Break','Sea of Paper','Low Battery','Last Call',
 'Cold Snap','Pay Day','Borrowed Time','Night Shift','Quiet Hours','The Seal',
 'The Missing Day','Time Served',...TITLES
];
export const NEW_CHAPTERS=[];
const COVER=['{n} is with you today, so you get me.','{n} is off being helpful. I am covering.','They said {n} would be here. Oh. There, next to you.'];
// The lines of a boss who stands in for the coworker on duty, or who was here before boss-order.mjs.
const fillingIn=(boss,s,end)=>({...boss,defeat:end||boss.defeat,...(s.boss===seatOf(s.level)||!s.partner?{}:{intro:COVER[Math.floor(s.level/10)%3].replace('{n}',COMP[s.partner].name)})});
export function bossFor(s){
 const boss=BOSSES[s.boss],page=Math.floor((s.level-1)/10);
 if(boss&&!boss.rival&&!s.shift&&!s.lab&&s.level%10===0&&s.boss!==bossAt(s.level))return fillingIn(boss,s,NEW_CHAPTERS[page-30]?.end);
 const chapter=NEW_CHAPTERS[page-30];
 if(!boss||!chapter||s.level%10||s.shift||s.lab||s.boss!==bossAt(s.level))return boss;
 const ability=s.finale&&[3000,6000].includes(s.level)?'Adds scorched paper. At half health, frost joins and gravity reverses. Clear the permit before the final hit.':
  s.finale&&[2000,5000].includes(s.level)?'Adds ribbons. At half health, frost joins and gravity reverses.':s.finale?'Adds wax. At half health, frost joins and gravity reverses.':
  s.boss===29?'Adds scorched paper. At half health, gravity turns sideways. Clear the permit before the final hit.':boss.ability;
 return {...boss,ability,intro:chapter.face.slice(1,-1),defeat:chapter.end,title:boss.rival?'Compliance hare · Review '+chapter.review:boss.title};
}
// Each entry gives the map title, opening memo, clues after 3 and 6 cases,
// the guardian's challenge and the resolution after the tenth case.
const missingDay=[
 // Rain Check · Lost & Found
 ['Rain Check','The case under the door is dripping. Somebody lost a whole Thursday.','A small umbrella opens inside the folder.','The Sock Collector is wringing out his left ones.','Dry feet are a privilege. Please apply at the puddle.','Pip shakes the umbrella. A tiny brass key drops out.'],
 ['Left Luggage','The brass key has a luggage tag the size of a suitcase.','Box 14 rattles when Pip says Thursday.','Byte is inside, asking for a password.','I have scanned this suitcase. It contains a suitcase.','The suitcase holds a row of empty hangers. One is ticking.'],
 ['Off the Hook','Redline is hanging by his ears in the cloakroom.','The hare has a new job as an independent inspector.','He has taped off the entire month.','I charge by the hour. Someone owes me twenty-four.','Redline agrees to help. A trail of wet footprints leads under a desk.'],
 ['Slip of Paper','The wet footprints end at a slippery drawer.','A corner of Thursday sticks out of Nibble’s mouth.','Pip offers a dry biscuit in exchange.','Can I keep the bit with lunch on it?','The scrap is a claim ticket for two very large socks.'],
 ['Wet Laundry','A pair of socks is taking up three drying racks.','The left sock weighs exactly one pound.','The right one jingles when it walks.','Both feet need a release form. You know the drill.','A purse tumbles from the toe. Each coin is marked ONE MINUTE.'],
 // Small Change · Accounting
 ['Small Change','Pip takes the purse to Accounting. It has a leak.','Minutes roll under the counter.','Redline puts a strip of tape across the exit.','Nobody leaves until we count the loose seconds.','The purse is six minutes short. Pearl offers to check her pockets.'],
 ['Pocket Watch','Pearl empties a pocket. Pep cheers for every coin.','Three coins are warm. Three are still running.','Pip coaxes the last one out with a magnet.','Those minutes are on a fun run! Keep up!','The six coins fit neatly into a watch. Its hands point to the bank.'],
 ['Teller Tales','There are twelve teller windows. All are on break.','Each window opens for one minute per hour.','The Eternal Ticket is waiting in all twelve lines.','I was here first. I was here before the windows.','A deposit slip shows Thursday going into an account called Lunch.'],
 ['On the Record','Redline threads the receipt roll onto a projector.','A year of lunches flickers on the wall.','Every Thursday the picture goes blank.','Hold still. You are standing in the soup.','The final frame shows two people using the same meal voucher.'],
 ['Double Entry','Pip submits two expenses for one bowl of soup.','Both receipts bear the same red seal.','The Auditor tries to separate them with a ruler.','Which one of you ate the reflection?','Steam lifts the second receipt. A lunch invitation hides underneath.'],
 // Lunch Break · Human Resources
 ['Soup of the Day','The canteen has been serving Wednesday’s soup for two days.','The lunch bell is sitting in the stockpot.','Pearl hands Pip a ladle, and a bill for the ladle.','The soup is free. The spoon is a deposit.','Pip fishes out the bell. A name badge is stuck to its clapper.'],
 ['Name Tags','The badge reads Thursday, Temporary Staff.','Redline has pinned a badge to every chair.','One chair is trying to sneak out.','No badge, no beans.','The chair owns up. Thursday gave it a seat at the staff table.'],
 ['Bean Counter','Pip pulls up the chair and spills a tin of beans.','Every bean carries a tiny approval mark.','Boximus is packing each bean in a box of its own.','This bean goes this way up.','The last bean is stamped RETURN TO SENDER. Memo knows the address.'],
 ['Going Up','Memo rides the service lift with a cart of empty bowls.','A hidden button reads Between Meals.','The lift stops at an unlisted floor.','If anyone asks, this is a very tall sandwich.','Beyond the doors stands a locker marked Night Shift.'],
 ['Night Clothes','The night locker holds a dressing gown and one tie.','A brass plate on the tie reads Records.','Karen insists on checking the new uniform.','The slippers are formal after six.','The dressing gown has a trunk ticket sewn into its lining.'],
 // Sea of Paper · Records
 ['Sea Chest','Pip finds the trunk floating in a sea of old forms.','Redline makes a little raft out of his clipboard.','Something inside the trunk knocks twice.','If you hear a third knock, start rowing.','Out springs a folded map. A dotted line runs across the shelves.'],
 ['Book Crossing','The Auditor runs a hardback ferry through the stacks.','Pip buys a crossing for one bookmark.','The ferry runs aground on a dictionary.','We are sinking in good order. Please sign for the water.','The definition of Thursday has been neatly cut out.'],
 ['Top Shelf','A bit of the missing definition hangs from the rafters.','Pip stacks dictionaries into a ladder.','Abacus counts the rungs. One of them is a cookbook.','I counted you going up. I have not counted you down.','The scrap mentions the office clock and a book of maintenance logs.'],
 ['Heavy Reading','The maintenance log takes three people to open.','Redline uses his ears to hold the place.','A cable runs out of the spine.','Do you smell hot paper?','The log says the clock has been running on borrowed power.'],
 ['Paper Jam','The cable disappears into a forest of paper strips.','The Shredder is chewing a wiring diagram.','Pip sorts the strips by tooth mark.','I was promised a balanced diet of both sides.','The diagram reveals an emergency power button in IT.'],
 // Low Battery · IT Support
 ['Power Nap','Stampede has fallen asleep on the emergency button.','A little light blinks under his chin.','Every blink costs a minute.','Five more minutes. I have already approved them.','The button lights up. The office clock sends a distress signal.'],
 ['Poor Reception','Redline stretches a long antenna between his ears.','The signal comes through in tiny bursts.','Pip writes each beep on a sticky note.','I can hear the weather in the next building.','The clock wants someone to unplug cable number eight.'],
 ['Crossed Wires','Every cable in the rack is labelled eight.','Dean Hoot sends Pip along the first one.','Pip comes back on the last one.','It is a loop. See also: loop.','Pip unplugs both ends. A backup starts to print.'],
 ['Save As','A paper copy of Thursday rolls out of the printer.','The ink fades whenever Pip looks away.','Pearl offers to keep the page in her safe.','I only lend paper. The interest is one Thursday.','A single line survives. Ask Support about the extra day.'],
 ['Open Ticket','The help desk has been waiting for Pip since last week.','The ticket number is a familiar date.','The file is too heavy to drag into the inbox.','Please describe your problem in one calendar year or less.','A note from the top floor asks for a meeting before the last bell.'],
 // Last Call · Executive
 ['Last Call','Redline reaches the boardroom just as the bell rings.','Nobody else has arrived.','An echo answers from inside the bell.','I move to give the echo a vote.','The echo says it mailed the invitations on Thursday.'],
 ['Dead Letters','Dusty has been saving a whole bag of undelivered invitations.','Pip checks every address.','Each letter is addressed to yesterday.','I only licked the envelopes. Most of them.','A single reply leaks blue ink onto Pip’s paws.'],
 ['In Writing','The reply has been signed over a puddle of ink.','Emberfold offers to dry it. Pip moves the paper back a little.','The signature seeps through in reverse.','I dry things all the time. Some of them are still here.','Pip holds it up to the light. A paw print and an empty chair appear.'],
 ['Musical Chairs','The chair at the head of the table is spinning.','Redline catches it with a loop of tape.','A draft blows up from under the cushion.','When the music stops, sit on the paperwork.','A tiny paw pulls the cushion shut. Pip hears a guilty purr.'],
 ['Cat Mail','The CEO has been sleeping on an outbox full of Thursdays.','Each envelope asks for a day off.','Pip presents the old permission slip.','Fine. You may send one message to everyone.','The CEO mails the requests. A cold wind sends a mitten back up the chute.'],
 // Cold Snap · Lost & Found
 ['Cold Snap','Snow is falling indoors. Sir Stapleton has fastened the curtains.','A wet thumbprint appears on the mitten.','It points at the parcel room.','One mitten is a loose end. I do not care for loose ends.','Pip warms the thumb. A delivery number appears.'],
 ['Glove Box','Stampede stamps a parcel full of right gloves.','The missing left gloves are visible through the ice.','Pip knocks. The gloves wave back.','Approved. Approved. Approved. Now the other hand.','The gloves point down a frozen passage to the post chute.'],
 ['Thin Ice','Redline tests the ice with a long pencil.','An envelope slides under his feet.','More mail is trapped beneath the floor.','I am putting this investigation on skates.','Pip follows the current to a bridge made of drawers.'],
 ['Toll Bridge','Nibble asks a biscuit toll to cross the bridge.','The last drawer is stuck half open.','Pip sees a folded boat in the gap.','The fare includes a very short cruise.','The boat carries Pip out to two islands of unclaimed laundry.'],
 ['Island Time','The Sock Collector has set a clock on each island.','One reads Wednesday. The other reads Friday.','Both clocks have a coin slot.','A pair of fares will get you home.','Pip pays the crossing. A till rings in the distance.'],
 // Pay Day · Accounting
 ['Pay Day','Redline pulls open the till. It is full of pay stubs.','Every stub has an extra fold.','Under each fold is a tiny deduction.','Someone is taking a minute from every shift.','The deductions all go to a fund for rainy days.'],
 ['Sliding Scale','Pearl weighs a day’s wages against a storm cloud.','The cloud gets heavier as the line grows.','Pip turns the scale over.','Please declare any thunder in your pockets.','The scale hides a ribbon with one knot for every unpaid minute.'],
 ['Cutbacks','The Shredder offers to divide the ribbon equally.','The knots keep sliding together.','Pip measures the ribbon against a clock face.','I can do halves. And then halves of those.','The missing minutes make a whole day. Someone saved it on purpose.'],
 ['Split Decision','Redline finds the fund locked in a cut-glass safe.','A dozen tiny Pip reflections ask for the key.','One of them points to the floor.','You check your side. I will check all the others.','The safe opens onto a spiral stair down to the payroll office.'],
 ['Round Trip','Pip brings the day to the Auditor for a refund.','The refund form is already signed.','Every member of staff has left the payee blank.','I need a name before I can give anyone a Thursday.','The Auditor sends Pip to find the first person who clocked in that day.'],
 // Borrowed Time · Human Resources
 ['Time Cards','Pep has made a wall of time cards in the shape of a smile.','One card is punched at exactly midnight.','Its name is hidden by a shiny star.','That star is for perfect attendance.','The card belongs to the night porter. Nobody has seen them in daylight.'],
 ['Window Seat','Redline keeps watch at the porter’s window.','A silhouette waves from the other side.','Pip slides a note through the gap.','I have been waving at my reflection for an hour.','A folded heart comes back. It says THANK YOU on both sides.'],
 ['Heart to Heart','Pip asks Byte to scan the heart for fingerprints.','The scan reveals a list of little errands.','Each one is marked done before dawn.','Somebody even dusted my keyboard.','The night porter has been covering everyone’s extra shifts.'],
 ['Local Time','Dusty finds postcards from six different time zones.','Each card shows the same office at night.','A small figure turns on a light in every picture.','I saved you the best ones. The corners were delicious.','The last card shows the porter waiting for the morning bell.'],
 ['After Hours','Karen checks the porter’s hours. The page rolls down the hall.','The porter has never taken a day off.','The staff have been saving one up as a surprise.','Please keep the surprise out of the minutes.','Karen hands Pip a paper lantern and a key to the night shift.'],
 // Night Shift · Records
 ['Lantern Walk','Redline lights a path through Records with paper lanterns.','One lantern floats away on its own.','A tiny broom is sweeping the shelf below it.','Quiet now. We are following a light.','The light stops at a moon painted on the wall.'],
 ['Moonrise','Memo Express flies into the painted moon. It opens like a window.','Behind it is a desk with a cup of cold tea.','Pip finds a diary under the saucer.','The moon was not on my route. I would do it again.','The last entry trails off into the margin.'],
 ['Margin Notes','The Eternal Ticket is still waiting on page one of the diary.','A whole second diary fits in the margin.','The entries are in the porter’s hand.','You are reading ahead of me. There is a line.','The porter has been trying to return a borrowed day to the library.'],
 ['Overdue','Redline spots a library book in the returns slot.','The title reads How to Take a Day Off.','Every page has been carefully studied.','I am prepared to waive the late fee.','The last step says to leave instructions for a stand-in.'],
 ['Upstairs','A sloping pile of instructions leads to the Shredder.','The porter left a page for every job.','Pip rescues a list of people who can help.','This one tastes like coffee.','The first job is to listen for faults in the server room.'],
 // Quiet Hours · IT Support
 ['Quiet Hours','Boximus has packed the porter’s headphones with great care.','A low hum fills the left ear.','The right ear hears someone humming along.','I packed the hum as well. It was loose.','Pip marks the right cable. Its light flashes in time.'],
 ['Light Signals','Redline decodes the blinks with his pocket mirror.','A row of lights answers across the room.','Pip turns off the overhead lamp.','My badge has never shone so brightly.','An arrow of lights points behind the switchboard.'],
 ['Follow Me','Abacus II has drawn a trail of arrows for the stand-in.','Each arrow points at a button to press.','The last arrow points up.','The manual calls this step a leap of faith.','Pip reaches up and unfolds a pair of paper wings.'],
 ['Soft Landing','Pep 2.0 shows Pip how to glide between the humming racks.','A draft lifts the wings above the desks.','Pip spots the night mail waiting below.','Whisper a cheer for the landing!','Pip lands on a mail cart and rolls straight into Support.'],
 ['Night Delivery','The last task is delivering all the unanswered tickets.','The Eternal Ticket is first in line.','Pip files a reply on behalf of the whole office.','Can anyone here cover a Thursday?','Every department signs up. Only the official seal is missing.'],
 // The Seal · Executive
 ['Official Seal','Redline has found the seal locked in a display case.','The lock requires a sealed request.','Pip inspects the foot of the case.','That is a very fine example of my old work.','A spare seal has been sent by express mail.'],
 ['Carbon Copies','The Auditor needs the express parcel signed for twice.','One signature is a very convincing carbon copy.','Both of them belong to one flat blue parcel.','I checked the copy against the copy. They agree.','The parcel contains a set of instructions for assembling a stamp.'],
 ['Assembly Line','Emberfold warms the wax for the new seal. Most of it, anyway.','Six pieces of handle snap together like a puzzle.','The wax is ready. So is the desk, by the smell of it.','Nobody panic. This is the good kind of smoke.','Pip presses the seal. The imprint reads SEE FOOTNOTE.'],
 ['See Footnote','Redline finds the footnote in an open notebook.','It sends him to a second notebook.','Pip brings both books together.','I recognize this handwriting. Please accept my regrets.','A tab between the covers leads to the CEO’s personal file.'],
 ['Hidden Clause','The CEO is using the file as a pillow.','Pip unfolds the secret flap behind the signature.','The porter must agree to take the day.','Ask them yourself. Try the clock tower.','The cat stamps the leave form and gives Pip a key on a winding chain.'],
 // The Missing Day · Lost & Found
 ['Clock Tower','The tower bell is caught between two beats.','Sir Stapleton bows to every stair on the way up.','Pip hears someone sweeping above them.','I shall hold the tower together. It is what I do.','At the top, the winding key opens a door shaped like an hourglass.'],
 ['Nine to Five','Byte is sorting the lost hours. Some are still loading.','These hours have been waiting months for delivery.','Pip offers to take the whole consignment.','I restarted noon. It came back as midnight.','A narrow passage leads to the lost hours desk.'],
 ['Shift Change','Redline rings the desk bell. A little paper mouse peeks out.','Pip shows the porter the signed leave form.','The mouse looks worried about the sweeping.','I have a broom and a gap in my schedule.','Redline takes the broom. The porter asks who will mind the clock.'],
 ['Keeping Time','Nibble has been chewing the handle of a time stamp.','Pip fits the handle onto the clockwork.','The desk drawer starts ticking happily.','I can do the hours. You do the minutes.','The clock ticks again. The mouse adds a tiny paw print to the form.'],
 ['Standstill','The Sock Collector fits two woolly brakes to the clock.','The office stands still for one long breath.','Pip offers the mouse a choice of any day.','Both hands are free. Take your time.','The mouse chooses Thursday. Now someone must put it back in the week.'],
 // Time Served · Accounting
 ['Turn Back Time','Redline helps Pip wind the minute hand backwards.','An hour slips into place between Wednesday and Friday.','Another follows, then another.','I am crossing out every meeting I see.','The clock has its day back. The staff need a little advance notice.'],
 ['Flight Notice','Pep folds twenty notices into paper planes.','An open window gives them a flying start.','The last plane circles the payroll desk.','Three cheers for the day off! Quiet ones! It is a day off!','One plane lands on the alarm clock beside the porter’s bed.'],
 ['Sleep In','Dean Hoot reads the alarm clock a bedtime story.','Pip slips a soft sock over each bell.','The mouse turns over and sighs.','Chapter nine. The sheep. There were several.','The sun comes up on a very quiet Thursday.'],
 ['Full Circle','Redline leads the volunteers through their first shift.','Every job has a name next to it.','Even the cat is working the mail chute.','I may frame this rota.','One last entry needs closing. The Auditor has set out two desks.'],
 ['Time Served','Pip lays the original case on the Auditor’s desk.','The mouse has sent a postcard from the park.','It shows a tiny boat sailing under an umbrella.','One day paid. One day taken. Shall we close the book?','Case 1,000 filed. Thursday is back. Pip takes the afternoon off. At the second desk, a new folder opens by itself.']
];
let reviews=BOSSES.filter(b=>b.rival).length;
const chapterOf=([name,intro,third,sixth,line,end],page)=>{
 const d=DEPARTMENTS[Math.floor(page/5)%DEPARTMENTS.length],chapter={intro,third,sixth,face:'“'+line+'”',end};
 if(BOSSES[page%BOSSES.length].rival)chapter.review=++reviews;
 return [chapter,{...d,name,landmark:d.name+' · '+name,department:d.name,desc:intro}];
};
for(const row of missingDay){
 const [chapter,region]=chapterOf(row,REGIONS.length);
 NEW_CHAPTERS.push(chapter);REGIONS.push(region);
}
// Chapters of a volume that is still on its way have a plain page, and get their words when it arrives.
const FIRST_NEW=REGIONS.length-NEW_CHAPTERS.length;
while(REGIONS.length<CAMPAIGN_LENGTH/10){
 const page=REGIONS.length,d=DEPARTMENTS[Math.floor(page/5)%DEPARTMENTS.length],name='World '+(page+1);
 REGIONS.push({...d,name,landmark:name,department:d.name,desc:''});NEW_CHAPTERS.push({intro:'',third:'',sixth:'',face:'',end:''});
}
onVolume(({n,scenes=[]})=>scenes.forEach((c,k)=>{
 const page=(n-1)*100+k,[chapter,region]=chapterOf([c.name,c.intro,c.third,c.sixth,c.line,c.end],page);
 Object.assign(NEW_CHAPTERS[page-FIRST_NEW],chapter);Object.assign(REGIONS[page],region);
}));
