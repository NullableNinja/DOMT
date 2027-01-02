// The age group and who agreed: what each group may do, what is kept, and that the pages say the same as the code.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createAge,groupOf,validAge,TERMS,TEEN,GROWN} from './dist/age.mjs';
import {askAge,askAgree,askGrownUp,askSum,newSum,createPad} from './dist/age-ui.mjs';
import {createStats} from './dist/online.mjs';
import {createTally} from './dist/tally.mjs';
const disk=()=>{const m=new Map();return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>{m.set(k,String(v))},removeItem:k=>{m.delete(k)},m}};
const KEY='unfolded-save-v1';

// ---- Groups ----
assert.deepEqual([1,12,13,15,16,99].map(groupOf),['child','child','teen','teen','grown','grown']);
assert.equal(TEEN,13);assert.equal(GROWN,16);
for(const n of [0,-3,121,1.5,NaN,null,'12'])assert.equal(validAge(n),false,String(n));

// ---- Nobody has answered: the most careful answer everywhere ----
{const a=createAge({key:KEY,storage:disk()});
 assert.equal(a.ageGroup(),null);assert.equal(a.agree(),false,'nothing to agree to before the age');
 assert.deepEqual([a.mayShare(),a.mayUseCloud(),a.mayUseEmail(),a.mayCount(),a.agreed(),a.met()],[false,false,false,false,null,false])}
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
for(const [n,email,first] of [[14,false,false],[16,true,true]]){const a=createAge({key:KEY,storage:disk()});a.answer(n);a.agree();
 assert.deepEqual([a.mayShare(),a.mayUseCloud(),a.mayCount(),a.mayUseEmail(),a.countsAtFirst()],[true,true,true,email,first]);
 assert.equal(a.open('cloud'),false)}
// ---- What is kept: a group, never the number ----
for(let n=1;n<=120;n++){const d=disk(),a=createAge({key:KEY,storage:d});a.answer(n);a.agree(n<13?'adult':'self');a.meet();
 const kept=JSON.parse(d.getItem(a.slot));assert.equal(d.m.size,1);
 assert.deepEqual(Object.keys(kept).sort(),['by','group','met','ok','terms']);
 assert.ok(!Object.values(kept).some(v=>v===n||v===String(n)),'age '+n+' is not kept')}
// ---- Profiles do not see each other, and a new version is noticed ----
{const d=disk(),a=createAge({key:KEY,storage:d}),b=createAge({key:KEY,storage:d,who:'p2'});a.answer(40);a.agree();a.meet();
 assert.equal(b.ageGroup(),null);b.answer(6);assert.equal(a.ageGroup(),'grown');
 const later=createAge({key:KEY,storage:d,terms:'2028-01'});assert.equal(later.current(),false);assert.equal(later.met(),false);assert.equal(later.ageGroup(),'grown')}
// ---- Damaged or edited notes never open anything ----
for(const raw of ['','[]','null','{"group":"boss"}','{"ok":["cloud"]}','{"group":"child","by":"self","terms":"2027-01","ok":"cloud"}','{"by":"self","terms":"2027-01"}']){
 const d=disk();d.setItem(KEY+'-age-v1',raw);const a=createAge({key:KEY,storage:d});
 assert.deepEqual([a.mayShare(),a.mayUseCloud(),a.mayCount(),a.agreed()],[false,false,false,null],raw)}
// A browser that stores nothing still works until the tab closes.
{const a=createAge({key:KEY,storage:{getItem(){throw 1},setItem(){throw 1}}});a.answer(20);a.agree();assert.equal(a.current(),true)}

// ---- Totals obey it, even where an old switch says on ----
for(const n of [null,9,14,30]){
 const d=disk(),a=createAge({key:KEY,storage:d}),sent=[];
 d.setItem(KEY+'-stats-v1',JSON.stringify({on:true,queue:[{m:'journey',l:3,e:'win'}]}));
 const stats=createStats({key:KEY,storage:d,may:a.mayCount,send:async(f,b)=>{sent.push([f,b]);return {ok:true}},online:()=>true}),book=createTally({key:KEY,stats,today:()=>20500,storage:d,send:async(f,b)=>{sent.push([f,b]);return {ok:true}}});
 book.visit();await stats.flush(true);await book.flush();assert.equal(sent.length,0,'nothing before an answer');
 assert.equal(d.getItem(KEY+'-tally-v1'),null,'and nothing noted');
 if(n===null)continue;
 a.answer(n);if(!a.countsAtFirst()){stats.set(false);book.clear()}
 book.visit();await stats.flush(true);await book.flush();
 assert.equal(sent.length,n===30?2:0,'age '+n);
 stats.set(true);assert.equal(stats.on,n>=13,'a switch cannot open what the group closes')}

// ---- The question gives nothing away ----
{const text=askAge('').replace(/<[^>]*>/g,' ');
 assert.doesNotMatch(text,/13|16|18|under|over|child|grown|parent|agree|older|young/i,'no hint');assert.doesNotMatch(askAge(''),/value=|selected|checked/);
 assert.match(askAgree('','Play'),/By playing you agree/);assert.doesNotMatch(askAgree('','Play')+askGrownUp('','Play'),/checkbox/);
 for(const page of ['terms.html','privacy.html'])assert.ok(askAgree('','x').includes(page)&&askGrownUp('','x').includes(page));
 for(let i=0;i<50;i++){const s=newSum();assert.ok(s.answer>=36&&s.answer<=81);assert.doesNotMatch(askSum('',s,'').replace(/<[^>]*>/g,' ').split('1')[0],/\d/,'in words')}}
// ---- The pad ----
{const el=()=>({innerHTML:'',textContent:'',setAttribute(){}}),parts={'#ageSlip':el(),'.ag-ok':el(),'#ageNote':el()},pad=createPad({querySelector:q=>parts[q]});
 pad.press('n0');assert.equal(pad.value,null,'no leading zero');for(const k of ['n3','n4','back','n5'])pad.press(k);assert.equal(pad.age(),35);
 for(const k of ['n9','n9'])pad.press(k);assert.equal(pad.age(),null,'359 is no age');assert.equal(pad.value,null)}

// ---- The pages say what the code does ----
const privacy=readFileSync('dist/privacy.html','utf8'),terms=readFileSync('dist/terms.html','utf8'),code=readFileSync('dist/online.mjs','utf8'),sql=readFileSync('cloud/public-schema.sql','utf8');
for(const page of [privacy,terms]){assert.ok(page.includes('Version '+TERMS),'same version as the code');assert.match(page,/DRAFT/);assert.match(page,/For kids/);
 assert.doesNotMatch(page,/[\w.+-]+@[\w-]+\.\w/,'no real address');assert.doesNotMatch(page,/src="http|href="http|@import/,'nothing from elsewhere')}
assert.match(privacy,/three newest copies/);assert.match(sql,/revision <= v_top - 2/);
assert.match(privacy,/20 letters and numbers/);assert.match(code,/Uint8Array\(20\)/);
assert.match(privacy,/14 days/);assert.match(readFileSync('cloud/0002-counters.sql','utf8'),/interval '14 days'/);
const settings=readFileSync('dist/app.mjs','utf8');for(const label of ['Share anonymous totals','Age and privacy'])assert.ok(privacy.includes(label)&&settings.includes(label),label);
// Every server the code can talk to is on the page.
const hosts=new Set();for(const f of ['app','online','tally','cloud','pass','install','download'])for(const m of readFileSync('dist/'+f+'.mjs','utf8').matchAll(/https:\/\/([\w.-]+)/g))if(!/w3\.org$|webkit\.org$/.test(m[1]))hosts.add(m[1]);
assert.deepEqual([...hosts].map(h=>h.split('.').slice(-2).join('.')).sort().filter((x,i,a)=>a.indexOf(x)===i),['github.io','supabase.co']);
// Offline too, and in the downloaded copy.
const worker=readFileSync('dist/sw.js','utf8');for(const f of ['privacy.html','terms.html','legal.css'])assert.ok(worker.includes('"'+f+'"'),f);
console.log('Ages: three groups, nothing else kept. Totals, links, cloud and both pages agree with them.');
