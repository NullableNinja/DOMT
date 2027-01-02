// The first questions: how old are you, and is this all right? One sheet, two steps.
// The first step gives nothing away. It says the same to everybody, has no starting value and no hint.
// Once the answer is in, the pad is gone, so nobody can try another number to see what it does.
import {validAge} from './age.mjs';
const pages='<a href="./terms.html" data-age-page="terms.html" target="_blank" rel="noopener">Terms of use</a> and <a href="./privacy.html" data-age-page="privacy.html" target="_blank" rel="noopener">Privacy policy</a>';
const button=(task,text,cls='primary')=>'<button type="button" class="'+cls+'" data-action="age" data-id="'+task+'">'+text+'</button>';
const pad=(task,label,last)=>'<div class="ag-pad" role="group" aria-label="'+label+'">'+[1,2,3,4,5,6,7,8,9].map(n=>'<button type="button" data-action="age" data-id="n'+n+'">'+n+'</button>').join('')+
 '<button type="button" class="ag-back" data-action="age" data-id="back" aria-label="Delete">⌫</button><button type="button" data-action="age" data-id="n0">0</button>'+
 '<button type="button" class="ag-ok" data-action="age" data-id="'+task+'" aria-disabled="true">'+last+'</button></div>';
const slip=name=>'<output class="ag-slip" id="ageSlip" aria-live="polite" aria-label="'+name+'"><i aria-hidden="true"></i></output>';
const sheet=(step,pip,title,rest)=>'<div class="ag" data-step="'+step+'"><div class="ag-head"><span class="ag-pip" aria-hidden="true">'+pip+'</span><h2>'+title+'</h2></div>'+rest+'</div>';

export const askAge=pip=>sheet('age',pip,'How old are you?',slip('Your age')+'<p class="ag-note" id="ageNote" role="status"></p>'+pad('age','Your age in years','Next'));
// `play` is what the button says: where the tap leads.
export const askAgree=(pip,play)=>sheet('agree',pip,'Nice to meet you!','<p class="ag-by">By playing you agree to the '+pages+'.</p>'+button('agree',play));
export const askGrownUp=(pip,play)=>sheet('grownup',pip,'Fetch a grown-up!','<p class="ag-big">Somebody big has to read this bit with you.</p>'+
 '<section class="sh-box"><h3>For the grown-up</h3><p>The game is free and has no ads. It keeps the progress on this device and sends no play totals. Please read the '+pages+'.</p>'+button('adult','I’m the grown-up and I agree','secondary')+'</section>'+
 button('later','No grown-up here? '+play,'text-btn'));
// Before something a child cannot open alone. An adult-level task, as Apple describes it. It proves no more than that.
export const WORDS=['zero','one','two','three','four','five','six','seven','eight','nine'];
export function newSum(random=Math.random){const a=6+Math.floor(random()*4),b=6+Math.floor(random()*4);return {text:WORDS[a]+' times '+WORDS[b],answer:a*b}}
export const askSum=(pip,sum,why)=>sheet('sum',pip,'Grown-ups only','<p>'+why+'</p><p class="ag-big">What is '+sum.text+'?</p>'+slip('Your answer')+'<p class="ag-note" id="ageNote" role="status"></p>'+pad('sum','The answer','OK'));

// The digits on the slip. Three at most.
export function createPad(root){
 let text='';
 const show=()=>{const s=root.querySelector('#ageSlip'),ok=root.querySelector('.ag-ok');if(!s)return;s.innerHTML=text||'<i aria-hidden="true"></i>';ok?.setAttribute('aria-disabled',String(!text))};
 const say=msg=>{const n=root.querySelector('#ageNote');if(n)n.textContent=msg};
 return {
  get value(){return text?Number(text):null},
  press(key){say('');if(key==='back')text=text.slice(0,-1);else if(/^n\d$/.test(key)&&text.length<3&&!(text===''&&key==='n0'))text+=key[1];show()},
  clear(msg=''){text='';show();say(msg)},
  age(){const n=text?Number(text):null;if(validAge(n))return n;this.clear(text?'That number looks odd. Try again.':'Tap your age first.');return null}
 }
}
// A keyboard types on the same pad.
export const keyFor=e=>e.ctrlKey||e.metaKey||e.altKey?'':/^\d$/.test(e.key)?'n'+e.key:e.key==='Backspace'||e.key==='Delete'?'back':'';
const NAMES={child:'Under 13',teen:'13 to 15',grown:'16 and over'};
export const askAbout=(pip,group,agreed)=>sheet('about',pip,'Age and privacy','<section class="sh-box"><p><b>Age group: '+(NAMES[group]||'not asked yet')+'</b><br>'+
 (agreed?group==='child'?'A grown-up has agreed to the two pages.':'You have agreed to the two pages.':'Nobody has agreed to the two pages yet.')+' We keep the group, never your age.</p></section>'+
 (group&&!agreed?button('finish',group==='child'?'A grown-up is here':'Read and agree'):'')+button('change',group?'Change age group':'Tell us your age',group&&!agreed||group?'secondary':'primary')+'<p class="ag-by">'+pages+'</p>');
export const pageLinks='<p class="ag-links">'+pages.replace(' and ','')+'</p>';
