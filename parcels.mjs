// The parcel's way out: the slot at the edge of the board, and the small board that shows how it is used.
import {gem} from './art.mjs';
export const parcelArt='<span class="tile-art cargo-art" style="--sx:100%;--sy:100%"></span>';
// A mail slot with an arrow into it. It hangs over the edge of its space, so no piece ever hides it.
export const exitMark='<span class="px-slot"><svg viewBox="0 0 80 42" aria-hidden="true"><rect x="2" y="2" width="76" height="38" rx="10" fill="#ffd45e" stroke="#17101b" stroke-width="3.5"/><rect x="9" y="9" width="62" height="24" rx="6" fill="#2a1a2e"/><path d="M26 12h28L40 31z" fill="#fff6e2"/></svg></span>';
// Nine spaces, P is the parcel. Two matches bring it down, then it leaves.
const P='P';
const BOARD=[
 {t:[2,P,1,0,0,4,1,1,0],hand:{from:8,to:5},ms:1000},
 {t:[2,P,1,0,0,0,1,1,4],swap:[8,5],ms:380},
 {t:[2,P,1,0,0,0,1,1,4],hit:[3,4,5],ms:330},
 {t:[3,2,3,2,P,1,1,1,4],fresh:[0,1,2,3,4,5],done:1,ms:900},
 {t:[3,2,3,2,P,1,1,1,4],hand:{from:5,to:8},ms:1000},
 {t:[3,2,3,2,P,4,1,1,1],swap:[5,8],ms:380},
 {t:[3,2,3,2,P,4,1,1,1],hit:[6,7,8],ms:330},
 {t:[0,4,2,3,2,3,2,P,4],fresh:[0,1,2,3,4,5,6,7,8],ms:650},
 {t:[0,4,2,3,2,3,2,P,4],leave:7,ms:520},
 {t:[0,1,2,3,4,3,2,2,4],fresh:[1,4,7],done:2,ms:1500}
];
export const parcelFrames=()=>BOARD.map(f=>({hand:f.hand||null,ms:f.ms,step:f.done?f.done-1:BOARD.indexOf(f)>3?1:0,...(f.done?{done:f.done}:{}),tiles:f.t,
 html:f.t.map((c,i)=>'<span class="dk-mini'+[['clearing',f.hit],['swapping',f.swap],['fresh',f.fresh]].map(([k,list])=>list?.includes(i)?' '+k:'').join('')+(f.leave===i?' px-leave':'')+'" style="--i:'+i+'"><span class="piece">'+(c===P?parcelArt:gem(c))+'</span>'+(i===7?exitMark:'')+'</span>').join('')}));
export const parcelDemo=()=>'<div class="dk-demo px-demo" data-ob="cargo" aria-hidden="true"><div class="dk-mini-wrap"><div class="dk-mini-board"></div><span class="dk-hand"></span></div><div class="dk-steps"><span class="dk-step"><i>1</i>Match below</span><span class="dk-step"><i>2</i>Out it goes</span></div></div>';
