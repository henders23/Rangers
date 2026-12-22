import * as T from 'three'

// Every ship came out of the mould in one piece, and looked it. This puts the
// joins back: plates of different ages, dirt along the seams, dull metal, and
// a few windows somebody's awake behind.
export function plated(shader: { uniforms: Record<string, T.IUniform>; vertexShader: string; fragmentShader: string }, hull: T.Matrix4) {
  shader.uniforms.plan = { value: hull }
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nuniform mat4 plan;\nvarying vec3 vPlan;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPlan=(plan*vec4(transformed,1.)).xyz;')
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', `#include <common>
varying vec3 vPlan;
float chip(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float smut(vec3 p){
  vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  vec2 k=vec2(0.,1.);
  #define C(o) chip((i+o).xy+(i+o).z*vec2(17.3,9.1))
  return mix(mix(mix(C(k.xxx),C(k.yxx),f.x),mix(C(k.xyx),C(k.yyx),f.x),f.y),
    mix(mix(C(k.xxy),C(k.yxy),f.x),mix(C(k.xyy),C(k.yyy),f.x),f.y),f.z);
}
// Plates laid like bricks along the hull. x: how near a seam, y: which plate.
vec2 plates(vec2 p, vec2 size){
  vec2 g=p/size; g.x+=.5*mod(floor(g.y),2.)+chip(vec2(floor(g.y),3.))*.4;
  vec2 w=max(fwidth(g),vec2(1e-4)), d=min(fract(g),1.-fract(g));
  vec2 line=1.-smoothstep(vec2(.02),vec2(.02)+w*1.3,d);
  return vec2(max(line.x,line.y)*clamp(1.4-max(w.x,w.y)*3.,0.,1.),chip(floor(g)));
}
float seam, ply, filth;
vec3 lamplight;`)
    .replace('#include <map_fragment>', `#include <map_fragment>
{
  vec3 face=abs(normalize(cross(dFdx(vPlan),dFdy(vPlan))));
  vec2 lay=face.y>face.x&&face.y>face.z?vPlan.zx:face.x>face.z?vPlan.zy:vPlan.xy;
  vec2 big=plates(lay,vec2(.062,.031)), small=plates(lay+7.3,vec2(.019,.0115));
  seam=max(big.x,small.x*.55*step(.45,big.y));
  ply=mix(big.y,small.y,.4);
  float broad=smut(vPlan*vec3(17.,26.,9.)), fine=smut(vPlan*130.);
  float runs=smut(vec3(vPlan.x*90.,vPlan.y*16.,vPlan.z*90.));
  filth=clamp(smoothstep(.38,.78,broad)*.55+smoothstep(.55,.9,runs)*.35+(fine-.5)*.3,0.,1.);
  // The mould's own highlights go; what's left is grey paint of several ages.
  float grey=dot(diffuseColor.rgb,vec3(.3,.59,.11));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(grey),.25)*(.66+.5*ply);
  diffuseColor.rgb=mix(diffuseColor.rgb,grey*vec3(1.15,.66,.42),step(.93,big.y)*.75);
  diffuseColor.rgb*=1.-.55*filth;
  diffuseColor.rgb*=1.-.62*seam;
  // Cabin lights: short rows, on the upright faces only.
  vec2 cell=lay/vec2(.0062,.0085), pane=abs(fract(cell)-.5);
  float row=step(.86,chip(vec2(floor(cell.y),floor(lay.x/.09))))*step(.55,chip(floor(cell)+.7));
  float size=clamp(1.5-max(fwidth(cell.x),fwidth(cell.y))*1.1,0.,1.);
  lamplight=mix(vec3(1.,.72,.38),vec3(.7,.9,1.),step(.8,chip(floor(cell)*1.7)))*row*size
    *(1.-smoothstep(.2,.32,pane.x))*(1.-smoothstep(.12,.22,pane.y))*step(face.y,.45);
}`)
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(max(roughnessFactor,.58)+(ply-.5)*.16+filth*.2,.5,1.);')
    .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor*=.45*(1.-filth*.6);')
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=lamplight*1.5;')
}
const plans = new WeakMap<T.Material, T.Matrix4>()
export const planOf = (mat: T.Material) => plans.get(mat)
export function armour(mat: T.MeshStandardMaterial, hull: T.Matrix4) {
  plans.set(mat, hull)
  mat.onBeforeCompile = (shader) => plated(shader, hull)
  mat.customProgramCacheKey = () => 'plated'
  return mat
}
// A copy of a material forgets all this, so copies are made here.
export function recoat(mat: T.MeshStandardMaterial) {
  const copy = mat.clone(), plan = plans.get(mat)
  return plan ? armour(copy, plan) : copy
}
