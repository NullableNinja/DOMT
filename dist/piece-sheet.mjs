// The pieces are one small picture. On a slow line the board can open before it has arrived, so
// until then each piece is its own plain colored shape, drawn by reference-pieces.css. Nothing
// waits for the picture. Without it the game goes on with the plain shapes.
const SHEET='board-pieces.webp';
const AGAIN=[1000,2000,4000,8000,15000,30000,60000];
export function watchPieces({root=document.documentElement,make=globalThis.Image&&(()=>new Image()),win=window,wait=(f,ms)=>setTimeout(f,ms)}={}){
 if(!make)return;
 let tries=0,here=false,timer;
 const ready=img=>{if(here)return;here=true;watchPieces.sheet=img;root.classList.remove('plain-pieces')};
 const fetch=()=>{
  timer=undefined;if(here)return;
  const img=make();
  img.onload=()=>{
   // Decoded first, so a real piece takes the place of a plain one without a gap.
   const done=()=>ready(img);
   img.decode?img.decode().then(done,done):done();
  };
  img.onerror=()=>{if(tries<AGAIN.length)timer=wait(fetch,AGAIN[tries++])};
  img.src=win.DOMTFiles?.(SHEET)||SHEET;
  return img
 };
 const first=fetch();
 if(!(first.complete&&first.naturalWidth))root.classList.add('plain-pieces');
 win.addEventListener('online',()=>{if(!here&&timer===undefined&&tries>=AGAIN.length){tries=0;fetch()}});
}
