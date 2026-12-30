import json,os
from PIL import Image
m=json.load(open('work/match/meta.json')); O='public/comic/'; tot=0
def sv(src,dst,q=80):
  global tot; Image.open(src).save(O+dst+'.webp',quality=q,alpha_quality=80,method=6); tot+=os.path.getsize(O+dst+'.webp')
for n in m: sv(f'work/match/{n}.png','sat-'+n)
for n in('chair','cup','blanket'): sv(f'work/seat/{n}.png','mess-'+n)
for n in('mess','mess-home','mess-hit'): sv(f'work/top-{n}.png','top-'+n,86)
print(tot//1024,'KB')
open('src/figures.ts','w').write("// The crew cut out of their portraits, to sit in the mess. art/mess/ has the scripts that made them.\n// How wide and tall each is on the 1600 by 900 picture, the middle of the face, and how far down the chin is.\nexport const figures: Record<string, [w: number, h: number, middle: number, chin: number]> = {\n"+''.join(f"  '{k}': [{v[0]}, {v[1]}, {v[2]}, {v[3]}],\n" for k,v in m.items())+"}\n")
