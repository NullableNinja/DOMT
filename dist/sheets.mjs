// Shared pieces for the pages and paper sheets styled in sheets.css.
// Every page opens the same way: round back button, then the red sign.
export function pageHead(title,{small='',back='map',label='Back to the map',id='',aside=''}={}){
 return '<header class="sh-head"><button class="sh-back" data-action="'+back+'" data-id="'+id+'" aria-label="'+label+'"><span aria-hidden="true">‹</span></button>'+
 '<h1 class="tb-sign">'+(small?'<small>'+small+'</small>':'')+title+'</h1>'+aside+'</header>'
}
export const plain=(action,label,id='')=>'<button class="sh-plain" data-action="'+action+'"'+(id===''?'':' data-id="'+id+'"')+'>'+label+'</button>';
// Secondary actions sit two to a row so the one red button stands alone.
export const pair=(...buttons)=>'<div class="sh-pair'+(buttons.length%2?' odd':'')+'">'+buttons.join('')+'</div>';
