import sys,time
from PIL import Image
from rembg import new_session,remove
model=sys.argv[1]; s=new_session(model)
for n in sys.argv[2:]:
  t=time.time(); remove(Image.open(f'public/comic/{n}.webp').convert('RGB'),session=s).save(f'work/cut/{model}-{n}.png'); print(model,n,round(time.time()-t,1),flush=True)
