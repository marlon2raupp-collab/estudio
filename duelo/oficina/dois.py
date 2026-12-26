import sys;from rosto import *;from molde import eli,rc,smin,smax,Rx,Ry,Rz,malha,A
SR=lambda h:np.array([int(h[i:i+2],16)/255 for i in(0,2,4)])
LI=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def tenis(s,c1,c2,c3):
    pe=grupo('foot.L','toe')*(s.v[:,0]>0);q=s.v[pe>.5];y0=s.chao;an=s.J('foot.L');zc=q[:,2];L=zc.max()-zc.min();z0=zc.min();fr=q[zc>z0+L*.62];tr=q[zc<z0+L*.25];cf=(fr[:,0].min()+fr[:,0].max())/2;ct=(tr[:,0].min()+tr[:,0].max())/2;wf=(fr[:,0].max()-fr[:,0].min())/2+.05;wt=(tr[:,0].max()-tr[:,0].min())/2+.05
    ang=np.arctan2(cf-ct,L*.62);R=Ry(ang);k=(L+.16)/2.75
    def loc(p):return ((p-A(ct,y0,z0-.08))@R)/k
    w1,w2=wt/k,wf/k
    def out(q):
        P=lambda x,z,r:np.hypot(q[...,0]-x,q[...,2]-z)-r
        d=smin(P(0,w1+.02,w1),P(.0,2.0,w2*.97),.55);d=smin(d,P(-.06,2.75-w2*.80,w2*.80),.18);t=np.clip((q[...,2]-w1)/(1.75-w1),0,1);d=smin(d,np.abs(q[...,0])-(w1+(w2*.92-w1)*t)+10*np.maximum(0,np.maximum(w1-q[...,2],q[...,2]-1.9)),.12);return d
    top=lambda z:.98-.0*z-ss(.95,2.05,z)*.52-ss(2.05,2.75,z)*.10
    def f(p):
        q=loc(p);o=out(q);y=q[...,1];z=q[...,2]
        sola=smax(smax(o-.045,-y,.05),y-(.27+.05*ss(.9,.1,z)),.05)
        cima=smax(o+.03+.30*np.clip((y-.25)/np.maximum(top(z)-.2,.2),0,1)**2.0,y-top(z),.16);cima=smax(cima,-(y-.05),.02)
        d=np.minimum(sola,cima);bi=smax(np.abs(np.hypot(q[...,0],0*y)-0)-.14,-(z-.92),.03) # lingueta
        for i in range(5):
            zz=1.02+i*.20;yy=top(zz)+.045;d=smin(d,rc(q,(-.17,yy-.055,zz),(.17,yy-.055,zz+.03),.036,.036),.02)
        return d*k
    lo=np.array([q[:,0].min()-.4,y0-.1,z0-.4]);hi=np.array([q[:,0].max()+.4,y0+1.1*k+.1,q[:,2].max()+.4]);v,n,t=malha(f,lo,hi,.022,34000);q=loc(v);o=out(q);y=q[:,1];z=q[:,2]
    C=np.tile(LI(SR(c1)),(len(v),1));bra=LI(SR('f4f1ea'));tr=lambda m,c:C.__setitem__(slice(None),C+(c-C)*np.clip(m,0,1)[:,None])
    fx=z-.5*y;tr(ss(.03,.01,np.abs(np.abs(fx-1.02)-.12)-.03)*(y<.86)*(y>.33)*(np.abs(q[:,0])>.16),LI(SR(c2)));tr(ss(2.08,2.12,z+.4*np.abs(q[:,0])**2),LI(SR(c3)));tr(ss(.31,.29,y-.05*ss(.9,.1,z)),bra);
    ld=np.min([np.linalg.norm(np.stack([np.maximum(np.abs(q[:,0])-.17,0),y-(top(1.02+i*.2)-.01),z-(1.02+i*.2)-.015],1),axis=1) for i in range(5)],0);tr(ss(.052,.042,ld),bra);tr(ss(.05,.03,y),bra*.5)
    W=np.zeros((len(v),len(BN)));W[:,BN.index('foot.L')]=1
    s.ps.append(dict(v=v,t=t,W=W,cor=C,t_='pano',vw=v,tw=t,nn=n));e=v*[-1,1,1];W=W*0;W[:,BN.index('foot.R')]=1;s.ps.append(dict(v=e,t=t[:,::-1],W=W,cor=C,t_='pano',vw=e,tw=t[:,::-1],nn=n*[-1,1,1]))
def cabelo(s,cor,mechas):
    v=s.v;E=s.olho;k=(s.hl[BT]>-.02).all(1);sc=trimesh.Trimesh(v,BT[k],process=False);np.random.seed(5)
    cb=grupo('head','jaw','neck','temporalis','oculi','orbicularis','risorius','levator','oris')>.4;hd=trimesh.Trimesh(v,BT[(cb[BT].all(1))&(OREL[BT].max(1)<.12)],process=False);P,fi=trimesh.sample.sample_surface(hd,40000);Hn=hd.face_normals[fi]
    VV=[];TT=[];CC=[];UU=[];N=0;ob=[P];on=[Hn];nk=s.J('neck01');fem=s.g=='f'
    for q in s.ps:
        if q['v'][:,1].max()>s.cab[1]-3:ob.append(q['vw'][::2]);on.append(normais(q['vw'],q['tw'])[::2])
    ob.append(v[s.bv]);on.append(s.n[s.bv]);ob=np.concatenate(ob);on=np.concatenate(on);kb=cKDTree(ob)
    for raiz,dir0,L,larg,alto,gr,cache,h0 in mechas(s,sc):
        p=raiz.copy();u=un(dir0);n=18 if L>1.6 else 9;ds=L/n;pts=[p.copy()];fase=rng.uniform(0,6.28);ld_=np.sign(dir0[0]) or 1
        for j in range(n):
            t=(j+1)/n;_,i=kb.query(p,6);nn=un(on[i].mean(0));q0=ob[i].mean(0);h=h0+alto*np.sin(min(1,t*1.25)*np.pi*.62)
            u=un(u+np.array([0,-gr*ds,0]));r=p-E*[0,1,1]
            if fem:
                if r[1]<.62 and r[2]>-.62:u=un(u+np.array([ld_*(.8 if abs(r[0])<.86 else 0),-.2,-.35]))   # sai da frente do rosto
                if p[1]<nk[1]+.75:u=un(u+np.array([0,-.35,(.55 if p[2]>nk[2]+.12 and abs(p[0])>.75 else -.35)]))              # desce pela frente ou por trás do ombro
            dist=(p-q0)@nn
            if dist<h+.25:u=un(u-nn*(u@nn)*(.75 if dist<h else .25))
            p=p+u*ds;_,i=kb.query(p,6);nn=un(on[i].mean(0));q0=ob[i].mean(0);dist=(p-q0)@nn
            if dist<h:p=p+nn*(h-dist)*.85
            if fem:
                r=p-E*[0,1,1]
                if r[1]<.55 and r[2]>-.60:
                    lim=.80+.10*ss(.0,-1.2,r[1]);
                    if abs(r[0])<lim:p[0]+=(ld_*lim-r[0])*.6
            if cache:p=p+un(np.cross(u,nn))*np.sin(t*8+fase*.35)*cache*ds
            pts.append(p.copy())
        X=np.array(pts)
        for _ in range(2):X[1:-1]=(X[:-2]+2*X[1:-1]+X[2:])/4
        Tn=un(np.gradient(X,axis=0));_,i=kb.query(X,6);Nn=un(on[i].mean(1))
        for _ in range(4):Nn[1:-1]=un(Nn[:-2]+Nn[1:-1]+Nn[2:])
        Nn=un(Nn-Tn*(Nn*Tn).sum(1,keepdims=True));S_=np.cross(Tn,Nn);tt=np.linspace(0,1,len(X));w=larg*np.minimum(1,.6+tt*3)*np.sqrt(np.maximum(1-tt**(4 if fem else 2.6),0))+.003;cg=rng.normal(0,.10)
        sec=[(-1,-.10),(-.5,.22),(0,.32),(.5,.22),(1,-.10)];R=np.stack([X+S_*(w*a)[:,None]+Nn*(w*b)[:,None] for a,b in sec],1);m=5;VV.append(R.reshape(-1,3))
        o=rng.uniform();UU.append(np.stack([np.tile((np.arange(5)/4*larg*2.2+o),(len(X),1)),np.tile((tt*L*.12+o)[:,None],(1,5))],-1).reshape(-1,2))
        I=np.arange(len(X)*m).reshape(-1,m)+N;a=I[:-1,:-1].ravel();b=I[1:,:-1].ravel();cc=I[1:,1:].ravel();d=I[:-1,1:].ravel();TT+=[np.stack([a,cc,b],1),np.stack([a,d,cc],1)]
        CC.append((np.array(cor)*(1+cg)*(.66+.44*tt**.8)[:,None,None]*np.array([.85,1,1.03,1,.85])[None,:,None]*np.ones((1,1,3))).reshape(-1,3));N+=len(X)*m
    v=np.concatenate(VV);t=np.concatenate(TT);W=np.zeros((len(v),len(BN)));W[:,BN.index('head')]=1
    s.ps.append(dict(v=v,t=t,W=W,uv=np.concatenate(UU),cor=np.clip(np.concatenate(CC),0,1),t_='fio'))
def raizes(sc,n):
    P,fi=trimesh.sample.sample_surface_even(sc,n);return P,sc.face_normals[fi]
def mec_ele(s,sc):
    E=s.olho;r=[];R,N=raizes(sc,2600)
    for p,n in sorted(zip(R,N),key=lambda a:a[0][2]):
        q=p-E*[0,1,1];top=ss(.62,.86,q[1])*ss(.60,.48,abs(q[0]))
        if top>.5:
            fz=ss(-1.5,-.1,q[2]);u=np.array([.30+.25*np.sin(p[0]*5),.50*fz+.10,-1.])+n*.40*fz+rng.normal(0,.12,3);r.append((p-n*.02,u,.50+.42*fz+rng.uniform(-.08,.12),.060+rng.uniform(-.012,.015),.07+.17*fz,.35,.2,.045))
        else:r.append((p-n*.015,np.array([0,-.8,-.7])+rng.normal(0,.10,3),.24+.10*ss(.3,.8,q[1]),.040,.008+.03*ss(.3,.8,q[1]),.2,0,.010+.02*ss(.2,.8,q[1])))
    return r
def mec_ela(s,sc):
    E=s.olho;r=[];R,N=raizes(sc,1500)
    for p,n in sorted(zip(R,N),key=lambda a:a[0][1]):
        q=p-E*[0,1,1]
        if q[1]<-.05 and q[2]>-1.75:continue
        lado=1 if p[0]>.20*ss(-2.0,-.2,q[2]) else -1;alt=ss(.3,1.1,q[1]);fr=ss(-.9,.1,q[2])
        u=np.array([lado*(.95*alt+.10),.16*alt-.6*(1-alt),-.50-.45*fr+.30*(1-alt)])+rng.normal(0,.05,3);L=3.7+rng.uniform(-.35,.3)-(1-alt)*.9
        r.append((p-n*.02,u,L,.066+rng.uniform(-.014,.018),.07+.05*alt,1.3,.5,.04+.08*alt*rng.uniform(.2,1)))
    return r
def faz(g):
    m=g=='m'
    if m:
        mix=macro('male',.30,-.10,.55);mix.update({'chin/chin-width-incr':.25,'chin/chin-jaw-drop-incr':.12,'mouth/mouth-angles-up':.55,'nose/nose-scale-horiz-decr':.25,'nose/nose-width3-decr':.3,'head/head-scale-horiz-incr':.25,'head/head-scale-vert-incr':.2,'head/head-scale-depth-incr':.2,'neck/neck-scale-horiz-incr':0});ey=.35;pele=SR('dba07b');cb=SR('3a2419')
    else:
        mix=macro('female',.32,-.25,.85);mix.update({'chin/chin-width-decr':.25,'mouth/mouth-angles-up':.7,'mouth/mouth-scale-horiz-incr':.1,'nose/nose-scale-horiz-decr':.45,'nose/nose-width3-decr':.4,'nose/nose-point-up':.25,'nose/nose-volume-decr':.25,'head/head-oval':.35});ey=.42;pele=SR('e2a688');cb=SR('5a3020')
    mix={k:w for k,w in mix.items() if w};mix.update(par('eyes/%s-eye-scale-incr',ey));mix.update(par('eyes/%s-eye-height2-incr',ey*.22));mix.update(par('cheek/%s-cheek-bones-incr',.25))
    if not m:mix.update(par('eyes/%s-eye-corner2-up',.35))
    s=Gente(g,mix);v=s.v;tex=pinta(s,pele,cb);tex.save(f'pele-{g}.png');hip=s.J('upperleg01.L');kn=s.J('lowerleg01.L');an=s.J('foot.L');nk=s.J('neck01');cint=s.J('spine04')
    x,y,z=v.T;semb=np.where(s.brac>.45,-1,1.);ck=grupo('head','jaw')<.3
    def dcal(p,a): # dobras do jeans
        jo=np.exp(-((p[:,1]-kn[1])/.7)**2);bo=np.exp(-((p[:,1]-an[1]-.25)/.5)**2);co=np.exp(-((p[:,1]-hip[1]+.3)/.5)**2);nz=ruido(p,1.6);return .022*jo*np.sin(p[:,1]*9+nz*3+p[:,2]*2)+.045*bo*np.sin(p[:,1]*13+nz*2.5)+.018*co*np.sin(p[:,1]*8+np.abs(p[:,0])*5+nz*2)+.008*nz
    jc=LI(SR('33475f') if m else SR('26282e'))
    def ccal(p,a,l):
        c=np.tile(jc,(len(p),1));f=np.exp(-(((np.abs(p[:,0])-hip[0]*1.05)/.42)**2+((p[:,1]-(hip[1]*.45+kn[1]*.55))/2.0)**2))*(p[:,2]>0);c=c*(1+f*(.75 if m else .3))[:,None]*(1+.10*ruido(p,3))[:,None];q=ss(.055,.035,np.abs(p[:,1]-an[1]-.22));return c*(1-.25*q)[:,None]
    wy=hip[1]+(.75 if m else 1.15);cj=np.minimum(np.where(semb<0,-1,(wy-y)),y-(an[1]-.02));perna=ss(hip[1]-.8,kn[1],y)*0+(.10 if m else .035)
    s.concha(cj,perna+(.05 if m else .02)+(.06 if m else .03)*ss(kn[1]+.5,an[1],y),9,.09 if m else .035,ccal,dobra=dcal)
    def dman(k,amp):
        def f(p,a):
            nz=ruido(p,1.5,3);co=np.exp(-((a-1)/.28)**2);pu=ss(1.45,1.8,a);om=np.exp(-((a-.1)/.25)**2);ba=ss(hem+1.5,hem,p[:,1])*(a<0);return amp*(co*np.sin(a*30+nz*3)+pu*.9*np.sin(a*38+nz*2)+om*.4*np.sin(a*16+nz*3)+ba*.7*np.sin(p[:,1]*7+nz*4+np.abs(p[:,0])*2)+.35*nz)
        return f
    chapa=lambda h:(lambda p,a,l:np.tile(LI(SR(h)),(len(p),1))*(1+.05*ruido(p,3))[:,None])
    if m:
        hem=hip[1]-.12;gola=(nk[1]+.10-(z-nk[2])*.50)-y;cam=np.minimum.reduce([np.where(semb<0,9,y-hem),gola,np.where(s.arm>-1,.62-s.arm,9),np.where(ck,9,-1)]);s.concha(cam,.13,16,.11,chapa('e6e2d8'),dobra=dman(0,.016))
        hem=hip[1]+.12;ab=np.where((z>nk[2]-.1)&(s.arm<0),np.abs(x)-(.36+.16*ss(hem,nk[1],y)),9);gola=(nk[1]+.36-(z-nk[2])*.16)-y
        jq=np.minimum.reduce([np.where(semb<0,9,y-hem),gola,np.where(s.arm>-1,1.96-s.arm,9),ab,np.where(ck,9,-1)])
        def cj_(p,a,l):
            c=np.tile(LI(SR('474d3b')),(len(p),1))*(1+.07*ruido(p,3))[:,None];r=np.full(len(p),float(l>0 and l<8));est=1-.22*(np.sin(np.where(a>0,np.arctan2(p[:,2]-nk[2],p[:,1])*160,np.arctan2(p[:,0],p[:,2]-nk[2])*70))>.2);z_=np.full(len(p),float(l==8));c=c*(1-r)[:,None]+LI(SR('23282a'))*(r*est)[:,None];return c*(1-z_)[:,None]+LI(SR('b9a060'))*z_[:,None]
        s.concha(jq,.27+.02*ss(1.2,1.6,s.arm)-.10*ss(1.75,1.9,s.arm),22,.20,cj_,dobra=dman(1,.055),aba=.12,linhas=[lambda p,a:a-1.82,lambda p,a:np.where(a>-.5,-9,hem+.36-p[:,1]),lambda p,a:np.where(a>.05,-9,p[:,1]+(p[:,2]-nk[2])*.16-nk[1]-.13)]);tenis(s,'2c3a4c','e9e4d8','2c3a4c')
    else:
        hem=hip[1]+.62;gola=(nk[1]+.02-(z-nk[2])*.62)-y;sw=np.minimum.reduce([np.where(semb<0,9,y-hem),gola,np.where(s.arm>-1,1.98-s.arm,9),np.where(ck,9,-1)])
        def cs(p,a,l):
            c=np.tile(LI(SR('c4523f')),(len(p),1))*(1+.05*ruido(p,3))[:,None];g_=nk[1]+.02-(p[:,2]-nk[2])*.62-p[:,1];return c*(.80*(1-.10*(np.sin(np.arctan2(p[:,0],p[:,2]-nk[2])*90)>0))[:,None] if l else 1.)
        s.concha(sw,.16+.07*ss(1.1,1.6,s.arm)-.10*ss(1.8,1.9,s.arm),24,.10,cs,dobra=dman(1,.030),aba=.09,linhas=[lambda p,a:a-1.86,lambda p,a:np.where(a>-.5,-9,hem+.26-p[:,1]),lambda p,a:np.where(a>.3,-9,.15-(nk[1]+.02-(p[:,2]-nk[2])*.62-p[:,1]))]);tenis(s,'ece6dc','c4523f','ddd4c6')
    cabelo(s,LI(cb*1.25),mec_ele if m else mec_ela)
    # pose relaxada
    d={};e={}
    for L,sg in(('L',1),('R',-1)):
        d['upperarm01.'+L]=(sg*(.27 if m else .20),-1,-.05);d['lowerarm01.'+L]=(sg*.06,-1,.24 if m else .20);d['wrist.'+L]=(sg*.02,-1,.22);q=s.J('foot.L')-s.J('upperleg01.L');an_=np.arctan2(q[0],-q[1])-(.055 if m else .03);e['upperleg01.'+L]=((0,0,1),-sg*an_);e['foot.'+L]=((0,0,1),sg*an_)
        for i in range(2,6):
            d[f'finger{i}-1.{L}']=(sg*.02,-1,.24-.05*(i-2.6))
            for j,a in((1,.24),(2,.34),(3,.22)):e[f'finger{i}-{j}.{L}']=(s.J('finger5-1.'+L)-s.J('finger2-1.'+L),sg*(a+.05*(i-2)))
    e['head']=((0,1,0),.10 if m else -.10);e['neck02']=((1,0,0),.03);s.pose(d,e)
    # partes de pele: some o que a roupa cobre
    cob=np.zeros(len(v),bool);fund=.12
    if m:cob|=(jq>fund)|(cam>fund)
    else:cob|=sw>fund
    cob|=cj>fund;cob|=grupo('foot','toe')>.5;t=~cob[BT].all(1)
    vp,np_,uv,i,u=solda(v,BT[t].tolist(),T0,BTT[t].tolist(),s.n);out=[];PP=[dict(v=vp,t=i,W=WW[u],uv=uv,t_='pele')]
    ev=roupa(D+'eyes/high-poly/high-poly.mhclo',v);_,et,ef,eft,_=obj(D+'eyes/high-poly/high-poly.obj');a,b,uv,i,_=solda(ev,ef,et,eft);W=np.zeros((len(a),len(BN)));W[:,BN.index('head')]=1;PP.append(dict(v=a,t=i,W=W,uv=uv,t_='olho'))
    c=[k for k,g_ in enumerate(G0) if 'eyelashes' in g_];ct=np.array(tri([F0[k] for k in c]));cv=v.copy();id_=np.unique(ct);dd,ii=s.kd.query(cv[id_]);rt=v[s.bv[ii]];cv[id_]=rt+(cv[id_]-rt)*(.30 if m else .62);cm=v[ct].mean(1)[:,1]>s.olho[1]-.02
    ct=ct[cm];un_,i=np.unique(ct,return_inverse=True);W=np.zeros((len(un_),len(BN)));W[:,BN.index('head')]=1;PP.append(dict(v=cv[un_],t=i.reshape(-1,3),W=W,t_='cilio'))
    PP+=s.ps
    for q in PP:
        v1=s.aplica(q['v'],q['W']);v2=s.aplica(q['v']+q['nn']*.01,q['W']) if 'nn' in q else None;q['v']=v1;q['n']=normais(q['v'],q['t']) if v2 is None else un(v2-v1)
        if 'io' in q:o=q['io'];w=np.zeros((o.max()+1,3));np.add.at(w,o,q['n']);q['n']=w[o]
    q=PP[0];_,i=np.unique(u,return_inverse=True);sm=np.zeros((i.max()+1,3));np.add.at(sm,i,q['n']);nb=normais(s.aplica(v,WW),BT);q['n']=nb[u]
    ms=[(q['v'],q['t']) for q in PP if q['t_'] not in('cilio',)];off=0;AV=[];AT=[]
    for a,t in ms:AV.append(a);AT.append(t+off);off+=len(a)
    ch=np.array([[-30,s.chao,-30],[30,s.chao,-30],[30,s.chao,30],[-30,s.chao,30]]);AV.append(ch);AT.append(np.array([[0,2,1],[0,3,2]])+off)
    tm=trimesh.Trimesh(np.concatenate(AV),np.concatenate(AT),process=False);NR=40
    for q in PP:
        n=un(q['n']);k=len(n);oc=np.zeros(k)
        for r in range(NR):
            d_=un(n+un(rng.normal(size=(k,3)))*.98);oc+=tm.ray.intersects_first(q['v']+n*.03,d_)>=0 if 0 else (lambda idx,loc:idx)(*[*(lambda h:(h,0))(tm.ray.intersects_any(q['v']+n*.03,d_))])
        ao=(1-oc/NR);ao=.30+.70*ao**.9;q['cor']=(q['cor'] if 'cor' in q else np.ones((k,3)))*(1 if q['t_']=='cilio' else .55+.45*ao[:,None] if q['t_']=='olho' else ao[:,None])
        out.append(dict(p=B(q['v'],'f4'),n=B(n,'f4'),uv=B(q.get('uv',np.zeros((k,2))),'f4'),cor=B(q['cor'],'f4'),i=B(q['t'],'u4'),t=q['t_']))
    print(g,'triângulos',{q['t_']+str(j):len(q['t']) for j,q in enumerate(PP)});topo=PP[0]['v'][:,1].max()
    json.dump(dict(ps=out,chao=s.chao,topo=topo,olho=s.aplica(s.olho[None],WW[[s.bv[s.kd.query(s.olho)[1]]]])[0].tolist()),open(f'dois-{g}.json','w'))
if __name__=='__main__':faz(sys.argv[1])
