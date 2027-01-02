// The light a floor stands in. The six painted offices and the pictures come round again on later
// floors, and this is what makes the second visit a different hour, season or weather.
// Floors 1 to 6 (levels 1 to 300) are in plain light, as they always were.
//
// name: what it is. tone: the color the whole picture leans to. light: what it is lit with.
// air: what hangs in the air, drawn in lights.css. wall, edge: the two colors of the rays behind a finished picture.
const LIGHTS=[
 ['a rainy evening','#2f6fb08c','#a9c4ee','rain','#244a7a','#1b385f'],
 ['late gold','#d08a1f66','#ffe3a6','','#7a4b16','#5d380f'],
 ['the lunch hour','#ff9a5a4d','#fff0d2','','#8a3a2b','#6a2a1f'],
 ['under the sea','#1fa3a380','#b5e9e4','','#1a5a68','#12434f'],
 ['the spare lamp','#5f9a3a73','#c3cf9a','','#3c5a26','#2c441b'],
 ['a pink dusk','#d0508f73','#f6bfd6','','#7a2c5c','#5d1f45'],
 ['first snow','#8fc4ea8c','#e2f2ff','snow','#3d6486','#2c4b67'],
 ['payday morning','#e0b03059','#fff1bd','','#6d5514','#53400d'],
 ['an old photograph','#a8743f99','#f1dbb4','','#65482c','#4c3520'],
 ['the night shift','#4450c08c','#8f9be0','','#2c2f6e','#202254'],
 ['quiet hours','#8a62c880','#cdbdf0','','#4f3a7d','#3c2b61'],
 ['a red sunset','#d2442f73','#ffbfa0','','#8a2b22','#691e17'],
 ['moonlight','#3f86b88c','#a8cbe0','','#22506b','#183c52'],
 ['sunrise','#ff8f6a59','#ffdcc0','','#9a4a34','#783625']
];
// The offices in another order, so a floor never stands in the room of the floor before or of its first visit.
const ROOMS=[2,4,0,3,1,5];
const START=6;
// Every 42 floors room and light have met. Then the lights move on by one.
export function lookOf(i,turn=0){
 const k=Math.floor(i/5)-START;if(k<0)return null;
 const [name,tone,light,air,wall,edge]=LIGHTS[(k+Math.floor(k/42)+turn*5)%LIGHTS.length];
 return {name,tone,light,air,wall,edge,room:ROOMS[k%6],flip:Math.floor(k/6)%2===0};
}
// The custom properties a room needs. lights.css paints with them.
export const roomLight=i=>{const x=lookOf(i);return x?';--room-tone:'+x.tone+';--room-light:'+x.light+';--room-air:'+(x.air?'var(--air-'+x.air+')':'none')+';--room-turn:'+(x.flip?-1:1):''};
