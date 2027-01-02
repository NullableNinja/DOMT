// What the boss at the end of the world is up to, on the sheets that have no news of their own.
// Three lines for each boss and a shared pool, dealt so that no two levels in a row sound alike.
// Rules: short, kind, true enough to be a joke, and never a promise. {b} is the boss, {n} the level.
import {BOSSES} from './office.mjs';
import {bossAt} from './boss-order.mjs';

const OWN={
 'Emberfold':['Emberfold brought marshmallows. Nobody asked.','Emberfold is trying to look cool. It isn’t working.','Emberfold tested the alarm. The alarm was asleep.'],
 'Boximus':['Boximus is stuck in a box marked “Boximus”.','Boximus says this side is up. It isn’t.','Boximus gift-wrapped the stairs.'],
 'Nibble':['Nibble ate the agenda. It was mostly fiber.','Nibble left crumbs all the way to level {n}.','Nibble denies everything with a full mouth.'],
 'The Sock Collector':['The Sock Collector has one of yours.','The Sock Collector is missing a left one.','The Sock Collector pairs people by ankle.'],
 'Pearl':['Pearl counted the petty cash. It giggled.','Pearl keeps the change. All of it.','Pearl is shining a coin until it squeaks.'],
 'Abacus':['Abacus has counted as far as you.','Abacus is still carrying the one.','Abacus lost count and blamed the stairs.'],
 'The Auditor':['The Auditor is checking the checklist.','The Auditor found a crumb and opened a case.','The Auditor only smiles in triplicate.'],
 'Pep':['Pep has scheduled four minutes of joy.','Pep is clapping for the printer.','Pep made a banner. It says “BANNER”.'],
 'Stampede':['Stampede stamped the stamp pad.','Stampede approved the wallpaper.','Stampede knocks by stamping the door.'],
 'Memo':['Memo sent a memo about too many memos.','Memo flew into a closed window and filed it.','Memo is a little late. It’s the wind.'],
 'Karen':['Karen moved the fun to a smaller room.','Karen would like a word. It’s “no”.','Karen gave the plants a warning.'],
 'Dusty':['Dusty ate chapter four. No spoilers.','Dusty sneezed and lost a whole Tuesday.','Dusty likes his paper lightly toasted.'],
 'Dean Hoot':['Dean Hoot wrote this even smaller first.','Dean Hoot grades on a very small curve.','Dean Hoot is up early. Or late. He won’t say.'],
 'The Shredder':['The Shredder only wants to hold it a moment.','The Shredder turned the calendar into ribbons.','The Shredder hums when it’s hungry.'],
 'Byte':['Byte found a bug. It was lunch.','Byte is turning itself off and on again.','Byte fixed the clock. Now it’s yesterday.'],
 'Abacus II':['Abacus II is wireless and a bit lost.','Abacus II went to fetch some cheese.','Abacus II clicks twice when nervous.'],
 'Pep 2.0':['Pep 2.0 is loading a high five.','Pep 2.0 cheers in beeps.','Pep 2.0 needs a restart and a hug.'],
 'The Eternal Ticket':['The Eternal Ticket is next in line. Still.','The Eternal Ticket was opened before the door.','The Eternal Ticket has replied to itself.'],
 'Memo Express':['Memo Express took the stairs. All of them.','Memo Express delivered a van to the van.','Memo Express leaves before it arrives.'],
 'Sir Stapleton':['Sir Stapleton has stapled his cape again.','Sir Stapleton is bowing. It takes a while.','Sir Stapleton holds things together. Mostly.'],
 'The CEO':['The CEO is in a meeting with a window.','The CEO signed something. It was a napkin.','The CEO bought his chair a smaller chair.'],
 // He is behind nine of every thirty doors, so he has three lines for each of them.
 'Redline':['Redline is measuring the hallway. Again.','Redline underlined your name. Twice.','Redline sharpened a pencil for the occasion.',
  'Redline put tape where the tape goes.','Redline found a crooked picture. It was round.','Redline is grading the wallpaper.',
  'Redline keeps his carrots in a folder.','Redline corrected a sign. It said “Exit”.','Redline hops only on approved tiles.',
  'Redline filed a complaint about the filing.','Redline has a ruler named Kevin.','Redline sorted his paper clips by mood.',
  'Redline marked the floor “too low”.','Redline opened a folder about folders.','Redline is practicing his stern face.',
  'Redline alphabetized the snacks.','Redline timed the elevator. It passed.','Redline returned a cloud. Wrong shape.',
  'Redline wrote “see me” on a plant.','Redline ran out of red. He is coping.','Redline gave the clock a late slip.',
  'Redline ironed the carpet.','Redline stapled a note to his notes.','Redline checked both ends of the ruler.',
  'Redline drew a straight line. He’s very proud.','Redline is hiding a smile in the margins.','Redline waved. He says it was an inspection.']
};
const SHARED=['{b} is waiting at level {n}.','{b} booked level {n} for a chat.','{b} keeps checking the clock.','{b} is early for level {n}.',
 '{b} is rehearsing a speech.','{b} saved you a seat. Level {n}.','{b} told the plants about you.','{b} drew a map to level {n}.',
 '{b} is polishing a doorknob.','{b} is ironing a tie. Level {n}.','{b} has a chair that squeaks.','{b} brought snacks to level {n}.',
 '{b} lost a pen. Again.','{b} is scowling at level {n}.','{b} is counting ceiling tiles.','{b} put a plant at level {n}.',
 '{b} hums while waiting.','Level {n}: {b} is warming up.','{b} thinks it’s Friday.','{b} labeled the door to level {n}.',
 '{b} has seen your paperwork.','On level {n}, {b} just sneezed.','{b} has a very firm handshake.','{b} is pacing around level {n}.',
 '{b} is sharpening one pencil.','{b} dusted level {n} for you.','{b} practiced looking surprised.','{b} is sorting memos by smell.','{b} wrote your name down. Nicely.'];
// Before level `next`. Early in a world three levels tell of this boss, the others draw from the pool.
// who: the place in BOSSES of whoever is there.
export function doorLine(next,who=bossAt(Math.ceil(next/10)*10)){
 const world=Math.ceil(next/10),n=world*10,at=who,name=BOSSES[at].name,own=OWN[name],step=next%10;
 const nth=BOSSES.slice(0,at).filter(b=>b.name===name).length,turn=[3,5,7].indexOf(step);
 const line=turn>=0?own[(nth*3+turn)%own.length]:SHARED[(world*7+step)%SHARED.length];
 return line.replace('{n}',n).replace('{b}',(_,i)=>i?name.replace(/^The /,'the '):name);
}
export const doorLines=()=>({OWN,SHARED});
