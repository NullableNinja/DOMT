// Attacks on the family account against the real Supabase Auth server, on a throwaway local database.
// node tools/auth-server-check.cjs <auth program> <its source folder, for the migrations> [other 0004 file]
// Supabase Auth is open source (github.com/supabase/auth, `go build`). Needs root and a local Postgres.
// Mail goes to a small SMTP server in here, so codes are real and nothing leaves this machine.
const net=require('net'),fs=require('fs'),path=require('path'),assert=require('assert'),{execFileSync,spawn}=require('child_process');
const [BIN,SRC]=process.argv.slice(2,4).map(x=>path.resolve(x)),C=path.resolve(__dirname,'../cloud'),FILE=path.resolve(process.argv[4]||C+'/0004-accounts.sql'),DB='domt_auth',PORT=19999,MAIL=12525;
const ids={uid:+execFileSync('id',['-u','postgres']),gid:+execFileSync('id',['-g','postgres'])};
const psql=(text,db=DB)=>execFileSync('psql',['-qAtX','-v','ON_ERROR_STOP=1','-d',db],{...ids,cwd:'/',input:text,stdio:['pipe','pipe','pipe']}).toString().trim();
const q=x=>"'"+String(x).replace(/'/g,"''")+"'",wait=ms=>new Promise(r=>setTimeout(r,ms));
const mails=[];
const smtp=net.createServer(s=>{let data=null;s.on('error',()=>{});s.write('220 here\r\n');let rest='';s.on('data',d=>{rest+=d;let i;while((i=rest.indexOf('\r\n'))>=0){const l=rest.slice(0,i);rest=rest.slice(i+2);
 if(data!==null){if(l==='.'){mails.push(data);data=null;s.write('250 ok\r\n')}else data+=l+'\n';continue}
 if(/^DATA/i.test(l)){data='';s.write('354 go\r\n')}else if(/^QUIT/i.test(l)){s.write('221 bye\r\n');s.end()}else s.write('250 ok\r\n')}})});
const api=async(method,url,body,token)=>{const r=await fetch('http://127.0.0.1:'+PORT+'/'+url,{method,headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:body&&JSON.stringify(body)});return {status:r.status,...(await r.json().catch(()=>({})))}};
// What PostgREST does with a token: check it, then hand its claims to the database. Here Auth has just signed it.
const claims=t=>JSON.parse(Buffer.from(t.split('.')[1],'base64url')),rpc=(t,call)=>JSON.parse(psql(`begin;select set_config('request.jwt.claims',${q(JSON.stringify(claims(t)))},true) \\g /dev/null\nset local role authenticated;select public.${call};commit;`));
// LOOSE=1: the settings as Supabase delivers them, to see what they let through.
const LOOSE=process.env.LOOSE==='1';
let bad=0;const check=(what,ok,more='')=>{console.log((ok?'ok    ':'OPEN  ')+what+(more?'  ['+more+']':''));if(!ok)bad++};
(async()=>{
 for(const r of ['anon','authenticated','service_role'])psql(`do $$ begin if not exists(select from pg_roles where rolname='${r}') then create role ${r} nologin; end if; end $$`,'postgres');
 psql(`drop database if exists ${DB}`,'postgres');psql(`create database ${DB}`,'postgres');
 psql("do $$ begin if not exists(select from pg_roles where rolname='supabase_auth_admin') then create user supabase_auth_admin noinherit createrole login password 'root'; end if; end $$; alter user supabase_auth_admin set search_path='auth'; create schema auth authorization supabase_auth_admin; grant usage on schema auth to anon, authenticated, service_role; grant create on database "+DB+" to supabase_auth_admin");
 await new Promise(r=>smtp.listen(MAIL,'127.0.0.1',r));
 const env={PATH:process.env.PATH,GOTRUE_JWT_SECRET:'a-local-secret-that-is-long-enough-for-this',GOTRUE_JWT_EXP:'3600',GOTRUE_JWT_AUD:'authenticated',GOTRUE_JWT_DEFAULT_GROUP_NAME:'authenticated',GOTRUE_DB_DRIVER:'postgres',DB_NAMESPACE:'auth',DATABASE_URL:`postgres://supabase_auth_admin:root@127.0.0.1:5432/${DB}?sslmode=disable`,API_EXTERNAL_URL:'http://127.0.0.1:'+PORT,GOTRUE_API_HOST:'127.0.0.1',PORT:String(PORT),GOTRUE_SITE_URL:'http://127.0.0.1/',
  GOTRUE_SMTP_HOST:'127.0.0.1',GOTRUE_SMTP_PORT:String(MAIL),GOTRUE_SMTP_ADMIN_EMAIL:'no-reply@here.test',GOTRUE_SMTP_SENDER_NAME:'here',GOTRUE_SMTP_MAX_FREQUENCY:'1s',GOTRUE_MAILER_AUTOCONFIRM:'false',GOTRUE_MAILER_OTP_LENGTH:'8',GOTRUE_MAILER_OTP_EXP:'600',GOTRUE_MAILER_SECURE_EMAIL_CHANGE_ENABLED:'true',GOTRUE_EXTERNAL_EMAIL_ENABLED:'true',GOTRUE_RATE_LIMIT_EMAIL_SENT:'1000',GOTRUE_LOG_LEVEL:'error',GOTRUE_DB_MIGRATIONS_PATH:SRC+'/migrations',GOTRUE_DISABLE_SIGNUP:'false',GOTRUE_MFA_TOTP_ENROLL_ENABLED:String(LOOSE),GOTRUE_MFA_TOTP_VERIFY_ENABLED:String(LOOSE)};
 const tpl=net.createServer(s=>{s.once('data',d=>s.end('HTTP/1.1 200 OK\r\nContent-Type: text/html\r\nConnection: close\r\n\r\n'+(!/EMAIL_CHANGE/.test(d)?'<p>CODE {{ .Token }}</p>':LOOSE?'<p>LINK {{ .ConfirmationURL }} END</p>':'<p>Somebody tried to change the address.</p>')))});await new Promise(r=>tpl.listen(12526,'127.0.0.1',r));
 for(const t of ['CONFIRMATION','MAGIC_LINK','RECOVERY','EMAIL_CHANGE'])env['GOTRUE_MAILER_TEMPLATES_'+t]='http://127.0.0.1:12526/'+t;
 const out=fs.openSync(path.join(require('os').tmpdir(),'domt-auth.log'),'w');
 execFileSync(BIN,['migrate'],{env,cwd:SRC,stdio:['ignore',out,out]});
 const srv=spawn(BIN,['serve'],{env,cwd:SRC,stdio:['ignore',out,out]});
 try{
  for(let i=0;;i++){try{if((await api('GET','health')).status===200)break}catch{}assert(i<60,'The server did not start');await wait(250)}
  psql(fs.readFileSync(C+'/public-schema.sql','utf8'));psql(fs.readFileSync(FILE,'utf8'));
  const code=async(mail,from)=>{for(let i=0;i<40;i++){const m=mails.slice(from).find(m=>m.toLowerCase().includes('to: '+mail)||m.includes('<'+mail+'>'));if(m){const c=/CODE (?:=\n)?(\d+)/.exec(m.replace(/=\n/g,''));if(c)return c[1]}await wait(100)}throw Error('No mail for '+mail)};
  const signIn=async(mail,create=true)=>{const n=mails.length,a=await api('POST','otp',{email:mail,create_user:create});assert.equal(a.status,200,JSON.stringify(a));const pin=await code(mail,n),r=await api('POST','verify',{type:'email',email:mail,token:pin});assert.equal(r.status,200,JSON.stringify(r));return {...r,pin}};
  const A='grownup@family.test',a=await signIn(A);
  check('a code of eight digits signs in',a.pin.length===8&&rpc(a.access_token,'domt_family()').people?.length===0,JSON.stringify(claims(a.access_token).amr));
  rpc(a.access_token,"domt_family_person('aaaaaaaa',1)");rpc(a.access_token,`domt_family_store('aaaaaaaa',0,'{"highest":5,"version":2}')`);
  const again=await api('POST','token?grant_type=refresh_token',{refresh_token:a.refresh_token});
  check('a renewed token still works',rpc(again.access_token,'domt_family()').people?.length===1,JSON.stringify(claims(again.access_token).amr));
  await wait(1100);const second=await signIn(A);check('the known address on a second device',rpc(second.access_token,'domt_family()').people?.length===1);
  // 1. A token read once. Set a password, sign everybody out, come back with the password.
  const put=await api('PUT','user',{password:'Stolen-pass-123!'},again.access_token);
  // A new password ends the owner's other sign-ins, so this may fail. The game then asks for a new sign-in first.
  const out1=await api('POST','logout?scope=global',{},second.access_token);console.log('note  signing out everywhere from a device that was thrown out answers '+out1.status);
  await wait(1100);const owner=await signIn(A),out2=await api('POST','logout?scope=global',{},owner.access_token);assert(out2.status<300,String(out2.status));
  check('after signing out everywhere the old token opens nothing',rpc(again.access_token,'domt_family()').error==='login');
  const pw=await api('POST','token?grant_type=password',{email:A,password:'Stolen-pass-123!'});
  check('a password set with a stolen token opens nothing',!pw.access_token||rpc(pw.access_token,'domt_family()').error==='login','set '+put.status+', sign-in '+pw.status);
  if(pw.access_token){check('nor can it delete the account',rpc(pw.access_token,'domt_family_delete()').error==='login');const r=await api('POST','token?grant_type=refresh_token',{refresh_token:pw.refresh_token});check('nor after renewing it',rpc(r.access_token,'domt_family()').error==='login')}
  // The same with another address: both mailboxes have to agree.
  assert(psql(`select 1 from auth.users where email=${q(A)}`));
  await wait(1100);const b=await signIn(A),n=mails.length;await api('PUT','user',{email:'thief@evil.test'},b.access_token);await wait(400);
  // What the mails to both addresses link to is opened: the thief opens theirs, a mail scanner the owner's.
  const links=mails.slice(n).flatMap(m=>m.replace(/=\n/g,'').replace(/=3D/g,'=').replace(/&amp;/g,'&').match(/LINK \S+/g)||[]).map(x=>x.slice(5));
  for(const l of new Set(links))await fetch(l,{redirect:'manual'}).catch(()=>{});
  const moved=(mails.length-n)+' mails, '+links.length+' links';
  check('a stolen token cannot move the account to another address',psql(`select email from auth.users where id=${q(b.user.id)}`)===A,moved);
  const mfa=await api('POST','factors',{factor_type:'totp',friendly_name:'thief'},b.access_token);check('no second factor can be added with a stolen token',mfa.status>=400,mfa.status+' '+(mfa.error_code||''));
  // The thief set a password. Signing out everywhere puts one in its place that nobody knows.
  if(!LOOSE){await api('PUT','user',{password:'Stolen-pass-456!'},b.access_token);await wait(1100);const o=await signIn(A),set=await api('PUT','user',{password:'Aa1!'+'0123456789abcdef'.repeat(3)},o.access_token);assert.equal(set.status,200,JSON.stringify(set));assert((await api('POST','logout?scope=global',{},o.access_token)).status<300);
   const back=await api('POST','token?grant_type=password',{email:A,password:'Stolen-pass-456!'});check('after signing out everywhere the password of the thief is gone',back.status>=400,String(back.status))}
  const stranger=await api('POST','signup',{email:'nobody@evil.test',password:'Another-pass-1!'});check('signing up with a password opens nothing',!stranger.access_token||rpc(stranger.access_token,'domt_family()').error==='login','signup '+stranger.status);
  // 3. Delete, then look for the address in every table.
  await wait(1100);const d=await signIn(A);
  if(/10 minutes/.test(fs.readFileSync(FILE,'utf8'))){const age=x=>psql(`update auth.sessions set created_at=now()-interval '${x} minutes' where user_id=${q(d.user.id)}`);age(11);check('a sign-in older than ten minutes deletes nothing',rpc(d.access_token,'domt_family_delete()').error==='fresh');age(0)}
  const log=psql(`select count(*) from auth.audit_log_entries where payload::text ilike ${q('%'+A+'%')}`);
  assert.equal(rpc(d.access_token,'domt_family_delete()').ok,true);
  const left=JSON.parse(psql(`do $$ declare r record; n int; begin create temp table found(t text, n int); for r in select c.oid::regclass t from pg_class c join pg_namespace s on s.oid=c.relnamespace where c.relkind='r' and s.nspname in ('auth','private','public') loop execute format('select count(*) from %s x where x::text ilike %L', r.t, ${q('%'+A+'%')}) into n; if n>0 then insert into found values (r.t::text,n); end if; end loop; end $$; select coalesce(json_object_agg(t,n),'{}') from found`));
  check('no table names the address after deleting the account',Object.keys(left).length===0,'log lines before: '+log+', left: '+JSON.stringify(left));
  const gone=await api('POST','token?grant_type=refresh_token',{refresh_token:d.refresh_token});check('the deleted account cannot be renewed',gone.status>=400,String(gone.status));
  const no=await api('POST','otp',{email:'unknown@family.test',create_user:false});console.log('note  an unknown address with create_user:false answers '+no.status+' '+(no.error_code||no.msg||''));
  await wait(1100);const w='guess@family.test',k=mails.length;await api('POST','otp',{email:w,create_user:true});const right=await code(w,k);let g;for(let i=0;i<12;i++)g=await api('POST','verify',{type:'email',email:w,token:'00000000'});const late=await api('POST','verify',{type:'email',email:w,token:right});console.log('note  after 12 wrong guesses ('+g.status+') the right code answers '+late.status);
 }finally{srv.kill();smtp.close();tpl.close();await wait(300);try{psql(`drop database ${DB} with (force)`,'postgres')}catch{}}
 console.log(bad?bad+' open':'All closed.');process.exit(bad?1:0)
})().catch(e=>{console.error(e.stderr?.toString()||e);process.exit(2)});
