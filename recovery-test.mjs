import assert from 'node:assert/strict';
import fs from 'node:fs'
const entry=process.cwd()+'/dist/app.mjs'
const key=fs.readFileSync(entry,'utf8').match(/const KEY='([^']+)'/)[1]
const noop=()=>{},clicks={},items=new Map(),storage=new Map()
function node(id){
 if(!items.has(id))items.set(id,{dataset:{},style:{setProperty:noop,removeProperty:noop},classList:{add:noop,remove:noop,toggle:noop,contains:noop},remove:noop,focus:noop,append:noop,setAttribute:noop,removeAttribute:noop,getAttribute:noop,querySelector:node,querySelectorAll:()=>[],addEventListener:noop,insertAdjacentHTML:noop,innerHTML:'',hidden:true})
 return items.get(id)
}
for(const key of ['coins'])node(key).parentElement=node('parent')
globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)}
globalThis.document={documentElement:node('html'),body:node('body'),getElementById:node,querySelector:node,querySelectorAll:()=>[],createElement:node,addEventListener:(name,fn)=>clicks[name]=fn}
globalThis.window={scrollTo:noop,addEventListener:noop,matchMedia:()=>({matches:false})}
globalThis.matchMedia=window.matchMedia;globalThis.addEventListener=noop;globalThis.innerWidth=393;globalThis.innerHeight=852;
globalThis.history={replaceState:noop}
globalThis.location={hash:'#recover',href:'https://example.org/#recover',reload:noop}
globalThis.setTimeout=globalThis.setInterval=noop
globalThis.requestAnimationFrame=noop
globalThis.Audio=()=>({})
const click=(action,id)=>clicks.click({target:{closest:()=>({dataset:{action,id}})}})
const game=()=>JSON.parse(localStorage.getItem(key))
const current=()=>node('modal').innerHTML
const load=async()=>{await import(entry+'?v='+Math.random());assert.match(current(),/Save &amp; recovery/)}
storage.set('unfolded-preview-start','new') // In the preview a start was chosen before.
await load()
assert.equal(game().highest,1)
click('resume-chapter')
assert.match(current(),/Find your place/)
node('chapterChoice').onchange({target:{value:21}})
assert.equal(+node('resumeLevel').value,21)
node('resumeLevel').value='25'
click('review-level')
assert.match(current(),/Continue at level 25/)
assert.equal(game().highest,1)
click('accept-import')
assert.equal(game().highest,25)
await load()
assert.equal(game().journey.level,25);assert.deepEqual(game().stars,{})
assert.equal(game().coins,180)
const good=game()
const extra={...good,highest:1,journey:null}
storage.set(key,JSON.stringify(extra))
await load();assert.equal(game().highest,25)
assert.match(current(),/Before restore or reset/)
click('backup','0');assert.match(current(),/Restore level 1/)
click('accept-import');await load();assert.equal(game().highest,1)
click('backup','0');assert.match(current(),/Restore level 25/)
click('accept-import');await load();assert.equal(game().highest,25)
console.log('Recovery screen passed chapter, confirmation, rollback, restore, undo and restart.')
