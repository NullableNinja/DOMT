// Favorites: a heart on a won level, up to two hundred, newest first, and a card for each.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {MOST,favorites,isFavorite,toggleFavorite,tidyFavorites,okFavorite,keepsFavorites,levelHeart} from './dist/favorites.mjs';
import {scrapbook,scrapCard,scrapNote} from './dist/scrapbook.mjs';
import {thingsPage,tabOf} from './dist/places.mjs';
import {stopCard} from './dist/map.mjs';
const s={highest:400,stars:{},bests:{12:4321},seen:{crew:true},schedule:{open:{hq:1}}};for(let l=1;l<400;l++)s.stars[l]=1+l%3;
assert.equal(toggleFavorite(s,400),null,'not won yet');assert.equal(toggleFavorite(s,12),'on');assert.equal(toggleFavorite(s,300),'on');assert.equal(toggleFavorite(s,7),'on');
assert.deepEqual(favorites(s),[7,300,12]);assert.ok(isFavorite(s,12));assert.deepEqual(favorites(JSON.parse(JSON.stringify(s))),[7,300,12],'the order survives the save');
assert.equal(toggleFavorite(s,300),'off');assert.deepEqual(favorites(s),[7,12]);assert.ok(s.seen.crew);
const page=scrapbook(s);assert.equal((page.match(/<article/g)||[]).length,2);assert.match(page,/Level 12/);assert.match(page,/Best <b>4,321/);assert.match(page,/data-action="map-level" data-level="12"/);assert.match(page,/data-action="things"/);assert.equal((page.match(/aria-pressed="true"/g)||[]).length,2);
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
// The heart comes with HQ, where the book lies.
assert.equal(levelHeart({...s,highest:5,schedule:{open:{}}},3),'');assert.match(stopCard({...s,benefits:{}},12,()=>''),/fv-heart[^>]*aria-pressed="true" aria-label="Favorite level 12"/);
assert.equal(tabOf('scrapbook'),'hq');
assert.match(readFileSync('dist/places.mjs','utf8'),/action:'scrapbook'/);assert.ok(thingsPage);
console.log('Scrapbook passed.');
