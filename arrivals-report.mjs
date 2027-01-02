// node arrivals-report.mjs [another schedule.mjs]
// Everything new, in order, and the kinds in play per ten levels. Writes the end of docs/arrivals.md.
import {readFileSync,writeFileSync} from 'node:fs';
import {timeline,castOf,rules,volumeRules,laterStaff,SETTLED} from './dist/arrivals.mjs';
import {BOSSES,COMP} from './dist/office.mjs';
import {FOLDS,OBSTACLES,makeLevel} from './dist/engine.mjs';
import {boardRules} from './dist/curriculum.mjs';
const {SCHEDULE}=await import(process.argv[2]||'./dist/schedule.mjs');
const terrain={cargo:'Parcels',seams:'Stitched seams',current:'Moving strip',restore:'Repairs',portals:'Foldgates',wind:'Turning gravity',flap:'Secret pocket'};
const other={col:'Free rocket',air:'Sixth piece',kite:'Free kite',fan:'Free fan',stamp:'Free stamp',crane:'Free crane',boss:'The first boss',redline:'Redline',permit:'Permits and weak spots',recolor:'Color changes'};
const name=(type,id)=>other[id]&&type!=='rule'?other[id]:type==='rule'?terrain[id]||OBSTACLES[id]?.name||id:type==='fold'?FOLDS[id]?.name||id:type==='feature'?SCHEDULE.find(f=>f.id===id)?.name||id:id;
const all=timeline(SCHEDULE),at=n=>['rule','fold','power','boss','feature'].map(t=>all.filter(x=>x[0]<=n&&(x[1]===t||t==='power'&&x[1]==='piece')).length);
// A coworker's ranks: every boss with their face from the day they join.
const faces=n=>BOSSES[(n/10-1)%BOSSES.length].recruit,ranks=c=>{const out=[];for(let n=c.unlock||300;n<=10000&&out.length<8;n+=10)if(!c.unlock||faces(n)===c.sprite)out.push(n);return out};
const crew=COMP.slice(1).map(c=>({c,r:ranks(c)})).sort((a,b)=>a.c.unlock-b.c.unlock);
const mark='\n## The page, as built\n',file='docs/arrivals.md',page=readFileSync(file,'utf8').split(mark)[0].trimEnd();
const kinds=[];for(let from=1;from<=SETTLED;from+=10){const k=new Set;for(let l=from;l<from+10;l++)for(const r of boardRules(makeLevel(l)))k.add(r);kinds.push('| '+from+'–'+(from+9)+' | '+k.size+' | '+castOf(from).map(r=>name('rule',r)).join(', ')+' |')}
writeFileSync(file,page+'\n'+mark+`
Written by \`node arrivals-report.mjs\`.

| By level | Board rules | Folds | Free powers and the sixth piece | Boss attacks | Features |
| ---: | ---: | ---: | ---: | ---: | ---: |
${[25,50,100,200,300,1000,3000].map(n=>'| '+n.toLocaleString('en-US')+' | '+at(n).join(' | ')+' |').join('\n')}

| Level | New | Type |
| ---: | --- | --- |
${all.filter(x=>x[0]<=3001).map(([n,t,id])=>'| '+n+' | '+name(t,id)+' | '+t+' |').join('\n')}

| Levels | Kinds | Cast |
| --- | ---: | --- |
${kinds.join('\n')}

| Coworker | Joins | Rank 2, a new line | Rank 3, another look | Rank 5, more to say | Rank 8, gold portrait |
| --- | ---: | ---: | ---: | ---: | ---: |
${crew.map(({c,r})=>'| '+[c.name,...[0,1,2,4,7].map(k=>r[k]||'')].join(' | ')+' |').join('\n')}
${laterStaff.map(([n,who])=>'| '+who+' (planned) | '+n+' | | | | |').join('\n')}
`);
console.log([25,50,100,200,300,1000,3000].map(n=>n+': '+at(n).join('/')).join('\n'));
