import * as T from 'three'
import type { Bloom } from './finish.ts'

// Develops a close-up like film: warm where the light lands, cold in the shadows. It can be the whole
// page, or one of two pictures with a slanted gutter between them.
const vertex = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }'
const fragment = /* glsl */ `
uniform sampler2D tColor, near, far;
uniform float bleeds;
uniform vec2 cut;
uniform float exposure, side, aspect;
varying vec2 vUv;
const vec3 ink = vec3(.035, .03, .045), paper = vec3(.94, .89, .77);
vec3 developed(vec3 c) {
  const mat3 A = mat3(.59719, .076, .0284, .35458, .90834, .13383, .04823, .01566, .83777);
  const mat3 B = mat3(1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602);
  c = A * (c * exposure / .6);
  c = clamp(B * ((c * (c + .0245786) - .000090537) / (c * (.983729 * c + .432951) + .238081)), 0., 1.);
  float grey = dot(c, vec3(.299, .587, .114));
  c = mix(vec3(grey), c, .92);
  c = mix(c, c * c * (3. - 2. * c), .3) + vec3(0., .0035, .0075) * (1. - smoothstep(0., .35, grey));
  c *= mix(vec3(1.), vec3(1.05, 1., .94), smoothstep(.25, .8, grey));
  return mix(c * 12.92, 1.055 * pow(max(c, vec3(0.)), vec3(1. / 2.4)) - .055, step(.0031308, c));
}
void main() {
  // How far this pixel is from the gutter, in screen heights.
  float gap = side * ((vUv.x - cut.x) * aspect - (vUv.y - .5) * cut.y);
  if (gap < -.011) discard;
  gl_FragColor = vec4(gap < -.0075 ? ink : gap < .0075 ? paper : gap < .011 ? ink : developed(texture2D(tColor, vUv).rgb + (bleeds > 0. ? texture2D(near, vUv).rgb * .3 + texture2D(far, vUv).rgb * .42 : vec3(0.))), 1.);
}`

// One picture out of a page of two. The gutter crosses the middle of the page at `x` and leans by
// `lean`, and the picture is whatever's to the left (-1) or the right (1) of it.
export type Panel = { x: number; lean: number; side: 1 | -1 }

export class Closeup {
  private view: T.WebGLRenderTarget
  private page = new T.Scene()
  private flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  private print = new T.ShaderMaterial({
    vertexShader: vertex, fragmentShader: fragment, depthTest: false, depthWrite: false, toneMapped: false,
    uniforms: { tColor: { value: null }, cut: { value: new T.Vector2() }, exposure: { value: 1 }, side: { value: 1 }, aspect: { value: 1 }, near: { value: null as T.Texture | null }, far: { value: null as T.Texture | null }, bleeds: { value: 0 } },
  })
  constructor(private renderer: T.WebGLRenderer, samples: number, private bloom?: Bloom) {
    this.view = new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, samples })
    this.print.uniforms.tColor.value = this.view.texture
    const sheet = new T.Mesh(new T.PlaneGeometry(2, 2), this.print)
    sheet.frustumCulled = false
    this.page.add(sheet)
  }
  // Fewer looks at each edge, for a machine that's falling behind.
  edges(samples: number) {
    if (this.view.samples === samples) return
    this.view.dispose()
    this.view.samples = samples
  }
  render(scene: T.Scene, lens: T.Camera, panel?: Panel) {
    const { renderer: r, view } = this, u = this.print.uniforms
    const { width, height } = r.domElement
    const tone = r.toneMapping, shadows = r.shadowMap.autoUpdate, clears = r.autoClear
    // Only draw the part of the page this picture covers.
    const edge = panel ? panel.x * width : 0, slack = panel ? Math.abs(panel.lean) * height / 2 + 0.02 * height : 0
    const from = panel?.side === 1 ? Math.max(0, Math.floor(edge - slack)) : 0
    const to = panel?.side === -1 ? Math.min(width, Math.ceil(edge + slack)) : width
    if (to <= from) return
    if (view.width !== width || view.height !== height) view.setSize(width, height)
    view.scissor.set(from, 0, to - from, height)
    view.scissorTest = true
    u.exposure.value = r.toneMappingExposure
    u.aspect.value = width / height
    u.side.value = panel?.side ?? 1
    u.cut.value.set(panel?.x ?? -9, panel?.lean ?? 0)
    r.toneMapping = T.NoToneMapping
    r.autoClear = true
    // Nobody's moved since the first picture on this page, so neither have their shadows.
    r.shadowMap.autoUpdate = shadows && panel?.side !== 1
    r.setRenderTarget(view)
    r.render(scene, lens)
    r.shadowMap.autoUpdate = shadows
    if (this.bloom) {
      this.bloom.make(view.texture, width, height, 1.1)
      u.near.value = this.bloom.near.value
      u.far.value = this.bloom.far.value
      u.bleeds.value = 1
    }
    r.setRenderTarget(null)
    // The second picture goes on the same page as the first.
    r.autoClear = panel?.side !== 1
    r.render(this.page, this.flat)
    r.autoClear = clears
    r.toneMapping = tone
  }
}

// Fit a camera's whole picture into part of the page. The rectangle is in clip space.
export function inset(out: T.Camera, camera: T.Camera, x: number, y: number, width: number, height: number) {
  camera.updateMatrixWorld()
  out.matrixAutoUpdate = out.matrixWorldAutoUpdate = false
  out.matrixWorld.copy(camera.matrixWorld)
  out.matrixWorldInverse.copy(camera.matrixWorldInverse)
  out.projectionMatrix.set(width, 0, 0, x, 0, height, 0, y, 0, 0, 1, 0, 0, 0, 0, 1).multiply(camera.projectionMatrix)
  out.projectionMatrixInverse.copy(out.projectionMatrix).invert()
  return out
}
