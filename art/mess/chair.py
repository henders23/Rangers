import cv2,numpy as np
R='public/comic/'
im=cv2.imread(R+'mess-home.webp').astype(float)
def poly(p,shape):
  a=np.zeros((shape[0]*4,shape[1]*4),np.uint8);cv2.fillPoly(a,[(np.array(p)*4).astype(int)],255);return cv2.resize(cv2.GaussianBlur(a,(9,9),0),(shape[1],shape[0]),interpolation=cv2.INTER_AREA)
# First take the mug off it.
im0=im.copy()
im[504:560,516:604]=np.concatenate([im0[504:560,456:516][:,::-1],im0[504:560,604:632]],1)
# The red chair, with its back carried on down into the dark.
a=poly([(446,556),(442,512),(452,494),(476,488),(604,483),(626,488),(636,500),(642,549)],im.shape[:2])
c=im[480:548,436:648]; ca=a[480:548,436:648].astype(float)
m=60; f=np.linspace(.8,.12,m)[:,None,None]
c2=np.vstack([c,c[::-1][4:4+m]*f]); ca2=np.vstack([ca,np.repeat(ca[60:61],m,0)])
o=np.dstack([np.clip(c2*1.1,0,255),ca2]).astype(np.uint8); o=cv2.resize(o,None,fx=1.7,fy=1.7,interpolation=cv2.INTER_CUBIC); cv2.imwrite('work/seat/chair.png',o); print('chair',o.shape)
im=im0
# The tin mug, turned over.
a=poly([(398,582),(412,574),(412,566),(455,558),(499,566),(496,648),(478,657),(430,657),(414,650),(412,622),(400,612)],im.shape[:2])
o=np.dstack([im,a]).astype(np.uint8)[554:660,394:503][::-1]; o=cv2.resize(o,None,fx=1.2,fy=1.2,interpolation=cv2.INTER_CUBIC); cv2.imwrite('work/seat/cup.png',o); print('cup',o.shape)
b=cv2.imread('work/seat/blanket.png',-1).astype(float); h=b.shape[0]; b=b[:h-20]; h=b.shape[0]; m=130
g=60;b[h-g:h,:,:3]*=np.linspace(1,.6,g)[:,None,None]; e=b[h-m:h][::-1].copy(); e[...,:3]*=np.linspace(1,.1,m)[:,None,None]; e[...,3]=b[h-2,:,3][None]
cv2.imwrite('work/seat/blanket.png',np.vstack([b,e]).astype(np.uint8))
