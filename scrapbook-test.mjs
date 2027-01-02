// Favorites: a heart on a won level, up to two hundred, newest first, and a card for each.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {MOST,favorites,isFavorite,toggleFavorite,tidyFavorites,okFavorite,keepsFavorites,levelHeart,heartOnWin} from './dist/favorites.mjs';
import {scrapbook,scrapCard,scrapNote} from './dist/scrapbook.mjs';
import {thingsPage,tabOf} from './dist/places.mjs';
import {stopCard} from './dist/map.mjs';
const s={highest:400,stars:{},bests:{12:4321},seen:{crew:true},schedule:{open:{hq:1}}};for(let l=1;l<400;l++)s.stars[l]=1+l%3;
assert.equal(toggleFavorite(s,400),null,'not won yet');assert.equal(toggleFavorite(s,12),'on');assert.equal(toggleFavorite(s,300),'on');assert.equal(toggleFavorite(s,7),'on');
assert.deepEqual(favorites(s),[7,300,12]);assert.ok(isFavorite(s,12));assert.deepEqual(favorites(JSON.parse(JSON.stringify(s))),[7,300,12],'the order survives the save');
assert.equal(toggleFavorite(s,300),'off');assert.deepEqual(favorites(s),[7,12]);assert.ok(s.seen.crew);
const page=scrapbook(s);assert.equal((page.match(/<article/g)||[]).length,2);assert.match(page,/Level 12/);assert.match(page,/Best <b>4,321/);assert.match(page,/data-action="map-level" data-level="12"/);assert.match(page,/data-action="things"/);assert.match(scrapbook({...s,seen:{}}),/Tap the heart after a win/);assert.equal((page.match(/aria-pressed="true"/g)||[]).length,2);
assert.doesNotMatch(page,/undefined|NaN|null/);assert.equal(scrapNote(s),'2 favorites');
// Nothing but what is given: own levels have no world, no stars and a button of their own.
{const own=scrapCard({title:'My level',art:'<i></i>',go:{action:'own-play',attrs:'data-id="a1"',label:'Play'}});assert.match(own,/data-action="own-play" data-id="a1"/);assert.doesNotMatch(own,/★|Best|undefined|null|fv-heart/)}
// Two hundred and no more.
{const t={...s,seen:{}};for(let l=1;l<=MOST;l++)assert.equal(toggleFavorite(t,l),'on');assert.equal(toggleFavorite(t,201),'full');assert.equal(favorites(t).length,200);assert.equal(toggleFavorite(t,5),'off');assert.equal(toggleFavorite(t,201),'on');
 t.seen['fav-300']=true;tidyFavorites(t);assert.equal(favorites(t).length,200)}
// A file may not bring anything else in.
for(const k of ['fav-0','fav-012','fav-400','fav--1','fav-1.5','fav-__proto__','fav-<b>'])assert.ok(!okFavorite(s,k),k);
{const t={...s,seen:{'fav-9999':true,'fav-x':true,'fav-3':true}};tidyFavorites(t);assert.deepEqual(Object.keys(t.seen),['fav-3'])}
assert.ok(keepsFavorites(s,{...s,seen:{'fav-7':true}}));assert.ok(!keepsFavorites(s,{...s,seen:{}}));assert.ok(keepsFavorites({seen:{}},{}));
// Its name is never written down, not even for a save from before the schedule: older versions refuse it.
{const {prepSchedule,isOpen}=await import('./dist/schedule.mjs');
 for(const highest of [1,4,48,200,9000])for(const schedule of [undefined,{open:{}},{bad:1}]){const t={highest,stars:{},seen:{}};if(schedule)t.schedule=structuredClone(schedule);prepSchedule(t);assert.ok(!('scrapbook' in t.schedule.open),'level '+highest);assert.equal(isOpen(t,'scrapbook'),highest>=160)}}
// The heart comes with the book, at level 160.
assert.equal(levelHeart({...s,highest:159,seen:{},schedule:{open:{hq:1}}},3),'');assert.match(levelHeart({...s,highest:159,schedule:{open:{hq:1}}},3),/fv-heart/,'whoever has hearts keeps them');assert.match(levelHeart({...s,highest:160,seen:{},schedule:{open:{}}},3),/fv-heart/);assert.match(stopCard({...s,benefits:{}},12,()=>''),/fv-heart[^>]*aria-pressed="true" aria-label="Favorite level 12"/);
assert.equal(tabOf('scrapbook'),'hq');
assert.match(readFileSync('dist/places.mjs','utf8'),/action:'scrapbook'/);assert.ok(thingsPage);
// A full book in a backup, at level 10,000 with every star. Older versions get a file they can read: give their dist
// folders, node scrapbook-test.mjs /path/one/dist /path/two/dist
{const {init,today}=await import('./dist/progress.mjs'),{encodeSave,readSave}=await import('./dist/transfer.mjs');
 const t={coins:5,highest:9990,stars:{},bests:{},streak:0,companions:{0:1},equipped:0,boosts:{cut:1,cross:1,prism:1},settings:{theme:'dark',music:true,sound:true,muted:false,motion:true,haptic:true,training:true,musicVolume:40,soundVolume:70},mode:'journey',journey:null};
 for(let l=1;l<9990;l++){t.stars[l]=1+l%3;t.bests[l]=99999}init(t);today(t);for(const k of ['seen','certified','finds','records','stamps'])t[k]??={};
 const plain=encodeSave(t).length;for(let l=9790;l<9990;l++)toggleFavorite(t,l);assert.equal(favorites(t).length,200);
 const raw=encodeSave(t);assert.ok(raw.length-plain<200*20,'hearts take '+(raw.length-plain));assert.ok(raw.length<1024*1024,'far under the limit of 4 MB: '+raw.length);
 assert.deepEqual(favorites(await readSave(new Blob([raw]))),favorites(t));
 const {resolve}=await import('node:path'),{pathToFileURL}=await import('node:url');
 for(const dir of process.argv.slice(2)){const old=await import(pathToFileURL(resolve(dir,'transfer.mjs')));const r=await old.readSave(new Blob([raw]));assert.equal(Object.keys(r.stars).length,9989);assert.ok(!Object.keys(r.seen).some(k=>k.startsWith('fav-')));assert.ok(old.encodeSave(t));console.log('200 favorites: read by '+dir)}
 console.log('200 favorites: '+(raw.length-plain)+' bytes of '+raw.length+'.')}
// On a win sheet the heart has one place, the corner of the picture.
{const put=[],root={querySelector:q=>q.includes('.restoration')?null:{insertAdjacentHTML:(w,h)=>put.push(h)}};heartOnWin(root,{...s,highest:200,schedule:{open:{}}},3);assert.equal(put.length,0)}
console.log('Scrapbook passed.');
