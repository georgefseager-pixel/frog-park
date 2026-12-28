# step 4: python3 bake.py rae 2048 .036     colours the shape from the picture. The picture only sees the front and the back, so everything is sorted into hair, skin, grey, red and pink first,
# with the joins put where the sculpted edges are, and what the picture can't see is filled from the same stuff nearby. The lines marked `if who=='rae'` are hers alone (the last number is where her headband sits)
import sys; import trimesh,numpy as np,cv2,json,xatlas,time; from lib3 import raster; from scipy.spatial import cKDTree; from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
import os; HERE=os.path.dirname(os.path.abspath(__file__)); S=HERE+'/../../../art/models/'; who=sys.argv[1]; T=int(sys.argv[2]) if len(sys.argv)>2 else 1536; t0=time.time()
g=trimesh.load(S+who+'.glb',force='mesh',process=False); g.merge_vertices(merge_norm=True,merge_tex=True); V=np.array(g.vertices); F=np.array(g.faces); C=json.load(open(S+who+'-cam.json'))
def cam(P,q,sg):
    ya,pi,ro,k,s,tx,ty,sq=q; c,d=np.cos(ya),np.sin(ya); x=c*P[:,0]+d*P[:,2]; z=-d*P[:,0]+c*P[:,2]; y=P[:,1]; c,d=np.cos(pi),np.sin(pi); y,z=c*y-d*z,d*y+c*z
    x,z=x*sg,z*sg; w=1/(1-k*z); x,y=x*w,y*w*sq; c,d=np.cos(ro),np.sin(ro); x,y=c*x-d*y,d*x+c*y; return np.stack([.5+s*x+tx,.5-s*y+ty],-1),z
def look(im,p,mode):
    n=len(p); h=-(-n//2048); q=np.zeros((h*2048,2),np.float32); q[:n]=p; q=q.reshape(h,2048,2); r=cv2.remap(im.astype(np.float32),q[...,0]-.5,q[...,1]-.5,mode,borderMode=cv2.BORDER_REPLICATE); return r.reshape((h*2048,)+im.shape[2:])[:n]
def norms(V): 
    fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); n=np.zeros_like(V); [np.add.at(n,F[:,k],fn) for k in range(3)]; return n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-12)
if who=='rae':   # Meshy guessed long hair down her back, where the picture has a collar and a plate. Iron it flat, so the collar isn't painted across the locks
    sm=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1)); R_=512; to=lambda P:np.stack([(P[:,0]+.13)/.3*R_,(P[:,1]-.05)/.3*R_],-1); D,J_,_=raster(to(V),-V[:,2],F,R_,R_); m=(J_>=0); Z=np.where(m,-D,0).astype(np.float32); sg_=.013/.3*R_; Z=cv2.GaussianBlur(Z,(0,0),sg_)/np.maximum(cv2.GaussianBlur(m.astype(np.float32),(0,0),sg_),1e-3)
    p=to(V); zt=cv2.remap(Z,p[:,0].astype(np.float32)[None],p[:,1].astype(np.float32)[None],cv2.INTER_LINEAR)[0]; dx=np.abs(V[:,0]-.02); y=V[:,1]; w=sm(.1,.125,y)*(1-sm(.234,.246,y))*(1-sm(.05,.066,dx)); layer=np.abs(V[:,2]-zt)<.022; w=np.where(layer&(V[:,2]<-.015),w,0); IRON=lambda P:sm(.1,.125,P[:,1])*(1-sm(.234,.246,P[:,1]))*(1-sm(.05,.066,np.abs(P[:,0]-.02))); V[:,2]=V[:,2]*(1-w)+(zt+.004)*w; print('ironed',(w>.5).sum())
    gy,gx=np.gradient(Z,.3/R_); G2=lambda g_:cv2.remap(g_.astype(np.float32),p[:,0].astype(np.float32)[None],p[:,1].astype(np.float32)[None],cv2.INTER_LINEAR)[0]; nb=np.stack([G2(gx),G2(gy),-np.ones(len(V))],-1); nb/=np.linalg.norm(nb,axis=1,keepdims=True); iw=w.copy()
    f_=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); f_/=np.linalg.norm(f_,axis=1,keepdims=True)+1e-15; gone=(w[F].min(1)>.02)&(w[F].max(1)>.3)&(f_[:,2]>-.12); F=F[~gone]; us,iv=np.unique(F,return_inverse=True); V,nb,iw=V[us],nb[us],iw[us]; F=iv.reshape(-1,3); print('folds taken out',gone.sum())   # or the ink shows them as black splinters
BAND=float(sys.argv[3]) if len(sys.argv)>3 else .035; N=norms(V)
if who=='rae': N=N*(1-iw[:,None])+nb*iw[:,None]; N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
e=np.vstack([F[:,[0,1]],F[:,[1,2]]]); _,part=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(V),len(V))),directed=False)
def patches(V,F,deg):   # groups of faces with no sharp edge between them
    fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); ar=np.linalg.norm(fn,axis=1); fn/=ar[:,None]+1e-15; _,wid=np.unique(np.round(V,6),axis=0,return_inverse=True); wf=wid.reshape(-1)[F]; e=np.sort(np.vstack([wf[:,[0,1]],wf[:,[1,2]],wf[:,[2,0]]]),1); fi=np.tile(np.arange(len(F)),3); o=np.lexsort(e.T); e,fi=e[o],fi[o]; k=(e[1:]==e[:-1]).all(1); a,b=fi[:-1][k],fi[1:][k]; ang=np.degrees(np.arccos(np.clip((fn[a]*fn[b]).sum(1),-1,1))); c=V[F].mean(1); concave=((c[b]-c[a])*fn[a]).sum(1)>1e-5; j=ang<deg; _,l=connected_components(coo_matrix((np.ones(j.sum()),(a[j],b[j])),shape=(len(F),len(F))),directed=False); return l,fn,ar,(a,b,ang,concave)
if who=='rae':
    main0=np.bincount(part).argmax(); cx,cy,zb,hw,th=.02,.292,BAND,.0105,.006; zat=lambda a:.006+(zb-.006)*np.clip(np.sin(a),0,1)**.8; q=(part==main0)&(np.abs(V[:,2]-zb)<.02)&(V[:,1]>.27)&(np.abs(V[:,0]-cx)<.1); tri=V[F[(part[F[:,0]]==main0)]]; tri=tri[(tri[...,1].min(1)>.25)&(tri[...,2].max(1)>-.02)&(tri[...,2].min(1)<zb+hw)]; bs=np.random.default_rng(1).dirichlet([1,1,1],60); pt=(tri[:,None]*bs[None,...,None]).sum(2).reshape(-1,3); an=np.arctan2(pt[:,1]-cy,pt[:,0]-cx); k=np.abs(pt[:,2]-zat(an))<hw; pt,an=pt[k],an[k]; rr=np.hypot(pt[:,0]-cx,pt[:,1]-cy)
    A=np.linspace(np.radians(10),np.radians(170),45); near=[np.abs(np.arctan2(np.sin(an-a),np.cos(an-a)))<.09 for a in A]; R=np.array([np.quantile(rr[k],.97) if k.sum()>5 else np.nan for k in near]); R=np.where(np.isnan(R),np.interp(A,A[~np.isnan(R)],R[~np.isnan(R)]),R); print('band radius',R.round(3)[::4]); from scipy.ndimage import gaussian_filter1d; R=np.minimum(R,np.median(R)*1.12); R=np.maximum(gaussian_filter1d(R,3,mode='nearest'),0)+.001
    prof=[(-hw,-.004),(-hw,th*.55),(-hw*.72,th),(hw*.72,th),(hw,th*.55),(hw,-.004)]; bv=np.array([[cx+(r+t)*np.cos(a),cy+(r+t)*np.sin(a),zat(a)+w] for a,r in zip(A,R) for w,t in prof]); n=len(prof); bf=[]
    for i in range(len(A)-1):
        for k in range(n-1): p,q_,r_,s_=i*n+k,i*n+k+1,(i+1)*n+k,(i+1)*n+k+1; bf+=[[p,q_,r_],[q_,s_,r_]]
    bf=np.array(bf); cen=bv[bf].mean(1); nn=np.cross(bv[bf[:,1]]-bv[bf[:,0]],bv[bf[:,2]]-bv[bf[:,0]]); 
    if ((cen-np.c_[np.full(len(cen),cx),np.full(len(cen),cy),cen[:,2]])*nn).sum()<0: bf=bf[:,::-1]
    F=np.vstack([F,bf+len(V)]); V=np.vstack([V,bv]); part=np.append(part,np.full(len(bv),part.max()+1)); BP=part.max(); N0=N; N=norms(V); N[:len(N0)]=N0
at=xatlas.Atlas(); at.add_mesh(V.astype(np.float32),F.astype(np.uint32),N.astype(np.float32)); co=xatlas.ChartOptions(); co.max_iterations=4; co.max_cost=9; co.normal_deviation_weight=1.2; co.roundness_weight=.01; co.straightness_weight=2; at.generate(co,xatlas.PackOptions()); vm,F2,uv=at[0]
# her face in one piece, nearly twice as sharp as the rest. Then everything packed again with room round it: too close together and the scraps bleed into each other when the sheet is shrunk
fx,fy_,fw=json.load(open(S+who+'-joints.json'))['face']; H=cv2.imread(S+who+'-front.png',-1).shape[0]; uu,zz_=cam(V,C['front'],1); _,J,_=raster(uu*700,zz_,F,700,700); fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); fn/=np.linalg.norm(fn,axis=1,keepdims=True)+1e-15; cc=((uu*H-[fx,fy_])/fw)[F].mean(1); big=np.zeros(len(F),bool); big[np.unique(J[J>=0])]=True; big&=(cc>-.02).all(1)&(cc<1.02).all(1)&(fn[:,2]>.35)&(part[F[:,0]]==np.bincount(part).argmax())&(V[F][...,2].mean(1)>.02); print('face pieces',big.sum())
ar3=np.linalg.norm(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]),axis=1).sum(); q=uv[F2]*[at.width,at.height]; ar2_=np.abs(np.linalg.det(np.stack([q[:,1]-q[:,0],q[:,2]-q[:,0]],1))).sum(); w3=uv*[at.width,at.height]*np.sqrt(ar3/ar2_); vs,iv=np.unique(F[big],return_inverse=True); F2=F2.copy(); F2[big]=iv.reshape(-1,3)+len(vm); vm=np.concatenate([vm,vs]); w3=np.vstack([w3,V[vs][:,:2]*1.9+w3.max(0)+1])
at=xatlas.Atlas(); at.add_uv_mesh(w3.astype(np.float32),F2.astype(np.uint32)); po=xatlas.PackOptions(); po.resolution=2048; po.padding=8; po.bilinear=True; at.generate(xatlas.ChartOptions(),po); v3,F3,uv=at[0]; vm=vm[v3]; F2=F3; print('charts',at.chart_count,'size',at.width,at.height,'verts',len(V),'->',len(vm),round(time.time()-t0,1),'s'); assert (np.sort(vm[F2],1)==np.sort(F,1)).all()
V2,N2,P2=V[vm],N[vm],part[vm]; _,I,B=raster(uv*T,np.zeros(len(uv)),F2,T,T); ok=I>=0; tri=F2[I[ok]]; b=B[ok][...,None]; pos=(V2[tri]*b).sum(1); nor=(N2[tri]*b).sum(1); nor/=np.linalg.norm(nor,axis=1,keepdims=True)+1e-9; prt=P2[tri[:,0]]
col=np.zeros((len(pos),3)); wt=np.zeros(len(pos)); best=[]
for nme,sg in (('front',1),('back',-1)):
    im=cv2.imread(S+f'{who}-{nme}.png',-1); H=im.shape[0]; a=im[...,3]>128; rgb=im[...,:3].astype(np.float32); q=C[nme]; U,z=cam(V,q,sg); D,J,_=raster(U*H,z,F,H,H); m=J>=0
    # last few pixels: ease the outline of the shape onto the outline of the picture
    ea=a&~cv2.erode(a.astype(np.uint8),np.ones((3,3))).astype(bool); em=m&~cv2.erode(m.astype(np.uint8),np.ones((3,3))).astype(bool); A=np.argwhere(ea)[:,::-1]; M=np.argwhere(em)[:,::-1]; d,i=cKDTree(A).query(M); k=d<16; dx=np.zeros((H,H,2),np.float32); w=np.full((H,H),1e-4,np.float32); pts=M[k]; dx[pts[:,1],pts[:,0]]=(A[i[k]]-pts); w[pts[:,1],pts[:,0]]+=1; G=lambda x:cv2.GaussianBlur(x,(0,0),15); warp=G(dx)/G(w)[...,None]
    ins=cv2.erode(a.astype(np.uint8),np.ones((5,5))); lab=cv2.inpaint(im[...,:3],(1-ins).astype(np.uint8)*cv2.dilate(a.astype(np.uint8),np.ones((13,13))),3,cv2.INPAINT_TELEA) ; rgb=np.where(ins[...,None]>0,rgb,lab).astype(np.float32)
    u,zz=cam(pos,q,sg); u=(u*H).astype(np.float32); W=look(warp,u,cv2.INTER_LINEAR); dz=look(np.where(m,D,-9),u,cv2.INTER_NEAREST); near=cv2.dilate(np.where(m,D,-9).astype(np.float32),np.ones((3,3)))[np.clip(u[:,1].astype(int),0,H-1),np.clip(u[:,0].astype(int),0,H-1)]
    s=u+W; c=look(rgb,s,cv2.INTER_CUBIC); seen=(zz>dz-.006)&(near-zz<.03); nz=np.clip(nor[:,2]*sg,0,1); inside=look(cv2.dilate(a.astype(np.uint8),np.ones((9,9))),s,cv2.INTER_LINEAR)>.5
    f=np.where(seen&inside,np.clip((nz-.3)/.35,0,1),0); 
    if who=='rae' and nme=='front': f=np.where((pos[:,2]<-.02)&(pos[:,1]>.25)&(prt==prt[np.argmin(np.abs(pos).sum(1))]),0,f)
    col+=c*(f**2)[:,None]; wt+=f**2; best.append(f)
good=wt>.09; col[good]/=wt[good][:,None]; print('seen',round(good.mean(),3))
from scipy.sparse.linalg import spsolve; import scipy.sparse as sp
hsv=cv2.cvtColor(np.clip(col,0,255).astype(np.uint8)[None],cv2.COLOR_BGR2HSV)[0].astype(int); h,sa,va=hsv.T; main=np.bincount(prt).argmax(); fid=I[ok]; HAIR,SKIN,GREY,RED,PINK=range(5)
is_red=((h<6)|(h>174))&(sa>140)&(va>95); is_pink=((h>165)|(h<4))&(sa>70)&(sa<150)&(va>140); is_hair=(h>=11)&(h<=24)&(sa>70)&(va>125); is_skin=(h>=2)&(h<=13)&(sa>55)&(sa<160)&(va>150)&~is_pink; is_grey=(sa<95)&((h>90)&(h<140)|(sa<40)|(va<60)); warm=(h>=3)&(h<=26)&(sa>70)
L2,fn2,ar2,(ea_,eb_,ang,conc)=patches(V2,F2,28); fc=V2[F2].mean(1); fp=P2[F2[:,0]]; lab=np.full(len(F2),GREY); x,y,z=pos.T; cxh=.02 if who=='rae' else 0
fx,fy_,fw=json.load(open(S+who+'-joints.json'))['face']; H=cv2.imread(S+who+'-front.png',-1).shape[0]; fu=(cam(pos,C['front'],1)[0]*H-[fx,fy_])/fw; infront=(fu>-.05).all(1)&(fu<1.08).all(1)&(nor[:,2]>0)&(z>.0)
is_skin|=infront&~is_hair&good&(prt==main); is_hair&=~is_skin; is_hair&=y>.18; is_skin&=(y>.2)&(z>-.005)
U5=np.zeros((len(F2),4)); 
for k,m in enumerate((is_hair,is_skin,is_grey,is_red)): np.add.at(U5[:,k],fid[good&m],(wt[good&m]))
cnt=np.bincount(fid,minlength=len(F2)).clip(1); U5/=cnt[:,None]
if who=='rae':   # behind her neck the picture's no help: only the shape says which is hair and which is collar
    fx_,fy2,fz_=fc.T; fx_=np.abs(fx_-cxh); nk_=(fp==main)&(fz_<-.01)&(fy2>.19)&(fy2<.27)&(fx_<.1); U5[nk_]=0; U5[nk_&(fx_<.045)&(fy2<.232),GREY]=2; U5[nk_&(fy2>.262),HAIR]=2; U5[nk_&(fx_>.066)&(fx_<.092)&(fy2>.225)&(fz_<-.03),HAIR]=1
w=np.exp(-(ang/np.where(conc,14,32))**2)+.004; n=len(F2); Wm=sp.coo_matrix((np.r_[w,w],(np.r_[ea_,eb_],np.r_[eb_,ea_])),shape=(n,n)).tocsr(); un=U5.sum(1); lamb=2.5; Am=(sp.diags(np.asarray(Wm.sum(1)).ravel()+lamb*un+1e-5)-Wm).tocsc(); prob=spsolve(Am,sp.csc_matrix(lamb*U5)).toarray(); lab=prob.argmax(1); print('faces of each kind',np.bincount(lab,minlength=4))
if who=='rae':
    locks=[p for p in range(prt.max()+1) if V2[P2==p][:,1].max()<.28 and V2[P2==p][:,1].min()>.14 and (P2==p).sum()<600]; lab[np.isin(fp,locks)]=PINK; lab[fp==BP]=GREY
    fx_,fy2,fz_=fc.T; fx_=fx_-cxh; lab[(fp==main)&(lab==SKIN)&((fz_<-.005)|((fy2<.236)&~((np.abs(fx_)<.03)&(fz_>0))))]=GREY; 
    crown=(fp==main)&(fc[:,1]>.33); lab[crown&(lab!=SKIN)]=HAIR; lab[(fp==main)&(fc[:,1]>.262)&(np.abs(fc[:,0]-cxh)<.1)&(lab!=SKIN)]=HAIR
    for p in range(prt.max()+1):   # the ears: red round the rim, whole faces at a time
        if V2[P2==p][:,1].max()>.44 and p!=main:
            for l in np.unique(L2[fp==p]):
                q=(L2==l)&(fp==p); nz=abs((fn2[q]*ar2[q][:,None]).sum(0)[2])/(ar2[q].sum()+1e-15); ec=fc[(fp==p)&(fc[:,1]>.34)]; ax_=np.linalg.svd(ec-ec.mean(0),full_matrices=False)[2][0]; off=fc[q]-ec.mean(0); off=off-(off@ax_)[:,None]*ax_; out=((off*fn2[q]).sum(1)*ar2[q]).sum()/(ar2[q].sum()+1e-15); side=nz<.6 and fc[q][:,1].mean()>.335 and ar2[q].sum()>5e-4 and (out>.008 or (abs((fn2[q]*ar2[q][:,None]).sum(0)@ax_)/(ar2[q].sum()+1e-15)>.5 and fc[q][:,1].mean()>ec[:,1].max()-.035)); lab[q]=RED if side else GREY
            print('ear',p,'red',(lab[fp==p]==RED).sum(),'of',(fp==p).sum())
T_=lab[fid]; seen=wt>.3; ears=np.isin(prt,[p for p in range(prt.max()+1) if V2[P2==p][:,1].max()>.44 and p!=main]) if who=='rae' else np.zeros(len(pos),bool); inset=ears&(nor[:,2]>.45)
body=(T_==GREY)|(T_==RED); bad=((T_==HAIR)&~((h>8)&(h<26)&(sa>60)&(va>62)))|((T_==SKIN)&~infront&~warm)|((T_==PINK)&~is_pink)|(body&~ears&(((warm&~is_red))|(is_pink&(y>.12)&(y<.3))))|(ears&(T_==RED)&~is_red)|(ears&(T_==GREY)&warm&~is_red&~is_pink)|(ears&is_red&(y<.335))
bad|=(T_==HAIR)&(z<.0)&((h<10)|((y<.27)&(h<13)))
bad&=~(infront&seen&(np.abs(nor[:,0])<.8)&(prt==main)&(warm|(va<110)))
q=good&(T_==HAIR); d,_=cKDTree(pos[q&bad]).query(pos[q&~bad],k=1); k=np.where(q&~bad)[0]; bad[k[d<.0022]]=True   # no dark fringes where the picture's hair runs out
if who=='rae': bad|=prt==BP
good&=~bad; print('kept from the picture',round(good.mean(),3))
q=(~good)&body&~ears&(prt!=(BP if who=='rae' else -1)); g_=good&body&~ears; ft=np.hstack([pos,nor*.035,prt[:,None]*.6]); d,i=cKDTree(ft[g_][::2]).query(ft[q],k=9,workers=4); rv=(is_red[g_][::2][i]/(d+.002)).sum(1)>(.5/(d+.002)).sum(1); T_=T_.copy(); T_[q]=np.where(rv,RED,GREY); keep=good&body&~ears; T_[keep]=np.where(is_red[keep],RED,GREY)
if who=='rae':   # the red ring round each side of the headset goes all the way round
    for p in range(prt.max()+1):
        k=prt==p
        if p in (main,BP) or p in locks or ears[k].any() or V2[P2==p][:,1].min()<.2: continue
        w_,e_=np.linalg.eigh(np.cov(V2[P2==p].T)); axs=np.array([1.,0,0]); t=pos[:,0]; r0=k&good&is_red&(nor[:,2]>.6); lo_,hi_=np.quantile(t[r0],[.08,.92]); rad=np.hypot(y-y[k].mean(),z-z[k].mean()); ring=k&(t>lo_)&(t<hi_)&(np.abs(nor[:,0])<.75); print('ring',p,round(lo_,3),round(hi_,3)); T_[k]=GREY; T_[ring]=RED; good[k&(is_red!=ring)]=False; d,_=cKDTree(pos[k&~good]).query(pos[k&good],k=1); j=np.where(k&good)[0]; good[j[d<.0016]]=False
for k in range(5):   # fill what the picture can't see from the same stuff nearby
    g_=good&(T_==k)&((k!=RED)|is_red)&((k!=GREY)|~is_red); q=(~good)&(T_==k)
    if not q.any(): continue
    if not g_.any(): print('nothing to copy for',k); continue
    ft=np.hstack([pos,nor*(.012 if k==HAIR else .035),prt[:,None]*(.6 if k==GREY else .1)]); st=max(1,g_.sum()//60000); d,i=cKDTree(ft[g_][::st]).query(ft[q],k=32,workers=4); src=col[g_][::st]; ww=1/(d+.004)**2; c=(src[i]*ww[...,None]).sum(1)/ww.sum(1)[:,None]
    if k==RED: c=c*.5+np.median(col[g_],0)*.45
    if k==HAIR:   # shade the locks from the shape: tips light, gaps between them darker
        tr=cKDTree(V2[P2==main]); nb=tr.query_ball_point(fc,.02); hgt=np.array([((fc[j]-V2[P2==main][n_].mean(0))*fn2[j]).sum() if len(n_) else 0 for j,n_ in enumerate(nb)]) if False else None
        base=np.median(col[g_],0); sh=.93+.13*np.clip(nor[q][:,1],-1,1); c=c*.45+base*.55*sh[:,None]
    col[q]=c
if who=='rae':
    q=prt==BP; g_=col[good&(T_==GREY)&(prt!=main)&(va>60)]; base=np.median(g_,0); t=np.hypot(x[q]-.02,y[q]-.292); an_=np.arctan2(y[q]-.292,x[q]-.02); e_=np.abs(z[q]-(.006+(BAND-.006)*np.clip(np.sin(an_),0,1)**.8))/.0105; col[q]=base*(.44+.42*((e_>.7)&(e_<1.03)&(t>0))+.1*np.clip(nor[q][:,1],0,1))[:,None]
# where the picture only just sees the hair, ease into the filled colour, so there's no line between the two
q=good&(T_==HAIR)&(wt<.7); g_=good&(T_==HAIR)&(wt>.7); d,i=cKDTree(pos[g_][::3]).query(pos[q],k=48,workers=4); c=col[g_][::3][i].mean(1); m=np.clip((.7-wt[q])/.6,0,1)[:,None]*.75; col[q]=col[q]*(1-m)+c*m
mix=np.clip((wt-.09)/.25,0,1)[:,None]; tex=np.zeros((T,T,3),np.float32); tex[ok]=np.clip(col,0,255)
hole=(~ok).astype(np.uint8); d2,ix=cv2.distanceTransformWithLabels(hole,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)[:2]; lut=np.zeros((ix.max()+1,3),np.float32); lut[ix[ok]]=tex[ok]; tex=lut[ix]
# the greys: cooler and a bit lighter, or they go brown under the street lamps
hs=cv2.cvtColor(tex.astype(np.uint8),cv2.COLOR_BGR2HSV).astype(np.float32); grey=np.clip((85-hs[...,1])/35,0,1)*np.clip((175-hs[...,2])/50,0,1); grey=cv2.GaussianBlur(grey,(0,0),1)[...,None]; L=tex.mean(2,keepdims=True); cool=(L*1.12+9)*np.array([1.17,1.0,.95],np.float32); tex=np.clip(tex*(1-grey)+cool*grey,0,255)
cv2.imwrite(S+who+'-tex.png',tex.astype(np.uint8)); np.savez(S+who+'-baked.npz',V=V2,N=N2,F=F2,uv=uv,part=P2); 
m=trimesh.Trimesh(V2,F2,vertex_normals=N2,process=False,visual=trimesh.visual.TextureVisuals(uv=np.stack([uv[:,0],1-uv[:,1]],-1),material=trimesh.visual.material.PBRMaterial(baseColorTexture=__import__('PIL.Image').Image.open(S+who+'-tex.png')))); m.export(S+who+'-col.glb'); print(round(time.time()-t0,1),'s')
