import { siege, breaker } from '../refit.ts'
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
export function drawing(i:number, rig = 0) {
  const weapon = rig === siege && i === 0
    ? `<path fill="url(#steel0)" d="M6 32V14l12-8h25l9 8h38v15H51l-8 6H11z"/><path fill="#363d48" d="M76 10h20v23H76zM20 35h26v5H20z"/><path stroke="#ffb953" stroke-width="4" d="M17 13v13m9-13v13m9-13v13m46-12v13m8-13v13"/>`
    : rig === breaker && i === 2
      ? `<path fill="url(#steel2)" d="M8 10h60l26 12-26 12H8z"/><path fill="#dd6336" d="M60 10h10l24 12-24 12H60z"/><path fill="#3c4650" d="M14 10L6 4h23l7 6zm0 24-8 6h23l7-6z"/><path stroke="#3a3332" stroke-width="4" d="M32 11v22m8-22v22"/>`
      : guns[i]
  return `<svg viewBox="0 0 100 44" aria-hidden="true" stroke="#0c1013" stroke-width="1.5" stroke-linejoin="round">
    <defs><linearGradient id="steel${i}" x2="0" y2="1">
    <stop stop-color="#697379"/><stop offset=".32" stop-color="#e3e0d1"/><stop offset=".6" stop-color="#8a9498"/>
    <stop offset=".85" stop-color="#46525d"/><stop offset="1" stop-color="#879497"/></linearGradient></defs>
    ${weapon}</svg>`
}
