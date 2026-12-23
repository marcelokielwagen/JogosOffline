import sys,glob,os
from PIL import Image
o,*fs=sys.argv[1:];fs=[f for f in fs if os.path.exists(f)];n=2;w,h=800,450
if fs and Image.open(fs[0]).height>Image.open(fs[0]).width: n,w,h=4,400,820
W=Image.new('RGB',(n*w,h*((len(fs)+n-1)//n)))
for i,f in enumerate(fs): W.paste(Image.open(f).convert('RGB').resize((w,h)),(i%n*w,i//n*h))
W.save(o)
