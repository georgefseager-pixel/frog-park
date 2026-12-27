# Makes a bought portrait properly solid with a clean edge, and a copy on dark blue to look at.   python3 clean-art.py <name without .png> ...
import sys; from PIL import Image; import numpy as np
for f in sys.argv[1:]:
    i=np.array(Image.open(f+'.png')).astype(float); i[...,3]=np.clip((i[...,3]-30)/220,0,1)*255; o=Image.fromarray(i.round().astype('uint8')); o.save(f+'-clean.png'); print(f,o.getchannel('A').getbbox())
    b=Image.new('RGBA',o.size,(38,44,66,255)); b.alpha_composite(o); b.convert('RGB').save(f+'-view.png')
