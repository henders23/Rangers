import * as T from 'three'

// Adds light without adding coverage. The canvas is see-through, so plain
// additive blending left a black hole wherever a glow faded out.
export const luminous = {
  transparent: true, depthWrite: false, blending: T.CustomBlending,
  blendSrc: T.SrcAlphaFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
} as const

