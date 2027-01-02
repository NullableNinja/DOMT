// The punch clock, drawn so it stays sharp at any size. The hands show the real time.
export function clockArt(date=null){
 const h=date?date.getHours()%12*30+date.getMinutes()/2:300,m=date?date.getMinutes()*6:60;
 return '<svg class="pc-art" viewBox="0 0 80 78" aria-hidden="true"><path d="M9 6h62a7 7 0 0 1 7 7v60a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V13a7 7 0 0 1 7-7z" fill="#7d1a24"/><path d="M9 1h62a7 7 0 0 1 7 7v60a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V8a7 7 0 0 1 7-7z" fill="#d1343b"/><path d="M9 1h62a7 7 0 0 1 7 7v3a7 7 0 0 0-7-7H9a7 7 0 0 0-7 7V8a7 7 0 0 1 7-7z" fill="#f0777a"/>'+
  '<circle cx="40" cy="31" r="25" fill="#7d1a24"/><circle cx="40" cy="30" r="24" fill="#ffc531"/><circle cx="40" cy="30" r="19.5" fill="#fff6e2"/><path d="M40 13.5v4M40 42.500v4M23.5 30h4M52.5 30h4" stroke="#8a6a5d" stroke-width="2.6" stroke-linecap="round"/>'+
  '<g stroke="#2e1d2f" stroke-linecap="round"><path d="M40 30V20" stroke-width="4" transform="rotate('+h+' 40 30)"/><path d="M40 30V16" stroke-width="2.6" transform="rotate('+m+' 40 30)"/></g><circle cx="40" cy="30" r="2.8" fill="#c62a26"/><path d="M12 63h56" stroke="#3b0d14" stroke-width="6" stroke-linecap="round"/></svg>';
}
