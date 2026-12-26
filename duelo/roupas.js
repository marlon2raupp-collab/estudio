/* Ateliê do Duelo Palito: corpo, roupas, cabelos, boné, máscara e pinturas de arma.
   Só formas e desenhos; quem veste o boneco e pinta a arma é o index.html.
   As listas são guardadas pela posição: para criar algo novo, acrescente no FIM da lista. */
window.ROUPAS=function(T,fuse){
'use strict';
const {PI,sin,cos,min,max,abs,random,hypot,sqrt}=Math,V=(x,y,z)=>new T.Vector3(x,y,z),clamp=(v,a,b)=>min(b,max(a,v)),ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const col=h=>new T.Color(h).convertSRGBToLinear(),mix=(a,b,t)=>'#'+new T.Color(a).lerp(new T.Color(b),t).getHexString(),dk=(h,f=.62)=>mix(h,'#0c0d12',1-f),lt=(h,f=.4)=>mix(h,'#ffffff',f);
const claro=h=>{const c=new T.Color(h);return c.r*.3+c.g*.59+c.b*.11>.55},opp=h=>claro(h)?'#23252b':'#fbf6ea';

/* ---------- cores ---------- */
const CORES=[['Azul','#1f86e8'],['Vermelho','#ec3a1c'],['Rosa','#ff6fae'],['Amarelo','#ffc21f'],['Verde','#2fa84f'],['Roxo','#8a4fe0'],['Turquesa','#19b8b0'],['Laranja','#ff8a1f'],['Preto','#2a2c33'],['Branco','#f3f0e7'],['Cinza','#8b929c'],['Marrom','#7a4a2a'],['Vinho','#8c1c3a'],['Marinho','#22396e']];
const CABELOS=[['Preto','#1d1a1e'],['Castanho','#6a3a20'],['Castanho claro','#9a6234'],['Loiro','#e9bf62'],['Ruivo','#c8481c'],['Platinado','#ece6da'],['Rosa','#ff7fb8'],['Azul','#2f7de0'],['Verde','#3fb56a'],['Roxo','#8d52d8'],['Vermelho','#d8202e'],['Grisalho','#8f8f96'],['Café','#38241a'],['Preto e vermelho','#1f1b20','#e0232f'],['Preto e azul','#1f1b20','#2f7de0'],['Castanho escuro','#573626']];
const PELES=[['Sombra','#24262c'],['Papel','#fbf1e6'],['Clara','#f6d3b3'],['Morena','#d9a273'],['Parda','#a86c42'],['Negra','#6b4029'],['Retinta','#3f261b'],['Alien','#7fd069'],['Fantasma','#a9c8ee'],['Robô','#9aa3ad'],['Pêssego','#f8b688']];

/* ---------- formas ---------- */
const tint=(g,c)=>{const n=g.attributes.position.count,A=new Float32Array(n*3),k=typeof c==='string'?col(c):null,P=g.attributes.position;for(let i=0;i<n;i++){const q=k||col(c(P.getX(i),P.getY(i),P.getZ(i)));A[i*3]=q.r;A[i*3+1]=q.g;A[i*3+2]=q.b}g.setAttribute('color',new T.BufferAttribute(A,3));return g};
const pack=L=>L.length?fuse(L,[['position',3],['normal',3],['color',3]]):null;
const at=(g,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);if(rz)g.rotateZ(rz);return g.translate(x,y,z)};
const box=(w,h,d)=>new T.BoxGeometry(w,h,d),bola=(r,a=16,b=12)=>new T.SphereGeometry(r,a,b),cil=(a,b,h,n=16,o=false)=>new T.CylinderGeometry(a,b,h,n,1,o),aro=(r,t,n=28,l=2*PI)=>new T.TorusGeometry(r,t,8,n,l);
const ovo=(x,y,z,n=16)=>bola(1,n,12).scale(x,y,z);
const grid=(nu,nv,f)=>{const g=new T.PlaneGeometry(1,1,nu,nv),P=g.attributes.position,U=g.attributes.uv;for(let i=0;i<P.count;i++){const p=f(U.getX(i),U.getY(i));P.setXYZ(i,p[0],p[1],p[2])}g.computeVertexNormals();return g};
const tubo=(pts,r,rf,n=16,m=8)=>{const g=new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),n,1,m,false),A=g.attributes.position,C=g.parameters.path;for(let i=0;i<=n;i++){const c=C.getPointAt(i/n),q=r*(rf?rf(i/n):1);for(let j=0;j<=m;j++){const k=i*(m+1)+j;A.setXYZ(k,c.x+(A.getX(k)-c.x)*q,c.y+(A.getY(k)-c.y)*q,c.z+(A.getZ(k)-c.z)*q)}}g.computeVertexNormals();return g};
const estrela=(R,r,n,d)=>{const S=new T.Shape();for(let i=0;i<=n*2;i++){const a=i/(n*2)*2*PI+PI/2,q=i%2?r:R;i?S.lineTo(cos(a)*q,sin(a)*q):S.moveTo(cos(a)*q,sin(a)*q)}return new T.ExtrudeGeometry(S,{depth:d,bevelEnabled:false})};

/* ---------- cabeça-caixa: tudo é desenhado em volta de uma bola e depois "inflado" para um cubo macio ---------- */
const NC=4.4,CX=[1,.97,.93],raioC=(x,y,z)=>1/(Math.pow(Math.pow(abs(x),NC)+Math.pow(abs(y),NC)+Math.pow(abs(z),NC),1/NC)||1);
function infla(x,y,z){const r=hypot(x,y,z)||1e-4,k=1+(raioC(x/r,y/r,z/r)-1)*(1-.65*ss(1.3,2.3,r))*ss(.3,.8,r);const h=hypot(x,z)||1e-4,q=1+(raioC(x/h,0,z/h)-1)*ss(.3,.8,h)*(1-.5*ss(1.3,2,h)),w=ss(.25,-1.25,y);return[x*(k+(q-k)*w)*CX[0],y*(k+(1-k)*w)*CX[1],z*(k+(q-k)*w)*CX[2]]}
function caixa(g){const P=g.attributes.position;for(let i=0;i<P.count;i++)P.setXYZ(i,...infla(P.getX(i),P.getY(i),P.getZ(i)));g.computeVertexNormals();return g}
/* ponto da pele da cabeça na volta a (0 = frente) e na altura y, afastado o para fora: tudo que vai no rosto se apoia aqui */
function pel(a,y,o=0){const h=Math.atan2(sin(a)/CX[0],cos(a)/CX[2]);let l=-1.55,u=1.55,p;for(let n=0;n<13;n++){const e=(l+u)/2;p=infla(sin(h)*cos(e),sin(e),-cos(h)*cos(e));if(p[1]<y)l=e;else u=e}
  const n=p.map((v,i)=>Math.sign(v)*Math.pow(abs(v/CX[i]),NC-1)),L=hypot(...n)||1;return p.map((v,i)=>v+n[i]/L*o)}
const val=(f,...x)=>typeof f==='function'?f(...x):f,manta=(a0,a1,ci,ba,o,nu=40,nv=8)=>final(grid(nu,nv,(u,v)=>{const a=a1+(a0-a1)*u,t=val(ci,a),b=val(ba,a);return pel(a,b+(t-b)*v,val(o,a,b+(t-b)*v,u,v))})), // pano colado na cabeça, de a0 a a1, entre as alturas ba e ci
  final=g=>{g.userData.f=1;return g}; // peça já no formato final: não é inflada de novo
const bloco=(w,h,d,r=.3,n=4)=>{const g=new T.BoxGeometry(w,h,d,n,n,n),P=g.attributes.position,N=g.attributes.normal,q=min(w,h,d)*r,v=V(0,0,0);for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),a=clamp(x,-w/2+q,w/2-q),b=clamp(y,-h/2+q,h/2-q),c=clamp(z,-d/2+q,d/2-q);v.set(x-a,y-b,z-c).normalize();P.setXYZ(i,a+v.x*q,b+v.y*q,c+v.z*q);N.setXYZ(i,v.x,v.y,v.z)}return g}; // caixa de cantos macios
const lasca=(a,b,c,w,e=.4,tom=0,af=.55)=>{ // mecha grossa e pontuda, de a até c passando por b
  const n=7,m=6,g=new T.PlaneGeometry(1,1,m,n),P=g.attributes.position,C=new Float32Array(P.count*3),A=V(...a),B=V(...b),D=V(...c),q=V(0,0,0),t1=V(0,0,0),nn=V(0,0,0),s=V(0,0,0);
  for(let i=0;i<=n;i++){const t=i/n,u=1-t;q.set(0,0,0).addScaledVector(A,u*u).addScaledVector(B,2*u*t).addScaledVector(D,t*t);t1.set(0,0,0).addScaledVector(A,-u).addScaledVector(B,u-t).addScaledVector(D,t).normalize();nn.set(q.x,q.y*.6,q.z).normalize().addScaledVector(t1,-nn.dot(t1)).normalize();s.crossVectors(t1,nn);
    const k=w*(.72+1.1*t*(1-t))*Math.pow(1-t,af)+.004;for(let j=0;j<=m;j++){const f=j/m*2*PI,x=cos(f)*k,y=sin(f)*k*e*(sin(f)>0?1:.6),z=i*(m+1)+j;P.setXYZ(z,q.x+s.x*x+nn.x*y,q.y+s.y*x+nn.y*y,q.z+s.z*x+nn.z*y);C[z*3]=.8+.3*t;C[z*3+1]=tom*ss(.12,.5,t)}}
  g.computeVertexNormals();const N=g.attributes.normal;for(let i=0;i<=n;i++){const x=i*(m+1),y=x+m;v0.set(N.getX(x)+N.getX(y),N.getY(x)+N.getY(y),N.getZ(x)+N.getZ(y)).normalize();N.setXYZ(x,v0.x,v0.y,v0.z);N.setXYZ(y,v0.x,v0.y,v0.z)}
  g.setAttribute('color',new T.BufferAttribute(C,3));return g},v0=V(0,0,0);

/* ---------- cabelos (cabeça de raio 1, rosto para -z) ---------- */
const macia=g=>{const P=g.attributes.position,o=P.array.slice();caixa(g);for(let i=0;i<P.count;i++){const j=i*3,t=.34*ss(-1.1,-.3,o[j+1]);for(let k=0;k<3;k++)P.array[j+k]+=(o[j+k]*1.1-P.array[j+k])*t}g.computeVertexNormals();return g}; // cantos mais redondos que os da cabeça
function coroa(g){const P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),d=max(0,1-(x*x+z*z)/1.75),b=max(0,1-x*x/1.6)*ss(.35,1,z);P.setXYZ(i,x*(1+.03*ss(-.5,.3,y)*ss(1.2,.5,y)),y+.2*ss(.35,1,y)*d,z+.13*b*ss(-1.3,-.2,y)*ss(1.25,.5,y))}g.computeVertexNormals()}
function touca({b=-.62,f=.46,v=.235,as=.2,s0=-.1,s1=.72,on=.035,fio=.014,baixo=0,fundo=.05,topo=0,suave=.05,vv=0,orelha=0}={}){ // cabelo colado, com a linha da testa e da nuca
  const g=new T.SphereGeometry(1,64,44),P=g.attributes.position;
  for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),h=hypot(x,z)||1e-4,q=-z/h,a=Math.atan2(x,-z),fr=ss(s0,s1,q),L=b+(f-b+as*x-vv*abs(x))*fr+on*sin(a*13)*fr+orelha*.95*Math.exp(-(((abs(a)-1.6)/.34)**2))*(1-ss(.3,.8,fr)),k=ss(L-.09,L+suave+vv*(1-fr),y),R=.9+k*(v+topo*ss(.45,.95,y)*ss(.75,-.15,z)*(1+.1*sin(x*16))+fio*sin(a*30)*(1-abs(y))+fundo*ss(.1,.8,z)+baixo*ss(.2,-.6,y));P.setXYZ(i,x*R,y*R,z*R)}
  g.computeVertexNormals();return g}

const esf=(a,e)=>[sin(a)*cos(e),sin(e),-cos(a)*cos(e)]; // direção: a = volta (0 frente), e = altura
const emb=(a,e,k)=>esf(a,e).map(v=>v*k);
function repica(cam,E,topo,v){ // cabelo curto em camadas de mechas largas; em volta da orelha ele é aparado, para ela aparecer
  const L=[touca({b:-.5,f:.6,v,as:0,s0:-.3,s1:.45,baixo:-.1,orelha:1})];sem=5;
  for(const[e,n,k,q,al]of cam)for(let i=0;i<n;i++){const a=.9+(i+.5+(rn()-.5)*.3)/n*(2*PI-1.8)+(e>.7?(i/n-.5)*1.1:0),j=(rn()-.5)*.35,h=al+(rn()-.5)*.08-(e<.1?.05:0),
      or=Math.exp(-(((min(a,2*PI-a)-1.6)/.42)**2)),e1=e+.4*or*ss(.5,0,e),k1=k*(1-.45*or*ss(.8,.2,e));L.push(lasca(emb(a,e1+.25,1.02),emb(a+j*.2,e1-.02,1.02+(al-1.02)*.85),emb(a+j*(1-or),e1-k1+(rn()-.5)*.1,h),q+rn()*.05,.34,0))}
  L.push(...E.map((e,i)=>{const x=i/(E.length-1)*2-1;return lasca(emb(x*.6,1.2,1.04),emb(x*.84,.8,1.33),emb(x*.92+(i%2?.07:-.04),e,1.14),.36,.3,0,.42)})); // franja: até onde desce cada mecha
  for(let i=0;i<11;i++){const a=PI+(i-5)*.185,b=(i%2?.1:0)+rn()*.07;L.push(lasca(emb(a,-.1,1.04),emb(a,-.38,1.1),[sin(a)*.99,-.66-b+.02*abs(i-5),-cos(a)*.99],.25,.3,0,.7))}
  for(let i=0;i<15;i++){const a=i<9?i/9*2*PI+.2:(i-9)/6*2*PI+.5,q=i<9?.62:.25,x=sin(a)*q,z=-cos(a)*q+.05,f=1+(i<9?.75:.9)*topo,Y=1.08+((i<9?.24:.42)+rn()*.14)*topo;L.push(lasca([x*.9,.95,z*.9],[x*(1+.25*topo)+.04,1.06+.2*topo,z*(1+.25*topo)],[x*f+.12,Y,z*f+(i<9?0:.08)],.4,.55,0,.75))}
  return L}
function cortina(yb){ // uma peça só, do alto da cabeça até yb, repartida no meio e aberta no rosto
  return grid(72,30,(u,v)=>{const w=2*u-1,t=1-v,e=t<.45?PI/2*(1-t/.45):0,y0=t<.45?0:(t-.45)/.55*yb,b=abs(w),ab=e>0?.8*Math.pow(clamp((.8-e)/.8,0,1),.62):.8+.05*ss(0,-.8,y0)-.12*ss(-1,-2.4,y0),a=PI+w*(PI-ab),f=Math.PI-abs(a-PI);
    let R=1.15+.018*sin(w*26)*ss(1.3,.7,e)+.05*ss(0,-1.2,y0)-.1*ss(-1.4,-3.4,y0);R-=.11*Math.pow(b,14)*ss(.95,.5,e);R-=.05*Math.exp(-((f/.09)**2))*ss(.75,.95,e);
    const q=cos(e)*R,k=t>.96?.16*abs(sin(w*13)):0;return[sin(a)*q,e>0?sin(e)*R:y0+k,-cos(a)*q]})}
function longo(){const L=[cortina(-2.55)];sem=8;
  for(let i=0;i<13;i++){const a=.95+i/12*(2*PI-1.9),j=(rn()-.5)*.12,s=sin(a),c=-cos(a);L.push(lasca([s*1.1,-1.8,c*1.1],[s*1.27,-2.4,c*1.27],[s*1.06+j,-2.95-rn()*.22,c*1.06],.33,.3,0,.6))}
  for(const s of[-1,1])L.push(lasca(esf(s*.55,.62).map(v=>v*1.1),esf(s*.86,-.05).map(v=>v*1.24),[s*.88,-1.9,-.78],.24,.35),lasca(esf(s*1.0,.6).map(v=>v*1.1),esf(s*1.1,-.1).map(v=>v*1.25),[s*1.0,-2.7,-.55],.3,.3));return L}
const HAIR=[ // um para cada um; com o boné, sai o que não cabe embaixo dele
 {n:'Repicado',f:()=>repica([[-.02,10,.5,.42,1.14],[.36,11,.52,.44,1.17],[.74,9,.52,.44,1.18]],[-.08,.2,.04,.26,.08,.24,-.02],.42,.18)},
 {n:'Longo com coquinhos',l:1,f:bone=>[...longo(),...(bone?[]:[-1,1].flatMap(s=>[ovo(.33,.3,.32,18).translate(s*.68,1.16,.02),aro(.23,.06,18).rotateX(PI/2).rotateZ(-s*.5).translate(s*.58,.98,.02),lasca([s*.42,1.1,-.12],[s*.62,1.62,-.3],[s*.98,1.12,-.1],.2,.6),lasca([s*.92,1.1,.2],[s*.8,1.6,.4],[s*.42,1.2,.2],.2,.6)]))]}];

/* ---------- boné ----------
   A copa é uma forma só, um pouco mais redonda que a cabeça e sempre por fora dela. O cabelo é preso em 1.03 debaixo da copa (função cabelo), então nada fura */
const copa=(a,e,k)=>{const x=sin(a)*cos(e),y=sin(e),z=-cos(a)*cos(e),n=3.3,r=k/Math.pow(Math.pow(abs(x),n)+Math.pow(abs(y),n)+Math.pow(abs(z),n),1/n);return[x*r,y*r*1.02,z*r*.985]},
  BORDA=a=>.31+.07*cos(a), // altura da borda: mais alta na testa
  naCopa=(a,y,k)=>{let l=-.6,u=1.5,p;for(let i=0;i<14;i++){const m=(l+u)/2;p=copa(a,m,k);if(p[1]<y)l=m;else u=m}return p};
function bone(c){
  const K=1.13,JAN=.46,ALT=.36,base=a=>{const q=abs(Math.atan2(sin(a),cos(a)))/JAN;return BORDA(a)+(q<1?ALT*sqrt(1-q*q):0)},el=(a,y)=>{const p=naCopa(a,y,K);return Math.atan2(p[1],hypot(p[0],p[2]))},L=[],E=dk(c,.66),cl=claro(c);
  // seis gomos, com costura funda entre eles
  const cos6=a=>{const q=a/(PI/3),d=abs(q-Math.round(q))*(PI/3);return d};
  const voltaA=u=>{const a=(u-.5)*2*PI;return a+.18*sin(a*0)};
  L.push(final(tint(grid(96,16,(u,v)=>{const a=voltaA(u),e0=el(a,base(a)),e=e0+(PI/2-e0)*Math.pow(v,.92),d=cos6(a)*cos(e),s=Math.exp(-((d/.03)**2))*ss(1.52,1.35,e);return copa(a,e,K+.012*ss(0,.05,cos6(a)*cos(e))-.014*s)}),(x,y,z)=>{const a=Math.atan2(x,-z),e=Math.atan2(y,hypot(x,z)),d=cos6(a)*cos(e);return d<.018?dk(c,.55):d<.05&&d>.034?lt(c,cl?.0:.1):mix(dk(c,.8),c,ss(.3,.75,y))})));
  // viés da borda e da janela, fita e regulador na testa
  L.push(tint(final(tubo(Array.from({length:49},(_,i)=>{const a=JAN*.96+i/48*(2*PI-2*JAN*.96);return naCopa(a,BORDA(a)+.012,K+.012)}),.024,null,96,6)),E));
  L.push(tint(final(tubo(Array.from({length:21},(_,i)=>{const t=-PI/2+i/20*PI,a=sin(t)*JAN;return naCopa(a,BORDA(a)+cos(t)*ALT+.012,K+.012)}),.022,null,44,6)),E));
  const fita=(y0,y1,k,cor,l)=>L.push(tint(final(grid(18,2,(u,v)=>{const a=(.5-u)*2*l;return naCopa(a,BORDA(a)+y0+(y1-y0)*v,k)})),cor));fita(.0,.1,K+.006,dk(c,.78),JAN+.05);fita(.012,.02,K+.012,lt(c,.18),JAN);fita(.08,.088,K+.012,lt(c,.18),JAN);
  for(let i=-2;i<=2;i++){const p=naCopa(i*.085,BORDA(0)+.05,K+.02);L.push(tint(final(bola(.014,8,6).translate(...p)),i%2?dk(c,.4):'#c9ccd3'))}
  // aba para trás: grossa, curva, com costura
  const aba=(u,v,s)=>{const x=(u-.5)*2,a=PI+x*1.12,b=naCopa(a,BORDA(a)+.02,K+.004),m=Math.pow(max(0,1-Math.pow(abs(x),2.3)),.55)*.74,k=v*m;return[b[0]*(1+.10*v*(1-abs(x))),b[1]+.0-.1*v-.2*x*x*v-.16*x*x+.16*x*x*(1-v)+s*.019*(1-.75*Math.pow(v,8)),b[2]+k]};
  L.push(tint(final(grid(36,22,(u,v)=>aba(1-u,v,1))),c),tint(final(grid(36,12,(u,v)=>aba(u,v,-1))),dk(c,.6)));{const g=L[L.length-2],C=g.attributes.color,U=g.attributes.uv;for(let i=0;i<U.count;i++){const v=U.getY(i),q=v>.96?.62:[.24,.42,.6,.78].some(t=>abs(v-t)<.024)?.76:1;for(let j=0;j<3;j++)C.array[i*3+j]*=q}}
  L.push(tint(final(tubo(Array.from({length:25},(_,i)=>aba(i/24,1,0)),.022,null,48,6)),dk(c,.7)));
  L.push(tint(final(ovo(.085,.035,.085,14).translate(0,naCopa(0,9,K+.02)[1]+.004,0)),dk(c,.7))); // botão
  for(let i=0;i<6;i++){const a=(i+.5)*PI/3;if(i===0||i===5)continue;const p=copa(a,.98,K+.013),n=V(...p).normalize();L.push(tint(final(new T.TorusGeometry(.027,.011,5,12).applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,0,1),n))).translate(...p)),dk(c,.5)))} // ilhós
  {const p=naCopa(PI,.66,K+.004);L.push(tint(final(estrela(.17,.075,5,.03).translate(p[0],p[1],p[2]-.006)),opp(c)))} // estrela bordada na frente do boné
  return L}
const HATS=[{n:'Sem boné',f:()=>[]},{n:'Boné pra trás',cobre:1,f:bone}];

/* ---------- máscara de pano: sobe no nariz, faz volume no queixo e prende atrás da orelha ---------- */
const FACES=[{n:'Sem máscara',f:()=>[]},{n:'Máscara',boca:1,f:c=>{
  const k=mix('#2b2e36',c,.12),A=1.18,ci=a=>-.2+.1*Math.exp(-((a/.3)**2))-.1*ss(.55,A,abs(a)),ba=a=>-.9+.42*ss(.6,A,abs(a)),
    o=(a,y,u,v)=>.035+.075*Math.exp(-((a/.2)**2))*ss(-.75,-.25,y)+.05*ss(0,.2,v)*ss(1,.8,v)*ss(A,.55,abs(a))+.011*sin(v*PI*6)*ss(.12,.3,v)*ss(.95,.75,v)*ss(A,.7,abs(a))-.02*Math.exp(-((a/.025)**2)),
    L=[tint(manta(-A,A,ci,ba,o,56,22),(x,y,z)=>{const a=Math.atan2(x,-z),v=(y-ba(a))/(ci(a)-ba(a));return abs(a)<.022?dk(k,.55):dk(k,.84+.3*ss(.1,.6,v)-.1*ss(.9,1,abs(a)/A))})],
    vi=(f,q)=>L.push(tint(final(tubo(Array.from({length:29},(_,i)=>{const a=-A+i/28*2*A,y=f(a);return pel(a,y,o(a,y,0,f===ci?1:0)+.004)}),q,null,56,6)),dk(k,.62)));vi(ci,.02);vi(ba,.018);
  for(const s of[-1,1]){L.push(tint(final(tubo([pel(s*A,ci(A),.03),pel(s*(A+.03),(ci(A)+ba(A))/2,.035),pel(s*A,ba(A),.03)],.022,null,12,6)),dk(k,.62)),
    tint(final(tubo([pel(s*A,ci(A)-.02,.03),pel(s*1.36,-.13,.03),[s*1.045,.07,.02],[s*1.06,.09,.16],[s*1.05,-.08,.27],[s*1.03,-.3,.16],pel(s*1.36,-.45,.03),pel(s*A,ba(A)+.02,.03)],.014,null,40,5)),'#e9e7e2'))} // elástico na orelha
  return L}}];

/* ---------- desenhos nas roupas: tela 512x512 do tronco, frente no meio (x=256), costas nas pontas, gola em cima. Só desenho, nada escrito ---------- */
const X=256,poli=(g,c,p)=>{g.fillStyle=c;g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fill()},linha=(g,c,w,p)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke()},ret=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},disco=(g,c,x,y,r)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const estr=(g,c,x,y,r)=>poli(g,c,Array.from({length:10},(_,i)=>{const a=i/10*2*PI-PI/2,q=i%2?r*.42:r;return[x+cos(a)*q,y+sin(a)*q]}));
const pano=(g,c)=>{ret(g,c,0,0,512,512);g.save();g.globalAlpha=.022;for(let i=0;i<512;i+=4){ret(g,i%8?'#fff':'#000',0,i,512,1.4);ret(g,i%8?'#000':'#fff',i,0,1.2,512)}g.restore()}; // trama do tecido
const curva=(g,c,d,l)=>{const p=new Path2D(d);if(l){g.strokeStyle=c;g.lineWidth=l;g.lineCap=g.lineJoin='round';g.stroke(p)}else{g.fillStyle=c;g.fill(p)}},
  selo=(g,x,y,s,f,ax=.56)=>{for(const o of x===0?[0,512]:[x]){g.save();g.translate(o,y);g.scale(s*ax,s);f(g);g.restore()}}, // desenho de 200x200 centrado; ax corrige a largura da malha; x=0 é nas costas
  ponto=(g,c,p,w=2)=>{g.save();g.setLineDash([7,5]);linha(g,c,w,p);g.restore()};
const CHAMA=g=>{curva(g,'#e2331b','M-62 92C-104 40-78 2-58-26C-54 0-44 8-34 10C-46-40-14-60-10-104C24-74 26-44 20-14C34-22 38-38 36-54C70-20 92 30 58 92C34 112-34 112-62 92Z');curva(g,'#ff8a1f','M-44 92C-72 56-56 28-40 6C-36 26-26 30-16 28C-24-8-4-22-2-52C20-30 22-4 14 20C28 14 32 2 32-8C56 24 62 58 40 92C22 104-24 104-44 92Z');curva(g,'#ffd84a','M-24 94C-44 70-30 50-18 36C-14 50-8 52-2 50C-4 30 4 20 6 4C22 22 20 40 14 54C24 52 26 44 26 38C38 58 38 78 22 94C10 100-12 100-24 94Z')},
  CAVEIRA=(o,f)=>g=>{curva(g,o,'M0-92C56-92 80-52 78-12C77 16 60 26 54 38C50 50 54 62 44 68C22 80-22 80-44 68C-54 62-50 50-54 38C-60 26-77 16-78-12C-80-52-56-92 0-92Z');for(const s of[-1,1]){g.save();g.scale(s,1);curva(g,f,'M14-14C20-34 56-36 60-10C60 14 44 20 32 18C20 16 10 4 14-14Z');curva(g,o,'M36-14l5 9 9 2-7 6 2 9-9-5-9 5 2-9-7-6 9-2Z');curva(g,f,'M2 22C10 26 13 36 8 38C5 38 2 34 2 30Z');g.restore()}for(const x of[-26,-9,9,26])curva(g,f,`M${x} 52L${x} 74`,5);curva(g,f,'M-44 52C-20 60 20 60 44 52',4);curva(g,f,'M20-84L8-62L20-50L12-38',4)},
  ROSA=(g,x,y,s)=>{g.save();g.translate(x,y);g.scale(s,s);curva(g,'#2f7a45','M14 20C50 14 62 34 66 52C40 56 20 44 14 20ZM-14 20C-50 14-62 34-66 52C-40 56-20 44-14 20Z');curva(g,'#b3122a','M0-40C34-44 50-14 42 8C36 34-36 34-42 8C-50-14-34-44 0-40Z');curva(g,'#e8344a','M0-30C22-34 34-12 26 4C18 20-18 20-26 4C-34-12-22-34 0-30Z');curva(g,'#7d0a1c','M-14-8C-8-24 14-22 14-6C14 8-6 8-6-4C-6-10 4-10 4-4M-30 6C-16 26 18 26 32 4',5);g.restore()},
  BORBOLETA=(a,b,p)=>g=>{for(const s of[-1,1]){g.save();g.scale(s,1);curva(g,p,'M4-8C20-70 70-100 100-84C108-50 84-8 40 2C76 6 84 40 66 66C40 82 12 50 4 12Z');curva(g,a,'M10-10C26-60 66-86 92-76C96-50 74-14 28-4Z');curva(g,b,'M12 10C34 4 70 14 62 56C42 72 20 44 12 10Z');curva(g,p,'M12-10L84-66M14-8L72-24M16 12L56 50M14 8L64 26',4);disco(g,'#fff',84,-62,5);disco(g,'#fff',78,-46,4);disco(g,'#fff',58,48,4);g.restore()}curva(g,p,'M0-26C8-20 7 34 0 46C-7 34-8-20 0-26Z');curva(g,p,'M-1-24C-6-44-14-52-22-56M1-24C6-44 14-52 22-56',4)},
  RAIO=(a,b)=>g=>{curva(g,b,'M30-100L-62 14L-12 14L-34 100L64-26L10-26Z',18);curva(g,a,'M30-100L-62 14L-12 14L-34 100L64-26L10-26Z')},
  CORACAO=(a,b)=>g=>{curva(g,a,'M0 78C-96 8-74-74-26-70C-8-68 0-52 0-42C0-52 8-68 26-70C74-74 96 8 0 78Z');curva(g,b,'M-48-34C-44-50-32-54-22-52',9)},
  SMILE=(a,b)=>g=>{disco(g,a,0,0,88);for(const s of[-1,1]){curva(g,b,`M${s*46}-44L${s*18}-16M${s*18}-44L${s*46}-16`,13)}curva(g,b,'M-48 22C-30 62 30 62 48 22',12);curva(g,b,'M-30 48L-30 84M-4 56L-4 96',9)};
const bolso=(g,c)=>{poli(g,dk(c,.9),[[172,446],[190,330],[322,330],[340,446]]);linha(g,dk(c,.5),4,[[172,446],[190,330],[322,330],[340,446]]);for(const s of[-1,1])ponto(g,lt(c,.18),[[X+s*76,446],[X+s*59,336]])},
  barraP=(g,c,h=26)=>{ret(g,dk(c,.8),0,512-h,512,h);for(let x=0;x<512;x+=5)ret(g,dk(c,.66),x,512-h,1.6,h);ret(g,dk(c,.5),0,510-h,512,3)}, // punho canelado
  costura=(g,c,y)=>{ponto(g,dk(c,.62),[[0,y],[512,y]]);ponto(g,dk(c,.62),[[0,y+6],[512,y+6]])},
  zipe=(g,y0,y1)=>{ret(g,'#6f757e',X-3,y0,6,y1-y0);for(let y=y0;y<y1;y+=8)ret(g,'#cfd4db',X-2.5,y,5,4)};
function jeans(g,k){g.save();g.globalAlpha=.34;for(const x of[128,384]){const q=g.createRadialGradient(x,190,8,x,190,120);q.addColorStop(0,lt(k,.6));q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(x-128,0,256,420)}g.globalAlpha=.4;for(let i=0;i<260;i++)linha(g,i%2?lt(k,.28):dk(k,.8),1,[[(i*83)%512,(i*131)%512],[(i*83)%512+2,(i*131)%512+12]]);g.globalAlpha=.75;for(const x of[122,390]){linha(g,dk(k,.5),3,[[x,0],[x,512]]);ponto(g,'#d9a24a',[[x-6,0],[x-6,512]]);ponto(g,'#d9a24a',[[x+6,0],[x+6,512]])}g.globalAlpha=1;ponto(g,'#d9a24a',[[0,494],[512,494]]);g.restore()}
function xadrez(g,k){g.save();for(let i=0;i<512;i+=64){g.globalAlpha=.5;ret(g,dk(k,.36),i,0,26,512);ret(g,dk(k,.36),0,i,512,26);g.globalAlpha=.35;ret(g,lt(k,.3),i+8,0,10,512);ret(g,lt(k,.3),0,i+8,512,10);g.globalAlpha=.6;ret(g,'#f6f1e4',i+42,0,4,512);ret(g,'#f6f1e4',0,i+42,512,4)}g.restore()}
const branca=(g,c)=>{pano(g,'#f4f1ea');ret(g,'#dcd8ce',0,0,512,10)};

/* ---------- roupas ----------
   fem: de quem é. top: ju justa, cr curta, gg larga. h altura da barra, e folga na frente, s manga (2 comprida, 0 sem), sr sobra da manga
   ab: peça aberta por cima, com a camiseta di por baixo. l calça (2 comprida), bag/cargo o corte. d tronco, m manga, j calça */
const OUTFITS=[
 {n:'Xadrez aberta',s:2,sr:.024,e:.03,h:.8,ab:.36,gola:1,lisa:'#f4f1ea',di:branca,l:2,bag:1,lc:'#45618c',sh:'#f3f0e7',j:jeans,corrente:'#cfd4db',m:(g,k)=>{xadrez(g,k);barraP(g,k,48)},d:(g,c)=>{pano(g,c);xadrez(g,c);linha(g,dk(c,.45),5,[[150,150],[206,150],[206,214],[178,226],[150,214],[150,150]]);linha(g,dk(c,.45),5,[[362,150],[306,150],[306,214],[334,226],[362,214],[362,150]]);costura(g,c,488)}},
 {n:'Baby tee e bag',fem:1,crop:1,s:.5,sr:.007,e:.01,h:1.145,l:2,bag:1,lc:'#6f8fbd',sh:'#f3f0e7',cinto:'#8a5a2c',j:jeans,d:(g,c)=>{pano(g,c);costura(g,c,486);const o=opp(c);selo(g,X,250,.62,CORACAO(o,mix(o,c,.35)),.36)}},
 {n:'Regatão e bermudão',fem:1,crop:1,s:0,e:.01,h:1.145,l:1.13,bag:1,lc:'#4d6d9c',sh:'#f3f0e7',meia:'#fbf8f0',cinto:'#23252b',cadeia:1,pulso:'#23252b',j:jeans,d:(g,c)=>{pano(g,c);for(let x=0;x<512;x+=12)ret(g,dk(c,.8),x,0,3.5,512);costura(g,c,490)}},
 {n:'Moletom em chamas',s:2,sr:.028,e:.034,h:.82,capuz:1,l:2,cargo:1,lc:'#2a2c33',sh:'#f3f0e7',m:(g,k)=>barraP(g,k,46),d:(g,c)=>{pano(g,c);bolso(g,c);selo(g,X,196,.5,CHAMA);selo(g,0,220,1.15,CHAMA);barraP(g,c,34)}},
 {n:'Camisetão caveira e jorts',s:1.02,sr:.034,e:.032,h:.79,l:1.2,bag:1,lc:'#54749f',sh:'#26282f',meia:'#fbf8f0',j:jeans,corrente:'#cfd4db',m:(g,k)=>costura(g,k,490),d:(g,c)=>{pano(g,c);const o=opp(c);for(const[x,y,s]of[[X,200,.74],[0,220,1.1]]){selo(g,x,y,s,CAVEIRA(o,dk(c,.7)));selo(g,x,y,s,q=>{ROSA(q,-66,66,.62);ROSA(q,64,70,.66)})}costura(g,c,490)}},
 {n:'Varsity aberta',s:2,sr:.024,e:.032,h:.84,ab:.34,bomber:1,mc:'#f1ece0',lisa:'#23252b',di:(g,c)=>{pano(g,'#23252b');selo(g,X,206,.46,SMILE('#ffd21f','#23252b'))},l:2,bag:1,lc:'#24262d',sh:'c',m:(g,k,c)=>{ret(g,c,0,466,512,46);ret(g,'#f4f1ea',0,478,512,7);ret(g,'#f4f1ea',0,493,512,7)},d:(g,c)=>{pano(g,c);const o='#f4f1ea';ret(g,dk(c,.86),0,462,512,50);ret(g,o,0,474,512,8);ret(g,o,0,492,512,8);selo(g,338,168,.34,q=>{estr(q,dk(c,.5),0,0,104);estr(q,o,0,0,90);estr(q,c,0,0,46)});selo(g,0,210,1.05,q=>{estr(q,dk(c,.5),0,0,100);estr(q,o,0,0,90);estr(q,c,0,0,60);estr(q,'#ffd21f',0,0,30)});for(const y of[70,170,270,370,440]){disco(g,'#e9ecef',X+66,y,6);disco(g,'#e9ecef',X-66,y,6)}}},
 {n:'Moletom cropped e cargo',fem:1,crop:1,s:2,sr:.021,e:.022,h:1.12,capuz:1,l:2,cargo:1,largo:1,lc:'#cfcabd',sh:'#f3f0e7',cinto:'#23252b',cadeia:1,m:(g,k)=>barraP(g,k,42),d:(g,c)=>{pano(g,c);zipe(g,0,512);const o=opp(c);for(const x of[X-62,X+62])selo(g,x,220,.3,q=>estr(q,o,0,0,100),.36);selo(g,0,250,.9,BORBOLETA('#ff6fae','#8a4fe0',o),.36);barraP(g,c,44)}},
 {n:'Puffer curta e bag',fem:1,crop:1,s:2,sr:.022,e:.03,h:1.1,ab:.3,puff:1,di:(g,c)=>{pano(g,'#f4f1ea');for(let x=0;x<512;x+=12)ret(g,'#dedace',x,0,3,512)},lisa:'#f4f1ea',l:2,bag:1,lc:'#3a4d6e',sh:'#f3f0e7',cinto:'#23252b',j:jeans,m:(g,k)=>barraP(g,k,36),d:(g,c)=>{pano(g,c);barraP(g,c,40)}},
 {n:'Camisetão borboleta',fem:1,s:1.0,sr:.026,e:.024,h:.86,l:2,cargo:1,largo:1,lc:'#3b3f3a',sh:'#f3f0e7',pulso:'#23252b',corrente:'#e0b64a',m:(g,k)=>costura(g,k,490),d:(g,c)=>{pano(g,c);const o=opp(c);selo(g,X,214,.62,BORBOLETA('#ff6fae','#ffb03a',o),.52);selo(g,0,220,1.0,BORBOLETA('#ff6fae','#8a4fe0',o),.52);costura(g,c,490)}}];
const roupa=(i,c)=>{const o=OUTFITS[i]||OUTFITS[0],q=k=>k==='c'?c:k;return{o,corM:o.s?q(o.mc||'c'):null,corP:q(o.lc),sap:q(o.sh),meia:o.meia||null}};

/* ---------- corpo ----------
   Uma malha só, em pé e com os braços caídos, frente para -z, chão em 0. Cada vértice segue até quatro ossos:
   0 quadril, 1 peito, 2 braço, 3 antebraço, 4 mão, 5 coxa, 6 canela, 7 pé (lado direito; o esquerdo soma 6 de 2 a 7), 14 a 21 panos soltos, 22 pulso.
   pano = [camada, solto]: a camada de fora ganha da de dentro na hora de desenhar (a pele não fura a manga, a calça não fura a camiseta); solto é quanto o tecido ondula */
const MED=[{o:.24,q:.104,br:.062,co:.086},{o:.188,q:.09,br:.047,co:.076}],OY=1.385,BR=.265,QY=.9,PE=.4275; // ombro, quadril, grossura do braço e da coxa (homem, mulher)
const TRONCO=[[[.88,.14,.095],[.95,.158,.102],[1.02,.156,.1],[1.12,.166,.103],[1.24,.186,.11],[1.34,.191,.107],[1.4,.178,.094],[1.435,.135,.076],[1.46,.08,.06],[1.52,.062,.055]],
 [[.88,.146,.104],[.95,.15,.105],[1.02,.128,.092],[1.1,.112,.083],[1.19,.128,.092],[1.265,.145,.112,0,-.018],[1.34,.147,.096],[1.4,.133,.082],[1.435,.098,.066],[1.46,.062,.052],[1.52,.05,.047]]];
const perfil=(P,y)=>{ // passa macio pelos cortes [altura, meia largura, meia profundidade, x, z]
  let i=0;while(i<P.length-2&&y>P[i+1][0])i++;const a=P[i],b=P[i+1],p=P[max(0,i-1)],q=P[min(P.length-1,i+2)],h=b[0]-a[0],t=clamp((y-a[0])/h,0,1),t2=t*t,t3=t2*t,R=[];
  for(let k=1;k<5;k++){const A=a[k]||0,B=b[k]||0,m0=(B-(p[k]||0))/(b[0]-p[0])*h,m1=((q[k]||0)-A)/(q[0]-a[0])*h;R.push((2*t3-3*t2+1)*A+(t3-2*t2+t)*m0+(3*t2-2*t3)*B+(t3-t2)*m1)}return R};
const quina=(a,n)=>{const x=sin(a),z=cos(a),e=2/n;return[Math.sign(x)*Math.pow(abs(x),e),-Math.sign(z)*Math.pow(abs(z),e)]};
/* tecido em tubo: f(y) dá a forma, dob(a,y) empurra para fora ou para dentro (dobras). gap = abertura na frente: sai em duas metades. vira = bainha dobrada para dentro */
function tubao(f,ys,{m=32,n=3,dob=null,gap=0,vira=.006,virT=0}={}){
  const faz=(a0,a1,mm)=>{const Y=[...ys],k=Y.length+(vira?1:0)+(virT?1:0),g=new T.PlaneGeometry(1,1,mm,k-1),P=g.attributes.position,U=g.attributes.uv,y0=Y[0],y1=Y[Y.length-1];
    for(let i=0;i<k;i++){const b=vira&&i===0,tp=virT&&i===k-1,y=b?y0:tp?y1:Y[i-(vira?1:0)],[w,d,xo,zo]=f(y);for(let j=0;j<=mm;j++){const c0=gap?gap(y):0,A=a0===null?(j/mm-.5)*2*PI:a0>0?c0+j/mm*(PI-c0):-PI+j/mm*(PI-c0),[qx,qz]=quina(A,n),r=hypot(qx*w,qz*d)||1,D=(dob?dob(A,y):0)-(b?.012:0)-(tp?.012:0),s=1+D/r,z=i*(mm+1)+j;P.setXYZ(z,qx*w*s+(xo||0),y+(b?.008:0)-(tp?.006:0),qz*d*s+(zo||0));U.setXY(z,A/(2*PI)+.5,(y-y0)/(y1-y0))}}
    g.computeVertexNormals();if(a0===null){const N=g.attributes.normal;for(let i=0;i<k;i++){const x=i*(mm+1),y=x+mm;v0.set(N.getX(x)+N.getX(y),N.getY(x)+N.getY(y),N.getZ(x)+N.getZ(y)).normalize();N.setXYZ(x,v0.x,v0.y,v0.z);N.setXYZ(y,v0.x,v0.y,v0.z)}}return g};
  return gap?[faz(1,0,m/2|0),faz(-1,0,m/2|0)]:[faz(null,0,m)]}
const passos=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n),sino=(x,w)=>Math.exp(-((x/w)**2));
const CEL={t:[0,.5],c:[.5,.5],m:[0,0],i:[.5,0]}; // lugar do tronco, da calça, da manga e da camiseta de dentro na tela; o cantinho de baixo é branco
function osso(g,f,cor,cel,bal,cam=0,solto=0,luz=null){const n=g.attributes.position.count,P=g.attributes.position,U=g.attributes.uv,I=new Float32Array(n*4),W=new Float32Array(n*4),A=new Float32Array(n*2),Q=new Float32Array(n*2),q=cel?CEL[cel]:null;for(let i=0;i<n;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),[a,b,w]=typeof f==='number'?[f,f,0]:f(x,y,z);I[i*4]=a;I[i*4+1]=b;W[i*4]=1-w;W[i*4+1]=w;if(bal){const[p,q,m,n=0]=bal(x,y,z),s=1-m-n;W[i*4]*=s;W[i*4+1]*=s;I[i*4+2]=p;I[i*4+3]=q;W[i*4+2]=m;W[i*4+3]=n}A[i*2]=q?q[0]+.006+(cel==='t'||cel==='i'?1-U.getX(i):U.getX(i))*.488:.9985;A[i*2+1]=q?q[1]+.006+U.getY(i)*.488:.0015;Q[i*2]=typeof cam==='number'?cam:cam(x,y,z);Q[i*2+1]=typeof solto==='number'?solto:solto(x,y,z)}
  g.setAttribute('uv',new T.BufferAttribute(A,2));g.setAttribute('skinIndex',new T.BufferAttribute(I,4));g.setAttribute('skinWeight',new T.BufferAttribute(W,4));g.setAttribute('pano',new T.BufferAttribute(Q,2));if(!g.attributes.color||cor)tint(g,cor||'#ffffff');
  if(luz){const C=g.attributes.color;for(let i=0;i<n;i++){const k=luz(P.getX(i),P.getY(i),P.getZ(i));C.array[i*3]*=k;C.array[i*3+1]*=k;C.array[i*3+2]*=k}}return g}
function espelha(g){const h=g.clone(),P=h.attributes.position,N=h.attributes.normal,I=h.attributes.skinIndex,q=h.index.array;for(let i=0;i<P.count;i++){P.setX(i,-P.getX(i));N.setX(i,-N.getX(i));for(let k=0;k<4;k++){const b=I.array[i*4+k];if(b>13)I.array[i*4+k]=b===22?23:b^1;else if(b>1)I.array[i*4+k]=b+6}}for(let i=0;i<q.length;i+=3){const a=q[i];q[i]=q[i+1];q[i+1]=a}return h}
const wT=(x,y)=>y<.95?[0,x>0?5:11,.82*ss(.95,.8,y)*ss(0,.07,abs(x))]:[0,1,ss(.98,1.24,y)],wB=(x,y)=>y>OY-.02?[2,1,.5*ss(OY-.02,OY+.05,y)]:[2,3,ss(OY-BR+.055,OY-BR-.055,y)],wA=(x,y)=>y>OY-BR-.09?wB(x,y):[3,22,ss(OY-BR*2+.125,OY-BR*2+.015,y)],wP=(x,y)=>y>.7?[0,5,ss(.93,.79,y)]:[5,6,ss(QY-PE+.07,QY-PE-.07,y)];
function corpo(i,c,fem,pele,R,time,solta){
  const o=R.o,M=MED[fem?1:0],TR=TRONCO[fem?1:0],L=[],D=[],add=(g,...a)=>{for(const x of[].concat(g))L.push(osso(x,...a))},lado=(g,...a)=>{for(const x of[].concat(g))D.push(osso(x,...a))};
  const longa=o.s===2,rm=o.s?.012+(o.sr||0):.004,kM=M.br+rm,xo=M.o,H=o.h,TOP=1.46,curto=!!o.crop,e=o.e||0;
  // tronco vestido: justo do lado, para o braço não sumir dentro dele; folgado na frente e nas costas; abre em sino na barra
  const quad=[M.q+M.co+(o.bag?.036:.028),M.co*1.12+(o.bag?.05:.042)],tr=(y,ex,ez)=>{const s=perfil(TR,y),f=curto?0:ss(1.18,.9,y),lim=ss(1.1,1.2,y)*ss(1.44,1.36,y);let w=s[0]+ex*(1-.6*ss(1.3,1.42,y)),d=s[1]+ez*(1-.72*ss(1.28,1.45,y));w-=.008*lim*(fem?.4:1);w=w*(1-f)+max(w,quad[0]+ex*.4)*f;d=d*(1-f)+max(d,quad[1]+ez*.35)*f;return[w,d,0,s[3]*(1-f)]};
  const noBraco=(x,y,z,r)=>{const yy=min(y,OY);return hypot(abs(x)-xo,z,y-yy)-r},noTronco=(x,y,z,F)=>{const[w,d,,zo]=F(clamp(y,H,TOP)),q=Math.pow(Math.pow(abs(x)/w,3)+Math.pow(abs(z-zo)/d,3),1/3);return(q-1)*w};
  const sovaco=(x,y,z)=>1-.42*ss(.035,-.012,noBraco(x,y,z,kM))*ss(OY-.42,OY-.1,y)*ss(1.44,1.4,y);
  const GOLA=fem?.016:.012,cava=g=>{for(const a of[].concat(g)){const P=a.attributes.position;for(let j=0;j<P.count;j++){const y=P.getY(j),z=P.getZ(j);P.setY(j,y-GOLA*ss(1.36,1.46,y)*ss(.0,-.06,z))}a.computeVertexNormals()}return g}; // a gola desce na frente
  if(fem)add(tubao(y=>{const q=perfil(TR,y);const k=.004+.012*ss(1.41,1.44,y);return[q[0]-k,q[1]-k,0,q[3]]},passos(1.33,1.47,8),{m:36,n:2.8,vira:0}),1,pele);
  // pele que aparece: pescoço, e a barriga de quem está de blusa curta
  add(tubao(y=>perfil([[1.38,.1,.075],[1.44,.082,.066],[1.475,fem?.054:.066,fem?.05:.058],[1.53,fem?.05:.061,fem?.048:.055]],y),passos(1.38,1.53,7),{m:24,n:2.3,vira:0}),1,pele,null,null,0,0,(x,y)=>1-.34*ss(1.462,1.51,y));
  if(curto)add(tubao(y=>perfil(TR,y),passos(.93,H+.06,12),{m:36,n:2.9,vira:0,dob:(a,y)=>-.0045*sino(a,.09)*ss(1.0,1.06,y)-.004*sino(abs(a)-PI,.12)}),wT,pele,null,null,0,0,(x,y,z)=>(1-.36*ss(H-.045,H+.005,y))*(1-.2*ss(.985,.96,y)));
  if(!o.s)add(tubao(y=>perfil(TR,y),passos(1.3,TOP,7),{m:36,n:3,vira:0}),1,pele,null,null,0,0,sovaco);
  // camadas do tronco
  const barra=(am,y1)=>(x,y,z)=>{const w=Math.pow(ss(y1,H,y),1.2)*am,l=hypot(x,z)||1,a=x/l,b=z/l;return[b<0?18:19,a>0?20:21,w*b*b,w*a*a]},AM=curto?.5:.95,solto=y=>ss(curto?1.3:1.2,H,y);
  const amassa=(k,s=0)=>(a,y)=>{const q=abs(a);return k*(.0085*sin(y*46+sin(a*2+s)*2.4+s)*ss(1.3,1.0,y)*(.4+.6*abs(sin(a)))+.006*sin(a*7+y*9+s)*ss(1.02,H,y)+.007*sin((y-1.26)*70+(q-1.1)*7)*sino(q-1.05,.35)*sino(y-1.27,.09)-.004*sino(q-PI,.25)*ss(1.1,1.3,y))}; // amassados da cintura, ondas da barra, puxada do sovaco
  if(o.s||curto){const A=o.ab,Fi=y=>tr(y,A?.0:.012,A?.008:e),Fo=y=>tr(y,.014,e+.004),topo=o.s?TOP:1.4;
    const gomo=(a,y)=>{const q=((y-H-.03)/.056)%1;return y<H+.03?-.006:.017*Math.pow(abs(sin(PI*q)),.6)-.007+.0025*sin(a*17)*sin(PI*q)};
    if(A){const Hi=curto?H+.025:H+.02,Fc=y=>{const s=Fi(y);return[s[0],s[1]-.004,s[2],s[3]]};add(cava(tubao(Fc,passos(Hi,TOP,20),{m:44,n:3,dob:(a,y)=>amassa(.7)(a,y)-.016*ss(.75,1.2,abs(a))})),wT,'#ffffff','i',barra(AM*.6,1.2),4.6,(x,y)=>solto(y)*.4,sovaco);
      const gp=y=>A+(curto?.1:.24)*ss(1.4,H,y)+.12*ss(1.36,1.46,y);
      add(tubao(Fo,passos(H,TOP,o.puff?30:24),{m:52,n:3,gap:gp,dob:(a,y)=>{const b=ss(.16,0,abs(a)-gp(y));return(o.puff?gomo(a,y):amassa(1,2)(a,y))+.006+b*(.004+(o.puff?0:.012*ss(1.3,H,y)))}}),wT,'#ffffff','t',(x,y,z)=>{const l=hypot(x,z)||1,a=x/l,b=z/l,f=b<0?ss(.75,.3,abs(a)):0,w=Math.pow(ss(1.36,H,y),1.1)*(o.puff?.45:1);return[b<0?18:19,a>0?20:21,w*(b*b*(1-.45*f))*.95,w*(a*a+f*b*b*.45)*.95]},5.2,(x,y)=>solto(y)*(o.puff?.3:1),sovaco);
      for(const s of[-1,1]){const P=passos(H+.004,1.438,16).map(y=>{const a=s*gp(y),[w,d,,zo]=Fo(y),q=quina(a,3);return[q[0]*w*1.02,y,q[1]*d+(zo||0)-.013]});add(tubo(P,.0062,null,30,5),wT,o.bomber||o.puff?'#c3c8cf':dk(c,.62),null,(x,y,z)=>{const w=Math.pow(ss(1.36,H,y),1.1)*(o.puff?.45:1)*.95;return[18,x>0?20:21,w*.62,w*.38]},5.4)}}
    else add((o.s&&!o.capuz?cava:x=>x)(tubao(Fi,passos(H,topo,26),{m:52,n:3,dob:amassa(curto?.45:1),virT:o.s?0:1})),wT,'#ffffff','t',barra(AM,curto?H+.16:1.2),5,(x,y)=>solto(y)*(curto?.5:1),sovaco);
    if(!o.s)for(const s of[-1,1])add(tubao(y=>[.022,.006,0,0],[0,1],{m:8,vira:0}).map(()=>tubo([[s*.082,1.385,-.098],[s*.09,1.43,-.062],[s*.09,1.446,-.005],[s*.086,1.43,.05],[s*.08,1.385,.088]],.0145,null,16,8)),1,dk(c,.92),null,null,5.1);
    if(o.s&&!o.capuz&&!o.gola&&!o.bomber&&!o.puff||A){const k=A?o.lisa:c,r=fem?[.071,.06]:[.09,.07];add(cava(tubao(y=>[r[0]+(1.463-y)*.55,r[1]+(1.463-y)*.55,0,-.002],passos(1.44,1.463,3),{m:32,n:2.4,vira:0,virT:1,dob:(a,y)=>.005})),1,dk(k,.8),null,null,A?4.8:5.3,0,(x,y,z)=>.88+.12*sin(Math.atan2(x,z)*60))} // gola canelada
    if(o.gola||o.bomber||o.puff){const alt=o.puff?.046:.03,g0=A+.1,G=[[0,-.012,-.018],[.25,-.004,alt*.7],[.42,.004,alt],[.55,.016,alt],[.72,.026,alt*.55],[1,.034,o.gola?-.028:-.016]];
      add(grid(48,28,(u,v)=>{const fe=ss(.045,0,min(u,1-u)),a=g0+u*(2*PI-2*g0),b=min(a,2*PI-a),q=quina(a,2.4),i=max(0,G.findIndex(p=>p[0]>=v)-1),p=G[i],n=G[i+1],t=(v-p[0])/(n[0]-p[0]),of0=p[1]+(n[1]-p[1])*t,of=of0+(.012-of0)*fe*.92,y=p[2]+(n[2]-p[2])*t,po=o.gola?ss(.55,0,b-g0)*ss(.5,1,v):0,w=(fem?.082:.1)+of+po*.016,d=(fem?.072:.084)+of+po*.012;return[q[0]*w,1.452+y-po*.036-.012*ss(.9,0,b-g0),q[1]*d-.004]}),1,o.bomber?'#ffffff':null,o.gola?'t':null,null,6.4,0,(x,y,z)=>.8+.2*ss(1.43,1.475,y));if(!o.gola){const g=L[L.length-1];tint(g,o.bomber?((x,y,z)=>y>1.462&&y<1.474?'#f4f1ea':dk(c,.84)):dk(c,.92))}}
    if(o.capuz){const cc=dk(c,.94);add(grid(52,12,(u,v)=>{const a=u*2*PI,t=v*2*PI,tr2=.5+.5*cos(a),r=.03+.014*(1-tr2)+.003*sin(a*5),q=quina(a,2.3),w=(fem?.094:.118)+cos(t)*r*1.05,d=(fem?.082:.1)+cos(t)*r;return[q[0]*w,1.448-.026*tr2+.016*(1-tr2)+sin(t)*r*.82-(sino(Math.atan2(sin(a),cos(a)),.12)*.014),q[1]*d+.004]}),1,cc,null,null,5.7,0,(x,y,z)=>(.66+.34*ss(.055,.115,hypot(x,z)))*(z<-.05?1-.4*sino(x,.012):1));
      if(!R.semCapuz)add(grid(30,18,(u,v)=>{const a=(u-.5)*2.5,t=v,w=.158*sin(a*.62)/sin(.775)*(1-.42*Math.pow(t,2.2)),bo=sin(PI*Math.pow(t,.75))*cos(a*.62);return[w,1.452-.185*t+.022*bo*cos(a*1.4),.088+.085*bo+.026*(1-t)-.006*cos(a*9)*bo]}),1,cc,null,null,5.6,0,(x,y,z)=>.62+.38*ss(1.27,1.33,y)*ss(1.47,1.43,y)*(1-.3*sino(x,.009)));
      for(const s of[-1,1]){const f=y=>-Fi(y)[1]-.012;add(tubo([[s*.034,1.436,f(1.436)-.022],[s*.04,1.4,f(1.4)-.006],[s*.046,1.34,f(1.34)],[s*.044,1.285-(s>0?.02:0),f(1.285)]],.0048,null,16,6),1,opp(c)==='#23252b'?'#4a4d56':'#f4f1ea',null,(x,y)=>[18,18,.35*ss(1.42,1.28,y),0],6.2);add(cil(.0066,.0066,.022,8).translate(s*.044,1.276-(s>0?.02:0),f(1.285)),1,'#c3c8cf',null,()=>[18,18,.35,0],6.2)}}
    if(o.corrente){const f=y=>-(Fi(y)[1])-.014,w=fem?.062:.082,p=[];for(let j=0;j<=16;j++){const a=(j/16-.5)*2,y=1.452-.115*(1-a*a);p.push([a*w*(1+.12*(1-a*a)),y,min(f(y)*ss(1.55,1.3,abs(a)+.55),-.05-.035*(1-abs(a)))-.0*a])}const q=p.map(([x,y])=>[x,y,f(y)+.028*ss(.75,1,abs(x)/w)]);add(tubo(q,.0052,t=>.82+.3*abs(sin(t*PI*22)),88,6),1,o.corrente,null,null,5.5,0,(x,y)=>.75+.35*abs(sin(x*260)))}} // corrente no peito
  // braço
  const S0=[[OY-BR*2-.025,.2],[OY-BR*2-.022,.52],[OY-BR*2-.012,.7],[OY-BR*2+.02,.73],[OY-BR*2+.075,.79],[OY-BR*2+.14,.93],[OY-BR-.07,.98],[OY-BR,.92],[OY-BR+.06,.93],[OY-.15,.97],[OY-.1,.98],[OY-.066,.95],[OY-.036,.86],[OY-.012,.71],[OY+.006,.5],[OY+.02,.15]],raio=y=>perfil(S0,y)[0],bx=y=>xo-(fem?.04:.056)*Math.pow(ss(OY-.13,OY+.02,y),1.1);
  {const y1=longa?OY-BR*2+.066:o.s?OY-BR*o.s*1.12:9,r=M.br,FT=y=>tr(y,o.ab?.014:.012,e),enc=(x,y,z)=>1-.36*ss(.03,-.015,noTronco(x,y,z,o.s?FT:q=>perfil(TR,q)))*ss(OY-.42,OY-.12,y);
    const pt=o.s?y1+.07:OY+.02;lado(tubao(y=>{const k=r*raio(y);return[k,k,bx(y),0]},o.s?passos(OY-BR*2-.025,pt,longa?8:18):[...passos(OY-BR*2-.025,OY-.05,20),OY-.036,OY-.022,OY-.01,OY+.001,OY+.01,OY+.016,OY+.02],{m:22,n:2.35,vira:0}),wA,pele,null,null,3.6,0,(x,y,z)=>o.s?1-.42*ss(y1-.03,y1+.01,y):enc(x,y,z));
    if(o.s){const ped=longa?ss:null,dobM=(a,y)=>{const t=(y-y1)/(OY-y1),cot=sino(y-(OY-BR),.075);if(o.puff){const q=((y-y1)/.058)%1;return y<y1+.03?0:.014*Math.pow(abs(sin(PI*q)),.6)-.006}
          return(longa?.0085*sin((y-OY+BR)*88+sin(a)*1.7)*cot*(.55-.45*cos(a))+.0075*sin((y-y1)*105+sin(a+1)*1.4)*sino(y-y1-.085,.05):.006*sin(a*5+1)*ss(y1+.1,y1,y))+.0045*sin(y*52+a*2)*ss(OY-.02,OY-.12,y)-.0022*sino(y-(OY-.052),.007)},
        FM=y=>{const t=(y-y1)/(OY-y1);let k=(r*raio(max(y,OY-BR*2+.14))+rm);if(y>OY-.08)k=kM*raio(y);if(longa){k*=1+.1*sino(y-y1-.075,.045);k=k*(1-ss(y1+.05,y1+.03,y))+(r*.8+.012)*ss(y1+.05,y1+.03,y)}else k*=1+.09*ss(.35,0,t);return[k,k,bx(y),0]};
      const Y=[...(longa?[y1,y1+.012,y1+.028,y1+.036,y1+.044,y1+.054]:[]),...passos(longa?y1+.066:y1,OY-.075,longa?24:12),OY-.062,OY-.052,OY-.042,OY-.03,OY-.019,OY-.008,OY+.001,OY+.009,OY+.015,OY+.02];
      lado(tubao(FM,Y,{m:30,n:2.6,dob:dobM}),wB,'#ffffff','m',(x,y)=>[14,15,.9*clamp(rm/.045,0,1)*(longa?ss(OY-BR-.04,OY-BR-.13,y)*ss(y1+.03,y1+.09,y):ss(OY-.14,y1,y))],5.6,(x,y)=>longa?.5*ss(y1+.03,y1+.08,y)*ss(OY-.1,OY-.25,y):ss(OY-.1,y1,y)*.8,(x,y,z)=>enc(x,y,z)*(1-.34*sino(y-(OY-.052),.006))*(longa?1-.18*sino(y-y1-.046,.01):1))}
    if(o.pulso)lado(tubao(()=>[r*.86,r*.86,xo,0],passos(OY-BR*2+.036,OY-BR*2+.066,4),{m:20,n:2.4,virT:1}),wA,o.pulso,null,null,4.2);
    // mão
    const m=fem?.98:1.2,g=(solta||bloco(.074,.1,.108,.36,4)).clone();if(solta){g.scale(m,m,m).translate(xo,OY-BR*2+.012*m,0);const C=g.attributes.color,A=col(pele);for(let j=0;j<C.count;j++)C.setXYZ(j,C.getX(j)*A.r,C.getY(j)*A.g,C.getZ(j)*A.b)}else{g.translate(xo,OY-BR*2+.004,0);tint(g,pele)}lado(g,4,null,null,null,4);
    const k0=(o.s?kM:r+.006)*(o.s&&o.s<.8?1.1:1.05),yf=OY-(o.s&&o.s<.8?.088:.125);L.push(osso(tubao(y=>[k0*(o.s?1:raio(y)),k0*(o.s?1:raio(y)),bx(y),0],passos(yf-.024,yf+.024,4),{m:30,n:2.6,virT:1,dob:o.puff?()=>.008:(a,y)=>.0015*sin(a*6+y*60)})[0],wB,time,null,o.s&&!longa?(x,y)=>[14,15,.3*clamp(rm/.045,0,1)]:null,6,0,enc))} // faixa do time
  // perna
  {const w=M.co,x=M.q,q=o.l===2,lar=o.bag?.014:.014,k=w+.008+lar,K=k*1.36,bx2=x+.014,h=q?.04:QY-.46*o.l,f=o.largo?1.3:1.24,z=o.largo?.012:0;
    const pele2=y=>perfil([[.03,w*.62,w*.66,x],[.12,w*.64,w*.68,x],[.28,w*.76,w*.8,x,.004],[.47,w*.8,w*.82,x],[.62,w*.92,w*.95,x]],y);
    if(!q)lado(tubao(pele2,passos(.03,h+.08,14),{m:22,n:2.6,vira:0,dob:(a,y)=>.004*sino(a,.7)*sino(y-.47,.045)-.003*sino(a,.8)*sino(y-.41,.03)}),wP,pele,null,null,0,0,(x,y)=>1-.4*ss(h-.05,h+.01,y));
    const PT=o.bag?(q?[[.03,K*1.04,K*1.14,bx2,.012],[.07,K*1.08,K*1.16,bx2,.01],[.135,K*1.03,K*1.09,bx2,.004],[.22,K*1.0,K*1.05,bx2],[.34,K*.99,K*1.02,bx2],[.48,K*.97,K*1.01,bx2,-.004],[.62,K*.95,K*.99,bx2-.004],[.74,k*1.2,k*1.24,x+.004],[.85,k*1.05,k*1.18,x-.002],[.92,k*.82,k*1.0,x-.014]]:[[h,K*1.06,K*1.1,bx2],[h+.06,K*1.03,K*1.07,bx2],[.62,K*.97,K*1.0,bx2-.004],[.74,k*1.2,k*1.24,x+.004],[.85,k*1.05,k*1.18,x-.002],[.92,k*.82,k*1.0,x-.014]])
      :[[.04,k*f*.96,k*f*1.08,x,z+.006],[.075,k*f*1.06,k*f*1.16,x,z+.006],[.13,k*f*1.02,k*f*1.1,x,z*.7+.004],[.27,k*(f*.6+.42),k*(f*.6+.44),x],[.42,k*1.03,k*1.05,x],[.5,k*1.05,k*1.08,x,-.004],[.6,k*1.02,k*1.06,x],[.72,k*1.04,k*1.12,x],[.84,k*.99,k*1.13,x-.004],[.92,k*.8,k*1.0,x-.014]];
    const y0=q?.034:h,am=o.bag?1:.5,dobP=(a,y)=>{const fr=.5+.5*cos(a),at=1-fr;return(q?.0115*sin(y*78+sin(a*1.0+.6)*2.1)*ss(.27,.1,y)*ss(.028,.06,y):0)+.0085*sin((y-.47)*72+cos(a)*2)*sino(y-.46,.085)*(.35+.65*at)+.006*sin(a*4+y*13)*ss(.8,h,y)+.007*sin((y-.84)*62+a*2)*sino(y-.83,.07)*fr};
    const sob=y=>curto?1:1-.17*ss(H-.045,H+.03,y);const g=tubao(y=>{const s=perfil(PT,y),f=sob(y);return[s[0]*f,s[1]*f,s[2],s[3]]},passos(y0,.92,q?38:24),{m:34,n:2.7,vira:.01,dob:dobP});for(const a of g){const P=a.attributes.position;for(let j=0;j<P.count;j++){const X0=P.getX(j),l=.0035+.02*ss(.3,.06,P.getY(j))*0;if(X0<l)P.setX(j,l+(X0-l)*.06)}a.computeVertexNormals()} // as pernas da calça se encostam sem uma entrar na outra
    lado(g,wP,'#ffffff','c',(x,y)=>[16,17,am*.9*(q?ss(.62,.2,y):ss(.78,h,y))],3.6,(x,y)=>ss(.75,h,y)*(o.bag?.8:.4),(X0,y,z)=>(1-.5*ss(.05,.0,X0)*ss(.93,.5,y))*(1-.32*ss(.8,.92,y)*(curto?0:1))*(1-.3*ss(.06,.036,y)));
    const P0=perfil(TR,.93),P1=perfil(TR,.965),cos2=tubao(y=>perfil([[.79,.05,.05],[.825,x+k*.62,k*1.03],[.87,P0[0]+.007,P0[1]+.01],[.94,P0[0]+.007,P0[1]+.007],[.968,P1[0]+.005,P1[1]+.005]],y),passos(.79,.968,9),{m:36,n:3,vira:0,virT:1});for(const a of cos2){const U=a.attributes.uv;for(let j=0;j<U.count;j++)U.setY(j,.93)}add(cos2,0,'#ffffff','c',null,3.7);
    if(curto){add(tubo([[0,.955,-P0[1]-.0105],[.003,.9,-P0[1]-.014],[-.004,.85,-k*1.0]],.0028,null,10,5),0,dk(R.corP,.55),null,null,3.8);for(const s of[-1,1])add(tubo([[s*.055,.952,-P0[1]-.009],[s*.072,.925,-P0[1]-.012],[s*.112,.902,-P0[1]+.004]],.0028,null,10,5),0,dk(R.corP,.55),null,null,3.8);
      for(const a of[-2.5,-.75,.75,2.5,PI]){const s=quina(a,3);add(bloco(.014,.05,.01,.4,2).rotateY(-a).translate(s[0]*(P0[0]+.012),.952,s[1]*(P0[1]+.012)),0,dk(R.corP,.8),null,null,4)}}
    if(o.cargo){const X1=x+k*1.02,cc=lt(R.corP,.04);lado(bloco(.034,.135,.115,.3).translate(X1,.61,.004),5,cc,null,null,3.7,0,(x,y)=>.78+.22*ss(.54,.62,y));lado(bloco(.042,.045,.124,.3).translate(X1+.001,.672,.004),5,dk(R.corP,.86),null,null,3.8);lado(bloco(.009,.135,.018,.4,2).translate(X1+.0155,.61,.004),5,dk(R.corP,.8),null,null,3.8);for(const s of[-1,1])lado(cil(.006,.006,.006,10).rotateZ(PI/2).translate(X1+.0225,.668,.004+s*.038),5,'#b9bec6',null,null,4);
      lado(tubo([[x+k*f*1.0,.075,-.01],[x+k*f*1.12,.05,.0],[x+k*f*1.06,.02,.012]],.0032,null,8,5),6,dk(R.corP,.6),null,null,4)}
    if(curto&&o.cinto){const a=P0[0]+.013,b=P0[1]+.013;add(tubao(()=>[a,b,0,0],passos(.934,.966,3),{m:36,n:3,virT:1}),0,o.cinto,null,null,3.9);add(bloco(.046,.04,.014,.3).translate(0,.95,-b-.004),0,'#d5d9df',null,null,4.2);add(bloco(.026,.02,.018,.3).translate(0,.95,-b-.004),0,dk(o.cinto,.7),null,null,4.3);
      if(o.cadeia){const p=[];for(let j=0;j<=14;j++){const f=j/14,A=.35+1.25*f,s=quina(A,2.6);{const d=.05*Math.pow(sin(PI*f),.7);p.push([s[0]*(a+.012+d),.94-.085*sin(PI*f),s[1]*(b+.014+d)])}}add(tubo(p,.0052,t=>.72+.55*abs(sin(t*PI*15)),75,6),0,'#d5d9df',null,(x,y)=>[18,20,.3*ss(.94,.86,y),.4*ss(.94,.86,y)],4.3)}}
    if(R.meia)lado(tubao(y=>{const s=pele2(y);return[s[0]+.007,s[1]+.007,x,s[3]]},passos(.05,.275,14),{m:22,n:2.6,vira:0,virT:1,dob:(a,y)=>.0035*sin(y*120+sin(a)*1.5)*ss(.2,.09,y)+(y>.225?.002*cos(a*20):0)}),wP,(X0,y)=>y>.242&&y<.254||y>.216&&y<.228?dk(R.meia,.42):R.meia,null,null,.4);
    for(const g of tenis(R.sap,fem))lado(g.translate(x,0,0),7,null,null,null,(x,y)=>y<.0005?-3:.2)}
  for(const g of D)L.push(g,espelha(g));
  return fuse(L,[['position',3],['normal',3],['uv',2],['color',3],['skinIndex',4],['skinWeight',4],['pano',2]])}
function tenis(c,fem){ // tênis grandão de rua: a planta é de pé (bico redondo), a sola tem camadas e o cano sobe inclinado
  const k=fem?1.12:1.3,esc=!claro(c),p=c,a=esc?lt(c,.17):'#d8d2c5',b=esc?lt(c,.32):'#aeb3bd',s='#fbf8f1',cad=esc?'#eceae4':'#ffffff';
  const casco=(S,nu,cor,mei=0,ab=PI,of=0)=>{const g=grid(nu,S.length-1,(u,v)=>{let[y,w,l,zc]=S[Math.round(v*(S.length-1))],q=quina(mei+(.5-u)*2*ab,2.5),z=q[1];w+=of;l+=of;return[q[0]*w*(1+.07*ss(.1,-.55,z)-.1*ss(-.55,-1,z)-.05*ss(-.1,.5,z)),y,zc+z*l]});return tint(g,cor)};
  const placa=(y0,y1,w,l,cor)=>casco([[y0,.0004,.0004,-.05],[y0,w*.96,l*.98,-.05],[y0+.004,w,l,-.05],[y1-.004,w,l,-.05],[y1,w*.95,l*.975,-.05]],36,cor);
  const CAN=[[.03,.061,.137,-.05],[.048,.0625,.1385,-.05],[.066,.0615,.134,-.047],[.082,.0595,.122,-.038],[.097,.0575,.106,-.026],[.112,.0545,.088,-.011],[.127,.051,.071,.004],[.142,.0475,.0595,.0145],[.153,.046,.055,.018],[.156,.042,.051,.018],[.146,.036,.044,.018]],F=[];for(let i=0;i<CAN.length-1;i++)for(let t=0;t<2;t++)F.push(perfil(CAN.slice(0,9).concat([[.1535,.0455,.0545,.018]]),CAN[i][0]+(CAN[i+1][0]-CAN[i][0])*t/2)&&CAN[i].map((v,n)=>v+(CAN[i+1][n]-v)*t/2));F.push(CAN[CAN.length-1]);
  const corpo=casco(F,52,(x,y,z)=>{const la=abs(x)>.028,d=z+.62*(y-.05);let q=p;if(y>.146)q=dk(a,.6);return y<.045?dk(q,.78):q});
  const frente=y=>{const s=perfil(CAN.slice(0,9),y);return[-s[1]+s[2],s[0]]},G=[casco(F.slice(1,9),22,a,0,.98,.0022),casco(F.slice(1,15),18,a,PI,.8,.0022),placa(0,.014,.069,.147,esc?'#1b1d22':'#b98a56'),placa(.011,.04,.0685,.1465,s),placa(.026,.031,.0698,.1478,b),corpo,tint(bloco(.05,.07,.02,.46,4).rotateX(-.42).translate(0,.149,-.036),a)];
  for(const x of[-1,1])for(const d of[-.022,.012]){const l=[-.0075,0,.0075].map(o=>Array.from({length:9},(_,i)=>{const y=.05+i*.0078,z0=d+o-.62*(y-.05),s=perfil(CAN.slice(0,9),y),zz=(z0-s[2])/s[1];let lo=.2,hi=PI-.2;for(let n=0;n<14;n++){const m=(lo+hi)/2;if(quina(m,2.5)[1]<zz)lo=m;else hi=m}const q=quina(lo,2.5);return[x*(q[0]*s[0]*(1+.07*ss(.1,-.55,q[1])-.05*ss(-.1,.5,q[1]))+(o?.0:.0028)),y,z0]})),g=grid(2,8,(u,v)=>l[x>0?u*2:2-u*2][v*8]);G.push(tint(g,b))}
  for(let i=0;i<4;i++){const y=.133-i*.0135,[z]=frente(y),[z2]=frente(y-.006);G.push(tint(tubo([[-.031,y-.004,z+.012],[-.018,y+.0035,z-.0005],[0,y+.005,z-.0025],[.018,y+.0035,z-.0005],[.031,y-.004,z+.012]],.0044,null,10,6),cad))}
  const[z0]=frente(.139);for(const x of[-1,1])G.push(tint(tubo([[0,.146,z0-.004],[x*.022,.158,z0-.012],[x*.034,.143,z0-.014],[x*.01,.143,z0-.007]],.0036,null,12,5),cad),tint(tubo([[0,.145,z0-.005],[x*.012,.13,z0-.02],[x*.018,.116,z0-.026]],.0034,null,8,5),cad));
  return G.map(g=>g.scale(k,k,k))}
function telaCorpo(cv,c,R){ // pinta tronco (em cima à esquerda), calça (à direita), mangas (embaixo) e a camiseta de dentro
  const g=cv.getContext('2d'),o=R.o,z=cv.width/1024;g.setTransform(z,0,0,z,0,0);const em=(x,y,f)=>{g.save();g.beginPath();g.rect(x,y,512,512);g.clip();g.translate(x,y);f();g.restore()};ret(g,'#ffffff',0,0,1024,1024);em(0,0,()=>o.d(g,c));
  em(512,0,()=>{const k=R.corP;pano(g,k);g.globalAlpha=.4;for(const x of[128,384])linha(g,dk(k,.45),3,[[x,0],[x,512]]);g.globalAlpha=1;if(o.j)o.j(g,k);else{ponto(g,dk(k,.6),[[122,0],[122,512]]);ponto(g,dk(k,.6),[[390,0],[390,512]]);ret(g,dk(k,.8),0,488,512,4)}});
  if(R.corM)em(0,512,()=>{const k=R.corM;pano(g,k);if(o.m)o.m(g,k,c)});
  if(o.di)em(512,512,()=>o.di(g,c));ret(g,'#ffffff',1010,1010,14,14)}

/* ---------- cabeça montada ---------- */
const CAB=new Map(); // guarda os últimos 24 cabelos montados
function cabelo(i,k=0,bon=0){ // k = cor; bon = com boné: o que fica acima da borda é preso debaixo da copa
  i=HAIR[i]?i:0;const ch=i+'|'+k+'|'+bon;if(CAB.has(ch))return CAB.get(ch);if(CAB.size>23){const[k0,g0]=CAB.entries().next().value;CAB.delete(k0);g0.dispose()}
  const L=HAIR[i].f(bon).map(g=>{if(!g.attributes.color){const P=g.attributes.position,C=new Float32Array(P.count*3);for(let j=0;j<P.count;j++){const x=P.getX(j),y=P.getY(j),z=P.getZ(j),s=Math.atan2(x,-z);C[j*3]=.84+.1*sin(s*26)+.09*sin(s*11+2)+.12*ss(-.6,1.1,y)}g.setAttribute('color',new T.BufferAttribute(C,3))}return g});
  const h=macia(fuse(L,[['position',3],['normal',3],['color',3]]));if(!bon)coroa(h);const P=h.attributes.position,C=h.attributes.color,n=P.count,a=col(CABELOS[k][1]),b=CABELOS[k][2]?col(CABELOS[k][2]):a,I=new Float32Array(n*4),W=new Float32Array(n*4),Q=new Float32Array(n*2);
  for(let j=0;j<n;j++){let x=P.getX(j),y=P.getY(j),z=P.getZ(j);const r=hypot(x,y,z)||1;let fora=r/raioC(x/r,y/r,z/r),s=C.getX(j);
    if(bon){const Y=BORDA(Math.atan2(x,-z)),m=1.03+max(0,Y-.03-y)*.75;if(fora>m){const q=m/fora;x*=q;y*=q;z*=q;P.setXYZ(j,x,y,z);fora=m}s*=.55+.45*ss(Y+.02,Y-.24,y)}
    const t=b===a?0:ss(-.2,-.9,y)+(i?0:.8*ss(1.12,1.3,fora));C.setXYZ(j,(a.r+(b.r-a.r)*min(1,t))*s,(a.g+(b.g-a.g)*min(1,t))*s,(a.b+(b.b-a.b)*min(1,t))*s);/* 0 cabeça, 1 comprimento pendurado, 2 pontas soltas do cabelo curto, 3 ponta de baixo do comprido */const q=ss(-.55,-1.5,y),q3=ss(-1.4,-2.8,y)*.9,tp=(1-q)*(bon&&y>-.05?0:min(.95,.75*ss(1.07,1.4,fora)+.45*ss(.3,-.6,y)*ss(1.07,1.15,fora)));I[j*4+1]=1;I[j*4+2]=2;I[j*4+3]=3;W[j*4+3]=q*q3;Q[j*2]=q*4.6;W[j*4+1]=q*(1-q3);W[j*4+2]=tp;W[j*4]=1-q-tp}
  if(bon)h.computeVertexNormals();h.setAttribute('skinIndex',new T.BufferAttribute(I,4));h.setAttribute('skinWeight',new T.BufferAttribute(W,4));h.setAttribute('pano',new T.BufferAttribute(Q,2));CAB.set(ch,h);return h}
/* orelha de boneco: um disco macio com a borda gordinha e a concha para dentro, sem as voltas de uma orelha de gente */
const orelha=s=>{const PR=[[0,.03],[.3,.028],[.5,.034],[.62,.055],[.74,.09],[.87,.098],[.97,.075],[1,.03],[.93,-.06]],g=grid(28,24,(u,v)=>{const a=u*2*PI*s,i=min(PR.length-2,v*(PR.length-1)|0),t=v*(PR.length-1)-i,r=PR[i][0]+(PR[i+1][0]-PR[i][0])*t,h=PR[i][1]+(PR[i+1][1]-PR[i][1])*t,sy=sin(a),cz=cos(a),z=cz*r*.155*(1+.12*sy);return[s*(.985+h+z*.28),-.1+sy*r*.2*(1+.06*sy),.045+z]});
  const U=g.attributes.uv,C=new Float32Array(U.count*3);for(let i=0;i<U.count;i++){const v=U.getY(i),q=1-.34*ss(.62,.2,v)-.12*ss(.9,1,v);C[i*3]=q;C[i*3+1]=q*(1-.1*ss(.62,.2,v));C[i*3+2]=q*(1-.12*ss(.62,.2,v))}g.setAttribute('color',new T.BufferAttribute(C,3));return g};
const CABECA=(()=>{const g=caixa(new T.SphereGeometry(1,48,36));tint(g,'#ffffff');{const P=g.attributes.position,C=g.attributes.color;for(let i=0;i<P.count;i++){const y=P.getY(i),q=1-.2*ss(-.72,-.97,y);C.setXYZ(i,q,q*(1-.04*ss(-.7,-.97,y)),q*(1-.05*ss(-.7,-.97,y)))}}return fuse([g,orelha(1),orelha(-1)],[['position',3],['normal',3],['color',3]])})(),ROSTO=grid(20,20,(u,v)=>{const x=(u-.5)*1.6,y=(v-.5)*1.6;return[-x*CX[0],y*CX[1],-Math.pow(1-Math.pow(abs(x),NC)-Math.pow(abs(y),NC),1/NC)*CX[2]*1.008]});
const cabeca=(a,g,c)=>pack([...(HATS[a]||HATS[0]).f(c),...(FACES[g]||FACES[0]).f(c)]);
const CARAS={normal:0,pisca:1,brabo:2,feliz:3,morto:4}; // lugar de cada expressão na tela 3x2 do rosto
function rosto(g,fem,modo,tapado){ // modo 0 sombra (olho branco), 1 pele clara, 2 pele escura; tapado = de máscara, sem boca
  const Q=384,z=g.canvas.width/(Q*3),E=modo?'#17110f':'#ffffff',S=modo===0?'#ffffff':modo===2?'#120c0a':fem?'#4a2c1c':'#1c1513',B=modo===0?'#ffffff':modo===2?'#2a120c':'#6b3a2c';g.setTransform(z,0,0,z,0,0);g.clearRect(0,0,Q*3,Q*2);g.lineCap=g.lineJoin='round';
  const el=(c,x,y,a,b,r=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fill()};
  const traco=(c,p,w)=>{ // risco de pincel: fino nas pontas, cheio no meio. p = começo, controle, fim
    const N=22,A=[],C=[];for(let i=0;i<=N;i++){const t=i/N,u=1-t,x=u*u*p[0]+2*u*t*p[2]+t*t*p[4],y=u*u*p[1]+2*u*t*p[3]+t*t*p[5],dx=2*u*(p[2]-p[0])+2*t*(p[4]-p[2]),dy=2*u*(p[3]-p[1])+2*t*(p[5]-p[3]),l=hypot(dx,dy)||1,h=w*(.22+.78*Math.pow(sin(PI*t),.6))/2;A.push([x-dy/l*h,y+dx/l*h]);C.unshift([x+dy/l*h,y-dx/l*h])}g.fillStyle=c;g.beginPath();[...A,...C].forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fill()};
  for(let n=0;n<5;n++){g.save();g.beginPath();g.rect(n%3*Q,(n/3|0)*Q,Q,Q);g.clip();g.translate(n%3*Q+Q/2,(n/3|0)*Q+Q/2);
    for(const s of[-1,1]){g.save();g.scale(s,1);const x=fem?104:102,y=14,w=fem?28:26,h=fem?46:42,fecha=n===1||n===3||n===4,tr=(c,l,f)=>{g.strokeStyle=c;g.lineWidth=l;g.beginPath();f();g.stroke()};
      if(modo){const r=g.createRadialGradient(x+22,78,2,x+22,78,34),q=(fem?.34:.17)+(n===3?.1:0);r.addColorStop(0,`rgba(255,96,84,${q})`);r.addColorStop(1,'rgba(255,96,84,0)');g.fillStyle=r;g.fillRect(x-14,44,72,68)}
      if(n===4)tr(E,12,()=>{g.moveTo(x+24,y-18);g.lineTo(x-16,y+2);g.lineTo(x+24,y+22)});
      else if(fecha){if(n===3)traco(E,[x-32,y+13,x,y-32,x+32,y+13],15);else traco(E,[x-31,y+5,x,y+25,x+32,y+3],13);if(fem)for(const[a,b,c,d]of n===3?[[25,4,40,-6],[30,11,45,5]]:[[22,12,34,24],[30,6,43,13]])traco(E,[x+a,y+b,x+(a+c)/2+2,y+(b+d)/2,x+c,y+d],8)}
      else{if(modo){el('rgba(60,25,15,.16)',x+2,y+5,w+14,h+4);const q=g.createLinearGradient(0,y-h,0,y+h);q.addColorStop(0,'#d9cfc8');q.addColorStop(.38,'#fdfaf6');q.addColorStop(1,'#fffdfa');el(q,x+3,y+2,w+10,h-1)}
        el(E,x,y,w,h);
        if(modo){const cx=x,cy=y+3,k=g.createLinearGradient(0,y-h*.5,0,y+h);k.addColorStop(0,'#3a2114');k.addColorStop(.5,fem?'#7d4a28':'#6d4226');k.addColorStop(1,fem?'#d58c4b':'#b9773f');el(k,cx,cy,w-4,h-6);g.save();g.beginPath();g.ellipse(cx,cy,w-4,h-6,0,0,7);g.clip();g.strokeStyle='rgba(255,206,150,.26)';g.lineWidth=2;for(let i=0;i<22;i++){const a=i/22*2*PI;g.beginPath();g.moveTo(cx+cos(a)*w*.55,cy+sin(a)*h*.55);g.lineTo(cx+cos(a)*w,cy+sin(a)*h);g.stroke()}const m=g.createLinearGradient(0,y-h,0,y-h*.1);m.addColorStop(0,'rgba(12,6,4,.85)');m.addColorStop(1,'rgba(12,6,4,0)');g.fillStyle=m;g.fillRect(x-w,y-h,w*2,h);g.restore();
          el('#0d0807',cx,cy,w*.47,h*.5);el('#ffffff',x-9,y-17,9.5,12.5,.25);el('rgba(255,255,255,.85)',x+9,y+20,4.6,5.6);el('rgba(255,232,205,.35)',x,y+h-14,w*.5,5)}
        if(fem){traco(E,[x-38,y-20,x-4,y-66,x+42,y-16],19);for(const[a,b,c,d]of[[34,-26,58,-40],[24,-38,42,-60],[39,-13,60,-18]])traco(E,[x+a-4,y+b+2,x+(a+c)/2+3,y+(b+d)/2+4,x+c,y+d],10);if(modo)traco('rgba(74,44,28,.42)',[x-26,y-58,x+4,y-76,x+34,y-52],5)}
        else{traco(E,[x-35,y-28,x-2,y-58,x+38,y-25],16);if(modo)traco('rgba(60,30,18,.34)',[x-24,y-58,x+2,y-70,x+30,y-54],4)}
        if(modo)traco('rgba(60,30,18,.4)',[x-20,y+h+3,x+2,y+h+10,x+27,y+h-2],5)}
      const u=n===2?10:n===3?-14:0;if(fem){n===2?traco(S,[x-42,-50,x-2,-66,x+38,-78],13):traco(S,[x-37,-68+u,x+2,-100+u,x+44,-62+u],13)}
      else{const d=n===3?16:0;g.save();g.translate(0,u);g.fillStyle=S;g.beginPath();g.moveTo(x-57,-30-d);g.quadraticCurveTo(x-10,-62-d*.3,x+42,-83+d*.4);g.quadraticCurveTo(x+56,-80+d*.4,x+56,-66+d*.4);g.quadraticCurveTo(x+4,-46-d*.3,x-48,-7-d);g.quadraticCurveTo(x-60,-14-d,x-57,-30-d);g.closePath();g.fill();if(modo){g.strokeStyle=modo===2?'rgba(120,80,60,.35)':'rgba(150,104,80,.38)';g.lineWidth=2.4;for(let i=0;i<7;i++){const t=i/6,a=x-44+t*88,b=-24-t*48-d*(1-t);g.beginPath();g.moveTo(a,b+4);g.lineTo(a+12,b-12);g.stroke()}}g.restore()}
      g.restore()}
    if(!tapado){if(modo&&n!==2){el('rgba(110,50,34,.13)',0,149,fem?15:19,5)}
      if(n===2){g.fillStyle='#4a1014';g.beginPath();g.moveTo(-30,121);g.quadraticCurveTo(0,99,30,121);g.quadraticCurveTo(31,141,22,147);g.quadraticCurveTo(0,158,-22,147);g.quadraticCurveTo(-31,141,-30,121);g.closePath();g.fill();g.save();g.clip();g.fillStyle='#fffdf8';g.fillRect(-32,98,64,18);el('#e8606a',0,156,20,13);g.restore();traco(modo?'#3a1512':'#fff',[-34,122,0,95,34,122],8);if(modo)traco('rgba(58,21,18,.75)',[-22,149,0,161,22,149],5)}
      else if(n===3){traco(B,[-37,114,0,157,37,114],11);if(modo)for(const s of[-1,1])traco(B,[s*33,109,s*41,113,s*42,120],5)}
      else if(n===4)traco(B,[-24,137,0,115,24,137],10);
      else{fem?traco(B,[-19,125,0,137,19,125],10):traco(B,[-24,128,2,130,25,124],10);if(modo&&fem)el('rgba(224,84,92,.34)',0,136,10,4)}}
    g.restore()}}

const num=(g,c,b,n,x0,y,s)=>{const x=0;g.save();g.translate(x0,0);g.scale(.62,1);g.font=`900 ${s}px Impact,"Arial Black",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineWidth=s*.12;g.strokeStyle=b;g.strokeText(n,x,y);g.fillStyle=c;g.fillText(n,x,y);g.restore()};
/* ---------- pinturas de arma ---------- */ // tela 512x512 que se repete
const volta=f=>(g,x,y,...r)=>{for(const a of[-512,0,512])for(const b of[-512,0,512]){g.save();g.translate(x+a,y+b);f(g,...r);g.restore()}};
let sem=7;const rn=()=>(sem=(sem*16807)%2147483647)/2147483647; // sorteio fixo: a pintura sai igual nos dois aparelhos
const mancha=volta((g,c,r,q)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<=9;i++){const a=i/9*2*PI,d=r*(.7+.4*abs(sin(q+i%9*2.3)));i?g.lineTo(cos(a)*d*1.5,sin(a)*d*.8):g.moveTo(cos(a)*d*1.5,sin(a)*d*.8)}g.fill()});
const camu=(...cs)=>g=>{ret(g,cs[0],0,0,512,512);for(let k=1;k<cs.length;k++)for(let i=0;i<13;i++)mancha(g,rn()*512,rn()*512,cs[k],36+rn()*34,rn()*9)};
const bol=volta((g,c,r)=>disco(g,c,0,0,r)),cor=volta((g,c,s)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,.8*s);g.bezierCurveTo(-1.5*s,-.2*s,-.8*s,-1.2*s,0,-.4*s);g.bezierCurveTo(.8*s,-1.2*s,1.5*s,-.2*s,0,.8*s);g.fill()}),est=volta((g,c,r)=>estr(g,c,0,0,r));
const SKINS=[
 {n:'Original'},
 {n:'Ouro',me:.95,ro:.24,mid:'#fff0b0',d:g=>{ret(g,'#ffbe2e',0,0,512,512);for(let i=0;i<60;i++){g.globalAlpha=.16;linha(g,i%2?'#fff':'#a86800',2,[[rn()*512,rn()*512],[rn()*512,rn()*512]])}g.globalAlpha=1}},
 {n:'Rosé',me:.9,ro:.28,mid:'#ffe2da',d:g=>{ret(g,'#f0907f',0,0,512,512);for(let i=0;i<30;i++)cor(g,rn()*512,rn()*512,'#ffc2b4',10+rn()*8)}},
 {n:'Selva',d:camu('#5f7440','#2f4427','#8a7a49','#1f2a1c')},
 {n:'Deserto',d:camu('#d8b981','#a9804c','#efdcb0','#7a5a36')},
 {n:'Neve',d:camu('#eef2f5','#b9c6d2','#8496a8','#ffffff')},
 {n:'Camuflado rosa',d:camu('#ff8fc0','#e0488f','#ffd0e4','#8c2a5e')},
 {n:'Tigre',d:g=>{ret(g,'#ff9420',0,0,512,512);for(let i=0;i<12;i++)for(const o of[-512,0,512]){const x=i*43,y=i%2*256;poli(g,'#1b1512',[[x,y+o],[x+20,y+90+o],[x+5,y+215+o],[x+30,y+100+o],[x+24,y+o]]);poli(g,'#1b1512',[[x+20,y+256+o],[x+36,y+330+o],[x+22,y+420+o],[x+46,y+340+o]])}}},
 {n:'Oncinha',d:g=>{ret(g,'#e9b45c',0,0,512,512);for(let y=0;y<8;y++)for(let x=0;x<8;x++){const a=x*64+(y%2)*32+rn()*14,b=y*64+rn()*14,r=17+rn()*6;bol(g,a,b,'#a8662a',r);for(let k=0;k<4;k++){const q=k*1.6+rn();bol(g,a+cos(q)*r,b+sin(q)*r*.9,'#2a1a10',8+rn()*3)}}}},
 {n:'Zebra',d:g=>{ret(g,'#f6f3ec',0,0,512,512);for(let i=0;i<8;i++)for(const o of[-512,0,512]){g.fillStyle='#17181b';g.beginPath();for(let y=0;y<=512;y+=16)g.lineTo(i*64+o+14*sin(y/512*4*PI+i)+(y?0:0),y);for(let y=512;y>=0;y-=16)g.lineTo(i*64+o+30+10*sin(y/512*6*PI+i*2),y);g.fill()}}},
 {n:'Chamas',d:g=>{ret(g,'#1c1a20',0,0,512,512);for(const[c,h,k]of[['#d8201c',330,0],['#ff7a1a',240,40],['#ffd23f',140,20]])for(const o of[-512,0,512]){g.fillStyle=c;g.beginPath();g.moveTo(o,512);for(let i=0;i<8;i++){const x=i*64+o;g.quadraticCurveTo(x+6,512-h*.5,x+30,512-h*(.7+.3*sin(i*2.5+k)));g.quadraticCurveTo(x+40,512-h*.4,x+64,512-h*.28)}g.lineTo(512+o,512);g.fill()}},esc:.16},
 {n:'Galáxia',me:.35,ro:.3,mid:'#c9b8ff',d:g=>{ret(g,'#1a1440',0,0,512,512);for(let i=0;i<22;i++){const x=rn()*512,y=rn()*512,r=70+rn()*80,c=['255,70,190','70,120,255','130,60,230'][i%3];for(const a of[-512,0,512])for(const b of[-512,0,512]){const k=g.createRadialGradient(x+a,y+b,0,x+a,y+b,r);k.addColorStop(0,`rgba(${c},.42)`);k.addColorStop(1,`rgba(${c},0)`);g.fillStyle=k;g.fillRect(x+a-r,y+b-r,r*2,r*2)}}for(let i=0;i<150;i++)bol(g,rn()*512,rn()*512,'#fff',1+rn()*2.4);for(let i=0;i<9;i++)est(g,rn()*512,rn()*512,'#fff6c8',9+rn()*8)}},
 {n:'Néon',ro:.35,mid:'#2be8ff',poly:'#14162a',d:g=>{ret(g,'#14162a',0,0,512,512);for(let i=0;i<8;i++){linha(g,i%2?'#ff2fd0':'#1fe6ff',9,[[0,i*64+32],[180,i*64+32],[230,i*64+64],[512,i*64+64]]);linha(g,i%2?'#ff2fd0':'#1fe6ff',9,[[i*128,0],[i*128,20]])}for(let i=0;i<14;i++)bol(g,rn()*512,rn()*512,'#f6ff3f',9)}},
 {n:'Brasil',d:g=>{ret(g,'#1c9a45',0,0,512,512);for(const[x,y]of[[128,128],[384,384]]){poli(g,'#ffd21f',[[x-118,y],[x,y-84],[x+118,y],[x,y+84]]);disco(g,'#20489c',x,y,46);linha(g,'#fff',9,[[x-44,y-6],[x,y-12],[x+44,y+10]])}for(const[x,y]of[[384,128],[128,384]])estr(g,'#ffd21f',x,y,34)},poly:'#20489c'},
 {n:'Arco-íris',esc:.62,d:g=>{for(let x=0;x<512;x++)ret(g,`hsl(${x/512*360} 92% 58%)`,x,0,1,512);for(let i=0;i<40;i++)est(g,rn()*512,rn()*512,'rgba(255,255,255,.8)',5+rn()*6)},mid:'#ffffff'},
 {n:'Corações',d:g=>{ret(g,'#ffb3d1',0,0,512,512);for(let y=0;y<6;y++)for(let x=0;x<6;x++)cor(g,x*85.3+(y%2)*42,y*85.3+40,y%2?'#ff3f7f':'#ffffff',25)},poly:'#c22a68'},
 {n:'Gelo',me:.5,ro:.12,mid:'#e6fbff',d:g=>{ret(g,'#a6e4fa',0,0,512,512);for(let i=0;i<34;i++){const x=rn()*512,y=rn()*512,r=40+rn()*60,q=rn()*6;g.globalAlpha=.5;poli(g,i%2?'#e8fbff':'#5db7e4',[[x+cos(q)*r,y+sin(q)*r],[x+cos(q+2)*r,y+sin(q+2)*r],[x+cos(q+3.6)*r,y+sin(q+3.6)*r]])}g.globalAlpha=1}},
 {n:'Dragão',me:.45,ro:.36,mid:'#ffc531',d:g=>{ret(g,'#5a0f14',0,0,512,512);for(let y=8;y>=0;y--)for(let x=-1;x<9;x++){const a=x*64+(y%2)*32,b=y*64;disco(g,'#3a070c',a+32,b+4,37);disco(g,(x+y)%3?'#c81e2e':'#e8432a',a+32,b,33);g.globalAlpha=.4;disco(g,'#ff9a6a',a+26,b+8,12);g.globalAlpha=1}}},
 {n:'Quadrinhos',d:g=>{ret(g,'#ffd21f',0,0,512,512);for(let y=0;y<16;y++)for(let x=0;x<16;x++)disco(g,'#ff7a1a',x*32+(y%2)*16,y*32,4+y%8);for(const[x,y,t,c]of[[140,130,'!','#ec1c2c'],[380,380,'!','#1f6fd8']]){poli(g,'#17181b',Array.from({length:22},(_,i)=>{const a=i/22*2*PI,r=i%2?82:124;return[x+cos(a)*r,y+sin(a)*r*.8]}));poli(g,'#fff',Array.from({length:22},(_,i)=>{const a=i/22*2*PI,r=i%2?74:112;return[x+cos(a)*r,y+sin(a)*r*.8]}));num(g,c,'#17181b',t,x,y,104)}},poly:'#1f6fd8'},
 {n:'Xadrez',d:g=>{for(let y=0;y<8;y++)for(let x=0;x<8;x++)ret(g,(x+y)%2?'#17181b':'#f6f3ec',x*64,y*64,64,64)},poly:'#c81e2e',mid:'#ff5a4a'},
 {n:'Grafite',d:g=>{ret(g,'#5a5f69',0,0,512,512);const C=['#ff2f7f','#2fe0c0','#ffd21f','#7f5aff','#ff7a1a','#5fe03f'];for(let i=0;i<20;i++){const x=rn()*512,y=rn()*512,c=C[i%6];bol(g,x,y,c,18+rn()*26);for(let k=0;k<9;k++)bol(g,x+(rn()-.5)*110,y+(rn()-.5)*110,c,2+rn()*6);ret(g,c,x-3,y,6,50+rn()*50)}for(let i=0;i<6;i++){const x=rn()*420+40,y=rn()*420+40;linha(g,'#fff',10,Array.from({length:7},(_,k)=>[x+k*13,y+(k%2?-22:22)]))}}},
 {n:'Melancia',esc:.2,d:g=>{ret(g,'#ff4f5e',0,0,512,512);for(let i=0;i<34;i++){const x=rn()*512,y=130+rn()*250;g.fillStyle='#1b1512';g.beginPath();g.ellipse(x,y,6,12,.3,0,7);g.fill()}ret(g,'#f3ffd8',0,0,512,96);ret(g,'#2f9a45',0,0,512,66);for(let i=0;i<8;i++)ret(g,'#1d6b30',i*64+10,0,26,60);ret(g,'#f3ffd8',0,430,512,20);ret(g,'#2f9a45',0,450,512,62)},poly:'#1d6b30'},
 {n:'Degradê',me:.9,ro:.17,esc:.36,mid:'#ffe9a8',poly:'#3a2440',d:g=>{const k=g.createLinearGradient(0,0,512,0);[[0,'#ff4fa3'],[.22,'#c43bd6'],[.42,'#5a49ff'],[.58,'#c43bd6'],[.74,'#ff4a7a'],[.88,'#ffc22e'],[1,'#ff4fa3']].forEach(q=>k.addColorStop(...q));g.fillStyle=k;g.fillRect(0,0,512,512)}},
 {n:'Safira',me:.92,ro:.14,esc:.3,mid:'#bfe0ff',poly:'#101a34',d:g=>{ret(g,'#0b3fc4',0,0,512,512);for(let i=0;i<34;i++){const x=rn()*512,y=rn()*512,r=50+rn()*90,c=['20,170,255','8,16,96','90,60,255','0,220,255'][i%4];for(const a of[-512,0,512])for(const b of[-512,0,512]){const k=g.createRadialGradient(x+a,y+b,0,x+a,y+b,r);k.addColorStop(0,`rgba(${c},.55)`);k.addColorStop(1,`rgba(${c},0)`);g.fillStyle=k;g.fillRect(x+a-r,y+b-r,r*2,r*2)}}}},
 {n:'Damasco',me:.95,ro:.26,esc:.2,mid:'#e9edf2',poly:'#4a3020',d:g=>{ret(g,'#9aa3ad',0,0,512,512);for(let i=0;i<32;i++){g.strokeStyle=i%2?'#59616b':'#d6dce3';g.lineWidth=5+rn()*5;g.beginPath();for(let x=-8;x<=520;x+=8)g.lineTo(x,i*16+15*sin(x/512*2*PI+i*.25)+8*sin(x/512*6*PI+i*.7));g.stroke()}}},
 {n:'Rubi',me:.92,ro:.14,esc:.3,mid:'#ffc4c4',poly:'#2a0a10',d:g=>{ret(g,'#c40c26',0,0,512,512);for(let i=0;i<34;i++){const x=rn()*512,y=rn()*512,r=50+rn()*90,c=['255,60,70','70,0,16','255,20,110','150,0,20'][i%4];for(const a of[-512,0,512])for(const b of[-512,0,512]){const k=g.createRadialGradient(x+a,y+b,0,x+a,y+b,r);k.addColorStop(0,`rgba(${c},.55)`);k.addColorStop(1,`rgba(${c},0)`);g.fillStyle=k;g.fillRect(x+a-r,y+b-r,r*2,r*2)}}}},
 {n:'Teia',me:.6,ro:.3,esc:.22,mid:'#ff5a5a',poly:'#1a1012',d:g=>{ret(g,'#a3101c',0,0,512,512);for(const[x,y]of[[128,128],[384,384]])for(const a of[-512,0,512])for(const b of[-512,0,512]){for(let k=0;k<12;k++){const q=k/12*2*PI;linha(g,'#160a0c',5,[[x+a,y+b],[x+a+cos(q)*250,y+b+sin(q)*250]])}for(let r=40;r<250;r+=42)linha(g,'#160a0c',4,Array.from({length:25},(_,k)=>{const q=k/24*2*PI,m=k%2?.9:1;return[x+a+cos(q)*r*m,y+b+sin(q)*r*m]}))}}}];
const TELA=[];function telaArma(i){if(TELA[i])return TELA[i];sem=7+i*991;const e=document.createElement('canvas');e.width=e.height=512;SKINS[i].d(e.getContext('2d'));const t=new T.CanvasTexture(e);t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return TELA[i]=t}
return{CORES,CABELOS,PELES,HAIR,HATS,FACES,OUTFITS,SKINS,roupa,corpo,telaCorpo,cabelo,cabeca,rosto,CARAS,CABECA,ROSTO,MED,OY,BR,QY,PE,telaArma};
};
