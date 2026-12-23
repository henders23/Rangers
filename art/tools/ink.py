import sys,json,numpy as np
from PIL import Image
from scipy import ndimage as N
def L(n,k): return np.asarray(Image.open(f'p/{n}_{k}.png').convert('RGB')).astype(np.float32)/255
def noise(h,w,s,seed):
    r=np.random.default_rng(seed).normal(size=(h//s+4,w//s+4)).astype(np.float32);z=N.zoom(r,s,order=3)[:h,:w];return z/z.std()
def grid(h,w): return np.mgrid[0:h,0:w].astype(np.float32)
def dots(level,p=11,ang=.6):
    """halftone: level 0..1 -> dot mask"""
    h,w=level.shape;y,x=grid(h,w);c,s=np.cos(ang),np.sin(ang)
    t=(np.cos(2*np.pi*(x*c+y*s)/p)+np.cos(2*np.pi*(-x*s+y*c)/p))/4+.5
    return np.where(level>=.97,1,np.clip((level-t)*5+.5,0,1)*(level>.02))
def ink(n,seed=1):
    lit=L(n,'lit').mean(2);nor=L(n,'norm');d=L(n,'depth');rgb=L(n,'alb');alb=rgb.mean(2)
    m=(d[...,2]>.5).astype(np.float32);z=(d[...,0]*255+d[...,1])/256;z=np.where(m>0,z,1.5)
    h,w=m.shape
    zs=N.gaussian_filter(z,1.2);lap=np.abs(N.laplace(zs))
    sil=N.maximum_filter(m,9)-N.minimum_filter(m,3)
    ns=[N.gaussian_filter(nor[...,i],1.3) for i in range(3)]
    ne=np.sqrt(sum(N.gaussian_gradient_magnitude(c,1.2)**2 for c in ns))
    var=1+.25*noise(h,w,60,seed)
    step=N.maximum_filter(np.clip((lap-.0012)*900,0,1),3)*m
    line=np.maximum(step,np.clip((ne*var-.05)*22,0,1)*m)
    line=np.maximum(line,N.gaussian_filter((sil>0).astype(np.float32),1))
    a=N.gaussian_filter(alb,1)-N.gaussian_filter(alb,14)
    line=np.maximum(line,np.clip((-a-.028)*30,0,1)*.85*m)
    s=N.gaussian_filter(lit,2.5)*m;s=s/np.percentile(s[m>0],97);lev=s+.03*noise(h,w,20,seed+1)
    y,x=grid(h,w);wob=2.5*noise(h,w,90,seed+2)
    def hatch(ang,p,th): return np.clip((np.cos(2*np.pi*(x*np.cos(ang)+y*np.sin(ang)+wob)/p)-th)*4,0,1)
    k=np.maximum(hatch(.95,11,.45)*(lev<.42),hatch(-.4,11,.4)*(lev<.27));k=np.maximum(k,(lev<.13)*1.)
    k=N.gaussian_filter(k.astype(np.float32),.8)*m
    return np.clip(np.maximum(line,k),0,1),lev,m,nor,rgb
BONE,STEEL,DARK,RUST,TEAL=[np.array(c,np.float32) for c in [(243,231,203),(134,160,166),(46,74,92),(232,98,36),(64,176,170)]]
def mix(a,b,t): return a*(1-t[...,None])+b*t[...,None]
def ship(n,warm=0.,rim=TEAL,tint=(STEEL,DARK,BONE),seed=1):
    k,lev,m,nor,rgb=ink(n,seed);st,dk,bn=tint
    c=np.broadcast_to(dk,(*m.shape,3)).copy()
    c=mix(c,st,dots(np.clip((lev-.16)*3.2,0,1)))
    c=mix(c,bn,dots(np.clip((lev-.62)*3.2,0,1)))
    ac=np.clip((rgb[...,0]-rgb[...,2]-.10)*9,0,1)      # painted hull markings stay orange
    c=mix(c,RUST,N.maximum_filter(ac,5))
    r=np.clip((nor[...,0]-.62)*4,0,1)*(lev<.45);c=mix(c,rim,dots(np.clip(r,0,1)))   # coloured bounce light
    return c,k,m
def space(h,w,seed,a,b,where,stars=900):
    """black space with a printed cloud of colour a -> b"""
    y,x=grid(h,w);u,v=x/w,y/h
    f=where(u,v)+.16*noise(h,w,260,seed)+.07*noise(h,w,80,seed+1)
    c=np.broadcast_to(np.array((13,17,26),np.float32),(h,w,3)).copy()
    c=mix(c,a,dots(np.clip(f*1.3,0,1),13));c=mix(c,b,dots(np.clip((f-.62)*1.6,0,1),13))
    r=np.random.default_rng(seed)
    st=np.zeros((h,w),np.float32);ys,xs=r.integers(6,h-6,stars),r.integers(6,w-6,stars)
    for yy,xx,s in zip(ys,xs,r.pareto(2.2,stars)):
        q=min(5,1+int(s*1.2));st[yy-q//2:yy-q//2+q,xx-q//2:xx-q//2+q]=1
    return mix(c,BONE,N.gaussian_filter(st,.8)*np.clip(1.2-f*1.2,0,1))
def over(bg,c,k,m): return mix(mix(bg,c,m),np.array((14,14,18),np.float32),np.maximum(k*m,k*(m<1)))
def flame(shape,x0,y0,ang,length,wid,seed,taper=1.):
    """a brushed engine plume from x0,y0: returns 0..1 heat"""
    h,w=shape;y,x=grid(h,w);dx,dy=np.cos(ang),np.sin(ang)
    t=((x-x0)*dx+(y-y0)*dy)/length;s=(-(x-x0)*dy+(y-y0)*dx)
    r=np.random.default_rng(seed).normal(size=400);st=np.interp(s/wid*60+200,np.arange(400),N.gaussian_filter1d(r,1.2)*1.6)
    wd=wid*(1+taper*np.clip(t,0,1))
    return np.where(t>0,np.clip(1.25-np.abs(s)/wd-np.clip(t,0,2)*(1+.35*st),0,1),0)
def heat(bg,f):
    bg=mix(bg,RUST,dots(np.clip(f*2.6,0,1),13));bg=mix(bg,np.array((255,190,70),np.float32),np.clip((f-.34)*9,0,1));return mix(bg,np.array((255,250,225),np.float32),np.clip((f-.6)*9,0,1))
def save(c,n,w=1600):
    i=Image.fromarray(np.clip(c,0,255).astype('uint8'));i=i.resize((w,round(i.height*w/i.width)),Image.LANCZOS);i.save(f'w/{n}.webp',quality=84,method=5)
