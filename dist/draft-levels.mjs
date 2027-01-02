import {draftPlans,draftsReady} from './draft-budgets.mjs';
import {readSheet} from './press-levels.mjs';
// First Drafts, cases 6,001–7,000. Rule boards open and split each chapter of ten, and a
// boss closes it. Every other board keeps to the cast of its twenty levels (arrivals.mjs).
// Keep the central nine squares intact so every rule fits every silhouette.
export const draftCutouts=[
 ['Lighthouse','353577999','A lamp at the top and a very wide front step.'],
 ['Library card','9v9999999','One corner has been nibbled by a date stamp.'],
 ['Wing sketch','tjn999njt','A wing, as drawn by somebody who wanted one.'],
 ['Empty drawer','9a9999b99','There is room in it for exactly one fox.'],
 ['On loan','99g999g99','Two holes where the string went.'],
 ['Second try','nvv999wwo','Better than the first one and still not straight.'],
 ['Old owl','dd9999775','Two tufts and a good deal of chest.'],
 ['Paw print','pp9799997','Four toes, going the other way.'],
 ['Lamp room','57a999a99','Glass all round and a seat in the middle.'],
 ['Enormous ears','bbb999975','They were always going to be enormous.'],
 ['Page behind','jjn999ooo','It follows the other page everywhere.'],
 ['Button eye','57f999975','One button. The other eye is a wink.'],
 ['Straight ears','aa9999977','Both of them are perfectly straight.'],
 ['Two drafts','aa9999a9a','They are the same, apart from everything.'],
 ['Rubbed out','9w9v9w9v9','You can still see where it was.'],
 ['Wet page','799999d9d','Hang it up by the dry end.'],
 ['Torn corner','jnv999999','It is the corner where you sign.'],
 ['Loud whisper','557799995','It starts small and it does not stay small.'],
 ['Tall hat','777799999','It does not fit. It will be kept.'],
 ['Spiral stairs','tnv999wom','Two hundred steps, and then the same ones down.']
];
// A board with an older rule and obstacles asks for both, so a skill or a power always has something to do.
// An s after the number of obstacles means that about one in six of them may stay. An ! after a kind means that only
// this one is the job, and the rest is just in the way.
export function readPlan(row,k){
 const parts=row.split(' '),spare=parts[5].endsWith('s');if(spare)parts[5]=parts[5].slice(0,-1);
 const only=parts[6].split('+').find(t=>t.endsWith('!'))?.slice(0,-1);parts[6]=parts[6].replace('!','');
 const page=readSheet(parts.join(' '),k,6001);
 if(page.fastener&&page.types.length)page.also=true;
 if(spare)page.spare=true;
 if(only)page.only=only;
 return page;
}
// The volume needs 6,000 cases in front of it. Where an earlier volume has not shipped
// yet, its levels keep the long file’s own sheets, board for board.
export function drawDrafts(campaign,debuts,shapes,longPage){
 if(!draftsReady)return;
 while(campaign.length<6000)campaign.push({...longPage(campaign.length+1),filed:true});
 for(const [k,row] of draftPlans.entries()){
  if(k%50===0)debuts[6001+k]=shapes.find(s=>s.name===draftCutouts[k/50][0]).id;
  campaign.push(readPlan(row,k));
 }
}
