// The one place where players, the family account and the age question meet.
//
// The question and its rules belong to age.mjs (branch claude/first-start). It keeps {group:'child'|'teen'|'grown'}
// beside each player's save, under their key with '-age-v1' behind. Only the group is read here, never an age,
// and it never leaves the device. null: nobody has asked that player yet.
import {keyOf,people as here} from './people.mjs';
// `ask(then)`, if given, puts the age question to whoever plays now and then runs `then`.
export function createAges({storage=globalThis.localStorage,ask=null,people=here}={}){
 const group=id=>{try{const g=JSON.parse(storage.getItem(keyOf(id)+'-age-v1'))?.group;return ['child','teen','grown'].includes(g)?g:null}catch{return null}};
 const ages={
  group,ask,
  // An email address is asked of grown-ups only, and no answer is no yes.
  maySignIn:id=>group(id)==='grown',
  // Somebody under 16 was here before this player. Then a new "grown-up" may be the same child with another
  // answer: they can open an account that exists, which takes the grown-up's mailbox, but not start one.
  onlyKnown(id){
   const all=people.everybody,me=all.find(p=>p.id===id);
   return !me||all.some(p=>p.id!==id&&p.at<=me.at&&['child','teen'].includes(group(p.id)))
  },
  // Goes into the account without a question. Everybody else waits until the grown-up adds them.
  joinsAlone:id=>!ages.needsYes(id),
  // For everybody else the choice starts at "only on this device".
  needsYes:id=>group(id)!=='grown'||ages.onlyKnown(id),
  young:id=>['child','teen'].includes(group(id))
 };
 return ages
}
