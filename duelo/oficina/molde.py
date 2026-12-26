# Escultura dos corpos por campos de distância. Frente = +z, lado direito do boneco = +x (vira na exportação)
import numpy as np, sys, json, time
from skimage.measure import marching_cubes
import fast_simplification as fs
F=np.float32
def A(*v): return np.array(v,F)
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def eli(p,c,r,rot=None):
    q=p-A(*c)
    if rot is not None: q=q@rot
    r=A(*r); k0=np.linalg.norm(q/r,axis=-1); k1=np.linalg.norm(q/(r*r),axis=-1)
    return k0*(k0-1)/np.maximum(k1,1e-6)
def rc(p,a,b,r1,r2): # cápsula com dois raios
    a=A(*a);b=A(*b);ba=b-a;pa=p-a;t=np.clip((pa@ba)/(ba@ba),0,1)
    return np.linalg.norm(pa-t[...,None]*ba,axis=-1)-(r1+(r2-r1)*t)
def Rz(a): c,s=np.cos(a),np.sin(a); return np.array([[c,-s,0],[s,c,0],[0,0,1]],F)
def Rx(a): c,s=np.cos(a),np.sin(a); return np.array([[1,0,0],[0,c,-s],[0,s,c]],F)
def Ry(a): c,s=np.cos(a),np.sin(a); return np.array([[c,0,s],[0,1,0],[-s,0,c]],F)
ANG=np.radians(42)
M=dict(nome='m',alt=1.0,ombro=.182,quadril=.094,cab=1.10)
W=dict(nome='f',alt=1.0,ombro=.152,quadril=.092,cab=1.12)
def juntas(S):
    m=S['nome']=='m'; sh=A(S['ombro'],1.435 if m else 1.415,-.01); d=A(np.sin(ANG),-np.cos(ANG),0)
    el=sh+d*(.285 if m else .265); wr=el+A(np.sin(ANG-.06),-np.cos(ANG-.06),.045)*(.25 if m else .235)
    return dict(sh=sh,el=el,wr=wr,hip=A(S['quadril'],.93,0),kn=A(.098 if m else .088,.505,.012),an=A(.098 if m else .085,.09,-.02),neck=A(0,1.485 if m else 1.465,-.022),head=A(0,1.655 if m else 1.63,.005))
def sx(p): q=p.copy(); q[...,0]=np.abs(q[...,0]); return q
def tronco(p,S,folga=0):
    q=sx(p); m=S['nome']=='m'; J=juntas(S)
    if m:
        d=eli(q,(0,1.275,-.012),(.150,.20,.105)); d=smin(d,eli(q,(.062,1.10,.004),(.075,.17,.082)),.06)
        d=smin(d,eli(q,(.105,1.25,-.03),(.062,.15,.075)),.05)               # dorsais
        d=smin(d,eli(q,(.072,1.325,.066),(.080,.062,.042),Rz(.18)),.028)     # peitoral
        d=smin(d,eli(q,(0,.955,-.004),(.150,.105,.100)),.06)
        d=smin(d,eli(q,(.068,.925,-.055),(.082,.088,.068)),.04)
        d=smin(d,rc(q,(.02,1.50,-.035),(.165,1.445,-.02),.052,.040),.045)    # trapézio
        if not folga:
            for y in(1.17,1.11,1.05): d=smin(d,eli(q,(.032,y,.074),(.030,.027,.018)),.014)
            d=smax(d,-rc(q,(0,1.36,.128),(0,1.02,.103),.004,.004),.018)
    else:
        d=eli(q,(0,1.285,-.010),(.122,.175,.090)); d=smin(d,eli(q,(0,1.115,.0),(.098,.15,.073)),.06)
        b=eli(q,(.060,1.292,.066),(.060,.062,.052),Rx(-.15)); d=smin(d,b,.030 if not folga else .055)
        d=smin(d,eli(q,(0,.960,-.004),(.150,.108,.100)),.075)
        d=smin(d,eli(q,(.070,.925,-.056),(.086,.092,.072)),.045)
        d=smin(d,rc(q,(.018,1.475,-.03),(.140,1.425,-.015),.040,.031),.040)
    return d
def perna(q,S):
    m=S['nome']=='m'; J=juntas(S); h,k,a=J['hip'],J['kn'],J['an']
    if m:
        d=rc(q,h,k,.083,.052); d=smin(d,eli(q,(.108,.74,.028),(.062,.17,.058)),.04); d=smin(d,eli(q,(.09,.56,.03),(.045,.06,.036)),.03)
        c=rc(q,k,a,.048,.034); c=smin(c,eli(q,(.102,.375,-.034),(.047,.115,.048)),.035); c=smin(c,eli(q,(.098,.505,.036),(.032,.036,.024)),.02)
    else:
        d=rc(q,h,k,.086,.047); d=smin(d,eli(q,(.100,.80,.012),(.070,.17,.068)),.05)
        c=rc(q,k,a,.043,.029); c=smin(c,eli(q,(.090,.385,-.028),(.041,.115,.042)),.035); c=smin(c,eli(q,(.088,.505,.030),(.028,.034,.022)),.02)
    d=smin(d,c,.03); f=rc(q,a,(a[0]+.012,.035,.125),.034 if m else .029,.026 if m else .022)
    return smin(d,f,.03)
def braco(q,S,folga=0):
    m=S['nome']=='m'; J=juntas(S); s,e,w=J['sh'],J['el'],J['wr']; ax=(e-s)/np.linalg.norm(e-s); fx=(w-e)/np.linalg.norm(w-e)
    if m:
        d=rc(q,s,e,.050,.037); d=smin(d,eli(q,s+A(.008,-.018,0),(.060,.068,.060),Rz(ANG)),.03)
        d=smin(d,eli(q,s+ax*.165+A(0,0,.018),(.036,.072,.034),Rz(ANG)),.025); d=smin(d,eli(q,s+ax*.15+A(0,0,-.022),(.034,.08,.032),Rz(ANG)),.025)
        f=rc(q,e,w,.038,.0255); f=smin(f,eli(q,e+fx*.075+A(.006,0,.004),(.041,.080,.040),Rz(ANG)),.03)
    else:
        d=rc(q,s,e,.040,.030); d=smin(d,eli(q,s+A(.002,-.014,0),(.045,.055,.045),Rz(ANG)),.03)
        f=rc(q,e,w,.030,.0205); f=smin(f,eli(q,e+fx*.07,(.032,.075,.031),Rz(ANG)),.03)
    return smin(d,f,.02)
# ------- mão: eixo dos dedos u, polegar t (frente), palma n (para dentro)
def base_mao(S):
    J=juntas(S); u=(J['wr']-J['el']);u/=np.linalg.norm(u); t=A(0,0,1)-u*u[2]; t/=np.linalg.norm(t); n=np.cross(u,t); n*= -np.sign(n[0]); return J['wr'],u,t,n
def dedos(S):
    k=1.06 if S['nome']=='m' else .95; g=1.0 if S['nome']=='m' else .84; o,u,t,n=base_mao(S); P=lambda a,b,c:o+(u*a+t*b+n*c)*k
    D=[]
    for i,(b,a,L) in enumerate([(.0325,.098,(.043,.026,.021)),(.0105,.103,(.047,.030,.022)),(-.0110,.099,(.043,.028,.022)),(-.0310,.090,(.034,.021,.019))]):
        esp=(.07,.015,-.04,-.10)[i]; pts=[P(a,b,-.002)]; x,y,z=a,b,-.002; cur=.10
        for l in L: x+=l*np.cos(cur); y+=l*esp; z+=l*np.sin(cur); pts.append(P(x,y,z)); cur+=.10
        r=[.0098,.0086,.0078,.0068] if i<3 else [.0084,.0074,.0068,.0060]; D.append((pts,[v*g*k for v in r]))
    pts=[P(.022,.028,.008),P(.060,.052,.020),P(.092,.066,.026),P(.119,.074,.029)]; D.append((pts,[v*g*k for v in(.0165,.0118,.0102,.0084)]))
    return D,P,k,g
def mao(p,S):
    D,P,k,g=dedos(S); o,u,t,n=base_mao(S); B=np.stack([u,t,n],1).astype(F); e=lambda a,b,c,r:eli(p,P(a,b,c),[v*k for v in r],B)
    d=rc(p,o-u*.05,o+u*.012,.0275*g*k if S['nome']=='m' else .0205,.0245*g*k if S['nome']=='m' else .0195)
    d=smin(d,e(.055,.002,0,(.050,.041*g,.0145*g)),.018); d=smin(d,e(.040,-.025,.007,(.036,.015*g,.0135*g)),.012); d=smin(d,e(.048,.026,.010,(.034,.015*g,.0150*g)),.012)
    for b,a in((.0325,.093),(.0105,.098),(-.011,.094),(-.031,.085)): d=smin(d,rc(p,P(.045,b*.75,-.002),P(a,b,-.002),.0110*g*k,.0110*g*k),.010)
    for i,(pts,r) in enumerate(D):
        f=rc(p,pts[0],pts[1],r[0],r[1])
        for j in(1,2): f=smin(f,rc(p,pts[j],pts[j+1],r[j],r[j+1]),.0022)
        for j in(1,2): f=smin(f,np.linalg.norm(p-pts[j],axis=-1)-r[j]*1.07,.003)
        d=smin(d,f,.0055 if i<4 else .012)
        a,b=pts[2],pts[3]; ax=(b-a)/np.linalg.norm(b-a); nn=-n if i<4 else (t*.55-n*.83); nn=nn-ax*(nn@ax); nn/=np.linalg.norm(nn); Bn=np.stack([ax,np.cross(nn,ax),nn],1).astype(F) # unha
        d=smin(d,eli(p,b+nn*r[3]*.62-ax*.001,(.0072*k,.0052*g*k,.0030*k),Bn),.0012)
    return d
# ------- cabeça (coordenadas próprias; y=0 na linha dos olhos)
def cabeca(p,S):
    q=sx(p); m=S['nome']=='m'; E=S['olho']
    d=eli(q,(0,.030,-.014),(.0765,.087,.096)); d=smin(d,eli(q,(0,-.028,.026),(.060,.080,.060) if m else (.057,.076,.059)),.035)
    if m: d=smin(d,rc(q,(.053,-.052,.0),(.014,-.101,.066),.0185,.0165),.022); d=smin(d,eli(q,(0,-.078,.034),(.044,.030,.044)),.02); d=smin(d,eli(q,(0,-.101,.074),(.023,.0155,.0145)),.014)
    else: d=smin(d,rc(q,(.047,-.050,.004),(.009,-.096,.064),.0160,.0145),.024); d=smin(d,eli(q,(0,-.074,.034),(.038,.028,.042)),.02); d=smin(d,eli(q,(0,-.0965,.0725),(.0145,.0135,.0125)),.014)
    d=smin(d,eli(q,(.046,-.024,.054),(.021,.017,.020) if m else (.023,.019,.021)),.018)   # maçãs
    d=smin(d,rc(q,(.010,.0205,.0800),(.048,.0235,.0600),.0105 if m else .0070,.0085 if m else .0060),.014) # sobrancelha
    d=smax(d,-eli(q,(.0325,-.001,.0925),(.0215,.0145,.0165)),.016)                         # órbita
    # nariz
    if m: n=rc(q,(0,.012,.0815),(0,-.026,.1035),.0072,.0084); n=smin(n,eli(q,(0,-.0335,.1040),(.0112,.0098,.0108)),.007); n=smin(n,eli(q,(.0118,-.0370,.0945),(.0074,.0070,.0095)),.0055)
    else: n=rc(q,(0,.008,.0800),(0,-.026,.0990),.0056,.0062); n=smin(n,eli(q,(0,-.0318,.1005),(.0088,.0080,.0088)),.006); n=smin(n,eli(q,(.0092,-.0348,.0925),(.0060,.0058,.0080)),.005)
    d=smin(d,n,.0105); d=smax(d,-eli(q,(.0058 if m else .0046,-.0425 if m else -.0392,.0985 if m else .0955),(.0036,.0034,.0052)),.003)
    # boca
    y=-.0655; d=smin(d,eli(q,(0,y+.002,.0700),(.030,.023,.0215)),.014); c=.0245 if m else .0215
    lu,ll=(.0044,.0056) if m else (.0056,.0068)
    up=smin(rc(q,(.0045,y+.0052,.0915),(c,y+.0022,.0800),lu,.0022),eli(q,(0,y+.0045,.0925),(.006,lu*.9,.004)),.004)
    lo=rc(q,(0,y-.0060,.0890),(c*.88,y+.0004,.0800),ll,.0022); d=smin(d,up,.0035); d=smin(d,lo,.0035)
    d=smax(d,-rc(q,(0,y,.0975),(c+.0015,y+.0024,.0835),.0011,.0009),.0022); d=smax(d,-eli(q,(0,y-.0175,.0930),(.012,.004,.004)),.007)
    # olhos: pálpebra e abertura amendoada
    o=A(*E['c']); re=E['r']; d=smin(d,np.linalg.norm(q-o,axis=-1)-(re+.0024),.006)
    x=q[...,0]-o[0]; yy=q[...,1]-o[1]-x*E['inc']; w=E['w']
    def arc(h,sg): R=(w*w+h*h)/(2*h); return np.hypot(x,yy*sg+(R-h))-R
    ab=np.maximum(np.maximum(arc(E['u'],1),arc(E['b'],-1)),o[2]+.004-q[...,2]); d=smax(d,-ab,.0014); d=np.maximum(d,-(np.linalg.norm(q-o,axis=-1)-re-.0002))
    # orelhas
    R=Ry(-.42)@Rx(-.12); eo=eli(q,(.0785,-.006,-.018),(.0062,.0315,.0195),R); eo=smax(eo,-eli(q,(.0850,-.002,-.0135),(.0062,.0215,.0115),R),.004); eo=smin(eo,eli(q,(.0745,-.031,-.0100),(.0055,.0090,.0080)),.006); eo=smin(eo,eli(q,(.0785,-.008,-.004),(.0045,.0065,.0035)),.004)
    return smin(d,eo,.005)
M['olho']=dict(c=(.0325,-.0015,.0660),r=.0158,w=.0158,u=.0070,b=.0062,inc=.06)
W['olho']=dict(c=(.0325,-.0015,.0645),r=.0172,w=.0170,u=.0094,b=.0068,inc=.14)
def cab_mundo(p,S): J=juntas(S); k=S['cab']; return cabeca((p-J['head'])/k,S)*k
def pescoco(q,S):
    m=S['nome']=='m'; J=juntas(S); h=J['head']; d=rc(q,(0,1.455,-.022),(0,h[1]-.075,-.012),.060 if m else .046,.055 if m else .0425)
    if m: d=smin(d,eli(q,(0,h[1]-.125,.036),(.010,.013,.010)),.014)
    return smin(d,rc(q,(.022,1.455 if m else 1.44,.045),(.050,h[1]-.055,-.02),.010,.013),.022)
def corpo(p,S):
    q=sx(p); d=smin(tronco(p,S),pescoco(q,S),.035); d=smin(d,braco(q,S),.035)
    l=perna(q,S); d=smin(d,l,.035); d=np.where((p[...,1]<.86),np.maximum(d,-(np.abs(p[...,0])-.0035)),d) if 0 else d
    return d
def tudo_cab(p,S): # cabeça + pescoço, mesma forma que o corpo no encontro
    q=sx(p); return smin(cab_mundo(p,S),smin(smin(tronco(p,S),pescoco(q,S),.035),braco(q,S),.035),.022)
def malha(f,lo,hi,h,alvo,corte=None):
    lo=A(*lo);hi=A(*hi);n=np.ceil((hi-lo)/h).astype(int)+1; X=[lo[i]+h*np.arange(n[i],dtype=F) for i in range(3)]
    V=np.empty(n,F)
    for i in range(0,n[0],24): g=np.stack(np.meshgrid(X[0][i:i+24],X[1],X[2],indexing='ij'),-1); V[i:i+24]=f(g)
    v,t,_,_=marching_cubes(V,0,spacing=(h,h,h)); v=(v+lo).astype(F)
    for _ in range(2): # encosta na superfície de verdade
        N=grad(f,v,h*.25); v=v-N*f(v)[:,None]
    if corte is not None: # joga fora o que fica fora da região
        k=corte(v); t=t[k[t].all(1)]; u=np.unique(t); mp=np.full(len(v),-1); mp[u]=np.arange(len(u)); v=v[u]; t=mp[t]
    if len(t)>alvo: v,t=fs.simplify(v.astype(F),t.astype(np.int32),1-alvo/len(t),agg=2)
    v=v.astype(F); N=grad(f,v,.0006); 
    fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]); 
    if (np.einsum('ij,ij->i',fn,N[t].mean(1))<0).mean()>.5: t=t[:,::-1]
    return v,N,t
def grad(f,v,e):
    g=np.stack([f(v+A(*(e*np.eye(3)[i])))-f(v-A(*(e*np.eye(3)[i]))) for i in range(3)],-1); return (g/np.maximum(np.linalg.norm(g,axis=1,keepdims=True),1e-9)).astype(F)
