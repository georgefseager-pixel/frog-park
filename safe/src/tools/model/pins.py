# python3 pins.py <out.png> doug ...    does the painted face sit on the sculpted one? The shape on its own, the face as it's laid on it, and one over the other, with the same ruler on all three (the picture's own pixels)
import sys, os; OUTF, *W = sys.argv[1:]; sys.argv = ['x']; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import face,cv2,json,numpy as np; from lib3 import raster
A=face.S; o=[]
def front(p,q,H): ya,pi,ro,k,s,tx,ty,sq=q; c,e=np.cos(ya),np.sin(ya); X=c*p[:,0]+e*p[:,2]; Z=-e*p[:,0]+c*p[:,2]; Y=p[:,1]; c,e=np.cos(pi),np.sin(pi); Y,Z=c*Y-e*Z,e*Y+c*Z; w=1/(1-k*Z); X,Y=X*w,Y*w*sq; c,e=np.cos(ro),np.sin(ro); X,Y=c*X-e*Y,e*X+c*Y; return np.stack([.5+s*X+tx,.5-s*Y+ty],-1)*H,Z
for w in W:
    d=np.load(A+w+'-baked.npz'); V,N,F,l,n=d['V'].astype(float),np.nan_to_num(d['N'].astype(float)),d['F'],d['lab'],[str(x) for x in d['names']]; C=json.load(open(A+w+'-cam.json'))['front']; H=cv2.imread(A+w+'-front.png',-1).shape[0]; u,z=front(V,C,H); x,y,k=face.OUT[w]; R=800; P=(u-[x,y])/k*R
    D,I,B=raster(P,z,F,R,R); m=I>=0; nn=np.zeros((R,R,3)); nn[m]=(N[F[I[m]]]*B[m][...,None]).sum(1); nn/=np.linalg.norm(nn,axis=2,keepdims=True)+1e-9
    sh=np.clip(.5+.62*nn[...,1]*-1*-1*.6+.35*nn[...,0]-.0*nn[...,2],0,1); sh=np.where(m,sh*235,60); im=np.dstack([sh]*3); sk=np.zeros((R,R),bool); sk[m]=l[I[m]]==n.index('skin'); im[~sk]=im[~sk]*np.array([1,.8,.8])
    # creases, sharp
    g=np.abs(np.gradient(nn,axis=0)).sum(2)+np.abs(np.gradient(nn,axis=1)).sum(2); im=im*(1-np.clip(g*3,0,.75))[...,None]
    rgb,al,*_=face.lift(w); rgb,al=face.fit(w,rgb,al); al=al[...,None]; pic=cv2.resize(rgb*al+60*(1-al),(R,R),interpolation=cv2.INTER_AREA).astype(float); mix=pic*.5+im*.5
    im,pic,mix=[np.ascontiguousarray(np.clip(v,0,255).astype(np.uint8)) for v in (im,pic,mix)]
    for q in (im,pic,mix):
        for i in range(k+1):
            if (x+i)%10==0: X=int(i*R/k); cv2.line(q,(X,0),(X,R),(255,255,0),1); cv2.putText(q,str(x+i),(X+2,12),0,.42,(0,0,255),1)
            if (y+i)%10==0: Y=int(i*R/k); cv2.line(q,(0,Y),(R,Y),(255,255,0),1); cv2.putText(q,str(y+i),(2,Y-2),0,.42,(0,0,255),1)
    o.append(np.hstack([im,pic,mix]))
cv2.imwrite(OUTF, np.vstack(o))
