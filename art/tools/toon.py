"""Turn a rendered picture into an inked, flat-coloured panel in the comic's own hand."""
import sys,numpy as np
sys.path.insert(0,'/tmp/claude-0/s/992780455910/scratchpad/comic')
from PIL import Image
from scipy import ndimage as N
def noise(h,w,s,seed):
    r=np.random.default_rng(seed).normal(size=(h//s+4,w//s+4)).astype(np.float32);z=N.zoom(r,s,order=3)[:h,:w];return z/z.std()
def smooth(c,r,n):  # edge-keeping blur (guided by its own luminance)
    for _ in range(n):
        g=c.mean(2);m=N.uniform_filter(g,r);v=N.uniform_filter(g*g,r)-m*m;a=v/(v+.0022)
        out=[]
        for i in range(3):
            p=c[...,i];mp=N.uniform_filter(p,r);cv=N.uniform_filter(p*g,r)-mp*m
            k=cv/(v+.0022);b=mp-k*m;out.append(N.uniform_filter(k,r)*g+N.uniform_filter(b,r))
        c=np.stack(out,-1)
    return c
def toon(im,W,H,gamma=.62,line=1.,sat=1.35,white=99.5,seed=3,warm=None,black=.17):
    c=np.asarray(im.convert('RGB').resize((W,H),Image.LANCZOS)).astype(np.float32)/255
    g=c.mean(2);hi=np.percentile(g,white);c=np.clip(c/hi,0,1);g=c.mean(2)
    c=c*((np.clip(g,1e-3,1)**gamma)/np.clip(g,1e-3,1))[...,None]
    s=W/1000
    f=np.clip(smooth(np.clip(c,0,1.2),max(5,int(9*s)),3),0,1)
    L=f.mean(2);hue=f/(L[...,None]+1e-3)
    hue=np.stack([N.gaussian_filter(hue[...,i],5*s) for i in range(3)],-1);hue=1+(hue-1)*sat;hue/=hue.mean(2,keepdims=True)
    # four flat tones, each edge a brush width soft
    lev=np.zeros_like(L);cuts=[.2,.36,.54,.74];tone=[.13,.3,.5,.73,.97]
    lev+=tone[0]
    wob=L+.012*noise(H,W,int(26*s),seed)
    for t,(a,b) in zip(cuts,zip(tone,tone[1:])): lev+=(b-a)*np.clip((wob-t)*38+.5,0,1)
    out=np.clip(lev[...,None]*hue,0,1)
    paper=np.array((.98,.93,.82));out=out*(.55+.45*paper)+.02
    # ink: drawn lines from the detail, then solid blacks
    G=np.clip(c.mean(2),0,1);a=N.gaussian_filter(G,1.1*s);b=N.gaussian_filter(G,2.6*s)
    d=(a-b)/(b+.12);ink=np.clip((-d-.035)*16*line,0,1)
    y,x=np.mgrid[0:H,0:W].astype(np.float32);w=2*noise(H,W,int(80*s)+8,seed+1)*s
    def hatch(an,p,th): return np.clip((np.cos(2*np.pi*(x*np.cos(an)+y*np.sin(an)+w)/(p*s))-th)*4,0,1)
    m=N.gaussian_filter(L,2.5*s)
    ink=np.maximum(ink,hatch(.9,8.5,.35)*np.clip((.30-m)*14,0,1));ink=np.maximum(ink,np.clip((black-m)*30,0,1))
    out=out*(1-ink[...,None])+np.array((.055,.05,.06))*ink[...,None]
    return Image.fromarray((np.clip(out,0,1)*255).astype('uint8'))
