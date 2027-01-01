// The eighteen things on the lost property shelf, in HQ order: three to a floor.
const p=(c,d)=>'<path fill="'+c+'" d="'+d+'"/>',l=(c,w,d)=>'<path fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" d="'+d+'"/>';
const o=(c,x,y,r,q=r)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+q+'" fill="'+c+'"/>',b=(c,x,y,w,h,r=2)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
const ink='#3b2030',cream='#fff6e2',sand='#e3c993',red='#d8343c',dark='#9f1f2f',gold='#ffc531',brass='#b8741a',teal='#12a192',deep='#0a655f',sky='#4fa3e0',navy='#2c4a78';
const ART=[
 ['Phone',b(dark,10,28,44,26,6)+b(red,10,26,44,24,6)+p(red,'M6 20Q32 2 58 20L56 28 44 27 42 20H22L20 27 8 28Z')+o(cream,32,38,10)+o(red,32,38,5)+[0,1,2,3,4,5].map(i=>o(ink,32+7.5*Math.cos(i),38+7.5*Math.sin(i),1.3)).join('')],
 ['Lost key',o(brass,20,22,14)+o(gold,20,20,14)+o('#fff',20,20,6)+p(brass,'M28 28l26 26-6 6-4-4-4 3-4-5 2-4L24 34z')+p(gold,'M29 26l26 26-5 5-4-4-4 3-4-4 2-4L25 32z')],
 ['Lone sock',p(navy,'M24 6h20v28q0 6-6 10L24 56Q12 62 8 52q-2-6 6-11l10-7z')+p(sky,'M24 6h16v28L22 50Q12 56 10 50q-1-4 6-8l8-7z')+b(cream,22,4,24,9)+l(cream,4,'M25 20h15M25 28h15')],
 ['Abacus',b(brass,6,8,52,50,4)+b('#6b3d16',11,13,42,40,2)+[20,33,46].map((y,i)=>l(sand,2,'M11 '+y+'h42')+[0,1,2,3].map(k=>o([red,teal,gold][i],17+k*8+(k>1?7:0),y,4,5.5)).join('')).join('')],
 ['Decimal',b(sand,10,12,46,46,6)+b(cream,8,8,46,46,6)+o(dark,31,42,9)+o(red,31,40,9)+o('#ff8a80',28,37,2.6)+l('#cdb787',2.5,'M15 18h32M15 25h18')],
 ['Receipt',p(sand,'M16 6h34v52l-6-5-5 5-6-5-5 5-6-5-6 5z')+p(cream,'M13 4h34v52l-6-5-5 5-6-5-5 5-6-5-6 5z')+l('#a88a5b',3,'M20 15h20M20 23h20M20 31h11')+l(red,4,'M32 41h9')],
 ['Chair',l('#8d7a93',4,'M32 40v10M18 58l14-8 14 8')+o('#8d7a93',17,59,3)+o('#8d7a93',47,59,3)+b(deep,16,4,32,26,8)+b(teal,16,3,30,24,8)+b(deep,12,34,40,10,5)+b('#25c2b0',12,32,40,8,4)],
 ['Rose',l('#2f7f4b',4,'M32 30q4 14-2 30')+p('#3f9a5b','M33 46q10-12 20-8-4 12-20 10z')+p(dark,'M14 18Q16 4 32 6q18-3 18 13 0 16-18 17-18-2-18-18z')+p(red,'M17 15q4-9 15-8 15 0 15 11-3 12-15 12-14-2-15-15z')+l('#ff9a90',3,'M25 19q2-7 9-6 7 2 5 8-3 5-8 2')],
 ['Mug',l(deep,6,'M44 24q14-2 12 10-2 10-13 9')+p(deep,'M10 18h36v30q0 9-9 9H19q-9 0-9-9z')+p(teal,'M10 16h33v28q0 9-9 9H19q-9 0-9-9z')+o(cream,28,17,18,5)+o('#5a3420',28,17.5,14,3.4)+p(cream,'M27 29l3 6 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z')],
 ['Shreds',[[8,'#fff2d4',-8],[18,sky,4],[27,cream,-3],[37,red,6],[46,gold,-5]].map(([x,c,a])=>'<g transform="rotate('+a+' 32 32)">'+p(c,'M'+x+' 6q6 9 0 18t0 18 1 16h7q-5-8 0-16t0-18 0-18z')+'</g>').join('')],
 ['Offcut',p(sand,'M8 14L50 8l8 30-16 20-32-8z')+p(cream,'M8 11L48 6l8 28-14 8 0 12-32-6z')+p('#cdb787','M42 42l14-8-14 20z')+l(red,2.5,'M14 20l28-5')+'<path d="M14 30l30-5" stroke="#8d7a93" stroke-width="2.5" stroke-dasharray="4 4"/>'],
 ['Folder',p(brass,'M6 14h20l6 7h26v36H6z')+b(cream,12,16,38,20)+p(gold,'M4 28h56l-5 28H9z')+b(cream,20,38,24,9)+l(ink,2,'M25 42.500h14')],
 ['Monitor',b(ink,4,8,56,38,5)+b('#5f4b6b',4,6,56,36,5)+b('#123a3a',9,11,46,26,3)+p('#25c2b0','M16 17l8 6-8 6v-4l3-2-3-2z')+l('#25c2b0',3,'M28 29h12')+p('#8d7a93','M26 44h12l3 10H23z')+b('#8d7a93',16,53,32,5)],
 ['Cable',l(ink,7,'M14 54Q2 34 20 30t26 0q14-6 4-18')+l('#8e5bd6',4.500,'M14 54Q2 34 20 30t26 0q14-6 4-18')+p('#8d7a93','M8 50h13v11H8z')+l(gold,2.500,'M12 61v2M17 61v2')+p('#8d7a93','M43 2l12 2-2 11-12-2z')],
 ['Mouse',l(ink,3,'M32 20Q30 6 44 6t12-2')+p('#8d7a93','M14 34q0-17 18-17t18 17v8q0 18-18 18T14 42z')+p('#eef0f6','M14 32q0-16 18-16t18 16v7q0 17-18 17T14 39z')+l('#8d7a93',2.500,'M32 17v16M15 33h34')+b(red,29.500,21,5,9,2.500)],
 ['Portrait',b(brass,7,4,50,58,4)+b(gold,7,3,50,55,4)+b('#35273d',14,10,36,41,2)+p('#ff812d','M20 20l8 6h8l8-6-2 14-10 10-10-10z')+p(cream,'M22 34l8-2 2 5 2-5 8 2-10 10z')+o(ink,27.500,30,1.700)+o(ink,36.500,30,1.700)+p(teal,'M20 51q12-10 24 0z')],
 ['Quill',p(sky,'M56 4Q28 4 18 40l4 6Q46 42 56 4z')+p('#8fd0ff','M56 4Q28 8 18 40l3 4Q36 26 56 4z')+l(cream,2.500,'M54 6Q30 24 14 56')+p(ink,'M18 40l6 5-12 16z')],
 ['Crown',p(brass,'M6 18l13 12L32 8l13 22 13-12-6 38H12z')+p(gold,'M6 16l13 12L32 6l13 22 13-12-6 34H12z')+b(cream,12,48,40,6)+o(red,32,38,5)+o(teal,19,41,3.500)+o(teal,45,41,3.500)+o(gold,32,6,4)+o(gold,6,16,3.500)+o(gold,58,16,3.500)]
];
export const LOST=ART.map(a=>a[0]);
export const lostArt=i=>'<svg class="cl-thing" viewBox="0 0 64 64" aria-hidden="true" focusable="false">'+ART[i][1]+'</svg>';
