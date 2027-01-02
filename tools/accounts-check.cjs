// The family account in real browsers against a real local Postgres. Only the mail and the tokens are a stand-in.
// Needs the database that cloud/accounts-test.sql or accounts-late-test.sql leaves behind (domt_test), and root or the postgres user.
// node tools/accounts-check.cjs <dist> [folder for pictures]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert'),{execFileSync}=require('child_process'),crypto=require('crypto');
const D=path.resolve(process.argv[2]||'dist'),SHOTS=process.argv[3],K='unfolded-save-v1',L='unfolded-people-v1',F='unfolded-family-v1',SITE='https://nullableninja.github.io/DOMT/';
const T={html:'text/html',css:'text/css',mjs:'text/javascript',js:'text/javascript',webp:'image/webp',png:'image/png',svg:'image/svg+xml',woff2:'font/woff2',mp3:'audio/mpeg',json:'application/json',webmanifest:'application/json'};
const ids=process.getuid()===0?{uid:+execFileSync('id',['-u','postgres']),gid:+execFileSync('id',['-g','postgres'])}:{};
const sql=text=>execFileSync('psql',['-qAtX','-v','ON_ERROR_STOP=1','-d','domt_test'],{...ids,cwd:'/',input:text,stdio:['pipe','pipe','pipe']}).toString().trim();
const q=x=>x==null?'null':typeof x==='number'||typeof x==='boolean'?String(x):"'"+String(typeof x==='object'?JSON.stringify(x):x).replace(/'/g,"''")+"'";
// Supabase Auth, as far as the game uses it. A refresh token works once.
const tokens=new Map(),refresh=new Map(),calls=[],secret=[];let old=false,mailed=null,down=false;
const session=(id,email,s=sql(`insert into auth.sessions(user_id) values (${q(id)}) returning id`))=>{const a=crypto.randomUUID(),r=crypto.randomUUID();tokens.set(a,[id,s]);refresh.set(r,[id,email,s]);return {access_token:a,refresh_token:r,expires_in:3600,user:{id,email}}};
const auth=(name,body,token,all)=>{
 if(name==='logout'){const t=tokens.get(token),there=t&&sql(`select 1 from auth.sessions where id=${q(t[1])}`);if(!there)return [403,{error_code:'session_not_found'}];sql(`delete from auth.sessions where ${all?'user_id':'id'}=${q(t[all?0:1])}`);return [204,null]}
 if(name==='otp'){if(!body.create_user&&!sql(`select id from auth.users where email=${q(body.email)}`))return [422,{error_code:'otp_disabled'}];mailed={email:body.email,code:String(crypto.randomInt(1e5,1e6))};return [200,{}]}
 if(name==='verify'){if(body.email!==mailed?.email||body.token!==mailed.code)return [403,{error_code:'otp_expired'}];mailed=null;
  const id=sql(`select id from auth.users where email=${q(body.email)}`)||crypto.randomUUID();sql(`insert into auth.users values (${q(id)},${q(body.email)}) on conflict do nothing`);return [200,session(id,body.email)]}
 if(name==='user'){const t=tokens.get(token);if(!t||!sql(`select 1 from auth.sessions where id=${q(t[1])}`))return [403,{error_code:'session_not_found'}];if(old){old=false;return [400,{error_code:'reauthentication_needed'}]}assert(body.password.length>40&&body.password.length<72);secret.push(body.password);return [200,{}]}
 if(name==='token'){const was=refresh.get(body.refresh_token);if(!was)return [400,{error_code:'refresh_token_not_found'}];refresh.delete(body.refresh_token);return [200,session(...was)]}
 return [204,null]};
const server=async r=>{
 if(down)return r.abort();
 const u=new URL(r.request().url()),name=u.pathname.split('/').pop(),body=r.request().postDataJSON()||{},token=(r.request().headers().authorization||'').slice(7),cors={'access-control-allow-origin':'*','access-control-allow-headers':'*'};
 if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:cors});
 calls.push([name,body]);
 const say=(status,x)=>r.fulfill({status,headers:cors,contentType:'application/json',body:x===null?'':typeof x==='string'?x:JSON.stringify(x)});
 if(u.pathname.includes('/auth/'))return say(...auth(name,body,token,u.searchParams.get('scope')==='global'));
 if(token&&!tokens.has(token))return say(401,{});
 assert.match(name,/^domt_[a-z_]+$/);
 try{return say(200,sql(`begin;${token?`select set_config('request.jwt.claims',${q({sub:tokens.get(token)[0],session_id:tokens.get(token)[1],amr:[{method:'otp',timestamp:1}]})},true) \\g /dev/null\n`:''}set local role ${token?'authenticated':'anon'};\nselect public.${name}(${Object.entries(body).map(([k,v])=>k+'=>'+q(v)).join(',')});\ncommit;`))}catch(e){return say(403,{message:String(e.stderr)})}
};
const saveAt=(n,x={})=>({coins:1240,highest:n,stars:Object.fromEntries(Array.from({length:n-1},(_,i)=>[i+1,2])),streak:2,companions:{0:1,1:2},equipped:1,boosts:{cut:3,cross:3,prism:2},settings:{theme:'dark',music:false,sound:false,motion:false,training:false},mode:'journey',journey:null,trial:null,seen:{},...x});
(async()=>{
 sql("delete from private.taps; delete from auth.users where email like '%@family.test'");
 const b=await chromium.launch(),errors=[];
 const device=async(n,{size=[393,852]}={})=>{
  const c=await b.newContext({viewport:{width:size[0],height:size[1]},serviceWorkers:'block',reducedMotion:'reduce'});
  await c.route('https://nullableninja.github.io/**',r=>{const u=new URL(r.request().url()).pathname.replace('/DOMT/','')||'index.html';if(u==='seed')return r.fulfill({body:'<p>',contentType:'text/html'});
   try{let f=fs.readFileSync(D+'/'+u);if(u==='family.mjs'){f=f.toString().replace('ACCOUNTS=false','ACCOUNTS=true');assert(f.includes('ACCOUNTS=true'))}r.fulfill({body:f,contentType:T[u.split('.').pop()]})}catch{r.fulfill({status:404,body:''})}});
  await c.route('https://*.supabase.co/**',server);
  const p=await c.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.message));
  await p.goto(SITE+'seed');await p.evaluate(([k,s])=>{if(s)localStorage[k]=JSON.stringify(s);localStorage[k+'-age-v1']='{"group":"grown"}'},[K,n&&saveAt(n)]);await start(p);return p};
 const start=async p=>{await p.goto(SITE);await p.waitForSelector('.hm-play');await p.waitForTimeout(300)};
 const clear=async(p,stay)=>{for(let i=0;i<9&&!await p.locator('#modal').isHidden();i++){await p.waitForTimeout(560);if(await p.locator('#modal .ag').count()){for(const k of {age:['n3','n0','age','agree'],agree:['agree'],grownup:['later']}[await p.locator('#modal .ag').getAttribute('data-step')]){const b=p.locator('#modal [data-action=age][data-id='+k+']');if(k==='agree'&&!await b.count())continue;await b.click();await p.waitForTimeout(80)}await p.waitForTimeout(600);if(!stay&&!await p.locator('.hm-play').count())await start(p);continue}const go=p.locator('#modal :is(.dk-go,.close)');await(await go.count()?go.first():p.locator('#modal button').last()).click().catch(()=>{});await p.waitForTimeout(150)}};
 const tap=(p,s)=>p.locator(s).first().click(),disk=async(p,k)=>JSON.parse(await p.evaluate(k=>localStorage[k]??'null',k)),title=(p,t)=>p.waitForFunction(t=>document.querySelector('#modal h2')?.innerText===t,t);
 const shot=async(p,n)=>{if(SHOTS){await p.waitForTimeout(300);await p.screenshot({path:SHOTS+'/fa-'+n+'.png'})}};
 const grownup=async p=>{await clear(p);await tap(p,'[data-action=settings]');await tap(p,'[data-action=fam]');await shot(p,'1-gate');const [x,y]=(await p.locator('label[for=faSum]').innerText()).match(/\d+/g);await p.fill('#faSum',String(x*y));await tap(p,'[data-action=fam-sum]')};
 const signIn=async(p,mail)=>{await grownup(p);await title(p,'Save for the family');await p.fill('#faMail',mail);await shot(p,'2-mail');await tap(p,'[data-action=fam-send]');await title(p,'Check your email');await p.fill('#faPin',mailed.code);await shot(p,'3-code');await tap(p,'[data-action=fam-enter]')};
 const people=()=>JSON.parse(sql("select coalesce(json_agg(p order by person),'[]') from (select person,face,name,gone,(select count(*) from private.family_saves s where s.person=p.person and s.owner=p.owner) as saves,(select max(payload::json->>'highest') from private.family_saves s where s.person=p.person and s.owner=p.owner) as highest from private.family_people p join auth.users u on u.id=p.owner where u.email='a@family.test') p"));
 const until=async(f,what)=>{for(let i=0;i<60;i++){if(await f())return;await new Promise(r=>setTimeout(r,150))}assert.fail(what)};
 const say=x=>console.log('ok  '+x);

 // A child meets a sum first. Nobody who does not sign in talks to the account.
 const A=await device(45);await clear(A);await tap(A,'[data-action=settings]');await tap(A,'[data-action=fam]');await A.fill('#faSum','1');await tap(A,'[data-action=fam-sum]');assert.equal(await A.locator('#faMail').count(),0);
 assert(!calls.some(([n])=>/family|otp/.test(n)));say('a sum stands before the email, and nothing was sent');
 // A second player on this device, then the first sign-in with a wrong code on the way.
 const mia='aaaaaaaa';await A.evaluate(([L,K,s,mia])=>{localStorage[L]=JSON.stringify({v:1,on:mia,seen:Date.now(),people:[{id:'first',face:0,name:'Dad',at:0},{id:mia,face:13,name:'Mia',at:1}]});localStorage[K+'~'+mia]=JSON.stringify(s);localStorage[K+'~'+mia+'-age-v1']='{"group":"grown"}'},[L,K,saveAt(12),mia]);await start(A);await clear(A);{await tap(A,'.pp-me');const r=A.waitForEvent('load');await tap(A,'.pp-card[data-id=first]');await r;await A.waitForSelector('.hm-play')}
 await grownup(A);await A.fill('#faMail','nonsense');await tap(A,'[data-action=fam-send]');assert.match(await A.locator('.fa-note').innerText(),/email address/);
 await A.fill('#faMail','a@family.test');await tap(A,'[data-action=fam-send]');await title(A,'Check your email');await A.fill('#faPin','000000');await tap(A,'[data-action=fam-enter]');await A.waitForFunction(()=>/didn’t work/.test(document.querySelector('.fa-note')?.innerText));
 assert.equal(await A.locator('#modal [data-action=close]').count(),1);await tap(A,'[data-action=fam-send]');assert.match(await A.locator('.fa-note').innerText(),/after a minute/);
 await A.evaluate(()=>{const real=Date.now;Date.now=()=>real()+61000});await tap(A,'[data-action=fam-send]');await A.waitForSelector('.fa-dialog .text-btn[data-action=close]');assert.match(await A.locator('.fa-dialog').innerText(),/try again tomorrow/);await shot(A,'10-nothing');
 await A.fill('#faPin',mailed.code.slice(0,3)+' '+mailed.code.slice(3));await tap(A,'[data-action=fam-enter]');await title(A,'Who is who?');assert.deepEqual(people(),[],'Nothing goes up before a yes');await shot(A,'4-who');
 await tap(A,'[data-action=fam-arrange]');await title(A,'Family account');await until(()=>people().length===2&&people().every(p=>p.saves>0),'both games saved');
 assert.deepEqual(people().map(p=>[p.name,p.highest]).sort((a,b)=>a[1]-b[1]),[[null,'12'],[null,'45']]);assert(!JSON.stringify(calls).includes('Mia'),'The nickname never left the device');assert(!(await A.evaluate(()=>JSON.stringify(localStorage))).includes('a@family.test'),'The address is not kept in full');await shot(A,'5-account');
 say('both games are saved, no nickname left the device');

 // A new phone: the empty game makes room, everybody is there.
 const B=await device(0);await signIn(B,'a@family.test');await title(B,'Who is who?');const moved=B.waitForEvent('load');await tap(B,'[data-action=fam-arrange]');await moved;await B.waitForSelector('.hm-play');
 const games=async p=>{const l=await disk(p,L),out=[];for(const x of l?.people||[{id:'first'}])if(!x.gone)out.push((await disk(p,x.id==='first'?K:K+'~'+x.id))?.highest);return out.sort((a,b)=>a-b)};
 await until(async()=>JSON.stringify(await games(B))==='[12,45]','both on the new phone');assert.equal((await disk(B,L)).people.length,2);say('a new phone has both players and no empty one');

 // Progress on one device arrives on the other by itself. Two different futures ask.
 const at=async(p,level)=>{for(const x of (await disk(p,L)).people){const k=x.id==='first'?K:K+'~'+x.id;if((await disk(p,k))?.highest===level)return {id:x.id,k}}};
 const play=async(p,id)=>{const l=await disk(p,L);if(l.on!==id){await clear(p);await tap(p,'.pp-me');const r=p.waitForEvent('load');await tap(p,'.pp-card[data-id="'+id+'"]');await r;await p.waitForSelector('.hm-play')}};
 const edit=async(p,k,f)=>{await p.goto(SITE+'seed');await p.evaluate(([k,f])=>{const s=JSON.parse(localStorage[k]);new Function('s',f)(s);localStorage[k]=JSON.stringify(s);localStorage.removeItem(k+'-recovery')},[k,f]);await start(p)};
 const b45=await at(B,45),a45=await at(A,45);await play(B,b45.id);await start(A);
 await edit(B,b45.k,'s.highest=46;s.stars[45]=3;s.journey=null');await until(()=>people().some(p=>p.highest==='46'),'B saves 46');
 await start(A);await clear(A);await until(async()=>(await disk(A,a45.k)).highest===46,'A gets 46 by itself');say('progress reaches the other device by itself');
 await start(A);down=true;await edit(A,a45.k,'s.highest=47;s.stars[46]=1;s.journey=null');await edit(B,b45.k,'s.highest=47;s.stars[46]=3;s.stars[2]=3;s.journey=null');assert.equal(await B.locator('.hm-play').count(),1,'Plays on without a network');
 down=false;await start(B);await until(()=>people().some(p=>p.highest==='47'),'B saves 47');await start(A);await until(async()=>await A.locator('.sync-alert').count(),'A is told');assert.equal((await disk(A,a45.k)).stars[46],1);
 await clear(A);await tap(A,'[data-action=settings]');await tap(A,'[data-action=cloud]');await A.waitForSelector('[data-action=cloud-pull]');assert.equal(await A.locator('.sync-code,[data-action=cloud-enter],[data-action=cloud-erase]').count(),0);await shot(A,'6-conflict');
 await tap(A,'[data-action=cloud-pull]');const pulled=A.waitForEvent('load');await tap(A,'[data-action=cloud-yes]');await pulled;await A.waitForSelector('.hm-play');assert.equal((await disk(A,a45.k)).stars[46],3);say('offline play goes on, and two futures are asked about');

 // Nicknames after a yes, gone after a no.
 await grownup(A);await title(A,'Family account');await A.check('#faNames');await until(()=>people().some(p=>p.name==='Mia'),'the nickname is saved');await title(A,'Family account');await start(B);await until(async()=>(await disk(B,L)).people.some(p=>p.name==='Mia'),'B knows Mia');
 await A.uncheck('#faNames');await until(()=>people().every(p=>p.name===null),'nicknames deleted');await title(A,'Family account');say('nicknames follow the switch');
 // An old token is renewed once, a refused one is retried, a dead one only ends the sign-in.
 const before=calls.filter(c=>c[0]==='token').length;await A.evaluate(F=>{const d=JSON.parse(localStorage[F]);d.until=0;localStorage[F]=JSON.stringify(d)},F);await start(A);await until(()=>calls.filter(c=>c[0]==='token').length>before,'renewed');await A.waitForTimeout(700);assert.equal(calls.filter(c=>c[0]==='token').length,before+1);assert((await disk(A,F)).refresh);
 tokens.clear();await start(A);await A.waitForTimeout(900);assert.equal(calls.filter(c=>c[0]==='token').length,before+2);assert((await disk(A,F)).refresh);
 tokens.clear();refresh.clear();await start(A);await until(async()=>!(await disk(A,F)).refresh,'signed out');assert.equal((await disk(A,a45.k)).highest,47);
 await clear(A);await tap(A,'[data-action=settings]');assert.match(await A.locator('[data-action=fam]').innerText(),/Sign in again/);await tap(A,'#modal .close');
 await signIn(A,'a@family.test');await title(A,'Family account');assert.equal((await disk(A,L)).people.length,2);{const n=+sql("select count(*) from auth.sessions s join auth.users u on u.id=s.user_id where u.email='a@family.test'");await tap(A,'[data-action=fam-bye]');await title(A,'Signed out');assert.equal(+sql("select count(*) from auth.sessions s join auth.users u on u.id=s.user_id where u.email='a@family.test'"),n-1);await tap(A,'#modal .primary');await signIn(A,'a@family.test');await title(A,'Family account')}
 say('tokens: renewed once, retried once, and a dead one costs no game');

 // Taking somebody out leaves the game where it is, and putting back joins it again.
 const row=await A.evaluate(()=>[...document.querySelectorAll('[data-action=fam-out]')].find(b=>/Mia/.test(b.getAttribute('aria-label'))).dataset.id);
 await tap(A,'[data-action=fam-out][data-id="'+row+'"]');await tap(A,'[data-action=fam-sure]');assert.equal(people().filter(p=>p.gone).length,0);await tap(A,'[data-action=fam-gone]');await title(A,'Family account');assert.equal(people().filter(p=>p.gone).length,1);assert.deepEqual(await games(A),[12,47]);
 assert.equal(await A.locator('[data-action=fam-forget]').count(),1);await tap(A,'[data-action=fam-back]');await until(async()=>people().every(p=>!p.gone)&&Object.keys((await disk(A,F)).links).length===2,'back');assert.equal((await disk(A,L)).people.length,2,'Nobody is there twice');say('taken out and put back');

 // A save with a code comes into the account. The code itself stays as it was.
 const C=await device(30);await clear(C);await tap(C,'[data-action=settings]');await tap(C,'[data-action=cloud]');await tap(C,'[data-action=cloud-start]');await C.waitForSelector('.sync-code');const code=await C.evaluate(K=>localStorage[K+'-code-v1'],K);await tap(C,'#modal .close');
 await signIn(C,'a@family.test');await title(C,'Who is who?');assert.equal(await C.locator('[data-who]').count(),1);assert.equal(await C.locator('[data-who] option').count(),4);await shot(C,'7-same');await tap(C,'[data-action=fam-arrange]');await title(C,'Family account');
 await until(()=>people().length===3&&people().some(p=>p.highest==='30'),'the third game');assert.equal((await disk(C,L)).people.length,3);assert.match((await disk(C,K+'-sync-v1'))?.account||'',/^family:/);assert.equal(JSON.parse(sql(`select public.domt_load(${q(code)})`)).save.highest,30);assert.equal(await C.evaluate(K=>localStorage[K+'-code-v1'],K),code);say('a save with a code joins, and the code still opens its copy');

 // A child's game goes up only after a clear yes, and a child's player is never offered the sign-in.
 const E=await device(5);await E.evaluate(([L,K,s])=>{localStorage[L]=JSON.stringify({v:1,on:'bbbbbbbb',seen:Date.now(),people:[{id:'first',face:0,name:'Mum',at:0},{id:'bbbbbbbb',face:10,name:'Kit',at:1}]});localStorage[K+'~bbbbbbbb']=JSON.stringify(s);localStorage[K+'~bbbbbbbb-age-v1']='{"group":"child"}';},[L,K,saveAt(6)]);await start(E);
 await clear(E);await tap(E,'[data-action=settings]');assert.equal(await E.locator('[data-action=fam]').count(),0,'Not offered to a child');await tap(E,'#modal .close');{await tap(E,'.pp-me');const r=E.waitForEvent('load');await tap(E,'.pp-card[data-id=first]');await r;await E.waitForSelector('.hm-play')}
 await signIn(E,'c@family.test');await title(E,'Who is who?');assert.equal(await E.locator('[data-who=bbbbbbbb]').inputValue(),'off');await shot(E,'9-child');await tap(E,'[data-action=fam-arrange]');await title(E,'Family account');
 const kids=()=>sql("select string_agg(face::text,',' order by face) from private.family_people p join auth.users u on u.id=p.owner where u.email='c@family.test'");assert.equal(kids(),'0');await start(E);await E.waitForTimeout(700);assert.equal(kids(),'0','Not by itself either');
 await grownup(E);await title(E,'Family account');await tap(E,'[data-action=fam-take]');await until(()=>kids()==='0,10','after a yes');assert(!calls.some(([,b])=>JSON.stringify(b).includes('"child"')),'The age group stays here');say('a child’s game goes up only after a clear yes');
 // Sign out everywhere, from a device that the server still knows and from one it does not.
 await tap(E,'[data-action=fam-all]');await title(E,'Signed out everywhere');assert.equal(sql("select count(*) from auth.sessions s join auth.users u on u.id=s.user_id where u.email='c@family.test'"),'0');await tap(E,'#modal .primary');assert.equal(secret.length,1,'A password nobody knows takes the place of any other');
 await signIn(E,'c@family.test');await title(E,'Family account');sql("delete from auth.sessions s using auth.users u where u.id=s.user_id and u.email='c@family.test'");await tap(E,'[data-action=fam-all]');await title(E,'Save for the family');assert.match(await E.locator('.fa-note').innerText(),/sign in once more/);
 // The server wants a newer sign-in before it changes a password: nobody is told that all devices are out.
 await E.fill('#faMail','c@family.test');await tap(E,'[data-action=fam-send]');await title(E,'Check your email');await E.fill('#faPin',mailed.code);await tap(E,'[data-action=fam-enter]');await title(E,'Family account');old=true;const n=calls.filter(c=>c[0]==='logout').length;await tap(E,'[data-action=fam-all]');await title(E,'Save for the family');assert.match(await E.locator('.fa-note').innerText(),/sign in once more/);assert.equal(old,false);assert.equal(calls.filter(c=>c[0]==='logout').length,n,'Not signed out with the old password in place');say('sign out everywhere, or a plain word why not yet');
 // A child was here first. Another answer about the age starts no account, but the grown-up's own one opens.
 const G=await device(7);await G.evaluate(([L,K,s])=>{localStorage[L]=JSON.stringify({v:1,on:'cccccccc',seen:Date.now(),people:[{id:'first',face:0,name:'Kit',at:0},{id:'cccccccc',face:10,name:'Big',at:5}]});localStorage[K+'~cccccccc']=JSON.stringify(s);localStorage[K+'~cccccccc-age-v1']='{"group":"grown"}';localStorage[K+'-age-v1']='{"group":"child"}'},[L,K,saveAt(3)]);await start(G);
 await grownup(G);await title(G,'Save for the family');assert.match(await G.locator('.fa-dialog').innerText(),/stay only on this device, unless you add them/);await G.fill('#faMail','new@family.test');await tap(G,'[data-action=fam-send]');await G.waitForFunction(()=>/can’t find a family account/.test(document.querySelector('.fa-note')?.innerText));assert.equal(sql("select count(*) from auth.users where email='new@family.test'"),'0');
 await G.fill('#faMail','c@family.test');await tap(G,'[data-action=fam-send]');await title(G,'Check your email');await G.fill('#faPin',mailed.code);await tap(G,'[data-action=fam-enter]');await title(G,'Who is who?');assert.equal(await G.locator('[data-who=first]').inputValue(),'off','The child stays here');await shot(G,'11-join');await tap(G,'[data-action=fam-arrange]');await title(G,'Family account');await G.waitForTimeout(600);assert.equal(kids(),'0,10','Nobody went up unasked');assert((await disk(G,L)).people.length>=3,'The account is here too');
 for(const age of ['{"group":"teen"}','']){await G.evaluate(([k,v])=>{v?localStorage[k]=v:localStorage.removeItem(k)},[K+'~cccccccc-age-v1',age]);await start(G);await clear(G);await tap(G,'[data-action=settings]');assert.equal(await G.locator('[data-action=fam]').count(),0,'Row for '+age)}
 // Even a button from somewhere else leads nowhere, and offers no way around.
 await G.evaluate(()=>{const b=document.createElement('button');b.dataset.action='fam';document.querySelector('#modal .dialog').append(b);b.click()});await title(G,'For grown-ups');assert.equal(await G.locator('#modal :is(#faMail,#faSum,[data-action=who-add],[data-action=who])').count(),0);say('under 16 or not asked: no sign-in and no way around it');

 // Delete: the server is empty, every game is still here, other devices notice.
 sql("update auth.sessions s set created_at=now()-interval '11 minutes' from auth.users u where u.id=s.user_id and u.email='a@family.test'");await tap(C,'[data-action=fam-erase]');await tap(C,'[data-action=fam-wipe]');await tap(C,'[data-action=fam-wiped]');await title(C,'Save for the family');assert.match(await C.locator('.fa-note').innerText(),/within ten minutes/);assert.equal(people().length,3,'Nothing deleted yet');
 await C.fill('#faMail','a@family.test');await tap(C,'[data-action=fam-send]');await title(C,'Check your email');await C.fill('#faPin',mailed.code);await tap(C,'[data-action=fam-enter]');await title(C,'Family account');await tap(C,'[data-action=fam-erase]');await shot(C,'8-delete');await tap(C,'[data-action=fam-wipe]');await tap(C,'[data-action=fam-wiped]');await title(C,'All deleted');
 assert.equal(sql("select count(*) from auth.users where email='a@family.test'"),'0');assert.deepEqual(people(),[]);assert.equal(await disk(C,F),null);assert.deepEqual(await games(C),[12,30,47]);
 await start(B);await until(async()=>!(await disk(B,F)).refresh,'B notices');assert.deepEqual(await games(B),[12,47]);assert.equal(await B.locator('.hm-play').count(),1);say('delete empties the account and no device loses a game');
 assert.deepEqual(errors,[]);await b.close()
})().catch(e=>{console.error(e);process.exit(1)});
