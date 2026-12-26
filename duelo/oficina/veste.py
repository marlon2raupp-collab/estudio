import sys;sys.path.insert(0,'.')
from mh import *
from scipy.spatial import cKDTree
import trimesh, molde
rng=np.random.default_rng(7)
SK=json.load(open(D+'rigs/default.mhskel'));PW=json.load(open(D+'rigs/default_weights.mhw'))['weights'];BN=list(SK['bones'])
WW=np.zeros((len(V0),len(BN)),np.float32)
for j,b in enumerate(BN):
    if b in PW and PW[b]:a=np.array(PW[b]);WW[a[:,0].astype(int),j]=a[:,1]
WW/=np.maximum(WW.sum(1,keepdims=True),1e-6)
def grupo(*p):return WW[:,[i for i,b in enumerate(BN) if b.startswith(p)]].sum(1)
def mask(*ns):
    m=np.max([np.linalg.norm(alvo(n),axis=1) for n in ns],0);return np.clip(m/np.percentile(m[m>1e-4],85),0,1)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
un=lambda a:a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-9)
def ruido(p,f,s=0):
    p=p*f+s;return (np.sin(p[:,0]*1.7+np.sin(p[:,1]*2.1+1))+np.sin(p[:,1]*1.9+np.sin(p[:,2]*1.6+4))+np.sin(p[:,2]*2.3+np.sin(p[:,0]*1.4+2)))/3
BF=[k for k,g in enumerate(G0) if g=='body'];BT=np.array(tri([F0[k] for k in BF]));BTT=np.array(tri([FT0[k] for k in BF]))
def corta(v,at,t,f): # recorta a malha onde f<0, bainha reta
    v=list(v);A_=list(at);f=list(f);nt=[];c={}
    def m(a,b):
        k=(min(a,b),max(a,b))
        if k not in c:
            r=f[a]/(f[a]-f[b]);v.append(v[a]+(v[b]-v[a])*r);A_.append(A_[a]+(A_[b]-A_[a])*r);f.append(0);c[k]=len(v)-1
        return c[k]
    for q in t:
        p=[i for i in q if f[i]>=0]
        if len(p)==3:nt.append(q)
        elif p:
            pol=[]
            for i in range(3):
                a,b=q[i],q[(i+1)%3]
                if f[a]>=0:pol.append(a)
                if(f[a]>=0)!=(f[b]>=0):pol.append(m(a,b))
            nt+=[(pol[0],pol[i],pol[i+1]) for i in range(1,len(pol)-1)]
    v=np.array(v);A_=np.array(A_);nt=np.array(nt);nt=nt[(nt[:,0]!=nt[:,1])&(nt[:,1]!=nt[:,2])&(nt[:,0]!=nt[:,2])]
    u,i=np.unique(nt,return_inverse=True);return v[u],A_[u],i.reshape(-1,3)
def racha(v,at,t,lab,f,bit): # abre a malha na linha f=0 (cor muda reta) sem tirar nada
    pos=corta_ids(v,at,t,f);v,at,tn,orig,lado=pos;return v,at,tn,lab[orig]|(lado*bit)
def corta_ids(v,at,t,f):
    v=list(v);A_=list(at);f=list(np.where(np.abs(f)<1e-5,1e-5,f));nt=[];og=[];ld=[];c={}
    def m(a,b):
        k=(min(a,b),max(a,b))
        if k not in c:
            r=f[a]/(f[a]-f[b]);v.append(v[a]+(v[b]-v[a])*r);A_.append(A_[a]+(A_[b]-A_[a])*r);f.append(0);c[k]=len(v)-1
        return c[k]
    for j,q in enumerate(t):
        s=[f[i]>=0 for i in q]
        if all(s) or not any(s):nt.append(tuple(q));og.append(j);ld.append(int(s[0]));continue
        for S in(True,False):
            pol=[]
            for i in range(3):
                a,b=q[i],q[(i+1)%3]
                if s[i]==S:pol.append(a)
                if s[i]!=s[(i+1)%3]:pol.append(m(a,b))
            for i in range(1,len(pol)-1):nt.append((pol[0],pol[i],pol[i+1]));og.append(j);ld.append(int(S))
    return np.array(v),np.array(A_),np.array(nt),np.array(og),np.array(ld)
def borda(t):
    e=np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]);s=set(map(tuple,e));return np.array([x for x in map(tuple,e) if (x[1],x[0]) not in s])
def alisa(v,t,n,lam=.5,fixa=None):
    from scipy.sparse import coo_matrix
    e=np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]);e=np.concatenate([e,e[:,::-1]]);N=len(v);L=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(N,N)).tocsr();L.data[:]=1
    b=borda(t);bs=set(b.ravel())
    if len(b): # na borda, só alisa ao longo dela
        L=L.tolil()
        for i in bs:L.rows[i]=[];L.data[i]=[]
        for a,c in b:L[a,c]=1;L[c,a]=1
        L=L.tocsr()
    d=np.asarray(L.sum(1)).ravel();d[d==0]=1
    for _ in range(n):
        x=L@v/d[:,None];v=v+(x-v)*lam
    return v
class Gente:
    def __init__(s,g,mix):
        s.g=g;s.v=v=monta(mix);s.n=normais(v,BT);s.chao=v[np.unique(BT)][:,1].min();s.J=lambda b,e='head':junta(v,f'{b}____{e}')
        s.bv=np.unique(BT);s.kd=cKDTree(v[s.bv]);s.ps=[]
        a,b,c=s.J('upperarm01.L'),s.J('lowerarm01.L'),s.J('wrist.L');s.brac=grupo('upperarm','lowerarm','wrist','metacarpal','finger','shoulder01')
        q=v.copy();q[:,0]=np.abs(q[:,0]);u=(b-a);k=(q-a)@u/(u@u);w=(c-b);k2=(q-b)@w/(w@w)
        s.arm=np.where(k2>0,1+np.maximum(k2,0),np.minimum(k,1));s.arm=np.where(s.brac>.45,s.arm,-1.)
        s.olho=(v[[k for f,g_ in zip(F0,G0) if g_=='helper-l-eye' for k in f]].mean(0));s.cab=s.J('head')
        s.liso=v.copy();tr=(grupo('spine','breast','pelvis','upperleg01','clavicle','shoulder01','root')>.5);r=alisa(v,BT,14,.5);hy=s.J('upperleg01.L')[1];r=v+(r-v)*(ss(hy-.1,hy+1.5,v[:,1])*(1-ss(.3,.7,s.brac)))[:,None];b=grupo('breast');r2=alisa(r,BT,16,.5);b=ss(.05,.6,b)[:,None];r=r+(r2-r)*b;
        for sg in(1,-1): # peito liso: tecido não marca o corpo
            c=(r[:,0]*sg>.35)&(r[:,0]*sg<1.4)&(s.brac<.3)&(r[:,1]>s.J('spine03')[1])&(r[:,1]<s.J('neck01')[1]-.6);i=np.where(c)[0];dd=cKDTree(v[i]).query(v[i],7)[0][:,-1];w=np.argsort(dd)[:12];o=np.median(r[i[w]],0);print('bico',o.round(2),dd[w].max().round(3),np.median(dd).round(3));mk=np.exp(-(np.linalg.norm(r-o,axis=1)/.62)**4)[:,None]
            q=r.copy();x=BT[(mk[BT,0]>.004).any(1)];from scipy.sparse import coo_matrix
            e=np.concatenate([x[:,[0,1]],x[:,[1,2]],x[:,[2,0]]]);e=np.concatenate([e,e[:,::-1]]);L=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(len(r),len(r))).tocsr();L.data[:]=1;dg=np.asarray(L.sum(1)).ravel();dg[dg==0]=1
            for _ in range(500):q=q+(L@q/dg[:,None]-q)*mk*.6*(np.asarray(L.sum(1)).ravel()>0)[:,None]
            r=q
        s.liso=r;s.nl=normais(r,BT)
    def pesos(s,p,nn=None):
        d,i=s.kd.query(p,4);w=1/np.maximum(d,1e-4)**2;w/=w.sum(1,keepdims=True);return (WW[s.bv[i]]*w[...,None]).sum(1)
    def concha(s,campo,off,liso,min_,cor,sub=1,dobra=None,aba=.07,linhas=()):
        at=np.concatenate([s.nl,s.liso,s.arm[:,None],np.broadcast_to(np.asarray(off,float).reshape(-1,1),(len(s.v),1)),WW],1)
        v,at,t=corta(s.liso,at,BT,campo);lab=np.zeros(len(t),int)
        n=un(at[:,:3]);v0=v;o=at[:,7:8];v=v+n*o
        v=alisa(v,t,liso)
        for _ in range(3): # tecido nunca entra no corpo
            d=((v-v0)*n).sum(1);v=v+n*np.maximum(0,min_-d)[:,None];v=alisa(v,t,2)
        d=((v-v0)*n).sum(1);v=v+n*np.maximum(0,min_*.8-d)[:,None]
        A_=at[:,6:7];W=at[:,8:8+len(BN)]
        for _ in range(sub):
            x=np.concatenate([v,A_,W],1);e=np.sort(np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]),1);ue,ie=np.unique(e,axis=0,return_inverse=True)
            m=x[ue].mean(1);N=len(x);x=np.concatenate([x,m]);k=len(t);a,b,c=ie[:k]+N,ie[k:2*k]+N,ie[2*k:]+N
            t=np.concatenate([np.stack(q,1) for q in((t[:,0],a,c),(a,t[:,1],b),(c,b,t[:,2]),(a,b,c))]);lab=np.tile(lab,4);v=alisa(x[:,:3],t,2,.4);A_=x[:,3:4];W=x[:,4:]
        n=normais(v,t);A_=A_[:,0]
        if dobra is not None:v=v+n*dobra(v,A_)[:,None];n=normais(v,t)
        for q,l in enumerate(linhas):
            x=np.concatenate([A_[:,None],W],1);v,x,t,lab=racha(v,x,t,lab,l(v,A_),1<<q);A_,W=x[:,0],x[:,1:]
        n=normais(v,t);C=cor(v,A_,0);vb={}
        for a_,q in zip(t,lab):
            if q:
                for i in a_:vb[int(i)]=max(vb.get(int(i),0),int(q))
        for q in set(vb.values()):i=np.array([k for k,w in vb.items() if w==q]);C[i]=cor(v[i],A_[i],q)
        C0=C # aba: a borda dobra para dentro e dá espessura
        b=borda(t);u,i=np.unique(b,return_inverse=True);i=i.reshape(-1,2);N=len(v);v=np.concatenate([v,v[u]-n[u]*aba*.5+un(n[u])*0,v[u]-n[u]*aba]);W=np.concatenate([W,W[u],W[u]]);C=np.concatenate([C,C[u]*.9,C[u]*.6]);k=len(u)
        t=np.concatenate([t]+[np.stack(q,1) for q in((b[:,1],b[:,0],N+i[:,0]),(b[:,1],N+i[:,0],N+i[:,1]),(N+i[:,1],N+i[:,0],N+k+i[:,0]),(N+i[:,1],N+k+i[:,0],N+k+i[:,1]))])
        lab=np.concatenate([lab,np.full(len(t)-len(lab),63)]);vt={}
        for a_,q in zip(t[:len(lab)],lab):
            if q:
                for i in a_:vt.setdefault(int(i),q)
        k0=len(np.unique(lab));n=normais(v,t);k=t.ravel()*64+np.repeat(lab,3);u,i=np.unique(k,return_inverse=True);io=u//64;lb=u%64;A2=np.concatenate([A_,np.full(len(v)-len(A_),-1.)]) if len(A_)<len(v) else A_
        C2=C[io].copy()
        for q in np.unique(lb):
            if q<63:
                m=lb==q;C2[m]=cor(v[io[m]],A2[io[m]],int(q))
        ab=(io>=N)&(lb==0) # a dobra de dentro pega a cor do lado de fora
        C2[ab]*=1.0
        s.ps.append(dict(v=v[io],t=i.reshape(-1,3),W=W[io],cor=C2,t_='pano',n0=None,io=io,vw=v,tw=t));return v,t
    # ------- pose
    def pose(s,dirs,extra):
        M={}
        def go(b):
            if b in M:return M[b]
            p=SK['bones'][b]['parent'];P=go(p) if p else np.eye(4);R=np.eye(3);h=s.J(b)
            if b in dirs:
                d=un(s.J(b,'tail')-h);alvo_=un(P[:3,:3].T@np.array(dirs[b],float));ax=np.cross(d,alvo_);c=d@alvo_;K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);R=np.eye(3)+K+K@K/(1+c)
            if b in extra:
                ax,a=extra[b];ax=un(np.array(ax,float));K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);R=(np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K)@R
            L=np.eye(4);L[:3,:3]=R;L[:3,3]=h-R@h;M[b]=P@L;return M[b]
        s.M=np.stack([go(b) for b in BN]);return s.M
    def aplica(s,v,W):
        W=W/np.maximum(W.sum(1,keepdims=True),1e-6);T=np.einsum('ij,jkl->ikl',W,s.M);return np.einsum('ikl,il->ik',T[:,:3,:3],v)+T[:,:3,3]
