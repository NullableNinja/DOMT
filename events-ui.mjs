// The Events page: what lasts a week or longer, with the Case of the Week in front. And the month's seal.
import {dayIndex} from './progress.mjs';
import {icon,worldStyle} from './book.mjs';
import {gem} from './art.mjs';
import {isOpen,opensText} from './schedule.mjs';
import {clockArt} from './clockart.mjs';
import {caseCard} from './caseweek-ui.mjs';
import {seasonRow} from './season-ui.mjs';

export const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
// A scalloped paper seal. Each month has its own color and piece in the middle.
const TONES=['#3d5299','#9c3769','#2f7f4b','#7965ac','#b85b12','#b92833','#0a746b','#8a4b08','#674490','#d14b24','#35273d','#24649f'];
const scallop=Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return '<circle cx="'+(50+37*Math.cos(a)).toFixed(1)+'" cy="'+(50+37*Math.sin(a)).toFixed(1)+'" r="12"/>'}).join('');
export function monthSeal(month){
 const m=month%12;
 return '<span class="ev-seal" role="img" aria-label="'+MONTHS[m]+' '+Math.floor(month/12)+' seal"><svg viewBox="0 0 100 100" aria-hidden="true"><g fill="'+TONES[m]+'">'+scallop+'<circle cx="50" cy="50" r="40"/></g><circle cx="50" cy="50" r="33" fill="#fff2d4"/><circle cx="50" cy="50" r="33" fill="none" stroke="#ffc531" stroke-width="4"/></svg>'+gem(m%6)+'</span>';
}
const closed=(s,id,name,art)=>'<article class="ev-item later"><div class="ev-art" aria-hidden="true">'+art+'</div><div class="ev-text"><h3>'+name+'</h3><p>'+opensText(s,id)+'</p></div></article>';

// The week and the season. Whatever is new every day is on one page of its own, behind the punch clock.
export function eventsPage(s,draw,date=new Date()){
 const index=dayIndex(date),story=isOpen(s,'shredder');
 return '<section class="tb ev" style="'+worldStyle(0)+'"><header class="tb-head"><h1 class="tb-sign">Events</h1></header>'+
  (story?caseCard(s,draw,index)+seasonRow(s,index):closed(s,'shredder','Case of the Week',icon(0)))+
  (isOpen(s,'card')?'<button class="ev-today" data-action="punch">'+clockArt(date)+'<span>Today’s stamp'+(isOpen(s,'goals')?', goals':'')+(isOpen(s,'file')?' and file':'')+'</span><i aria-hidden="true">›</i></button>':'')+
  // Always in sight, at the lower edge, whatever is above it.
  (story?'<div class="ev-play"><button class="ev-go red" data-action="resume">Play level '+s.highest+'</button></div>':'')+'</section>';
}
