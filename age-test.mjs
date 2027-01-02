// The age group and who agreed: what each group may do, what is kept, and that the pages say the same as the code.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {existsSync,readdirSync} from 'node:fs';
import {createAge as create,groupOf,validAge,TERMS,TEEN,GROWN,APPROVED,ALL_CHILDREN} from './dist/age.mjs';
import {page,features} from './legal/build.mjs';
import {findMatches} from './dist/engine.mjs';
import {askAge,askAgree,askGrownUp,askSum,createPad} from './dist/age-ui.mjs';
import {newSum} from './dist/gate.mjs';
import {createStats} from './dist/online.mjs';
import {createTally} from './dist/tally.mjs';
const disk=()=>{const m=new Map();return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>{m.set(k,String(v))},removeItem:k=>{m.delete(k)},m}};
const KEY='unfolded-save-v1';
// Both release states are tested, whichever one this build is. `createAge` here is the approved one.
const createAge=o=>create({approved:true,allChildren:false,today:()=>20500,...o}),open=o=>create({approved:false,allChildren:false,...o});

// ---- Groups ----
assert.deepEqual([1,12,13,15,16,99].map(groupOf),['child','child','teen','teen','grown','grown']);
assert.equal(TEEN,13);assert.equal(GROWN,16);
for(const n of [0,-3,121,1.5,NaN,null,'12'])assert.equal(validAge(n),false,String(n));

// ---- Nobody has answered: the most careful answer everywhere ----
{const a=createAge({key:KEY,storage:disk()});
 assert.equal(a.ageGroup(),null);assert.equal(a.agree(),false,'nothing to agree to before the age');
 assert.deepEqual([a.mayShare(),a.mayUseCloud(),a.mayUseEmail(),a.mayCount(),a.agreed(),a.due({fresh:true})],[false,false,false,false,null,'age'])}
// ---- A child ----
{const d=disk(),a=createAge({key:KEY,storage:d});
 assert.equal(a.answer(7),'child');
 assert.equal(a.agree(),false,'a child cannot agree');assert.equal(a.agreed(),null);
 assert.equal(a.agree('adult'),true);assert.equal(a.agreed(),TERMS);
 assert.deepEqual([a.mayShare(),a.mayUseCloud(),a.mayUseEmail(),a.mayCount()],[false,false,false,false],'agreeing opens nothing by itself');
 a.open('share');assert.deepEqual([a.mayShare(),a.mayUseCloud()],[true,false],'one thing at a time');
 a.open('count');assert.equal(a.mayCount(),false);a.open('cloud');assert.equal(a.mayUseCloud(),true);
 a.answer(8);assert.deepEqual([a.mayShare(),a.mayUseCloud(),a.agreed()],[false,false,null],'a new answer starts over')}
// ---- 13 to 15, 16 and over ----
for(const [n,email,first] of [[14,false,false],[16,true,false],[17,true,false],[18,true,true]]){const a=createAge({key:KEY,storage:disk()});a.answer(n);a.agree();
 assert.deepEqual([a.mayShare(),a.mayUseCloud(),a.mayCount(),a.mayUseEmail(),a.countsAtFirst()],[true,true,true,email,first]);
 assert.equal(a.open('cloud'),false)}
// ---- What is kept: a group, never the number ----
for(let n=1;n<=120;n++){const d=disk(),a=createAge({key:KEY,storage:d});a.answer(n);a.agree(n<13?'adult':'self');a.meet();
 const kept=JSON.parse(d.getItem(a.slot));assert.equal(d.m.size,1);
 assert.deepEqual(Object.keys(kept).sort(),n<13?['by','day','group','met','ok','terms']:['by','group','met','ok','terms']);
 assert.ok(!Object.values(kept).some(v=>v===n||v===String(n)),'age '+n+' is not kept')}
// ---- Profiles do not see each other, and a new version is noticed ----
{const d=disk(),a=createAge({key:KEY,storage:d}),b=createAge({key:KEY,storage:d,who:'p2'});a.answer(40);a.agree();a.meet();
 assert.equal(b.ageGroup(),null);b.answer(6);assert.equal(a.ageGroup(),'grown');
 const later=createAge({key:KEY,storage:d,terms:'2028-01'});assert.equal(later.current(),false);assert.equal(a.due(),null);assert.equal(later.due(),'agree');later.meet();assert.equal(later.due(),null,'once');assert.equal(later.ageGroup(),'grown')}
// ---- Not approved yet: the question and everything it protects, and nobody agrees to anything ----
{const d=disk(),a=open({key:KEY,storage:d});assert.equal(a.due(),'age');a.meet();assert.equal(a.due(),null,'once for who already plays');assert.equal(a.due({fresh:true}),'age','a new player answers');
 a.answer(9);assert.equal(a.due({fresh:true}),null,'no grown-up is fetched to agree to a draft');assert.equal(a.agree('adult'),false);assert.equal(a.agreed(),null);assert.deepEqual([a.mayShare(),a.mayUseCloud(),a.mayCount()],[false,false,false]);
 a.answer(30);assert.equal(a.agree(),false);assert.equal(a.mayCount(),true);a.meet();
 // The day the pages are approved, everybody is asked once. Nobody is asked for an age again.
 const b=createAge({key:KEY,storage:d});assert.equal(b.due(),'agree');assert.equal(b.ageGroup(),'grown')}
// ---- A child alone: the grown-up is asked for again after a week ----
{let day=20500;const d=disk(),a=createAge({key:KEY,storage:d,today:()=>day});a.answer(7);assert.equal(a.due(),'grownup');a.meet();
 for(const [n,due] of [[0,null],[6,null],[7,'grownup']]){day=20500+n;assert.equal(a.due(),due,n+' days')}
 a.meet();day++;assert.equal(a.due(),null);a.agree('adult');day+=99;assert.equal(a.due(),null)}
// ---- The switch for "children are the main audience" ----
{const a=create({key:KEY,storage:disk(),approved:false,allChildren:true});assert.equal(a.due({fresh:true}),null,'nothing to ask');assert.deepEqual([a.ageGroup(),a.mayCount(),a.mayUseCloud(),a.mayShare(),a.mayUseEmail()],['child',false,false,false,false]);a.open('share');assert.equal(a.mayShare(),true);
 const d=disk();d.setItem(KEY+'-age-v1','{"group":"grown","by":"self","terms":"2027-01"}');const b=create({key:KEY,storage:d,approved:true,allChildren:true,today:()=>20500});assert.deepEqual([b.ageGroup(),b.agreed(),b.mayCount(),b.due()],['child',null,false,'grownup'],'an older answer does not count')}
// ---- Damaged or edited notes never open anything ----
for(const raw of ['','[]','null','{"group":"boss"}','{"ok":["cloud"]}','{"group":"child","by":"self","terms":"2027-01","ok":"cloud"}','{"by":"self","terms":"2027-01"}']){
 const d=disk();d.setItem(KEY+'-age-v1',raw);const a=createAge({key:KEY,storage:d});
 assert.deepEqual([a.mayShare(),a.mayUseCloud(),a.mayCount(),a.agreed()],[false,false,false,null],raw)}
// A browser that stores nothing still works until the tab closes.
{const a=createAge({key:KEY,storage:{getItem(){throw 1},setItem(){throw 1}}});a.answer(20);a.agree();assert.equal(a.current(),true)}

// ---- Totals obey it, even where an old switch says on ----
for(const n of [null,9,14,16,17,18,30]){
 const d=disk(),a=createAge({key:KEY,storage:d}),sent=[];
 d.setItem(KEY+'-stats-v1',JSON.stringify({on:true,queue:[{m:'journey',l:3,e:'win'}]}));
 const stats=createStats({key:KEY,storage:d,may:a.mayCount,send:async(f,b)=>{sent.push([f,b]);return {ok:true}},online:()=>true}),book=createTally({key:KEY,stats,today:()=>20500,storage:d,send:async(f,b)=>{sent.push([f,b]);return {ok:true}}});
 book.visit();await stats.flush(true);await book.flush();assert.equal(sent.length,0,'nothing before an answer');
 assert.equal(d.getItem(KEY+'-tally-v1'),null,'and nothing noted');
 if(n===null)continue;
 a.answer(n);if(!a.countsAtFirst()){stats.set(false);book.clear()}
 book.visit();await stats.flush(true);await book.flush();
 assert.equal(sent.length,n>=18?2:0,'age '+n);
 if(n===17){assert.doesNotMatch([...d.m.values()].join(),/minor|17|18/,'nothing says 16 or 17');assert.equal(createStats({key:KEY,storage:d,may:createAge({key:KEY,storage:d}).mayCount}).on,false,'still off after a reload')}
 stats.set(true);assert.equal(stats.on,n>=13,'a switch cannot open what the group closes')}

// ---- The question gives nothing away ----
{const text=askAge('').replace(/<[^>]*>/g,' ');
 assert.doesNotMatch(text,/13|16|18|under|over|child|grown|parent|agree|older|young/i,'no hint');assert.doesNotMatch(askAge(''),/value=|selected|checked/);
 assert.match(askAgree('','Play'),/By playing you agree/);assert.doesNotMatch(askAgree('','Play')+askGrownUp('','Play'),/checkbox/);
 for(const file of APPROVED?['terms.html','privacy.html']:['keeps.html'])assert.ok(askAgree('','x').includes(file)&&existsSync('dist/'+file),file);
 for(let i=0;i<50;i++){const q=newSum();assert.ok(q.answer>9);assert.ok(askSum('',q,'').includes(q.text))}}
// ---- The pad ----
{const el=()=>({innerHTML:'',textContent:'',setAttribute(){}}),parts={'#ageSlip':el(),'.ag-ok':el(),'#ageNote':el()},pad=createPad({querySelector:q=>parts[q]});
 pad.press('n0');assert.equal(pad.value,null,'no leading zero');for(const k of ['n3','n4','back','n5'])pad.press(k);assert.equal(pad.age(),35);
 for(const k of ['n9','n9'])pad.press(k);assert.equal(pad.age(),null,'359 is no age');assert.equal(pad.value,null)}

// ---- The pages say what the code does ----
const have=await features(new URL('./dist/',import.meta.url)),all={people:true,maker:true,corner:true,accounts:true},code=readFileSync('dist/online.mjs','utf8'),sql=readFileSync('cloud/public-schema.sql','utf8');
const privacy=page('privacy',{...have,approved:true}),terms=page('terms',{...have,approved:true}),keeps=page('keeps',{...have,approved:false});
for(const html of [privacy,terms])assert.ok(html.includes('Version '+TERMS),'same version as the code');
for(const more of [{},all])for(const [name,approved] of [['privacy',true],['terms',true],['keeps',false]]){const html=page(name,{...have,...more,approved});assert.match(html,/For kids/);
 assert.doesNotMatch(html,/[\w.+-]+@[\w-]+\.\w/,'no real address');assert.doesNotMatch(html,/src="http|href="http|@import/,'nothing from elsewhere')}
assert.doesNotMatch(keeps,/<mark>|DRAFT|agree/,'the page that stands in has no gaps and asks for nothing');
for(const p of ['privacy','terms'])assert.equal(existsSync('dist/'+p+'.html'),APPROVED,'a draft never lies in dist/');
if(APPROVED)for(const p of ['privacy','terms'])assert.doesNotMatch(readFileSync('dist/'+p+'.html','utf8'),/<mark>|DRAFT/);
assert.match(privacy,/three newest copies/);assert.match(sql,/revision <= v_top - 2/);
assert.match(privacy,/20 letters and numbers/);assert.match(code,/Uint8Array\(20\)/);
assert.match(privacy,/14 days/);assert.match(readFileSync('cloud/0002-counters.sql','utf8'),/interval '14 days'/);
const settings=readFileSync('dist/app.mjs','utf8');for(const label of ['Share anonymous totals','Age and privacy'])assert.ok(privacy.includes(label)&&keeps.includes(label)&&settings.includes(label),label);
// Every server the code can talk to is on the page.
const hosts=new Set();for(const f of ['app','online','tally','cloud','pass','install','download'])for(const m of readFileSync('dist/'+f+'.mjs','utf8').matchAll(/https:\/\/([\w.-]+)/g))if(!/w3\.org$|webkit\.org$/.test(m[1]))hosts.add(m[1]);
assert.deepEqual([...hosts].map(h=>h.split('.').slice(-2).join('.')).sort().filter((x,i,a)=>a.indexOf(x)===i),['github.io','supabase.co']);
// Everything that leaves through the share menu asks door.need() first, own levels too.
{const all=readdirSync('dist').filter(f=>f.endsWith('.mjs')).map(f=>[f,readFileSync('dist/'+f,'utf8')]);
 const sends=all.flatMap(([f,t])=>t.split('\n').filter(l=>/\b(?:sendPass|shareLink)\(/.test(l)&&!/function (?:sendPass|shareLink)\(/.test(l)).map(l=>f+': '+l.trim()));
 assert.ok(sends.length);for(const line of sends)assert.match(line,/door\.need\('share',|env\.allow\(\(\)=>/,line);
 if(existsSync('dist/maker-door.mjs'))assert.match(settings,/askGrownUp=then=>door\.need\('share',then\)/);
 if(existsSync('dist/corner.mjs'))assert.match(settings,/grown:\(\)=>age\.ageGroup\(\)==='grown'/)}
// Every way to wipe or replace a whole game passes the same question: starting over, a file, an older copy, another
// level, the cloud, and another player's game. A new one has to be added here.
{const all=t=>settings.split('\n').filter(l=>l.includes(t));
 assert.match(settings,/case 'reset-confirm':door\.erase\(askReset,corner\.locked\)/);assert.match(settings,/case 'accept-import':door\.erase\(acceptSave,corner\.locked\)/);
 assert.deepEqual(all('askReset').length,2);assert.equal(all('acceptSave').length,3,'only the two confirmed ways');assert.equal(all('vault.replace(').length,2);
 assert.match(settings,/\['cloud-yes','cloud-wipe'\]\.includes\(a\)\)return door\.erase/);assert.match(settings,/guard:\(id,then\)=>door\.erase\(then,corner\.locked\|\|ages\.group\(id\)==='child'\)/);
 assert.match(readFileSync('dist/people-ui.mjs','utf8'),/a==='who-remove'\)guard\(id,/)}
// Offline too, and in the downloaded copy.
const worker=readFileSync('dist/sw.js','utf8');for(const f of [...APPROVED?['privacy.html','terms.html']:['keeps.html'],'legal.css'])assert.ok(worker.includes('"'+f+'"'),f);

// ---- The loading picture shows what the game really does ----
{const how=readFileSync('loading/screen.js','utf8'),rows=[...how.matchAll(/^  (\w+):'([^|']+)\|([01/]+)\|/gm)];assert.equal(rows.length,8);
 const {POWERS}=await import('./dist/engine.mjs');
 for(const [,power,name,shape] of rows){const s={n:8,mask:Array(64).fill(true),tiles:Array.from({length:64},(_,i)=>({c:(Math.floor(i/8)*2+i%8)%5,p:null}))};
  shape.split('/').forEach((r,y)=>[...r].forEach((x,i)=>{if(x==='1')s.tiles[(y+2)*8+i+1].c=5}));
  const made=findMatches(s).filter(g=>s.tiles[g.cells[0]].c===5).map(g=>g.power);assert.ok(made.includes(power),name+' makes '+made);assert.equal(name,POWERS[power])}}

assert.equal(typeof ALL_CHILDREN,'boolean');
console.log('Release state: '+(APPROVED?'approved, with agreement':'not approved, nobody is asked to agree')+'.');
console.log('Ages: three groups, nothing else kept. Totals, links, cloud and both pages agree with them.');
