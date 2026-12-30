import numpy as np
def raster(P2,Z,F,H,W,near_big=True):
    """P2: pixel xy per vertex, Z: depth (bigger is nearer). Returns depth, face id, barycentrics"""
    if fast: return fast(np.ascontiguousarray(P2,np.float64),np.ascontiguousarray(Z,np.float64),np.ascontiguousarray(F,np.int64),H,W)
    return slow(P2,Z,F,H,W)
try:
    from numba import njit
    @njit(cache=True)
    def fast(P,Z,F,H,W):      # the same thing, a hundred times quicker
        D=np.full((H,W),-1e9); I=np.full((H,W),-1,np.int64); B=np.zeros((H,W,3),np.float32)
        for k in range(len(F)):
            i,j,l=F[k]; ax,ay=P[i]; bx,by=P[j]; cx,cy=P[l]; d=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
            if abs(d)<1e-12 or not np.isfinite(d): continue
            x0=max(int(np.floor(min(ax,bx,cx))),0); x1=min(int(np.ceil(max(ax,bx,cx))),W-1); y0=max(int(np.floor(min(ay,by,cy))),0); y1=min(int(np.ceil(max(ay,by,cy))),H-1)
            for y in range(y0,y1+1):
                for x in range(x0,x1+1):
                    X=x+.5; Y=y+.5; w0=((by-cy)*(X-cx)+(cx-bx)*(Y-cy))/d; w1=((cy-ay)*(X-cx)+(ax-cx)*(Y-cy))/d; w2=1-w0-w1
                    if w0<-1e-4 or w1<-1e-4 or w2<-1e-4: continue
                    z=w0*Z[i]+w1*Z[j]+w2*Z[l]
                    if z>D[y,x]: D[y,x]=z; I[y,x]=k; B[y,x,0]=w0; B[y,x,1]=w1; B[y,x,2]=w2
        return D,I,B
except ImportError: fast=None
def slow(P2,Z,F,H,W,near_big=True):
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
