// The volumes as they are written, for tests, tools and make-worker.mjs. The browser never loads this file or
// the budgets and stories below it: it gets the packs that make-worker.mjs makes from them.
// A new volume is one more entry in `written`, plus its code in volumes.mjs.
import {cutouts} from './benefits-levels.mjs';
import * as boards from './benefits-boards.mjs';
import {benefitsBooks,benefitsScenes} from './benefits-story.mjs';
import {benefitsBonus,mailBonus} from './mail-bonus.mjs';
import {benefitsReviews,mailReviews} from './redline-reviews.mjs';
import {mailCutouts} from './mail-levels.mjs';
import {mailBooks,mailScenes} from './mail-story.mjs';
import * as mailRules from './mailroom.mjs';
import * as mailArt from './mail-scenes.mjs';
import {pressReady} from './press-budgets.mjs';
import {pressCutouts} from './press-levels.mjs';
import {pressBooks,pressScenes} from './press-story.mjs';
import {pressReviews} from './press-redline.mjs';
import {pressCards,pressShapes} from './press-bonus.mjs';
import * as pressRules from './pressroom.mjs';
import * as pressArt from './press-scenes.mjs';
import {trainReady} from './train-budgets.mjs';
import {trainCutouts} from './train-levels.mjs';
import {trainBooks,trainScenes} from './train-story.mjs';
import {trainReviews} from './train-redline.mjs';
import {trainCards,trainShapes} from './train-bonus.mjs';
import * as trainRules from './nighttrain.mjs';
import * as trainArt from './train-scenes.mjs';
import {millReady} from './mill-budgets.mjs';
import {millCutouts} from './mill-levels.mjs';
import {millBooks,millScenes,quietBooks,quietScenes} from './mill-story.mjs';
import {millReviews} from './mill-redline.mjs';
import {millCards,millShapes} from './mill-bonus.mjs';
import * as millRules from './millroom.mjs';
import * as millArt from './mill-scenes.mjs';
import {draftsReady} from './draft-budgets.mjs';
import {draftCutouts} from './draft-levels.mjs';
import {draftBooks,draftScenes} from './draft-story.mjs';
import {draftReviews} from './draft-redline.mjs';
import {draftCards,draftShapes} from './draft-bonus.mjs';
import * as draftRules from './draftroom.mjs';
import * as draftArt from './draft-scenes.mjs';
import {longBudgets} from './endless-budgets.mjs';
import {funFiles} from './fun-budgets.mjs';
import {PACE} from './pace.mjs';
import {tuned as fitted,draftTuned,later} from './boss-budgets.mjs';

const recipes=(text,shape,list)=>list.map(([id,name])=>[id,name,text,shape]);
const names=books=>books.map(([title])=>title);
// A volume whose turn has not come, in front of one that is open: plain chapters, and long-file boards.
const quiet=n=>({n,cutouts:[],titles:quietBooks(20),scenes:quietScenes(100)});
const written=[
 {n:2,recipes:[['benefits','Benefits card','Help Pip check the benefits ledger.','union-badge']],cutouts,titles:names(benefitsBooks),scenes:benefitsScenes,reviews:benefitsReviews,bonus:benefitsBonus,rules:boards},
 {n:3,recipes:recipes('Help Pip move the mail across the sheet.','parcel-tag',[['mailroom','Mail round'],['practice','Practice round'],['secondpost','Second post']]),cutouts:mailCutouts,titles:names(mailBooks),scenes:mailScenes,reviews:mailReviews,rules:mailRules,sets:mailArt.mailSets,names:mailArt.mailNames,bonus:mailBonus},
 pressReady&&{n:4,recipes:recipes('Help Pip get the paper printed.','front-page',[['pressrun','Press run'],['proof','First proof'],['secondproof','Second proof'],['typeset','Typesetting']]),cutouts:pressCutouts,titles:names(pressBooks),scenes:pressScenes,reviews:pressReviews,rules:pressRules,sets:pressArt.pressSets,names:pressArt.pressNames,
  bonus:{tag:'Proof',cards:pressCards,shapes:pressShapes,marks:['kite',2,'bomb','row',0,'plane',5,'fan','stamp',1,'crane',3,'col','prism',4]}},
 trainReady?{n:5,recipes:recipes('Help Pip get the train through the night.','sleeping-car',[['nightrun','Night run'],['rehearsal','Dry run'],['secondrun','Second run'],['stopover','Stopover']]),cutouts:trainCutouts,titles:names(trainBooks),scenes:trainScenes,reviews:trainReviews,rules:trainRules,sets:trainArt.trainSets,names:trainArt.trainNames,
  bonus:{tag:'Ticket',cards:trainCards,shapes:trainShapes,marks:['row','kite',4,'crane','plane',1,'stamp',3,'bomb',0,'col','fan',5,'prism',2]}}:millReady&&quiet(5),
 millReady&&{n:6,recipes:recipes('Help Pip get the wheel turning.','water-wheel',[['millrun','Mill run'],['firstdip','First dip'],['seconddip','Second dip'],['watermark','Watermark']]),cutouts:millCutouts,titles:names(millBooks),scenes:millScenes,reviews:millReviews,rules:millRules,sets:millArt.millSets,names:millArt.millNames,
  bonus:{tag:'Float',cards:millCards,shapes:millShapes,marks:['crane',5,'col','plane',2,'stamp','fan',0,'prism','row',4,'kite','bomb',1,3]}},
 // Its bonus stages last about twelve moves, twice as long as the older ones.
 draftsReady&&{n:7,recipes:recipes('Help Pip look through the drawers.','lighthouse',[['firsttry','First try'],['warmup','Warm-up'],['secondtry','Second try'],['faircopy','Fair copy']]),cutouts:draftCutouts,titles:names(draftBooks),scenes:draftScenes,reviews:draftReviews,rules:draftRules,sets:draftArt.draftSets,names:draftArt.draftNames,
  bonus:{tag:'Flight',cards:draftCards,shapes:draftShapes,moves:28,goal:23,marks:[2,'kite','row',5,'crane','stamp',0,'plane','bomb',3,'prism',1,'fan','col',4]}}
].filter(Boolean);

// First Drafts has its own bosses. Until it opens, the long file keeps the rows it has.
const tuned=draftsReady?{...Object.fromEntries(Object.entries(fitted).filter(([level])=>level<=6000||level>7000)),...draftTuned}:fitted;
const length=written.at(-1).n*1000,last=length/1000+1;
const bosses=(from,to)=>Object.fromEntries(Object.entries(tuned).filter(([level])=>level>from&&level<=to));
const numbers=n=>({pace:PACE.slice(n*1000-1000,n*1000),bosses:bosses(n*1000-1000,n*1000)});
export const facts={length,last,titles:written.flatMap(v=>v.titles)};
export const first={...numbers(1),later};
export const volumes=[...written.map(v=>({...v,...numbers(v.n)})),{n:last,rules:{longBudgets,funFiles},bosses:bosses(length,Infinity)}];
export const scenery=[{n:3,art:mailArt},{n:4,art:pressArt},{n:5,art:trainArt},{n:6,art:millArt},...draftsReady?[{n:7,art:draftArt}]:[]];
