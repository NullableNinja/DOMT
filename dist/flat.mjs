// A drawing that never moves, as one picture. Written out, the till alone is 376 shapes, and a map
// with two of them has five times as many elements to style, lay out and keep as the rest of it.
// Only for drawings that carry their own colors: a picture cannot see the page's CSS.
const made=new Map();
export function flat(drawing){
 if(!made.has(drawing)){
  const cls=drawing.match(/^<svg class="([^"]*)"/)?.[1];
  if(cls===undefined||!/^<svg[^>]* xmlns=/.test(drawing)||/var\(|currentColor/.test(drawing))throw new Error('Not a drawing that can stand alone.');
  made.set(drawing,'<img class="'+cls+'" alt="" aria-hidden="true" decoding="sync" draggable="false" src="data:image/svg+xml,'+encodeURIComponent(drawing)+'">');
 }
 return made.get(drawing);
}
