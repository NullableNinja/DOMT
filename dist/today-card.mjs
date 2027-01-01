// How Today's File looks: a card for any page, a row for the punch clock, and a few words.
import {starsFor} from './progress.mjs';
import {coinArt} from './cashart.mjs';
import {winSheet} from './desk.mjs';
import {ownMoves} from './spend.mjs';
import {passButton,writePass} from './pass.mjs';
import {FIRST_FILE,FILE_PAY,isFile,fileBoard,fileName,toSpare,oldCase} from './today-file.mjs';

export const starText=n=>'★'.repeat(n)+'☆'.repeat(3-n);
export const fileStars=(day,spare)=>starsFor({moves:spare,initialMoves:fileBoard(day).moves});
const COLORS=['#f0607c','#f5b32e','#3fa96f','#4f86d9','#8b6fd0','#f08a35'];
// The day's board seen from across the room. Everybody gets the same little picture.
const thumb=b=>'<svg class="tf-board" viewBox="0 0 '+b.n+' '+b.n+'" aria-hidden="true">'+b.mask.map((on,i)=>on?'<rect x="'+(i%b.n+.07)+'" y="'+(Math.floor(i/b.n)+.07)+'" width=".86" height=".86" rx=".2" fill="'+(b.obstacles[i]?'#8a6a5d':COLORS[b.tiles[i]?.c]||'#d9c49a')+'"/>':'').join('')+'</svg>';
export const fileThumb=day=>thumb(fileBoard(day));

// What the day looks like for this player. `going` is a board left half way.
export function fileView(s,day){
 const d=s.day?.id===day&&isFile(s.day,day)?s.day:null,c=s.challenge;
 const going=c?.status==='playing'&&c.day===day&&isFile(c,day)&&c.turn>0?c:null;
 const spare=d?.won?d.spare||0:0;
 return {day,won:!!d?.won,spare,score:d?.best||0,stars:d?.won?fileStars(day,spare):0,going,solved:s.stats?.dailies||0};
}
const myLink=(s,v)=>v.won&&v.score>0&&v.day>=FIRST_FILE?writePass({file:true,day:v.day,score:v.score,spare:v.spare,face:s.companions?.[s.equipped]?s.equipped:0}):null;
const solvedText=n=>n?'<p class="tf-count">'+n.toLocaleString('en-US')+(n===1?' file':' files')+' solved</p>':'';
// One card that fits on any page.
export function fileCard(s,day){
 const v=fileView(s,day),b=fileBoard(day),old=oldCase(s,day);
 const line=old?'You have a daily puzzle half done. Finish that first.':v.won?'<b class="tf-stars" aria-label="'+v.stars+' of 3 stars">'+starText(v.stars)+'</b> '+toSpare(v.spare)+'.':v.going?'Half done. '+v.going.moves+(v.going.moves===1?' move':' moves')+' left.':'One small puzzle. Everybody gets the same one.';
 return '<article class="ev-card tf-card" data-event="file"><div class="tf-look">'+thumb(b)+'</div><div class="tf-text"><small>'+fileName(day)+'</small><h3>Today’s File</h3><p>'+line+'</p>'+
  (v.won||old?'':'<p class="tf-pay">'+coinArt()+'<span><b>'+FILE_PAY+' coins</b> for solving it</span></p>')+solvedText(v.solved)+'</div>'+
  '<div class="tf-do">'+(v.won?passButton(myLink(s,v)):'')+'<button class="ev-go plain" data-action="start-daily">'+(old||v.going?'Continue':v.won?'Play again':'Play')+'</button></div></article>';
}
// The same in one row, for the punch clock's card.
export function fileRow(s,day){
 const v=fileView(s,day),going=v.going||oldCase(s,day);
 return '<button class="pc-case tf-row" data-action="'+(v.won?'events':'start-daily')+'"><span class="tf-look">'+fileThumb(day)+'</span><span><b>Today’s File</b><small>'+(v.won?starText(v.stars)+' · '+toSpare(v.spare):going?'Half done':'One small puzzle · '+FILE_PAY+' coins')+'</small></span></button>';
}
// After a win. Going on is the big button, and another go or a friend are there for who wants them.
export function fileWin(s,b,mate,score){
 const spare=ownMoves(b),d=s.day?.id===b.day?s.day:null,best=d?.won&&!b.personalBest?'Your best today is '+toSpare(d.spare||0)+'.':'',n=s.stats.dailies;
 const said=toSpare(spare);
 return winSheet({title:fileName(b.day)+', filed.',stars:starsFor(b),coin:(b.reward||0)+30*(b.medals?.length||0),mate,
  line:said[0].toUpperCase()+said.slice(1)+'. '+(best||(b.reward?n.toLocaleString('en-US')+(n===1?' file solved.':' files solved.'):'That is your best today.')),loot:(b.medals||[]).map(v=>v+' · +30 ✦'),notes:score,
  main:{action:'map',label:'Continue'},map:{action:'retry',label:'Again'}});
}
