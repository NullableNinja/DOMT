// The sound pack and music choices in Settings.
import {PACKS,packOf} from './soundpacks.mjs';
import {TUNES,tuneOf} from './band.mjs';
const KINDS={sound:['soundPack',PACKS,packOf,'Sound pack'],music:['musicPack',TUNES,tuneOf,'Music style']};
const note=(kind,settings)=>{const [,list,of]=KINDS[kind];return list[of(settings)].note};
export function soundPicker(kind,settings){
 const [,list,of,label]=KINDS[kind],now=of(settings);
 return '<div class="sd-pick" role="group" aria-label="'+label+'">'+Object.entries(list).map(([id,x])=>'<button data-action="sound-pick" data-kind="'+kind+'" data-pick="'+id+'" aria-pressed="'+(id===now)+'">'+x.name+'</button>').join('')+'</div><p class="sd-note" id="sd-note-'+kind+'" role="status">'+note(kind,settings)+'</p>';
}
// Save the choice, update the buttons in place and play a sample of it.
export function pickSound(button,settings,audio,persist){
 const {kind,pick}=button.dataset,[key,list]=KINDS[kind];
 if(!Object.hasOwn(list,pick))return;
 // The first choice is the default, so it needs no entry in the save.
 if(pick===Object.keys(list)[0])delete settings[key];else settings[key]=pick;
 persist();
 for(const b of button.parentElement.children)b.setAttribute('aria-pressed',String(b===button));
 const heard=audio.preview(kind);
 document.getElementById('sd-note-'+kind).textContent=heard?note(kind,settings):settings.muted?'Audio is muted. Unmute to hear it.':(kind==='music'?'Music is':'Sound effects are')+' off. Turn '+(kind==='music'?'it':'them')+' on to listen.';
}
