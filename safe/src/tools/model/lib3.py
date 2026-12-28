import numpy as np
def raster(P2,Z,F,H,W,near_big=True):
    """P2: pixel xy per vertex, Z: depth (bigger is nearer). Returns depth, face id, barycentrics"""
    D=np.full((H,W),-1e9); I=np.full((H,W),-1,int); B=np.zeros((H,W,3),np.float32)
    T=P2[F]; ZT=Z[F]; lo=np.floor(T.min(1)).astype(int); hi=np.ceil(T.max(1)).astype(int)
    den=(T[:,1,1]-T[:,2,1])*(T[:,0,0]-T[:,2,0])+(T[:,2,0]-T[:,1,0])*(T[:,0,1]-T[:,2,1])
    for k in range(len(F)):
        d=den[k]
        if abs(d)<1e-12: continue
        x0,y0=max(lo[k,0],0),max(lo[k,1],0); x1,y1=min(hi[k,0],W-1),min(hi[k,1],H-1)
        if x1<x0 or y1<y0: continue
        X,Y=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5); a,b,c=T[k]
        w0=((b[1]-c[1])*(X-c[0])+(c[0]-b[0])*(Y-c[1]))/d; w1=((c[1]-a[1])*(X-c[0])+(a[0]-c[0])*(Y-c[1]))/d; w2=1-w0-w1; m=(w0>=-1e-4)&(w1>=-1e-4)&(w2>=-1e-4)
        if not m.any(): continue
        z=w0*ZT[k,0]+w1*ZT[k,1]+w2*ZT[k,2]; s=D[y0:y1+1,x0:x1+1]; m&=z>s; s[m]=z[m]; I[y0:y1+1,x0:x1+1][m]=k; bb=B[y0:y1+1,x0:x1+1]; bb[m]=np.stack([w0,w1,w2],-1)[m]
    return D,I,B
