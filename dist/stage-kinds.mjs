// What stands behind the fifth level of every ten. One table for all of them. `n` is the number of the
// bonus stage, which comes after level n*10+5: rush 45, 65, 85, 105..., rescue 35, 75, 115, 155...
// A stage somebody has begun or won stays what it was, see rushHere() and rescueHere().
import {OPENING} from './opening-bonus.mjs';
export const kindAt=n=>n===OPENING||n<3?'quiet':n%2===0?'rush':n%4===3?'rescue':'quiet';
