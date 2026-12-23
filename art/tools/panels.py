import sys;sys.path.insert(0,'/tmp/claude-0/s/992780455910/scratchpad/panels')
from toon import *
from multiprocessing import Pool
import subprocess,io
R='/home/user/Rangers/';O='/tmp/claude-0/s/992780455910/scratchpad/panels/out/';C='/tmp/claude-0/s/992780455910/scratchpad/clo/'
def src(n): return Image.open(io.BytesIO(subprocess.run(['git','-C',R,'show','origin/main:public/'+n],capture_output=True,check=True).stdout)).convert('RGB')
def cell(i,n,cols,w,h): return i.crop((n%cols*w,n//cols*h,n%cols*w+w,n//cols*h+h))
W,H=1200,752
def fit(i,cy=.5):
    h=round(i.width*H/W);y=round((i.height-h)*cy);return i.crop((0,y,i.width,y+h)) if h<=i.height else i.crop(((i.width-round(i.height*W/H))//2,0,(i.width+round(i.height*W/H))//2,i.height))
def save(i,n,q=78): i.save(O+n+'.webp',quality=q,method=5)
def panel(a):
    name,sheet,n,cy,flip,raw=a
    i=fit(cell(src(sheet),n,4,512,384) if sheet=='stills.webp' else cell(src(sheet),n,4,640,360),cy)
    if flip:i=i.transpose(Image.FLIP_LEFT_RIGHT)
    save(i.resize((W,H),Image.LANCZOS) if raw else toon(i,W,H,gamma=.68,sat=1.2,black=.2),name)
a,b='stills.webp','stills2.webp'
jobs=[(panel,j) for j in [('relay',a,2,.4,0,0),('rescue',a,3,.5,0,0),('prize',a,5,.5,0,0),('voices',a,6,1,0,0),('seal',a,7,.6,0,0),('witness',a,8,.5,0,0),('convoy',a,10,.6,0,0),('sanctuary',a,11,.8,0,0),('heir',a,12,.6,0,0),('signal',a,13,.6,0,0),('rangers',a,15,.8,0,0),
 ('toll',b,0,.5,0,0),('auction',b,1,.5,0,0),('bounty',b,2,.5,0,1),('errand',b,3,.5,0,0),('ledger',b,4,.5,0,0),('ninth',b,5,.5,0,1),('muster',b,6,.5,0,1)]]
def ship(a): n,f=a;save(fit(Image.open(R+'art/comic/'+f).convert('RGB')).resize((W,H),Image.LANCZOS),n)
jobs+=[(ship,x) for x in [('echo','c_pod2.webp'),('line','t_vanrear.webp'),('gate','t_convoy.webp')]]
def pris(_):
    i=fit(Image.open('/tmp/claude-0/s/992780455910/scratchpad/comic/raw/pris1.png').convert('L').crop((20,20,2044,1148))).resize((W,H),Image.LANCZOS)
    g=np.asarray(i).astype(np.float32)/255;y,x=np.mgrid[0:H,0:W]/np.array([H,W]).reshape(2,1,1)
    t=np.clip((x-.18)*2.2+.35*(y-.4)+.05*noise(H,W,120,2),0,1)[...,None];t=np.round(t*4)/4
    col=np.array((.36,.55,.56))*(1-t)+np.array((.93,.56,.27))*t
    r=np.hypot((x-.66)*1.3,y-.6);f=np.clip((.24-r)*14,0,1)[...,None];col=col*(1-f)+np.array((.97,.8,.52))*f
    save(Image.fromarray((np.clip(col*np.clip((g-.12)/.6,0,1)[...,None]+.05,0,1)*255).astype('uint8')),'prisoners')
jobs+=[(pris,0)]
P=dict(gamma=.74,sat=1.05,line=1.15,black=.19)
def face(k):
    sheet,n,cols,w,h=k;return toon(cell(src(sheet),n,cols,w,h),w*2,h*2,**P).resize((w,h),Image.LANCZOS)
def still1(_):
    o=Image.new('RGB',(2048,1536));sh=src(a);sub={0:'t_convoy.webp',1:'t_vanrear.webp',4:'t_gate.webp'}
    for n in range(16):
        if n in sub:
            i=Image.open(R+'art/comic/'+sub[n]).convert('RGB');w=round(i.height*4/3);x=(i.width-w)//2;c=i.crop((x,0,x+w,i.height)).resize((512,384),Image.LANCZOS)
        else: c=toon(cell(sh,n,4,512,384),1024,768,gamma=.72,sat=1.15,black=.2).resize((512,384),Image.LANCZOS)
        o.paste(c,(n%4*512,n//4*384))
    save(o,'S_stills',82)
def still2(_):
    o=src(b);u=o.copy()
    for x,y,w,h in [(0,0,640,360),(640,0,640,360),(1920,0,640,360),(0,360,640,360),(1920,360,360,360),(2280,360,280,280)]:
        o.paste(toon(u.crop((x,y,x+w,y+h)),w*2,h*2,**(P if x>=1920 and y else dict(gamma=.72,sat=1.15,black=.2))).resize((w,h),Image.LANCZOS),(x,y))
    save(o,'S_stills2',84)
new=[R+'art/comic/f_brack.webp',R+'art/comic/f_hask.webp',C+'3.jpg',C+'1.jpg']
boxes=[(120,170,1080,1130),(110,200,1090,1180),(230,120,850,740),(140,190,800,850)]
def sheets(_):
    o=Image.new('RGB',(1536,1024))
    for k in range(6):
        i=Image.open(new[k]).convert('RGB').crop(boxes[k]).resize((512,512),Image.LANCZOS) if k<4 else face(('rangers.webp',k,3,512,512))
        if k<2: i=i.point([round(255*(v/255)**.72) for v in range(256)]*3)
        o.paste(i,(k%3*512,k//3*512))
    save(o,'S_rangers',84)
def rec(_):
    o=Image.new('RGB',(1536,1024))
    for k in range(6): o.paste(face(('recruits.webp',k,3,512,512)),(k%3*512,k//3*512))
    save(o,'S_recruits',84)
def off(_): i=src('officers.webp');save(toon(i,i.width*2,i.height*2,**P).resize(i.size,Image.LANCZOS),'S_officers',84)
def env(_): i=src('envoys.webp');save(toon(i,i.width*2,i.height*2,**P).resize(i.size,Image.LANCZOS),'S_envoys',84)
def tall(a):
    n,k=a;H2=1130
    if k<4:
        i=Image.open(new[k]).convert('RGB');m=round(i.width*(.034 if k>1 else .01));i=i.crop((m,m,i.width-m,i.height-m)).resize((1000,1000),Image.LANCZOS)
        if k==0:  # head room for the balloon
            v=np.asarray(i).astype(np.float32);d=190;top=np.broadcast_to(np.array((13,13,14),np.float32),v.shape).copy();r=np.clip(np.arange(1000-d)/110,0,1)[:,None,None];top[d:]=top[d:]*(1-r)+v[:1000-d]*r;i=Image.fromarray(top.astype('uint8'))
    else:
        i=cell(src('rangers.webp'),k,3,512,512);v=np.asarray(i).astype(np.float32);bg=np.median(np.concatenate([v[:60,:60].reshape(-1,3),v[:60,-60:].reshape(-1,3)]),0)
        big=np.broadcast_to(bg,(660,512,3)).copy();r=np.clip((np.arange(512)-4)/26,0,1)[:,None,None];big[148:]=big[148:]*(1-r)+v*r
        i=toon(Image.fromarray(big.astype('uint8')).crop((0,30,512,660)),1000,round(1000*630/512),**P)
    save(i,n)
jobs+=[(sheets,0),(rec,0),(off,0),(env,0),(still1,0),(still2,0)]+[(tall,('who%d'%k,k)) for k in range(6)]
def run(j): j[0](j[1]);return 1
if __name__=='__main__':
    with Pool(4) as p: p.map(run,jobs,chunksize=1)
    import glob
    o=Image.new('RGB',(2000,1560));fs=sorted(f for f in glob.glob(O+'*.webp') if '/S_' not in f)
    for k,f in enumerate(fs): o.paste(Image.open(f).resize((330,300 if 'who' in f else 207)),(k%6*333,k//6*300))
    o.save(O+'../sheet.png')
    o=Image.new('RGB',(1536,1200));o.paste(Image.open(O+'S_rangers.webp').resize((768,512)),(0,0));o.paste(Image.open(O+'S_recruits.webp').resize((768,512)),(768,0));o.paste(Image.open(O+'S_officers.webp').resize((768,307)),(0,530));o.paste(Image.open(O+'S_envoys.webp').resize((768,256)),(768,530));o.save(O+'../faces.png')
