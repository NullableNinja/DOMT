// The one place where players, the family account and the age question meet.
//
// The question and its rules belong to age.mjs (branch claude/first-start). It keeps {group:'child'|'teen'|'grown'}
// beside each player's save, under their key with '-age-v1' behind. Only the group is read here, never an age,
// and it never leaves the device. null: nobody has asked that player yet.
import {keyOf} from './people.mjs';
// `ask(then)`, if given, puts the age question to whoever plays now and then runs `then`.
export function createAges({storage=globalThis.localStorage,ask=null}={}){
 const group=id=>{try{const g=JSON.parse(storage.getItem(keyOf(id)+'-age-v1'))?.group;return ['child','teen','grown'].includes(g)?g:null}catch{return null}};
 return {
  group,ask,
  // An email address is asked of grown-ups only. Whoever has not been asked gets the question first.
  maySignIn:id=>group(id)==='grown'||group(id)===null,
  // Goes into the account without a question. Everybody else waits until the grown-up adds them.
  joinsAlone:id=>['teen','grown'].includes(group(id)),
  // Under 13 the choice starts at "only on this device".
  needsYes:id=>group(id)==='child'
 }
}
