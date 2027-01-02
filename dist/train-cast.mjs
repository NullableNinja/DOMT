// The painted people of the Night Train, chapter by chapter. Pictures load when they are shown.
import {STORY_ART} from './story-art.mjs';
// Poses, from 1. Conductor: waiting, clipping, tea, dropping tickets, hat off, asleep.
// Puffin: out of breath, running, waving, late, coat on, asleep. Blueline: waiting, with her sign.
const guests={404:['conductor',2],406:['conductor',1],410:['conductor',3],412:['conductor',1],415:['conductor',2],419:['conductor',6],420:['conductor',5],424:['conductor',4],435:['conductor',3],
 464:['puffin',3],465:['puffin',4],485:['conductor',5],494:['puffin',2],495:['conductor',6],498:['puffin',5],499:['blueline',2],500:['conductor',5]};
const words={blueline:'Blueline, a hare with long ears, holding a sign that says You’re late',conductor:'The conductor, a mole in a blue cap',puffin:'Mr. Puffin, the driver'};
export const guestOf=chapter=>guests[chapter]||null;
const address=(name,pose)=>{const f='story-'+name+'-'+pose+'.webp';return globalThis.window?.DOMTFiles?.(f)||f+'?v='+STORY_ART[name][pose-1]};
export const person=([name,pose],cls,alt='')=>'<span class="'+cls+' person-'+name+'"><img loading="lazy" decoding="async" width="360" height="360" alt="'+alt+'" src="'+address(name,pose)+'">'+(name==='blueline'&&pose===2?'<b aria-hidden="true">YOU’RE LATE</b>':'')+'</span>';
// Somebody passing through the pop-up: whoever the chapter is about, or the one on duty.
export const passer=(chapter,duty)=>person(guestOf(chapter)||(duty==='puffin'?['puffin',2]:['conductor',1]),'pt-clerk pt-person');
// The same person stands beside the boss in the chapter's picture.
export const plateGuest=chapter=>guestOf(chapter)?person(guestOf(chapter),'plate-guest',words[guestOf(chapter)[0]]):'';
