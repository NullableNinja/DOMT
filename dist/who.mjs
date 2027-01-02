// The way back from 3.0, where several people can share a device. Each has a whole save of their own: the first
// under the old names, everybody else with '~' and an id behind, like unfolded-save-v1~k3f09xqa-recovery.
// This version has no page for them. It opens the game of whoever played last and reads and writes only the keys
// of that one person. The list and everybody else's keys are never touched, so 3.0 finds all of them again.
// index.html asks the same question before any module runs, in one line of its own. who-test.mjs compares them.
export const DEVICE='unfolded-save-v1',LIST='unfolded-people-v1';
export function tailOf(text){
 try{const l=JSON.parse(text),p=l.people.find(p=>p.id===l.on);return p&&!p.gone&&/^[a-z0-9]{8}$/.test(p.id)?'~'+p.id:''}catch{return ''}
}
let text=null;try{text=globalThis.localStorage?.getItem(LIST)}catch{}
const tail=tailOf(text);
export const slot=name=>name+tail;
