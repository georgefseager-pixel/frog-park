# step 1, for Rae: takes the earrings off (they'd come out as blobs), lifts her skin towards her portrait, and cuts the sheet into a front and a back. Everybody else needs their own version of this
import cv2, numpy as np
import os; HERE=os.path.dirname(os.path.abspath(__file__)); S=HERE+'/../../../art/models/'; im=cv2.imread(S+'../masters/rae-model.png',cv2.IMREAD_UNCHANGED).astype(np.uint8)
a=im[...,3].copy(); bgr=im[...,:3].copy(); H,W=a.shape
a=np.where(a>=250,255,np.where(a<12,0,a)).astype(np.uint8)
n,lab,st,_=cv2.connectedComponentsWithStats((a>20).astype(np.uint8)); keep=[k for k in range(1,n) if st[k,4]>20000]; print('figures',[list(st[k]) for k in keep]); a[~np.isin(lab,keep)]=0
# earrings: the pale metal bits beside the jaw
hsv=cv2.cvtColor(bgr,cv2.COLOR_BGR2HSV); m=np.zeros((H,W),np.uint8)
yy,xx=np.mgrid[:H,:W]; ring=((xx-359.8)**2+(yy-234.4)**2)**.5; disc=(ring<14.8)&(yy>219)
m[(xx>460)&(xx<473)&(yy>217)&(yy<259)&((hsv[...,1]<70)&(hsv[...,2]>95))]=1; box=np.zeros_like(m); box[214:262,340:480]=1
m=cv2.dilate(m,np.ones((3,3),np.uint8))*box; pink=(hsv[...,0]>168)&(hsv[...,1]>80)&(hsv[...,2]>120); m[pink]=0
bgr=cv2.inpaint(bgr,m,4,cv2.INPAINT_TELEA)
hv=cv2.cvtColor(bgr,cv2.COLOR_BGR2HSV); warm=((hv[...,1]>85)&(hv[...,2]>105)&((hv[...,0]<13)|(hv[...,0]>168))); near=cv2.dilate(disc.astype(np.uint8),np.ones((15,15),np.uint8))>0
hole=(disc|(warm&near)); hole=cv2.dilate(hole.astype(np.uint8),np.ones((3,3),np.uint8)); fill=cv2.inpaint(bgr,hole,3,cv2.INPAINT_NS); fill=cv2.GaussianBlur(fill,(0,0),1.6)
put=(disc&~(warm&(xx>368))).astype(np.float32); put=cv2.GaussianBlur(put,(0,0),.7)[...,None]; bgr=(bgr*(1-put)+fill*put).astype(np.uint8)
# skin nearer her portrait
hsv=cv2.cvtColor(bgr,cv2.COLOR_BGR2HSV); h,s,v=[hsv[...,k].astype(float) for k in range(3)]
face=np.zeros((H,W)); face[172:285,345:475]=1; face[240:285,1080:1180]=1; face=cv2.GaussianBlur(face,(0,0),5); face*=~((h>=13)&(s<165)&(np.mgrid[:H,:W][0]<205))
sk=((h>=2)&(h<=13)&(s>70)&(s<175)&(v>95)).astype(np.float32)*face; sk=cv2.GaussianBlur(cv2.morphologyEx(sk.astype(np.float32),cv2.MORPH_OPEN,np.ones((2,2))),(0,0),.8)[...,None]
f=bgr.astype(float)*np.array([1.2,1.19,1.13]); bgr=np.clip(bgr*(1-sk)+f*sk,0,255).astype(np.uint8)
out=np.dstack([bgr,a]); cv2.imwrite(S+'rae-both.png',out)
def cut(k):
    x,y,w,h,_=st[k]; side=int(max(w,h)*1.06); c=np.zeros((side,side,4),np.uint8); ox,oy=(side-w)//2,(side-h)//2; p=out[y:y+h,x:x+w].copy(); p[lab[y:y+h,x:x+w]!=k]=0; c[oy:oy+h,ox:ox+w]=p; return c
keep.sort(key=lambda k:st[k,0])
for nme,k in zip(('front','back'),keep):
    c=cut(k); cv2.imwrite(S+f'rae-{nme}.png',c); f=c[...,3:].astype(float)/255; g=(c[...,:3]*f+np.array([236,236,236])*(1-f)).astype(np.uint8); g=cv2.resize(g,(1536,1536),interpolation=cv2.INTER_LANCZOS4); cv2.imwrite(S+f'rae-{nme}-send.png',g); print(nme,c.shape)
g=cv2.imread(S+'rae-front-send.png'); cv2.imwrite(S+'look.png',np.hstack([cv2.resize(g,(900,900)),cv2.resize(g[330:560,640:900],(1018,900),interpolation=cv2.INTER_CUBIC)]))
