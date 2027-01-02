// The short way of writing numbers and dates gives exactly what the browser gives.
import assert from 'node:assert/strict';
import {comma,local,dayLine} from './dist/numbers.mjs';
for(const n of [0,7,-7,12,999,1000,-1000,1594,10000,99999,100000,999999,1000000,-1234567,123456789,Number.MAX_SAFE_INTEGER,.5,1234.5,1e21,NaN,Infinity])assert.equal(comma(n),n.toLocaleString('en-US'));
for(let n=-3000;n<200000;n+=37)assert.equal(comma(n),n.toLocaleString('en-US'));
const was=Object.getOwnPropertyDescriptor(globalThis,'navigator');
for(const l of ['en-US','en-GB','en-AU','en-CA','en-NZ','en-IE'])for(const n of [0,999,1000,1594,1234567])assert.equal(n.toLocaleString(l),comma(n),l);
// Anybody else keeps the way of their own phone.
for(const l of ['de-DE','en-IN','en-ZA','fr','',undefined]){Object.defineProperty(globalThis,'navigator',{value:{language:l},configurable:true});let asked=0;const own=Number.prototype.toLocaleString;Number.prototype.toLocaleString=function(...a){asked++;return own.apply(this,a)};try{local(1594)}finally{Number.prototype.toLocaleString=own}assert.equal(asked,1,String(l))}
if(was)Object.defineProperty(globalThis,'navigator',was);else delete globalThis.navigator;
for(let d=0;d<800;d++){const x=new Date(2026,0,1+d,12);assert.equal(dayLine(x),x.toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric'}))}
console.log('Numbers and dates: the short way matches the browser.');
