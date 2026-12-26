from veste import *
from PIL import Image
from scipy.ndimage import gaussian_filter
def raster(uv,tt,vals,S):
    out=np.zeros((S,S,vals.shape[-1]),np.float32);ok=np.zeros((S,S),bool);P=uv*[S,S];P[:,1]=S-P[:,1]
    for q,f in zip(tt,vals):
        X=P[q,0];Y=P[q,1];ar=(X[1]-X[0])*(Y[2]-Y[0])-(X[2]-X[0])*(Y[1]-Y[0])
        if abs(ar)<1e-9:continue
        x0,x1=max(0,int(X.min())-1),min(S-1,int(X.max())+1);y0,y1=max(0,int(Y.min())-1),min(S-1,int(Y.max())+1)
        gx,gy=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5);b=((gx-X[0])*(Y[2]-Y[0])-(X[2]-X[0])*(gy-Y[0]))/ar;c=((X[1]-X[0])*(gy-Y[0])-(gx-X[0])*(Y[1]-Y[0]))/ar;a=1-b-c
        k=(a>=-.35)&(b>=-.35)&(c>=-.35);k&=~ok[y0:y1+1,x0:x1+1]|((a>=0)&(b>=0)&(c>=0))
        out[y0:y1+1,x0:x1+1][k]=a[k][:,None]*f[0]+b[k][:,None]*f[1]+c[k][:,None]*f[2];ok[y0:y1+1,x0:x1+1]|=k
    return out,ok
LAB=np.maximum(mask('mouth/mouth-lowerlip-volume-incr'),mask('mouth/mouth-upperlip-volume-incr'));_o=mask('ears/l-ear-wing-incr','ears/r-ear-wing-incr','ears/l-ear-lobe-incr','ears/r-ear-lobe-incr','ears/l-ear-flap-incr','ears/r-ear-flap-incr','ears/l-ear-shape-pointed','ears/r-ear-shape-pointed')
OREL=np.clip(_o*3,0,1)
if __name__!='x':_i=np.where(OREL>.45)[0];_e=V0[[k for f,g_ in zip(F0,G0) if g_=='helper-l-eye' for k in f]].mean(0);print('orelha',len(_i),(V0[_i].min(0)-_e).round(2),(V0[_i].max(0)-_e).round(2))
def linha_cabelo(s): # >0 = onde nasce cabelo
    E=s.olho;p=s.v;x=np.abs(p[:,0]);y=p[:,1]-E[1];z=p[:,2]-E[2];m=s.g=='m'
    testa=y-((.76 if m else .74)+.05*ss(.25,.55,x));lado=(-.86-z)+ss(.0,.5,y)*.42
    f=np.maximum(np.minimum(testa,9),np.minimum(lado,.4));nuca=y+.55+ss(-1.2,-1.7,z)*.25;f=np.minimum(f,nuca*1.0+np.where(z>-.95,-.1,.0));f=np.where((grupo('head','temporalis','oculi')>.02)&(grupo('jaw')<.35),f,-1);return np.where(OREL>.45,-.5,f)
def pinta(s,pele,cabelo,S=2048):
    m=s.g=='m';E=s.olho;p=s.v;rel=p-E*[0,1,1];hl=linha_cabelo(s);s.hl=hl
    A_=np.concatenate([rel,LAB[:,None],hl[:,None],OREL[:,None]],1).astype(np.float32);cab=grupo('head','jaw','oris','orbicularis','levator','oculi','risorius','temporalis','special')>.3
    k=cab[BT].any(1);im,ok=raster(T0,BTT[k],A_[BT[k]],S);x,y,z,lab,hr,ore=[im[...,i] for i in range(6)];ax=np.abs(x);ex=E[0]
    C=np.ones((S,S,3))*np.array(pele);nz=np.random.default_rng(3).normal(size=(S,S));g=lambda a,r:gaussian_filter(a,r);n1=g(nz,1.2)*4;n2=g(nz,14)*45
    C*=(1+.018*n1+.022*n2)[...,None];mix=lambda a,c,C:C+(np.array(c)-C)*a[...,None]
    fr=ss(-1.05,-.62,z);blush=np.exp(-(((ax-.42)/.22)**2+((y+.48)/.17)**2))*fr;C=mix(blush*(.16 if m else .30),np.array(pele)*[1.03,.62,.58],C)
    nar=np.exp(-((ax/.17)**2+((y+.42)/.14)**2))*(z>.0);C=mix(nar*.16,np.array(pele)*[1.03,.64,.60],C);C=mix(np.clip(ore,0,1)*.18,np.array(pele)*[1,.6,.55],C)
    if m: # sombra de barba
        b=ss(-.62,-.80,y+.25*ss(.3,.62,ax))*ss(.30,.18,lab)*fr*ss(-1.55,-1.2,y);C=mix(b*(.26+.10*n1),(.30,.24,.22),C)
    l=ss(.25,.72,lab+.05*n1);C=mix(l*(.55 if m else .66),np.array(pele)*([.86,.55,.52] if m else [.82,.42,.43]),C)
    pal=np.exp(-(((ax-ex)/.24)**2+((y-.11)/.07)**2))*fr;C=mix(pal*(.18 if m else .42),np.array(pele)*[.62,.44,.42],C)
    # sobrancelha: fios
    t=(ax-ex)/.29;yb=(.235 if m else .275)+(.045 if m else .07)*(t+.15)-(.10 if m else .13)*np.maximum(t-.15,0)**1.6-.02;h=(.062 if m else .040)*np.clip(1.12-.62*np.maximum(t,0),0,1)*ss(-.72,-.45,t)*ss(1.12,.75,t)
    d=np.abs(y-yb)/np.maximum(h,1e-4);fi=1+.05*n1;br=ss(1.2,.35,d+.07*n1)*fr*(h>.004);C=mix(np.clip(br*fi*1.05,0,1)*(.86 if m else .74),np.array(cabelo)*.8,C)
    a=ss(-.03,.04,hr+.02*n1+.012*np.sin(x*70+n1*2));C=mix(a*.96,np.array(cabelo)*.62,C)
    C=np.clip(C,0,1);o=Image.fromarray((C*255).astype('uint8'));base=tuple(int(c*255) for c in pele);bg=Image.new('RGB',(S,S),base);bg.paste(o,(0,0),Image.fromarray((ok*255).astype('uint8')));return bg
