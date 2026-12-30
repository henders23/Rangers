import cv2,numpy as np
im=cv2.imread('public/comic/moth2.webp'); a=np.zeros((991*4,1020*4),np.uint8)
outer=[(425,452),(372,466),(300,512),(243,545),(192,625),(150,690),(110,760),(84,830),(1019,830),(1008,765),(980,690),(968,660),(935,640),(905,585),(862,535),(800,487),(745,462),(712,462)]
inner=[(425,452),(400,470),(372,500),(370,560),(378,620),(392,662),(430,705),(490,735),(545,752),(620,735),(700,718),(722,690),(748,650),(752,590),(762,520),(745,485),(712,462)]
cv2.fillPoly(a,[np.array(outer+inner[::-1][1:-1])*4],255)
a=cv2.resize(cv2.GaussianBlur(a,(13,13),0),(1020,991),interpolation=cv2.INTER_AREA)
o=np.dstack([np.clip(im*1.15,0,255).astype(np.uint8),a])[445:830,80:1020]
cv2.imwrite('work/seat/blanket.png',cv2.resize(o,None,fx=.75,fy=.75,interpolation=cv2.INTER_AREA))
