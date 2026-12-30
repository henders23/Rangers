# The crew, cut out of their portraits to sit in the mess. Sizes are in pixels of the 1600 by 900 picture.
# name: width it's shown at, then the top of the head, the chin and the middle, in 200ths of the portrait's width.
import cv2,numpy as np,os,sys,json
R='public/comic/'
P={'adeyo':(2,125,105),'baek':(5,130,90),'baptiste':(5,130,98),'beacon':(0,165,100),'bellows':(17,150,105),'brodd':(0,145,80),'canvas':(8,160,110),'clinker':(12,165,100),'corrigan':(3,120,100),'crake':(0,125,85),'crossing':(2,190,95),'dial':(28,145,105),'doyle':(0,135,100),'drizh':(5,145,95),'dugout':(10,155,95),'durrok':(0,135,85),'furrow':(0,155,95),'gantry':(28,180,108),'gask':(0,155,75),'gorrem':(0,180,85),'hadrak':(0,165,95),'harjit':(0,140,110),'hinge':(17,165,105),'hobb':(3,155,80),'ilka':(5,145,115),'ishi':(5,130,90),'latch':(18,165,105),'lune':(3,145,100),'marrable':(5,130,95),'niv':(3,140,70),'okoro':(5,135,95),'pitprop':(5,150,95),'plumb':(15,170,95),'porthole':(3,155,100),'pym':(2,140,85),'quispe':(5,140,95),'rooney':(0,135,110),'salver':(10,155,100),'serrin':(0,150,110),'skael':(5,150,95),'tarsk':(0,130,110),'tavita':(0,130,90),'thurk':(0,150,105),'ulmek':(5,150,100),'vessa':(0,140,110),'wicket':(5,185,100),'zeth':(0,145,105)}
J={'recruit-'+k:(222,)+v for k,v in P.items()}
J.update({'who4':(290,48,158,125),'who5':(320,55,155,100),'who6':(235,0,150,100),'who7':(225,0,180,100),'who8':(240,0,158,100),'who11':(290,5,105,95),'face-tally':(330,8,98,118),'face-vohn':(310,10,112,75),'face-yale':(320,14,100,95),
 'teller1':(440,15,72,110),'moth1':(500,5,57,105),'grist1':(500,33,63,87),'hask1':(450,22,80,100),'juno1':(480,5,57,111)})
K=1.5
long=['hask1','teller1','moth1','grist1','juno1','face-tally']
os.makedirs('work/seat',exist_ok=True)
def alpha(n):
  return np.ascontiguousarray(alpha_(n)).copy()
def alpha_(n):
  g=lambda m:(lambda p:cv2.imread(p,-1)[...,3].astype(float)/255 if os.path.exists(p) else None)(f'work/cut/{m}-{n}.png')
  b,h,i=g('birefnet-portrait'),g('u2net_human_seg'),g('isnet-general-use')
  if b is None: b=g('birefnet-general-lite')
  return b if b is not None else h if h is not None else i
# Bodies the machine missed, in the same 200ths, and people to leave out.
add={'hask1':[(3,152),(2,132),(10,121),(15,112),(22,95),(28,82),(40,73),(50,67),(60,65),(68,59),(71,51),(65,42),(71,38),(66,26),(78,28),(75,14),(84,20),(92,15),(98,11),(104,18),(107,13),(111,22),(116,28),(127,28),(120,42),(119,52),(113,64),(109,71),(116,72),(130,79),(142,85),(150,96),(155,110),(164,124),(175,132),(192,134),(192,145),(180,146),(170,152)],'recruit-baptiste':[(40,60),(20,60),(3,70),(0,80),(0,232),(200,232),(200,138),(184,128),(170,108),(146,92)],'recruit-gask':[(70,150),(42,155),(30,185),(8,205),(2,232),(200,232),(200,132),(186,118),(172,92),(148,104)],'who7':[(66,146),(48,160),(36,182),(0,199),(0,201),(200,201),(200,150),(180,144),(176,130),(155,126)]}
drop={'grist1':[[(0,0),(60,0),(60,64),(36,72),(28,96),(20,118),(12,122),(12,161),(0,161)],[(104,0),(200,0),(200,161),(150,161),(150,125),(139,110),(138,72)]]}
meta={}
for n in (sys.argv[1:] or J):
  w,top,chin,mid=J[n]; im=cv2.imread(R+n+'.webp').astype(float); a=np.zeros(im.shape[:2]) if n=='hask1' else alpha(n); H,W=a.shape
  if n=='hask1': a[:]=0
  for p,v in [(add.get(n),1.)]+[(d,0.) for d in drop.get(n,[])]:
    if p: cv2.fillPoly(a,[(np.array(p)*W/200).astype(np.int32)],v)
  # Keep the person and nobody behind them.
  k,l,st,_=cv2.connectedComponentsWithStats((a>.5).astype(np.uint8)); u=W/200; seed=l[int((top+chin)/2*u),int(mid*u)]
  if seed: 
    keep=cv2.dilate((l==seed).astype(np.uint8),np.ones((9,9)));a=a*keep
  a=np.clip((a-.35)/.4,0,1)
  if n=='hask1': a[int(152*W/200):]=0
  s=w*K/W; im=cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_AREA); a=cv2.resize(a,(im.shape[1],im.shape[0]),interpolation=cv2.INTER_AREA)
  pad=10; im=cv2.copyMakeBorder(im,pad,0,pad,pad,cv2.BORDER_REPLICATE); a=cv2.copyMakeBorder(a,pad,0,pad,pad,cv2.BORDER_CONSTANT,value=0)
  h2,w2=a.shape
  # Where the portrait's edge cut a shoulder off, round it into an arm.
  for side in (0,1):
    col=a[:,pad+2] if side==0 else a[:,w2-pad-3]; ys=np.where(col>.5)[0]
    if len(ys):
      y0=ys[0]; r=int(74*K)
      for y in range(max(0,y0-4),min(h2,y0+r)):
        c=r-np.sqrt(max(0,r*r-(y0+r-y)**2)); c=int(c*.62)
        if side==0:a[y,:pad+c]=0
        else:a[y,w2-pad-c:]=0
  # A portrait stops at the chest. Below that it's the same clothes again, going off into the dark under the lamp.
  if n not in long:
    m=min(int(150*K),h2-4); f=np.linspace(.62,.0,m)[:,None]
    im=np.vstack([im,im[h2-m-2:h2-2][::-1]*f[...,None]]); foot=a[h2-3].copy(); a=np.vstack([a,np.repeat(foot[None],m,0)])
    g=int(70*K); im[h2-g:h2]*=np.linspace(1,.62,g)[:,None,None]
  a=cv2.GaussianBlur(a,(3,3),0)
  line=cv2.GaussianBlur(cv2.dilate(a,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9))),(3,3),0)
  rgb=im*a[...,None]/np.maximum(line,1e-3)[...,None]
  out=np.dstack([np.clip(rgb,0,255),line*255]).astype(np.uint8)
  x=np.where(line.max(0)>.05)[0]; y=np.where(line.max(1)>.05)[0]; x0,x1,y0=x[0],x[-1]+1,y[0]
  out=out[y0:min(y[-1]+1,y0+int(400*K)),x0:x1]; cv2.imwrite(f'work/seat/{n}.png',out)
  meta[n]=[round(out.shape[1]/K),round(out.shape[0]/K),round((mid*u*s+pad-x0)/K),round((chin*u*s+pad-y0)/K),round((chin-top)*u*s/K)]
json.dump(meta,open('work/seat/meta.json','w'))
