import numpy as np, json, os, base64
D='/home/user/makehumancommunity/makehuman/makehuman/data/'
def obj(p):
    V=[];T=[];F=[];FT=[];G=[];g=''
    for l in open(p):
        s=l.split()
        if not s: continue
        if s[0]=='v':V.append([float(x) for x in s[1:4]])
        elif s[0]=='vt':T.append([float(x) for x in s[1:3]])
        elif s[0]=='g':g=s[1]
        elif s[0]=='f':
            a=[x.split('/') for x in s[1:]];F.append([int(x[0])-1 for x in a]);FT.append([int(x[1])-1 for x in a]);G.append(g)
    return np.array(V),np.array(T),F,FT,G
V0,T0,F0,FT0,G0=obj(D+'3dobjs/base.obj')
def alvo(n):
    o=np.zeros_like(V0)
    for l in open(D+'targets/'+n+'.target'):
        s=l.split()
        if len(s)==4 and s[0][0]!='#':o[int(s[0])]=[float(x) for x in s[1:]]
    return o
def monta(mix):
    v=V0.copy()
    for n,w in mix.items():
        if w:v+=alvo(n)*w
    return v
def par(n,w): return {n%'l':w,n%'r':w}
def macro(g,mus,peso=0,prop=.6,racas=(('caucasian',.5),('african',.25),('asian',.25))):
    m={};P=lambda M,W:f'{g}-young-{M}-{W}'
    for r,w in racas:m[f'macrodetails/{r}-{g}-young']=w
    for M,w in(('averagemuscle',1-mus),('maxmuscle',mus)):
        for W,k in(('averageweight',1-abs(peso)),('minweight' if peso<0 else 'maxweight',abs(peso))):
            if w*k:
                m['macrodetails/universal-'+P(M,W)]=w*k;m['macrodetails/proportions/'+P(M,W)+'-idealproportions']=w*k*prop
    return m
def roupa(p,v):  # encaixa uma peça .mhclo no corpo
    on=False;R=[];S={}
    for l in open(p):
        s=l.split()
        if not s or s[0][0]=='#':continue
        if s[0] in('x_scale','y_scale','z_scale'):S[s[0][0]]=(int(s[1]),int(s[2]),float(s[3]))
        elif s[0]=='verts':on=True
        elif on:
            try:R.append([float(x) for x in s])
            except ValueError:on=False
    sc=[abs(v[S[k][0],i]-v[S[k][1],i])/S[k][2] for i,k in enumerate('xyz')]
    o=[]
    for r in R:
        if len(r)==1:o.append(v[int(r[0])])
        else:o.append(sum(v[int(r[i])]*r[3+i] for i in range(3))+np.array(r[6:9])*sc)
    return np.array(o)
def junta(v,nome,sk=json.load(open(D+'rigs/default.mhskel'))): return v[sk['joints'][nome]].mean(0)
def tri(F):
    return [(f[0],f[i],f[i+1]) for f in F for i in range(1,len(f)-1)]
def normais(v,t):
    n=np.zeros_like(v);f=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])
    for i in range(3):np.add.at(n,t[:,i],f)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
def solda(v,F,T,FT,N=None): # vértices únicos por (posição,uv)
    t=np.array(tri(F));tt=np.array(tri(FT));n=normais(v,t) if N is None else N
    k=np.stack([t.ravel(),tt.ravel()],1);u,i=np.unique(k,axis=0,return_inverse=True)
    return v[u[:,0]],n[u[:,0]],T[u[:,1]],i.reshape(-1,3),u[:,0]
B=lambda a,t:base64.b64encode(np.asarray(a,t).tobytes()).decode()
def peca(v,n,uv,i,**k):return dict(p=B(v,'f4'),n=B(n,'f4'),uv=B(uv,'f4'),i=B(i,'u4'),**k)
