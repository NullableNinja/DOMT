// The coin seen from eight sides, in one strip: face, tilted, on its edge, and round again. A coin in flight shows
// the strip through a window and jumps from view to view, which costs the browser next to nothing.
import {coinArt} from './cashart.mjs';
export const VIEWS=8;
// The outline of the coin, 32 wide, squeezed to `wide` around its middle and moved by x.
const CORNERS=[[9,.5],[22.5,.5],[31,8.7],[31,23.3],[22.8,31.5],[9.2,31.5],[1,23.3],[1,8.7]],DEEP=6.4;
const oct=(x,wide)=>'<path d="M'+CORNERS.map(([a,b])=>(20+x+(a-16)*wide).toFixed(2)+' '+(b+4).toFixed(2)).join('L')+'Z" ';
const inner=()=>coinArt().replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'');
// One view: the thickness first, a row of edges from back to front, then the face in front of it.
export function viewOf(k){
 const a=k*Math.PI/VIEWS,wide=Math.max(.05,Math.abs(Math.cos(a))),deep=DEEP*Math.sin(a),to=(k<VIEWS/2?1:-1)*deep/2;
 const edge=Math.max(wide,.18),steps=deep<.1?1:7,row=paint=>Array.from({length:steps},(_,i)=>oct(steps<2?0:-to+2*to*i/(steps-1),edge)+paint+'/>').join(''),face=(x,body)=>'<g transform="translate('+(20+x).toFixed(2)+' 4) scale('+wide.toFixed(3)+' 1) translate(-16 0)">'+body+'</g>';
 const light=k===0?'':k<VIEWS/2?'fill="#fffbe0" opacity="'+(k===1?.2:.12)+'"':'fill="#7a3a05" opacity=".2"';
 return row('fill="#281c32" stroke="#281c32" stroke-width="2.6" stroke-linejoin="round"')+row('fill="'+(k<=VIEWS/2?'#e08a1a':'#b85f10')+'"')+(k===VIEWS/2?'<path d="M18.900 6.500h2.200v27h-2.200z" fill="#ffd766"/>':'')+(wide>.1?face(to,inner())+(light?oct(to,wide)+light+'/>':''):'');
}
export const stripArt=()=>'<svg xmlns="http://www.w3.org/2000/svg" width="'+40*VIEWS+'" height="40" viewBox="0 0 '+40*VIEWS+' 40">'+Array.from({length:VIEWS},(_,k)=>'<svg x="'+40*k+'" width="40" height="40" viewBox="0 0 40 40">'+viewOf(k)+'</svg>').join('')+'</svg>';
let url;
// Drawn as a picture once, ahead of time. Until that is ready the drawing itself does the same job.
export const stripURL=()=>url??='url("data:image/svg+xml,'+encodeURIComponent(stripArt())+'")';
export function warmCoins(size=120){
 if(warmCoins.done)return;warmCoins.done=true;
 const img=new Image();img.onload=()=>{const c=document.createElement('canvas');c.width=size*VIEWS;c.height=size;c.getContext('2d').drawImage(img,0,0,c.width,c.height);c.toBlob(b=>{if(b)url='url("'+URL.createObjectURL(b)+'")'})};
 img.src='data:image/svg+xml,'+encodeURIComponent(stripArt());
}
