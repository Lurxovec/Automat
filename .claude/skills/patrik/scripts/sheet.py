import json,subprocess,glob,os
for f in glob.glob('still_*.png'): os.remove(f)
T=json.load(open('timing.json')); ts=[]
for s in T['scenes']:
    d=s['e']-s['t']; ts+= [round(s['t']+d*f,2) for f in ((.3,.85) if d>1.2 else (.6,))]
subprocess.run(['node',os.path.join(os.path.dirname(os.path.abspath(__file__)),'render.js'),'still']+[str(t) for t in ts],check=True)
from PIL import Image
im=[Image.open(f'still_{t}.png').resize((360,640)) for t in ts]; c=6
o=Image.new('RGB',(360*c,640*(-(-len(im)//c))))
for i,x in enumerate(im): o.paste(x,(i%c*360,i//c*640))
o.save('sheet.jpg',quality=88); print(ts)
