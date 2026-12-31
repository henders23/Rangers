// What each bought gun's fire looks like against the dark, by its number in watch.ts.
export const fire: Record<number, string> = { 1: '#bfe9ff', 6: '#ff9a36', 7: '#ff9a36', 8: '#ffe9a8', 9: '#ffbe4a', 10: '#ff8a4a', 11: '#ff8a5c', 12: '#ffd257', 13: '#b98cff', 14: '#6dffb0' }
// Original side elevations for the four weapon cards.
const brass = '#ebac50'
const rivets = (x:number,y:number,n:number) => Array.from({length:n},(_,i)=>
  '<rect x="'+(x+i*6)+'" y="'+y+'" width="2" height="6" fill="#192126" stroke="none"/>').join('')
const guns = [
  `<path fill="url(#steel0)" d="M11 19l11-8h26l6 5h38v5H52v3h38v5H49l-7 4H20l-9-5z"/>
   <path d="M20 26V16h23v7H28v4M48 13v16m12-13v5m-4 3v5m27-13v5m2 3v5" fill="none"/>
   <path fill="#424c52" d="M26 30h17l-4 8H26z"/><path stroke="#e5d9a4" d="M55 18h25"/>${rivets(24,17,3)}`,
  `<path fill="url(#steel1)" d="M9 29l4-11 16-6h14l10 9-7 12H15zm14 3h17l3 6H19z"/>
   <g transform="rotate(-21 32 24)"><path fill="url(#steel1)" d="M30 17h39v13H30zM35 14h9v18h-9zm23 0h7v18h-7z"/>
   <path fill="${brass}" d="M67 23l12-6-5 6 16 3-16 1 7 8z" stroke="none"/></g>
   <circle cx="29" cy="24" r="8" fill="url(#steel1)"/><circle cx="29" cy="24" r="4" fill="#434447"/>${rivets(13,22,2)}`,
  `<path fill="#879298" d="M28 20L13 7h10l18 12m-13 9L14 39h10l17-11"/>
   <path fill="url(#steel2)" d="M18 17h56l18 6-18 6H18z"/><path fill="#bf5846" d="M74 17l18 6-18 6z"/>
   <path stroke="#41484c" d="M33 18v10m5-10v10m29-10v10"/><path fill="#49515a" d="M14 19h5v8h-5z"/>
   <path fill="${brass}" d="M13 20L2 23l11 3" stroke="none"/>`,
  `<path fill="url(#steel3)" d="M9 19l14-8h17l8 5h18v14H43l-5 5H23L9 29z"/>
   <path fill="#344957" d="M16 23h21v5H16zM56 13h8v19h-8zM36 12h6v20h-6z"/>
   <g stroke="#9decff" fill="none"><path d="M65 23l12-4-1 5 21-1m-31-2l6-7 7 2 10-6m-23 16l14 2-1 5 15 1"/>
   <path stroke-width="3" d="M46 18v11m6-11v11m-30-6h9"/></g><circle cx="65" cy="23" r="4" fill="#c5faff" stroke="#54acff"/>`,
]
// The guns you can buy, by their number in watch.ts.
const bought: Record<number, string> = {
  1: `<path fill="url(#steel0)" d="M6 30V15l10-6h21l6 6v15l-6 6H12z"/><path fill="#a9c4d2" d="M43 14h52v4H43zM43 26h52v4H43z"/>
   <path fill="#424c52" d="M50 11h7v22h-7zM88 10h6v11h-6zm0 13h6v11h-6z"/><path stroke="#9decff" stroke-width="2.5" d="M12 22h26"/>`,
  6: `<path fill="url(#steel0)" d="M6 32V14l12-8h25l9 8h38v15H51l-8 6H11z"/><path fill="#363d48" d="M76 10h20v23H76zM20 35h26v5H20z"/><path stroke="#ffb953" stroke-width="4" d="M17 13v13m9-13v13m9-13v13m46-12v13m8-13v13"/>`,
  7: `<path fill="url(#steel2)" d="M8 10h60l26 12-26 12H8z"/><path fill="#dd6336" d="M60 10h10l24 12-24 12H60z"/><path fill="#3c4650" d="M14 10L6 4h23l7 6zm0 24-8 6h23l7-6z"/><path stroke="#3a3332" stroke-width="4" d="M32 11v22m8-22v22"/>`,
  8: `<path fill="url(#steel0)" d="M5 31V13l9-6h27l8 7v17l-8 7H13z"/><path fill="#5d686e" d="M49 11h24v6H49zM49 20h31v6H49zM49 29h24v6H49z"/>
   <path fill="#2b3239" d="M73 10h5v8h-5zM80 19h5v8h-5zM73 28h5v8h-5z"/><path stroke="#ffb953" stroke-width="3" d="M15 14v17m7-17v17m7-17v17m7-17v17"/>`,
  9: `<path fill="url(#steel1)" d="M7 32V16l8-7h26l7 7v16l-6 5H13z"/><path fill="url(#steel1)" d="M48 17h38v11H48z"/><path fill="#2f373e" d="M84 14h11v17H84zM56 15h4v15h-4zM66 15h4v15h-4z"/>
   <path fill="#ebac50" d="M14 37h6v6h-6zm8 0h6v6h-6zm8 0h6v6h-6z"/><path fill="#363d48" d="M16 18h21v7H16z"/>`,
  10: `<path fill="url(#steel1)" d="M8 33V13l10-6h22l9 6v20l-9 5H18z"/><path fill="#717d83" d="M49 8h32v5H49zM49 16h36v5H49zM49 24h36v5H49zM49 32h32v5H49z"/>
   <path fill="#ebac50" d="M81 7l10 3-10 4zM85 15l10 3-10 4zM85 23l10 3-10 4zM81 31l10 3-10 4z"/><circle cx="29" cy="22" r="8" fill="#434f57"/>`,
  11: `<path fill="url(#steel2)" d="M14 5h54l7 5v24l-7 5H14l-7-5V10z"/><g fill="#22282e"><circle cx="24" cy="14" r="6"/><circle cx="41" cy="14" r="6"/><circle cx="58" cy="14" r="6"/><circle cx="24" cy="30" r="6"/><circle cx="41" cy="30" r="6"/><circle cx="58" cy="30" r="6"/></g>
   <g fill="#bf5846"><circle cx="24" cy="14" r="3"/><circle cx="41" cy="14" r="3"/><circle cx="58" cy="14" r="3"/><circle cx="24" cy="30" r="3"/><circle cx="41" cy="30" r="3"/></g><path fill="#bf5846" d="M77 27h12l7 3-7 3H77z"/>`,
  12: `<path fill="url(#steel2)" d="M12 15h52v14H12z"/><path fill="#8a9498" d="M64 13l30 9-30 9z"/><path stroke="#39434b" stroke-width="2" d="M70 15l-3 14m9-12l-3 10m9-8l-2 6"/>
   <path fill="#d2a33a" d="M34 15h7v14h-7z"/><path fill="#49515a" d="M14 15L4 6h13l8 9zm0 14-10 9h13l8-9z"/><circle cx="52" cy="22" r="3.5" fill="#9decff"/>`,
  13: `<path fill="url(#steel3)" d="M6 31V13l10-6h20l7 6v18l-7 6H16z"/><path fill="#344957" d="M43 18h42v8H43z"/><g fill="none" stroke="#b98cff" stroke-width="4"><ellipse cx="54" cy="22" rx="5" ry="14"/><ellipse cx="67" cy="22" rx="5" ry="12"/><ellipse cx="80" cy="22" rx="4" ry="9"/></g>
   <circle cx="26" cy="22" r="7" fill="#b98cff"/><circle cx="26" cy="22" r="3" fill="#f0e4ff"/>`,
  14: `<path fill="url(#steel3)" d="M8 31V13l9-6h22l10 7v16l-10 7H17z"/><path fill="#59636a" d="M49 14l24-9 20 9-20-2-14 8zM49 30l24 9 20-9-20 2-14-8z"/><path stroke="#6dffb0" stroke-width="3" fill="none" d="M92 22H62m22-6l-8 12m-6-12l-8 12"/>
   <path fill="#28333a" d="M18 15h21v14H18z"/><path fill="#6dffb0" d="M20 24h4v3h-4zM26 20h4v7h-4zM32 17h4v10h-4z"/>`,
}
export function drawing(i:number, rig = 0) {
  const weapon = bought[rig] ?? guns[i]
  return `<svg viewBox="0 0 100 44" aria-hidden="true" stroke="#0c1013" stroke-width="1.5" stroke-linejoin="round">
    <defs><linearGradient id="steel${i}" x2="0" y2="1">
    <stop stop-color="#697379"/><stop offset=".32" stop-color="#e3e0d1"/><stop offset=".6" stop-color="#8a9498"/>
    <stop offset=".85" stop-color="#46525d"/><stop offset="1" stop-color="#879497"/></linearGradient></defs>
    ${weapon}</svg>`
}
