import {local,comma} from './numbers.mjs';
import {readPass,passFor,passBoard,passTitle,passButton,passOffer,passResult,sendPass,tooEarly} from './pass.mjs';
import {shelfHere,packShelf,unpackShelf} from './maker-store.mjs';
import {visibleIdeas} from './maker-sim.mjs';
import {createMakerDoor,isMade,madeClock,tableDoor} from './maker-door.mjs';
import {FILE_FOLDS,isFile,fileName,oldCase} from './today-file.mjs';
import {fileWin} from './today-card.mjs';
import {lossTalk} from './boss-talk.mjs';
import {saying} from './quiet.mjs';
import {meets,meeting,teaseFor,say,sulk,hush} from './boss-show.mjs';
import {lossWords} from './loss-tip.mjs';
import {toughStamp,stampCard} from './tough.mjs';
import {createToasts,clearSpot} from './toasts.mjs';
import {iosTab,installLink,installSheet,promptInstall,requestPersistence} from './install.mjs';
import {prepBenefits,openCase,closeCase,collectBenefits,benefitSample,hasDie} from './benefits.mjs';
import {benefitsPage,assistance,demoReceipt,routes} from './benefits-ui.mjs';
import {staffRoom,staffCard} from './staffroom.mjs';
import {prepRanks,worn,dyeOf,rankFace,rankLine,crewAction} from './ranks.mjs';
import {dressedPip,wear,staffAction,resetStaffDemo,tickStaff} from './staffbenefits.mjs';
import {weekAction,weekIntro,weekHUD,weekMeta,weekAnnouncement,weekResult,afterWeekMove,trackWeek,fileWeek} from './weekend.mjs';
import {retired,closeDoors} from './retired.mjs';
import {goalSlip} from './daygoals-ui.mjs';
import {takeNews} from './daygoals.mjs';
import {createLater} from './later.mjs';
import {createVisit,backlog} from './visit.mjs';
import {createGuard} from './purse-guard.mjs';
import {calm,oneRow} from './win-row.mjs';
import {prepEvents,finishLevel,gamePays,gameCoins,GAME_PRIZES,finishGame,newsDue,errandsPaid} from './events.mjs';
import {eventsPage} from './events-ui.mjs';
import {mountGame,GAMES} from './minigames.mjs';
import {createSync} from './cloud.mjs';
import {cloudScreen,codeScreen,safeCard,syncLabel} from './records.mjs';
import {VERSION,HOME,makeCode,cleanCode,showCode,codeExchange,codeStore,eraseCode,createStats} from './online.mjs';
import {prepPets,petsNew,countWin} from './pets.mjs';
import {petsPage,petPage,petAction,petReact,petAfter,mapTrail,boardPal,boardWalk} from './pets-ui.mjs';
import {earned as gemsEarned,gemMoment,starSteps} from './gems.mjs';
import {roomOnWin,saidLater,pageSaid} from './win-room.mjs';
import {missingCard,moreOnWin,starGain,starChip,starNews,starNewsSeen,starNewsCard,TOLD,LINE} from './stars-left.mjs';
import {ICON,playDesk,tool,tally,openingCall,openingCard,bossCard,besides,playDemo,winSheet,lossSheet,bossWin} from './desk.mjs';
import {homeView,firstDays} from './home.mjs';
import {mountMap,mapNow,aimAt,forgetSpot} from './map-view.mjs';
import {stopCard,worldsCard} from './map.mjs';
import {BACK,tabOf,thingsPage,staffDoors} from './places.mjs';
import {punchClock,playClock} from './punch.mjs';
import {todayPage} from './today-page.mjs';
import {toggleFavorite,heartOnWin,paintHearts,MOST as BOOK_MOST} from './favorites.mjs';
import {scrapbook} from './scrapbook.mjs';
import {pageHead,plain,pair} from './sheets.mjs';
import {SCHEDULE,calmMoment,clearAhead,prepSchedule,dueIntro,introduce,isOpen,opensText,closedFeature,lessonDue,hasCard,roomForNews} from './schedule.mjs';
import {introCard,laterCard,newsCard,lateIntro,firstDay,firstDayNote} from './intros.mjs';
import {labelFor,showLabel,clearLabel,quietKey,QUIET} from './labels.mjs';
import {observeStages,playStage} from './theater.mjs';
import {prepareExtras,availableSecrets,stampSecret,collectMixes,printIds,pinPrint,pinnedPrint,theaterSample,printsPage,printDetails,mailPage,letterPage} from './overtime.mjs';
import {sceneOf,sceneToShow,markScene,lastTime,sceneCard,talkCard,sceneById,loseLine,playScene,epilogue,redlineFile} from './redline-story.mjs';
import {rivalInfo,rivalOpen,rivalWon,rivalBoard,afterRivalMove,fileRival,rivalMenu,rivalIntro,rivalHUD,rivalMeta,rivalAnnouncement,rivalResult} from './rival.mjs';
import {createVault} from './safekeep.mjs';
import {storyScroll,latestLeaf,bookSample,shelf} from './folio.mjs';
import {paydayBoard,paydayInfo,COIN_CAP,afterPaydayMove,filePayday} from './payday.mjs';
import {coinArt} from './cashart.mjs';
import {createTally,createPost} from './tally.mjs';
import {createAge,lazyDoor,pageLinks,openPacked} from './age.mjs';
import {watchPieces} from './piece-sheet.mjs';
import {repairNote} from './repairs.mjs';
import {exitMark} from './parcels.mjs';
import {tellWin} from './telling.mjs';
import {stampsFor,landStamp,keepStamp,clearStamp,closeCall,HOLD} from './last-stamp.mjs';
import {LIMIT,pace,openTotal,setTotal,closeTotal} from './spare-show.mjs';
import {playBar} from './event-bar.mjs';
import {raceFamily} from './race.mjs';
import {overWords,overSlip,firstWords,firstSlip} from './race-ui.mjs';
import {showCoins,flyCoin,endCoins,coinsFly,keepGlint,createFountain,fountainOf,shareOut} from './coin-show.mjs';
import {warmCoins} from './coin-face.mjs';
import {createPayoff,countUp,flyGifts} from './payoff.mjs';
import {createDoor} from './watch-door.mjs';
import {notesOf} from './payoff-sounds.mjs';
import {sparePay} from './spare-coins.mjs';
import {fallOf,bossFall} from './boss-fall.mjs';
import {glumMate} from './glum.mjs';
import {seatNote,keepSeated} from './desk-note.mjs';
import {createUpdates,mapNote,settingsRow} from './updates.mjs';
import {createBookmark,placeMark,placeSays,askCard,lastStamp} from './bookmark.mjs';
import {dealLadder,dropStep,popStart,keepLongest} from './ladder.mjs';
import {prepCocoa,keepStart} from './cocoa.mjs';
import {createPlaytime,keyFor} from './playtime.mjs';
import {createCorner} from './corner.mjs';
import {holdSum,stageWin,stageLoss,winCall,hangCall,liftCall,hangCard} from './sticks.mjs';
import {spareMoves as leftOver} from './spare-coins.mjs';
import {createCocoa,cupButton,cupMark,cupArt,fitWin} from './cocoa-ui.mjs';
import {ballButton,ballRow,litTiles} from './ball.mjs';
import {winRow,rowTag,levelRow,aboutRow} from './streak-ui.mjs';
import {inARow,SHOWN} from './streak.mjs';
import {albumPage,setPage,setTop,parseSet,itemTarget,itemCard,claimSet,ownedItems,queueFinds,nextFind,dropFind,seeSet,medalSaid,medalsTold,foundCard,queueKept,newPortraits} from './collect.mjs';
import {MOVE_PACK,offersMoves,buyMoves,buy,use,using,paperOf,treasuresOut,ownMoves,floors,addFloor,saveFor} from './spend.mjs';
import {findGood,TOOL_PRICES} from './catalog.mjs';
import {wareCard,towerCard} from './wares.mjs';
import {shopPage,thanks,visit,unseen,look,coinsTold} from './shopfront.mjs';
import {prepBring,carryOver} from './bring.mjs';
import {createBring} from './bring-ui.mjs';
import {createCards,cardsGain} from './cards-ui.mjs';
import {prepCards,FIRST_LEVEL} from './cards.mjs';
import {buyHelper,buyKit,rescueStreak,refundSlips,vend,lossOffers,streakNote} from './helpers.mjs';
import {setEffect,celebrate,playPreviews} from './looks.mjs';
import {deskTreasure} from './treasures.mjs';
import {paydayIntro,paydayReceipt,shopContent} from './counter.mjs';
import {concepts,afterConceptMove,conceptHint,conceptStatus,conceptMarks,conceptLabel} from './futures.mjs';
import {isMarked,lumpArt,markWindow,markSpoken,markIcon,markStrip} from './rulebook.mjs';
import {planView} from './roadmap.mjs';
import {here} from './volumes.mjs';
import {bigBoss} from './big-bosses.mjs';
import {trials,tests,newTrial,filterTrials,testRoom,rows,createWaiting,pageLevel,linkLevel,EVERYTHING} from './waiting.mjs';
import {orderFor,assignments,trackOrder} from './orders.mjs';
import {bossFor,VOLUMES} from './office.mjs';
import {canShuffle,shuffleBoard,mayStay,finale as spareMoves} from './engine.mjs';
import {paceOf} from './level-numbers.mjs';
import {foldOpen,newFold} from './curriculum.mjs';
import {foldDemo,playFoldDemo,FOLD_ICON} from './fold-art.mjs';
import {firstFold,foldIcon,foldWait,foldRule,foldAsk,foldConfirms,foldEnds,foldSwipe,foldSay,foldRow,paintFold,guideFold,openFold,skipFold,notedFold,metFold} from './folds.mjs';
import {returnNote,choiceNote} from './reunion.mjs';
import {bonusBoard,bonusInfo} from './bonus.mjs';
import {isRush,rushHere,rushBoard,rushInfo,afterRushMove,closeRush,fileRush} from './rush.mjs';
import {isRescue,rescueHere,rescueBoard,sceneOf as rescueScene,afterRescueMove,fileRescue,timeUp,triesOf} from './rescue.mjs';
import {createRescue,rescueHUD,rescueIntro,rescueResult,roomLeft} from './rescue-ui.mjs';
import {createAfterMove} from './after-move.mjs';
import {createRush,rushHUD,rushIntro,rushResult,clockRow,clockFor,wantsClock,setClock} from './rush-ui.mjs';
import {OPENING,bonusSpot,standsAt,pipJoins,pipSays} from './opening-bonus.mjs';
import {openingWin} from './opening-win.mjs';
import {fileBonus,collection,stampDetail,stampGoal,stampArt,selectedStamp} from './album.mjs';
import {COMP,departmentIndex} from './office.mjs';
import {POWER_RULES,FOLDS,foldTargets,powerLesson} from './engine.mjs';
import {gem,obstacleMarkup,guideIcon} from './art.mjs';
import {foldingBoard,combinationBoard,combinationRule,lessons,lesson,card,encounterKeys,school,machines} from './training.mjs';
import {SHIFTS,countFor,shiftBoard,afterShiftMove,advanceShift,fileShift,shiftMenu,shiftTitle} from './shifts.mjs';
import {headquarters,hotspot,openOffice,officeAct,officeFloor,worldSpot,floorsCard,swipeOffice,findReady,roomsAhead} from './hq-door.mjs';
import {prepFit,fitAndKeep,visitOffice} from './fitout.mjs';
import {readSave,exportSave,encodeSave,setAside} from './transfer.mjs';
import {standing,recap,showRecap,openRecap,closeRecap} from './recap.mjs';
import {refusal} from './refusal.mjs';
import {notice,again} from './notice.mjs';
import {createReact,shakeRow,pickShake} from './react.mjs';
import {fallPlan,playFall,readyFall,stopFall,quick,early,pitchOf} from './fall.mjs';
import {openThrough,handOn} from './call.mjs';
import {STEPS,bornOn,topGrade,seatBanner} from './births.mjs';
import {expectHit,clearHits,landHits,shownHP,showHit,fillHud,halves} from './boss-hit.mjs';
import {frameBoard,setDrawer,drawKit,swipeTo,SWIPE,aheadFits,stillThere,stirredBy,unsettled,afterFall,step,place,setCursor,spoken,paintCells,layers,paceTurn,holdFocus,giveFocusBack,BOARD_HELP} from './pieces.mjs';
import {paperLife} from './paper-life.mjs';
import {watchFit} from './fit.mjs';
import {prepBoard} from './progress.mjs';
import {onDuty,ready,spent,useSkill,chargeUp,skillOf} from './crew.mjs';
import {mateOf} from './boss-order.mjs';
import {mateButton,skillCard,skillAim,skillSays,skillHush,crewNews,crewNewsDue,crewNewsSeen,crewGift} from './crew-ui.mjs';
import {playFold} from './effects.mjs';
import {COLORS,OBSTACLES,POWERS,BOSSES,REGIONS,makeLevel,move,legalMoves,suggest,ideas,bookFolds,foldMate,extendBoard,neighbors,isSolid,SHAPES,RECIPES,SHAPE_BY_ID,RECIPE_BY_ID,CAMPAIGN_LENGTH} from './engine.mjs';
import {init,dayIndex,today,starsFor,recordMove,finishBoard} from './progress.mjs';
import {icon,worldStyle,picture,journal,storyPage} from './book.mjs';
import {goesOn,prepPath,nextStop,stopHere,skipStop,worldDue,worldSeen,finishesFloor,paydayWorld} from './stops.mjs';
import {paydayCall} from './side-stage.mjs';
import {worldScreen} from './world.mjs';
import {collectCoins,hasCoins} from './coins.mjs';
import {collectItems,weekOver,firstTimes,caseNews,caseNewsSeen} from './caseweek.mjs';
import {markDue,told,untold} from './marks.mjs';
import {markInfo,spaceRows,boardSheet,controlInfo,coinNote,itemNote,HOLDS} from './guide.mjs';
import {showTag,closeTag,tagOpen,tappedTag,bindTags,firstTime,landNote} from './tags.mjs';
import {openPages,readPages,readPage} from './pages.mjs';
import {openSeasons,openingDue,opened,readSeason,giveKeepsakes} from './seasons.mjs';
import {dressMap,seasonCard,seasonSheet} from './season-ui.mjs';
import {playWeek,weekBar,barSteps,barGain,noteGain,barItem,rankMoment,rankNews,showRank,caseNote,caseCounter,bumpCounter,caseLine,backPage,caseNewsCard} from './caseweek-ui.mjs';
import {bossArt,hudPose,wasHit,flinch,strike,foil,rage,clearBoss,load as loadBoss} from './boss-art.mjs';
import {bossLine,markArt,markLabel,marksSpoken,firstMark,markRow,explains,blockBeat,strikeNote,standClear,makeRoom} from './boss-marks.mjs';
import {praise,showPraise,popPoints,settlePoints,clearPoints,sweepPoints,rollScore,scoreSlip} from './points.mjs';
import {playPowers,playFrame,handOver,comboName,getReady,spotOf,reaches} from './effects.mjs';
import {openSkill} from './skill-open.mjs';
import {impactPlan,AFTER} from './impact.mjs';
import {createAudio} from './audio.mjs';
import {soundPicker,pickSound} from './sound-picker.mjs';
import {levelTitle,scenarioName,boardName,progressOf,remaining,counted,describeGoals,obstacleGroups,kindsLeft,previews,attackText} from './objectives.mjs';
import {people,FIRST as DEVICE} from './people.mjs';
import {createWho,called,esc} from './people-ui.mjs';
import {ACCOUNTS,createFamily} from './family.mjs';
import {createFamilyPages} from './family-ui.mjs';
import {createAges} from './family-ages.mjs';
const $=id=>document.getElementById(id);
people.tidy();
// The week's race looks at the others on this device. It reads and never writes.
raceFamily(look=>people.family(look));
const KEY=people.key;
const vault=createVault(KEY,'3.0.2');
const cloudEnabled=document.documentElement.dataset.cloud==='enabled'&&!window.DOMTFiles;
// The public site has its own save codes and level totals. Copies and previews stay offline.
const online=!cloudEnabled&&location.hostname===HOME&&!window.DOMTFiles;
const codes=online?codeStore(KEY):null;
const age=createAge({key:KEY,today:dayIndex});
const stats=online&&!navigator.webdriver?createStats({key:DEVICE,may:age.mayCount,quiet:navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'}):null;
const daybook=stats?createTally({key:DEVICE,stats,today:dayIndex}):null;
const sendTotals=createPost({stats,daybook});
watchPieces();
const keptPlace=createBookmark({key:KEY,today:dayIndex,asked:!!codes?.asked});keptPlace.open();
let codeEntry=false,codeNote='';
// The grown-up's account, once there is a server for it. A player in it syncs there instead of with a code.
const ages=createAges({ask:then=>door.known(then)});
const family=online&&ACCOUNTS?createFamily({people,ages,build:VERSION,drop:()=>cloud?.unlink()}):null;
const syncScreen=v=>codes?codeScreen(v,save,reviewChoice,{family:!!family?.has(people.on),code:codes.get()&&showCode(codes.get()),entry:codeEntry,note:codeNote}):cloudScreen(v,save,reviewChoice);
const defaults=()=>({coins:180,highest:1,stars:{},streak:0,companions:{0:1},equipped:0,boosts:{cut:2,cross:1,prism:1},settings:{theme:'dark',music:true,sound:true,muted:false,musicVolume:40,soundVolume:72,motion:!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches,haptic:true,training:true},mode:'journey',journey:null,trial:null});
let save=defaults();try{let s=vault.load();if(s&&s.highest>=1)save={...save,...s,settings:{...save.settings,...s.settings,...(s.settings?.sound===false&&s.settings?.music===undefined?{music:false}:{})},boosts:{...save.boosts,...s.boosts}}}catch{}
// A board from a later version would stop the page. It is put away whole, and the level is dealt again.
setAside(save);
keptPlace.since(lastStamp(save));
let ebView='',ebDemo=false;
let labRecipe='fold',labShape='fold-margin',labSeed=0,labView='scenarios';
// Wins pile up between levels. Home adds them up when the player steps out.
let lastSeen=standing(save),recapTimer;
// The album page on screen, the shop shelf, and how full the ball was before this level ended.
let setId='',shelfView='',backToResult=false;
let tab='map',selected=null,booster=null,busy=false,down=null,onBoard=null,running=null,ahead=null,hints=[],mapPage=Math.floor((save.highest-1)/10),returnBrief=false;
const state=()=>save[save.mode];
let eventNote='',gemsHad=0,charmFound=null;
let unsaved=false,cloud=null,reviewChoice='',applyingCloud=false,bootComplete=false,cloudPanel=false;
function syncButton(){
 return !cloudEnabled&&!online?'':'<button class="sync-entry" data-action="cloud"><span data-cloud-status>'+syncLabel(cloud?.view())+'</span></button>'
}
function syncAllowed(){
 return !vault.stale&&!vault.problem&&!applyingCloud
}
function renderCloud(v){
 for(const el of document.querySelectorAll('[data-cloud-status]'))el.textContent=syncLabel(v);
 if(cloudPanel&&$('modal').querySelector('.sync-dialog')){
  const slot=$('cloudRecord');
  if(slot){
   const scroll=slot.parentElement.scrollTop;
   slot.innerHTML=syncScreen(v);
   slot.parentElement.scrollTop=reviewChoice||v.working?0:scroll;
  }
 }
 if(!v.working&&v.stage==='conflict'&&!cloudPanel)toast('Two different saves · Review in Settings');
 document.querySelector('.topright [data-action="settings"]')?.classList.toggle('sync-alert',['conflict','account','login','stale'].includes(v.stage))
}
function openCloud(){
 if(!cloud)return savePanel();
 if(codes&&!cloud.view().linked&&!age.mayUseCloud())return door.need('cloud',openCloud);
 reviewChoice='';codeNote='';codeEntry=false;cloudPanel=true;
 modal('<div id="cloudRecord">'+syncScreen(cloud.view())+'</div>',true,'sync-dialog');
 if(cloud.view().linked)cloud.run('inspect')
}
// Everything a save code adds to the sync panel. True when it dealt with the tap.
async function codeAction(task,choice){
 const show=()=>{if(cloudPanel)renderCloud(cloud.view())};
 if(!['start','enter','back','use','copy','share','erase','wipe','stop'].includes(task)){codeNote='';return false}
 const code=codes.get();
 if(task==='copy'||task==='share'){
  const text='My Dept. of Matching Things save code: '+showCode(code)+'\nhttps://'+HOME+'/DOMT/';
  try{
   if(task==='share'&&navigator.share)await navigator.share({text});
   else{await navigator.clipboard.writeText(task==='copy'?showCode(code):text);toast('Code copied. Paste it somewhere safe.')}
  }catch(e){if(e?.name!=='AbortError')toast('Couldn’t copy. Write the code down instead.')}
  return true
 }
 codeNote='';codeEntry=false;
 if(task==='stop'){if(choice==='disconnect'){cloud.unlink();codes.clear();codeNote='Cloud saves are off on this device.'}show();return true}
 if(task==='erase'){reviewChoice='erase';show();return true}
 if(task==='wipe'){
  if(choice!=='erase')return true;
  try{await eraseCode(code);cloud.unlink();codes.clear();codeNote='Your cloud save is deleted.'}catch{codeNote='Couldn’t reach cloud saves. Nothing was deleted.'}
  show();return true
 }
 if(task==='enter'){codeEntry=true;show();$('saveCode')?.focus();return true}
 if(task==='back'){show();return true}
 if(task==='start'){
  const fresh=!codes.get();
  if(fresh&&!codes.set(makeCode())){codeNote='This browser won’t keep a save code. Check that private browsing is off.';show();return true}
  await cloud.run('inspect');
  if(cloudPanel&&cloud.view().stage==='compare'&&cloud.view().head&&!cloud.view().head.save)await cloud.run('push');
  // Never show a code that has nothing behind it.
  if(fresh&&!cloud.view().linked){codes.clear();cloud.unlink();codeNote='Cloud saves didn’t turn on. Check your connection and try again.';show()}
  return true
 }
 const typed=cleanCode($('saveCode')?.value);
 if(!typed){codeEntry=true;codeNote='That code isn’t complete. It has 20 letters and numbers.';show();return true}
 if(cloud.view().linked)cloud.unlink();
 if(!codes.set(typed)){codeNote='This browser won’t keep a save code. Check that private browsing is off.';show();return true}
 await cloud.run('inspect');
 const v=cloud.view();
 if(v.stage==='compare'&&v.head&&!v.head.save||v.stage==='invalid'){
  // Put back the code this device already had, if any.
  if(code)codes.set(code);else codes.clear();
  cloud.unlink();codeEntry=true;codeNote='No game found under that code. Check each letter and try again.';show()
 }
 return true
}
async function cloudAction(a,b,sure=false){
 if(codes&&a==='cloud-begin'){
  if(!age.mayUseCloud())return door.need('cloud',()=>cloudAction(a,b));
  openCloud();await codeAction('start');return}
 if(!cloud||!cloudPanel||cloud.view().working)return;
 if(!sure&&corner.locked&&reviewChoice&&['cloud-yes','cloud-wipe'].includes(a))return door.erase(()=>cloudAction(a,b,true),true);
 const task=a.slice(6),choice=reviewChoice;reviewChoice='';
 if(codes&&await codeAction(task,choice))return;
 if(['pull','push','disconnect'].includes(task)){
  if(task!=='disconnect'&&!cloud.view().head)return;
  reviewChoice=task;renderCloud(cloud.view());return
 }
 if(task==='cancel')return renderCloud(cloud.view());
 if(task==='stop'&&choice==='disconnect')return cloud.unlink();
 if(task==='yes'&&['push','pull'].includes(choice))return cloud.run(choice);
 if(task==='history')return cloud.run('history',+b.dataset.id);
 if(task==='sync')return cloud.run();
 if(task==='inspect')return cloud.run('inspect')
}
const byCodeOrFamily=code=>x=>family?.has(people.on)?family.exchange(x):code(x);
// Everybody in the account is on this device, and whoever plays here is saved. A real choice is left to the player.
async function meetFamily(){
 if(!family?.signedIn||!cloud)return;
 try{await family.look()}catch{return}
 who.button();await greetFamily()
}
async function greetFamily(){
 if(cloudPanel||!syncAllowed()||!await family.greet(cloud,save)||cloudPanel)return;
 toast('Two different saves · Review in Settings');document.querySelector('.topright [data-action="settings"]')?.classList.add('sync-alert')
}
function setupCloud(){
 if(!cloudEnabled&&!online)return;
 cloud=createSync({
  ...(codes?{request:byCodeOrFamily(codeExchange(codes.get)),wait:30000,idle:()=>!busy}:{}),
  key:KEY,available:syncAllowed,notify:renderCloud,snapshot:()=>encodeSave(save),
  safeToApply:()=>tab==='map'&&!busy&&!document.hidden&&$('modal').hidden,
  replace:candidate=>{
   if(!vault.replace(candidate)){saveWarning();return false}
   applyingCloud=true;
   setTimeout(()=>location.reload(),120);
   return true
  }
 });
 const check=()=>{if(!cloudPanel&&!document.hidden&&!busy&&syncAllowed())cloud.run()};
 window.addEventListener('online',check);
 window.addEventListener('pageshow',e=>{if(e.persisted)check()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check();else if(codes&&!busy&&!cloudPanel&&cloud.view().stage==='pending'&&syncAllowed())cloud.run()});
 setInterval(()=>{if(tab==='map')check()},90000)
}

// Somebody else plays next. Their game starts the way any game starts, and this one stays as it is.
const pages=family&&createFamilyPages({family,people,ages,art:creature,modal,toast:x=>toast(x),leave(){who.button()},joined(){who.button();greetFamily()}});
const who=createWho({people,guard:(id,then)=>door.erase(then,corner.locked||ages.group(id)==='child'),art:creature,modal,toast:x=>toast(x),changed:id=>family?.changed(id),kept:()=>tab==='play'&&state()?.status==='playing'&&state().turn>0,
 close(first){closeModal();if(first&&tab==='map')offerNews()},
 async settle(){
  if(busy||applyingCloud)return false;
  // Another tab may hold this save. Then it is that tab that keeps it.
  if(!vault.stale&&!persist()){saveWarning();savePanel();return false}
  // A linked save gets a moment to go out. What does not make it goes out when its player is back.
  if(cloud?.view().linked&&cloud.view().stage==='pending')await Promise.race([cloud.run(),sleep(2500)]);
  return !applyingCloud
 },
 started(){
  applyingCloud=true;
  if(location.hash)history.replaceState(null,'',location.href.split('#')[0]);
  location.reload()
 }});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)people.rest();
 else if(!busy&&$('modal').hidden&&!$('app').inert)who.ask()
});
function saveWarning(){
 unsaved=!!vault.problem;
 let banner=$('saveWarning');
 if(!unsaved){banner?.remove();return}
 if(!banner){
  banner=document.createElement('button');banner.id='saveWarning';
  $('app').append(banner)
 }
 banner.dataset.action=vault.stale?'reload-save':'saves';
 banner.textContent=vault.problem+(vault.stale?' Tap to reload.':' Tap for recovery.')
}
window.addEventListener('storage',e=>{
 if((e.key===null||e.key===KEY||e.key===KEY+'-recovery')&&!vault.stale){
  vault.stale=true;vault.problem='Save changed in another tab. This tab has stopped saving.';saveWarning()
 }
});
// Coins a full bar has won that have not flown to the purse yet. They are paid and saved long ago.
let owed=0;
function persist(){
 if(applyingCloud)return;
 const saved=vault.store(save);saveWarning();waiting.ahead(save.highest);roomsAhead(newRooms);
 if(saved&&bootComplete&&!cloudPanel&&(save.mode!=='trial'||tab!=='play'||(save.trial?.weekEvent&&!save.trial.practiceWeek)))cloud?.changed();
 if($('coins')){
 const account=$('coins');
 if(!coinsFly()||payoff.held()!==undefined)account.textContent=local(payoff.held()??save.coins-owed);
 account.parentElement.setAttribute('aria-label','Supply shop · '+local(save.coins)+' coins')
 }
 return saved
}
// A new version: see updates.mjs. A tab that another one has overtaken has nothing of its own to save.
const supportsOffline=!window.DOMTFiles&&window.isSecureContext&&!!navigator.serviceWorker;
const updates=createUpdates({sw:supportsOffline?navigator.serviceWorker:null,keep:()=>vault.stale||!!persist(),quiet:()=>bootComplete&&tab==='map'&&!busy&&$('modal').hidden,
 place:()=>({tab,world:tab==='map'&&mapNow()?.near!==save.highest?mapPage:null}),
 changed(){checkOffline();if($('updateRow'))$('updateRow').innerHTML=settingsRow(updates.ready);if(updates.ready&&tab==='map')mapNote($('main'))}});
setInterval(()=>updates.pulse(),600000);
function region(l){return REGIONS[Math.floor((l-1)/10)%(l>REGIONS.length*10?BOSSES.length:REGIONS.length)]}
function regionNum(l){if(l===OPENING*10)return 1;return Math.floor((l-1)/10)+1}
let volume=Math.min(5,departmentIndex(save.highest)),course='lessons',foldKind='book',pendingSave=null;
const restricted=()=>!!state()?.made||!!state()?.pass||!!state()?.rival||!!state()?.weekEvent||!!state()?.payday||(!!state()?.concept&&!!state()?.custom)||!!state()?.demoType||!!state()?.combinationDemo||save.mode==='challenge'||!!state()?.shift||!!state()?.lesson||!!state()?.bonus;
function buzz(pattern){if(save.settings.haptic!==false&&!document.hidden)try{navigator.vibrate?.(pattern)}catch{}}

const symbols={
 back:'M14 4 6 12l8 8 M7 12h13',pause:'M8 6v12 M16 6v12',
 end:'M5 12l5 5L20 6',shuffle:'M3 6h2c5 0 9 12 13 12h3m-3-3 3 3-3 3M3 18h2c2 0 4-2 5-4m4-5c1-2 3-3 5-3h2m-3-3 3 3-3 3'
};
function symbol(id){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="'+(id==='pause'?5:2.7)+'"><path d="'+symbols[id]+'"/></svg>'}
function shuffleControl(s){
 if(s.lab||s.custom||s.combinationDemo||s.shift||s.bonus||s.lesson||s.day!=null||s.pass?.startsWith('#file/t')||s.status!=='playing')return '';
 const locked=s.opening||s.followUp!=null;
 return '<button class="shuffle" data-action="shuffle" '+(busy||!canShuffle(s)?'disabled':'')+' aria-label="'+(s.shuffleUsed?'Shuffle used':locked?'Shuffle opens after the guided move':'Shuffle once for free')+'">'+symbol('shuffle')+(s.shuffleUsed?'Used':'Shuffle'+(locked?'':' · 1'))+'</button>';
}
function askShuffle(){
 if(!canShuffle(state()))return;
 modal('<h2>Shuffle the pieces?</h2><p>You get one free shuffle per board. Loose pieces move. Powers, parcels and obstacles stay put, and no moves are spent.</p><button class="primary" data-action="do-shuffle">Shuffle for free</button><button class="secondary" data-action="close">Keep this board</button>');
}
async function doShuffle(){
 const result=shuffleBoard(state());closeModal();
 if(!result.valid){toast('No safe shuffle yet. Try after a move.');return}
 busy=true;clearTimeout(idleTimer);selected=booster=down=null;hints=[];
 const s=result.state;replays.note(save.mode,state(),s,{k:'shuffle'});save[save.mode]=s;if(save.mode!=='trial')save.seen.shuffle=true;
 persist();down=null;renderBoard(s);updateBoost();sound('shuffle');buzz([20,35,24]);
 try{
  if(bossMotion()&&typeof Element.prototype.animate==='function'){
   const cells=[...$('board').children],box=cells.map(el=>el.getBoundingClientRect());
   const rect=$('board').getBoundingClientRect(),cx=rect.x+rect.width*.5,cy=rect.y+rect.height*.47;
   const promises=[];
   result.permutation.forEach((from,i)=>{
    if(from===i)return;
    const el=cells[i].querySelector('.piece');if(!el)return;
    const a=box[from],b=box[i],tilt=(i%9-4)*7;
    const x=cx-b.x-b.width/2,y=cy-b.y-b.height/2;
    cells[i].classList.add('travels');
    promises.push(el.animate([
     {transform:'translate('+(a.x-b.x)+'px,'+(a.y-b.y)+'px)'},
     {transform:'translate('+(x+tilt*2.3)+'px,'+(y-Math.abs(tilt))+'px) rotate('+tilt+'deg) scale(.8)',offset:.44},
     {transform:'translate('+(x-tilt*2.3)+'px,'+(y+Math.abs(tilt))+'px) rotate('+(-tilt)+'deg) scale(.86)',offset:.59},
     {transform:'translateY(0) scale(1.08)',offset:.94},{transform:'none'}
    ],{duration:685,delay:(i%8)*11,fill:'backwards',easing:'ease-in-out'}).finished);
   });
   await Promise.allSettled(promises)
  }
 }finally{
  busy=false;renderBoard(s);renderHUD(s);updateBoost();coach(s);toast('Shuffled · No move spent');
 }
}
const NOTES=KEY+'-notes';
let coaching=true,notes={},group='All',query='',statusFilter='all',roomScroll=0,visibleTests=[],sequence=[];
try{notes=JSON.parse(localStorage.getItem(NOTES))||{}}catch{}
function openRoom(){
 if(waiting.bringTests(openRoom))return;
 const back=tab==='play'&&!!state()?.testId;
 if(!back)roomScroll=0;
 navigate('testroom');if(back)window.scrollTo(0,roomScroll);
}
function drawRows(){
 visibleTests=filterTrials(group,query,statusFilter,notes);
 $('roomCount').textContent=visibleTests.length+' test'+(visibleTests.length===1?'':'s');
 $('testlist').innerHTML=rows(visibleTests,creature,notes);
}
function renderRoom(){
 $('main').innerHTML=testRoom(group,statusFilter,notes,coaching);$('query').value=query;drawRows();
}
function launchTest(id,direct=false){
 if(waiting.bringTests(()=>launchTest(id,direct)))return;
 if(!tests.has(id))return;
 if(tab==='testroom'&&!visibleTests.some(t=>t.id===id)){group=tests.get(id).group;query='';statusFilter='all';visibleTests=filterTrials(group,query,statusFilter,notes);window.scrollTo(0,0)}
 if(tab==='testroom'){roomScroll=window.scrollY;sequence=visibleTests.map(t=>t.id)}
 else if(!direct&&(tab!=='play'||!state()?.testId))sequence=[id];
 save.mode='trial';save.trial=newTrial(id);
 selected=booster=down=null;hints=[];navigate('play');startBoard()
}
function nextTest(){
 const index=sequence.indexOf(state().testId);
 if(index<0||index===sequence.length-1){openRoom();return}
 launchTest(sequence[index+1])
}
function nextLabel(s){return sequence.indexOf(s.testId)+1<sequence.length?'Next test':'Test list'}
function testBar(s){
 return '<div class="testbar"><button data-action="retry">Reset</button><button data-action="rate">Rate it</button><button data-action="next-test">'+nextLabel(s)+'</button></div>';
}
function rateTrial(s){
 const t=tests.get(s.testId),answers=notes[t.id]||{};
 const note=s.payday?s.loot+' coins collected in practice. Your wallet is unchanged.':s.demonstrated?s.demonstrated.pieces+' pieces · '+s.demonstrated.seals+' seals':s.demoTip||t.tip;
 modal('<span class="eyebrow">Test room · '+(s.status==='won'||s.testId==='shuffle'&&s.shuffleUsed?'Cleared':s.status==='lost'?'Out of moves':'In progress')+'</span><h2>'+t.name+'</h2><p>'+note+'</p>'+
 ['fun','clear'].map(k=>'<div class="rating"><b>'+(k==='fun'?'Was it fun?':'Was it clear?')+'</b>'+[true,false].map(v=>'<button data-action="mark" data-key="'+k+'" data-value="'+v+'" aria-pressed="'+(answers[k]===v)+'">'+(v?'Yes':'No')+'</button>').join('')+'</div>').join('')+
 '<textarea rows="2" maxlength="600" id="testNote" placeholder="What would you change?" aria-label="Notes about this mechanic"></textarea><small id="noteStatus">Ratings and notes stay on this device.</small>'+
 '<button class="primary" data-action="next-test">'+nextLabel(s)+'</button>'+(nextLabel(s)==='Next test'?pair(plain('retry','Reset'),plain('testroom','Test list')):pair(plain('retry','Reset'))));
 $('testNote').value=answers.note||''
}
function saveNote(key,value){
 const id=state().testId;
 notes[id]={...notes[id],guided:coaching,[key]:value};
 try{localStorage.setItem(NOTES,JSON.stringify(notes));$('noteStatus').textContent='Saved on this device.'}catch{$('noteStatus').textContent='Storage full. Export your notes before leaving.'}
}
function markTest(b){
 saveNote(b.dataset.key,b.dataset.value==='true');
 b.parentNode.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',b===el))
}
function downloadNotes(){
 const results=trials.filter(t=>notes[t.id]).map(({id,name,group})=>({id,name,group,...notes[id]}));
 if(!results.length){toast('Play and rate a test first.');return}
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([JSON.stringify({edition:'DOMT 2.5',results},null,2)],{type:'application/json'}));
 a.download='DOMT-playtest.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
let theaterId=0,mailDemo=false,printDemo=false,printSet='r';
function showLetter(id){
 if(Number.isInteger(id)&&id>=1&&id<=12)modal(letterPage(save,id,mailDemo),true,'mail-dialog');
}
function showOffice(how={}){
 if(waiting.bringRooms(()=>showOffice(how)))return;
 openOffice(save,how);visitOffice(save);navigate('hq')}
function renderOffice(){
 if(waiting.bringRooms(()=>{if(tab==='hq')renderOffice()}))return;
 $('main').innerHTML=headquarters(save,staffArt);
 swipeOffice($('main'),f=>officeTap({action:'ft-floor',id:f}));
}
function officeTap(d){
 const r=officeAct(save,d,persist);
 renderOffice();
 if(r.toast)toast(r.toast);
 if(r.fitted){sound(r.sound);buzz(r.sound==='win'?[30,35,65]:15);noteFinds();persist();if(r.paid&&r.floor<6)findSoon('badges-'+(r.floor+1))}
}
document.addEventListener('change',e=>{
 if(e.target.id==='playbill'&&tab==='showtime'){theaterId=Number(e.target.value)*5;navigate('showtime');sound('turn')}
});
let sampleBook=false,bookVolume=0;
const bookSave=()=>sampleBook?bookSample():save;
function openVolume(id){bookVolume=id;navigate('storybook')}
function browseChapters(page=latestLeaf(save),sample=false){
 sampleBook=sample;
 const id=Math.max(0,Math.min(page,latestLeaf(bookSave())));
 openVolume(Math.floor(id/5));
 if(id%5)$('leaf-'+id)?.scrollIntoView();
}
const coin=coinArt();
function aboutStreak(){
 const from=$('modal').querySelector('.dialog.sheet,.dialog.full');
 backToResult=!!from&&tab==='play'&&state().status!=='playing';
 modal(aboutRow(save),true,'ball-dialog');
}
// The ball keeps one fixed place at the top of every page outside a level.
function drawBall(){
 const bar=document.querySelector('.topright');if(!bar)return;
 bar.querySelector('.sc-ball')?.remove();
 bar.querySelector('.quick-audio')?.insertAdjacentHTML('beforebegin',ballButton(save,false));
}
const staffArt=(i,extra)=>worn(save,creature)(i,extra);
const mateArt=i=>+i===0?dressedPip(save,creature):staffArt(i);
const pal=(kind,x)=>petReact($('main'),kind,{moving:bossMotion(),x});

/* ---- Collection ---- */
// One find at a time, only between levels. `then` carries on with what the player asked for.
let afterFind=null;
function offerFind(then=null,key=nextFind(save),note=''){
 if(!key||!isOpen(save,'gold')||!$('modal').hidden&&!then)return false;
 cardAt=save.highest;
 afterFind=then;modal(foundCard(save,key,creature,note),false,'dk-dialog');sound('gift');
 return true;
}
// A find that has waited, at most one a visit: never when the game opens, never beside something new, and not while
// anything new still waits for its own visit. (The drafting table does not count: far along it may wait for weeks.) The others lie in the Collection with a dot. See whats-open-when.md.
const newsOwed=()=>packsLate()||crewNewsDue(save)||caseNews(save)||newsDue(save)||starNews(save)||!!lateIntro(save)||!!openingDue(save)||SCHEDULE.some(f=>save.highest>=f.at&&!isOpen(save,f.id));
function offerKept(then=null){
 if(!sitting.quiet()||newsOwed()||!offerFind(then))return false;
 sitting.took();return true
}
function findDone(set){
 const then=afterFind,key=$('modal').querySelector('[data-found]')?.dataset.found;
 afterFind=null;dropFind(save,key);
 const won=set?claimSet(save,set):'';
 persist();closeModal();if(won){sound('gift');toast('Set finished · +'+won)}
 then?.();
}
// For things found on a page, once its own little animation has played.
function findSoon(key){
 const page=tab;
 setTimeout(()=>{if(tab===page&&!busy&&$('modal').hidden&&save.rewards?.waiting?.includes(key))offerFind(null,key)},save.settings.motion?1300:200);
}
function noteFinds(){const before=owned;owned=queueFinds(save,owned);return owned!==before}
function openSet(key){
 const p=parseSet(save,key);
 if(p.id==='stamps'){volume=p.v;navigate('album');return}
 setId=p.key;navigate('set');
}
// Every room stands on the map, so anything that asks for Payday goes to the newest one waiting.
function openPaydays(){
 const w=paydayWorld(save);
 if(w>=0)aimAt(w);
 headHome();toast(w<0?'Every Payday is paid. Beat the next boss for another.':'Tap Payday to play it.');
}
function launchPayday(n){
 if(!Number.isSafeInteger(n)||!(n===-1||n>0&&save.stars[n*10]))return openPaydays();
 if(save.paydays[n]!=null){toast('This Payday paid '+save.paydays[n]+' coins.');return}
 // Only one room can be half played. It goes first.
 if(save.payday?.status==='playing'&&save.payday.payday!==n&&save.payday.turn){n=save.payday.payday;toast('First finish '+paydayInfo(n).name+'.')}
 if(save.payday?.payday!==n||save.payday.status!=='playing')save.payday=paydayBoard(n);
 save.mode='payday';openBoard()
}
// Payday coins fly to the tally, coin pieces to the purse beside the score.
function flyCoins(f,to='tally',spots=f.coinHits,art=coin,quiet=false){
 if(!quiet)sound('coin',spots.length);
 if(!bossMotion()||!Element.prototype.animate)return;
 const dest=(to.nodeType?to:$(to))?.getBoundingClientRect();
 if(!dest)return;
 const hits=spots.slice(0,14).map(i=>$('board').children[i].getBoundingClientRect());
 hits.forEach((src,j)=>{
  // A coin is a coin everywhere. Other small things keep their simple hop.
  if(art===coin){flyCoin(src.x+src.width/2,src.y+src.height/2,dest.x+Math.min(12,dest.width/2),dest.y+dest.height/2,{ms:440,delay:(f.hits?.wait(spots[j])||0)+j*14,k:spots[j]+j,size:24,jump:26});return}
  const el=document.createElement('span');
  const x=src.x+src.width/2-11,y=src.y+src.height/2-11,dx=dest.x+dest.width/2-x-11,dy=dest.y-y;
  el.className='coin-flight';el.innerHTML=art;el.style.opacity=0;document.body.append(el);
  el.style.left=x+'px';el.style.top=y+'px';
  const flight=el.animate([{transform:'scale(.7)',opacity:1},{transform:'translate('+dx*.33+'px,'+(dy*.5-22)+'px) scale(1.3) rotateY(180deg)'},{transform:'translate('+dx+'px,'+dy+'px) scale(.72)',opacity:.3}],{duration:440,delay:(f.hits?.wait(spots[j])||0)+j*14,easing:'ease-in',fill:'forwards'});
  flight.onfinish=flight.oncancel=()=>el.remove()
 })
}
// The purse shows only on levels with coin pieces. It is paid with the win.
function purse(s){
 if(s.benefitDemo||s.status!=='playing'&&!s.purse||!hasCoins(s))return '';
 return '<span class="dk-purse" id="purse" aria-label="'+(s.purse||0)+' coins found">'+coin+'<b>'+(s.purse||0)+'</b></span>';
}
// Coins for spare moves join the purse of the level, which appears with the first one if there was none.
let spareCoins=0;
function addSpare(worth){
 if(!worth)return;
 // With large text the line may be folded away, and nothing under it may jump now.
 if(!$('purse')&&document.querySelector('.dk-line')?.offsetHeight)document.querySelector('.dk-line .dk-score')?.insertAdjacentHTML('beforebegin','<span class="dk-purse" id="purse">'+coin+'<b>0</b></span>');
 const el=$('purse'),b=el?.querySelector('b');if(!b)return;
 spareCoins+=worth;b.textContent=+b.textContent+worth;el.setAttribute('aria-label',b.textContent+' coins found');again(el,'bump');
}
// The goals are done, so their card turns over and shows what the spare moves bring.
function rewardCard(pay){
 const at=$('hud')?.querySelector('.targets')?.getBoundingClientRect();if(!at?.width||!pay)return null;
 // Measured before anything is added, so the page is laid out once.
 const cell=$('board').querySelector('.cell')?.getBoundingClientRect().width||40;
 $('hud').classList.add('paying');
 const el=document.createElement('div');el.className='cs-reward'+(at.width<210?' slim':'');el.setAttribute('aria-hidden','true');el.style.cssText='left:'+at.left+'px;top:'+at.top+'px;width:'+at.width+'px;height:'+at.height+'px';
 // The number has its full width from the start, so the coin keeps its place while others fly to it.
 el.innerHTML='Reward<span>'+coin+'</span><b'+(at.width<210?' style="min-width:'+String(pay).length+'ch"':'')+'>0</b>';document.body.append(el);el.animate([{transform:'perspective(600px) rotateX(-92deg)'},{transform:'perspective(600px) rotateX(12deg)',offset:.7},{transform:'none'}],{duration:340,easing:'ease-out'});
 const fountain=createFountain({card:el,icon:el.querySelector('span'),number:el.querySelector('b'),pay,size:Math.round(Math.min(58,Math.max(34,cell*1.05))),clink:k=>payoff.sting('clink',k),buzz});
 return {el,fountain};
}
function fillPurse(f){
 const slow=firstTime($('board'),'coin');
 flyCoins(f,'purse',f.coins,coin,!slow);landNote($('purse'),coinNote(f.purse+spareCoins-(+$('purse')?.querySelector('b').textContent||0)),{slow,kind:'coin'});
 const wait=bossMotion()?430+(f.hits?.wait(f.coins[0])||0):0;
 setTimeout(()=>{const el=$('purse'),n=f.purse+spareCoins;if(!el)return;el.querySelector('b').textContent=n;el.setAttribute('aria-label',n+' coins found');again(el,'bump')},wait);
}
// Items of the Case of the Week fly to a counter that appears with the first one. A few are enough.
function fillItems(f){
 const el=$('clues');if(!el)return;
 const slow=firstTime($('board'),'item');
 el.hidden=false;flyCoins(f,'clues',f.items.slice(0,6),el.querySelector('svg').outerHTML,true);
 if(slow)landNote(el,itemNote(save),{slow,kind:'item'});
 setTimeout(()=>bumpCounter($('clues'),f.itemCount,save),bossMotion()?430+(f.hits?.wait(f.items[0])||0):0);
}
// Golden Paper has no counter on this screen, so it flies to the score. Only a new color or a prize has a label.
function keepGold(f,prior,text){
 const i=f.indices.find(i=>prior.tiles[i]?.gilded),at=$('score')?.closest('.dk-score')||$('score'),note=i!==undefined&&(text?landNote(at,text,{slow:true,kind:'gold'}):at);
 if(note)flyCoins(f,note,[i],'<span class="eb-foil">'+gem(prior.tiles[i].c)+'<i></i></span>');
 return !!note;
}
function coinHUD(s){
 return '<div class="moves"><span>MOVES</span><b>'+s.moves+'</b></div><button class="targets cash-target" data-action="goals"><div class="goal-title">'+(s.testId?'Practice · No payout':s.loot>=COIN_CAP?'Full purse':'Collected')+'</div><strong id="tally">'+coin+' '+s.loot+' / '+COIN_CAP+'</strong></button>'
}
document.addEventListener('input',e=>{
 if(e.target.id==='query'){query=e.target.value;drawRows()}
 if(e.target.id==='testNote')saveNote('note',e.target.value);
});
document.addEventListener('submit',e=>{
 if(!e.target.matches('[data-map-level]'))return;
 e.preventDefault();const l=Math.floor(+$('mapLevel').value);
 if(l>=1&&l<=save.highest){closeModal();mapNow()?.toLevel(l)}else toast('Pick a level from 1 to '+comma(save.highest)+'.')
});
document.addEventListener('change',e=>{
 if(e.target.id==='stampVolume'){volume=Number(e.target.value);navigate('album')}
 if(e.target.id==='bookVolume')openVolume(Number(e.target.value));

 if(e.target.id==='review'){statusFilter=e.target.value;drawRows()}
});

const BOOST=[{id:'cut',icon:'✂',name:'Scissors',desc:'Clear one tile and damage its obstacle.',cost:TOOL_PRICES.cut},{id:'cross',icon:'✚',name:'Crosscut',desc:'Clear an entire row and column.',cost:TOOL_PRICES.cross},{id:'prism',icon:'✦',name:'Confetti',desc:'Clear every piece of the selected color.',cost:TOOL_PRICES.prism}];

const music=createAudio(()=>save.settings,msg=>toast(msg));
const sound=(kind='match',chain=1)=>music.cue(kind,chain);
const payoff=createPayoff({play:(kind,k,n,paid)=>music.notes((pack,key)=>notesOf(kind,pack,key,k,n,paid)),settings:()=>save.settings,moving:()=>bossMotion(),buzz:ms=>buzz(ms),rain:(from,to,n,at,aim)=>coinShow(from,to,n,{at,aim})});
// Coins that are earned or spent, seen from every place: coin-show.mjs draws them, this knows the sounds and the purse.
const coinShow=(from,to,n,x={})=>showCoins({from,to,n,moving:bossMotion(),buzz,clink:k=>payoff.sting('clink',k),...x});
const purseButton=()=>document.querySelector('.topright .currency'),seen=el=>!!el?.getClientRects().length;
function toPurse(from,n){
 const b=purseButton(),el=$('coins');if(!(n>0)||!seen(b)||payoff.held()!==undefined)return;
 coinShow(from,b.querySelector('.wallet-coin')||b,n,{number:{el,from:save.coins-n,to:()=>save.coins}});
}
// A tap that earned or cost coins. Measured before, because the page is often drawn anew. Loading another save is neither.
{let was=null;
 document.addEventListener('click',e=>{const b=e.target.closest?.('button,[data-action]');was=b&&seen(b)?{save,coins:save.coins,rect:b.getBoundingClientRect()}:null},true);
 window.addEventListener('click',()=>{const x=was;was=null;if(!x||x.save!==save||tab==='play'||!bossMotion())return;const n=save.coins-x.coins,b=purseButton();
  if(n>0&&n<=2000)toPurse(x.rect,n);else if(n<0&&seen(b))coinShow(b.querySelector('.wallet-coin')||b,x.rect,-n,{spend:true,number:{el:$('coins'),from:x.coins,to:()=>save.coins}})});
}
// Seen on the board: from here on no more moves can be bought.
const decided=()=>$('main')?.querySelector('.dk')?.classList.add('decided');
const react=createReact(()=>save.settings,{sound});
function syncMusic(){music.scene(tab==='play'&&state()?.boss!==null,tab==='play'&&state()?.status!=='playing',tab==='play'?regionNum(state().level)-1:tab==='map'?mapPage:regionNum(save.highest)-1)}
function enterLevel(){
 returnBrief=false;later.away();closeModal();render();window.scrollTo(0,0);showGoals(true)
}
clockFor(KEY);
const rush=createRush({state:()=>state(),busy:()=>busy,free:()=>tab==='play'&&$('modal').hidden&&!afterMove.waiting,motion:()=>save.settings.motion,save:()=>persist(),away(){persist();if($('modal').hidden)openPause()},tick:()=>sound('ui'),over:()=>rushOver()});
const RESCUE_SOUNDS={roll:['ui'],lift:['unfold'],flood:['shuffle'],sneeze:['wind'],warning:['warning'],goal:['goal'],break:['break']};
const rescue=createRescue({state:()=>state(),busy:()=>busy,free:()=>tab==='play'&&$('modal').hidden&&!afterMove.waiting,motion:()=>bossMotion(),tick:()=>sound('ui'),sound:k=>sound(...RESCUE_SOUNDS[k]),over:()=>rescueOver()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&tab==='play'&&isRescue(state())&&state().turn&&state().status==='playing'&&!busy){persist();if($('modal').hidden)openPause()}});
function sleep(ms,exact){if(rush.on())return rush.sleep(ms,exact);return new Promise(r=>setTimeout(r,save.settings.motion?ms:Math.min(ms,20)))}
// Messages wait while a result is on screen. See toasts.mjs.
// On a board the message lies in the strip under it; anywhere else just above the buttons.
const seatToast=()=>{const t=$('toast');seatNote(t);if(!t.classList.contains('on-desk'))clearSpot(t)};
// On the map the clock itself says it, and better.
// It finds its place with the next picture, when the board has been laid out anyway.
let seating=0;
const toasts=createToasts({show:msg=>{$('toast').textContent=msg;const mine=++seating;requestAnimationFrame(()=>{if(mine!==seating)return;seatToast();$('toast').classList.add('show')})},hide:()=>{seating++;$('toast').classList.remove('show')},covered:()=>busy||!$('modal').hidden,free:()=>!saying('#toast')&&!later.up,now:()=>tab==='play'&&state()?[state().level,state().bonus,state().turn].join():tab,clear:()=>{document.querySelectorAll('.dk .mk-note').forEach(x=>x.remove());hush();closeTag();later.away()}});
// Good news comes after the win, the picture and Payday are put away, one at a time. See later.mjs.
// Between a finished world and the map there may be a visit to the office.
const payGuard=createGuard();
let fromSpot=false;
const onLevel=()=>save.mode==='journey'&&state()?.status==='playing',later=createLater({
 stays:()=>tab!=='watch'&&$('modal').hidden&&!booster&&(tab!=='play'||onLevel()),
 // The slip about the last levels, today's stamp and a freshly fitted spot each have the screen to themselves first.
 free:()=>tab!=='watch'&&!busy&&!fromSpot&&!corner.resting&&$('modal').hidden&&!toasts.up&&!document.querySelector('.hm-recap,.pc.punching,.pc-say,.ft-shower')&&(tab!=='play'||onLevel()&&state().turn>0&&!booster&&!down&&!saying()&&!document.querySelector('#boardShell .pl,.dk-call,.fo-tip')&&state().level+':'+state().turn),
 show:x=>x.kind==='race'&&overSlip(x)||x.kind==='times'&&firstSlip(x)||(x.kind==='stamp'&&tab==='map'&&document.querySelector('.pc')?null:['note','stamp','race','times'].includes(x.kind)?(x.text??=x.kind==='race'?overWords(x):firstWords(x),toasts.now(x.text),{el:{remove:()=>toasts.drop()},ms:toasts.lasts(x.text)}):x.kind==='pack'?cards.slip():x.kind==='goals'?goalSlip(x.list,{sound,buzz,motion:bossMotion(),paid:toPurse}):x.kind==='rank'?(sound('goal'),buzz([14,32,20]),rankMoment(save,x,{moving:bossMotion()})):(sound('unfold'),gemMoment(x.n,{moving:bossMotion()})))});
const toast=msg=>toasts.toast(msg);keepSeated($('toast'));
// The full boss figure where its art is ready, otherwise the staff portrait.
const bossName=id=>id===24?'Redline':COMP[id]?.name||'';
const bossFigure=(id,pose='idle',set='combat')=>bossArt(id,creature(id),{pose,set,name:bossName(id)});
function creature(i,extra=''){
 if(i===24)return '<span class="creature staff-sprite redline '+extra+'" data-sprite="24" style="--cx:50%;--cy:50%;--rows:100%;--sheet:url('+(window.DOMTFiles?.('redline.webp')||'redline.webp')+')" role="img" aria-label="Redline"></span>';
 i=COMP[i]?i:0;
 const row=Math.floor(i%16/4);
 return '<span class="creature staff-sprite '+extra+'" data-sprite="'+i+'" style="--cx:'+(i%4)*100/3+'%;--cy:'+row*(i<16?100/3:100)+'%;--sheet:url('+(window.DOMTFiles?.(i<16?'staff.webp':'staff-b.webp')||(i<16?'staff.webp':'staff-b.webp'))+');--rows:'+(i<16?400:200)+'%" role="img" aria-label="'+COMP[i].name+'"></span>'
}
// An answer to a tap on a result cannot wait for the result to go. The next world's name on the map comes with its volume.
const waiting=createWaiting({say:msg=>toasts.now(msg),where:()=>tab+($('modal').hidden?'':$('modal').querySelector('h2')?.textContent),
 arrived:highest=>{if(highest%1000>980&&tab==='map'&&$('modal').hidden&&!busy)render()}});
// A save from another phone can have a fitted office. Its pieces stand on the map.
const newRooms=()=>{if(save.fit&&tab==='map'&&$('modal').hidden&&!busy)render()};
function begin(l,mode='journey',variant=0,options=null){
 if(waiting.bring(l,()=>begin(l,mode,variant,options)))return;
 if(mode==='journey'&&save.stars[l])mode='replay';
 save.mode=mode;
 let b=makeLevel(l,variant,options||{});
 if(options){b.custom=true;b.labConfig=options}
 // Today's File is the same for everybody, so nobody brings a coworker to it.
 onDuty(b,mode==='challenge'?0:save.equipped);
 if(mode==='challenge'){b.day=today(save).id;save.day.attempts++}
 else prepBoard(save,b);
 // Pip's gift after two losses comes with every new try, whichever button asked for it.
 openCase(save,b,true);if(mode==='journey')keepStart(save.journey,b);if(['journey','replay'].includes(mode))carryOver(save,save[mode],b);
 b.initialMoves=b.moves;save[mode]=b;openBoard();
}
function openBoard(){
 // Only ever before the first move of a board. One that is half played goes on.
 if(!state().turn&&state().status==='playing'&&corner.rest(openBoard)){persist();return}
 cocoa.serve(state());
 clearBoss();clearStamp();hush();if(state()?.boss!=null)loadBoss(BOSSES[state().boss].sprite);
 $('announcer').textContent='';
 selected=booster=down=null;hints=[];tab='play';persist();enterLevel();
}
function playLevel(l){
 if(l>save.highest||l<1)return;
 if(l===save.highest)forgetSpot();
 const mode=save.stars[l]?'replay':'journey';
 if(save[mode]?.level===l&&save[mode].status==='playing'){save.mode=mode;openBoard()}
 else if(save[mode]?.level===l&&save[mode].status==='lost'&&mode==='journey'){
  save.mode=mode;tab='play';closeModal();render();showResult();
 }else begin(l,mode);
}
// Today's File. `versus` is a friend's link to this same file, until the tab is closed.
let versus='';
function daily(retry=false){
 const d=today(save);if(retry&&versus&&readPass(versus).day!==d.id)versus='';
 if(!retry&&save.challenge?.day===d.id&&save.challenge.status==='playing'){save.mode='challenge';openBoard()}
 else begin(d.board,'challenge',d.variant);
}
// A new feature introduces itself on Home or after a win, never on top of a level card.
const sitting=createVisit({version:VERSION,highest:save.highest});
let afterIntro=null;
function levelCard(l){
 // Its volume is still on its way, and so is its card.
 if(!here(l))return true;
 const b=makeLevel(l);
 return hasCard(save,b,encounterKeys(b),!!newFold(l,save.seen));
}
// For an older player news may now and then take the place of the board's note, never of a boss, a fold or a world's
// first card. The note then comes with the next board that has the same thing. See visit.mjs.
let noteOff=0;
function boardFirst(l,late){
 if(!levelCard(l))return false;
 return !late||!here(l)||!sitting.over()||hasCard(save,makeLevel(l),[],!!newFold(l,save.seen))
}
// The age question is no news: on the first visit after an update the first new thing still comes after the level.
const askedAge=()=>{if(!sitting.fresh)sitting.took()};
function newsShown(){const l=save.highest,instead=here(l)&&levelCard(l);cardAt=l;if(instead)noteOff=l;sitting.took(instead)}
// The cup waits for the letter about skills.
const cupFirst=(then=null)=>!(crewNewsDue(save)&&sitting.free())&&cocoa.offer(then);
function offerIntro(then=null){
 if(packsLate()&&offerCards(then))return true;
 // The letter about skills comes first: it changes the very next level. One card a level, whatever it is about.
 const free=$('modal').hidden||then,room=worldStyle(regionNum(save.highest)-1),turn=sitting.free(),crewLetter=free&&turn&&crewNewsDue(save),next=free&&!crewLetter?dueIntro(save):null,due=next&&(turn||!sitting.fresh&&!backlog(next,save.highest))?next:null,more=free&&turn&&!crewLetter&&!due&&roomForNews(save);
 const story=more&&caseNews(save),news=more&&!story&&newsDue(save),stars=more&&!story&&!news&&starNews(save),f=due||more&&!story&&!news&&!stars&&lateIntro(save)||null;
 if(!crewLetter&&!story&&!news&&!stars&&!f||boardFirst(save.highest,!due||backlog(due,save.highest)))return false;
 const card=crewLetter?crewNews(save,mateArt,room):story?caseNewsCard(save,room):news?newsCard(creature,room,newPortraits(save),errandsPaid()):stars?starNewsCard(save,room):introCard(save,f,mateArt,room);
 if(f?.id==='staff'){crewNewsSeen(save);firstDay(save)}
 // News takes its place among the introductions too, so the next card keeps its distance.
 if(crewLetter){crewGift(save);introduce(save,'staff')}else if(story){caseNewsSeen(save);introduce(save,'shredder')}else if(news){save.events.met=2;introduce(save,'goals')}else if(stars){starNewsSeen(save);introduce(save,'pets')}
 else{introduce(save,f.id);prepEvents(save);queueKept(save,f.id);if(f.id==='pets')starNewsSeen(save);if(f.id==='streak')dealLadder(save,save.journey)}
 newsShown();
 persist();render();afterIntro=then;
 modal(card,false,'dk-dialog');sound('turn');
 return true;
}
// A new season, once and only on the map. The look arrives when the card is closed.
function offerSeason(){
 const x=tab==='map'&&$('modal').hidden&&sitting.free()&&!levelCard(save.highest)?openingDue(save):null;if(!x)return false;
 sitting.took();
 afterIntro=()=>{opened(x.month);render()};
 cardAt=save.highest;
 modal(seasonCard(x,worldStyle(regionNum(save.highest)-1)),false,'dk-dialog');sound('turn');
 return true;
}
/* ---- The way from one stop to the next. The order lives in stops.mjs. ---- */
// World complete. It is marked as seen when its button is pressed, so closing the
// app in the middle shows it once more and nothing else is lost.
// It leads to Payday right away, or to the map, where the next floor unfolds.
// Its first offer is the bare spot this world left. Later brings what comes next, in the same place.
function offerWorld(then=null,later=false){
 const i=worldDue(save);
 if(i<0||!$('modal').hidden&&!then&&!later)return false;
 const b=save.journey,won=b?.level===(i+1)*10&&b.status==='won'?b:null;
 const hire=won?.unlocked;
 const gains=[hire!==undefined&&isOpen(save,'staff')?{art:staffArt(hire),text:COMP[hire].name+(save.companions[hire]>1?' · Rank '+save.companions[hire]:' joined you')}:hire!==undefined?{art:creature(hire),text:COMP[hire].name+'. '+firstDayNote(save)}:null,
  won?.cup?{art:cupArt(1,false),text:'Hot cocoa'}:null,won?cardsGain(save):null].filter(Boolean);
 const x=nextStop(save);
 modal(worldScreen(save,i,{gains,spot:later||!isOpen(save,'hq')?-1:worldSpot(save,i),side:x.kind!=='level'&&x.after===(i+1)*10?x:null}),false,'dk-dialog full world-dialog');
 const root=$('modal').querySelector('.wc'),calm=!bossMotion();
 if(later){root.classList.add('rush');return true}
 // Tapping the picture finishes the show at once.
 root.addEventListener('click',e=>{if(!e.target.closest('button'))root.classList.add('rush')});
 const at=(ms,f)=>setTimeout(()=>{if(root.isConnected&&!root.classList.contains('rush'))f()},calm?0:ms);
 at(750,()=>sound('goal'));at(1500,()=>{sound('win');buzz(finishesFloor(i)?[30,35,65,40,90]:[30,35,65])});
 return true;
}
function worldDone(){
 if(save.journey?.cup)cocoa.given();
 worldSeen(save);lastSeen=standing(save);persist();closeModal();headHome();
 // News waits until the floor is open.
 mapNow()?.settled(()=>{if(tab==='map'&&$('modal').hidden)offerNews()});
}
// From the finished world to its bare spot. Nothing is bought on the way: the page has the price on its own button.
function seeSpot(w){
 if(save.journey?.cup)cocoa.given();
 worldSeen(save);lastSeen=standing(save);persist();closeModal();showOffice({w,from:'world'});fromSpot=true;payGuard.shown(true);
}
function worldStage(){
 if(save.journey?.cup)cocoa.given();
 worldSeen(save);persist();closeModal();openStop();
}
// Everything between a finished stop and the next one, one thing at a time.
let cardAt=-3; // The level before which the last card was shown, in this visit.
function goOn(found=false){
 if(corner.rest(()=>goOn(found)))return;
 if(offerWorld(()=>goOn(found)))return;
 if(nextStop(save).kind==='level'&&waiting.bring(save.highest,()=>goOn(found)))return;
 // One card at most between two levels. Whatever else is due waits for the next win.
 // After an update several can be due at once, so two levels without any follow each one.
 // A cup helps levels only, so it never stands before Payday or the bonus.
 if(nextStop(save).kind==='level'&&cupFirst(openStop)||save.highest>=cardAt+3&&(offerIntro(openStop)||offerCards(openStop)||!found&&!levelCard(save.highest)&&offerKept(openStop)))return;
 openStop();
}
function openStop(){
 const x=nextStop(save),room=save.payday;
 if(x.kind==='bonus')playBonus(x.id,false);
 // An older room that is half played goes first. Only one can be open.
 else if(x.kind==='payday')launchPayday(room?.status==='playing'&&room.turn?room.payday:x.id);
 else playLevel(save.highest);
}
function laterStop(){
 const p=save.payday;
 skipStop(save);
 if(save.mode==='payday'&&p?.status==='playing'&&!p.turn)save.payday=null;
 save.mode='journey';persist();
 // Turned down on the map or under a finished world. Pip walks on, and the level waits for a tap.
 if($('modal').querySelector('.wc')){worldDone();return}
 if(tab==='map'){headHome();return}
 closeModal();goOn();
}
// Labels for the buttons that lead on. onPath is false for rooms opened from a menu.
const stopName=x=>x.kind==='payday'?'Payday':x.rush?'Rush Hour':x.rescue?'Rescue':x.kind==='bonus'?'Bonus':'Level '+x.id;
const onPath=s=>{const x=stopHere(save);return !!x&&!s.previewBonus&&!s.testId&&(s.payday?x.kind==='payday':!!s.bonus&&x.kind==='bonus'&&x.id===s.bonus)};
const waitsHere=s=>onPath(s)&&nextStop(save).kind!=='level';
function introDone(){const then=afterIntro;afterIntro=null;closeModal();then?.()}
function headHome(){
 navigate('map')
}
// Home and Pause while the pieces move, see after-move.mjs. Every board is already saved after each move.
const afterMove=createAfterMove({busy:()=>busy,ready:()=>{for(const b of document.querySelectorAll('.dk-top .on'))b.classList.remove('on');return tab==='play'&&state()?.status==='playing'&&$('modal').hidden},hurry(){dropAhead();if(isRush(state()))rush.hurry()},acts:{leave:()=>leaveBoard(),pause:()=>openPause()}});
function leaveBoard(){
 const s=state(),kept=save.mode!=='trial'&&s?.status==='playing'&&s.turn>0;
 if(s?.made==='own'){save.mode='journey';persist();navigate('draft');return}
 homeNews();
 if(kept)toast('Your board is saved.')
}
function offerSafe(){
 if(!age.mayUseCloud()||!sitting.free())return;
 if(codes&&iosTab()){
  if(save.highest<4||codes.get()||cloud?.view().linked||!$('modal').hidden||!keptPlace.mayAsk())return;
  sitting.took();keptPlace.asked();codes.ask();modal(askCard(save,navigator.userAgent),true,'sync-dialog');return
 }
 if(!codes||codes.asked||save.highest<12||cloud?.view().linked||!$('modal').hidden)return;
 sitting.took();codes.ask();modal(safeCard(save),true,'sync-dialog')
}
// Home shows one thing at a time: the recap, then a new feature, then a find.
function homeNews(){
 if(worldDue(save)>=0)lastSeen=standing(save);
 headHome();
 sendTotals();if(codes&&cloud?.view().stage==='pending')cloud.run();
 // Somebody who leaves a board half way may come back to it in peace.
 if(!(state()?.status==='playing'&&state().turn)&&corner.rest(()=>{offerNews();cocoa.farewell()}))return;
 offerNews();cocoa.farewell()
}
function offerNews(){
 // Somebody back from fitting out a spot has seen enough cards. The rest comes with the next level.
 const enough=fromSpot;fromSpot=false;
 if(door.offer()){askedAge();return}
 if(offerWorld()||keptPlace.away||enough||nextStop(save).kind==='level'&&cupFirst())return;
 // By way of the map, cards keep the same distance as from level to level.
 if(save.highest>=cardAt+3&&!offerIntro()&&!offerTable()&&!document.querySelector('.hm-recap')&&!offerCards()&&!offerSeason()&&!offerKept())offerSafe();
}
// The drafting table says hello once, when nothing else has a card to show.
function offerTable(){
 if(!isOpen(save,'maker')||!isOpen(save,'hq')||tableDoor()||!calmMoment(save)||!clearAhead(save)||!$('modal').hidden||levelCard(save.highest))return false;
 if(!sitting.free()&&(sitting.fresh||backlog(SCHEDULE.find(f=>f.id==='maker'),save.highest)))return false;
 cardAt=save.highest;sitting.took();maker.go('intro');return true
}
function navigate(next){
 if(waiting.bring(pageLevel(next,{volume,setId,theaterId,bookVolume}),()=>navigate(next)))return;
 payGuard.shown();tab=next;selected=booster=down=null;hints=[];closeModal();render();window.scrollTo(0,0)
}
function initialize(){
 init(save);today(save);prepareExtras(save);prepBenefits(save);openPages(save);openSeasons(save);giveKeepsakes(save);prepSchedule(save);prepPath(save);prepCocoa(save);prepBring(save);prepCards(save);eventNote=[prepEvents(save),vend(save),refundSlips(save)].filter(Boolean).join(' · ');prepPets(save);prepFit(save);prepRanks(save);keepLongest(save);gemsHad=gemsEarned(save);
 if(save.journey?.status==='playing'){
  if(save.streak>=10&&isOpen(save,'streak')&&!save.stars[save.journey.level])save.journey.superConfetti=true;
  else delete save.journey.superConfetti;
 }
 if(save.day?.bonus)save.day.bonus=save.day.bonus.replace(' scraps',' coins');
 const wallet=document.querySelector('.currency .wallet-coin');if(wallet){wallet.innerHTML=coin;setTimeout(warmCoins,2600);keepGlint(purseButton,()=>bossMotion()&&!document.hidden&&tab!=='play'&&$('modal').hidden&&!coinsFly()&&seen(purseButton()))}
 for(const k of ['seen','certified','finds','records','stamps'])save[k]??={};
 // A player who has never touched the old opening board gets the new lesson.
 if(save.journey?.level===1&&!save.journey.turn&&!save.journey.score&&!save.journey.introduced&&!save.journey.opening)save.journey=null;
 if(!save.journey){
  const b=save.journey=makeLevel(save.highest);
  onDuty(b,save.equipped);prepBoard(save,b);openCase(save,b,true)
 }
 if(save.mode==='journey'&&save.journey.status==='playing'&&save.stars[save.journey.level]){
  save.replay=save.journey;save.mode='replay';
 }
 if(!save[save.mode])save.mode='journey';persist();
}
initialize();
// Hot cocoa: the cup beside Play. See cocoa.mjs.
watchFit($('modal'),()=>fitWin($('modal')));
const cocoa=createCocoa({save:()=>save,state:()=>state(),persist:()=>persist(),modal:(...x)=>modal(...x),close:()=>closeModal(),refresh:()=>{if(tab==='map')render()},
 sound:x=>sound(x),buzz:x=>buzz(x),toast:x=>toast(x),playing:()=>tab==='play'&&$('modal').hidden});
// Watch it again: every game is written down, see watch-door.mjs. This is what the player page draws with.
const replays=createDoor({save:()=>save,board:(s,f=null)=>renderBoard(s,f),hud:s=>renderHUD(s),swap:(a,b)=>animateSwap(a,b),sound:x=>sound(x),motion:()=>bossMotion(),
 match:(f,was)=>music.match(f,was),frame:(f,was)=>playFrame(f,$('board'),$('boardShell'),gem,bossMotion(),was,null),
 powers:f=>playPowers(f.powerFX,$('board'),$('boardShell'),gem,bossMotion(),impactPlan(f,f.state.n)),
 room:s=>worldStyle(regionNum(s.level)-1),pip:()=>dressedPip(save,creature),goalArt:(s,x)=>goalArt(s,x),modal:(...x)=>modal(...x),say:x=>toast(x),
 title:s=>s.payday?paydayInfo(s.payday).name:s.bonus?bonusInfo(s.bonus).name:isFile(s,s.day)?fileName(s.day):'Case of the Day',
 nameOf:x=>x.mode==='bonus'?'Bonus stage':x.mode==='payday'?'Payday':x.mode==='challenge'?'Today’s File':'Level '+comma(x.level),
 where:()=>tab,busy:()=>busy,go:x=>navigate(x),redraw:()=>render(),fromGame:()=>save.mode==='trial'&&state()?.fromGame?state():null,keep:()=>persist(),
 result(){tab='play';closeModal();render();showResult()},
 // Straight to the board: whoever comes from the middle of a game knows what it asks for.
 practice(b){save.trial=b;save.mode='trial';clearBoss();clearStamp();selected=booster=down=null;hints=[];tab='play';closeModal();persist();render();toast('Practice. Your own game stays as it was.')}},VERSION);
// Bring along: power-ups of the player's own, before the first move. See bring.mjs.
const corner=createCorner({time:createPlaytime(),modal:(...x)=>modal(...x),close:()=>closeModal(),pip:()=>dressedPip(save,creature),home:()=>headHome(),grown:()=>age.ageGroup()==='grown',group:()=>age.ageGroup(),
 me:people.on,who:()=>people.list.map(p=>({id:p.id,name:esc(called(p)),face:creature(p.face),group:ages.group(p.id)})),timeOf:id=>createPlaytime({key:keyFor(id)})});
const bring=createBring({save:()=>save,state:()=>state(),persist:()=>persist(),start:()=>state().introduced?closeModal():startBoard(),retry:()=>begin(state().level,save.mode,state().variant),
 over:(html,cls,result)=>{modal(html,true,cls);backToResult=result},redraw:()=>{renderBoard(state());updateBoost();cocoa.banner($('main'),state())},sound:x=>sound(x),buzz:x=>buzz(x),toast:x=>toast(x)});
// Card packs, earned by playing and never sold. See cards.mjs.
const cards=createCards({save:()=>save,draw:creature,tab:()=>tab,later:()=>later,modal:(...x)=>modal(...x),closeModal:()=>closeModal(),done:()=>introDone(),render:()=>render(),persist:()=>persist(),sound:x=>sound(x),buzz:x=>buzz(x),toast:x=>toast(x),moving:()=>bossMotion()});
// One piece of news a visit, and none before the first level after an update. Whoever has just reached 28 is not late.
const offerCards=(then=null)=>($('modal').hidden||!!then)&&(sitting.free()||!sitting.fresh&&!backlog({at:FIRST_LEVEL},save.highest))&&cards.offer(()=>boardFirst(save.highest,packsLate()),()=>{newsShown();afterIntro=then});
// For an older player they come before every other card. See docs/whats-open-when.md.
const packsLate=()=>!save.cards&&backlog({at:FIRST_LEVEL},save.highest);
// Levels that players draw. See maker-door.mjs and docs/level-maker.md.
// Sending a made level asks here first: under 13 a grown-up has to open it.
const askGrownUp=then=>door.need('share',then);
const maker=createMakerDoor({allow:then=>askGrownUp(then),save:()=>save,state:()=>save.mode==='trial'?save.trial:null,root:()=>$('main'),tab:()=>tab,busy:()=>busy,
 ready:()=>tab==='play'&&!busy&&!document.hidden&&$('modal').hidden&&!document.querySelector('.dk-call'),
 go:to=>navigate(to),home:()=>homeNews(),begin:()=>playLevel(save.highest),back:()=>{save.mode='journey';persist()},play:b=>{save.trial=b;save.mode='trial';openBoard()},
 modal:(...x)=>modal(...x),close:()=>{if(!$('modal').hidden)closeModal()},focus:()=>$('modal').querySelector('.dk-go')?.focus({preventScroll:true}),
 persist:()=>persist(),draw:i=>creature(i),toast:x=>toast(x),say:x=>toasts.now(x),sound:x=>sound(x),buzz:x=>buzz(x)});
let owned=ownedItems(save);
// Rivalry uses the disposable trial slot. Only a verified best score can
// escape it. Locked rounds always open in practice, even through deep links.
function launchRival(id,practice=false){
 if(busy||!Number.isInteger(id)||id<1||id>20)return;
 save.trial=rivalBoard(id,practice||!rivalOpen(save,id));
 save.mode='trial';openBoard();
}
function raceCourt(){
 const b=save.trial;
 $('main').innerHTML=rivalMenu(save,creature);
 if(b?.rival&&b.status==='playing'&&b.turn){
  const name=rivalInfo(b.rival).name;
  $('main').querySelector('.rr-poster').insertAdjacentHTML('afterend',
   '<button class="rr-btn rr-resume" data-action="resume-rival">Resume '+(b.practiceRival?'practice':'race')+' · '+name+' · '+b.moves+' left</button>');
 }
}
function beginLab(pair=['plane','row'],technique=null){
 save.mode='trial';
 if(!technique){
  const s=save.trial=combinationBoard(pair);
  onDuty(s,save.equipped);
  openBoard();return;
 }
 const s=onDuty(foldingBoard(technique,pair),save.equipped);
 save.trial=s;selected=null;booster=null;hints=[];tab='play';persist();enterLevel();
}
let idleTimer;
// The map and existing board UI communicate with the new desks through this
// small adapter. See docs/employee-benefits-ui.md before moving UI surfaces.
// Each screen goes back to the page that lists it. See places.mjs.
function openBenefits(view='',demo=false){
 if(!routes.includes(view))return navigate(isOpen(save,'hq')?'things':'map');
 if(demo&&!ebDemo)resetStaffDemo();
 ebView=view;ebDemo=demo;navigate('benefits')
}
function renderBenefits(){
 $('main').innerHTML=benefitsPage(save,staffArt,ebView,ebDemo)
}
function startSample(view,level){
 const b=benefitSample(view,level);if(!b)return;
 ebView=view;save.trial=b;save.mode='trial';openBoard()
}
function startWeek(data){
 const d=data.practice===undefined?ebDemo:String(data.practice)==='1';
 const r=weekAction(save,ebView,d,data);
 if(r.board){
  ebView=r.board.weekEvent;ebDemo=r.board.practiceWeek;
  save.trial=r.board;save.mode='trial';openBoard();
 }else if(r.view)openBenefits(r.view,d);
 if(r.changed)persist();
 if(r.toast)toast(r.toast)
}
function showInstall(){modal(installSheet(save));checkOffline()}
function refreshInstall(){if(!$('modal').hidden&&$('modal').querySelector('.domt-install'))showInstall()}
function benefitAction(data){
 const {action:a,view,id}=data;
 if(a==='install')return showInstall();
 if(a==='install-now')return promptInstall(refreshInstall);
 if(a==='install-persist')return requestPersistence(refreshInstall);
 if(a==='benefits'){
  const to=tab==='benefits'&&BACK[ebView]||'things';
  if(to==='settings'){navigate('map');settings()}else navigate(to);
  return
 }
 if(a==='eb-back'){
  const b=state();
  return b.weekEvent?navigate('events'):openBenefits(b.benefitDemo,ebDemo)
 }
 if(a.startsWith('week-'))return startWeek(data);
 if(a==='eb-open')return openBenefits(view,data.demo==='1');
 if(tab!=='benefits')return;
 if(a==='eb-test')return startSample(view,+data.level);
 if(a.startsWith('staff-')){
  const r=staffAction(save,ebView,ebDemo,data);
  if(r.changed){persist();sound('unfold');buzz(15)}
  renderBenefits();
  if(a==='staff-send'||a==='staff-route')window.scrollTo(0,0);
  if(r.toast)toast(r.toast);
  return
 }
 if(ebDemo)return;
 const b=save.benefits;
 if(a==='eb-toggle')b.help.enabled=!b.help.enabled;
 if(a==='eb-pin'&&Number.isInteger(+id)&&hasDie(b,+id))b.pin=b.pin===+id?null:+id;
 persist();renderBenefits()
}
setInterval(()=>{if(tab==='benefits'&&ebView==='expeditions')tickStaff(save,ebDemo)},1000);

function render(){
 if(!$('main'))return;
 clearBoss();owed=0;payoff.settle();
 clearTimeout(idleTimer);setAppearance();syncMusic();
 document.body.dataset.page=tab==='things'?'hq':tab==='watch'?'play':tab;
 if(tab!=='watch')replays.left();
 if(tab!=='map')mapNow()?.stop();
 document.body.classList.toggle('sh',!['map','play','watch','daily','hq','companions','benefits','things','draft'].includes(tab));
 if(tab!=='map'){
  const home=document.querySelector('.brand');
  home.dataset.action='map';home.setAttribute('aria-label','Dept. of Matching Things home');
  home.innerHTML='<span class="bookmark"></span><span class="brandword">Dept. of<span>Matching Things</span></span>';
 }
 document.querySelectorAll('[data-tab]').forEach(b=>{
  if(b.dataset.tab==='pets'){b.hidden=!isOpen(save,'pets');b.classList.toggle('fresh',tab!=='pets'&&petsNew(save))}
  const t=b.dataset.tab,active=t===tabOf(tab,ebView);
  b.classList.toggle('active',active);
  if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
  const closed=closedFeature(save,{action:t==='daily'?'events':b.dataset.action}),name=b.querySelector('span');
  b.classList.toggle('later',!!closed);b.querySelector('em')?.remove();b.removeAttribute('aria-label');
  if(closed){const when=opensText(save,closed.id);b.setAttribute('aria-label',name.textContent+'. '+when);name.insertAdjacentHTML('afterend','<em aria-hidden="true">'+when.replace('Opens at level','Level').replace('Opens soon','Soon')+'</em>')}
 });
 switch(tab){
 case 'benefits':renderBenefits();break;
 case 'events':$('main').innerHTML=eventsPage(save,creature);later.told('rank');later.told('race');showRank();playWeek(document,save,{moving:bossMotion(),sound});readPages(save);break;
 case 'today':$('main').innerHTML=todayPage(save,creature);later.told('goals');later.told('stamp');break;
 case 'issues':$('main').innerHTML=backPage(save,creature);break;
 case 'game':renderGame();break;
 case 'things':$('main').innerHTML=thingsPage(save,creature,replays.shelf(save));break;
 case 'games':$('main').innerHTML=replays.page(tab);break;
 case 'watch':$('main').innerHTML=replays.page(tab);replays.mount();break;
 case 'showtime':$('main').innerHTML=theaterSample(theaterId,creature);break;
 case 'mail':$('main').innerHTML=mailPage(save,mailDemo);break;
 case 'prints':$('main').innerHTML=printsPage(save,creature,printSet,printDemo);break;
 case 'rivals':raceCourt();break;
 case 'testroom':renderRoom();break;
 case 'play':renderPlay();break;
 case 'map':renderMap();break;
 case 'storybook':$('main').innerHTML=storyScroll(bookSave(),sampleBook,creature,bookVolume);break;
 case 'scrapbook':$('main').innerHTML=scrapbook(save);break;
 case 'medals':case 'pictures':$('main').innerHTML=journal(save,tab==='medals');break;
 case 'companions':renderCompanions();break;
 case 'pets':$('main').innerHTML=petsPage(save);break;
 case 'pet':$('main').innerHTML=petPage(save);break;
 case 'boardlab':renderBoardLab();break;
 case 'makes':case 'draft':if(!maker.app)$('main').innerHTML='';maker.go('page',tab);break;
 case 'album':seeSet(save,'stamps-'+volume);$('main').innerHTML=collection(save,creature,volume,isOpen(save,'gold')?setTop(save,'stamps-'+volume):'');break;
 case 'collection':$('main').innerHTML=albumPage(save,creature);later.told('pack');break;
 case 'set':seeSet(save,setId);$('main').innerHTML=setPage(save,setId,creature);break;
 case 'window':if(coinsTold(save))persist();if(!shelfView)look(save);$('main').innerHTML=shopPage(save,creature,BOOST,icon,shelfView);playPreviews($('main'),save.settings.motion);break;
 case 'shifts':$('main').innerHTML=shiftMenu(save,creature);break;
 case 'hq':renderOffice();break;
 case 'train':$('main').innerHTML=school(save,course);break;
 }
 document.querySelector('.topright .currency')?.classList.toggle('has-new',unseen(save));
 drawBall();noteFinds();observeStages();persist();
}
let gameId='rush';
function renderGame(){
 const calm=!save.settings.motion||matchMedia('(prefers-reduced-motion: reduce)').matches;
 mountGame($('main'),gameId,{draw:creature,sound,buzz,calm,friends:Object.keys(save.companions).map(Number),confetti,
  pays:()=>gamePays(save),tier:()=>GAME_PRIZES.indexOf(gameCoins(save)),best:id=>save.events.best[id]||0,finish:(id,score,tier)=>{const r=finishGame(save,id,score,tier);persist();return r}});
}
function renderMap(){
 // A pinned stamp or print hangs in the newest storey. Treasures stand one to a storey, the newest next to Pip.
 const wall=(save.extras.display?pinnedPrint(save,creature):'')+(save.pin?'<button class="desk-pin" data-action="album" aria-label="Pinned stamp">'+selectedStamp(save)+'</button>':'');
 const calm=!bossMotion();
 document.body.classList.toggle('first-days',firstDays(save));
 $('main').innerHTML=homeView(save,creature,{clock:punchClock(save),cup:cupButton(save),bar:weekBar(save),mark:placeMark(save,keptPlace.away,creature)});
 const root=$('main').firstChild;if(!root)return;
 mountMap(root,save,{draw:creature,calm,decor:dressMap(root,save),mate:mapTrail(save)+dressedPip(save,creature),onWorld:w=>{mapPage=w;syncMusic()},
  extras:(wall?'<div class="hm-wall">'+wall+'</div>':''),
  stands:treasuresOut(save).map((id,k)=>deskTreasure(id,floors(save),id==='tower'?'Paper tower':findGood('treasure',id).name,!k))});
 mapPage=mapNow().world;cards.tell();if(updates.ready)mapNote(root);
 clearTimeout(recapTimer);clearTimeout(clockTimer);clockTimer=setTimeout(stampClock);
 const news=recap(save,lastSeen),gain=barGain(save),steps=barSteps(save);lastSeen=standing(save);
 // What was found since comes in from where Pip stands, once he is there.
 owed=0;
 if($('modal').hidden&&bossMotion()){owed=steps.slice(0,-1).reduce((n,x)=>n+x.coins,0);if(owed&&!news)$('coins').textContent=local(save.coins-owed)}
 if($('modal').hidden)playBar($('main'),steps,{paid:(slot,x)=>{if(!x.coins)return;const was=save.coins-owed;owed=Math.max(0,owed-x.coins);coinShow(slot,document.querySelector('.topright .wallet-coin'),x.coins,{number:{el:$('coins'),from:was,to:()=>save.coins-owed}})},item:barItem(save),gain,from:()=>document.querySelector('.mp-pip>span'),moving:bossMotion(),sound,tick:k=>payoff.sting('tick',k),buzz,start:f=>mapNow().settled(()=>setTimeout(f,news?650:120),60)});
 if(!news||!$('modal').hidden)return;
 const moving=save.settings.motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 showRecap($('main'),news,{next:keptPlace.next(save),soon:moving});if(moving)payoff.hold($('coins'),save.coins-news.coins,()=>save.coins,()=>owed);
 // Pip walks first. Then the slip comes in and its coins count up, here and in the purse.
 const open=()=>{
  const slip=openRecap();if(moving){const n=slip?.querySelector('[data-count]');payoff.pour(n,n?.parentElement.querySelector('.pay-coin')||n,document.querySelector('.topright .wallet-coin'))}
  // A new feature's card can take the recap away at once. Then the line waits for the next one.
  setTimeout(()=>{if(document.querySelector('.hm-next'))keptPlace.said()},1200);
  recapTimer=setTimeout(closeRecap,9000);
 };
 moving?mapNow().settled(open,60):open();
 if(moving)for(let k=0;k<Math.min(news.won,10);k++)setTimeout(()=>{if(tab==='map'&&document.querySelector('.hm-recap'))sound('goal')},450+k*220);
}
// The clock on Home stamps once nothing is in front of it. The recap covers it until it closes.
let clockTimer;
function stampClock(){
 clearTimeout(clockTimer);if(tab!=='map')return;
 if(!$('modal').hidden||document.querySelector('.hm-recap')||later.up||toasts.up){clockTimer=setTimeout(stampClock,500);return}
 // The clock tells it better than the line that was waiting.
 if(playClock($('main'),save,{sound,buzz,paid:toPurse,motion:save.settings.motion&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches}))later.told('stamp');
}
function foldButton(s){
 if(s.made)return false;
 if(s.rival||s.weekEvent)return '';
 if(s.payday||s.demoType||s.concept&&s.custom||s.testId?.startsWith('staff-')||s.testId?.startsWith('tool-'))return '';
 if((!s.custom&&!s.lab&&s.day==null&&s.level<5)||s.shift==='perfect'||s.lesson||s.combinationDemo)return '';
 return '<button class="book-fold '+(booster==='book'?'lit':'')+'" data-action="book-fold" '+(busy||s.foldUsed||s.status!=='playing'?'disabled':'')+'>'+icon(0)+(booster==='book'?'Cancel fold':s.foldUsed?'Fold used':'Folds · 1')+'</button>'
}
function allowTechnique(s,id){
 // A quiet start. Practice and special modes are free to experiment.
 if(s.testId&&s.practiceFold)return s.practiceFold===id;
 // Everybody gets the same folds on a daily file, whatever they have met.
 if(s.pass?.startsWith('#file/t')||s.day!=null&&isFile(s,s.day))return FILE_FOLDS.includes(id);
 return s.lab||s.custom||s.shift||s.bonus&&s.bonus!==OPENING||s.day!=null||foldOpen(id,standsAt(s),save.seen)
}
function toggleFold(){
 const s=state();
 if(s.status!=='playing'||s.foldUsed||s.lesson||s.shift==='perfect')return;
 clearTimeout(idleTimer);selected=null;hints=[];
 if(booster==='book'){booster=null;renderBoard(s);updateBoost();coach(s);return}
 // Straight to the board. With more folds open, the row below it changes which one.
 const id=firstFold(s,foldKinds(s),foldKind);
 if(id)chooseFold(id);else toast(foldWait(foldKinds(s)));
}
const foldKinds=s=>Object.keys(FOLDS).filter(id=>allowTechnique(s,id));
function chooseFold(id){
 const s=state();
 if(!bookFolds(s,id).length){toast(foldWait([id]));return}
 if(!$('modal').hidden)closeModal();
 openFold(s,id);foldKind=id;selected=null;booster='book';renderBoard(s);updateBoost();sound('turn');
 $('boardstatus').textContent=foldAsk(s,id);
 $('announcer').textContent=FOLDS[id].name+'. '+foldRule(s,id)+' '+foldAsk(s,id);
}
function previewFold(i){
 const s=state();
 if(!bookFolds(s,foldKind).some(p=>p.includes(i))){toast('Nothing to fold there. Pick one that is lit.');return}
 if(foldConfirms(s,foldKind,selected,i)){attempt(...foldEnds(foldKind,selected,i),'book');return}
 selected=selected===i?null:i;renderBoard(s);sound('ui');
 $('boardstatus').textContent=$('announcer').textContent=foldAsk(s,foldKind,selected);
}

async function foldMotion(a,b){
 const board=$('board'),x=board.children[a],y=board.children[b];sound('turn');
 if(!bossMotion()||!x.animate)return;
 const dx=y.getBoundingClientRect().left-x.getBoundingClientRect().left;
 const paper=document.createElement('div');
 paper.className='turn-leaf '+(dx<0?'fold-right':'');
 board.append(paper);
 const anim=paper.animate([{transform:'perspective(900px) rotateY(0)',opacity:0},{opacity:.72,offset:.22},{transform:'perspective(900px) rotateY('+(dx>0?90:-90)+'deg)',opacity:.93,offset:.5},{opacity:.64,offset:.75},{transform:'perspective(900px) rotateY('+(dx>0?180:-180)+'deg)',opacity:0}],{duration:580,easing:'ease-in-out',fill:'both'});
 for(const [cell,d] of [[x,dx],[y,-dx]]){
  cell.classList.add('travels');
  cell.querySelector('.piece')?.animate([{transform:'translateX(0)'},{transform:'translate('+d/2+'px,-18%) scale(1.35) rotate(12deg)'},{transform:'translateX('+d+'px)'}],{duration:580,easing:'ease-in-out',fill:'both'});
 }
 await anim.finished.catch(()=>{});paper.remove();sound('unfold');
}

const skillButton=b=>restricted()?'':mateButton(b,{art:mateArt(mateOf(b)),active:booster==='skill'});
function boosterButtons(){
 let daily=restricted(),practice=save.mode==='trial';
 if(state().weekEvent)return '<span class="fair">Same board · No tools</span><button class="secondary small-btn" data-action="goals">Rules</button>';
 if(state().benefitDemo&&state().combinationDemo)return '<button class="secondary small-btn" data-action="eb-back">Leave practice</button>';
 if(state().payday)return '<span class="fair">'+(state().testId?'Practice · Coins stay here':'Coins bank after six moves')+'</span><button class="secondary small-btn" data-action="hint">Hint</button>';
 if(state().testId?.startsWith('staff-'))return skillButton(state());
 if(state().testId?.startsWith('tool-')){
  const k=BOOST.findIndex(o=>'tool-'+o.id===state().testId),b=BOOST[k];
  return '<button class="boost '+(booster===b.id?'active':'')+'" data-action="boost" data-boost="'+b.id+'">'+icon(4+k)+'<small>'+b.name+'</small></button>';
 }
 if(state().testId&&restricted())return '<button class="secondary small-btn" data-action="goals">Review goals</button>'+(state().concept?'<button class="secondary small-btn" data-action="hint">Hint</button>':'');
 if(state().combinationDemo)return '<button class="secondary small-btn" data-action="pairs">Change pair</button><button class="secondary small-btn" data-action="train" data-id="mix">Training</button>';
 if(!daily&&!practice&&state().level<=4)return '<span class="fair">Hold a tile to inspect it</span><button class="boost" data-action="hint"><span class="boosticon">✧</span><small>Hint</small></button>';
 const tools=daily?'<span class="fair">'+(state().lesson?'Training · Follow the marks':'No tools or extra moves')+'</span>':BOOST.map((b,k)=>'<button class="boost '+(booster===b.id?'active':'')+'" data-action="boost" data-boost="'+b.id+'" title="'+b.desc+'" aria-label="'+b.name+', '+(practice?'unlimited in practice':save.boosts[b.id]+' remaining')+'">'+icon(4+k)+'<span class="count">'+(practice?'∞':save.boosts[b.id])+'</span><small>'+b.name+'</small></button>').join('');
 return tools+'<button class="boost" data-action="hint" title="Find a useful move"><span class="boosticon">✧</span><small>Hint</small></button>'+skillButton(state());
}
function renderPlay(){
 const s=state(),test=save.mode==='trial',day=save.mode==='challenge',replay=save.mode==='replay',chapter=regionNum(s.level);
 const race=s.rival?rivalInfo(s.rival):null;
 const title=s.weekEvent?s.weekName:s.benefitDemo&&s.combinationDemo?'Break the seals':race?race.name:s.payday?paydayInfo(s.payday).name:s.testId?tests.get(s.testId).name:isRush(s)?rushInfo(s.bonus).name:isRescue(s)?rescueScene(s.bonus).name:s.bonus?bonusInfo(s.bonus).name:s.shift?shiftTitle(s):s.lesson?(POWERS[s.lesson]||OBSTACLES[s.lesson].name):day?isFile(s,s.day)?fileName(s.day):'Case of the Day':s.made?s.madeName:s.pass?passTitle(s):levelTitle(s);
 const kicker=s.weekEvent?(s.practiceWeek?'Practice':s.weekEvent==='employee'?'Employee of the Week':'Redline’s Revenge'):race?(s.practiceRival?'Practice race':'Redline’s race'):s.testId?'Test room':s.payday?'Payday':day?isFile(s,s.day)?'Today’s File':'Daily edition':s.made==='own'?'Your level':s.made||s.pass?'From a friend':s.shift?'Overtime':isRush(s)?'Rush Hour':isRescue(s)?'Rescue':s.bonus?'Bonus stage':s.lesson?'Training':test?'Practice':replay?'Replay':s.boss!==null?'Boss':'';
 $('main').innerHTML=playDesk({title,kicker,room:worldStyle(chapter-1),playing:s.status==='playing',
  board:'<div class="board-shell" id="boardShell"><div id="board" class="board" role="group" tabindex="-1" aria-label="Puzzle board, '+place.size(s)+'" aria-describedby="boardHelp"></div><p id="boardHelp" class="sr-only">'+BOARD_HELP+'</p><div id="overlay" class="board-overlay"></div>'+boardWalk(save,s)+'</div>',
  extra:'<div class="dk-line">'+madeClock(s)+'<span id="boardstatus"></span><span id="boardNote"></span>'+cupMark(save,s)+caseCounter(save,s)+purse(s)+boardPal(save,s)+'<span class="dk-score"><span>Score </span><b id="score">'+local(s.score)+'</b></span></div>'+(s.testId?testBar(s):''),
  ball:save.mode==='journey'?ballButton(save)||levelRow(save):'',
  tools:deskTools()});
 if(isRush(s)){$('main').querySelector('.dk').classList.add('rush',...(s.turn?['begun']:[]));rush.open(s)}
 if(isRescue(s)){$('main').querySelector('.dk').classList.add('rescue',...(s.turn?['begun']:[]));rescue.open(s)}else rescue.stop();
 document.body.classList.toggle('aiming',booster==='skill');react.mount();renderHUD(s);renderBoard(s);bindBoard();coach(s)
}
// Companion and hint sit above one row of five tools.
function deskTools(){
 const s=state(),practice=save.mode==='trial',fair=restricted(),early=!practice&&!fair&&s.level<=4,has=id=>practice||isOpen(save,id);
 if(s.weekEvent||s.payday||s.combinationDemo||s.testId&&(fair||/^(staff|tool)-/.test(s.testId)))return '<div class="dk-special">'+boosterButtons()+'</div>';
 const id=mateOf(s);
 const mate=fair||early||!has('staff')?'<p class="dk-mate-note">'+creature(id)+'<span>'+(s.lesson?'Follow the marks':s.bonus===OPENING?'Pip lends a paw here':isRush(s)?'Every piece counts':isRescue(s)?'Every gap helps':fair?'No tools or extra moves':'Hold a tile to inspect it')+'</span></p>':
  mateButton(s,{art:mateArt(id),active:booster==='skill'});
 const row=[];
 if(shuffleControl(s)&&has('shuffle')&&(s.level>2||save.mode!=='journey'))row.push(tool({action:'shuffle',art:ICON.shuffle,name:'Shuffle',count:s.shuffleUsed?0:1,label:s.shuffleUsed?'Shuffle used':'Shuffle once for free',disabled:!canShuffle(s)}));
 if(!isRush(s)&&!isRescue(s)&&foldButton(s))row.push(tool({action:'book-fold',art:foldIcon(foldKinds(s)),name:booster==='book'?'Cancel':'Fold',count:s.foldUsed?0:1,label:booster==='book'?'Cancel fold':s.foldUsed?'Fold used':'Fold once for free',active:booster==='book',disabled:s.foldUsed||s.status!=='playing'}));
 if(!fair&&!early&&has('tools'))BOOST.forEach((b,k)=>row.push(tool({action:'boost',attrs:'data-boost="'+b.id+'" title="'+b.desc+'"',art:icon(4+k),name:b.name,count:practice?'∞':save.boosts[b.id]||'+',label:b.name+', '+(practice?'unlimited in practice':save.boosts[b.id]?save.boosts[b.id]+' remaining':'none left, open the supply shop'),active:booster===b.id})));
 const folding=booster==='book'&&!busy&&foldButton(s);if(folding&&foldKinds(s).length>1)row.splice(0,row.length,...foldRow(s,foldKinds(s),foldKind));
 const price=has('tools')?offersMoves(save,s):null;
 const more=price===null?bring.chip(s):'<button class="dk-more" data-action="more-moves" aria-label="'+MOVE_PACK+' more moves for '+price+' coins"><b>+'+MOVE_PACK+'</b><small>'+coin+price+'</small></button>';
 return (folding?foldSay(s,foldKind):'<div class="dk-crew'+(more?' with-more':'')+'">'+mate+more+'<button class="dk-hint" data-action="hint">Hint</button>'+(row.length?'<button class="dk-hint dk-open" data-action="tool-drawer" data-open="1">Tools</button>':'')+'</div>')+(row.length?'<div class="dk-tools">'+row.join('')+'<button class="dk-hint dk-shut" data-action="tool-drawer" data-open="0">Done</button></div>':'');
}
// Hints walk through several useful moves before coming back to the first.
const life=paperLife({board:()=>$('board'),quiet:()=>tab==='play'&&!busy&&!down&&!hints.length&&selected===null&&!booster&&$('modal').hidden&&state().status==='playing'});
let thinking={};
function nextIdea(s){
 if(thinking.s!==s)thinking={s,list:conceptHint(s)?[conceptHint(s)]:s.made?visibleIdeas(s):ideas(s),at:0};
 return thinking.list[thinking.at++%thinking.list.length];
}
function coach(s){
 clearTimeout(idleTimer);
 for(const el of document.querySelectorAll('#board .teacher,#board .lesson-end,#board .quiet-hint'))el.classList.remove('teacher','lesson-end','quiet-hint');
 if(tab!=='play'||s.status!=='playing'||busy||selected!==null||booster)return;
 if(guideFold(save,s,$('main').querySelector('.dk'))){$('boardstatus').textContent='';return}
 life.wake();
 const help=s.testId?coaching:s.lesson||save.settings.hints!==false;
 // Veterans know how to swipe. The line then makes room for what the board is doing.
 let message=s.shift==='perfect'?'Tap a power or pair two':save.highest>5?'':'Swipe or tap neighbors';
 if(s.testId&&!coaching){message='Try it unaided'}
 else if(s.demoMove){
  const {a,b}=s.demoMove,cell=$('board').children[a];
  cell.classList.add('teacher');cell.dataset.arrow=a===b?'●':b-a===1?'→':b-a===-1?'←':b>a?'↓':'↑';
  if(a!==b)$('board').children[b].classList.add('lesson-end');
  message=a===b?'Tap the marked tile':'Swipe '+(b-a===1?'right':b-a===-1?'left':b>a?'down':'up')+' on the mark';
 }else if(s.combinationDemo){const marker=$('board').children[18];marker.classList.add('teacher');marker.dataset.arrow='→';$('board').children[19].classList.add('lesson-end');message='Swipe or tap the pair'}
 else if(s.lab&&!s.practiceFold&&!s.turn&&s.tiles[18]?.p&&s.tiles[19]?.p){const marker=$('board').children[18];marker.classList.add('teacher');marker.dataset.arrow='→';message='Swipe the pair →'}
 else if(s.opening&&(s.lesson||help)){
  const {a,b,power}=s.opening;
  const c=$('board').children[a],d=$('board').children[b];
  c.classList.add('teacher');d.classList.add('lesson-end');
  c.dataset.arrow=b-a===1?'→':'↓';message=s.opening.pair?'Swipe the pair →':'Swipe '+COLORS[s.tiles[a].c]+' '+(b-a===1?'right':'down')+' '+c.dataset.arrow;
 }else if(s.followUp!=null&&s.tiles[s.followUp]?.p&&(s.lesson||help)){
  $('board').children[s.followUp].classList.add('lesson-end');
  message='Tap the '+POWERS[s.tiles[s.followUp].p]+'!';
 }
 if(help&&!$('board').querySelector('.teacher,.lesson-end')&&!s.lesson){
  // Point out a good move after a pause, then keep offering different ones.
  const nudge=()=>{
   if(busy||hints.length||s!==state()||tab!=='play'||selected!==null||booster||save.settings.hints===false||s.status!=='playing')return;
   if($('modal').hidden&&!document.hidden&&!down){
    for(const el of document.querySelectorAll('#board .quiet-hint'))el.classList.remove('quiet-hint','teacher','lesson-end');
    const h=nextIdea(s);if(!h)return;
    const cells=[h.a,h.b].map(i=>$('board').children[i]);
    void $('board').offsetWidth;for(const c of cells)c?.classList.add('quiet-hint');
   }
   idleTimer=setTimeout(nudge,4500);
  };
  idleTimer=setTimeout(nudge,5000);
 }
 if($('boardstatus'))$('boardstatus').textContent=message;
}
const GRAVITY_ICON={down:'↓',up:'↑',left:'←',right:'→'};
function sprite(i,cls=''){return '<span class="tile-art '+cls+'" style="--sx:'+((i%4)*100/3)+'%;--sy:'+Math.floor(i/4)*50+'%" aria-hidden="true"></span>'}
const pieceArt=t=>t.pulp?lumpArt(t.pulp):t.cargo?sprite(11,'cargo-art'):gem(t.c,t.p);
function terrainName(s){return s.bonus?'Bonus · '+bonusSpot(s.bonus):s.shift==='jam'?'Paper Jam':s.shift==='perfect'?'Clear the seals':scenarioName(s)}
function featureLabel(s){
 if(s.shift==='jam')return 'Printer advances in '+(3-s.turn%3);
 if(s.gravity?.rotates)return 'Gravity '+GRAVITY_ICON[s.gravity.dir]+' · shifts in '+(3-s.turn%3);
 if(s.portals?.length)return s.portals.length+' foldgates';
 if(s.current?.length)return 'Moving strip';
 if(s.fold&&!s.fold.opened)return 'Hidden pocket';
 if(s.seams?.some(e=>e.hp>0))return 'Stitched edges';
 if(s.exits?.length)return 'Delivery exits';
 if(s.patches)return 'Repair the page';
 return boardName(s)+' · '+s.n+'×'+s.n;
}
const sealFor=s=>save.mode==='trial'||isOpen(save,'seals')?orderFor(s):null;
function renderMeta(s){
 let m=$('boardMeta');if(!m)return;
 if(s.weekEvent){m.innerHTML=weekMeta(s);return}
 if(s.rival){m.innerHTML=rivalMeta(s);return}
 if(s.payday){
  m.innerHTML='<button class="board-info" data-action="goals"><span>'+coin+' Clear gold spots to earn 1 or 3 coins</span> <b class="info-icon">i</b></button>';return
 }
 const order=sealFor(s),hot=s.superConfetti&&isOpen(save,'streak');
 const seal=order?'<b class="seal-line">✪ '+(s.masteryCount>=order.target?'Seal ready':order.text+' · '+(s.masteryCount||0)+'/'+order.target)+'</b>':'';
 const info=(text,cls='')=>'<button class="board-info'+cls+'" data-action="goals"><span>'+text+'</span><b class="info-icon" aria-hidden="true">i</b></button>';
 // An optional seal and practice notes get a row. What the board itself shows shares the line with the score.
 const note=$('boardNote');if(note)note.innerHTML='';
 if(seal||s.testId||s.concept){m.innerHTML=info(seal||(s.concept&&!s.testId?scenarioName(s):coaching?s.demoTip||tests.get(s.testId).tip:'Tap to reveal the rule'),s.testId?' test-tip':'');return}
 m.innerHTML='';
 const feature=featureLabel(s);
 // The ball in the corner already says when Super Confetti is on.
 const text=hot&&!document.querySelector('.dk .sc-ball')?'Super Confetti is on':['Repair the page','Stitched edges','Delivery exits'].includes(feature)||feature.startsWith(boardName(s))?'':feature;
 if(note&&text)note.innerHTML=info(text);
}
// The marked middle of the real board, so the lesson looks like what comes next.
function fastenerArt(s){
 return '<span class="dk-mini-wrap"><span class="dk-mini-board">'+(isMarked(s)?markWindow(s):[30,31,32,39,40,41,48,49,50]).map(i=>'<span class="dk-mini cell">'+(s.tiles[i]?'<span class="piece">'+pieceArt(s.tiles[i])+'</span>':'')+conceptMarks(s,i)+'</span>').join('')+'</span></span>';
}
let lastGoalArt=null;
function goalArt(s,g){
 const kinds=g.kind==='obstacles'?kindsLeft(s):[];let type=(kinds[0]||obstacleGroups(s)[0])?.type;
 // A finished obstacle goal keeps the picture it had. The tick belongs to the count.
 const file=save.mode+s.level;
 if(type)lastGoalArt={file,type};else if(lastGoalArt?.file===file)type=lastGoalArt.type;
 switch(g.kind){
  // A row of tickets shows the next one to punch. The first has its tick while others are still open.
  case 'concept':{const i=isMarked(s)?markIcon(s):s.concept.spots[s.concept.id==='ticket'?Math.min(g.done,g.total-1):0];return markStrip(s)||'<span class="cell fastener-art">'+(s.tiles[i]?.pulp?lumpArt(s.tiles[i].pulp):gem(s.tiles[i]?.c||0))+conceptMarks(s,i)+'</span>'}
  case 'mix':return gem(s.tiles[18]?.c||0,s.pair[0]);
  case 'fire':return gem(0,g.power);
  case 'color':return gem(g.c);
  case 'boss':return bossFigure(BOSSES[s.boss].sprite,s.status==='won'?'defeated':'idle');
  case 'cargo':return sprite(11);
  case 'unfold':return sprite(10);
  case 'seams':return '<span class="stitch-icon" aria-hidden="true"></span>';
  case 'restore':return '<span class="patch-icon" aria-hidden="true"></span>';
  case 'obstacles':return kinds.length>1?'<span class="kinds k'+Math.min(6,kinds.length)+'">'+kinds.slice(0,6).map(k=>guideIcon(k.type,OBSTACLES[k.type])).join('')+'</span>':type?guideIcon(type,OBSTACLES[type]):'';
 }
 return '✦';
}
function goalRow(s,g){
 let n=remaining(g),done=progressOf(g),pct=100*done/g.total;
 return '<li class="mission-row '+(n===0?'met':'')+'"><span class="mission-art">'+goalArt(s,g)+'</span><div class="mission-body"><strong>'+g.text+'</strong><small>'+g.detail+'</small>'+(done>0?'<span class="meter"><i style="width:'+pct+'%"></i></span>':'')+'</div><b class="completion">'+(n===0?'✓':g.kind==='boss'?n+' HP':done+'/'+g.total)+'</b></li>';
}
function obstacleList(s){
 let groups=obstacleGroups(s);
 if(!groups.length)return '';
 return '<section class="checklist"><h3>Obstacles '+(mayStay(s)?'on the board':'left')+'</h3>'+groups.map(g=>'<div class="required">'+guideIcon(g.type,OBSTACLES[g.type])+'<span><b>'+g.count+' × '+g.name+'</b>'+g.colors.map(c=>'<span class="seal-mini" title="'+COLORS[c]+'">'+gem(c)+'</span>').join('')+'<small>'+g.rule+'</small></span></div>').join('')+'</section>';
}
// Redline’s dialogue takes the place of the usual boss, race or weekend card.
function openScene(scene,details){
 opening.scene=scene.id;
 modal(sceneCard({scene,art:{pip:dressedPip(save,creature),redline:bossFigure(24,'smug','portrait')},recap:lastTime(save,scene),...details}),false,'brief-dialog dk-dialog');
 playScene($('modal'));
}
function showGoals(initial=false){
 const scene=initial&&sceneToShow(save,state());
 if(scene&&(state().weekEvent||state().rival)){
  const b=state(),race=b.rival&&rivalInfo(b.rival);opening={keys:new Set(),shown:null};
  openScene(scene,{level:race?'Race '+race.id+' · '+race.volume:'Revenge · Stage 1 of 3',title:race?race.name:'Redline',go:race?'Start race':'Battle Redline',
   rules:'<p class="dk-rule">'+(race?'Same board, same moves. Beat his score. Ties go to you.':'Clear pieces to drain his health. Match beside the tape to free tiles.')+'</p><p class="dk-tip">'+(race?race.tip:b.weekTip)+'</p>',
   facts:'<div class="dk-tally"><span class="dk-tag"><b>'+b.moves+'</b>moves</span><span class="dk-goal"><span><b>'+(race?race.target:b.bossHP).toLocaleString()+'</b><small>'+(race?'points to win':'HP')+'</small></span></span></div>'});
  return
 }
 if(state().weekEvent){
  const b=state();
  modal(weekIntro(b,creature),true,'rival-dialog'+(b.status==='playing'?' brief-dialog':''));return
 }
 if(state().rival){
  const b=state();
  modal(rivalIntro(b,creature),true,'rival-dialog'+(b.status==='playing'?' brief-dialog':''));return
 }
 if(isRescue(state())){modal(rescueIntro(state()),true,'rush-dialog rescue-dialog brief-dialog');$('modal').querySelector('.primary').focus({preventScroll:true});return}
 if(isRush(state())){modal(rushIntro(state(),save),true,'rush-dialog brief-dialog');$('modal').querySelector('.primary').focus({preventScroll:true});return}
 if(state().payday){
  const active=state().status==='playing';
  if(initial&&active&&!state().testId){callOut(state(),paydayCall(state()),true);return}
  modal(paydayIntro(state(),{later:active&&waitsHere(state())}),true,'counter-dialog'+(active?' brief-dialog':''));return
 }
 if(initial&&openLevel(state())){if(state().level)stampCard($('modal').hidden?$('main'):$('modal'),state().level,!!save.stars[state().level]);return}
 const s=state(),boss=s.boss!==null,advance=initial&&!s.introduced,trial=save.mode==='trial';
 const title=s.testId?tests.get(s.testId).name:s.bonus?bonusInfo(s.bonus).name:s.lesson?(POWERS[s.lesson]||OBSTACLES[s.lesson].name):s.shift?SHIFTS[s.shift].name:s.lab?'Power practice':boss?BOSSES[s.boss].name:scenarioName(s);
 const head=s.testId?'Test room':s.bonus?'Bonus · '+bonusSpot(s.bonus):s.lesson?'Training':s.shift?shiftTitle(s):save.mode==='challenge'?fileName(s.day):s.custom?boardName(s):levelTitle(s);
 const actionTest=s.testId&&(s.testId.startsWith('staff-')||s.testId.startsWith('tool-')||s.testId==='shuffle');
 const preview=s.lab||s.testId?[]:previews(s),goals=actionTest?[{kind:'action',text:tests.get(s.testId).name,detail:tests.get(s.testId).tip,total:1,done:s.shuffleUsed||s.status==='won'?1:0}]:s.testId&&s.practiceFold?[{kind:'fold',text:FOLDS[s.practiceFold].name,detail:'Choose a marked piece, then confirm its partner.',total:1,done:Number(!!s.foldUsed)}]:describeGoals(s);
 if(s.benefitDemo)preview.unshift(s.combinationDemo?'Swipe the two Confetti Bombs together. Find the golden piece and smash all three seals. Practice only.':'Practice copy · Your case and rewards are safe.');
 if(s.assisted)preview.unshift('Pip added '+s.assisted+' free moves'+(s.assisted===5?' and a Paper Rocket.':'.'));
 if(!s.benefitDemo&&isOpen(save,'gold')&&s.tiles.some(t=>t?.gilded))preview.unshift('Golden Paper · Match the shiny shape as usual to keep its gold edition.');
 const order=sealFor(s);
 if(order)preview.unshift('✪ Optional seal · '+order.name+' · '+order.text+' and win.'+(trial?' Practice only.':save.mastery[s.level]?' Already earned.':' +20 coins the first time.'));
 if(s.concept){goals[0].text=conceptStatus(s);goals[0].detail=s.demoTip||goals[0].detail}
 else if(s.testId&&!actionTest)preview.unshift(s.demoTip||tests.get(s.testId).tip);
 if(s.bonus&&!s.testId)preview.unshift(bonusInfo(s.bonus).desc);
 if(boss&&BOSSES[s.boss].rival&&!s.aims)preview.unshift('Rival review! Match beside the diagonal red tape before Redline marks the next row.');
 if(!s.turn&&save.mode==='journey'){
  const technique=newFold(s.level,save.seen);
  if(technique)preview.unshift('New fold · '+FOLDS[technique].name+'. '+FOLDS[technique].rule);
 }
 const end=s.status!=='playing';
 const duration=(!s.turn&&!s.lesson&&!s.lab&&!s.shift&&!s.bonus&&!s.custom&&!s.day&&paceOf(s.level))?' · Est. '+(Math.round(paceOf(s.level)/5)*5)+'s':'';
 const extra=s.testId?'':s.combinationDemo?combinationRule(s.pair):s.lesson?(s.followUp!=null?'Tap the marked power.':'Follow the marked swipe. Hold a tile to inspect it.'):s.practiceFold?FOLDS[s.practiceFold].rule:s.lab&&s.pair?.includes('plane')&&s.pair.some(p=>['row','col'].includes(p))?'Swipe the plane into the rocket. It will carry it to a target and fire down the best line.':s.opening?.pair?'Swipe the Rocket into the Popper. Their barrage cuts three rows and three columns.':s.opening&&save.settings.hints!==false?'Swipe the marked '+COLORS[s.tiles[s.opening.a].c]+' '+(s.opening.b-s.opening.a===1?'right':'down')+' to make a '+POWERS[s.opening.power]+'.':s.lab?'Swipe the two marked powers together. Practice has unlimited tools.':'';
 modal('<div class="brief"><div style="'+worldStyle(regionNum(s.level)-1)+'" class="brief-hero'+(boss?' guardian':'')+'"><div class="brief-title"><span class="cut-ribbon">'+head+'</span><h2>'+title+'</h2><div class="move-budget"><b>'+s.moves+'</b> move'+(s.moves===1?'':'s')+(s.turn?' left':'')+duration+'</div></div>'+creature(boss?BOSSES[s.boss].sprite:mateOf(s),'brief-friend')+'</div>'+
 '<div class="mission-content">'+(boss&&!s.lab?'<blockquote>“'+bossFor(s).intro+'”</blockquote>':'')+(s.shift?'<p>'+SHIFTS[s.shift].rule+'</p>':'')+(save.mode==='challenge'?'<p>'+(isFile(s,s.day)?'Everybody has this file today. No tools, one free fold.':save.day.bonus||'')+'</p>':'')+'<h3 class="mission-caption">Level goals</h3><ul class="missions">'+goals.map(g=>goalRow(s,g)).join('')+'</ul>'+
 (preview.length||extra?'<div class="brief-tips">'+[...preview,...(extra?[extra]:[])].map(x=>'<p>'+x+'</p>').join('')+'</div>':'')+
 (save.mode==='journey'&&save.streak>0&&isOpen(save,'streak')?ballRow(save,litTiles(save)):'')+trainingPreview(s,initial)+(actionTest?'':obstacleList(s))+'</div>'+
 '<div class="brief-actions"><button class="primary" data-action="'+(end?'result':'start-board')+'">'+(end?'Results':advance?(s.practiceFold?'Try '+FOLDS[s.practiceFold].name:s.lab?'Try the pair':boss?'Face '+BOSSES[s.boss].name:'Play'):'Back to puzzle')+'</button>'+(waitsHere(s)?'<button class="secondary" data-action="path-later">Maybe later</button>':'')+
 '<div class="brief-links">'+(end?'':'<button class="text-btn" data-action="look">Look at a piece</button>')+'<button class="text-btn" data-action="rules">How to play</button><button class="text-btn" data-action="settings">Settings</button></div></div></div>',true,'brief-dialog');
 const mainAction=$('modal').querySelector('.brief-actions .primary');
 mainAction.focus({preventScroll:true});
}
// Journey levels open on the board. A card appears only for a new rule or a boss.
let opening={keys:new Set(),shown:null};
function openLevel(s){
 opening={keys:new Set(encounterKeys(s)),shown:null,then:null};
 if(s.made&&s.status==='playing'){callOut(s,openingCall(s,describeGoals(s),goalArt));return true}
 if(s.bonus&&!s.testId&&save.mode==='bonus'&&s.status==='playing'){callOut(s,openingCall(s,describeGoals(s),goalArt,'<b>'+bonusInfo(s.bonus).name+'</b> '+bonusInfo(s.bonus).desc),true);return true}
 if(!s.pass&&!['journey','replay'].includes(save.mode)||s.custom||s.lab||s.lesson||s.shift||s.bonus||s.testId||s.status!=='playing')return false;
 const goals=describeGoals(s),order=sealFor(s),room=worldStyle(regionNum(s.level)-1),mate=mateArt(mateOf(s));
 const tips=order&&!save.mastery?.[s.level]?['<b>Optional gold seal</b> '+order.text+' and win. +20 coins.']:[];
 const scene=sceneToShow(save,s);
 // A review whose scene has been seen opens on the board like any other level.
 if(s.boss!==null&&!s.introduced&&(scene||!sceneOf(s))){
  const boss=bossFor(s);
  // The permit is told at the form itself, once the board is open. See tellPermit.
  opening.keys.delete('permit');for(const k of explains(s))opening.keys.add(k);
  opening.shown=[...opening.keys];
  if(scene)openScene(scene,{level:levelTitle(s)+' · Boss',title:boss.name,go:'Face Redline',room,
   rules:'<p class="dk-rule">'+(s.aims?bossLine(s):'Every piece you clear does damage. Match beside his red tape to free the tiles.')+'</p>'+tips.map(t=>'<p class="dk-tip">'+t+'</p>').join(''),facts:tally(s,besides(goals),goalArt)});
  else{
   if(boss.rival&&!s.aims)tips.unshift('Match beside the red tape before Redline marks the next row.');
   modal(bossCard({s,level:levelTitle(s)+' · Boss',boss:meets(save,s)?{...boss,intro:''}:boss,art:bossFigure(boss.sprite,'smug','portrait'),attack:s.aims?bossLine(s):'Every piece you clear does damage. '+previews(s).join(' '),goals,goalArt,tips,room}),false,'brief-dialog dk-dialog');
  }
  return true;
 }
 // A new fold is the one thing its card tells. The goals cross the board right after it.
 const fresh=[],journey=save.mode==='journey'&&!s.turn&&!s.introduced;
 // Things already on this board that the player should know before the first swipe. Marks are pointed at instead.
 const notes=journey?[...(s.assisted?['<b>Pip’s help</b> +'+s.assisted+' free moves'+(s.assisted===5?' and a Paper Rocket.':'.')]:[]),...returnNote(s,save.seen),...[!markDue(save,s)&&caseNote(save,s)].filter(Boolean)]:[];
 if(journey&&s.concept&&s.level<=CAMPAIGN_LENGTH&&concepts.some(c=>c.level===s.level)){const f=describeGoals(s)[0];fresh.push({id:'fastener',name:scenarioName(s),text:f.detail,art:fastenerArt(s)})}
 const technique=journey&&newFold(s.level,save.seen);
 if(technique)fresh.push({id:'folds',name:'New fold: '+FOLDS[technique].name,text:FOLDS[technique].rule,art:FOLD_ICON[technique],demo:foldDemo(technique)});
 if(s.level>1&&!s.introduced&&save.settings.training!==false){
  const keys=s.level===noteOff&&journey?[]:[...opening.keys].filter(k=>lessonDue(save,k)&&!quietKey(s.level,k)&&!(technique&&k==='folds'));
  keys.sort((a,b)=>Object.hasOwn(OBSTACLES,b)-Object.hasOwn(OBSTACLES,a));
  for(const k of keys){const [name,text,art]=lesson(k);fresh.push({id:k,name,text,art:{seams:'<span class="stitch-icon"></span>',restore:'<span class="patch-icon"></span>',cargo:sprite(11),wind:ICON.turn,current:ICON.belt,portals:'↪',fold:ICON.fold}[k]||art})}
 }
 if(fresh.length){
  const shown=fresh.slice(0,2);opening.shown=shown.map(x=>x.id);
  const alone=technique&&goals.length>1;if(alone)opening.then=()=>callOut(s,openingCall(s,goals,goalArt));
  modal(openingCard({s,level:levelTitle(s),fresh:shown,goals:alone?[]:goals,goalArt,tips:technique?[]:[...tips,...notes].slice(0,2),mate,room}),false,'brief-dialog dk-dialog');
  hangCard($('modal'),{moving:bossMotion()});playDemo($('modal'),bossMotion());playFoldDemo($('modal'),bossMotion());$('modal').querySelector('.dk-go')?.focus({preventScroll:true});
  return true;
 }
 const choice=journey?choiceNote(s,save.seen):[];
 opening.shown=s.level===1&&!s.pass?[...opening.keys]:choice.length?['spare']:[];notes.unshift(...choice);
 callOut(s,openingCall(s,goals,goalArt,notes[0]||(s.concept?goals[0].detail:''),save.mode==='journey'?rowTag(save):''),notes.length||s.concept);
 return true;
}
// The goals cross the board for a moment, then play starts.
function callOut(s,markup,slow){
 const desk=$('main').querySelector('.dk');
 desk.insertAdjacentHTML('beforeend',markup);notice(desk,'call',true);cocoa.banner(desk,s);
 const call=desk.querySelector('.dk-call');hangCall(call,{moving:bossMotion()});call.focus({preventScroll:true});
 openThrough(call,$('board'),{start:startBoard,through(cell,seen,e){handOn(cell,e);if(down)down.seen=seen}});
 setTimeout(()=>{if(call.isConnected&&$('modal').hidden&&state()===s)startBoard()},slow?4200:2600);
}
function trainingPreview(s,initial){
 if(!initial||s.lab||save.settings.training===false&&!s.lesson)return '';
 const ids=s.lesson?[s.lesson]:encounterKeys(s).filter(k=>!save.seen[k]&&!Object.hasOwn(OBSTACLES,k)&&k!=='intro');
 const show=ids.slice(0,2);
 if(!show.length)return '';
 return '<section class="orientation"><h3>On the job</h3>'+show.map(k=>card(k,true)).join('')+'</section>';
}
function startBoard(){
 if(opening.then){const then=opening.then;opening.then=null;closeModal();then();return}
 let s=state(),fresh=!s.introduced;const shown=opening.shown;opening.shown=null;
 if(opening.scene){markScene(save,opening.scene);opening.scene=null}
 liftCall($('main').querySelector('.dk-call'),{moving:bossMotion()});notice($('main').querySelector('.dk'),'call',false);
 const first=fresh&&meets(save,s);
 if(fresh){s.introduced=true;sound('turn')}
 if(shown){for(const k of shown)save.seen[k]=true}
 else if(!s.payday&&save.mode!=='trial'&&save.settings.training!==false&&!s.lab&&!s.lesson){
  const ids=encounterKeys(s).filter(k=>!save.seen[k]);
  if(s.level===1)save.seen.intro=true;
  for(const k of ids.filter(k=>k!=='intro'&&!Object.hasOwn(OBSTACLES,k)).slice(0,2))save.seen[k]=true;
  for(const g of obstacleGroups(s))save.seen[g.type]=true;
 }
 metFold(save,s);
 persist();closeModal();rush.resume(s);rescue.resume(s);if(!first)setTimeout(()=>tellPermit(s)||pointOut(s),bossMotion()?500:60);music.scene(s.boss!==null,false,regionNum(s.level)-1);if(first)meetBoss(s);else if(fresh){popStart($('board'),s);cocoa.pop($('board'),s)}
 if(s.lab&&!s.turn&&!s.practiceFold&&(!s.testId||coaching)){hints=[18,19];renderBoard(s)}
 coach(s);$('board')?.focus({preventScroll:true});
 if(s.practiceFold&&!s.foldUsed)chooseFold(s.practiceFold);
 else if(shown){if(s.boss===null)labelNew(s);return}
 else if(!s.weekEvent&&!s.benefitDemo&&s.boss!==null&&fresh&&!s.lab&&!s.testId)bossScene(s);
 else if(fresh&&save.settings.training!==false&&!s.lesson&&!s.lab)teachNew(s);
}
const mayTeach=s=>s&&!s.payday&&save.mode!=='trial'&&s.status==='playing'&&!s.lesson&&!s.lab&&save.settings.training!==false&&$('modal').hidden;
// A power nobody has explained yet gets a paper label, and play goes on.
// Kites and Fans wait for their own level, so they are named once each time the game is opened.
const named=new Set();
function labelNew(s){
 if(!mayTeach(s))return;
 const label=labelFor(s,save.seen,Math.max(standsAt(s),save.highest),named);if(!label)return;
 named.add(label.key);for(const k of label.known)save.seen[k]=true;
 persist();showLabel($('boardShell'),$('board'),label);
 $('announcer').textContent+=' '+label.name+' '+label.text;
}
// A boss marked his spaces. The first time ever, a callout points at one. It takes the place of every other tip.
function showMarks(before,s){
 if(!s.aims?.length||before.aims?.length)return false;
 sound('turn');
 const i=mayTeach(s)?firstMark(s,save.seen):null;if(i===null)return false;
 toasts.drop();
 const info=markRow(s,i);
 if(!showTag($('board').children[i],[info],{callout:true,gone:ms=>{if(ms<1200&&!hurried.has('marks')){hurried.add('marks');delete save.seen.marks;persist()}}}))return false;
 save.seen.marks=true;persist();$('announcer').textContent+=' '+info.name+'. '+info.text;return true;
}
function teachNew(s){
 if(!mayTeach(s))return pointOut(s);
 labelNew(s);if(standsAt(s)<=QUIET||tellPermit(s))return;
 // Rules left over from the opening wait for the next card. Only surprises interrupt play.
 const ids=encounterKeys(s).filter(k=>!save.seen[k]&&!quietKey(0,k)&&!opening.keys.has(k));
 if(!ids.length)return pointOut(s);
 if(s.boss!==null)return tellQuietly(s,ids)||pointOut(s);
 const shown=ids.slice(0,2);for(const k of shown)save.seen[k]=true;
 persist();
 modal('<h2>New on the board</h2>'+shown.map(k=>card(k)).join('')+'<p>Press and hold a tile to inspect it any time.</p><button class="primary" data-action="close">Got it</button><button class="text-btn" data-action="quiet">Hide future tips</button>');
}
// A boss who cannot lose until a form is filed: told when the first one lies there, and once more on any board where he
// is down to his last point and the form is still open.
let heldOn=null;
function tellPermit(s){
 if(s?.permitFiled!==false||!mayTeach(s))return false;
 const last=s.bossHP===1&&heldOn!==s.level;
 if(save.seen.permit&&!last||!tellQuietly(s,['permit']))return false;
 if(last)heldOn=s.level;return true;
}
// In a boss fight a new obstacle says its rule in a callout, and play goes on under it.
function tellQuietly(s,ids){
 if(busy||booster||tagOpen()||saying()||toasts.up||tab!=='play'||s!==state())return false;
 const o=s.obstacles.findIndex(o=>o&&ids.includes(o.type)),k=o<0?ids[0]:s.obstacles[o].type,i=o>=0?o:k==='seams'?s.seams.find(e=>e.hp>0)?.a:s.mask.indexOf(true),[name,text,art]=lesson(k);
 if(!showTag($('board').children[i],[{name,text,art}],{callout:true,gone:ms=>{if(ms<1200&&!hurried.has(k)){hurried.add(k);delete save.seen[k];persist()}}}))return false;
 save.seen[k]=true;persist();$('announcer').textContent+=' '+name+'. '+text;return true;
}
// The first time a kind of mark is on the board, one callout points at the very piece. Play goes on under it.
// A power's own label goes first. Then this waits for the next move. Played past too fast to read, it comes back once.
const hurried=new Set();
function pointOut(s){
 if(busy||booster||down||selected!==null||tab!=='play'||s!==state()||!$('modal').hidden||tagOpen()||saying()||toasts.up||$('boardShell')?.querySelector('.pl')||$('main').querySelector('.dk-call'))return;
 const due=markDue(save,s);if(!due)return;
 const info=markInfo(save,s,due.kind);
 if(!showTag($('board').children[due.i],[info],{callout:true,gone:ms=>{if(ms<1200&&!hurried.has(due.kind)){hurried.add(due.kind);untold(save,due.kind);persist()}}}))return;
 told(save,s,due.kind);persist();$('announcer').textContent+=' '+info.name+'. '+info.text;
}
const bossMotion=()=>save.settings.motion&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// The two meet on a torn sheet. The board waits below it, and what belongs to its start follows.
function meetBoss(s){
 const b=bossFor(s),who=mateOf(s);
 $('announcer').textContent=b.name+' against '+COMP[who].name+'.';
 meeting({s,root:$('main').querySelector('.dk'),motion:bossMotion(),boss:{id:b.sprite,name:b.name,art:bossFigure(b.sprite,'windup')},mate:{name:COMP[who].name,art:mateArt(who)},thump(){sound('attack');buzz([60,30,40])}}).then(()=>{
  if(state()!==s||tab!=='play')return;
  popStart($('board'),s);cocoa.pop($('board'),s);$('board')?.focus({preventScroll:true});setTimeout(()=>tellPermit(s)||pointOut(s),60);
 });
}
function bossScene(s){
 const boss=bossFor(s);
 buzz([80,50,40]);sound('attack');
 if(!bossMotion())return;
 const el=document.createElement('div');el.className='showdown';
 el.innerHTML='<div>'+bossFigure(boss.sprite,'smug','portrait')+'<section><small>'+boss.title+'</small><b>'+boss.name+'</b><span>“'+boss.intro+'”</span></section></div>';
 $('boardShell')?.append(el);
 window.setTimeout(()=>el.remove(),1750);
}

function renderHUD(s){
 let hud=$('hud');if(!hud)return;
 // The spare moves are spent. They stay in the save, for the stars.
 if(s.status==='won'&&s.spare)s={...s,moves:0};
 if(s.weekEvent){
  hud.innerHTML=weekHUD(s);
  rollScore($('score'),s.score,bossMotion());
  renderMeta(s);return
 }
 if(s.rival){
  hud.innerHTML=rivalHUD(s);
  rollScore($('score'),s.score,bossMotion());
  renderMeta(s);return
 }
 if(isRescue(s)){rescueHUD(hud,s);return}
 if(isRush(s)){rushHUD(hud,s);rollScore($('score'),s.score,bossMotion());return}
 if(s.payday){
  hud.innerHTML=coinHUD(s);rollScore($('score'),s.score,bossMotion());renderMeta(s);return
 }
 let boss=s.boss!==null,gs=describeGoals(s);const was=hud.querySelector('.moves b')?.textContent;
 if(s.concept){
  hud.innerHTML='<div class="moves'+(s.free?' sk-free':'')+'"><span>'+(s.free?'FREE · '+s.free:'MOVES')+'</span><b>'+s.moves+'</b></div><button class="targets" data-action="goals"><div class="goal-title">'+(s.testId?'Prototype goal':'Level goal')+'</div>'+markStrip(s)+'<b>'+conceptStatus(s)+'</b></button>';
  rollScore($('score'),s.score,bossMotion());renderMeta(s);return;
 }
 if(s.testId&&(s.testId.startsWith('staff-')||s.testId.startsWith('tool-')||s.testId==='shuffle')){
  const name=s.testId==='shuffle'?'Shuffle the board':s.testId.startsWith('staff-')?'Use '+COMP[s.partner].skill:'Use '+tests.get(s.testId).name;
  hud.innerHTML='<div class="moves"><span>MOVES</span><b>'+s.moves+'</b></div><button class="targets" data-action="goals"><div class="goal-title">Try the action</div><b>'+name+(s.shuffleUsed||s.status==='won'?' ✓':'')+'</b></button>';
  rollScore($('score'),s.score,bossMotion());renderMeta(s);return;
 }
 if(s.testId&&s.practiceFold){
  hud.innerHTML='<button class="targets" data-action="goals"><div class="goal-title">Fold practice</div><b>'+FOLDS[s.practiceFold].name+' · '+(s.foldUsed?'Complete':'Use the marked tiles')+'</b></button>';
  rollScore($('score'),s.score,bossMotion());renderMeta(s);return;
 }
 if(s.combinationDemo){
  const [a,b]=s.pair;
  hud.innerHTML='<button class="targets" data-action="goals" aria-label="Review combination"><div class="goal-title">Combine these powers</div><div class="lab-goal">'+gem(1,a)+' <strong>+</strong> '+gem(2,b)+'<span>'+POWERS[a]+'<br>'+POWERS[b]+'</span></div></button>';
  rollScore($('score'),s.score,bossMotion());renderMeta(s);return;
 }
 const status=g=>remaining(g)?progressOf(g)+'<span class="goal-total"> / '+g.total+'</span>':'✓';
 const hp=boss?shownHP(s):0,summary=gs.map(g=>g.label+' '+remaining(g)+' left').join(', ');
 fillHud(hud,'<div class="moves '+(s.free?'sk-free':s.moves<=5?'danger':'')+'"><span>'+(s.free?'FREE · '+s.free:'MOVES')+'</span><b>'+s.moves+'</b></div><button class="targets" data-action="goals" aria-label="Review goals. '+summary+'"><div class="goal-title">'+(boss?'Defeat the boss':'Level goals')+'</div>'+(boss?'<div class="boss-hud">'+bossFigure(BOSSES[s.boss].sprite,hudPose({...s,bossHP:hp}))+'<div class="boss-text"><div class="boss-title">'+BOSSES[s.boss].name+'</div><div class="hpbar" role="progressbar" aria-label="Boss health" aria-valuenow="'+hp+'" aria-valuemax="'+s.maxHP+'"><div style="width:'+(100*hp/s.maxHP)+'%"></div><span>'+hp+' / '+s.maxHP+' HP</span></div><div class="boss-caption">'+attackText(s)+'</div></div></div>':'<div class="goals count-'+gs.length+(gs.some(g=>g.total>99)?' long':'')+'">'+gs.map(g=>'<div data-goal-kind="'+g.kind+'" class="goal goal-v2 '+(remaining(g)===0?'met':'')+'"><span class="goalicon">'+goalArt(s,g)+'</span><span><b class="'+(remaining(g)===0?'done':'')+'">'+status(g)+'</b><small>'+g.label+'</small><span class="meter"><i style="width:'+(100*progressOf(g)/g.total)+'%"></i></span></span></div>').join('')+'</div>')+'</button>');
 rollScore($('score'),s.score,bossMotion());renderMeta(s);if(!s.testId&&s.shift==='jam')$('main').querySelector('.dk-tab>span').textContent=shiftTitle(s);
 keepStamp(hud);react.hud(s,gs);
 if(was!==undefined&&was!==String(s.moves)&&bossMotion())hud.querySelector('.moves')?.classList.add('tick');
}
// The message with the moves left is over with the next move: the counter has moved on.
let movesSaid=false;
function announceGoals(before,after,frames=[],stamped=false){
 if(after.weekEvent){$('announcer').textContent=weekAnnouncement(after);return}
 if(after.rival){
  $('announcer').textContent=rivalAnnouncement(after);
  if(after.status==='playing'){
   if(before.score<after.goals[0].total&&after.score>=after.goals[0].total){sound('goal');toast('Target reached! Go for a new best.')}
   else if(after.moves===1){sound('warning');toasts.toast('Final move!',false,2)}
  }
  return
 }
 if(isRescue(after)){$('announcer').textContent=roomLeft(after)+' left to clear.';return}
 if(isRush(after)){$('announcer').textContent=after.goals[0].done+' cleared.';return}
 if(after.payday){$('announcer').textContent=after.loot+' coins collected. '+after.moves+(after.moves===1?' move left.':' moves left.');return}
 let previous=describeGoals(before),next=describeGoals(after);
 let changes=next.filter((g,i)=>progressOf(g)>progressOf(previous[i]));
 let met=changes.filter(g=>!remaining(g));
 if(after.concept)$('announcer').textContent=(conceptStatus(after)+'. ').replace('!.','!')+after.moves+' moves left.'+(isMarked(after)?markSpoken(after):'');
 else $('announcer').textContent=spoken(frames,changes.map(g=>remaining(g)?g.label+' '+progressOf(g)+' of '+g.total:g.label+' done'),after)+marksSpoken(after,frames,place.within(after));
 // Everyday goals lit up as they were met.
 if(after.status!=='playing')return;
 if(met.length&&!stamped){sound('goal');toasts.toast('✓ '+met.map(g=>g.label).join(' and ')+' complete',false,0)}
 else if(before.moves>5&&after.moves<=5){sound('warning');toasts.toast(after.moves+(after.moves===1?' move left':' moves left'),false,2);movesSaid=true}
}

function renderBoard(s,frame=null,within){
 const oldFocus=document.activeElement?.closest?.('.cell')?.dataset.i;
 const planning=booster==='book'&&!busy,choices=planning?new Set(bookFolds(s,foldKind).flat()):null;
 const aim=booster==='skill'&&!busy?skillAim(s,selected??undefined):null,aiming=aim?.cells;
 let board=$('board');if(!board)return;
 const targets=planning&&selected!==null?foldTargets(s,foldKind,selected):[];
 board.dataset.technique=planning?foldKind:'';
 board.classList.toggle('planning',planning);board.classList.toggle('sk-idle',!!aim?.warn);
 const shown=frameBoard(board,$('boardShell'),s);
 $('boardShell')?.classList.toggle('shaped',s.mask.some(x=>!x)||s.n===9);
 // Worked out from the board on screen, which is the one just before the fall. See fall.mjs.
 const drops=frame?.falling?.length&&bossMotion()?fallPlan(frame,onBoard?.state,s,{chain:onBoard?.frame?.chain,within,free:onBoard?.free}):null;
 let made=frame?.created||[],opened=new Set((frame?.events||[]).filter(e=>e.type==='unfold').flatMap(e=>e.indices)),affected=new Set((frame?.events||[]).flatMap(e=>e.indices));
 const arrow=(a,b)=>{let d=b-a;return d===1?'→':d===-1?'←':d>0?'↓':'↑'};
 const spot=place.within(s),moved=i=>made.includes(i)||opened.has(i)||affected.has(i);
 paintCells(board,s.mask.map((ok,i)=>{
  let t=s.tiles[i],o=s.obstacles[i],solid=isSolid(s,i),closed=!ok&&s.fold&&!s.fold.opened&&s.fold.cells.includes(i);
  let seam=(s.seams||[]).filter(e=>e.hp>0&&e.a===i),portal=(s.portals||[]).map((p,k)=>p.from===i?{kind:'in',k}:p.to===i?{kind:'out',k}:null).find(Boolean),ci=(s.current||[]).indexOf(i),flow=ci>=0,exit=(s.exits||[]).includes(i),restored=s.patches?.[i];
  let label=closed?'Folded hidden pocket':solid?OBSTACLES[o.type].name:t?(t.pulp?'Lump of pulp':t.cargo?'Delivery parcel':t.p?POWERS[t.p]:COLORS[t.c]):'Empty';
  const gold=t?.gilded&&(save.mode==='trial'||isOpen(save,'gold'));
  if(gold)label='Golden Paper · '+label;
  if(t?.coin)label+=', carries a coin';
  if(planning&&choices.has(i))label+=', '+FOLDS[foldKind].name+(targets.includes(i)?' target':' available');
  if(o)label+=', '+OBSTACLES[o.type].name+' '+o.hp+(o.color!==undefined?', '+COLORS[o.color]:'');
  if(o&&!o.goal&&s.boss===null&&['ink','scorch'].includes(o.type))label+=', optional';if(portal)label+=', foldgate '+portal.kind+' '+(portal.k+1);
  if(exit)label+=', delivery exit';if(restored)label+=', restored paper';
  const value=s.coinCells?.[i];
  if(value)label+=', '+value+(value===3?' coins':' coin');
  if(s.aims?.length)label+=markLabel(s,i);
  if(isMarked(s)&&ok){const extra=conceptLabel(s,i);if(extra)label+='. '+extra}
  let cls=['cell',planning?(targets.includes(i)?'mirror':choices.has(i)?(selected===i?'origin':'foldable'):'dim'):'',!ok&&!closed?'hole':'',shown(i)?'':'cropped',closed?'folded-cell':'',solid?'solid-cell':'',t?.p?'special-slot':'',selected===i?'selected':'',ahead?.a===i?'noted':'',hints.includes(i)?'hint':'',booster&&!planning?'boosttarget':'',aiming?.includes(i)?'sk-hit':'',made.includes(i)&&!drops?.by.has(i)&&!['clear','fall'].includes(frame.kind)?'born':'',opened.has(i)?'newly-unfolded':'',affected.has(i)?'terrain-pulse':'',flow?'flow-cell':'',portal?'portal-'+portal.kind:'',exit?'exit-cell':'',restored?'restored-cell':''].filter(Boolean).join(' ');
  let piece=t?'<span class="piece'+(gold?' eb-foil':'')+'">'+pieceArt(t)+(gold?'<i></i>':'')+(t.coin?'<span class="coin-piece">'+coin+'</span>':'')+'</span>':'';
  let marks=(portal?'<span class="portal-label '+portal.kind+'">'+(portal.kind==='in'?'↪':'↳')+(portal.k+1)+'</span>':'')+(flow?'<span class="flow-arrow">'+arrow(i,s.current[(ci+1)%s.current.length])+'</span>':'')+(exit?exitMark:'')+seam.map(e=>'<span class="seam-mark '+(e.b-i===1?'seam-right':'seam-bottom')+'"></span>').join('');
  const ob=obstacleMarkup(s,i,o,solid);cls+=layers(ob)+(portal||flow||exit?' has-mark':'');
  return '<button class="'+cls+'" data-i="'+i+'" tabindex="-1" '+(!ok?'disabled':'aria-label="'+label+', '+spot(i)+'"'+(selected===i?' aria-pressed="true"':''))+(o?' title="'+OBSTACLES[o.type].rule+'"':'')+'>'+(closed?'<span class="paper-flap">⌑</span>':'')+piece+ob+marks+(value?'<span class="coin-on-board '+(value===3?'triple':'')+'">'+coin+(value===3?'<b>3</b>':'')+'</span>':'')+conceptMarks(s,i)+(s.aims?.length?markArt(s,i):'')+'</button>';
 }),moved);
 paintFold($('boardShell'),board,s,planning?foldKind:null,selected);
 setCursor(board,s,oldFocus);
 if(oldFocus!=null)board.children[+oldFocus]?.focus({preventScroll:true});
 const born=drops?bornOn(onBoard?.frame):[];
 onBoard={state:s,frame,at:performance.now(),drops};
 if(drops){playFall(board,drops,s.n,born);settlePoints($('boardShell'),drops,s.n,pitchOf());music.land(drops.list.length,drops.tap,running?.frames.at(-1)!==frame)}
 stir(s,frame);if(isRescue(s))rescue.board(s);
}
function stir(s,frame){if(down?.early)for(const i of stirredBy(frame,s.tiles.length))down.stirred.add(i)}
// One swipe made while a move still plays waits for its turn, the latest one. It is noted only if
// nothing will touch its two pieces any more and it will be a real move. See aheadFits.
function noteSwipe(a,b,was,stirred){
 dropAhead();const next=running?.next;const quick=rush.on();
 if(b<0||!quick&&(stirred?.has(a)||stirred?.has(b))||booster||afterMove.waiting||!$('modal').hidden||!running?.open||!aheadFits(running,onBoard,a,b,{was,now:performance.now(),loose:quick,legal:()=>move(next,a,b,{}).valid})){if(quick)rush.hurry();return false}
 ahead={a,b,on:next};if(quick)rush.hurry();$('board').children[a]?.classList.add('noted');buzz(8);return true;
}
// The finger may have come down on a piece that has left since. Then the swipe is not for what lies there now.
const meant=(d,to)=>(!d.seen||d.seen.has(to))&&(!d.early||stillThere(d.saw,state(),d.stirred,d.i,to));
// A tap that came through the goal card picks a piece, but it may have been meant for the card. It fires
// nothing, and the piece is let go again if nothing follows.
function tapThrough(i){
 const s=state(),t=s.tiles[i];if(booster||!t||t.p||t.cargo||isSolid(s,i)||s.combinationDemo)return;
 tap(i);setTimeout(()=>{if(state()!==s||busy||tab!=='play')return;if(selected===i){selected=null;renderBoard(s);coach(s)}pointOut(s)},1600);
}
function dropAhead(){ahead=null;for(const el of document.querySelectorAll('#board .noted'))el.classList.remove('noted')}
function takeAhead(s){
 const swipe=ahead;running=null;
 if(swipe&&swipe.on===s&&state()===s&&tab==='play'&&!booster&&!afterMove.waiting&&$('modal').hidden){ahead=null;return swipe}
 dropAhead();return null;
}
function updateBoost(){if(booster!=='skill')skillHush($('boardstatus'));drawKit($('mobileboost'),deskTools(),busy);document.body.classList.toggle('aiming',booster==='skill');document.body.classList.toggle('in-hand',!!booster)}
function bindBoard(){let board=$('board');if(!board)return;
 board.addEventListener('pointerdown',e=>{let cell=e.target.closest('.cell');if(e.isPrimary===false||e.button!==0||down||!cell||cell.disabled||state().status!=='playing')return;if(!busy){getReady(board,$('boardShell'));readyFall(board,state().n)}down={i:Number(cell.dataset.i),x:e.clientX,y:e.clientY,id:e.pointerId,tile:cell.offsetWidth,early:busy,saw:onBoard?.state,stirred:new Set(busy?unsettled(onBoard,state().tiles.length,performance.now()):[])};let held=down;
 down.clock=setTimeout(()=>{if(held!==down||busy||!$('modal').hidden||!board.isConnected)return;held.inspect=true;buzz(25);board.children[held.i]?.classList.add('inspecting');inspect(held.i)},450);
 try{board.setPointerCapture(e.pointerId)}catch{};e.preventDefault()});
 board.addEventListener('contextmenu',e=>e.preventDefault());
 // A hold names the piece. A drag still wins, even if it starts after the buzz.
 function release(d){
  clearTimeout(d.clock);
  if(d.inspect)board.children[d.i]?.classList.remove('inspecting')
 }
 board.addEventListener('pointermove',e=>{
  if(!down||down.id!==e.pointerId)return;
  // A mouse button that came up outside the window ends the gesture too.
  if(e.pointerType==='mouse'&&!e.buttons){cancel(e);react.letGo();return}
  const d=down,dx=e.clientX-d.x,dy=e.clientY-d.y;
  if(Math.hypot(dx,dy)>9){release(d);if(d.inspect)closeTag()}
  // The swap starts under the finger. The rest of the same gesture does nothing more.
  const to=booster?null:swipeTo(state().n,d.i,dx,dy,d.tile*SWIPE);if(to===null)return;
  down=null;
  if(busy){react.letGo(90,'ease',noteSwipe(d.i,to,d.saw,d.stirred)?1.12:1);return}
  react.letGo(150,'ease');if(to>=0&&$('modal').hidden&&meant(d,to))attempt(d.i,to);
 });
 board.addEventListener('pointerup',e=>{if(!down||e.pointerId!==down.id)return;let d=down;down=null;release(d);if(!$('modal').hidden)return;let s=state(),dx=e.clientX-d.x,dy=e.clientY-d.y;
 // A quick flick can be over before it reached the full distance.
 const to=booster?null:swipeTo(s.n,d.i,dx,dy,d.tile*.27,false);
 if(to!==null){if(busy)noteSwipe(d.i,to,d.saw,d.stirred);else if(to>=0&&meant(d,to))attempt(d.i,to);return}
 // A tap that began while the board was moving is not a pick: another piece may lie there now.
 if(busy||d.early||d.inspect||tappedTag())return;
 if(booster==='book'){const to=foldSwipe(s,foldKind,d.i,dx,dy,board.children[d.i].offsetWidth);if(to!==null){if(to>=0)attempt(d.i,to,'book');return}}
 if(d.seen)tapThrough(d.i);else tap(d.i);e.preventDefault()});
 const cancel=e=>{if(down?.id===e.pointerId){release(down);down=null}};
 board.addEventListener('pointercancel',cancel);
 board.addEventListener('lostpointercapture',cancel);
 board.addEventListener('click',e=>{if(e.detail!==0)return;let cell=e.target.closest('.cell');if(cell&&!cell.disabled)tap(Number(cell.dataset.i))});
 board.addEventListener('focusin',e=>{const cell=e.target.closest('.cell');if(cell)setCursor(board,state(),cell.dataset.i)});
 // Arrows move, Shift and an arrow swaps, Enter picks, I looks closer, Escape lets go.
 board.addEventListener('keydown',e=>{
  const s=state(),cell=e.target.closest('.cell');
  if(e.key==='Escape'&&(booster||selected!==null)){booster=null;selected=null;hints=[];renderBoard(s);updateBoost();coach(s);return}
  if(!cell){if(e.key.startsWith('Arrow')){e.preventDefault();board.querySelector('.cell[tabindex="0"]')?.focus()}return}
  const i=+cell.dataset.i;
  if(e.key==='i'||e.key==='I'){if(!busy)inspect(i);return}
  const near=step(s,i,e.key,true);if(near===null)return;
  e.preventDefault();
  if(e.shiftKey){if(booster||near<0)return;if(!busy)attempt(i,near);else if(!e.repeat)noteSwipe(i,near);return}
  const to=step(s,i,e.key);if(to>=0)board.children[to].focus();
 });
}
// A small tag with the name of everything on one space and what it does.
function inspect(i){
 const nudged=[...$('board').querySelectorAll('.quiet-hint')].map(c=>+c.dataset.i);
 const rows=spaceRows(save,state(),i,{hints:hints.length?hints:nudged,gold:save.mode==='trial'||isOpen(save,'gold')});
 if(showTag($('board').children[i],rows))$('announcer').textContent=rows.map(x=>x.name+'. '+x.text).join(' ');
}
bindTags({selector:HOLDS,buzz,ready:()=>!busy&&$('modal').hidden,info:el=>controlInfo(el,save,state(),{tools:BOOST,practice:save.mode==='trial'})});
// The way to inspect a piece without holding it: ask first, then tap.
function startLook(){
 if($('modal').querySelector('.brief-dialog'))startBoard();else closeModal();
 booster='look';selected=null;hints=[];renderBoard(state());updateBoost();
 $('boardstatus').textContent='Tap any piece to look closer';$('announcer').textContent='Tap any piece to look closer.';
 $('board').querySelector('.cell[tabindex="0"]')?.focus({preventScroll:true});
}
function tap(i){if(busy||state().status!=='playing')return;if(booster==='look'){booster=null;renderBoard(state());coach(state());inspect(i);return}if(booster==='book'){previewFold(i);return}if(booster==='skill'){aimSkill(i);return}if(booster){attempt(i,i,booster);return}let s=state();if(isSolid(s,i)){selected=null;renderBoard(s);toast(OBSTACLES[s.obstacles[i].type].rule);return}if(selected!==null&&selected!==i&&neighbors(s,selected).includes(i)){attempt(selected,i);return}
 if(s.combinationDemo){
  if(i!==18&&i!==19){toast('Use the two marked powers.');return}
  selected=selected===i?null:i;renderBoard(s);coach(s);
  if(selected!==null)$('boardstatus').textContent='Tap the other power';
  return;
 }
 if(s.tiles[i]?.p){attempt(i,i);return}
 if(s.tiles[i]?.cargo&&!s.tiles[i].pulp){toast('Clear spaces below the parcel to deliver it.');return}
 sound('ui');
 selected=selected===i?null:i;hints=[];renderBoard(s);coach(s)}
function comboText(label,pair=''){if(!bossMotion()){toast(label);return}let overlay=$('overlay');if(overlay)overlay.innerHTML='<span class="combo-text'+pair+'">'+label+'</span>';makeRoom($('boardShell'))}
function combo(chain){if(chain>=3&&bossMotion()){let board=$('boardShell');board?.classList.remove('cascade-board');requestAnimationFrame(()=>board?.classList.add('cascade-board'));setTimeout(()=>board?.classList.remove('cascade-board'),600)}}
async function animateSwap(a,b){let cells=[...$('board').querySelectorAll('.cell')],x=cells[a],y=cells[b];if(!x||!y)return;stopFall(x,y);let r1=x.getBoundingClientRect(),r2=y.getBoundingClientRect();let p=x.querySelector('.piece'),q=y.querySelector('.piece');if(p)p.style.transform='translate('+(r2.x-r1.x)+'px,'+(r2.y-r1.y)+'px)';if(q)q.style.transform='translate('+(r1.x-r2.x)+'px,'+(r1.y-r2.y)+'px)';x.classList.add('travels','leads');y.classList.add('travels');await sleep(145)}
function chooseSkill(){
 const s=state();
 if(s.rival||s.weekEvent||save.mode==='challenge'||s.status!=='playing')return;
 if(!ready(s)){modal(skillCard(s,mateArt(mateOf(s))),true,'dk-dialog');return}
 const aim=skillAim(s);
 if(booster!=='skill'&&aim.stuck){toast(aim.start);return}
 booster=booster==='skill'?null:'skill';selected=null;hints=[];renderBoard(s);updateBoost();
 if(booster){toast(aim.start);skillSays($('boardstatus'),aim.status)}
}
// The first tap shows what will be hit, a second tap on the same piece does it, any other piece
// moves the aim. A spot that would be a waste says so first. Old boards fire at once.
function aimSkill(i){
 toasts.drop();
 const s=state(),aim=skillAim(s,i);
 if(aim.bad){toast(aim.bad);return}
 if(!aim.confirm||selected===i){attempt(i,i,'skill');return}
 selected=i;renderBoard(s);sound('ui');skillSays($('boardstatus'),'Tap again · 1 move',aim.warn,$('announcer'));
}
// The desk knocks once along the swipe and both pieces shake their heads. See react.mjs.
function jolt(s,a,b,hard){buzz(hard?[30,40,30]:[18,35,18]);react.refuse(s,a,b,hard)}
let misses=0;
async function attempt(a,b,tool=null){
 if(busy||state().status!=='playing')return;
 const book=tool==='book'?foldKind:false;if(book)tool=null;
 let s=state(),trial=save.mode==='trial',skill=tool==='skill',gift=skillOf(s);
 if((s.rival||s.weekEvent)&&(tool||book))return;
 if(s.payday&&(tool||book))return;
 // A file begun before midnight may be finished. It pays for its own day.
 if(save.mode==='challenge'&&s.day!==dayIndex()&&!(isFile(s,s.day)&&s.day===dayIndex()-1)){navigate('events');toast('That puzzle has ended. Today’s File is ready.');return}
 if(s.testId?.startsWith('staff-')&&!skill){toast('Try your coworker’s charged skill.');return}
 if(s.testId?.startsWith('tool-')&&(skill||'tool-'+tool!==s.testId)){toast('Choose '+tests.get(s.testId).name+' below the board.');return}
 if(s.testId&&s.practiceFold&&book!==s.practiceFold){toast('Select '+FOLDS[s.practiceFold].name+' in Folds.');return}
 if(s.combinationDemo&&!((a===18&&b===19)||(a===19&&b===18))){
  selected=null;renderBoard(s);coach(s);toast('Use the two marked powers.');return;
 }
 if(tool&&restricted())return;
 if(skill){if(!ready(s))return;tool=gift.tool}
 if(tool&&!skill&&!trial&&save.boosts[tool]<=0){openShop();return}
 clearTimeout(idleTimer);hints=[];selected=null;busy=true;clearLabel($('boardShell'));closeTag();sweepPoints($('boardShell'),$('overlay'));
 dropAhead();if(movesSaid){movesSaid=false;toasts.drop()}clearHits();const res=move(s,a,b,{booster:tool,book});
 running={frames:res.valid?res.frames:[],next:res.valid?res.state:s,open:!book&&!s.lesson&&!s.combinationDemo};
 if(!res.valid){
  const why=!s.lesson&&!tool&&!book&&s.shift!=='perfect'?refusal(s,a,b):null;
  sound('invalid');if(a!==b&&(!why||why.plain))await animateSwap(a,b);
  renderBoard(s);
  for(const i of why?.at||[])$('board').querySelector('[data-i="'+i+'"]')?.classList.add(why.plain?'refused-pair':'refused');
  // The next swipe may start while the desk is still knocking.
  busy=false;updateBoost();coach(s);jolt(s,a,b,why&&!why.plain);
  misses=why?.plain?misses+1:0;
  const go=takeAhead(s);if(go){attempt(go.a,go.b);return}
  if(misses>=3){misses=0;takeHint();toast('Having trouble? Try the marked one.');return}
  if(why){toast(why.text);return}
  toast(s.lesson?'Follow the marks. No move spent.':s.shift==='perfect'?'Tap a power or swipe two together.':tool?'Choose an element to target.':'That swap needs to create a match.');return
 }
 if(book)booster=null;
 if(tool){if(!trial&&!skill)save.boosts[tool]--;booster=null}
 updateBoost();misses=0;bring.gone();
 if(tool||book)setDrawer($('mobileboost'),false);
 const next=res.state;notedFold(save,s,next,book);
 delete next.demoMove;
 if(s.weekEvent){afterWeekMove(s,next,res.frames,a,b);trackWeek(save,next)}
 else if(!s.benefitDemo)collectMixes(save,s,res.frames);
 let goldSaid=false;const benefitNote=collectBenefits(save,next,res.frames);
 if(s.rival)afterRivalMove(s,next,res.frames,a,b);
 if(s.payday)afterPaydayMove(s,next,res.frames,a,b);
 const saving=isRescue(s)?afterRescueMove(s,next,res.frames,rescue.tenths()):null;if(saving){$('main').querySelector('.dk').classList.add('begun');rescue.swipe()}
 const racing=isRush(s);let rushEnd=null;if(racing){afterRushMove(s,next,res.frames,rush.tenths());$('main').querySelector('.dk').classList.add('begun');rush.begin();rush.swipe();if(!next.moves)rushEnd=closeRush(next)}
 if(s.concept)afterConceptMove(s,next,res.frames);
 if(trial&&!s.payday&&!s.rival&&!s.weekEvent&&!s.benefitDemo)trackOrder(next,res.frames);
 if(s.testId&&s.practiceFold&&s.practiceFold===book)next.status='won';
 if(s.testId?.startsWith('staff-')&&skill)next.status='won';
 if(s.testId==='tool-'+tool&&!skill)next.status='won';
 
 if(s.combinationDemo){
  const waves=res.frames.filter(f=>f.kind==='clear');
  next.demonstrated={name:comboName(waves[0].powerFX),pieces:waves.reduce((sum,f)=>sum+f.indices.length,0),
   seals:waves.reduce((sum,f)=>sum+f.removedObstacles.filter(i=>s.obstacles[i]?.type==='foil').length,0)};
 }
 if(next.shift){
  const jam=afterShiftMove(s,next);
  if(jam.length)res.frames.push({kind:'mechanic',indices:jam,events:[{type:'jam',indices:jam,detail:'Printer jam!'}],state:next});
 }
 const joined=pipJoins(next);
 if(joined)res.frames.push({kind:'mechanic',indices:joined.spots,events:[{type:'pip',indices:joined.spots,detail:pipSays(joined)}],state:next});
 buzz(book?[18,22,36]:14);{const c=$('board')?.querySelector('[data-i="'+b+'"]')?.getBoundingClientRect();if(c)pal('move',c.left+c.width/2)}
 if(!s.lesson)delete next.followUp;
 if(!s.lesson&&s.opening?.power&&next.tiles[s.opening.b]?.p===s.opening.power)next.followUp=s.opening.b;
 if(!trial&&!s.shift&&!s.bonus&&!s.payday)recordMove(save,next,res.frames,skill,tool);
 else if(skill)useSkill(next);
 else if(!tool&&!s.payday&&!s.rival&&!s.weekEvent)chargeUp(next,res.frames.reduce((n,f)=>n+(f.indices?.length||0),0));
 // Everyday wins turn spare moves into points. They are saved with the win,
 // so closing the game during the show loses nothing.
 const show=(deskResult(next)||next.bonus===OPENING)&&!next.concept?spareMoves(next):null;
 // A coin piece that goes off in the show counts like any other.
 const all=[...res.frames,...(show?.frames||[])];
 collectCoins(next,all);if(collectItems(save,s.tiles,next,all).length)giveKeepsakes(save);
 if(show){next.spare={moves:show.moves,bonus:show.bonus};next.score=show.score}
 replays.note(save.mode,s,next,skill?{k:'skill',a}:tool?{k:'tool',id:tool,a}:book?{k:'fold',id:book,a,b}:{k:'swap',a,b});
 save[save.mode]=next;
 if(!next.testId&&stats?.move(save.mode,save.mode==='challenge'?'d'+next.day:next.level,s,next,{left:ownMoves(next),stars:next.status==='won'?starsFor(next):0}))sendTotals();
 if(next.status==='won'&&save.mode!=='trial')charmFound=countWin(save);
 if(next.status!=='playing')eventNote=finishLevel(save,next,next.status==='won'?starsFor(next):0);
 // File a weekly result and consume its transcript in the same save. A tab
 // closed mid-animation must never lose both the run and the earned prize.
 const weekFiled=next.weekEvent&&next.status!=='playing'&&fileWeek(save,next);
 persist();
 running.open&&=next.status==='playing';
 let rung=false;const ending=next.status==='won'&&deskResult(next),sting=kind=>{if(ending)payoff.sting(kind)};
 // What only idles on the board holds its pose until the move is over.
 $('board')?.classList.add('at-work');
 let before=s;const plans=new Map(),endPace=paceTurn(),stamps=[...stampsFor(s,res.frames,next),...fallOf(s,res.frames,next)];
 try{
  if(skill)await openSkill({board:s,art:mateArt(mateOf(s)),dye:dyeOf(save,mateOf(s)),at:a,shell:$('boardShell'),button:document.querySelector('.dk-mate'),on:bossMotion(),sound,wait:sleep});
  for(let frame of res.frames){
   let prior=before;before=frame.state;const done=stamps.find(x=>res.frames[x.frame]===frame);
   let hits=null;const show=()=>playFrame(frame,$('board'),$('boardShell'),gem,bossMotion(),prior,hits);
   if(frame.kind==='book'){if(book==='book')await foldMotion(a,b);else{sound('turn');await playFold(book,frame,$('board'),$('boardShell'),gem,bossMotion());sound('unfold')}renderBoard(frame.state);continue}
   if(frame.kind==='skill'){comboText(frame.skill==='pause'?'Clock stopped!':'Two for you!');sound('gift');buzz([14,30,20]);renderBoard(frame.state,frame);renderHUD(frame.state);await sleep(bossMotion()?560:60);continue}
   if(frame.kind==='swap'){
    sound('swap');const over=animateSwap(a,b),next=res.frames[res.frames.indexOf(frame)+1];
    // The pieces are on their way, and there is time to work out the blast that follows.
    // The two change places a frame before it starts, when they have all but arrived.
    if(next?.powerFX?.length){await sleep(50);plans.set(next,impactPlan(next,frame.state.n,racing?rush.blast():Infinity));await sleep(74);renderBoard(frame.state);await over}
    else{await over;renderBoard(frame.state)}
    continue
   }
   if(frame.kind==='clear'){
    if(racing)rush.hold(frame.chain>2);
    if(frame.encore){if(trial||isOpen(save,'streak'))comboText('Super Confetti!');sound('unfold');await sleep(240)}
    if(frame.powerFX?.length&&!(racing&&rush.hurried())){
     if(frame.powerFX.some(e=>e.combined)){comboText(comboName(frame.powerFX),' pw-banner');seatBanner($('overlay'),$('board'),frame);makeRoom($('boardShell'));pal('power');$('boardShell')?.classList.add('combo-board')}
     buzz(frame.powerFX.some(p=>p.combined)?[35,25,70]:30);const plan=plans.get(frame)||impactPlan(frame,prior.n,racing?rush.blast():Infinity);music.powers(frame.powerFX,bossMotion(),plan);
     // Back at the first hit. Each piece bursts at its own, and the board falls after the last.
     sweepPoints($('boardShell'));{const going=playPowers(frame.powerFX,$('board'),$('boardShell'),gem,bossMotion(),plan);react.blast(frame,prior,plan);hits=frame.hits=await(racing?Promise.race([going,rush.cut()]):going)}
    }
    // What flies to the counters waits for its own piece to burst, so it is prepared after the burst has been drawn.
    const soon=(ms,go)=>setTimeout(()=>$('board')&&go(),hits?ms:16);
    if(frame.coinValue)soon(33,()=>flyCoins(frame));
    if(frame.purse)soon(33,()=>fillPurse(frame));if(frame.itemCount)soon(50,()=>fillItems(frame));if(frame.gilded&&isOpen(save,'gold')&&keepGold(frame,prior,benefitNote))goldSaid=true;
    show();if(frame.indices.length)music.match(frame,prior);
    // A boss feels it when the pieces land, and so does his health. See boss-hit.mjs.
    if(wasHit(prior,frame.state)){
     const on=bossMotion(),land=hit=>{if(!$('hud'))return;if(hit.to<=0)renderHUD(frame.state);else flinch(frame.state,on,...halves(hit)?['rage',760]:['hurt',hit.force>.7?600:420]);showHit($('hud'),{...hit,spaces:frame.indices,n:frame.state.n},on)};
     expectHit(prior,frame.state,on?reaches(frame,hits):0,land);
    }
    const fold=STEPS[topGrade(frame)].knock;if(fold)react.fold(fold);
    if(frame.removedObstacles?.length)sound('break');if(frame.chain>1&&!frame.encore){music.intensify(frame.chain);combo(frame.chain);if(frame.chain>2)pal('chain',frame.chain)}react.wave(frame);
    if(hits)await sleep(hits.wait(),true);
    popPoints(frame,prior,$('boardShell'),bossMotion(),spotOf($('board'),$('boardShell')));
    // The counters a moment before the board, not both in one frame.
    const beat=bossMotion()?20:0;
    await sleep((hits?AFTER-early(frame):160*quick(frame.chain))-beat);$('boardShell')?.classList.remove('combo-board');renderHUD(frame.state);if(beat)await sleep(beat);
    // When the pieces above fall at once, the board with the holes would never be seen. The fall
    // is still worked out from it.
    const straight=!done&&!frame.events?.length&&!wasHit(prior,frame.state)&&res.frames[res.frames.indexOf(frame)+1]?.kind==='fall';
    if(straight){onBoard={state:frame.state,frame,at:performance.now()};stir(frame.state,frame)}else renderBoard(frame.state,frame);handOver($('boardShell'));if(hits)onBoard.free=i=>Math.max(0,hits.at(i)+AFTER-(performance.now()-hits.t0));if(done)await goalDone(done);showTerrainEvents(frame.events);
    if(blockBeat(frame,prior,$('boardShell'),bossMotion())){sound('break');sound('match',4);buzz([14,24,34]);setTimeout(()=>{if(state()===next&&next.status==='playing'){flinch(frame.state,bossMotion(),'rage',640);sulk($('hud'),bossMotion())}},430)}
    if(frame.events?.some(e=>e.type==='unfold'))await sleep(480);continue
   }
   if(frame.kind==='mechanic'&&frame.events?.some(e=>e.type==='current'))await animateCurrent(frame.events.find(e=>e.type==='current').indices);
   renderBoard(frame.state,frame,racing&&frame.kind==='fall'?rush.fall():undefined);renderHUD(frame.state);show();if(done)await goalDone(done);showTerrainEvents(frame.events);
   if(frame.kind==='fall')await sleep(afterFall(frame,next.status==='playing'&&frame===res.frames.at(-1),onBoard.drops?.land),racing);
   if(frame.kind==='mechanic'){
    const turned=frame.events?.some(e=>e.type==='phase');
    if(turned&&frame.state.boss!=null){const id=BOSSES[frame.state.boss].sprite;rage(pose=>bossFigure(id,pose),$('boardShell'),bossMotion())}
    await sleep(turned?800:frame.events?.some(e=>e.water)?900:250)
   }
   // Out of moves: the last strike still counts for a board that is bought more moves, but nobody has to watch it.
   if(frame.kind==='attack'&&next.status!=='lost'){const id=BOSSES[frame.state.boss].sprite,pose=p=>bossFigure(id,p);if(frame.foiled)foil(frame.state,pose,$('boardShell'),bossMotion());else{strike(frame.state,id,pose,$('boardShell'),react.strike,bossMotion(),standClear(frame.state,frame.indices));$('boardShell')?.classList.add('attackfx');pal('strike');sound('attack');strikeNote(frame,prior,$('boardShell'));if(next.status==='playing')say($('hud'),teaseFor(frame.state))}await sleep(430);$('boardShell')?.classList.remove('attackfx')}
   if(frame.kind==='rise')await sleep(rescue.rise());
   if(frame.kind==='shuffle'){sound('shuffle');if(saving){rescue.shake();toast(rescueScene(s.bonus).friend+' gives it a shake!')}else toast('No moves left. Reshuffling the paper!');await sleep(300)}
  }
 }finally{
  endPace();clearPoints($('boardShell'));if(next.status!=='playing')decided();
  const scored=(show?next.score-show.bonus:next.score)-s.score,longest=Math.max(1,...res.frames.map(f=>f.kind==='clear'&&f.chain||1));
  const cheer=praise(longest,scored),close=racing||saving?null:closeCall(next);
  if(cheer&&bossMotion()){
   showPraise(cheer,scored,$('overlay'));if(cheer.tier>=3){if(!ending)sound('praise');buzz([12,24,18])}
   sting(close?'lift':'easy');rung=ending;
   if(show||close)await sleep(750);
  }else if(cheer?.tier>=3)toasts.toast(cheer.word+' +'+local(scored),false,0);
  // A long chain that did not win comes to rest on one quiet high note.
  if(longest>=4&&next.status==='playing'&&!(cheer?.tier>=3&&bossMotion()))sound('resolve');
  if(next.status!=='playing')pal(next.status==='won'?'win':'lose');else if(next.moves===3&&s.moves>3)pal('tight');
  if(close&&bossMotion()){comboText(close);sting(next.moves?'near':'last');rung=ending;await sleep(750);if($('overlay'))$('overlay').innerHTML=''}
  if(show)try{await playSpare(show,before,rung)}catch(e){console.error(e)}
  if(racing){rush.hold(false);if(!rushEnd&&rush.due()){rushEnd=closeRush(next);persist()}if(rushEnd)await playTime(rushEnd,before)}
  if(saving){renderHUD(next);renderBoard(next);const said=rescue.news(saving,next);if(said)comboText(said);if(next.status!=='playing')await rescueEnd(next)}
  $('board')?.classList.remove('at-work');
  landHits();renderHUD(show?show.state:next);if(!saving||next.status==='playing')renderBoard(show?show.state:rushEnd?rushEnd.board:next);announceGoals(s,next,res.frames,stamps.length>0);
  if(next.status!=='playing')toasts.hold();
  else if(next.moves<=5)loadBoss(next.partner||0,'portrait');
  if(benefitNote&&!goldSaid){toasts.toast(benefitNote,false,0);if(benefitNote.startsWith('Golden')){sound('gift');buzz([14,32,20])}}
  if(next.status!=='playing'){syncMusic();await sleep(280);busy=false;finalize(weekFiled)}
  else{
   const go=takeAhead(next);
   busy=false;setTimeout(()=>$('mobileboost')&&updateBoost(),17);coach(next);tellNews();react.rest(next,longest);
   // Somebody who already swiped on hears about new things at the next stop.
   if(go||racing||saving);
   else if(showMarks(s,next));
   else if(cheer&&bossMotion())setTimeout(()=>{if(!busy&&tab==='play'&&state()===next&&$('modal').hidden)teachNew(next)},800);else teachNew(next);
   if(!restricted()&&(trial||s.level>=5&&isOpen(save,'staff'))&&!ready(s)&&ready(next)){sound('ready');toast(COMP[mateOf(next)].name+' is ready! Tap '+gift.name+'.')}
   if(go)attempt(go.a,go.b);
  }
 }
}
// A rescue ends with its own little scene, before the card.
async function rescueEnd(s){persist();toasts.drop();if(s.status==='won')await rescue.free(s,sleep);else await rescue.caught(sleep)}
async function rescueOver(){
 const s=state();if(!timeUp(s))return;
 busy=true;booster=null;selected=null;hints=[];clearTimeout(idleTimer);down=null;decided();renderHUD(s);
 try{await rescueEnd(s)}finally{busy=false;finalize()}
}
// Rush Hour is over while the board rests.
async function rushOver(){
 const s=state();busy=true;booster=null;selected=null;hints=[];clearTimeout(idleTimer);down=null;
 const end=closeRush(s);persist();
 try{await playTime(end,s)}finally{renderHUD(s);renderBoard(end.board);busy=false;finalize()}
}
// "Time!", and what is left over goes off. The show of the spare moves plays it.
async function playTime(end,before){
 rush.stop();decided();toasts.drop();comboText('Time!');sound('done');buzz([20,30,45]);
 await sleep(bossMotion()?520:20);
 try{await playSpare({frames:end.frames,state:end.board,score:end.total,bonus:end.total-end.from,moves:0,count:true},before)}catch(e){console.error(e)}
}
function showTerrainEvents(events=[]){
 if(!events.length)return;
 if(events.some(e=>e.type==='jam')){comboText('Printer jam!');sound('attack');buzz(55)}
 if(events.some(e=>e.type==='filed')){comboText('Approved!');sound('filed')}
 const pip=events.find(e=>e.type==='pip');
 if(pip){toast(pip.detail);sound('unfold');for(const i of pip.indices)$('board')?.querySelector('[data-i="'+i+'"]')?.classList.add('gifted')}
 let e=events.find(e=>e.type==='mail')||events.find(e=>['phase','unfold','delivery','wind','restore','portal','press','spread','seam','cache','cargo'].includes(e.type));
 if(events.some(e=>e.type==='sentback')){comboText('Sent back!');sound('turn')}
 if(events.some(e=>e.type==='merge'))sound('match',2);
 if(!e)return;
 toasts.toast(e.detail,e.type==='phase');if(e.type==='phase'){comboText(bigBoss(state())?.shout||'Phase two!');sound('attack')}
 if(e.type==='unfold'){comboText('Unfolded!');sound('unfold')}
 if(['wind','portal'].includes(e.type))sound(e.type);if(['press','seam','spread'].includes(e.type))sound('break');
 if(e.type==='mail')sound('match',3);
 if(e.type==='delivery'){comboText('Parcel delivered!');sound('match',4)}
 if(e.type==='wind'){$('boardShell')?.classList.add('wind-sweep');setTimeout(()=>$('boardShell')?.classList.remove('wind-sweep'),550)}
}
async function animateCurrent(path=[]){
 if(!bossMotion()||!path.length)return;
 let board=$('board'),cells=[...board.querySelectorAll('.cell')];
 for(let k=0;k<path.length;k++){let a=cells[path[k]],b=cells[path[(k+1)%path.length]],p=a?.querySelector('.piece');if(!a||!b||!p)continue;let r=a.getBoundingClientRect(),q=b.getBoundingClientRect();p.style.transition='transform 220ms ease';p.style.transform='translate('+(q.x-r.x)+'px,'+(q.y-r.y)+'px)';a.classList.add('travels')}
 await sleep(230)
}
// A goal is finished: it lights up, and the winning one is stamped while everything waits.
async function goalDone(done){
 if(done.boss!==undefined)return bossDown(done.boss,done);
 const on=bossMotion();landStamp($('hud'),done,on);react.stamp(done.last);
 if(!done.last){sound('goal');buzz(20);return}
 decided();
 sound('done');buzz([20,30,45]);
 if(on){const shell=$('boardShell');shell?.classList.add('ls-thump');await sleep(HOLD);shell?.classList.remove('ls-thump')}
}
// The last hit on a boss. See boss-fall.mjs.
function bossDown(k,done){
 const id=BOSSES[k].sprite,on=bossMotion();decided();
 return bossFall({id,shell:$('boardShell'),motion:on,figure:pose=>bossFigure(id,pose),hit(){sound('done');buzz([35,30,70]);react.fell()},after(){if($('hud')?.querySelector('.boss-hud'))landStamp($('hud'),done,on)}});
}
// The board is already won. Spare moves land as powers and go off on their own.
async function playSpare(show,before,rung=false){
 const shell=$('boardShell'),board=$('board'),on=bossMotion(),pay=show.count?0:sparePay(save,state());spareCoins=0;
 $('announcer').textContent=show.count?'Time! The last powers go off.':'All goals done. '+show.moves+(show.moves===1?' spare move adds ':' spare moves add ')+local(show.bonus)+' points'+(pay?' and '+pay+(pay===1?' coin':' coins'):'')+'.';
 if(!on||!shell){addSpare(pay);return}
 let skip=false,wake;const skipped=new Promise(r=>{wake=r}),wait=ms=>skip?null:Promise.race([sleep(ms),skipped]);
 const cover=document.createElement('button');cover.className='pts-skip';cover.innerHTML='<span>Tap to skip</span>';
 cover.addEventListener('click',()=>{skip=true;wake()},{once:true});shell.append(cover);
 const worth=x=>show.count?x.goals[0].done:x.score;
 const beat=pace(show.frames),from=show.score-show.bonus,late=performance.now()+LIMIT-beat.end;let total,reward=null;
 try{
  reward=rewardCard(pay);
  if(!rung)payoff.sting('easy');total=openTotal(shell,show.moves,show.count?'Left over':'');
  let prior=before,wave=-1,moves=before.moves;
  // Each spare move leaves the counter as a paper dart and turns into a power where it lands.
  const gifts=show.frames.filter(f=>f.kind==='gift'),waves=show.frames.filter(f=>f.kind==='clear').map(f=>f.powerFX?.filter(x=>x.type!=='cut').length||0),shares=shareOut(fountainOf(pay),waves);
  await flyGifts({count:gifts.length,intro:beat.intro,gap:beat.gift,wait,stopped:()=>skip||!shell.isConnected,
   from:()=>$('hud')?.querySelector('.moves'),to:k=>board.querySelector('[data-i="'+gifts[k].i+'"]'),
   leave(k){moves=gifts[k].state.moves;renderHUD({...prior,moves})},
   land(k){
    const f=gifts[k];renderHUD({...f.state,moves});renderBoard(f.state);
    board.querySelector('[data-i="'+f.i+'"]')?.classList.add('gifted');
    popPoints({indices:[f.i],state:f.state},prior,shell,true,null,{show:true});setTotal(total,worth(f.state)-from);payoff.gift(k,gifts.length);prior=f.state;
   }});
  for(const frame of show.frames){
   if(skip||!shell.isConnected||performance.now()>late)break;
   if(frame.kind==='gift')continue;
   if(frame.kind==='clear'){
    wave++;let rest=beat.clear(wave);
    if(frame.powerFX?.length){
     // The same share of the show as ever: it waits for the first hit, then the rest burst on time.
     const share=beat.blast(wave)+beat.clear(wave),plan=impactPlan(frame,prior.n,share*.75);
     buzz(30);music.powers(frame.powerFX,on,plan);frame.hits=plan;playPowers(frame.powerFX,board,shell,gem,on,plan);rest=share-plan.first;await wait(plan.first)
    }
    if(skip)break;
    if(reward&&shares[wave])reward.fountain.burst(frame.powerFX.filter(x=>x.type!=='cut').map(x=>{const r=board.children[x.i].getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,wait:frame.hits?.wait(x.i)||0}}),shares[wave]);
    if(frame.purse)fillPurse(frame);if(frame.itemCount)fillItems(frame);playFrame(frame,board,shell,gem,on,prior,frame.hits);popPoints(frame,prior,shell,true,null,{show:true});setTotal(total,worth(frame.state)-from);music.match(frame,prior);
    await wait(rest);renderHUD(frame.state);renderBoard(frame.state,frame);handOver(shell);
   }else{const ms=beat.fall(Math.max(0,wave));renderBoard(frame.state,frame,ms+beat.clear(wave+1)/2);renderHUD(frame.state);await wait(ms)}
   prior=frame.state;
  }
  if(!skip&&shell.isConnected){renderHUD(show.state);renderBoard(show.state);closeTotal(total,show.bonus);sound('goal');buzz([12,24,18]);await wait(beat.end)}
 }finally{
  cover.remove();total?.remove();
  // The sum stands still for a moment under the sheet that comes, and then the card is gone.
  if(reward){reward.fountain.end();setTimeout(()=>reward.el.remove(),260);$('hud')?.classList.remove('paying')}
 }
}
// Gems from stars are told on the win sheet itself, so the news that follows leaves them out.
let starGems=0;
function finalize(weekFiled=false){
 const s=state();
 const file=s.weekEvent?fileWeek:s.rival?fileRival:save.mode==='trial'?finishBoard:s.payday?filePayday:isRush(s)?fileRush:isRescue(s)?fileRescue:s.bonus?fileBonus:s.shift?fileShift:finishBoard;
 let party=false,filed=false;const starsWere=starSteps(save);starGems=0;
 if(weekFiled||file(save,s)){
  onStage={s,losses:save.benefits?.help?.level===s.level?save.benefits.help.losses:0};closeCase(save,s);if(s.status==='won'&&save.mode==='journey'){giveKeepsakes(save);noteGain(save,s);const times=firstTimes(save,s);if(times)later.add({kind:'times',times,row:inARow(save)})}noteFinds();starGems=starGain(save,starsWere);
  // A lost bonus stage stays on the map and never stands in the way.
  if(s.bonus&&s.status==='lost'&&onPath(s))skipStop(save);
  // These two hand over their prize on their own result card.
  if(s.bonus)dropFind(save,'stamps-'+s.bonus);
  if(s.rival)dropFind(save,'races-'+s.rival);
  if(!s.testId&&s.lesson&&s.status==='won')save.certified[s.lesson]=true;
  if(bootComplete&&(save.mode!=='trial'||s.pass||s.made||s.rival||s.weekEvent)){keptPlace.done();sitting.played();daybook?.finished()}
  persist();
  if(s.status==='won'){filed=true;if(!deskResult(s)&&!s.payday){sound('win');confetti()}party=!s.testId}else sound('loss')
 }
 render();showResult();petAfter(save,$('modal'),s.status==='won'&&save.mode!=='trial',charmFound);
 // What the sheet has no room for is said on the next board.
 const unsaid=$('modal').querySelector('.wr')?roomOnWin($('modal')).hidden:[];if(unsaid.some(x=>x.querySelector('.fg')))starGems=0;
 // A medal the sheet has told is no find any more. One without room waits for a quiet moment.
 if(filed&&s.medals?.length&&medalSaid($('modal'))){medalsTold(save,s.medals);persist()}
 fitWin($('modal'));charmFound=null;
 // The sheet pays out one thing after the other. News of goals and ranks comes when it is done.
 const shown=filed?payoff.sheet($('modal'),{rank:!!$('modal').querySelector('.wr-week:not([data-out]) .cw-row.up')}):null,cheers=()=>{if(party&&bossMotion()&&state()===s)celebrate(using(save,'show'))};
 if(filed&&!shown&&!(s.payday&&payoff.receipt($('modal'),()=>{sound('win');confetti()}))&&(deskResult(s)||s.payday))sound('win');
 // Somebody who is already on the next level hears it after the first move there.
 if(shown)payoff.row($('modal'),shown);
 tellNews(filed&&s.status==='won'?rankNews(save,s):null);
 if(shown?.end)setTimeout(cheers,shown.burst);else cheers();
 tellEvent();
 {const text=saidLater(unsaid);if(text)later.add({kind:'note',text:'Also from that win: '+text})}
}
// Noted at once, said when there is room. Folded gems are worked out from the save, so news of them is only
// ever a difference.
function tellNews(rank){
 const list=takeNews(),now=gemsEarned(save),got=now-gemsHad-starGems;gemsHad=now;
 if(list.length)later.add({kind:'goals',list});
 if(rank)later.add(rank);
 if(got>0&&isOpen(save,'pets'))later.add({kind:'gems',n:got});
}
function tellEvent(){const over=weekOver();if(over)later.add({kind:'race',place:over.place,coins:over.coins});if(eventNote)later.add({kind:eventNote.startsWith('Clocked in')?'stamp':'note',text:eventNote});eventNote=''}
function confetti(){if(!bossMotion())return;for(let i=0;i<40;i++){let el=document.createElement('span');el.className='confetti';el.style.left=(Math.random()*100)+'vw';el.style.background=['#f0bc59','#e37e76','#71bc9e','#7ba7ce','#a884d4'][i%5];el.style.setProperty('--drift',(Math.random()*120-60)+'px');el.style.animationDelay=(Math.random()*.5)+'s';document.body.appendChild(el);setTimeout(()=>el.remove(),2600)}}
function renderCompanions(){$('main').innerHTML=staffRoom(save,creature,BOOST,save.equipped===0?dressedPip(save,creature):'',staffDoors(save,creature))}
function leaveRecords(){
 if(!cloudPanel)return;
 cloudPanel=false;reviewChoice='';cloud?.release()
}
function modal(markup,close=true,cls=''){
 payGuard.shown();
 dropAhead();
 // A question for a grown-up lies on top of the records and gives them back.
 if(!['sync-dialog','age-dialog'].includes(cls))leaveRecords();
 let m=$('modal');
 if(cls!=='brief-dialog'&&m.querySelector('.brief-dialog'))returnBrief=true;
 const fresh=m.hidden;if(fresh)holdFocus();$('app').inert=true;m.hidden=false;document.body.classList.add('covered');
 const told=m.querySelector('h2')?.textContent;
 m.innerHTML='<div class="dialog '+cls+(cls.includes('dk-dialog')?'':' sh-sheet'+(fresh?' sh-in':''))+'" role="dialog" aria-modal="true" aria-labelledby="modal-title">'+(close?'<button class="close" data-action="close" aria-label="Close">×</button>':'')+markup+'</div>';
 let heading=m.querySelector('h2');if(heading)heading.id='modal-title';
 // A long sheet leaves the page under it rolled down. The next one begins at its title; one that is only drawn again stays.
 if(heading?.textContent!==told)m.scrollTop=0;
 (m.querySelector('.loss .dk-go')||m.querySelector('button:not(.sc-row,.st-row),input'))?.focus({preventScroll:true});
}
function closeModal(){
 leaveRecords();
 let m=$('modal');m.hidden=true;m.innerHTML='';$('app').inert=false;document.body.classList.remove('covered');giveFocusBack();music.pause(false);returnBrief=backToResult=false;
}
function dismiss(){
 if($('modal').querySelector('[data-rest]'))return;
 // Away from the sum is back to where it was asked, never past it.
 {const back=$('modal').querySelector('[data-gate] [type=button]');if(back){back.click();return}}
 if($('modal').querySelector('.gr-end')){closeModal();return}
 if(door.dismiss())return;
 if(cards.close())return;
 if($('modal').querySelector('.brief-dialog')){startBoard();return}
 if($('modal').querySelector('[data-intro]')){introDone();return}
 if($('modal').querySelector('.wc')){worldDone();return}
 if($('modal').querySelector('[data-found]')){findDone();return}
 if(backToResult){backToResult=false;showResult();return}
 let back=returnBrief;closeModal();rush.resume(state());rescue.resume(state());if(back)showGoals(!state().introduced);else if(tab==='play')coach(state());
}
function showResult(){
 const s=state(),trial=save.mode==='trial',day=save.mode==='challenge',replay=save.mode==='replay',win=s.status==='won',campaign=!trial&&!day&&!replay;
 if(s.status==='playing')return;
 toasts.hold();
 if(s.weekEvent){modal(closeDoors(save,weekResult(save,s,creature)),true,'rival-dialog');return}
 if(s.benefitDemo){modal(demoReceipt(s),true,'reward-dialog');return}
 if(s.rival){modal(closeDoors(save,rivalResult(save,s,creature)),true,'rival-dialog');return}
 if(s.testId){rateTrial(s);return}
 if(day&&versus&&isFile(s,s.day)&&readPass(versus).day===s.day){modal(passResult(save,s,creature,versus),false,'dk-dialog sheet');$('modal').querySelector('.dk-go').focus({preventScroll:true});return}
 if(day&&win&&isFile(s,s.day)){modal(fileWin(save,s,mateArt(mateOf(s)),scoreSlip({...s,personalBest:s.personalBest&&!s.reward})),false,'dk-dialog sheet');$('modal').querySelector('.win .dk-go')?.insertAdjacentHTML('beforebegin',passButton(passFor(save,s)));if(bossMotion()&&s.reward)countUp($('modal').querySelector('[data-count]'));return}
 if(s.made){maker.go('result',s);return}
 if(s.pass){modal(passResult(save,s,creature),false,'dk-dialog sheet');$('modal').querySelector('.dk-go').focus({preventScroll:true});return}
 if(s.payday){modal(paydayReceipt(save,s,onPath(s)?stopName(nextStop(save)):''),true,'counter-dialog');return}
 if(s.bonus){bonusResult(s);return}
 if(s.shift){shiftResult(s);return}
 if(s.lesson){lessonResult(s);return}
 if(s.combinationDemo){
  const {name,pieces,seals}=s.demonstrated;
  modal('<div class="mix-demo"><span class="eyebrow">Combination complete</span><h2>'+name+'</h2>'+gem(1,s.pair[0])+' + '+gem(2,s.pair[1])+
    '<p>'+combinationRule(s.pair)+'</p><div class="result-summary"><div><b>'+pieces+'</b><small>Pieces</small></div><div><b>'+seals+' / 3</b><small>Foil seals</small></div><div><b>'+s.combo+'×</b><small>Cascade</small></div></div>'+
    '<button class="primary" data-action="pairs">Try another pair</button>'+pair(plain('retry','Replay this pair'),plain('map','Map'))+'</div>');
  return;
 }
 const stars=win?starsFor(s):0,page=Math.floor((s.level-1)/10),finale=campaign&&s.level===CAMPAIGN_LENGTH&&win,closed=campaign&&s.boss!==null&&s.first,tale=win&&!trial&&!day?tellWin(save,s):null;
 if(tale&&starGems)tale.loot.unshift(starChip(starGems));
 // A closed case has news of its own, so a page of the weekly story stays unread for later.
 // And so it does when the sheet has no room for it. That is settled at the end of this turn.
 if(tale?.page>=0&&!closed)queueMicrotask(()=>{if(pageSaid($('modal')))readPage(save,tale.page)});
 const hire=s.unlocked!==undefined&&isOpen(save,'staff')?COMP[s.unlocked]:null;
 const earned=tale?tale.coins:(s.reward||0)+30*(s.medals?.length||0),mate=tale?.who==='R'||tale?.boss!=null?creature(tale.boss??24):mateArt(tale?.who==='P'?0:mateOf(s));
 const map=day?{action:'map',label:'Home'}:trial||replay?{action:'resume',label:'Journey'}:{action:'map',label:'Map'};
 if(!win){
  const glum=glumMate(mateOf(s),creature,{dress:draw=>dressedPip(save,draw),name:bossName(mateOf(s))}),sad=onStage?.s===s;onStage=null;
  const taunt=s.boss==null?null:lossTalk(s),help=lossOffers(save,s),gift=assistance(save,s);
  modal(lossSheet({title:'Out of moves'+(campaign||replay?toughStamp(s.level,true):''),left:describeGoals(s).filter(g=>remaining(g)>0).map(g=>({art:goalArt(s,g),n:remaining(g),label:g.kind==='boss'?'HP':counted(g.label,remaining(g))})),mate:sceneOf(s)?bossFigure(24,'smug','portrait'):taunt?bossFigure(bossFor(s).sprite,taunt.mood,'portrait'):glum,
   line:lossWords(save,s,loseLine(sceneOf(s),save.benefits?.help?.level===s.level?save.benefits.help.losses:1)||taunt?.line),streak:streakNote(save,s),notes:caseLine(save,s,'short'),offers:help.front,gift:gift?{text:gift,art:dressedPip(save,creature)}:null,
   more:trial?{label:'Keep going: +5 moves · Free'}:day||help.price===null?null:{label:(help.again?'':'Keep going: ')+'+5 moves · '+help.price+'&nbsp;coins',again:help.again},map,
   aside:trial||day?null:help.later?{label:'More help',action:'more-help'}:bring.row(s)?{label:'Bring along',action:'bring'}:null,again:replays.button(save.mode,s)}),false,'dk-dialog sheet');
  // The boss has the word after a lost boss level. Otherwise the coworker looks over the edge of the sheet.
  if(!taunt&&!sceneOf(s))queueMicrotask(()=>stageLoss($('modal'),{art:glum,fresh:sad,moving:bossMotion()}));replays.ahead(save.mode,s);
  return;
 }
 if(campaign&&s.boss!==null){
  const boss=bossFor(s),chapter=page+1;
  modal(bossWin({boss:{art:bossFigure(boss.sprite,'defeated')},stars,coin:earned,line:finale?s.level===5000?'Last stop!':s.level===6000?'The river is home!':'Delivered!':s.level===2000&&s.first?'Leave approved!':hire?rankFace(save,s.unlocked,bossFigure(s.unlocked,'happy','portrait'))+(save.companions[s.unlocked]>1?rankLine(save,s.unlocked):hire.name+' is hired!'):s.unlocked!==undefined?bossFigure(s.unlocked,'happy','portrait')+COMP[s.unlocked].name+' is hired! '+firstDayNote(save):'World '+chapter+' is complete!',
   story:s.first?'':tale.line,score:'<div class="sc-beside">'+(s.first?winRow(save):scoreSlip(s))+'</div>',loot:tale.loot,
   // The world's own page comes next, and Payday starts from there. Nothing here needs choosing.
   payday:null,stamp:null,
   main:{action:'next',label:worldDue(save)>=0?'See the picture':stopName(nextStop(save))},map:{action:'map',label:'Map'},room:worldStyle(page),after:sceneOf(s)?epilogue(sceneOf(s)):''}),false,'dk-dialog full');cocoa.result($('modal'),s);if(calm(save,s))oneRow($('modal'));roomOnWin($('modal'));replays.picture($('modal'),save.mode,s);
  return;
 }
 // A side stage that comes next can be passed by right here.
 if(campaign&&nextStop(save).kind!=='level')Object.assign(map,{action:'path-later',label:'Skip'});
 const again=day||s.lab||replay;
 modal(winSheet({title:trial?'Practice, filed.':day?'Hot off the press!':replay&&s.personalBest?'New best!':'Level '+s.level+', filed.',stars,coin:earned,mate,line:tale?tale.line:trial?'Practice complete. Your journey is saved.':'The very last Case of the Day is solved. Today’s File takes over from here.',loot:tale?tale.loot:[],notes:campaign&&s.first?winRow(save):replay&&s.personalBest?'':scoreSlip(s),
  main:replays.onward(s)||{action:again?'retry':'next',label:again?'Play again':s.custom?'Another seed':campaign?stopName(nextStop(save)):'Level '+(s.level+1)},map,picture:campaign&&s.first?picture(save,s):''}),false,'dk-dialog sheet');
 $('modal').querySelector('.win .dk-go')?.insertAdjacentHTML('beforebegin',passButton(passFor(save,s)));if(campaign)cocoa.result($('modal'),s);if(campaign&&calm(save,s))oneRow($('modal'));
 replays.picture($('modal'),save.mode,s);
 if(campaign||replay){
  heartOnWin($('modal'),save,s.level);const told=moreOnWin($('modal'),save,s.level),room=roomOnWin($('modal'),scoreSlip(s));
  if(told){if(!room.stars)delete save.seen[LINE];persist()}
 }
 if(bossMotion()&&earned)countUp($('modal').querySelector('[data-count]'));
 if(!trial)curtain(tale?.who||tale?.boss!=null);
}
// The player's own coworker comes up on a stick behind the sheet. Once everything on the sheet has its place.
let onStage=null;
function curtain(guest){
 const s=state(),now=onStage?.s===s?onStage:{losses:0},fresh=!!now.s;onStage=null;holdSum($('modal'));
 queueMicrotask(()=>stageWin($('modal'),{art:mateArt(mateOf(s)),own:!guest,fresh,moving:bossMotion(),
  say:fresh?winCall({first:s.first,losses:now.losses,row:inARow(save),spare:leftOver(s),bought:s.boughtMoves,best:s.personalBest,replay:save.mode!=='journey'}):''}));
}
// Everyday and boss results have their own paper confetti.
const deskResult=s=>!s.made&&!s.rival&&!s.testId&&!s.payday&&!s.bonus&&!s.shift&&!s.lesson&&!s.combinationDemo&&!s.weekEvent&&!s.benefitDemo;
function openJump(){
 modal('<h2>Practice</h2><p>Play any level. Tools are free here and your own level stays saved.</p><label for="levelinput">Level number</label><input id="levelinput" type="number" min="1" max="100000000" inputmode="numeric" value="'+(state()?.level||save.highest)+'"><div class="quicklevels">'+[35,300,1000,2001,2251,2501,2751,3000].map(n=>'<button data-action="quicklevel" data-level="'+n+'">'+n+'</button>').join('')+'</div><button class="primary" data-action="start-test">Practice level</button>'+pair(plain('testroom','Test room'),plain('lab','Mix powers'),plain('boardlab','Board studio'),plain('map','Map')))
}
function pairGuide(){
 const ids=Object.keys(POWER_RULES);
 const column=(k,label,p)=>'<label>'+label+'<select id="'+k+'">'+ids.map(id=>'<option value="'+id+'" '+(p===id?'selected':'')+'>'+POWERS[id]+(id==='row'?' →':id==='col'?' ↑':'')+'</option>').join('')+'</select></label>';
 modal('<h2>Mix powers</h2><p>Pick two. Then swipe them together on the practice board.</p><div id="blend"></div><div class="select-pair">'+column('powerA','First','plane')+column('powerB','Second','row')+'</div><button class="primary" data-action="custom-pair">Try this pair</button><button class="secondary" data-action="train">Training</button>');
 const update=()=>{const a=$('powerA').value,b=$('powerB').value;$('blend').innerHTML=gem(0,a)+' + '+gem(1,b)};
 for(const id of ['powerA','powerB'])$(id).onchange=update; update()
}

function shapeMini(shape){return '<span class="shape-mini" style="grid-template-columns:repeat('+shape.n+',1fr)" aria-label="'+shape.name+'">'+shape.mask.map(x=>'<i class="'+(x?'active':'')+'"></i>').join('')+'</span>'}
function startCustom(){let recipe=RECIPE_BY_ID[labRecipe]||RECIPES[0],shape=SHAPE_BY_ID[labShape]||SHAPES[0];begin(27,'trial',labSeed,{recipe:recipe.id,shape:shape.id,boss:false})}
function renderBoardLab(){
 const recipe=RECIPE_BY_ID[labRecipe],shape=SHAPE_BY_ID[labShape],spaces=x=>x.n+'×'+x.n+' · '+x.mask.filter(Boolean).length+' spaces';
 $('main').innerHTML='<section class="sh-page">'+pageHead('Board studio')+
 '<article class="sh-card sh-studio"><div class="sh-cut">'+shapeMini(shape)+'<small>'+spaces(shape)+'</small></div><div class="sh-fields"><label>Scenario<select id="labRecipe">'+RECIPES.map(r=>'<option value="'+r.id+'" '+(r.id===labRecipe?'selected':'')+'>'+r.name+'</option>').join('')+'</select></label><label>Board shape<select id="labShape">'+SHAPES.map(x=>'<option value="'+x.id+'" '+(x.id===labShape?'selected':'')+'>'+x.name+' ('+x.n+'×'+x.n+')</option>').join('')+'</select></label><label>Seed<input id="labSeed" type="number" min="0" max="9999" value="'+labSeed+'"></label></div><p>'+recipe.description+'</p><button class="tb-go" data-action="start-custom">Play this board</button></article>'+
 '<div class="sh-tabs">'+[['scenarios','Scenarios',RECIPES.length],['shapes','Shapes',SHAPES.length],['obstacles','Obstacles',Object.keys(OBSTACLES).length]].map(([k,name,n])=>'<button data-action="lab-view" data-view="'+k+'" aria-pressed="'+(labView===k)+'">'+name+' <small>'+n+'</small></button>').join('')+'</div>'+
 (labView==='scenarios'?'<div class="sh-list">'+RECIPES.map(r=>'<button class="sh-card" data-action="test-recipe" data-recipe="'+r.id+'">'+shapeMini(SHAPE_BY_ID[r.shapes[0]])+'<span><b>'+r.name+'</b><small>'+r.description+'</small></span><em>Play</em></button>').join('')+'</div>':
 labView==='shapes'?'<div class="sh-shapes">'+SHAPES.map(x=>'<button class="sh-card" data-action="test-shape" data-shape="'+x.id+'">'+shapeMini(x)+'<b>'+x.name+'</b><small>'+x.n+'×'+x.n+'</small></button>').join('')+'</div>':
 '<div class="sh-list">'+Object.entries(OBSTACLES).map(([id,o])=>'<article class="sh-card">'+guideIcon(id,o)+'<span><b>'+o.name+'</b><small>'+o.rule+' '+o.hp+' '+(o.hp===1?'layer':'layers')+'. '+(o.solid?'Blocks the space.':'Sits on a tile.')+'</small></span></article>').join('')+'</div>')+
 plain('resume','Return to my case')+'</section>';
 $('labRecipe').addEventListener('change',e=>{labRecipe=e.target.value;labShape=RECIPE_BY_ID[labRecipe].shapes[0];renderBoardLab()});
 $('labShape').addEventListener('change',e=>{labShape=e.target.value;renderBoardLab()});
 $('labSeed').addEventListener('input',e=>{labSeed=Math.max(0,Math.min(9999,Math.floor(Number(e.target.value)||0)))});
}

function openRules(all=false){
 let s=state(),types=all?Object.keys(OBSTACLES):[...new Set(s.obstacles.filter(Boolean).map(o=>o.type))],feature=s.boss!==null?'Clear pieces to deal damage. Power-ups and tools hit harder. '+attackText(s):RECIPE_BY_ID[s.recipe]?.description||'Match elements and use tools to clear the field.';
 modal('<h2><small>Field guide</small>'+(all?'All obstacles':terrainName(s))+'</h2><p>'+feature+'</p>'+matchGuide()+(s.gravity?.rotates?'<p>Gravity '+GRAVITY_ICON[s.gravity.dir]+' rotates every third move.</p>':'')+(s.seams?.length?'<p>Stitched edges block swaps across them until a match hits either side.</p>':'')+(s.portals?.length?'<p>Paired foldgates transfer pieces when the outlet space is empty.</p>':'')+(s.current?.length?'<p>The linked strip shifts one position after every move.</p>':'')+(s.exits?.length?'<p>Guide mail parcels to the marked exit by clearing the spaces below.</p>':'')+(types.length?'<div class="rules-grid">'+types.map(id=>{let o=OBSTACLES[id];return '<div class="rule-row">'+guideIcon(id,o)+'<span><strong>'+o.name+'</strong><small>'+o.rule+'</small></span></div>'}).join('')+'</div>':'')+'<button class="secondary" data-action="boardlab">Explore board studio</button><button class="primary sh-stick" data-action="close">Done</button>');
}
// In the middle of a level the tools come to the board. Everywhere else the shop is a page.
function openShop(purchase=null){
 if(tab==='play'&&state().status==='playing'){modal(shopContent(save,BOOST,icon,purchase),true,'counter-dialog');return}
 shelfView='';navigate('window')
}
function openWare(kind,id){
 const card=kind==='tower'?towerCard(save):wareCard(save,kind,id,creature);if(!card)return;
 modal(card,true,'ware-dialog');playPreviews($('modal'),save.settings.motion)
}
// Draw the page again in the same place, under any card that is open.
function redrawShop(){const y=scrollY;render();window.scrollTo(0,y)}
function matchGuide(){
 return '<p>Match three or more neighbors. Press and hold any tile to inspect it. Tap a power or swipe two together.</p>'+card('socket')+card('folds')+machines.map(k=>card(k)).join('')+pair(plain('pairs','Mix powers'),plain('train','Training'));
}

function help(){modal('<h2>How to play</h2><p><b>Finish every goal before you run out of moves.</b> Save 10% of your starting moves for two stars, or 25% for three. Spare moves also set off powers for bonus points, and each one pays a coin the first time you win a level.</p>'+matchGuide()+'<p>Tools cost no moves. Shuffle is free once per regular board, after any guided opening. Tap your goals to check progress. On a keyboard, hold Shift and press an arrow to swap the focused piece.</p><button class="primary sh-stick" data-action="close">Done</button>')}
function soundButton(){
 const s=save.settings,muted=s.muted||(!(s.music&&s.musicVolume)&&!(s.sound&&s.soundVolume));
 const b=document.querySelector('.quick-audio');if(!b)return;
 b.innerHTML='<span class="speaker '+(muted?'quiet':'')+'" aria-hidden="true"><i></i></span>';
 b.title=muted?'Unmute audio':'Mute audio';b.setAttribute('aria-label',b.title);
}
function setAppearance(){
 document.documentElement.dataset.paper=paperOf(save);setEffect(using(save,'effect'));
 const theme=save.settings.theme==='light'?'light':'dark';
 document.documentElement.dataset.theme=theme;
 document.querySelector('meta[name="theme-color"]').content=theme==='dark'?'#231f21':'#254c47';
 document.documentElement.classList.toggle('still',!save.settings.motion);
 document.documentElement.classList.toggle('large',save.settings.large===true);
 soundButton();
}
function setMuted(){
 let p=save.settings,allOff=!(p.music&&p.musicVolume)&&!(p.sound&&p.soundVolume);
 if(allOff){p.music=p.sound=true;p.musicVolume=p.musicVolume||40;p.soundVolume=p.soundVolume||72;p.muted=false}
 else p.muted=!p.muted;
 persist();music.unlock();soundButton();if(!p.muted)sound('ui');
}
function askReset(){modal('<h2>Start over?</h2><p><b>This clears level '+save.highest+' and '+save.coins+' coins.</b> Your current save will move to Recovery. Your new game will start at level 1.</p><button class="secondary" data-action="close">Cancel</button><button class="dangerbtn" data-action="reset">Reset everything</button>');}
function toggle(name,key,value){
 return '<button class="toggle" role="switch" aria-label="'+name+'" aria-checked="'+value+'" data-action="'+key+'">'+(value?'On':'Off')+'</button>';
}
function audioControls(name,key){
 const volume=key+'Volume',v=save.settings[volume];
 return '<div class="mixer"><div class="mix-top"><label for="mix-'+key+'">'+name+'</label>'+toggle(name,key,save.settings[key])+'</div><div class="mix-track"><input id="mix-'+key+'" type="range" aria-label="'+name+' volume" min="0" max="100" step="1" value="'+v+'" data-volume="'+key+'"><output id="out-'+key+'" for="mix-'+key+'">'+v+'%</output></div>'+soundPicker(key,save.settings)+'</div>';
}
function settings(focus=null){
 const p=save.settings;
 modal('<h2>Settings</h2><section class="settings-panel sh-box">'+(p.muted?'<button class="secondary" data-action="unmute">Unmute all audio</button>':'')+audioControls('Music','music')+audioControls('Sound effects','sound')+'<div class="setting"><span>Dark mode</span>'+toggle('Dark mode','theme',p.theme==='dark')+'</div><div class="setting"><span>Large pieces and text<small>Bigger board and words. Small phones tuck the tools away.</small></span>'+toggle('Large pieces and text','large',p.large===true)+'</div><div class="setting"><span>Animations</span>'+toggle('Animations','motion',p.motion)+'</div>'+shakeRow(p)+(save.highest>35?clockRow(!bossMotion(),toggle):'')+'<div class="setting"><span>Move hints</span>'+toggle('Move hints','hints',p.hints!==false)+'</div><div class="setting"><span>First-time tips</span>'+toggle('First-time tips','training',p.training!==false)+'</div><div class="setting"><span>Haptics</span>'+toggle('Haptics','haptic',p.haptic!==false)+'</div>'+(save.highest>=4?'<div class="setting pc-help"><span>Pip’s help<small>Free extra moves after two losses on a level. <button data-action="eb-open" data-view="assist" data-demo="0">How it works</button></small></span>'+toggle('Pip’s help','pip-help',save.benefits.help.enabled)+'</div>':'')+(stats&&age.mayCount()?'<div class="setting"><span>Share anonymous totals<small>Adds level results, features you open and roughly when you started to shared counts. No name or ID.</small></span>'+toggle('Share anonymous totals','stats',stats.on)+'</div>':'')+'</section><button class="secondary" data-action="saves">Save, recovery &amp; offline play</button><button class="secondary" data-action="gr-open">Grown-ups’ corner</button>'+syncButton()+who.row()+(pages?pages.row():'')+'<button class="secondary" data-action="age" data-id="about">Age and privacy</button>'+pageLinks+installLink()+'<h3 class="pc-learn">Learn and practice</h3>'+pair(plain('help','How to play'),plain('train','Training'),plain('jump','Practice'))+'<button class="text-btn reset-link" data-action="reset-confirm">Reset progress</button><p class="version"><b>Version '+VERSION+'</b>'+(unsaved?'Saving unavailable':'Saved on this browser')+'</p><div id="updateRow">'+settingsRow(updates.ready)+'</div><button class="primary sh-stick" data-action="close">Done</button>',true,'settings-dialog');
 if(focus)$('modal').querySelector('[data-action="'+focus+'"]')?.focus({preventScroll:true});
}
document.addEventListener('input',e=>{
 const k=e.target.dataset.volume;if(!['sound','music'].includes(k))return;
 let p=save.settings,v=Number(e.target.value);
 p[k+'Volume']=v;
 if(v>0){p[k]=true;p.muted=false}
 const toggle=$('modal').querySelector('[data-action="'+k+'"]');
 toggle.setAttribute('aria-checked',String(p[k]));toggle.textContent=p[k]?'On':'Off';
 if(!p.muted)$('modal').querySelector('[data-action="unmute"]')?.remove();
 $('out-'+k).value=v+'%';persist();music.unlock();soundButton();
});
document.addEventListener('change',e=>{if(e.target.dataset.volume==='sound')sound('match')});
function takeHint(){if(busy||state().status!=='playing')return;booster=null;selected=null;let s=state();let hint=nextIdea(s)||legalMoves(s)[0];if(hint){hints=[hint.a,hint.b];renderBoard(s);let cell=$('board').children[hint.a];if(hint.a!==hint.b){cell.classList.add('teacher');cell.dataset.arrow=hint.b-hint.a===1?'→':'↓'}updateBoost();toast(hint.a===hint.b?'Tap this power to set it off.':'Try swapping the outlined pieces.')}else toast('No legal move found.')}
function pauseSheet(kicker,title,text,...rest){
 return '<h2><small>'+kicker+'</small>'+title+'</h2>'+(text?'<p>'+text+'</p>':'')+'<button class="primary" data-action="close">Resume</button>'+pair(...rest)
}
function openPause(){music.pause(true);
 if(isRescue(state())){modal(pauseSheet('Rescue',rescueScene(state().bonus).name,roomLeft(state())+' to clear. Everything waits.',plain('retry','Restart'),plain('settings','Settings'),plain('map','Save and leave')));return}
 if(isRush(state())){modal(pauseSheet('Rush Hour',rushInfo(state().bonus).name,state().goals[0].done+' pieces cleared. Everything waits.',plain('retry','Restart'),plain('settings','Settings'),plain('map','Save and leave')));return}
 if(state().weekEvent||state().benefitDemo){
  const b=state();
  modal(pauseSheet(b.weekEvent?'Events':'Practice',b.weekName||'Practice board',b.weekEvent?weekAnnouncement(b):'Practice leaves your own level alone.',plain('retry','Restart'),plain('settings','Settings'),plain('eb-back',b.weekEvent?'Leave this round':'Leave practice')));
  return
 }
 if(state().rival){
  const b=state();
  modal(pauseSheet(b.practiceRival?'Practice race':'Redline’s race',rivalInfo(b.rival).name,rivalAnnouncement(b),plain('retry','Restart'),plain('settings','Settings'),plain('events','Events')));
  return
 }
 if(state().payday&&!state().testId){modal(pauseSheet('Payday',state().loot+' coins collected','Your moves are saved. Finish this room to bank the coins.',plain('settings','Settings'),plain('map','Save and leave')));return}
 modal(pauseSheet(save.mode==='challenge'?isFile(state(),state().day)?fileName(state().day):'Daily edition':state().made?state().madeName:state().pass?passTitle(state()):levelTitle(state()),'Take a breath','',plain('retry',state().fromGame?'Start again':'Restart level'),plain('settings','Settings'),plain('rules','Field guide'),plain('board-list','What’s on this board'),plain('look','Look at a piece'),...(restricted()||save.mode!=='trial'&&(state().level<5||!isOpen(save,'tools'))?[]:[plain('shop','Supply shop')]),leaveButton(state())));$('modal').querySelector('.primary')?.insertAdjacentHTML('afterend',replays.pause(state()))}
function leaveButton(s){
 const [action,label]=s.made==='own'?['maker-table','Drafting table']:s.pass?['map','Home']:s.testId?['testroom','All tests']:s.bonus?['map','Map']:s.shift?['events','Events']:s.lesson?['train','Training']:save.mode==='challenge'?['map','Home']:save.mode==='trial'?['jump','Choose another level']:['map','Home'];
 return plain(action,label);
}
document.addEventListener('click',e=>{if(cards.tap(e))return;let b=e.target.closest('[data-action]');if(!b||b.disabled)return;let a=b.dataset.action;if(busy&&!['close','mute'].includes(a)){if(afterMove.ask(a))b.classList.add('on');return}
 if(payGuard.holds(a))return;
 if(!['sound','music','mute','unmute','start-board','sound-pick'].includes(a))sound('ui');
 if(booster==='book'&&!['rate','book-fold','pick-fold','settings','mute','close','hints','theme','motion','music','sound','unmute','sound-pick'].includes(a)&&tab==='play'){booster=null;selected=null;renderBoard(state());updateBoost();coach(state())}
 if(retired(save,b.dataset)){navigate('events');return}
 if(cocoa.act(a)||bring.act(a,b.dataset)||pages?.act(a,b.dataset)||who.act(a,b.dataset)||corner.act(a,b.dataset)||cards.act(a,b.dataset,b))return;
 const closed=closedFeature(save,b.dataset);
 if(closed){modal(laterCard(save,closed,creature,worldStyle(regionNum(save.highest)-1)),false,'dk-dialog');return}
 if(replays.act(a,b.dataset))return;
 daybook?.tap(b.dataset,save.highest>1);
 if(a==='benefits'||a.startsWith('eb-')||a.startsWith('week-')||a.startsWith('staff-')||a.startsWith('install'))return benefitAction(b.dataset);
 if(a==='cloud')return openCloud();
 if(a.startsWith('cloud-'))return cloudAction(a,b);
 switch(a){
  case 'events':navigate('events');break;
  case 'punch':navigate('today');break;
  case 'season':{const i=+b.dataset.id,sheet=seasonSheet(save,i,creature);readSeason(save,i);redrawShop();modal(sheet,true,'se-dialog');sound('turn');break}
  case 'game':if(Object.hasOwn(GAMES,b.dataset.id)){gameId=b.dataset.id;navigate('game')}break;
  case 'showtime':case 'turn-sample':
   theaterId=a==='showtime'?0:Number(b.dataset.id);navigate('showtime');sound('turn');break;
  case 'theater':{
   const n=playStage(b);
   if(n&&tab==='storybook'&&!sampleBook&&save.stars[n*10]&&!save.extras.found[n]){
    save.extras.found[n]=true;noteFinds();persist();toast(Object.keys(save.extras.found).length===1&&isOpen(save,'mail')?'Pip found! A letter arrived in Night Mail.':'Pip found · World '+n);findSoon('pips-'+n);
   }
   sound(n?'gift':'turn');if(n)buzz(16);break
  }
  case 'mail':case 'mail-demo':mailDemo=a==='mail-demo';navigate('mail');break;
  case 'letter':if(tab==='mail')showLetter(+b.dataset.id);break;
  case 'stamp-letter':{
   const id=+b.dataset.id;
   if(tab==='mail'&&!mailDemo&&stampSecret(save,id)){
    noteFinds();persist();buzz(20);render();closeModal();
    if(!offerFind(()=>showLetter(id),save.rewards?.waiting?.includes('letters-'+id)?'letters-'+id:null)){sound('gift');showLetter(id)}
   }
   break
  }
  case 'prints':case 'sample-prints':
   if(a==='prints'&&isOpen(save,'gold')){openSet({r:'races',h:'letters',e:'badges'}[b.dataset.id]||'races');break}
   printSet=['r','h','e'].includes(b.dataset.id)?b.dataset.id:'r';printDemo=a==='sample-prints';navigate('prints');break;
  case 'print-filter':if(tab==='prints'){printSet=b.dataset.id;navigate('prints')}break;
  case 'print-view':if(printIds.includes(b.dataset.id))modal(printDetails(save,b.dataset.id,creature,tab==='prints'&&printDemo),true,'print-dialog');break;
  case 'shine':b.classList.toggle('shine');sound('unfold');break;
  case 'print-pin':if(!(tab==='prints'&&printDemo)&&pinPrint(save,b.dataset.id)){persist();headHome();toast(save.extras.display?'Pinned on the map.':'Pin removed.')}break;
  case 'studio':showOffice(/^[0-5]$/.test(b.dataset.id)?{floor:+b.dataset.id}:{});break;
  case 'rivals':navigate('rivals');break;
  case 'quick-race':launchRival(1,true);break;
  case 'rival':launchRival(+b.dataset.id,b.dataset.practice==='1');break;
  case 'resume-rival':if(save.trial?.rival&&save.trial.status==='playing'){save.mode='trial';openBoard()}break;
  case 'testroom':openRoom();break;
  case 'roadmap':modal(planView(concepts));break;
  case 'coaching':coaching=!coaching;b.textContent='Show hints · '+(coaching?'On':'Off');b.setAttribute('aria-pressed',coaching);break;
  case 'group':group=b.dataset.id;document.querySelectorAll('.groups button').forEach(el=>el.setAttribute('aria-pressed',el===b));drawRows();break;
  case 'trial':launchTest(b.dataset.id);break;
  case 'rate':rateTrial(state());break;
  case 'mark':markTest(b);break;
  case 'report':downloadNotes();break;
  case 'next-test':nextTest();break;
  case 'chapters':browseChapters(mapPage);break;
  case 'journal':browseChapters();break;
  case 'back-issues':navigate('issues');break;
  case 'storybook':navigate('storybook');break;
  case 'read-new':{
   const id=+b.dataset.page;
   browseChapters(id);
   const reveal=$('leaf-'+id)?.querySelector('.pt-stage')||$('leaf-'+id)?.querySelector('.letterpress > :last-child');
   if(reveal){reveal.scrollIntoView({block:'center'});reveal.classList.add('new-ink')}
   break
  }
  case 'shelf':modal(shelf(save));break;
  case 'open-volume':openVolume(+b.dataset.id);break;
  case 'book-demo':browseChapters(0,true);break;
  case 'book-start':openVolume(0);break;
  case 'bookmark':{
   const id=latestLeaf(bookSave());
   if(!$('leaf-'+id))openVolume(Math.floor(id/5));
   $('leaf-'+id)?.scrollIntoView({behavior:save.settings.motion?'smooth':'instant'});break
  }
  case 'streak':aboutStreak();break;
  case 'paydays':openPaydays();break;
  case 'payday':launchPayday(+b.dataset.id);break;
  case 'try-payday':launchTest('payday');break;
  case 'shuffle':askShuffle();break;
  case 'do-shuffle':doShuffle();break;
  case 'album':volume=Math.floor((save.highest-1)/50);navigate('album');break;
  case 'collection':navigate('collection');break;
  case 'set':{
   const found=$('modal').querySelector('[data-found]');if(found){afterFind=null;dropFind(save,found.dataset.found)}
   openSet(b.dataset.id);break
  }
  case 'item':{
   const to=itemTarget(save,b.dataset.id);if(!to)break;
   if(to.print)modal(printDetails(save,to.print,creature),true,'print-dialog');else modal(itemCard(save,b.dataset.id,creature),true,'item-dialog');break
  }
  case 'claim-set':{const won=claimSet(save,b.dataset.id);if(won){persist();render();sound('gift');buzz(20);toast('Set finished · +'+won)}break}
  case 'found-done':findDone(b.dataset.id);break;
  case 'found-talk':{const scene=sceneById(b.dataset.id),key=$('modal').querySelector('[data-found]')?.dataset.found;if(!scene||!key)break;markScene(save,scene.id);persist();modal(talkCard(scene,{art:{pip:dressedPip(save,creature),redline:bossFigure(24,'smug','portrait')},key,set:b.dataset.set}),false,'dk-dialog');playScene($('modal'));break}
  case 'window':shelfView=b.dataset.id||'papers';visit(save,shelfView);navigate('window');break;
  case 'ware':openWare(b.dataset.kind,b.dataset.id);break;
  case 'tower':openWare('tower');break;
  case 'buy-ware':case 'use-ware':{
   const {kind,id}=b.dataset,bought=a==='buy-ware',x=findGood(kind,id);
   if(bought&&!buy(save,kind,id))break;
   const ok=kind==='outfit'?wear(save,x?.look||0):kind==='upgrade'||use(save,kind,id);
   if(!ok)break;
   const note=bought?id==='vending'&&vend(save)||thanks(kind,x):'';
   persist();closeModal();redrawShop();sound(bought?'win':'unfold');buzz(15);if(note)toast(note);break
  }
  case 'try-show':celebrate(b.dataset.id);if(!save.settings.motion)toast('Turn motion on in Settings to see it move.');break;
  case 'save-for':if(saveFor(save,b.dataset.kind,b.dataset.id)){persist();redrawShop();openWare(b.dataset.kind,b.dataset.id)}break;
  case 'add-floor':if(addFloor(save)){persist();redrawShop();openWare('tower');sound('win');buzz(15)}break;
  case 'buy-helper':if(buyHelper(save,b.dataset.id)){persist();redrawShop();sound('buy');buzz(15)}break;
  case 'buy-kit':if(buyKit(save)){persist();redrawShop();sound('buy');buzz(15);toast('+1 Scissors, Crosscut and Confetti')}break;
  case 'save-streak':if(rescueStreak(save,state())){persist();showResult();sound('win');buzz(20);toast(inARow(save)>=SHOWN?'Saved! '+inARow(save)+' in a row and counting.':'Saved! Your tiles stay lit.')}break;
  case 'more-moves':{
   const s=state(),price=offersMoves(save,s);if(price===null)break;
   modal('<h2>'+MOVE_PACK+' more moves?</h2><p>'+price+' coins. You have '+local(save.coins)+'.</p><p>Stars and spare-move points count only your own moves.</p><button class="primary" data-action="buy-moves">Add '+MOVE_PACK+' moves</button><button class="secondary" data-action="close">Not now</button>');break
  }
  case 'buy-moves':{const was=JSON.parse(JSON.stringify(state()));if(buyMoves(save,state())){replays.note(save.mode,was,state(),{k:'more'});persist();closeModal();render();sound('buy');buzz(15);toast('+'+MOVE_PACK+' moves')}break}
  case 'volume':volume=+b.dataset.id;navigate('album');break;
  case 'stamp':modal(stampDetail(save,+b.dataset.id));break;
  case 'pin':delete save.extras.display;save.pin=save.pin===+b.dataset.id?0:+b.dataset.id;persist();headHome();toast(save.pin?'Stamp pinned on the map.':'Pin removed.');break;
  case 'redline-file':modal(redlineFile(save,()=>bossFigure(24,'smug','portrait')),true,'rs-file');break;
  case 'rival-practice':begin(+b.dataset.id,'trial');break;
  case 'bonus':playBonus(+b.dataset.id,false);break;
  case 'stamp-practice':playBonus(+b.dataset.id,true);break;
  case 'things':case 'pictures':case 'scrapbook':navigate(a);break;
  case 'favorite':{const l=+b.dataset.level,did=toggleFavorite(save,l);if(did==='full')toast('Your scrapbook is full at '+BOOK_MOST+'. Take one out first.');else if(did){persist();paintHearts(document,l,did==='on');buzz(15)}break}
  case 'hq':showOffice();break;
  case 'ft-floors':modal(floorsCard(save),true,'ft-dialog');break;
  case 'ft-goto':closeModal();showOffice({floor:+b.dataset.id});break;
  case 'ft-floor':case 'ft-spot':case 'ft-pick':case 'ft-before':case 'ft-fit':officeTap(b.dataset.action==='ft-fit'||b.dataset.id?{action:a,id:b.dataset.id}:{action:a});break;
  case 'ft-world':seeSpot(+b.dataset.id);break;
  case 'ft-later':offerWorld(null,true);break;
  case 'inspect-room':modal(hotspot(save,officeFloor(),+b.dataset.id),true,'dk-dialog find-dialog');break;
  case 'find':{
   const n=+b.dataset.id,floor=officeFloor(),key=floor+'-'+n,wait='lost-'+(floor*3+n);
   if(findReady(save,floor,n)){save.coins+=15;save.finds[key]=true;noteFinds();persist();closeModal();render();if(!offerFind(()=>{},save.rewards?.waiting?.includes(wait)?wait:null,'+15 coins')){sound('gift');toast('+15 coins')}}
   break
  }
  case 'shifts':navigate('shifts');break;
  case 'shift':launchShift(b.dataset.id);break;
  case 'new-shift':modal('<h2>Restart this shift?</h2><p>Your best record stays. This run will start from the beginning.</p><button class="primary" data-action="shift-reset" data-id="'+b.dataset.id+'">Start again</button><button class="secondary" data-action="close">Cancel</button>');break;
  case 'shift-reset':launchShift(b.dataset.id,'new');break;
  case 'train':course=b.dataset.id||'lessons';navigate('train');break;
  case 'lesson':startLesson(b.dataset.id);break;
  case 'test-fold':beginLab(['plane','row'],b.dataset.id);break;
  case 'custom-pair':beginLab([$('powerA').value,$('powerB').value]);break;
  case 'pick-fold':chooseFold(b.dataset.id);break;
  case 'quiet':save.settings.training=false;persist();dismiss();break;
  case 'training':case 'haptic':save.settings[a]=save.settings[a]===false;persist();if(a==='haptic')buzz(30);settings(a);break;
  case 'shake':pickShake(b,save.settings);persist();react.nudge();break;
  case 'pip-help':save.benefits.help.enabled=!save.benefits.help.enabled;persist();settings(a);break;
  case 'saves':savePanel();break;
  case 'retry-offline':installOffline();break;
  case 'portable':downloadCopy(b);break;
  case 'export':try{exportSave(save,raw=>packShelf(raw,shelfHere().data))}catch{toast('Save unavailable. Retry after finishing this case.')}break;
  case 'import':$('saveFile').click();break;
  case 'backup':reviewCopy(+b.dataset.id);break;
  case 'reload-save':location.reload();break;
  case 'update':if(!busy)updates.press().then(ok=>{if(!ok)saveWarning()});break;
  case 'resume-chapter':chooseCheckpoint();break;
  case 'review-level':reviewLevel();break;
  case 'accept-import':door.erase(acceptSave,corner.locked);break;
  case 'reset-tips':save.seen=Object.fromEntries(Object.entries(save.seen).filter(([k])=>/^(?:fold-|fav-)/.test(k)||k===TOLD||k===LINE));save.settings.training=true;persist();settings();toast('First-time tips reset');break;

  case 'intro-done':introDone();break;
  case 'map':if(tab==='map'&&$('modal').hidden)mapNow()?.here();else homeNews();break;
  case 'leave':leaveBoard();break;
  case 'stats':stats?.set(!stats.on);if(stats?.on)daybook.visit(save.highest>1);else daybook?.clear();settings('stats');break;
  case 'medals':if(isOpen(save,'gold'))openSet('medals');else navigate(a);break;
  case 'play':case 'companions':navigate(a);break;
  case 'daily':navigate('events');break;
  case 'current-page':homeNews();break;
  case 'start-daily':versus='';daily();break;
  case 'story-page':modal(storyPage(save,+b.dataset.page));break;
  case 'to-chapter':aimAt(+b.dataset.page);navigate('map');break;
  case 'pairs':pairGuide();break;
  case 'free-lab':beginLab();break;
  case 'try-pair':beginLab([b.dataset.a,b.dataset.b]);break;
  case 'skill':chooseSkill();break;
  case 'book-fold':toggleFold();break;
  case 'fold-skip':skipFold(save,state());persist();coach(state());break;
  case 'hints':save.settings.hints=save.settings.hints===false;persist();settings('hints');break;
  case 'jump':openJump();break;
  case 'goals':showGoals();break;
  case 'rush-clock':flipClock(!!b.closest('.settings-panel'));break;
  case 'start-board':startBoard();
   // The banner covers the desk. A tap on Bring along underneath still counts.
   if(b.matches('.dk-call')&&$('modal').hidden&&document.elementsFromPoint(e.clientX,e.clientY).some(x=>x.matches('.br-chip')))bring.act('bring');
   break;
  case 'mute':setMuted();break;
  case 'unmute':setMuted();settings();break;
  case 'sound-pick':pickSound(b,save.settings,music,persist);break;
  case 'theme':save.settings.theme=save.settings.theme==='dark'?'light':'dark';persist();setAppearance();settings('theme');break;
  case 'lab':pairGuide();break;
  case 'boardlab':closeModal();tab='boardlab';render();break;
  case 'lab-view':labView=b.dataset.view;renderBoardLab();break;
  case 'test-recipe':{labRecipe=b.dataset.recipe;labShape=RECIPE_BY_ID[labRecipe].shapes[0];startCustom();break}
  case 'test-shape':labShape=b.dataset.shape;startCustom();break;
  case 'start-custom':startCustom();break;
  case 'rules':openRules();break;
  case 'all-obstacles':openRules(true);break;
  case 'quicklevel':$('levelinput').value=b.dataset.level;break;
  case 'start-test':{
   const n=Number($('levelinput').value);
   if(Number.isSafeInteger(n)&&n>=1&&n<=100000000)begin(n,'trial');
   else toast('Enter a whole number from 1 to 100,000,000.');break
  }
  case 'resume':playLevel(save.highest);break;
  case 'map-level':playLevel(+b.dataset.level);break;
  case 'place-close':keptPlace.done();render();break;
  case 'recap-close':clearTimeout(recapTimer);closeRecap();if(!offerKept())offerSafe();break;
  case 'map-here':mapNow()?.here();break;
  case 'map-locked':toast(b.dataset.why);break;
  case 'map-stop':modal(stopCard(save,+b.dataset.level,creature));break;
  case 'map-worlds':modal(worldsCard(save,mapPage),true,'worlds-dialog');break;
  // From a win the way back leads to the sheet of that win.
  case 'stars-left':{const near=+b.dataset.near||(mapNow()?.near??save.highest);modal(missingCard(save,near,+b.dataset.show||undefined),true,'worlds-dialog');if(tab==='play')backToResult=true;break}
  case 'map-world':closeModal();mapNow()?.toWorld(+b.dataset.world);break;
  case 'boost':{let k=b.dataset.boost;if(restricted()||state().status!=='playing')return;if(save.mode!=='trial'&&save.boosts[k]<=0){openShop();return}booster=booster===k?null:k;selected=null;hints=[];renderBoard(state());updateBoost();if(booster)toast('Tap a piece to use '+BOOST.find(x=>x.id===k).name+(save.mode==='trial'?' (unlimited in practice).':'.'));break}
  case 'hint':takeHint();break;
  case 'shop':openShop();break;
  case 'buy':{let x=BOOST.find(x=>x.id===b.dataset.boost);if(x&&save.coins>=x.cost){save.coins-=x.cost;save.boosts[x.id]++;persist();updateBoost();sound('buy');if(tab==='window')redrawShop();else openShop(x)}break}
  case 'settings':settings();break;
  case 'sound':case 'music':{let p=save.settings;p[a]=!p[a];if(p[a]){p.muted=false;p[a+'Volume']||=a==='music'?40:72}persist();music.unlock();soundButton();if(a==='sound'&&p.sound)sound('match');settings(a);break}
  case 'large':save.settings.large=!save.settings.large;persist();setAppearance();settings('large');break;
  case 'look':startLook();break;
  case 'board-list':modal(boardSheet(save,state()));break;
  case 'tool-drawer':setDrawer($('mobileboost'),b.dataset.open==='1');break;
  case 'motion':save.settings.motion=!save.settings.motion;persist();setAppearance();settings('motion');break;
  case 'help':help();break;
  case 'pause':openPause();break;
  case 'close':dismiss();break;
  case 'pass-send':door.need('share',()=>sendPass(b.dataset.link,toasts.now));break;
  case 'age':if(b.dataset.id==='about')door.about();else door.act(b.dataset.id);break;
  case 'maker':maker.go('enter');break;
  case 'maker-table':save.mode='journey';persist();navigate('draft');break;
  case 'pass-play':playPass(b.dataset.link);break;
  case 'pass-leave':save.mode='journey';persist();homeNews();break;
  case 'pass-start':save.mode='journey';playLevel(save.highest);break;
  case 'result':finalize();break;
  case 'pets':case 'pet':case 'pet-gems':case 'pet-tap':case 'pet-look':case 'pet-part':case 'pet-ask':case 'pet-no':case 'pet-get':case 'pet-in':case 'pet-next':case 'pet-on':case 'pet-off':case 'pet-hi':case 'pet-fold':case 'pet-story':
   petAction(a,b,{save,root:$('main'),navigate,render,persist,modal,toast,sound,buzz,moving:bossMotion()});break;
  case 'crew-say':case 'crew-look':crewAction(a,b,{save,root:$('modal'),persist,sound,redraw(){const d=$('modal').querySelector('.dialog'),y=d.scrollTop;modal(staffCard(save,+b.dataset.id,creature,BOOST),true,'dk-dialog staff-dialog still-card');$('modal').querySelector('.dialog').scrollTop=y;renderCompanions()}});break;
  case 'coworker':if(COMP[+b.dataset.id])modal(staffCard(save,+b.dataset.id,creature,BOOST),true,'dk-dialog staff-dialog');break;
  case 'equip':{let i=+b.dataset.id;if(save.companions[i]){save.equipped=i;persist();closeModal();navigate('companions');toast(COMP[i].name+' starts on your next new level.')}break}
  case 'restart-streak':if(save.mode==='journey'&&state().status==='playing'){dropStep(save);begin(state().level)}break;
  case 'rescue-calm':setClock(false);playBonus(state().bonus,save.mode==='trial',true);break;
  case 'retry':if(state().weekEvent){const w=state();startWeek({action:'week-start',view:w.weekEvent,stage:w.weekStage,practice:Number(w.practiceWeek)});break}
   if(state().benefitDemo){startSample(state().benefitDemo,state().level);break}
   if(state().made){maker.go('play',state().madeLink);break}
   if(state().pass){playPass(state().pass);break}
   if(state().rival){launchRival(state().rival,state().practiceRival);break}
   if(save.mode==='journey'&&state().status==='playing'&&(state().turn||state().score||state().foldUsed||state().shuffleUsed)&&save.streak){
    modal('<h2>Restart this level?</h2><p>'+(inARow(save)>=SHOWN?'That ends your '+inARow(save)+' in a row':'Your wins in a row start over')+(save.streak>=10&&isOpen(save,'streak')?', and Super Confetti switches off':'')+'. Leaving is safe. Your board waits for you.</p><button class="primary" data-action="close">Keep playing</button><button class="secondary" data-action="restart-streak">Restart anyway</button>');break
   }
   if(state().payday&&!state().testId)break;
   if(state().testId)launchTest(state().testId);else if(state().bonus)playBonus(state().bonus,save.mode==='trial',true);else if(state().shift)launchShift(save.mode,'retry');else if(state().lesson)startLesson(state().lesson);else if(save.mode==='challenge')daily(true);else if(state().lab)beginLab(state().pair,state().practiceFold);else begin(state().level,save.mode,state().variant,state().labConfig||null);break;
  case 'next':if(state().rival||state().weekEvent||state().benefitDemo)break;if(state().custom)begin(state().level,save.mode,state().variant+1,state().labConfig);else{
   if(save.mode==='journey'&&state().level+1===save.highest)goOn();else begin(state().level+1,save.mode);
  }break;
  case 'path-next':goOn(tab==='map'||!!(state()?.bonus||state()?.payday));break;
  case 'world-stage':worldStage();break;
  case 'path-later':laterStop();break;
  case 'world-done':worldDone();break;
  case 'more-help':{const s=state();if(s.status!=='lost')break;modal('<h2>More help</h2><div class="hp-more">'+lossOffers(save,s).later+bring.row(s)+'</div><button class="secondary" data-action="close">Back</button>');backToResult=true;break}
  case 'continue':{let s=state();if(s.rival||s.weekEvent||s.benefitDemo)break;if(save.mode==='challenge'||s.status!=='lost')break;const more=save.mode==='trial'?extendBoard(s):buyMoves(save,s,extendBoard);if(more){replays.note(save.mode,s,more,{k:'on',...(more.superConfetti?{party:true}:save.mode==='trial'?{free:true}:{})});save[save.mode]=more;persist();closeModal();render()}else toast('Not enough coins. Retry the level for free.');break}
  case 'reset-confirm':door.erase(askReset,corner.locked);break;
  case 'reset':replays.clear();pendingSave=defaults();acceptSave();break;
 }
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='saveCode'){e.target.closest('.sync-dialog').querySelector('[data-action="cloud-use"]').click();return}if(door.key(e))return;if(e.key==='Escape'&&!$('modal').hidden)dismiss()});
$('modal').addEventListener('click',openPacked);
// A case sent by a friend. Its board lives in the practice slot and never counts.
function playPass(link){
 if(isMade(link)){maker.go('play',link);return}
 const b=passBoard(link),p=readPass(link);if(!b)return;
 // Today's own file, so it is played for real and pays once.
 if(p.file&&p.day===dayIndex()&&isOpen(save,'file')&&!oldCase(save,p.day)){versus=link;daily();return}
 save.trial=b;save.mode='trial';openBoard();
}
function openTestLink(){
 if(waiting.bring(linkLevel(location.hash),openTestLink)||/^#test(?:$|\/)/.test(location.hash)&&waiting.bringTests(openTestLink))return false;
 if(location.hash.startsWith('#file/')){
  if(busy){setTimeout(openTestLink,200);return false}
  const link=location.hash,race=save.trial?.weekEvent&&!save.trial.practiceWeek&&save.trial.status==='playing';
  // Gone from the address at once, so a reload does not ask again.
  history.replaceState(null,'',location.href.split('#')[0]);
  headHome();
  if(isMade(link)){maker.go('offer',link);return true}
  const early=tooEarly(link,dayIndex());
  if(early)toast(early);
  else if(readPass(link)){modal(passOffer(save,link,creature,race),false,'dk-dialog sheet');$('modal').querySelector('.dk-go').focus({preventScroll:true})}
  else toast('That link is damaged. Ask for a fresh one.');
  return true
 }
 if(!busy&&/^#benefits(?:\/|$)/.test(location.hash)){
  const [,view,mode]=location.hash.split('/');
  if(retired(save,{action:'eb-open',view}))navigate('events');else openBenefits(view,view==='practice'||mode==='practice');return true
 }
 if(!busy&&location.hash==='#install'){headHome();showInstall();return true}
 if(!busy)switch(location.hash){
  case '#cloud':headHome();openCloud();return true;
  case '#events':navigate('events');return true;
  case '#extras':navigate('things');return true;
  case '#collection':navigate('collection');return true;
  case '#theater':theaterId=0;navigate('showtime');return true;
  // These modes have left the menus. Their old links lead to Events.
  case '#race':case '#rivals':navigate('events');return true;
  case '#studio-demo':showOffice();return true;
  case '#mail-demo':mailDemo=true;navigate('mail');return true;
  case '#misprints':printDemo=true;printSet='r';navigate('prints');return true;
 }
 if(!busy&&location.hash==='#recover'){headHome();savePanel();return true}
 if(!busy&&['#book','#book-demo','#payday','#shop'].includes(location.hash)){
  if(location.hash==='#book-demo')browseChapters(0,true);
  else if(location.hash==='#book')browseChapters();
  else{headHome();if(location.hash==='#payday')openPaydays();else openShop()}
  return true
 }
 if(busy||!/^#test(?:$|\/)/.test(location.hash))return false;
 const id=location.hash.slice(6);
 if(tests.has(id)){
  group=tests.get(id).group;query='';statusFilter='all';
  const related=filterTrials(group,'','all',{});
  sequence=related.map(t=>t.id);launchTest(id,true);
 }else openRoom();
 return true
}
setInterval(()=>{
 if(save.day?.id===dayIndex()||busy)return;
 today(save);eventNote=[prepEvents(save),vend(save)].filter(Boolean).join(' · ')||eventNote;persist();if(['daily','events','today'].includes(tab)||tab==='map'&&$('modal').hidden)render();if(tab!=='play')tellEvent();
},15000);

function launchShift(id,action='resume'){
 let s=save[id];
 if(s&&action==='retry')s=shiftBoard(id,s.round,s.bank,s.seed);
 else if(!s||action==='new'||s.status==='lost'||s.status==='won'&&s.round>=countFor(id))s=shiftBoard(id,1,0,id==='overtime'?Math.floor(Math.random()*50000):0);
 else if(s.status==='won')s=advanceShift(s);
 save.mode=id;save[id]=s;openBoard()
}
function shiftResult(s){
 const won=s.status==='won',more=won&&s.round<countFor(s.shift),rec=save.records[s.shift],name=SHIFTS[s.shift].name;
 modal(closeDoors(save,'<h2><small>'+name+' · '+shiftTitle(s)+'</small>'+(more?'Filed!':won?'Shift complete!':s.shift==='jam'?'Paper jam!':'Out of moves')+'</h2>'+
 (s.boss!=null&&won?'<div class="sh-guest">'+creature(BOSSES[s.boss].sprite)+'<p>'+BOSSES[s.boss].defeat+'</p></div>':'<div class="sh-guest">'+creature(SHIFTS[s.shift].sprite)+'<p>'+(won?'Right on time.':'The pile will still be here tomorrow.')+'</p></div>')+
 '<p>'+ (won&&more&&['rush','overtime'].includes(s.shift)?Math.min(s.shift==='rush'?5:6,s.moves)+' spare moves carry over. ':!won&&s.shift==='overtime'?'Your run ended on file '+s.round+'. ':'')+'Best run · '+(rec?.best||0)+' cleared</p>'+
 '<button class="primary" data-action="'+(!won&&!['rush','overtime'].includes(s.shift)?'retry':'shift')+'" data-id="'+s.shift+'">'+(more?'Continue · '+(s.round+1):!won&&!['rush','overtime'].includes(s.shift)?'Retry':'New run')+'</button><button class="secondary" data-action="shifts">Other shifts</button>'))
}
function startLesson(id){
 const b=powerLesson(id);b.partner=b.charge=b.uses=0;
 save.mode='trial';save.trial=b;openBoard()
}
function lessonResult(s){
 const n=lessons.indexOf(s.lesson)+1,won=s.status==='won';
 modal('<h2><small>Lesson '+n+' of '+lessons.length+'</small>'+(won?'Signed off!':'Try again')+'</h2>'+card(s.lesson)+
 (won&&n<lessons.length?'<button class="primary" data-action="lesson" data-id="'+lessons[n]+'">Next lesson</button>':'')+
 (won?pair(plain('retry','Repeat lesson'),plain('train','Training')):'<button class="primary" data-action="retry">Repeat lesson</button>'+pair(plain('train','Training')))+'<button class="text-btn" data-action="resume">Back to your level</button>')
}
function savePanel(){
 pendingShelf=null;
 pendingSave=null;
 const list=vault.copies();
 modal('<h2>Save &amp; recovery</h2>'+
 '<section class="sh-box sh-save"><p><b>Level '+save.highest+' · '+save.coins+' coins</b><br>'+(vault.problem||vault.message||'Saved in this browser. Download a copy before changing phones or clearing site data.')+'</p></section>'+
 (vault.problem?'<button class="primary" data-action="reload-save">Reload game</button>':'')+
 syncButton()+'<button class="primary" data-action="export">Download save</button><button class="secondary" data-action="import">Import save</button><input hidden id="saveFile" type="file" accept=".json,application/json">'+
 '<section class="sh-box"><h3>Recovery copies</h3><p>'+(list.length?'Review a copy before restoring it.':'No older copies found here. Check Downloads for a DOMT save file.')+'</p>'+
 list.map(x=>'<button class="secondary sh-copy" data-action="backup" data-id="'+x.index+'">'+x.label+' · Level '+x.highest+'<br><small>'+x.coins+' coins'+(x.time?' · '+new Date(x.time).toLocaleString():'')+'</small></button>').join('')+
 '<button class="text-btn" data-action="resume-chapter">Lost progress? Pick a world</button></section>'+
 '<section class="sh-box"><h3>Offline play</h3><p id="offlineStatus" role="status">Checking local copy…</p><button id="offlineRetry" style="display:none" hidden class="secondary" data-action="retry-offline">Retry download</button>'+(window.DOMTFiles?'':'<button class="secondary" data-action="portable">Download offline game</button><p>Open the HTML file in a browser. It has its own progress. Transfer your save separately.</p>')+'</section>'+pair(plain('reset-tips','Show all tips again'),plain('settings','Settings')));
 $('saveFile').onchange=e=>reviewSave(e.target.files?.[0]);
 checkOffline();
}
let pendingShelf=null;
async function reviewSave(file){
 pendingShelf=null;
 if(!file)return;
 try{
  const candidate=await readSave(file);if(!$('saveFile'))return;
  pendingSave=candidate;pendingShelf=unpackShelf(await file.text());
  modal('<h2>Load this save'+(people.several?' for '+esc(called(people.me)):'')+'?</h2><div class="sh-swap"><span>Now<b>Level '+save.highest+'</b></span><i aria-hidden="true">→</i><span>Imported<b>Level '+candidate.highest+'</b></span></div><p>This replaces the current game on this browser. Your current file will be kept as the previous backup.</p><button class="primary" data-action="accept-import">Use imported save</button><button class="secondary" data-action="saves">Cancel</button>')
 }catch(e){toast(e.away?e.message:'Could not read that save. No changes made.')}
}
function reviewCopy(index){
 const candidate=vault.read(index);
 if(!candidate)return toast('Copy unavailable. Reopen recovery.');
 if(vault.copies()[index]?.portable)return reviewSave(new Blob([JSON.stringify(candidate)]));
 // Local snapshots are the game's raw format, including active boards.
 pendingSave=candidate;
 modal('<h2>Restore level '+candidate.highest+'?</h2><div class="sh-swap"><span>Now<b>Level '+save.highest+'</b>'+save.coins+' coins</span><i aria-hidden="true">→</i><span>Copy<b>Level '+candidate.highest+'</b>'+(candidate.coins??0)+' coins</span></div><p>This replaces the whole game. We keep a copy of your current save before restoring.</p><button class="primary" data-action="accept-import">Restore this copy</button><button class="secondary" data-action="saves">Cancel</button>')
}
function chooseCheckpoint(){
 if(waiting.bring(EVERYTHING,chooseCheckpoint))return;
 pendingSave=null;
 const start=Math.min(10000,save.highest+1);
 modal('<h2>Find your place</h2><p>Use this only if no copy survived. Choose a familiar world or enter a level ahead of '+save.highest+'. You can play earlier levels to earn their rewards.</p>'+
 '<label for="chapterChoice">World</label><select id="chapterChoice"><option value="">Choose by name…</option>'+
 REGIONS.map((r,i)=>'<option value="'+(i*10+1)+'" '+(i*10+10<=save.highest?'disabled':'')+'>'+(i+1)+' · '+r.name+' · '+(i*10+1)+'–'+(i*10+10)+'</option>').join('')+'</select>'+
 '<label for="resumeLevel">Level</label><input id="resumeLevel" type="number" inputmode="numeric" placeholder="1–10,000" min="'+start+'" max="10000"><button class="primary" data-action="review-level">Review level</button><button class="secondary" data-action="saves">Cancel</button>');
 $('chapterChoice').onchange=e=>{$('resumeLevel').value=e.target.value?Math.max(start,+e.target.value):''}
}
function reviewLevel(){
 const n=Number($('resumeLevel').value);
 if(!Number.isSafeInteger(n)||n<=save.highest||n>10000)return toast('Pick a later level up to 10,000.');
 // Anyone who was this far along has met the office already.
 pendingSave={...save,highest:n,journey:null,mode:'journey',schedule:undefined};
 modal('<h2>Continue at level '+n+'?</h2><p>This opens the map through level '+n+' and starts a fresh board. Your current coins and collection stay. Missing stars, items and scores cannot be recreated.</p><p>A copy of level '+save.highest+' will stay in Recovery.</p><button class="primary" data-action="accept-import">Continue at level '+n+'</button><button class="secondary" data-action="saves">Cancel</button>')
}
function acceptSave(){
 if(!pendingSave)return;
 if(!vault.replace(pendingSave)){saveWarning();savePanel();return}
 // Drawn levels from a backup join the ones that are here. None is ever replaced.
 if(pendingShelf)shelfHere().join(pendingShelf);pendingShelf=null;
 later.clear();
 // A reset, imported file or recovery is a deliberate fork. Relink only by choice.
 cloud?.unlink();applyingCloud=true;
 if(location.hash)history.replaceState(null,'',location.href.split('#')[0]);
 location.reload()
}
function installerURL(){
 const url=new URL('./download.mjs',import.meta.url);
 url.search=new URL(import.meta.url).search;
 return url.href
}
async function downloadCopy(button){
 button.disabled=true;
 try{
  const {paths,extras}=await import(installerURL());
  const {downloadGame}=await import('./portable.mjs');
  await downloadGame([...paths,...extras],n=>button.textContent='Packing game · '+n+' files');
  button.textContent='Download again';
 }catch{button.textContent='Download interrupted · Retry'}
 finally{button.disabled=false}
}
let offlineError='',downloadProgress='';
function checkOffline(){
 const line=$('offlineStatus');if(!line)return;
 if(window.DOMTFiles){line.textContent='You are playing a standalone copy. Save progress here or export it to another device.';$('offlineRetry').remove();return}
 const ready=!!navigator.serviceWorker?.controller;
 line.textContent=updates.ready?'New version ready. Reload the page or press Update in Settings.':updates.state==='deaf'?'Update downloaded. Close all game tabs and reopen to play the new version.':
  ready?'Ready on this device. Reopen this address in the same browser.'+(offlineError?' The last update could not download.':''):
  offlineError||downloadProgress||'Keep this page open online while the game downloads its first local copy.';
 $('offlineRetry').style.display=supportsOffline&&offlineError&&!updates.state?'':'none';
 $('offlineRetry').hidden=!(supportsOffline&&offlineError&&!updates.state);
}
async function installOffline(){
 offlineError='';checkOffline();
 let failed='';
 if(!navigator.serviceWorker.controller&&navigator.onLine!==false&&'caches' in window){
  try{
   const {prepare}=await import(installerURL());
   failed=await prepare((n,total)=>{
    downloadProgress='Saving offline files · '+n+' / '+total;
    checkOffline()
   });
  }catch(error){failed=error.name}
  downloadProgress='';
 }
 try{
  const r=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});
  const watch=()=>{
   const worker=r.installing;if(!worker)return;
   const update=()=>{
    if(worker.state==='redundant')offlineError=failed.includes('QuotaExceededError')?'This browser has too little offline storage. You can download the game as an HTML file instead.':failed?'Offline download incomplete · '+failed+'. Check your connection and retry.':'The offline copy could not activate. Reopen online or retry.';
    checkOffline()
   };
   worker.addEventListener('statechange',update);update();
  };
  r.addEventListener('updatefound',watch);watch();updates.on(r);checkOffline()
 }catch(error){
  offlineError=error.name==='SecurityError'?'Offline play is blocked in this browser. Open the game directly in a regular browser window.':
   'This browser could not start the offline download ('+error.name+'). Online play is available.';
  checkOffline()
 }
}
if(supportsOffline){
 navigator.serviceWorker.addEventListener('controllerchange',()=>checkOffline());
 // The offline copy is twelve megabytes. Let the screen and its pictures have the line first.
 const later=()=>setTimeout(installOffline,4000);
 if(document.readyState==='complete')later();else window.addEventListener('load',later,{once:true});
}else offlineError=window.isSecureContext?'This browser does not support offline play. Open the game directly in Chrome or Safari.':'Offline play requires a secure connection. Open the HTTPS game link.';

function playBonus(n,trial,restart=false){
 if(!trial&&!save.stars[n===OPENING?standsAt({bonus:n}):n*10])return;
 save.mode=trial?'trial':'bonus';
 if(!trial&&!restart&&goesOn(save,n)){openBoard();return}
 const clock=wantsClock(!bossMotion()),old=save[save.mode],tries=restart&&isRescue(old)&&old.bonus===n?triesOf(old)+(old.status==='lost'?1:0):0;
 const s=rescueHere(save,n)?rescueBoard(n,{clock,tries}):rushHere(save,n)?rushBoard(n,{clock:wantsClock(!bossMotion())}):bonusBoard(n);
 if(trial)s.previewBonus=true;
 save[save.mode]=s;openBoard();
}
// The same switch on the start card and in Settings. A stage that has begun stays as it is.
function flipClock(inSettings){
 const clock=!wantsClock(!bossMotion()),s=state();setClock(clock);
 if(isRush(s)&&!s.turn&&s.status==='playing'){const b=rushBoard(s.bonus,{clock});if(s.previewBonus)b.previewBonus=true;save[save.mode]=b;persist();render()}
 if(isRescue(s)&&!s.turn&&s.status==='playing'){const b=rescueBoard(s.bonus,{clock,tries:triesOf(s)});if(s.previewBonus)b.previewBonus=true;save[save.mode]=b;persist();render()}
 if(inSettings)settings('rush-clock');else showGoals(true);
}
function bonusResult(s){
 if(isRescue(s)){
  modal(rescueResult(s,save,onPath(s)||s.status==='lost'&&stopHere(save)?.id===s.bonus&&!s.previewBonus?stopName(nextStop(save)):'',!!s.previewBonus),false,'rush-dialog rescue-dialog');
  if(bossMotion()&&s.reward)countUp($('modal').querySelector('[data-count]'));return;
 }
 if(isRush(s)){
  modal(rushResult(s,save,onPath(s)?stopName(nextStop(save)):'',!!s.previewBonus),false,'rush-dialog');
  if(bossMotion()&&s.reward)countUp($('modal').querySelector('[data-count]'));return;
 }
 if(s.bonus===OPENING&&s.status==='won'){
  modal(openingWin({mate:mateArt(0),coin:s.reward,onward:onPath(s)?stopName(nextStop(save)):'',best:save.stamps[OPENING]}),false,'dk-dialog sheet');
  if(bossMotion()&&s.reward){const m=$('modal'),n=m.querySelector('[data-count]');countUp(n);coinShow(m.querySelector('.dk-stars,.creature')||n,m.querySelector('.dk-coin')||n,s.reward,{at:200})}return;
 }
 const n=s.bonus,info=bonusInfo(n),win=s.status==='won',onward=onPath(s)?stopName(nextStop(save)):'';
 modal('<h2><small>'+(s.previewBonus?'Practice':'Bonus')+' · '+bonusSpot(n)+'</small>'+(win?info.name:'Nearly filed!')+'</h2>'+
 (win?'<div class="stamp-full">'+stampArt(n,save.stamps[n])+'</div><p>'+(s.previewBonus?'Beat level '+n*10+' and play the bonus to keep this stamp.':s.reward?'New stamp: '+info.stamp+' · <b class="bn-paid">+50 coins</b>':'Best score · '+local(save.stamps[n]))+'</p>':'<p>'+info.desc+'</p>')+
 (win&&!s.previewBonus?stampGoal(save,n):'')+
 (win?(onward?'<button class="primary" data-action="path-next">'+onward+'</button><span class="fs-gap"></span>'+plain('map','Map'):'<button class="primary" data-action="map">Back to the map</button>'):
 '<button class="primary" data-action="retry">Try again</button>'+(onward?pair(plain('path-next',onward),plain('map','Map')):plain('map','Back to the map'))));
 const paid=$('modal').querySelector('.bn-paid');if(paid)coinShow($('modal').querySelector('.stamp-full'),paid,50,{at:350});
}

setupCloud();
// The age question: once for everybody, and before the first level for somebody new. A friend's link waits for it.
const newHere=save.highest===1&&!Object.keys(save.stars).length&&!save.journey?.turn;
const door=lazyDoor({age,load:()=>import('./age-door.mjs'),box:$('modal'),modal,close:closeModal,say:toast,pip:()=>mateArt(0),
 other:()=>people.several&&(()=>who.act('who',{})),
 play:()=>{if(!openTestLink())playLevel(save.highest)},
 answered:()=>{if(!age.countsAtFirst()){stats?.set(false);daybook?.clear()}else{daybook?.visit(save.highest>1);sendTotals()}}});
// Only somebody with a question waiting pays for it: everybody else starts without that file.
if(age.due({fresh:newHere}))await door.ready().catch(()=>{});
// Whoever comes by the rescue link has lost a game. That goes first, the question waits for the map.
const firstAsk=newHere&&location.hash!=='#recover'&&(render(),door.offer({fresh:true}));
const cameBack=!firstAsk&&!location.hash&&updates.back();
if(cameBack&&cameBack.tab!=='play')tab=cameBack.tab;
if(!firstAsk&&!openTestLink())render();
$('fold')?.remove();
who.button();const asking=!firstAsk&&!location.hash&&who.ask();
window.addEventListener('hashchange',openTestLink);
for(const key of ['journey','challenge','replay','trial','bonus','payday',...Object.keys(SHIFTS)]){const b=save[key];if(b&&b.status!=='playing'&&!b.rewarded){save.mode=key;tab='play';finalize();break}}
if(!asking&&tab==='map'&&!firstAsk&&!(door.offer()&&(askedAge(),true))&&!offerWorld()&&!keptPlace.away&&!offerIntro()&&!offerTable()&&!document.querySelector('.hm-recap')&&!offerCards()&&!offerSeason()&&iosTab())offerSafe();
// After some days away the bookmark is read out once. A tab left open can come back days later too.
const sayPlace=()=>{if(tab==='map'&&document.querySelector('.bm'))$('announcer').textContent=placeSays(save,keptPlace.away)};
setTimeout(sayPlace,600);
document.addEventListener('visibilitychange',()=>document.hidden?sitting.hidden():sitting.back());
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&keptPlace.open()&&tab==='map'&&!busy&&$('modal').hidden){render();sayPlace()}});
// A card that opens the day comes first. What was paid is told when it has been put away.
if(eventNote&&!$('modal').hidden)toasts.hold();
if(vault.message)toast(vault.message);else tellEvent();
daybook?.visit(save.highest>1);daybook?.flush();
{const note=repairNote(KEY,save.highest,tab==='map'&&$('modal').hidden&&!document.querySelector('.hm-recap')&&!$('toast').classList.contains('show'));if(note)toast(note)}
bootComplete=true;later.start();roomsAhead(newRooms);
// An update loaded the page again: the player goes on where they were.
if(cameBack&&$('modal').hidden){
 if(cameBack.tab==='play'&&state()?.status==='playing')openBoard();
 else if(cameBack.world!=null&&tab==='map')mapNow()?.toWorld(cameBack.world);
 if(cameBack.updated&&!$('toast').classList.contains('show'))toast('Updated to version '+VERSION+'.');
}
if(cloud&&!cloudPanel)cloud.run();
meetFamily();
