// Cut paper for the card packs: the pack itself, paper scraps and the keepsake. Plain shapes without ids.
// The pack is an office envelope, the kind that goes round the building with a string on two buttons.
const p=(fill,d,extra='')=>'<path fill="'+fill+'" d="M'+d+'Z" '+extra+'/>';
const all=(...cuts)=>cuts.map(([c,d])=>p(c,d)).join('');
const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const ink='#2e1d2f',TEAR='0 46 10 52 22 44 34 53 46 45 58 54 70 46 82 54 94 45 106 53 118 45 130 54 142 46 154 53 160 47';
const face=all(['#e5672c','-24 -12 -18 -27 -8 -17 8 -17 18 -27 24 -12 14 8 0 20 -14 8'],['#ff8a3c','-24 -12 -18 -27 -8 -17 0 -17 0 20 -14 8'],['#fff8ea','-18 -2 -6 2 0 12 6 2 18 -2 8 12 0 20 -8 12'],[ink,'-4 11 4 11 0 17'])+dot(-9,-4,2.8,ink)+dot(9,-4,2.8,ink);
const fox='<g transform="translate(80 118)">'+p('#fff2d4','-33 -33 33 -35 35 33 -34 34')+p('#e3c993','-34 34 35 33 34 38 -33 39')+face+'</g>';
// Pip, folded, on the back of every card.
export const backArt=()=>'<svg viewBox="-40 -40 80 80" aria-hidden="true" focusable="false"><circle r="37" fill="#2e1d2f"/><circle r="34" fill="#fff2d4"/><g transform="translate(0 2)">'+face+'</g></svg>';
// Two parts, so the top can come off.
export const packArt=()=>'<svg class="cp-env" viewBox="-8 -8 176 216" aria-hidden="true" focusable="false"><g class="cp-body" stroke-linejoin="round">'+
 '<path d="M'+TEAR+' 158 200 2 200Z" fill="'+ink+'" stroke="'+ink+'" stroke-width="7"/>'+p('#c98d42',TEAR+' 158 200 2 200')+p('#e0a95c',TEAR.split(' ').slice(0,20).join(' ')+' 92 200 2 200')+
 p('#b67a33','2 186 158 186 158 200 2 200')+p('#d8343c','1 150 159 144 159 168 1 174')+p('#9f1f2f','1 170 159 164 159 168 1 174')+
 '<path d="M12 62H52M12 72H40M118 62H148M126 72H148" stroke="#8a5a26" stroke-width="3" stroke-linecap="round"/>'+fox+
 '<path d="M62 158.500l3 6 6.500.8-4.700 4.500 1.200 6.500-6-3.200-6 3.200 1.200-6.500-4.700-4.500 6.500-.8zM98 157l3 6 6.500.8-4.700 4.500 1.200 6.500-6-3.200-6 3.200 1.200-6.500-4.700-4.500 6.500-.8z" fill="#ffc531" transform="translate(0 -6)"/></g>'+
 '<g class="cp-top" stroke-linejoin="round"><path d="M4 0H156L'+TEAR.split(' ').reduceRight((a,_,i,t)=>i%2?a:a+' '+t[i]+' '+t[i+1],'')+'Z" fill="'+ink+'" stroke="'+ink+'" stroke-width="7"/><path d="M4 0H156L'+TEAR.split(' ').reduceRight((a,_,i,t)=>i%2?a:a+' '+t[i]+' '+t[i+1],'')+'Z" fill="#d79a4c"/>'+p('#f0c27c','4 0 156 0 157 9 3 9')+
 '<path d="M62 24Q80 44 98 24Q80 6 62 24M98 24Q112 38 106 42" fill="none" stroke="#d8343c" stroke-width="3.500" stroke-linecap="round"/>'+dot(62,24,9,ink)+dot(62,23,7,'#d8343c')+dot(62,23,2,ink)+dot(98,24,9,ink)+dot(98,23,7,'#d8343c')+dot(98,23,2,ink)+'</g></svg>';
export const scrapArt=(cls='')=>'<svg class="cp-scrap '+cls+'" viewBox="0 0 48 48" aria-hidden="true" focusable="false" stroke="'+ink+'" stroke-width="2.500" stroke-linejoin="round">'+p('#4fb0f5','6 22 17 12 27 18 21 31 11 33')+p('#ffc531','20 8 33 5 41 15 32 24 23 20')+p('#ff7a70','17 28 30 21 43 29 36 42 22 43')+p('#fff2d4','22 31 30 27 36 32 31 38 24 37')+'</svg>';
// The prize for a whole collection: a little card box on a gold stand, like the other golden keepsakes.
export const isCardKeep=id=>/^c-(office|away)$/.test(id);
export const cardKeepArt=id=>id==='c-away'?suitcase:cardBox;
const suitcase='<svg class="tr-art tr-keep gold" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><ellipse cx="50" cy="96" rx="40" ry="3.500" fill="#140c1955"/>'+
 all(['#9a5f12','18 80 82 80 88 96 12 96'],['#ffc531','18 80 50 80 50 96 12 96'],['#e59f1c','50 80 82 80 88 96 50 96'],['#ffe79a','14 78 86 78 86 83 14 83'])+
 '<path d="M38 30V17H62V30" fill="none" stroke="#9a5f12" stroke-width="6" stroke-linejoin="round"/>'+all(['#9a5f12','18 30 82 30 86 79 14 79'],['#e59f1c','20 28 80 28 83 75 17 75'],['#ffc531','20 28 50 28 50 75 17 75'],['#fff0ab','20 28 80 28 80.500 34 19.500 34'],['#b8741a','29 28 36 28 35 75 27 75'],['#b8741a','64 28 71 28 73 75 65 75'])+
 all(['#d8343c','40 42 58 39 61 55 43 58'],['#fff8ea','44 46 54 44.500 56 51.500 46 53'],['#12a192','42 61 55 62 54 71 41 70'])+'</svg>';
const cardBox='<svg class="tr-art tr-keep gold" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><ellipse cx="50" cy="96" rx="40" ry="3.500" fill="#140c1955"/>'+
 all(['#9a5f12','18 80 82 80 88 96 12 96'],['#ffc531','18 80 50 80 50 96 12 96'],['#e59f1c','50 80 82 80 88 96 50 96'],['#ffe79a','14 78 86 78 86 83 14 83'])+
 '<g transform="rotate(-16 40 50)">'+all(['#cdb787','24 18 50 18 50 60 24 60'],['#fff2d4','24 16 50 16 50 58 24 58'],['#0a746b','28 20 46 20 46 40 28 40'])+'</g><g transform="rotate(15 62 50)">'+all(['#cdb787','52 18 78 18 78 60 52 60'],['#fff2d4','52 16 78 16 78 58 52 58'],['#3567b0','56 20 74 20 74 40 56 40'])+'</g>'+
 all(['#cdb787','36 10 64 10 64 56 36 56'],['#fff8ea','36 8 64 8 64 54 36 54'],['#d8343c','40 12 60 12 60 34 40 34'],['#ffc531','50 14 52.600 20 59 20.700 54.200 25 55.600 31.500 50 28.200 44.400 31.500 45.800 25 41 20.700 47.400 20'])+
 all(['#9a5f12','20 48 80 48 76 79 24 79'],['#ffc531','20 48 50 48 50 79 24 79'],['#e59f1c','50 48 80 48 76 79 50 79'],['#fff0ab','17 44 83 44 83 52 17 52'],['#b8741a','42 57 58 57 58 69 42 69'],['#fff8dc','44 59 56 59 56 67 44 67'])+'</svg>';
