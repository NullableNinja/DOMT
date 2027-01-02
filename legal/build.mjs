// Puts the three pages together from the texts in this folder.
//   <!--include facts-->            another text of this folder
//   <!--if people-->…<!--end-->     only if this build has that feature, <!--if !people--> only if it has not
// make-worker.mjs calls publish(). To read both drafts as they would look:  node legal/build.mjs <folder>
import {readFileSync,writeFileSync,existsSync,rmSync,mkdirSync} from 'node:fs';
const here=new URL('./',import.meta.url),text=name=>readFileSync(new URL(name+'.html',here),'utf8');
export const PAGES=['privacy','terms','keeps'];
// What the game in `dist` has. The texts for a feature appear with its code, so nobody has to remember them.
export async function features(dist){
 const has=file=>existsSync(new URL(file,dist)),{APPROVED}=await import(new URL('age.mjs',dist));
 return {approved:APPROVED,people:has('people.mjs'),maker:has('maker.mjs'),corner:has('corner.mjs'),
  accounts:has('family.mjs')&&/^export const ACCOUNTS=true\b/m.test(readFileSync(new URL('family.mjs',dist),'utf8'))}
}
export function page(name,have){
 const full=text(name).replace(/<!--include (\w+)-->/g,(_,x)=>text(x).trim());
 const out=full.replace(/<!--if (!?)(\w+)-->(.*?)<!--end-->/gs,(_,not,x,inside)=>{if(!(x in have))throw Error('legal/: unknown feature '+x);return !!have[x]===!not?inside:''});
 if(/<!--/.test(out))throw Error('legal/'+name+'.html: a mark is left over');
 return out
}
const gap=html=>/<mark>|DRAFT/.exec(html);
export async function publish(dist){
 const have=await features(dist),out=name=>new URL(name+'.html',dist);
 if(have.accounts&&!have.approved)throw Error('ACCOUNTS is on in family.mjs, but the privacy policy is not approved (APPROVED in age.mjs). Nobody may be asked for an email address before that.');
 for(const name of PAGES){
  // Drafts never reach dist/, where anybody could find them.
  if((name==='keeps')===have.approved){rmSync(out(name),{force:true});continue}
  const html=page(name,have);if(gap(html))throw Error('legal/'+name+'.html still has a gap or says DRAFT. Fill it in, or set APPROVED to false in age.mjs.');
  writeFileSync(out(name),html)
 }
}
if(process.argv[1]&&import.meta.url===new URL('file://'+process.argv[1]).href){
 const to=process.argv[2]||'.',dist=new URL('../dist/',here),have={...await features(dist),approved:true};mkdirSync(to,{recursive:true});
 const css='<style>'+readFileSync(new URL('legal.css',dist),'utf8').replace(/@font-face\{.*?\}\n/g,'')+'</style>';
 for(const name of PAGES){writeFileSync(to+'/'+name+'.html',page(name,name==='keeps'?{...have,approved:false}:have).replace('<link rel="stylesheet" href="legal.css">',()=>css));console.log(to+'/'+name+'.html')}
}
