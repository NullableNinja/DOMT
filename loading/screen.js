// The bar counts the files of the game that have really arrived, and looks only while it can be seen. Nothing here waits, and app.mjs takes the screen away.
(()=>{
 const fold=document.getElementById('fold'),bar=fold.querySelector('.fold-bar i'),all=+fold.dataset.files||1,$=c=>fold.querySelector('.fold-'+c);
 let n=0,last=0,clock;performance.setResourceTimingBufferSize?.(900);
 // name | the pieces, row by row | color and corners of each facet. age-test.mjs plays every pattern in the real engine.
 const HOW={
  row:'Paper Rocket|1111|#c62a26 6,50 22,20 42,36 42,64 22,80|#f28a1e 24,34 72,34 72,66 24,66|#ffc531 38,34 49,34 43,66 32,66|#ffc531 58,34 69,34 63,66 52,66|#e5433f 72,20 99,50 72,50|#9f1f2f 72,50 99,50 72,80',
  plane:'Paper Airplane|11/11|#ecd9b0 97,6 38,58 74,86|#1fa39a 97,6 38,58 42,92 52,68|#fff6e2 97,6 3,42 38,58',
  bomb:'Paper Popper|111/010/010|#8c4bd6 14,12 86,12 76,34 24,34|#ffc531 24,34 76,34 71,50 76,68 24,68 29,50|#f28a1e 37,34 48,34 46,50 48,68 37,68 40,50|#f28a1e 62,34 72,34 68,50 72,68 62,68 60,50|#d8343c 24,68 76,68 86,90 14,90',
  prism:'Confetti Bomb|11111|#ffc531 50,50 50,4 83,17|#8c4bd6 50,50 83,17 96,50|#3fb56b 50,50 96,50 83,83|#f28a1e 50,50 83,83 50,96|#d8343c 50,50 50,96 17,83|#1fa39a 50,50 17,83 4,50|#3d8fe0 50,50 4,50 17,17|#ff7cc0 50,50 17,17 50,4',
  kite:'Cutting Kite|111/010/010/010|#ff7cc0 50,3 50,40 15,40|#1fa39a 50,3 85,40 50,40|#8c4bd6 15,40 50,40 50,84|#ffc531 50,40 85,40 50,84|#d8343c 50,84 36,98 64,98',
  stamp:'Rubber Stamp|1111/1100|#c62a26 36,5 64,5 71,26 59,50 41,50 29,26|#e5635a 36,5 50,5 50,50 41,50 29,26|#f28a1e 20,50 80,50 93,73 7,73|#5b2f63 7,73 93,73 93,88 7,88',
  fan:'Paper Fan|110/111|#8c4bd6 50,92 3,46 17,21|#ff7cc0 50,92 17,21 38,8|#ffc531 50,92 38,8 62,8|#f28a1e 50,92 62,8 83,21|#d8343c 50,92 83,21 97,46',
  crane:'Origami Crane|11111/00100/00100|#e5433f 3,30 25,14 31,30|#ffd9cf 25,14 35,22 48,62 33,60|#f6b2a4 42,58 62,3 72,56|#e5635a 62,52 97,16 80,66|#fff6e2 33,60 72,52 94,66 50,95'
 },DROP='#58b9f5 50,3 50,97 27,86 16,57|#2483d6 50,3 84,57 73,86 50,97';
 const draw=(facets,size)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 100 100" aria-hidden="true">'+facets.map(f=>{const i=f.indexOf(' ');return '<path fill="'+f.slice(0,i)+'" d="M'+f.slice(i+1)+'z"/>'}).join('')+'</svg>';
 const how=()=>{
  const met=Object.keys(HOW).filter(k=>globalThis.foldMet?.[k]);if(!met.length)return; // Nobody has met a power yet: Pip folds himself.
  const [name,rows,...facets]=HOW[met[Math.random()*met.length|0]].split('|'),grid=rows.split('/');
  $('name').textContent=name;$('say').textContent='Loading';
  $('how').innerHTML='<div class="fold-grid" style="--c:min(40px,calc((100vw - '+(innerWidth<361?158:218)+'px)/'+grid[0].length+'));grid-template-columns:repeat('+grid[0].length+',auto)">'+grid.join('').replace(/./g,x=>x==='1'?'<b>'+draw(DROP.split('|'),'100%')+'</b>':'<b></b>')+'</div>'+draw(['currentColor 4,38 54,38 54,16 96,50 54,84 54,62 4,62'],38)+draw(facets,92);
 };
 const look=()=>{
  if(!fold.isConnected)return stop();
  const now=performance.getEntriesByType('resource').filter(e=>/\.(?:mjs|css)(?:\?|$)/.test(e.name)).length;
  if(now>n){n=now;last=performance.now();fold.classList.remove('slow');bar.style.transform='scaleX('+Math.min(1,n/all)+')'}
  // Nothing new for twelve seconds: say so. It goes on by itself if the line comes back.
  else if(performance.now()-last>12000)say('This is slow','The connection may be weak. Your save is safe.','slow')
 };
 const show=()=>{if(fold.isConnected){try{how()}catch{}fold.classList.add('up');look();clock=setInterval(look,400)}},timer=setTimeout(show,300),stop=()=>{clearInterval(clock);clearTimeout(timer)};
 const say=(title,text,how)=>{$('say').textContent=title;$('why').textContent=text;fold.classList.add('up',how)};
 fold.querySelector('button').onclick=()=>{try{sessionStorage.removeItem('domt-mended')}catch{}location.reload()};
 globalThis.foldFailed=()=>{if(fold.isConnected){stop();say('The office did not open','Some of the game has not arrived. Your save is safe. Check the connection and try again.','stuck')}};
})();
