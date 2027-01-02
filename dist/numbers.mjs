// Numbers with commas. The browser's own way loads all its language data the first time it is asked, and
// on a phone that is a tenth of the whole start. A whole number needs none of it.
const grouped=n=>String(n).replace(/\B(?=(\d{3})+$)/g,',');
export const comma=n=>Number.isSafeInteger(n)?grouped(n):n.toLocaleString('en-US');
// The way the phone writes them. Only the kinds of English that use commas in threes take the short way.
const plain=()=>/^en(-(US|GB|AU|CA|NZ|IE))?$/i.test(globalThis.navigator?.language||'');
export const local=n=>Number.isSafeInteger(n)&&plain()?grouped(n):n.toLocaleString();
// Friday, Jan 2
const DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],MONTHS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
export const dayLine=d=>DAYS[d.getDay()]+', '+MONTHS[d.getMonth()]+' '+d.getDate();
