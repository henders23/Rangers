import * as T from 'three'

// The bridge has one fixed camera. Paint the 3D armour in hull coordinates
// so the bands, wear, windows and seams stay registered across both meshes.
const paint = `
  varying float vDepth;
  varying vec3 hull;
  varying vec3 facing;
  varying vec2 st;
  uniform sampler2D base;
  varying vec3 vTint;
  uniform float dotScale;

  float hash(vec2 p) {
    vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
    a+=dot(a,a.yzx+33.33);
    return fract((a.x+a.y)*a.z);
  }
  float band(float x, float at, float width) {
    float aa=max(.0001,.55*fwidth(x));
    return 1.-smoothstep(width-aa,width+aa,abs(x-at));
  }
  void main(){
    vec3 n=normalize(facing);
    vec3 face=abs(normalize(cross(dFdx(hull),dFdy(hull))));
    vec2 lay=face.y>face.x && face.y>face.z?hull.zx:face.x>face.z?hull.zy:hull.xy;
    vec2 p=lay/vec2(.049,.023);
    vec2 size=max(fwidth(p),vec2(.0001));
    p.x+=.5*mod(floor(p.y),2.);
    float plate=hash(floor(p));
    vec2 seam=min(fract(p),1.-fract(p))/size;
    float border=(1.-smoothstep(.12,.86,min(seam.x,seam.y)))*clamp(1.36-3.*max(size.x,size.y),0.,1.);

    // Sunlit ivory, cool shadow ink and a vermilion recognition band.
    vec3 tex=texture2D(base,st).rgb*vTint;
    float value=sqrt(dot(tex,vec3(.299,.587,.114)));
    float sun=dot(n,normalize(vec3(.56,.83,.05)));
    float l=sun*.36+value*.85+.08+(plate-.5)*.1;
    vec3 ink=vec3(.035,.039,.069);
    vec3 color=mix(ink,vec3(.145,.196,.257),smoothstep(.11,.15,l));
    color=mix(color,vec3(.294,.374,.416),smoothstep(.26,.29,l));
    color=mix(color,vec3(.53,.586,.576),smoothstep(.435,.47,l));
    color=mix(color,vec3(.789,.747,.618),smoothstep(.58,.60,l));
    color=mix(color,vec3(.976,.898,.729),smoothstep(.71,.74,l));

    float axis=hull.z+.25*abs(hull.x);
    float stripe=max(band(axis,.355,.021),band(axis,.392,.005));
    stripe=max(stripe,band(axis,.125,.015)*smoothstep(.115,.124,abs(hull.x)));
    stripe=max(stripe,band(hull.z,-.354,.014));
    vec3 rust=mix(vec3(.32,.072,.057),vec3(.96,.27,.083),smoothstep(.16,.56,l));
    color=mix(color,rust,stripe*smoothstep(.065,.25,value));
    color*=.83+.28*value+.09*(plate-.5);

    // Screen-printed shadow dots, with fine hatching along the terminator.
    vec2 q=gl_FragCoord.xy/dotScale;
    vec2 screen=mat2(.866,.5,-.5,.866)*q/4.;
    float rad=.44-.46*clamp(l,0.,1.);
    float dotInk=1.-smoothstep(rad-.09,rad+.09,length(fract(screen)-.5));
    float hatch=1.-smoothstep(.025,.19,abs(fract((q.x-.54*q.y)/5.)-.5));
    color=mix(color,ink,.37*dotInk+.34*hatch*(1.-smoothstep(.17,.41,l)));
    color=mix(color,ink,border*.68);
    float glint=smoothstep(.81,.96,abs(n.x)*.56+n.y*.92)*smoothstep(.32,.55,value);
    color=mix(color,vec3(1.,.96,.80),glint*.82);
    float rim=1.-smoothstep(.035,.25,abs(n.z));
    color=mix(color,n.x<0.?vec3(.49,.82,.90):vec3(1.,.81,.47),rim*.88);

    vec2 cell=lay/vec2(.0066,.008);
    float window=step(.8,hash(vec2(floor(cell.y),floor(lay.x/.08))))*step(.48,hash(floor(cell)));
    window*=band(fract(cell.x),.5,.22)*band(fract(cell.y),.5,.13)*step(face.y,.5);
    color=mix(color,vec3(.71,.988,1.),window);
    // Alpha carries relative depth for the inking pass. The engine glow
    // adds RGB without writing depth, including beyond the silhouette.
    gl_FragColor=vec4(color,clamp(.51+(cameraPosition.z+vDepth)*.84,.04,1.));
  }
`

const linework = `
  varying vec2 st;
  uniform sampler2D image;
  uniform vec2 pixel;
  void main(){
    vec4 c=texture2D(image,st);
    vec2 u=vec2(pixel.x,0.),v=vec2(0.,pixel.y);
    vec4 a=texture2D(image,st-u), b=texture2D(image,st+u);
    vec4 d=texture2D(image,st-v), e=texture2D(image,st+v);
    float front=max(max(a.a,b.a),max(d.a,e.a));
    vec3 ink=vec3(.024,.023,.038);
    if(c.a<.01){
      float coverage=smoothstep(.012,.045,front);
      gl_FragColor=vec4(ink*coverage+c.rgb,coverage);
      return;
    }
    float line=smoothstep(.009,.023,front-c.a);
    float rim=smoothstep(.026,.065,c.a-min(min(a.a,b.a),min(d.a,e.a)));
    float shade=max(max(a.g,b.g),max(d.g,e.g))-c.g;
    vec3 color=mix(c.rgb,ink,max(line,smoothstep(.17,.46,shade)*.86));
    vec3 shine=e.a<c.a-.03?vec3(1.,.92,.72):vec3(.46,.77,.89);
    color=mix(color,shine,rim*(1.-line)*.78);
    float engine=smoothstep(.22,.55,c.b-c.r);
    gl_FragColor=vec4(mix(color,c.rgb,engine),1.);
  }
`

export class BridgeInk {
  private readonly plate = new T.WebGLRenderTarget(1, 1)
  private readonly pixel = new T.Vector2()
  private readonly scale = { value: 1 }
  private readonly page = new T.Scene()
  private readonly paints = new WeakMap<T.MeshStandardMaterial, T.ShaderMaterial>()

  constructor() {
    const print = new T.ShaderMaterial({
      uniforms: { image: { value: this.plate.texture }, pixel: { value: this.pixel } },
      vertexShader: 'varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: linework,
      depthTest: false,
      depthWrite: false,
    })
    const quad = new T.Mesh(new T.PlaneGeometry(2, 2), print)
    quad.frustumCulled = false
    this.page.add(quad)
  }

  prepare(body: T.Group) {
    body.updateMatrixWorld(true)
    body.traverse((o) => {
      if (!(o instanceof T.Mesh)) return
      const original = o.material as T.MeshStandardMaterial
      const map = original.map!
      if (!this.paints.has(original)) {
        map.updateMatrix()
        this.paints.set(
          original,
          new T.ShaderMaterial({
            // Kestrel 9's fittings carry their colour in the shape and not in a picture.
            defines: o.geometry.attributes.color ? { TINTED: '' } : {},
            uniforms: {
              base: { value: map },
              planMatrix: { value: o.matrixWorld.clone() },
              uvMap: { value: map.matrix },
              dotScale: this.scale,
            },
            vertexShader: `
            varying vec3 hull;
            varying vec3 facing;
            varying vec2 st;
            varying float vDepth;
            uniform mat4 planMatrix;
            uniform mat3 uvMap;
            varying vec3 vTint;
            #ifdef TINTED
            attribute vec3 color;
            #endif
            void main(){
              vTint=vec3(1.);
              #ifdef TINTED
              vTint=color;
              #endif
              hull=(planMatrix*vec4(position,1.)).xyz;
              facing=normalMatrix*normal;
              st=(uvMap*vec3(uv,1.)).xy;
              vec4 viewPos=modelViewMatrix*vec4(position,1.);
              vDepth=viewPos.z;
              gl_Position=projectionMatrix*viewPos;
            }`,
            fragmentShader: paint,
          }),
        )
      }
      o.material = this.paints.get(original)!
    })
  }

  render(renderer: T.WebGLRenderer, scene: T.Scene, camera: T.Camera) {
    const { width, height } = renderer.domElement
    const ratio = renderer.getPixelRatio()
    this.scale.value = ratio
    this.pixel.set((1.24 * ratio) / width, (1.24 * ratio) / height)
    this.plate.setSize(width, height)
    renderer.setRenderTarget(this.plate)
    renderer.render(scene, camera)
    renderer.setRenderTarget(null)
    renderer.render(this.page, camera)
  }
}
