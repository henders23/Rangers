import type { Campaign } from './campaign.ts'

// Rig numbers are stored in checkpoints. Reserve the first six for the original fittings.
export const siege = 6, breaker = 7
export function hardware(g: Campaign) {
  const watch = g.tale?.watch
  return { ...g.level, belt: !!watch?.upgrades.includes(0), rig: watch?.rig ?? 0 }
}
export type Hardware = ReturnType<typeof hardware>

// Side elevation registered to the 731 × 314 dock illustration.
export function refitDrawing(h: Hardware) {
  const heavy = h.rig === siege
  const panels = Array.from({length: h.armor * 3}, (_, i) =>
    `<g transform="translate(${202 + 38*i} ${242 - i*8})">
      <path fill="#373d45" d="M0 0l36-8v32L3 32z"/>
      <path fill="#8b8c80" d="M2 1l32-7-3 23-25 5z"/>
      <path stroke="#ebd9ae" d="M5 2l26-6"/><path stroke="#ae4825" stroke-width="4" d="M9 9l16-4"/>
    </g>`).join('')
  const emitters = Array.from({length:h.shield}, (_,i) =>
    `<g transform="translate(${164+i*63} ${119-i*12})">
      <path fill="#656f76" d="M-17 5v-14l7-6h18l9 5V5z"/>
      <path stroke="#8ff5ff" stroke-width="4" d="M-12-6h24M-12 0h24"/>
    </g>`).join('')
  return `<svg aria-hidden="true" class="refitSide" viewBox="0 0 731 314" stroke="#111722" stroke-width="2" stroke-linejoin="round">
    ${panels}${emitters}
    <g transform="translate(489 78) rotate(-10)">
      ${h.guns || heavy || h.rig === 1 ? `<path fill="#252c34" d="M-17 5v-18l11-9h44l10 9v18z"/>
        <path fill="#bdb8a1" d="M-15-11l10-9h40l9 9z"/>
        <path fill="#777c74" d="M30-16h${heavy ? 136 : 78}v${heavy ? 14 : 8}H30z"/>
        <path fill="#c27436" d="M8-19h8V0H8zM21-19h5V0h-5z"/>
        ${heavy ? '<path fill="#424957" d="M139-20h30v22h-30z"/><path stroke="#ffc45e" d="M146-17v16m8-16v16"/>' : ''}
        ${h.guns > 1 ? '<path fill="#afab98" d="M35-6h73v7H35z"/>' : ''}` : ''}
    </g>
    ${h.belt || h.rig === breaker ? '<g transform="translate(340 162) rotate(-12)"><path fill="#505968" d="M0 0v-31h62V0z"/><path stroke="#eeaa62" stroke-width="6" d="M10-24v16m14-16v16m14-16v16m14-16v16"/></g>' : ''}
  </svg>`
}
