// A build of the other release state, for trying it out: APPROVED on, every gap filled with a stand-in.
//   node tools/age-approved.mjs <empty folder> [children]     "children" also switches ALL_CHILDREN on
import {cpSync,readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const to=process.argv[2],from=new URL('../',import.meta.url);if(!to)throw Error('Which folder?');
for(const x of ['dist','legal','loading','tools','make-worker.mjs'])cpSync(new URL(x,from),to+'/'+x,{recursive:true});
const edit=(file,f)=>writeFileSync(to+'/'+file,f(readFileSync(to+'/'+file,'utf8')));
edit('dist/age.mjs',s=>{s=s.replace('const APPROVED=false','const APPROVED=true');return process.argv[3]==='children'?s.replace('const ALL_CHILDREN=false','const ALL_CHILDREN=true'):s});
for(const f of readdirSync(to+'/legal'))if(f.endsWith('.html'))edit('legal/'+f,s=>s.replace(/<p class="draft">.*?<\/p>\n/,'').replace(/<mark>.*?<\/mark>/g,'(stand-in)'));
execFileSync('node',[to+'/make-worker.mjs'],{stdio:'inherit'});
