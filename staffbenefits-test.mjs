import assert from 'node:assert/strict';
import {encodeSave,readSave} from './dist/transfer.mjs';
import {prepBenefits,keepsBenefits} from './dist/benefits.mjs';
import {init} from './dist/progress.mjs';
import {
 prepStaff,validStaff,staffSummary,staffAction,staffPage,dressedPip,tickStaff,resetStaffDemo
} from './dist/staffbenefits.mjs';

const save=()=>({
 highest:1,coins:180,boosts:{cut:3,cross:2,prism:1},stars:{},stats:{prisms:0,paired:0},medals:{},streak:0,
 companions:{0:1},equipped:0,journey:{turn:7},settings:{motion:false},benefits:{gold:[3,4]}
});
const draw=id=>'<span>sprite-'+id+'</span>';
const page=(s,view,demo=false)=>{
 const html=staffPage(s,draw,view,demo);
 assert.doesNotMatch(html,/undefined|NaN|<script/i);
 assert.match(html,/data-action="benefits"/);
 return html;
};
const action=(s,view,key,id,demo=false)=>staffAction(s,view,demo,{action:'staff-'+key,id:String(id)});
const field=(s,key,id,demo=false)=>action(s,'expeditions',key,id,demo);

const s=save(),legacy=structuredClone(s),p=prepStaff(s);
assert.equal(prepStaff(s),p);
assert.ok(validStaff(s));
const preserved=structuredClone(s);
delete preserved.benefits.staff;
assert.deepEqual(preserved,legacy);
for(const view of ['expeditions','profile','wardrobe']){
 page(s,view);
 assert.ok(staffSummary(s)[view].length>2);
}
const baseline=structuredClone(s);
assert.equal(dressedPip(s,draw),draw(0));
// Locked, forged, misspelled and cross-screen actions must be inert.
for(const [view,key,id] of [
 ['wardrobe','suit',2],['wardrobe','hat',3],['profile','title',2],['profile','badge',1],
 ['profile','color',17],['profile','hat',1],['profile','title','__proto__'],['wardrobe','suit','01'],
 ['expeditions','route',1],['expeditions','crew',5],['expeditions','crew','-1'],['expeditions','claim']
]){
 assert.ok(!action(s,view,key,id).changed);
}
assert.deepEqual(s,baseline);
for(const [key,value] of [
 ['field',{'00':1}],['field',{8:2}],['field',{0:0}],['field',[]],['field',{foo:1}],
 ['trip',{crew:0,route:1,start:15}],['trip',{crew:0,route:0,start:2,coins:500}],
 ['trip',{crew:0,route:0,start:-1}],['trip',{crew:0,route:0,start:'soon'}],
 ['last',{crew:1,route:0}],['color',100],['crew',1],['badge','0'],['title',7],
 ['suit',3],['hat','"><script>'],['route',12],['seasons',1],['seasons',16],['arbitrary',0]
]){
 const altered=structuredClone(s);altered.benefits.staff[key]=value;
 assert.equal(validStaff(altered),false,'invalid '+key+' '+JSON.stringify(value));
}
const backup=Date.now;
let now=new Date(2027,2,1,10).getTime();
Date.now=()=>now;
try{
 assert.ok(field(s,'send').changed);
 assert.equal(p.trip.start,now);
 assert.ok(validStaff(s));
 assert.equal(staffSummary(s).expeditions,'Pip · 05:00');
 assert.ok(!field(s,'send').changed);
 assert.ok(!field(s,'route',0).changed);
 assert.ok(!field(s,'crew',0).changed);
 assert.ok(!field(s,'claim').changed);
 assert.match(page(s,'expeditions'),/role="timer">05:00/);
 const watch={strong:{},p:{},i:{style:{}},button:{}};
 const savedDocument=globalThis.document;
 try {
  globalThis.document={querySelector:()=>({querySelector:k=>watch[k]})};
  now+=299999;tickStaff(s,false);
  assert.equal(watch.strong.textContent,'00:01');assert.ok(watch.button.hidden);
  assert.ok(!field(s,'claim').changed);
  now++;tickStaff(s,false);
  assert.equal(watch.strong.textContent,'Back at HQ');assert.ok(!watch.button.hidden);
  assert.equal(watch.i.style.width,'100%');assert.equal(s.coins,180);
 }finally{
  if(savedDocument===undefined)delete globalThis.document;else globalThis.document=savedDocument;
 }
 // Reloading or sleeping in a suspended phone tab changes no rewards.
 const resumed=JSON.parse(JSON.stringify(s));
 now+=3600000;
 assert.ok(validStaff(resumed));
 assert.equal(staffSummary(resumed).expeditions,'Collect your prize');
 assert.ok(field(resumed,'claim').changed);
 assert.equal(resumed.coins,192);
 assert.ok(!field(resumed,'claim').changed);
 assert.ok(validStaff(resumed));
 assert.equal(resumed.benefits.staff.seasons,1);
 assert.ok(field(s,'claim').changed);
 assert.deepEqual(resumed,s);
 assert.equal(p.field[0],1);assert.ok(!p.trip);
 assert.ok(field(s,'route',1).changed);
 assert.ok(field(s,'send').changed);
 now+=1200000;
 assert.match(field(s,'claim').toast,/Promoted to Courier/);
 assert.equal(s.coins,216);assert.equal(s.boosts.cut,4);
 assert.ok(validStaff(s));
 assert.ok(action(s,'wardrobe','hat',4).changed);
 assert.ok(action(s,'wardrobe','suit',2).changed);
 assert.match(dressedPip(s,draw),/<svg/);
 assert.match(dressedPip(s,draw),/sprite-0/);
 assert.ok(action(s,'profile','title',2).changed);
 assert.ok(action(s,'profile','color',3).changed);
 assert.equal(staffSummary(s).profile,'Field agent');
 assert.match(page(s,'profile'),/Field agent/);
 assert.match(page(s,'wardrobe'),/Blossom/);
 s.highest=301;s.stars={10:3,50:1,300:2};s.companions[17]=1;
 assert.ok(action(s,'profile','badge',17).changed);
 assert.ok(action(s,'profile','title',7).changed);
 assert.ok(field(s,'crew',17).changed);
 const before=structuredClone(s);
 for(let k=0;k<12;k++){
  assert.ok(field(s,'route',k%6).changed);
  now=new Date(2027,k,1,10).getTime();
  assert.ok(field(s,'send').changed);
  const minutes=[5,20,60,120,240,480][k%6];
  now+=minutes*60000;
  assert.ok(field(s,'claim').changed);
  assert.ok(validStaff(s));
 }
 assert.equal(p.field[17],12);assert.equal(p.seasons,15);assert.equal(s.equipped,0);
 assert.equal(s.boosts.cross-before.boosts.cross,4);
 assert.equal(s.boosts.prism-before.boosts.prism,4);
 assert.equal(s.boosts.cut-before.boosts.cut,2);
 assert.match(page(s,'expeditions'),/Chief envoy/);
 assert.ok(action(s,'profile','title',5).changed);
 assert.deepEqual(s.journey,legacy.journey);
 for(let id=0;id<8;id++){
  assert.ok(action(s,'wardrobe','suit',id).changed);
  assert.ok(action(s,'wardrobe','hat',id).changed);
  assert.ok(validStaff(s));
  assert.doesNotMatch(dressedPip(s,draw),/NaN|undefined/);
 }
 // Demo mode is a sandbox, even with an unprepared legacy save.
 const other=save(),copy=structuredClone(other);
 resetStaffDemo();
 assert.match(page(other,'expeditions',true),/5 sec/);
 assert.ok(!field(other,'route',5,true).changed);
 assert.ok(!field(other,'crew',23,true).changed);
 field(other,'send',null,true);
 assert.match(page(other,'expeditions',true),/00:05/);
 now+=5000;
 assert.match(field(other,'claim',null,true).toast,/200 coins/);
 assert.equal(field(other,'claim',null,true).toast,'');
 action(other,'wardrobe','suit',7,true);
 action(other,'profile','title',5,true);
 assert.match(page(other,'wardrobe',true),/<h2>Snow coat/);
 assert.match(page(other,'profile',true),/<strong>Chief envoy/);
 assert.deepEqual(other,copy);
 resetStaffDemo();
 assert.match(page(other,'wardrobe',true),/<h2>Field coat/);

 // A trip spanning a season boundary keeps both sets instead of dropping
 // the outfit advertised at dispatch.
 const boundary=save();
 prepStaff(boundary);
 now=new Date(2027,1,28,23,59).getTime();
 field(boundary,'send');
 now+=300000;
 assert.ok(field(boundary,'claim').changed);
 assert.equal(boundary.benefits.staff.seasons,9);
 assert.ok(validStaff(boundary));
 // Use the same backup codec as a phone changing from browser to installed app.
 const old=save();
 delete old.benefits;
 Object.assign(old,{mode:'journey',journey:null,settings:{theme:'dark',musicVolume:35,soundVolume:75}});
 const fromDisk=value=>readSave(new Blob([encodeSave(value)]));
 const upgraded=await fromDisk(init(old));
 prepBenefits(upgraded);
 assert.equal(upgraded.coins,old.coins);
 assert.ok(keepsBenefits(old,upgraded));
 assert.ok(field(upgraded,'send').changed);
 const phone=await fromDisk(upgraded);
 assert.deepEqual(phone.benefits,upgraded.benefits);
 assert.ok(!keepsBenefits(phone,old));
 now+=300000;
 assert.ok(field(phone,'claim').changed);
 assert.ok(action(phone,'profile','title',2).changed);
 assert.ok(action(phone,'wardrobe','hat',2).changed);
 assert.ok(keepsBenefits(upgraded,phone));
 assert.ok(!keepsBenefits(phone,upgraded));
 const installed=await fromDisk(phone);
 assert.deepEqual(installed.benefits,phone.benefits);
 assert.equal(installed.coins,old.coins+12);
 assert.ok(!field(installed,'claim').changed);
}finally{Date.now=backup}
console.log('Staff Benefits passed · offline expedition, promotion, single claim, wardrobe, profile, isolated samples and strict save checks');
