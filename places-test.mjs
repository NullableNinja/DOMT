// One place for each thing: every button the old Benefits page, Drawer and After Hours held is still
// reachable, each from one home, and nothing leads to a page that is gone. See docs/where-things-live.md.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {init,today} from './dist/progress.mjs';
import {prepareExtras,mailPage,printsPage,theaterSample} from './dist/overtime.mjs';
import {prepBenefits} from './dist/benefits.mjs';
import {prepSchedule,isOpen,closedFeature,SCHEDULE,DATED} from './dist/schedule.mjs';
import {prepPath} from './dist/stops.mjs';
import {prepEvents} from './dist/events.mjs';
import {homeView} from './dist/home.mjs';
import {storeyHTML,worldsCard,stopCard} from './dist/map.mjs';
import {eventsPage} from './dist/events-ui.mjs';
import {todayPage} from './dist/today-page.mjs';
import {journal} from './dist/book.mjs';
import {headquarters} from './dist/hq.mjs';
import {thingsPage,staffDoors,tabOf,BACK} from './dist/places.mjs';
import {staffRoom} from './dist/staffroom.mjs';
import {albumPage,setPage,itemCard} from './dist/collect.mjs';
import {benefitsPage,routes} from './dist/benefits-ui.mjs';
import {storyScroll} from './dist/folio.mjs';
import {school} from './dist/training.mjs';
import {studio} from './dist/renovate.mjs';
const draw=i=>'['+i+']',app=readFileSync('dist/app.mjs','utf8'),index=readFileSync('dist/index.html','utf8');
const at=(highest,open)=>{const s={coins:500,highest,stars:{},streak:0,companions:{0:1},equipped:0,boosts:{cut:3,cross:3,prism:2},settings:{}};for(let l=1;l<highest;l++)s.stars[l]=3;if(open)s.schedule={open};
 init(s);today(s);prepareExtras(s);prepBenefits(s);prepSchedule(s);prepPath(s);prepEvents(s);for(const k of ['seen','certified','finds','records','stamps','medals'])s[k]??={};return s};
const tools=[['cut'],['cross'],['prism']].map(([id])=>({id,name:id,desc:''}));
const from=app.indexOf('function settings('),settings=app.slice(from,app.indexOf('function takeHint(',from));
// The pages a player can reach from the four tabs, the map and Settings.
const pages=s=>({
 Map:homeView(s,draw)+storeyHTML(s,14,draw)+storeyHTML(s,Math.floor((s.highest-1)/10),draw)+worldsCard(s,0),
 Today:todayPage(s,draw),Events:eventsPage(s,draw),HQ:headquarters(s,0,draw),'My things':thingsPage(s,draw),Staff:staffRoom(s,draw,tools,'',staffDoors(s,draw)),Settings:settings,
});
const inner=s=>({...Object.fromEntries(routes.filter(v=>!['employee','revenge'].includes(v)).map(v=>[v,benefitsPage(s,draw,v,false)])),collection:albumPage(s,draw),golden:setPage(s,'gold',draw),foil:itemCard(s,'gold-0',draw),mail:mailPage(s),prints:printsPage(s,draw),story:storyScroll(s,false,draw),popups:theaterSample(0,draw),pictures:journal(s,false),medals:journal(s,true),training:school(s,'lessons'),studio:studio(s,0,false,draw)});
const has=(html,{action,view,id})=>id?html.includes('data-action="'+action+'" data-id="'+id+'"'):new RegExp('<button[^>]*data-action="'+action+'"'+(view?'[^>]*data-view="'+view+'"':'')).test(html)||html.includes("plain('"+action+"'")||html.includes("'"+action+"',")||action==='install'&&html.includes('installLink()');

const s=at(160),now=pages(s),deep=inner(s);
// [what it was, where it was, its button, the one place it has now]
const MOVED=[
 ['Rosettes','Benefits',{action:'eb-open',view:'shredder'},'My things'],['Payday rooms','Drawer',{action:'payday'},'Map'],
 ['Wardrobe','Benefits',{action:'eb-open',view:'wardrobe'},'My things'],['Collection','Drawer',{action:'collection'},'My things'],['Storybook','Drawer',{action:'chapters'},'My things'],
 ['Stamps','Drawer',{action:'album'},'My things'],['Night Mail','After Hours',{action:'mail'},'My things'],['Finished pictures','',{action:'pictures'},'My things'],
 ['Renovate','After Hours',{action:'studio'},'HQ'],['Expeditions','Benefits',{action:'eb-open',view:'expeditions'},'Staff'],['My profile','Benefits',{action:'eb-open',view:'profile'},'Staff'],
 ['A helping hand','Benefits',{action:'eb-open',view:'assist'},'Settings'],['My save','Benefits',{action:'saves'},'Settings'],['Training','Drawer',{action:'train'},'Settings'],['Practice','Drawer',{action:'jump'},'Settings'],['Install','Both',{action:'install'},'Settings']];
const prompts=new Set(['Night Mail']);// Home's one slot and the page for today may also point at this.
for(const [name,,button,home] of MOVED){
 const found=Object.keys(now).filter(k=>has(now[k],button)&&!(['Map','Today'].includes(k)&&prompts.has(name)));
 assert.deepEqual(found,[home],name+' has one place');
}
// Smaller things sit one tap inside the page they belong to.
for(const [button,page] of [[{action:'eb-open',view:'gold'},'foil'],[{action:'eb-pin'},'shredder'],[{action:'showtime'},'story'],[{action:'book-demo'},'popups'],[{action:'mail-demo'},'mail'],...['races','letters','badges','medals'].map(id=>[{action:'set',id},'collection']),[{action:'studio-demo'},'studio'],[{action:'sample-prints'},'prints'],[{action:'eb-test',view:'assist'},'assist'],[{action:'eb-test',view:'gold'},'gold']]){
 const html=button.view==='gold'&&button.action==='eb-test'?benefitsPage(s,draw,'gold',false):deep[page];assert.ok(has(html,button),JSON.stringify(button)+' in '+page)}
for(const v of ['expeditions','wardrobe','profile'])assert.match(deep[v],new RegExp('data-view="'+v+'" data-demo="1"'));
assert.match(stopCard(s,150,draw),/Play again/);assert.match(storeyHTML(s,14,draw),/class="mp-stop side bonus/);
// Nothing visible leads to a retired page, the Test room or the second-thousand tile.
for(const [k,html] of [...Object.entries(now),...Object.entries(deep)]){
 assert.doesNotMatch(html,/data-action="(drawer|extras|testroom|map-prev|map-next)"|data-view="campaign" data-demo|<small>Employee Benefits|Back to (After|Employee|cases)|the Drawer|undefined|NaN/,k);
 assert.ok(!/data-action="benefits"/.test(html)||BACK[k],k+' has a back button with somewhere to go');
}
for(const a of ["case 'drawer'","case 'extras'",'openDrawer'])assert.ok(!app.includes(a),a);
assert.match(app,/#benefits/);assert.match(app,/case '#extras'/);assert.match(app,/case 'testroom'/);
// Every button on these pages has something behind it.
for(const [k,html] of [...Object.entries(now).filter(([k])=>k!=='Settings'),...Object.entries(deep)])for(const [,a] of html.matchAll(/data-action="([\w-]+)"/g))
 assert.ok(app.includes("'"+a+"'")||/^(eb|week|staff|install|ren)-?/.test(a)||app.includes('"'+a+'"'),k+' has a dead button: '+a);
// Back goes to the page with the door.
for(const k of ['collection','mail','prints','medals','pictures','story'])assert.match(deep[k],/sh-back" data-action="things"/,k);
// Retired modes have no door anywhere, and their old buttons and links lead to Events.
for(const [k,html] of [...Object.entries(now),...Object.entries(deep)])assert.doesNotMatch(html,/data-action="(rivals|rival|quick-race|shifts?|new-shift|game|week-\w+)"|data-view="(employee|revenge)"|[Cc]ontest|[Mm]ini game|[Ee]rrand|[Ss]hifts tab|prize race/,k);
assert.equal(index.match(/data-tab="/g).length,5);assert.match(index,/data-tab="pets" hidden>/);assert.match(app,/case '#race':case '#rivals':navigate\('events'\)/);
// Each page lights one tab.
assert.match(index,/data-action="events" data-tab="daily">.*?<span>Events<\/span>/);assert.match(index,/data-tab="map">.*?<span>Map<\/span>/);
for(const [page,view,tab] of [['play','','map'],['today','','map'],['things','','hq'],['set','','hq'],['mail','','hq'],['benefits','wardrobe','hq'],['benefits','gold','hq'],['benefits','expeditions','companions'],['benefits','shredder','hq'],['benefits','assist',''],['train','','']])assert.equal(tabOf(page,view),tab,page+view);
// Every tab of the bar lights up on its own page.
for(const t of ['map','daily','hq','companions','pets'])assert.equal(tabOf(t),t);
for(const v of routes)assert.ok(BACK[v]);
// Doors open with the schedule. At every point along it, nothing that is open is out of reach.
{const open={events:1};
 for(const f of SCHEDULE){
  const before=at(f.at,{...open});
  if(DATED.includes(f.id)&&DATED.every(id=>!isOpen(before,id)))assert.equal(closedFeature(before,{action:'events'}).id,f.id);
  open[f.id]=f.at;const t=at(f.at,{...open}),p=pages(t),all=Object.entries(p).filter(([k])=>k==='Events'?!closedFeature(t,{action:'events'}):!['HQ','My things'].includes(k)||isOpen(t,'hq')).map(x=>x[1]).join('');
  for(const [id,button] of Object.entries({gold:{action:'collection'},stamps:{action:'album'},trips:{action:'eb-open',view:'expeditions'},mail:{action:'mail'},file:{action:'start-daily'}}))if(isOpen(t,id)&&(id!=='stamps'||isOpen(t,'hq')))assert.ok(has(all,button),id+' at level '+f.at);// Until HQ opens, a won bonus stage on the map shows its stamp.
  if(isOpen(t,'payday'))assert.match(storeyHTML(t,0,draw),/data-action="(payday|path-next)"[^]*PAYDAY/);
  if(isOpen(t,'shredder'))assert.match(p.Events,/Case of the Week/);
  if(isOpen(t,'hq'))assert.ok(has(all,{action:'eb-open',view:'shredder'}),'rosettes at level '+f.at);
  if(isOpen(t,'hq'))assert.ok(has(all,{action:'medals'})!==isOpen(t,'gold'),'medals at level '+f.at);
  assert.ok(has(all,{action:'chapters'}),'storybook at level '+f.at);
  assert.ok((p.Map.match(/class="hm-due"/g)||[]).length<=1);
  if(!isOpen(t,'daily'))assert.ok((p.Events.match(/ev-item later/g)||[]).length<=1);
 }}
// One word for a level.
for(const [k,html] of Object.entries({...now,...deep}))assert.doesNotMatch(html.replace(/<p>“.*?<\/p>/g,''),/(Your|my|own|[Ww]on|this|next|\d) cases?\b/,k);
console.log('Places: '+MOVED.length+' moved things, each in one place, on time and with a working button.');
