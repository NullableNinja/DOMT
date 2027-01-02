// Faces for a lost level. Coworkers with their own portraits look shy. The others only have a
// happy picture, so a small paper patch gives it other eyes and another mouth.
import {bossArt,hasSheet} from './boss-art.mjs';
const INK='#2a1a14';
const patch=(x,y,rx,ry,fill,turn=0)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'"'+(turn?' transform="rotate('+turn+' '+x+' '+y+')"':'')+'/>';
const line=(d,w=1.9)=>'<path d="'+d+'" fill="none" stroke="'+INK+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
// Looking up at the score, with brows that lift in the middle.
const eye=(x,y)=>patch(x,y,3.7,5,INK)+patch(x-.9,y-2.2,1.4,1.8,'#fffaf0');
const brows=(x,y,far,top)=>line('M'+(x-3.6)+' '+(y+1.6)+'l6.4-2.8')+line('M'+(x+far+3.6)+' '+(y+top+1.6)+'l-6.4-2.8');
const mouth=(x,y,w=4)=>line('M'+(x-w)+' '+(y+1.2)+'q'+w*.5+'-2.6 '+w+'-1.2t'+w+'-.4');
// By coworker: Pip, Sporelord, Rota, Tabby, Ping and Vice, whose beak is open in alarm as it is. Coordinates are percent of the picture.
const FACES={
 0:patch(41,46,8.6,6.6,'#fb7517',-8)+patch(70.2,42.6,8.6,6.6,'#fb7517',4)+'<path d="M49 51.4l7.8 1.2 7-1.6-1.2 14-5.4 2.4-6-2.4z" fill="#f4d7b2"/>'+eye(42,47)+eye(69.4,44)+brows(41,38.2,29.4,-2.6)+mouth(56.6,57.6),
 5:patch(51.2,64.6,6.4,7,'#f3d5ab')+brows(40.4,46.4,18,-2.2)+mouth(51,65.6),
 11:patch(36.4,31,7.8,6,'#f3ecec')+'<path d="M43.6 38l6.4-2.4 9.6 2-4.2 13.6-5.6 1.4-4.4-4z" fill="#f3ecec"/><path d="M45 36.4l6-7 8.4 7.4-7.2 4.4z" fill="#f5b21b"/><path d="M45 36.4l7.2.6 7.2-.2-7.2 4.4z" fill="#d98e0c"/>'+eye(37,34)+brows(36.6,24.6,29.6,1.4),
 13:patch(31.4,31,8.8,5.8,'#f6942c')+patch(61,31,8.8,5.8,'#f6942c')+'<path d="M40 38.4l7.4.4 7-.4-.6 11.4-6.4 1-6.4-1z" fill="#f8dfbd"/>'+eye(32.6,32)+eye(60.4,32)+brows(31.6,23.4,29.6,0)+mouth(47.4,44),
 17:patch(51.2,53.4,8,5.8,'#a573d6')+brows(39,37.6,24,0)+mouth(51,54.4),
 22:line('M33.4 10.6l5.8-3.8')+line('M60.6 9l-7.2-3.8')
};
export const hasFace=id=>hasSheet(id)||Object.hasOwn(FACES,id);
// The picture itself with the patch on it, so a hat or a jacket still goes over the top.
export const downcast=(id,draw)=>{
 const art=draw(id);if(!Object.hasOwn(FACES,id))return art;
 return art.replace('class="creature','class="creature gl-face').replace(/<\/span>$/,'<svg class="gl-patch" viewBox="0 0 100 100" aria-hidden="true">'+FACES[id]+'</svg></span>');
};
// Nobody judges the player. The shy face says that it happens to all of us, a raised brow would say "you did
// badly" and a laugh would mock. Dusty is the exception: those big eyes are the kindest picture there is.
export const kindMood=id=>+id===14?'thoughtful':'embarrassed';
export const glumMate=(id,draw,{dress,name=''}={})=>hasSheet(id)?bossArt(id,draw(id),{pose:kindMood(id),set:'portrait',name}):+id===0&&dress?dress(i=>downcast(i,draw)):downcast(id,draw);
