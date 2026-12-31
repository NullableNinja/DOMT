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
 ['Receipt roll','Earn 10 extra scraps for each new case.'],
 ['Tea trolley','Start every case with one extra move.'],
 ['Index cards','Gain 2 extra charge per clearing move.'],
 ['Turbo modem','Start with 5 more skill charge.'],
 ['Corner desk','Start boss cases with two extra moves.']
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
 if(rival>=0)return {sprite:24,recruit:sprite,rival:true,name:'Redline',title:'Compliance hare · Review '+(rival+1),hazard:'tape',intro:objections[rival],defeat:rival===8?'Redline hands over the key and a spare eraser. “Tell the cat I resigned.”':name+' is free of the red tape. '+defeat,ability:'Red tape sweeps diagonally. Match beside tape to release the tiles. At half health, each strike locks up to three tiles.',kind,permit};
 return {sprite,recruit:sprite,name,title,hazard,intro,defeat,ability,kind,permit};
});
export const REGIONS=hearings.map(([,name],i)=>{
 const d=DEPARTMENTS[Math.floor(i/5)];
 return {...d,name,landmark:d.name+' · '+name,department:d.name};
});
// Unique active cost + starting perk combinations. 'scraps' applies on first wins.
export const COMP=[
 ['Pip','Intake clerk',2,'Quick snip','cut',18],
 ['Emberfold','Fire warden',3,'Fire line','cross',42],
 ['Boximus','Parcel inspector',3,'Box cutter','cut',12],
 ['Professor Hoot','Night supervisor',3,'Moonburst','prism',55],
 ['Nibble','Hungry drawer',0,'Snack attack','prism',40,0,10],
 ['Sporelord','Growth specialist',4,'Wild growth','cross',50],
 ['Sock Collector','Pairing expert',2,'Double darn','cross',36,6],
 ['Pearl','Treasurer',1,'Petty cash','prism',46,0,15],
 ['Abacus','Senior counter',1,'Long division','cut',10,4],
 ['Auditor','Chief accountant',2,'Red pen','cross',44,0,20],
 ['Pep','Morale officer',3,'Pep rally','prism',51,8],
 ['Rota','Scheduler',5,'Short shift','cut',25],
 ['Karen','HR director',1,'Formal warning','cross',32,12],
 ['Tabby','File clerk',2,'Paper clip','cut',14,10],
 ['Dusty','Archive keeper',1,'Mothball','prism',37,4],
 ['Shredder','Records director',2,'Fine strips','cross',28,6],
 ['Byte','Bug collector',2,'Hot fix','cut',11,0,10],
 ['Ping','Switchboard operator',3,'Dial tone','prism',47,12],
 ['Eternal Ticket','IT director',4,'Escalate','cross',40,12],
 ['Stampede','Approval officer',1,'Official seal','cross',29,4,10],
 ['Memo','Courier',4,'Air drop','cut',16,12],
 ['Stapleton','Contractor',3,'Binding clause','cross',38,5],
 ['Vice','Acting director',5,'Honk','prism',59,14],
 ['CEO','Executive cat',4,'Executive order','prism',44,18,20]
].map(([name,title,moves,skill,tool,cost,charge=0,scraps=0],sprite)=>{
 const unlock=sprite?(BOSSES.findIndex(b=>b.recruit===sprite)+1)*10:0;
 const desc=[moves&&'+'+moves+' moves',charge&&'+'+charge+' starting charge',scraps&&'+'+scraps+' scraps per new win'].filter(Boolean).join(' · ');
 return {sprite,unlock,name,title,moves,skill,tool,cost,charge,scraps,desc};
});
