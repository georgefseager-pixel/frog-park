"""Contact sheet: nearest-neighbour upscale images onto a mid-grey board with labels."""
import sys
from PIL import Image, ImageDraw
def sheet(paths, out, scale=3, bg=(96,96,104), cols=None, labels=None, cell=None):
    ims=[Image.open(p).convert('RGBA') for p in paths]
    ims=[im.resize((im.width*scale, im.height*scale), Image.NEAREST) for im in ims]
    cols=cols or len(ims)
    cw=cell[0] if cell else max(i.width for i in ims); ch=cell[1] if cell else max(i.height for i in ims)
    rows=(len(ims)+cols-1)//cols
    S=Image.new('RGBA',(cols*(cw+12)+12, rows*(ch+28)+12),bg+(255,))
    d=ImageDraw.Draw(S)
    for i,im in enumerate(ims):
        x=12+(i%cols)*(cw+12); y=12+(i//cols)*(ch+28)
        S.alpha_composite(im,(x,y))
        d.text((x,y+ch+4),(labels[i] if labels else paths[i].split('/')[-1])[:40],fill=(255,255,255,255))
    S.convert('RGB').save(out)
if __name__=='__main__':
    out=sys.argv[1]; sc=int(sys.argv[2]); sheet(sys.argv[3:],out,sc)
