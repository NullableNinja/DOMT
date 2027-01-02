// The family account without a browser: what is typed, and how the tokens behave. The whole way from the sign-in
// to deleting everything is in tools/accounts-check.cjs, against the real SQL.
import assert from 'node:assert/strict';
import {ACCOUNTS,BOOK,cleanMail,cleanPin,shortMail,createFamily,knock} from './dist/family.mjs';
import {createPeople,FIRST} from './dist/people.mjs';
import {issue} from './dist/online.mjs';
if(!ACCOUNTS)console.log('The sign-in is switched off in this build.');
assert.equal(cleanMail(' A.b+c@Example.org '),'A.b+c@Example.org');for(const bad of ['',null,'a','a@b','a b@c.de','a@b.c','<a@b.de>','a@b.de,c@d.ef'])assert.equal(cleanMail(bad),'',bad);
assert.equal(cleanPin('123 456'),'123456');assert.equal(cleanPin('12345'),'');assert.equal(cleanPin('123456789'),'');
assert.equal(shortMail('grownup@example.org'),'g•••@example.org');
const m=new Map(),storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),key:i=>[...m.keys()][i],get length(){return m.size}};
m.set(FIRST,JSON.stringify({highest:5,stars:{1:3}}));
let t=1800000000000,n=0,mode='fine',renewed=0,sent=[];
const s=()=>({access_token:'a'+ ++n,refresh_token:'r'+n,expires_in:3600,user:{id:'u1'}});
let queue=Promise.resolve();
const family=createFamily({people:createPeople({storage,now:()=>t}),build:'2.9.3',storage,now:()=>t,locks:{request:(_,f)=>queue=queue.catch(()=>{}).then(f)},
 knocking:async path=>{if(path==='verify')return s();if(path.startsWith('token')){renewed++;if(mode==='down')throw issue('offline');if(mode==='no')throw issue('refused',400);return s()}return {}},
 send:async(name,body,{headers})=>{sent.push(headers.Authorization);if(mode==='401'&&headers.Authorization==='Bearer a'+n){mode='fine';throw issue('offline',401)}return {names:false,people:[]}}});
const book=()=>JSON.parse(m.get(BOOK)||'{}');
await assert.rejects(family.look(),{code:'login'});assert.equal(sent.length,0,'Nothing is sent before somebody signs in');
await family.enter('grownup@example.org','123456');assert(family.signedIn);assert(!JSON.stringify([...m]).includes('grownup@'));assert.equal(renewed,0);
// Many requests at the end of an hour use the token that works once only once.
t+=3600000;await Promise.all([family.setNames(true),family.look(),family.setNames(false)]);assert.equal(renewed,1);assert.equal(book().refresh,'r2');
mode='401';await family.look();assert.equal(renewed,2);assert.equal(sent.at(-1),'Bearer a3');
// No network is no reason to sign out. A plain no is.
t+=3600000;mode='down';await assert.rejects(family.look(),{code:'offline'});assert(family.signedIn);
mode='no';await assert.rejects(family.look(),{code:'login'});assert(!family.signedIn);assert(family.lapsed);
// A paused project answers with all sorts of things. Only a plain no ends a sign-in.
const real=globalThis.fetch;
for(const [status,code] of [[540,'offline'],[503,'offline'],[404,'offline'],[429,'busy'],[400,'refused'],[403,'refused']]){globalThis.fetch=async()=>new Response('<html>',{status});await assert.rejects(knock('token',{}),{code},String(status))}
globalThis.fetch=async()=>{throw TypeError('no such host')};await assert.rejects(knock('token',{}),{code:'offline'});globalThis.fetch=real;
// A broken note is no sign-in and no crash.
for(const bad of ['{','[]','{"refresh":5,"links":{"../x":"y"},"off":7}']){m.set(BOOK,bad);assert.equal(family.signedIn,false);assert.equal(family.has('../x'),false)}
console.log('Family account passed: addresses, codes, one renewal at a time, offline stays signed in.');
