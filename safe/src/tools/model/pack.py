# step 5: python3 pack.py rae rabbit ../../models 1280     bends the fingers, decides what moves with which bone (<who>-joints.json says where the joints are) and writes the two files the game loads
import sys,json,struct,numpy as np,cv2; import os; HERE=os.path.dirname(os.path.abspath(__file__)); S=HERE+'/../../../art/models/'; who,kind,out=sys.argv[1:4]; T=int(sys.argv[4]) if len(sys.argv)>4 else 1024
J=json.load(open(S+who+'-joints.json')); d=np.load(S+who+'-baked.npz'); V,N,F,uv,part=[d[k].astype(float) if k in 'VNuv' else d[k] for k in ('V','N','F','uv','part')]; V=V.copy(); N=N.copy(); V[:,0]-=J.get('mid',0); a0,rs=J.get('right',[.09,1]); q=V[:,0]<-a0; V[q,0]=-a0+(V[q,0]+a0)*rs; ax=np.abs(V[:,0]); sg=np.sign(V[:,0]); x,y,z=V.T
C=json.load(open(S+who+'-cam.json'))['front']; V0=d['V'].astype(float)
def front(P,q):
    ya,pi,ro,k,s,tx,ty,sq=q; c,e=np.cos(ya),np.sin(ya); X=c*P[:,0]+e*P[:,2]; Z=-e*P[:,0]+c*P[:,2]; Y=P[:,1]; c,e=np.cos(pi),np.sin(pi); Y,Z=c*Y-e*Z,e*Y+c*Z; w=1/(1-k*Z); X,Y=X*w,Y*w*sq; c,e=np.cos(ro),np.sin(ro); X,Y=c*X-e*Y,e*X+c*Y; return np.stack([.5+s*X+tx,.5-s*Y+ty],-1)
FU=front(V0,C)*cv2.imread(S+who+'-front.png',-1).shape[0]
sm=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1)); main=np.bincount(part).argmax(); K=J['scale']
# z of each joint: the middle of the limb there
def mid(X,Y,r=.03,limb=None): m=(np.abs(ax-X)<r)&(np.abs(y-Y)<r)&(part==main); return float((z[m].min()+z[m].max())/2)
sh,el,wr,pa,hp,kn,an,nk=[np.array(J[k]+[0.]) if len(J[k])==2 else np.array(J[k]) for k in ('shoulder','elbow','wrist','palm','hip','knee','ankle','neck')]
for j,X in ((sh,.11),(el,el[0]),(wr,wr[0]-.012),(pa,pa[0])): m=(np.abs(ax-X)<.012)&(y>sh[1]-.05)&(y<sh[1]+.05); j[2]=(z[m].min()+z[m].max())/2
for j in (hp,kn): j[2]=mid(j[0],j[1])
m=(np.abs(y-an[1])<.015)&(y<0); an[2]=(z[m].min()+z[m].max())/2; nk[2]=J.get('neckz',-.02)
# fingers curled round a grip: two bends for the fingers, one for the thumb. Done to the shape itself, for good
def bend(mask_w,px,py,ang):
    global V,N
    a=-ang*mask_w*sg; c,s=np.cos(a),np.sin(a); X=V[:,0]-px*sg; Y=V[:,1]-py; V[:,0]=np.where(mask_w>0,px*sg+c*X-s*Y,V[:,0]); V[:,1]=np.where(mask_w>0,py+s*X+c*Y,V[:,1]); n0=c*N[:,0]-s*N[:,1]; n1=s*N[:,0]+c*N[:,1]; N[:,0],N[:,1]=n0,n1
hand=(ax>wr[0]-.01)&(y>.08)&(y<.25); f1,f2=J['fingers']; X0=ax.copy(); ty,t0,t1=J['thumb']; thumb=hand&(y<ty)&(X0>t0)&(X0<t1); fy=float(np.median(y[hand&(X0>f1)])); print('finger height',round(fy,3),'hand z',np.round([z[hand].min(),z[hand].max()],3),'thumb',thumb.sum())
bend(np.where(hand&~thumb,sm(f2-.008,f2+.008,X0),0),f2,fy-.004,1.5); bend(np.where(hand&~thumb,sm(f1-.01,f1+.01,X0),0),f1,fy-.006,1.25)
B=J['bones']; ix={n:i for i,n in enumerate(B)}; W=np.zeros((len(V),len(B)))
arm=sm(sh[0]-.028,sh[0]+.03,ax)*sm(sh[1]-.085,sh[1]-.035,y)*(1-J.get('pad',.35)*sm(sh[1]+.02,sh[1]+.05,y)*(1-sm(sh[0]+.05,sh[0]+.08,ax))); arm=np.where(part==main,arm,0); arm=np.where(y>nk[1]+.02,0,arm); arm=np.where(ax>sh[0]+.085,1,arm)*(y>.08); fore=sm(el[0]-.024,el[0]+.024,ax)*arm; hnd=sm(wr[0]-.008,wr[0]+.01,ax)*fore
leg=sm(hp[1]+.035,hp[1]-.055,y)*sm(-.004,.024,ax+np.clip(-(y+.05),0,1)*.3); shin=sm(kn[1]+.026,kn[1]-.026,y); foot=sm(an[1]+.02,an[1]-.012,y)
hd=sm(nk[1]-.014,nk[1]+.014,y); hd=np.where((part==main)&(z<J.get('nape',-.03)+.02)&(y>.228)&(ax>.04)&(ax<.09),1,hd); hd=np.where(ax>.1,0,hd); spine=sm(.0,.06,y)
tx=cv2.imread(S+who+'-tex.png'); T0=tx.shape[0]; vc=cv2.cvtColor(tx[np.clip((uv[:,1]*T0).astype(int),0,T0-1),np.clip((uv[:,0]*T0).astype(int),0,T0-1)][None],cv2.COLOR_BGR2HSV)[0].astype(int); lo_,hi_,s_,v_=J['hair']; hair=(vc[:,0]>=lo_)&(vc[:,0]<=hi_)&(vc[:,1]>s_)&(vc[:,2]>v_)&(y>nk[1]-.09)&(ax<.084)&(part==main); tail=hair&(y<nk[1]-.012); V[tail,1]=nk[1]-.012+(y[tail]-nk[1]+.012)*.3; hd=np.where(hair,1,hd); arm=np.where(hair,0,arm); fore=np.where(hair,0,fore); hnd=np.where(hair,0,hnd); print('hair corners',hair.sum())
rigid=np.full(len(V),-1)
for p in range(part.max()+1):
    q=part==p
    if p==main: continue
    lo,hi=V[q].min(0),V[q].max(0); c=(lo+hi)/2
    if hi[1]>J.get('earTop',9): rigid[q]=ix['earL' if c[0]>0 else 'earR']
    elif c[1]>.15 and abs(c[0])<.15: rigid[q]=ix['head']
    elif abs(c[0])<.16 and c[1]>-.03 and c[1]<.1: rigid[q]=ix['hips']
L=sg>=0
for side,q in (('L',L),('R',~L)):
    W[q,ix['hand'+side]]=hnd[q]; W[q,ix['fore'+side]]=(fore-hnd)[q]; W[q,ix['arm'+side]]=(arm-fore)[q]; r=(1-arm)[q]; W[q,ix['foot'+side]]=(leg*shin*foot)[q]*r; W[q,ix['shin'+side]]=(leg*shin*(1-foot))[q]*r; W[q,ix['leg'+side]]=(leg*(1-shin))[q]*r; r=r*(1-leg[q]); W[q,ix['head']]=hd[q]*r; W[q,ix['spine']]=((1-hd)*spine)[q]*r; W[q,ix['hips']]=((1-hd)*(1-spine))[q]*r
q=rigid>=0; W[q]=0; W[np.where(q)[0],rigid[q]]=1
o=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,o,1); w/=w.sum(1,keepdims=True); w8=np.round(w*255).astype(int); w8[:,0]+=255-w8.sum(1)
g=J.get('longer',1); a0=J.get('from',.1); far=np.where(ax<wr[0],(np.minimum(ax,wr[0])-a0)*(g-1),(wr[0]-a0)*(g-1))*(ax>a0)*(y>sh[1]-.09)*(part==main)*(~hair)   # arms a little longer than they were drawn, so they can hold a rifle
V[:,0]+=sg*far
for j in (el,wr,pa): j[0]+=(min(j[0],wr[0]-1e-9 if j is not wr else 9)-a0)*(g-1) if j is not pa else (J['wrist'][0]-a0)*(g-1)
foot0=V[:,1].min(); P=V.copy(); P[:,1]-=foot0; P*=K; lo,hi=P.min(0),P.max(0); q16=np.round((P-lo)/(hi-lo)*65535).astype('<u2'); N/=np.linalg.norm(N,axis=1,keepdims=True)
at=lambda j:[round(float(v),4) for v in ((j-np.array([0,foot0,0]))*K)]; ear=[]
for s in (1,-1):
    q=(rigid==ix['earL' if s>0 else 'earR'])
    if q.any(): e=V[q]; b=e[e[:,1]<e[:,1].min()+.02].mean(0); ear.append(at(b))
head=dict(kind=kind,n=len(V),tris=len(F),lo=lo.round(5).tolist(),size=(hi-lo).round(5).tolist(),joints=dict(shoulder=at(sh),elbow=at(el),wrist=at(wr),palm=at(pa),hip=at(hp),knee=at(kn),ankle=at(an),neck=at(nk),ear=ear),top=round(float(hi[1]),3))
js=json.dumps(head,separators=(',',':')).encode(); js+=b' '*(-len(js)%4); pad=lambda b:b+b'\0'*(-len(b)%4)
nb=np.concatenate([np.round(N*127),np.zeros((len(V),1))],1).astype('i1'); open(f'{out}/{kind}.bin','wb').write(struct.pack('<I',len(js))+js+pad(q16.tobytes())+pad(np.clip(np.round(uv*65535),0,65535).astype('<u2').tobytes())+nb.tobytes()+o.astype('u1').tobytes()+w8.astype('u1').tobytes()+pad(F.astype('<u2').tobytes()))
fx,fy_,fw=J['face']; fu=(FU-[fx,fy_])/fw; tri=fu[F]; zf=V0[F][...,2].mean(1); cc=vc[F]; blond=((cc[...,0]>=13)&(cc[...,0]<=24)&(cc[...,1]>70)&(cc[...,2]>120)).sum(1)>=2; fn=np.cross(V0[F[:,1]]-V0[F[:,0]],V0[F[:,2]]-V0[F[:,0]]); fn/=np.linalg.norm(fn,axis=1,keepdims=True)+1e-12
ok=((tri>-.1)&(tri<1.1)).all((1,2))&(fn[:,2]>.12)&~blond&(part[F[:,0]]==main)&(zf>np.quantile(V0[F[((tri>.3)&(tri<.7)).all((1,2))&(fn[:,2]>.3)]][...,2],.5)-.05); vi,inv=np.unique(F[ok],return_inverse=True); print('face',ok.sum(),'tris')
with open(f'{out}/{kind}.bin','ab') as f: f.write(struct.pack('<II',len(vi),int(ok.sum()))+pad(vi.astype('<u2').tobytes())+pad(np.round((fu[vi]+1)/3*65535).astype('<u2').tobytes())+pad(inv.reshape(-1).astype('<u2').tobytes()))
t=cv2.imread(S+who+'-tex.png'); t=cv2.resize(t,(T,T),interpolation=cv2.INTER_AREA); cv2.imwrite(f'{out}/{kind}.webp',t,[cv2.IMWRITE_WEBP_QUALITY,88]); import os; print(json.dumps(head['joints']),'top',head['top'],os.path.getsize(f'{out}/{kind}.bin'),os.path.getsize(f'{out}/{kind}.webp'))
