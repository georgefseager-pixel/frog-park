# step 3: python3 fit.py rae      finds the camera that lines the bought shape up with the picture. About a minute
import sys; import trimesh,numpy as np,cv2,json; from lib3 import raster; from scipy.optimize import minimize
import os; HERE=os.path.dirname(os.path.abspath(__file__)); S=HERE+'/../../../art/models/'; who=sys.argv[1]; g=trimesh.load(S+who+('-mesh.glb' if who.endswith('-off') else '.glb'),force='mesh',process=False); V=np.asarray(g.vertices); F=np.asarray(g.faces); np.random.seed(1); pts,_=trimesh.sample.sample_surface(g,90000,seed=1); pts=np.asarray(pts); N=265
def cam(P,q,sg):   # yaw, pitch, roll, perspective, scale, x, y, squash
    ya,pi,ro,k,s,tx,ty,sq=q; X=P*np.array([1,1,1]); c,d=np.cos(ya),np.sin(ya); x=c*X[:,0]+d*X[:,2]; z=-d*X[:,0]+c*X[:,2]; y=X[:,1]; c,d=np.cos(pi),np.sin(pi); y,z=c*y-d*z,d*y+c*z
    x,z=x*sg,z*sg; w=1/(1-k*z); x,y=x*w,y*w*sq; c,d=np.cos(ro),np.sin(ro); x,y=c*x-d*y,d*x+c*y; return np.stack([.5+s*x+tx,.5-s*y+ty],-1),z
def fit(nme,sg):
    im=cv2.imread(S+f'{who}-{nme}.png',-1); a=(im[...,3]>128).astype(np.uint8); A=cv2.resize(a*255,(N,N),interpolation=cv2.INTER_AREA)/255.; best=None; SDF=cv2.GaussianBlur(A,(0,0),1.2)
    def cost(q,full=False):
        U,_=cam(pts,q,sg); ij=(U*N).astype(int); ok=((ij>=0)&(ij<N)).all(1); m=np.zeros((N,N),np.uint8); m[ij[ok,1],ij[ok,0]]=1; m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8)); M=cv2.GaussianBlur(m.astype(float),(0,0),1.2); return np.abs(M-SDF).sum()/A.sum()
    H=a.shape[0]; ys,xs=np.where(a); s0=(ys.max()-ys.min())/H/np.ptp(V[:,1])
    for k0 in (0.,.35):
        q0=np.array([0,0,0,k0,s0,0,0,1.]); st=np.array([.06,.06,.02,.25,.03,.012,.012,.03]); q=q0
        for r in range(4):
            sim=np.vstack([q]+[q+st*(np.arange(8)==i)*(1 if r%2==0 else -1)*(.6**r) for i in range(8)]); R=minimize(cost,q,method='Nelder-Mead',options=dict(initial_simplex=sim,maxiter=330,xatol=1e-5,fatol=1e-6)); q=R.x
        print(nme,k0,'off',round(R.fun,4),np.round(q,4),flush=True)
        if best is None or R.fun<best[0]: best=(R.fun,q)
    q=best[1]; U,z=cam(V,q,sg); D,I,B=raster(U*H,z,F,H,H); m=I>=0; a=a>0; print(nme,'overlap',round((a&m).sum()/(a|m).sum(),4)); o=im[...,:3].copy(); o[~a]=235; o[m&~a]=(255,80,0); o[a&~m]=(0,0,255); e=cv2.Canny((np.where(m,D,-1)*200+100).clip(0,255).astype(np.uint8),6,16)>0; o[e]=(0,255,0); cv2.imwrite(S+f'{who}-al-{nme}.png',o); return q.tolist()
from concurrent.futures import ProcessPoolExecutor as E
if __name__=='__main__':
    with E(2) as p: r=[f.result() for f in [p.submit(fit,'front',1),p.submit(fit,'back',-1)]]
    json.dump(dict(front=r[0],back=r[1]),open(S+who+'-cam.json','w')); a,b=[cv2.imread(S+f'{who}-al-{n}.png') for n in ('front','back')]; cv2.imwrite(S+who+'-al.png',np.hstack([a,cv2.resize(b,(a.shape[1],a.shape[0]))]))
