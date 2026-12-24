import * as T from 'three'

// Prints the deck, and anything filmed on it, the way the comic pages look: ink outlines, a few flat
// tones, hatching in the shadows and a dot screen. People get one fine line all the way round.
const vertex = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }'
const fragment = /* glsl */ `
uniform sampler2D tColor, tDepth, tPeople;
uniform vec2 px, cut;
uniform float photo, near, far, dots, exposure, close, parallel, side, aspect;
uniform vec3 tint;
varying vec2 vUv;
const vec3 ink = vec3(.035, .03, .045), paper = vec3(.94, .89, .77);
float linear(float d) { return parallel > .5 ? near + d * (far - near) : near * far / (far - d * (far - near)); }
float depth(vec2 o) { return linear(texture2D(tDepth, vUv + o * px).x); }
float person(vec2 o) {
  vec2 q = vUv + o * px;
  float w = texture2D(tPeople, q).x;
  return w < .9999 && linear(w) <= linear(texture2D(tDepth, q).x) + .03 ? 1. : 0.;
}
vec3 tone(vec3 c) { c = max(c * exposure, 0.); return pow(clamp(c / (1. + .35 * c), 0., 1.), vec3(1. / 2.2)); }
vec3 at(vec2 o) { return tone(texture2D(tColor, vUv + o * px).rgb); }
float luma(vec3 c) { return dot(c, vec3(.3, .59, .11)); }
// The old look: the same close-up as a photograph, warm where the light lands and cold in the shadows.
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
  // How far this pixel is from the slanted gutter between two panels, in screen heights.
  float gap = side * ((vUv.x - cut.x) * aspect - (vUv.y - .5) * cut.y);
  if (gap < -.011) discard;
  if (gap < .011) { gl_FragColor = vec4(gap > .0075 || gap < -.0075 ? ink : paper, 1.); return; }
  if (photo > .5) { gl_FragColor = vec4(developed(texture2D(tColor, vUv).rgb), 1.); return; }

  float d = depth(vec2(0.)), w = .85;
  float bend = max(abs(depth(vec2(w, 0.)) + depth(vec2(-w, 0.)) - 2. * d), abs(depth(vec2(0., w)) + depth(vec2(0., -w)) - 2. * d)) / d;
  float line = close > .5 ? smoothstep(.006, .02, bend) : smoothstep(.0022, .006, bend);
  float me = person(vec2(0.)), ring = 0., reach = close > .5 ? 1.2 : 1.;
  for (int i = 0; i < 12; i++) { float a = 6.2832 * float(i) / 12.; ring = max(ring, person(vec2(cos(a), sin(a)) * reach)); }

  vec3 c = (at(vec2(0.)) * 2. + at(vec2(.8, 0.)) + at(vec2(-.8, 0.)) + at(vec2(0., .8)) + at(vec2(0., -.8))) / 6.;
  if (me > .5) { if (close < .5) c = pow(c, vec3(.72)) * 1.12; }
  else {
    // Soften the plating between the lines, so the floor doesn't compete with who's on it.
    if (close < .5) c = mix(c, (at(vec2(3., 0.)) + at(vec2(-3., 0.)) + at(vec2(0., 3.)) + at(vec2(0., -3.))) / 4., .6 * (1. - line));
    c *= tint;
  }
  float l = luma(c);
  float slope = length(vec2(luma(at(vec2(1., 0.))) - luma(at(vec2(-1., 0.))), luma(at(vec2(0., 1.))) - luma(at(vec2(0., -1.)))));
  float crease = me > .5 ? smoothstep(.16, .42, slope) : smoothstep(.22, .6, slope);
  float steps = me > .5 ? 5. : 4., lit = l * 1.12;
  float level = (floor(lit * steps) + smoothstep(.42, .58, fract(lit * steps))) / steps;
  vec3 col = max(mix(vec3(1.), c / max(l, .03), me > .5 ? 1.5 : 1.25), 0.) * level;
  col *= mix(vec3(.78, .8, 1.05), vec3(1.12, 1.02, .86), smoothstep(.1, .7, level));

  vec2 q = gl_FragCoord.xy;
  float hatch = 1. - smoothstep(.10, .26, abs(fract((q.x + q.y) / (6. * dots)) - .5));
  col = mix(col, ink, hatch * smoothstep(.12, .17, l) * (1. - smoothstep(.27, .33, l)) * (me > .5 ? .55 : .7));
  col = mix(col, ink, 1. - smoothstep(.09, .13, l));
  float r = .36 * (1. - smoothstep(.28, .62, l));
  float dotted = 1. - smoothstep(r - .09, r + .09, length(fract(mat2(.866, .5, -.5, .866) * q / (4.2 * dots)) - .5));
  col = mix(col, ink, dotted * .42 * step(.13, l) * (me > .5 ? .5 : 1.));
  col = mix(col, ink, max(line * (me > .5 ? .6 : 1.), crease * (me > .5 ? .6 : .85)));
  col = mix(col, ink, (1. - me) * ring);
  gl_FragColor = vec4(col, 1.);
}`

// One picture out of a page of two. The gutter crosses the middle of the page at `x` and leans by
// `lean`, and the picture is whatever's to the left (-1) or the right (1) of it.
export type Panel = { x: number; lean: number; side: 1 | -1 }
export const white = new T.Color(1, 1, 1)

export class DeckInk {
  private view: T.WebGLRenderTarget
  private people = new T.WebGLRenderTarget(1, 1, { depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType) })
  private page = new T.Scene()
  private flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  private print = new T.ShaderMaterial({
    vertexShader: vertex, fragmentShader: fragment, depthTest: false, depthWrite: false, toneMapped: false,
    uniforms: {
      tColor: { value: null }, tDepth: { value: null }, tPeople: { value: this.people.depthTexture },
      px: { value: new T.Vector2() }, cut: { value: new T.Vector2() }, near: { value: 1 }, far: { value: 1 }, dots: { value: 1 },
      exposure: { value: 1 }, close: { value: 0 }, parallel: { value: 0 }, side: { value: 1 }, aspect: { value: 1 }, tint: { value: new T.Color() }, photo: { value: 0 },
    },
  })
  constructor(private renderer: T.WebGLRenderer, samples: number) {
    this.view = new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, samples, depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType) })
    this.print.uniforms.tColor.value = this.view.texture
    this.print.uniforms.tDepth.value = this.view.depthTexture
    const sheet = new T.Mesh(new T.PlaneGeometry(2, 2), this.print)
    sheet.frustumCulled = false
    this.page.add(sheet)
  }
  // `lens` draws the scene. `source` is the camera it was cut from, for its near and far planes.
  render(scene: T.Scene, lens: T.Camera, source: T.PerspectiveCamera | T.OrthographicCamera, scenery: T.Object3D[], tint: T.Color, close = false, panel?: Panel, photo = false) {
    const { renderer: r, view, people } = this, u = this.print.uniforms
    const { width, height } = r.domElement, scale = r.getPixelRatio()
    const tone = r.toneMapping, shadows = r.shadowMap.autoUpdate, clears = r.autoClear
    // Only draw the part of the page this picture covers.
    const edge = panel ? panel.x * width : 0, slack = panel ? Math.abs(panel.lean) * height / 2 + 0.02 * height : 0
    const from = panel?.side === 1 ? Math.max(0, Math.floor(edge - slack)) : 0
    const to = panel?.side === -1 ? Math.min(width, Math.ceil(edge + slack)) : width
    if (to <= from) return
    for (const target of [view, people]) {
      if (target.width !== width || target.height !== height) target.setSize(width, height)
      target.scissor.set(from, 0, to - from, height)
      target.scissorTest = true
    }
    u.near.value = source.near
    u.far.value = source.far
    u.parallel.value = Number(source instanceof T.OrthographicCamera)
    u.close.value = Number(close)
    u.photo.value = Number(photo)
    u.exposure.value = photo ? r.toneMappingExposure : close ? 3.2 : 1.7
    u.dots.value = scale
    u.px.value.set(scale / width, scale / height)
    u.aspect.value = width / height
    u.side.value = panel?.side ?? 1
    u.cut.value.set(panel?.x ?? -9, panel?.lean ?? 0)
    u.tint.value.copy(tint)
    r.toneMapping = T.NoToneMapping
    r.autoClear = true
    // Nobody's moved since the first picture on this page, so neither have their shadows.
    r.shadowMap.autoUpdate = shadows && panel?.side !== 1
    r.setRenderTarget(view)
    r.render(scene, lens)
    // The same again with only the people in it, to know where their outline goes.
    if (!photo) {
      const shown = scenery.map((o) => o.visible)
      for (const o of scenery) o.visible = false
      r.shadowMap.autoUpdate = false
      r.setRenderTarget(people)
      r.render(scene, lens)
      scenery.forEach((o, i) => (o.visible = shown[i]))
    }
    r.shadowMap.autoUpdate = shadows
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
