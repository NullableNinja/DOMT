// Writing a friend's link, and the button that sends it. Kept apart from pass.mjs, which reads links and
// shows Today's File, so that the card for Today's File can use these too.
export const writePass=p=>p.file?'#file/t'+p.day+'/'+p.score+'/'+p.spare+'/'+p.face:'#file/'+(p.day===null?'c':'d'+p.day+'.'+p.deal)+'/'+p.level+'/'+p.score+'/'+p.face;
const PLANE='<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" d="M28 4 4 15l8 4 3 9zM28 4 12 19"/></svg>';
export const passButton=link=>link?'<button class="dk-plain pf-send" data-action="pass-send" data-link="'+link+'" aria-label="Pass this file along">'+PLANE+'<small>Pass on</small></button>':'';
