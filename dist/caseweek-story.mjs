// Twelve small stories for the Case of the Week. Every one stands alone and fits any
// point of the campaign, so they can run in any week and come round again.
// A line starts with who says it: R for Redline, P for Pip, N for the narrator.
// Lines also appear on the win sheet of a small phone. Keep them under 90 characters.
export const STORIES=[
 {id:'clip',one:'paper clip',many:'paper clips',title:'The Great Paperclip Recall',
  intro:'Every paper clip in the building has been recalled. Nobody can recall why.',lines:[
  'R:I have measured these clips. All of them are bent.',
  'P:They’re paper clips. Bent is how they work.',
  'N:The recall notice is held together by a paper clip.',
  'R:That one is evidence. Please stop looking at it.',
  'P:It says “return all clips to Redline’s desk, second drawer.”',
  'R:I was making a necklace. It is a very serious necklace. Recall over.']},
 {id:'milk',one:'milk carton',many:'milk cartons',title:'Who Drank the Milk?',
  intro:'The office milk is gone. The empty carton was put back, which is worse.',lines:[
  'R:Nobody leaves. Nobody has tea, either. We are all suffering.',
  'P:There’s a name on this one. It says “NOT YOURS.”',
  'R:Then find me this Mr. Yours.',
  'N:A trail of small white drops leads to the meeting room.',
  'P:Redline, you’ve got a milk moustache.',
  'R:It is a disguise. I was undercover. I will buy more milk.']},
 {id:'note',one:'sticky note',many:'sticky notes',title:'The Sticky Note Uprising',
  intro:'Someone is leaving kind notes on every desk. Redline wants it stopped.',lines:[
  'R:This one says “Nice work.” No name, no form, no reason.',
  'P:Mine says “Your ears look good today.” I’m keeping it.',
  'R:I received none. I mention it only for the record.',
  'N:Seven more notes turn up. All are in very neat red pencil.',
  'P:You’re the one writing them.',
  'R:It was a handwriting test. You all passed. Do not hug me.']},
 {id:'mug',one:'mug',many:'mugs',title:'The Mug Amnesty',
  intro:'Forty mugs have gone missing. Return yours this week and nobody will ask.',lines:[
  'R:Bring them back. I will look at the wall while you do it.',
  'P:This one has a plant living in it.',
  'R:Then the plant is also in trouble.',
  'N:Nineteen mugs come home. One is still warm.',
  'P:The other twenty-one were in your office.',
  'R:I was keeping them safe from people who do not rinse. Amnesty, please.']},
 {id:'candle',one:'candle',many:'candles',title:'The Unauthorized Birthday',
  intro:'There is a cake in the kitchen and no birthday on the calendar.',lines:[
  'R:A cake with no paperwork. It could be anybody’s. It could be nobody’s.',
  'P:It’s got candles. Count them and we’ll know how old they are.',
  'R:Eleven thousand. Or someone dropped the box.',
  'N:The icing reads “Happy Birthday Re” and then a thumbprint.',
  'P:Redline, is it your birthday?',
  'R:I did not want a fuss. I wanted a small, correctly labelled fuss.']},
 {id:'sock',one:'odd sock',many:'odd socks',title:'The Odd Sock Inquiry',
  intro:'Single socks keep arriving in the office mail. Their partners do not.',lines:[
  'R:I have laid them out by size. None of them will talk.',
  'P:They’re socks. They’re mostly feet people.',
  'R:This one has a hole. I have recorded it as an exit.',
  'N:The return address on every envelope is the office laundry.',
  'P:The dryer’s been sending them to us. It only wanted to help.',
  'R:Then we thank the dryer. I am wearing two. They almost match.']},
 {id:'band',one:'rubber band',many:'rubber bands',title:'The Elastic Incident',
  intro:'Somebody is building a ball of rubber bands. It now needs its own desk.',lines:[
  'R:It was the size of a grape on Monday. I drew a picture.',
  'P:Now it’s the size of a boss. Does it have a name?',
  'R:We do not name evidence. Gerald is evidence.',
  'N:At four o’clock, Gerald rolls gently down the stairs.',
  'P:He bounced past six floors. Everyone waved.',
  'R:I added the first band. I was bored. Put him by the window. He likes it.']},
 {id:'key',one:'little key',many:'little keys',title:'The Key to Everything',
  intro:'Small brass keys are turning up all over. None of them fits a door.',lines:[
  'R:I have tried the supply closet, the safe and the cheese drawer.',
  'P:We have a cheese drawer?',
  'R:We do not. Forget the cheese drawer.',
  'N:Each key has a number. Together they count up to one very old box.',
  'P:It’s a music box. It’s playing the office song.',
  'R:We have an office song? I am fine. There is dust in here.']},
 {id:'cookie',one:'cookie',many:'cookies',title:'The Cookie Audit',
  intro:'The tin says twelve cookies. The tin is lying.',lines:[
  'R:Eleven. I counted twice, and once more with my eyes shut.',
  'P:There are crumbs on the audit.',
  'R:Those are decimal points.',
  'N:A second tin appears. It holds thirteen. The sums now balance.',
  'P:You baked these. They’ve got margins.',
  'R:Two centimeters on every side. Take one. Sign here, here and here.']},
 {id:'leaf',one:'leaf',many:'leaves',title:'The Plant That Resigned',
  intro:'The lobby plant has dropped its leaves and left a letter.',lines:[
  'R:It gives no reason. It gives no signature. It gives mostly soil.',
  'P:It looks thirsty. When was it last watered?',
  'R:That was on a form. The form was watered instead.',
  'N:One glass of water later, a small green shoot files an appeal.',
  'P:It’s coming back!',
  'R:Resignation refused. I have moved it beside my desk. For supervision.']},
 {id:'button',one:'button',many:'buttons',title:'The Button Shortage',
  intro:'Coats all over the office are flapping open. Every button has gone.',lines:[
  'R:Morale is low. Drafts are high. My own coat is held by tape.',
  'P:Here’s a trail of them. They go round the filing cabinets twice.',
  'R:A cunning thief. Or a lost one.',
  'N:Behind the last cabinet sits a teddy bear with eleven eyes.',
  'P:You were mending him. You just didn’t know when to stop.',
  'R:He can see his mistakes now. Return the other nine. He keeps two.']},
 {id:'bell',one:'desk bell',many:'desk bells',title:'The Bell That Wouldn’t Ring',
  intro:'The front desk has a new bell. Press it and nothing happens, very loudly.',lines:[
  'R:I have pressed it four hundred times. Nobody has come.',
  'P:You are the front desk today. It’s you who comes.',
  'R:That explains the long line behind me.',
  'N:Somebody has packed the bell with a tiny wool scarf.',
  'P:Is this your scarf, Redline?',
  'R:It looked cold. Ring it once. Gently. There. I am on my way.']}
];
const WHO={R:'Redline',P:'Pip',N:''};
export const lineOf=(story,i)=>{const [,who,text]=/^([RPN]):(.*)$/.exec(story.lines[i]);return {who,name:WHO[who],text}};
