# turns creamy cloth into clean white and pinkish grey into plain grey, leaving skin, hair and pencils alone; then makes the scarf's lining paler.   python3 white-art.py <in> <out> [x0,y0,x1,y1 of a lining ...]
import sys, os, json; from PIL import Image, ImageDraw; import numpy as np
i=np.array(Image.open(sys.argv[1]+'-clean.png')).astype(float); st=lambda x,a,c:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(c-a),0,1))
c=i[...,:3]; L=(c*[.299,.587,.114]).sum(-1); ch=c.max(2)-c.min(2)
w=(1-st(ch,38,58))*st(L,50,110)
if os.environ.get('KEEP'):   # a shape to leave as it was, such as the yellowed pages of a book
    k=Image.new('L',(i.shape[1],i.shape[0]),0); ImageDraw.Draw(k).polygon([tuple(p) for p in json.loads(os.environ['KEEP'])],fill=255); w=w*(1-np.array(k)/255)
L2=np.minimum(L*1.06,250); new=L2[...,None]+(c-L[...,None])*0.22; out=c*(1-w[...,None])+new*w[...,None]
for z in sys.argv[3:]:
    x0,y0,x1,y1=map(int,z.split(',')); s=(slice(y0,y1),slice(x0,x1)); m=(st(ch[s],50,72)*st(L[s],125,160))[...,None]; p=np.minimum(c[s]*0.62+np.array([255,232,216])*0.40,253); out[s]=out[s]*(1-m)+p*m
i[...,:3]=out; o=Image.fromarray(i.round().clip(0,255).astype('uint8')); o.save(sys.argv[2]+'-clean.png'); v=Image.new('RGBA',o.size,(38,44,66,255)); v.alpha_composite(o); v.convert('RGB').save(sys.argv[2]+'-view.png')
