// How the levels feel to a weaker player (casual-player.mjs). Plays whole careers from level 1 with the real
// save code: streaks and their powers, coworkers and skills, one fold, and Pip's help after losses. No tools,
// nothing bought, no bonus stages. Every try gets the board and the refills the real game deals.
//
//   node weak-report.mjs [careers] [last level] [out.json]      CAREERS run on all cores
//   HUNT=2 ...     another `hunt`, see casual-player.mjs        PLUS=35:2,77:1 ...   tries out extra moves
//   FRESH=1 ...    refills of their own for every try: shows which levels live off a lucky refill stream
//   WHO=table ...  the player of play-policy.mjs instead
import {Worker,isMainThread,parentPort} from 'node:worker_threads';
import {availableParallelism} from 'node:os';
import {writeFileSync} from 'node:fs';
const E=process.env,FRESH=!!E.FRESH,WHO=E.WHO||'casual',PLUS=Object.fromEntries((E.PLUS||'').split(',').filter(Boolean).map(x=>x.split(':').map(Number)));
const TRIES=15;
if(!isMainThread){
 const G={};for(const f of ['engine','progress','benefits','overtime','schedule','ladder','crew','office','stops'])Object.assign(G,await import('./dist/'+f+'.mjs'));
 const {casual}=await import('./casual-player.mjs'),{policy,valueOf,readBoard}=await import('./play-policy.mjs'),{aim}=await import('./sim/skill.mjs').catch(()=>({}));
 const tune=E.HUNT?{hunt:+E.HUNT}:{};
 parentPort.on('message',({run,last})=>{
  // Well mixed: neighboring careers must not draw related numbers.
  let n=Math.imul(run+1,2654435761)>>>0;const rand=()=>{n=(n+0x6d2b79f5)>>>0;let t=Math.imul(n^n>>>15,n|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296};
  const s={version:2,mode:'journey',coins:180,highest:1,stars:{},streak:0,companions:{0:1},equipped:0,boosts:{cut:0,cross:0,prism:0},settings:{},bests:{},milestones:{}},out=[];
  G.init(s);G.prepareExtras(s);G.prepBenefits(s);G.prepSchedule(s);G.prepPath(s);
  for(let level=1;level<=last;level++){
   // A new feature opens with its card, between two levels, as in the game.
   for(let f;f=G.dueIntro(s);){G.introduce(s,f.id);if(f.id==='staff')s.equipped=s.equipped||+Object.keys(s.companions).find(i=>+i)||0}
   let tries=0,first=null,left=0,mate=0;const hot=s.streak;
   while(tries<TRIES){
    let b=Object.assign(G.makeLevel(level),{partner:s.equipped,charge:0,uses:0});b.moves+=PLUS[level]||0;b.initialMoves=b.moves;
    if(FRESH)b.rng=(rand()*4294967296)>>>0;
    G.prepBoard(s,b);G.openCase(s,b,tries>0);s.journey=b;
    const seed=(rand()*4294967296)>>>0,who=WHO==='table'?policy(seed):casual(seed,tune),k=G.skillOf(b),folds=level>=5&&rand()<.5;mate=s.equipped;
    while(b.status==='playing'){
     const late=b.moves<=5;let m=null,opt={measure:true};
     if(aim&&G.isOpen(s,'staff')&&k&&(b.charge||0)>=k.cost&&!(k.once&&b.uses)&&(late||rand()<.35)){const i=aim(G,b,k.tool);if(i>=0){m={a:i,b:i};opt.booster=k.tool}}
     if(!m&&folds&&b.moves<=3&&!b.foldUsed){const seen=G.bookFolds(b).map(p=>[rand(),p]).sort((x,y)=>x[0]-y[0]).slice(0,4).map(x=>({a:x[1][0],b:x[1][1]})),info=readBoard(b);if(seen.length){m=seen.map(m=>[valueOf(b,m,info,'fair'),m]).sort((x,y)=>y[0]-x[0])[0][1];opt.book=true}}
     m??=who.choose(b);
     let q=G.move(b,m.a,m.b,opt);
     if(!q.valid){m=who.choose(b);opt={measure:true};q=G.move(b,m.a,m.b,opt)}
     if(!q.valid)throw Error('Refused move on '+level);
     const x=q.state,count=q.frames.reduce((n,f)=>n+(f.kind==='clear'?f.indices.length:0),0);
     if(opt.booster){x.charge=0;x.uses=(b.uses||0)+1}else if(k&&!(k.once&&x.uses))x.charge=Math.min(k.cost,(b.charge||0)+count+(count?b.chargeBonus||0:0));
     s.journey=b=x;
    }
    tries++;const won=b.status==='won';first??=won;if(won)left=b.moves;
    G.finishBoard(s,b);G.closeCase(s,b);if(won)break;
   }
   const stuck=!s.stars[level];if(stuck){s.stars[level]=1;s.highest=level+1}
   out.push([+first,tries,+stuck,left,hot>=5?1:0]);
   const team=Object.keys(s.companions).map(Number);if(G.isOpen(s,'staff')&&level%10===0&&team.length>1)s.equipped=team[Math.floor(rand()*team.length)];
  }
  parentPort.postMessage({run,out,open:['staff','streak','gold','help'].map(k=>k+':'+!!G.isOpen(s,k)),team:Object.keys(s.companions).length});
 });
}else{
 const [N=200,last=300,file]=process.argv.slice(2).map((x,i)=>i<2?+x:x),all=[];let next=0;
 await Promise.all(Array.from({length:Math.min(N,availableParallelism())},()=>new Promise((ok,no)=>{
  const w=new Worker(new URL(import.meta.url)),go=()=>next<N?w.postMessage({run:next++,last}):w.terminate().then(ok);
  w.on('message',m=>{all.push(m);go()});w.on('error',no);go();
 })));
 all.sort((a,b)=>a.run-b.run);
 const rate=l=>100*all.reduce((n,c)=>n+c.out[l-1][0],0)/N,mean=(a,b)=>{let t=0;for(let l=a;l<=b;l++)t+=rate(l);return (t/(b-a+1)).toFixed(1)};
 console.log(WHO,'hunt',E.HUNT||'as set',FRESH?'own refills':'real refills','| first tries 1-40',mean(1,Math.min(40,last)),last>=100?'41-100 '+mean(41,100):'',last>=300?'101-200 '+mean(101,200)+' 201-300 '+mean(201,300):'');
 if(last<=60)console.log(Array.from({length:last},(_,i)=>i+1).filter(l=>rate(l)<93).map(l=>l+':'+rate(l).toFixed(0)).join(' '));
 if(file)writeFileSync(file,JSON.stringify({N,last,runs:all.map(c=>c.out)}));
 if(N<9)console.log(all[0].open,all[0].team);
}
