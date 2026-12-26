/* Ateliê do Duelo Palito: roupas, cabelos, chapéus, acessórios e pinturas de arma.
   Só formas e desenhos; quem veste o boneco e pinta a arma é o index.html.
   As listas são guardadas pela posição: para criar algo novo, acrescente no FIM da lista. */
window.ROUPAS=function(T,fuse){
'use strict';
const {PI,sin,cos,min,max,abs,random,hypot,sqrt}=Math,V=(x,y,z)=>new T.Vector3(x,y,z),clamp=(v,a,b)=>min(b,max(a,v)),ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const col=h=>new T.Color(h).convertSRGBToLinear(),mix=(a,b,t)=>'#'+new T.Color(a).lerp(new T.Color(b),t).getHexString(),dk=(h,f=.62)=>mix(h,'#0c0d12',1-f),lt=(h,f=.4)=>mix(h,'#ffffff',f);
const claro=h=>{const c=new T.Color(h);return c.r*.3+c.g*.59+c.b*.11>.55},opp=h=>claro(h)?'#23252b':'#fbf6ea';

/* ---------- cores ---------- */
const CORES=[['Azul','#1f86e8'],['Vermelho','#ec3a1c'],['Rosa','#ff6fae'],['Amarelo','#ffc21f'],['Verde','#2fa84f'],['Roxo','#8a4fe0'],['Turquesa','#19b8b0'],['Laranja','#ff8a1f'],['Preto','#2a2c33'],['Branco','#f3f0e7'],['Cinza','#8b929c'],['Marrom','#7a4a2a'],['Vinho','#8c1c3a'],['Marinho','#22396e']];
const CABELOS=[['Preto','#1d1a1e'],['Castanho','#6a3a20'],['Castanho claro','#9a6234'],['Loiro','#e9bf62'],['Ruivo','#c8481c'],['Platinado','#ece6da'],['Rosa','#ff7fb8'],['Azul','#2f7de0'],['Verde','#3fb56a'],['Roxo','#8d52d8'],['Vermelho','#d8202e'],['Grisalho','#8f8f96']];
const PELES=[['Palito','#17181b'],['Papel','#fbf1e6'],['Clara','#f6d3b3'],['Morena','#d9a273'],['Parda','#a86c42'],['Negra','#6b4029'],['Retinta','#3f261b'],['Alien','#7fd069'],['Fantasma','#a9c8ee'],['Robô','#9aa3ad']];

/* ---------- formas ---------- */
const tint=(g,c)=>{const n=g.attributes.position.count,A=new Float32Array(n*3),k=typeof c==='string'?col(c):null,P=g.attributes.position;for(let i=0;i<n;i++){const q=k||col(c(P.getX(i),P.getY(i),P.getZ(i)));A[i*3]=q.r;A[i*3+1]=q.g;A[i*3+2]=q.b}g.setAttribute('color',new T.BufferAttribute(A,3));return g};
const pack=L=>L.length?fuse(L,[['position',3],['normal',3],['color',3]]):null;
const at=(g,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);if(rz)g.rotateZ(rz);return g.translate(x,y,z)};
const box=(w,h,d)=>new T.BoxGeometry(w,h,d),bola=(r,a=16,b=12)=>new T.SphereGeometry(r,a,b),cil=(a,b,h,n=16,o=false)=>new T.CylinderGeometry(a,b,h,n,1,o),cone=(r,h,n=12)=>new T.ConeGeometry(r,h,n),aro=(r,t,n=28,l=2*PI)=>new T.TorusGeometry(r,t,8,n,l);
const ovo=(x,y,z,n=16)=>bola(1,n,12).scale(x,y,z);
const grid=(nu,nv,f)=>{const g=new T.PlaneGeometry(1,1,nu,nv),P=g.attributes.position,U=g.attributes.uv;for(let i=0;i<P.count;i++){const p=f(U.getX(i),U.getY(i));P.setXYZ(i,p[0],p[1],p[2])}g.computeVertexNormals();return g};
const torno=(pts,n=32)=>{const g=new T.LatheGeometry(pts.map(q=>new T.Vector2(q[0],q[1])),n);return g};
const tubo=(pts,r,rf,n=16,m=8)=>{const g=new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),n,1,m,false),A=g.attributes.position,C=g.parameters.path;for(let i=0;i<=n;i++){const c=C.getPointAt(i/n),q=r*(rf?rf(i/n):1);for(let j=0;j<=m;j++){const k=i*(m+1)+j;A.setXYZ(k,c.x+(A.getX(k)-c.x)*q,c.y+(A.getY(k)-c.y)*q,c.z+(A.getZ(k)-c.z)*q)}}g.computeVertexNormals();return g};
const casca=(r,a0,al,t0,tl,n=24,m=12)=>new T.SphereGeometry(r,n,m,1.5*PI+a0,al,t0,tl); // pedaço de esfera; ângulo 0 é a frente do rosto
const naCara=(a,r,y)=>[sin(a)*r,y,-cos(a)*r],arco=(r,t,a0,a1,y,n=14)=>tubo(Array.from({length:9},(_,i)=>naCara(a0+(a1-a0)*i/8,r,y)),t,null,n,6);
const estrela=(R,r,n,d)=>{const S=new T.Shape();for(let i=0;i<=n*2;i++){const a=i/(n*2)*2*PI+PI/2,q=i%2?r:R;i?S.lineTo(cos(a)*q,sin(a)*q):S.moveTo(cos(a)*q,sin(a)*q)}return new T.ExtrudeGeometry(S,{depth:d,bevelEnabled:false})};
const coracao=(s,d)=>{const S=new T.Shape();S.moveTo(0,-.9*s);S.bezierCurveTo(-1.5*s,.1*s,-.8*s,1.1*s,0,.4*s);S.bezierCurveTo(.8*s,1.1*s,1.5*s,.1*s,0,-.9*s);return new T.ExtrudeGeometry(S,{depth:d,bevelEnabled:false})};

/* ---------- cabelos (cabeça de raio 1, rosto para -z) ---------- */
function touca({b=-.62,f=.46,v=.235,as=.2,s0=-.1,s1=.72,on=.035,fio=.014,baixo=0,fundo=.05,topo=0,suave=.05}={}){ // cabelo colado, com a linha da testa e da nuca
  const g=new T.SphereGeometry(1,64,44),P=g.attributes.position;
  for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),h=hypot(x,z)||1e-4,q=-z/h,a=Math.atan2(x,-z),fr=ss(s0,s1,q),L=b+(f-b+as*x)*fr+on*sin(a*13)*fr,k=ss(L-.09,L+suave,y),R=.9+k*(v+topo*ss(.45,.95,y)*ss(.75,-.15,z)*(1+.1*sin(x*16))+fio*sin(a*30)*(1-abs(y))+fundo*ss(.1,.8,z)+baixo*ss(.2,-.6,y));P.setXYZ(i,x*R,y*R,z*R)}
  g.computeVertexNormals();return g}
const mecha=t=>.25+.75*sin(PI*min(1,.18+t*.82));
const esf=(a,e)=>[sin(a)*cos(e),sin(e),-cos(a)*cos(e)]; // direção: a = volta (0 frente), e = altura
const HAIR=[
 {n:'Careca',f:()=>[]},
 {n:'Curto',f:()=>[touca({b:-.28,f:.52,v:.17,as:.1,s0:-.35,s1:.5})]},
 {n:'Rabo de cavalo',rabo:1,f:()=>[touca(),...[-1,1].map(s=>tubo([[s*.8,.52,-.62],[s*1.03,.12,-.5],[s*1.06,-.4,-.4],[s*.9,-.9,-.42]],.15,mecha)),tubo([[.55,.86,-.62],[.1,.62,-.95],[-.42,.42,-.98],[-.82,.2,-.72]],.2,mecha)]},
 {n:'Topete',f:()=>[touca({b:-.2,f:.5,v:.13,as:0,s0:-.35,s1:.5,topo:.52}),...[-1,0,1].map(i=>tubo([[i*.32,.95,-.75],[i*.36,1.35,-.72],[i*.36,1.58,-.3],[i*.3,1.4,.15]],.21,mecha))]},
 {n:'Espetado',f:()=>{const L=[touca({b:-.3,f:.5,v:.16,as:0,s0:-.3,s1:.5})];for(let i=0;i<26;i++){const e=Math.asin(.3+.68*(i+.5)/26),a=i*2.4;if(e<.75&&abs(Math.atan2(sin(a),cos(a)))<.75)continue;const d=esf(a,e),g=cone(.19,.62,8);g.translate(0,.2,0);g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),V(d[0],d[1]+.35,d[2]-.15).normalize())));L.push(g.translate(d[0]*1.05,d[1]*1.05,d[2]*1.05))}return L}},
 {n:'Moicano',f:()=>[touca({b:-.1,f:.62,v:.112,as:0,s0:-.3,s1:.3,fio:0,on:0,fundo:0}),...Array.from({length:9},(_,i)=>{const e=.62+i*.27,d=[0,sin(e),-cos(e)],g=cone(.2,.85-abs(i-3)*.05,8);g.scale(.55,1,1.25);g.translate(0,.3,0);g.rotateX(e-PI/2);return g.translate(0,d[1]*1.02,d[2]*1.02)})]},
 {n:'Black power',f:()=>{const g=touca({b:-.5,f:.42,v:.7,as:0,s0:-.1,s1:.6,fio:0,fundo:.05,on:0,suave:.3}),P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),r=hypot(x,y,z);if(r>1.1){const q=1+.035*sin(x*17+y*5)*sin(y*19)*sin(z*18+x*4);P.setXYZ(i,x*q,y*q+.06,z*q)}}g.computeVertexNormals();return[g]}},
 {n:'Cacheado',f:()=>{const L=[touca({b:-.75,f:.5,v:.2,as:0,s0:-.05,s1:.65})];for(let i=0;i<64;i++){const y=1-1.75*(i+.5)/64,a=i*2.39996,h=sqrt(1-y*y),x=sin(a)*h,z=-cos(a)*h,q=-z/(h||1);if(q>.3&&y<.42)continue;const r=.2+.05*sin(i*7);L.push(bola(r,8,6).translate(x*1.12,y*1.12,z*1.12))}return L}},
 {n:'Chanel',f:()=>[touca({b:-.86,f:.36,v:.24,as:0,s0:.52,s1:.8,on:.02,baixo:.16}),...[-1,1].map(s=>tubo([[s*.72,.55,-.78],[s*1.02,.1,-.66],[s*1.12,-.45,-.52],[s*.98,-.92,-.5]],.2,mecha))]},
 {n:'Longo liso',f:()=>[touca({b:-.7,f:.46,v:.22}),grid(28,14,(u,v)=>{const a=PI+(u-.5)*3.5,e=1-(2*u-1)**6,t=1-v,r=1.14+.1*sin(t*2.6)-.12*t+.018*sin(u*70);return[sin(a)*r*(.94+.06*e),.35-t*2.45-.12*(1-e)*0,-cos(a)*r*(.94+.06*e)+.06*t]}),...[-1,1].map(s=>tubo([[s*.7,.62,-.7],[s*1.06,.1,-.52],[s*1.14,-.7,-.32],[s*1.02,-1.55,-.25]],.18,mecha))]},
 {n:'Ondulado',f:()=>[touca({b:-.7,f:.44,v:.26,as:-.24}),...Array.from({length:13},(_,i)=>{const a=1+i/12*(2*PI-2),r=1.1;return tubo(Array.from({length:7},(_,k)=>{const t=k/6,w=.09*sin(t*9+i*1.3);return[sin(a+w)*(r+w*.6),.45-t*2.1,-cos(a+w)*(r+w*.6)]}),.25,t=>1-.65*t*t,18,7)})]},
 {n:'Maria-chiquinha',f:()=>[touca(),tubo([[-.6,.78,-.7],[-.1,.6,-.98],[.42,.46,-.94],[.82,.2,-.7]],.18,mecha),...[-1,1].map(s=>tubo([[s*.95,.62,.15],[s*1.45,.75,.2],[s*1.68,.2,.2],[s*1.6,-.55,.12],[s*1.45,-1.05,.05]],.33,t=>.35+.75*sin(PI*min(1,.12+t*.85))))]},
 {n:'Tranças',f:()=>{const L=[touca({v:.2,as:0})];for(const s of[-1,1])for(let i=0;i<9;i++){const t=i/8;L.push(ovo(.2-.07*t,.16,.17-.05*t,10).rotateZ((i%2?1:-1)*.5).translate(s*(.98+.12*sin(t*2)),-.15-t*1.6,-.25-.25*sin(t*2.5)))}return L}},
 {n:'Coque',f:()=>[touca({v:.17,as:.1}),ovo(.46,.42,.46,20).translate(0,1.36,.3),aro(.4,.1,20).rotateX(PI/2).translate(0,1.1,.26),...[-1,1].map(s=>tubo([[s*.84,.45,-.62],[s*1.02,.05,-.55],[s*1,-.4,-.5]],.08,mecha))]},
 {n:'Dreads',f:()=>{const L=[touca({b:-.5,f:.5,v:.18,as:0})];for(let i=0;i<30;i++){const a=.95+(i%15)/14*(2*PI-1.9),k=i<15,r=k?1.08:1.2,y=k?.3:.72,l=k?1.35:1.6,w=.06*sin(i*5);L.push(tubo([[sin(a)*r*.8,y+.12,-cos(a)*r*.8],[sin(a)*(r+.1),y-.25,-cos(a)*(r+.1)],[sin(a+w)*(r+.12),y-l*.6,-cos(a+w)*(r+.12)],[sin(a+w)*(r+.06),y-l,-cos(a+w)*(r+.06)]],.095,t=>1-.25*t,9,6))}return L}},
 {n:'Franja de lado',f:()=>[touca({b:-.55,f:.56,v:.2,as:.35}),...[0,1,2,3].map(i=>tubo([[.5-i*.05,1-i*.05,-.55+i*.03],[.1-i*.1,.86-i*.02,-.95],[-.42-i*.1,.42-i*.05,-1.02+i*.05],[-.86-i*.04,-.1-i*.12,-.68+i*.1]],.2,mecha))]}];

/* ---------- na cabeça ---------- */ // t = cor do time, c = cor da roupa; cobre = achata o cabelo de cima
const aba=(a1,r0,dr,y,queda,vira=0)=>grid(24,6,(u,v)=>{const a=(u-.5)*2*a1+vira,k=(u-.5)*2;return[sin(a)*(r0+v*dr*cos(k*1.35)),y-queda*v-.1*k*k,-cos(a)*(r0+v*dr*cos(k*1.35))]});
const domo=(r,ate,c,fx=1)=>tint(casca(r,0,2*PI,0,Math.acos(ate/r),32,14).scale(1,fx,1),c);
const bone=(c,v)=>[domo(1.2,.3,c),tint(aro(1.17,.035).rotateX(PI/2).translate(0,.31,0),dk(c)),tint(aba(1.05,1.12,.82,.33,.1,v),dk(c,.8)),tint(bola(.07,8,6).translate(0,1.21,0),dk(c))];
const HATS=[
 {n:'Nada',f:()=>[]},
 {n:'Faixa',f:(c,t)=>[tint(cil(1.03,1.06,.3,28,true).scale(.95,1,.95).translate(0,.42,0),t),...[-1,1].map(s=>tint(box(.16,.62,.05).translate(0,-.3,0),t).rotateZ(s*.35).rotateX(-.35).translate(s*.06,.42,1.0))]},
 {n:'Laço',f:(c,t)=>[tint(aro(1.17,.06,30,PI).rotateX(-.12),t),...[-1,1].map(s=>tint(cone(.32,.62,14).scale(1,1,.5).translate(0,-.3,0).rotateZ(s*PI/2+.5).translate(.55+s*.26,1.14+s*-.14,-.16),t)),tint(bola(.17).translate(.55,1.14,-.18),t)]},
 {n:'Boné',cobre:1,f:c=>[...bone(c,0),tint(estrela(.2,.09,5,.03).rotateY(PI).rotateX(.42).translate(0,.74,-1.0),opp(c))]},
 {n:'Boné pra trás',cobre:1,f:c=>bone(c,PI)},
 {n:'Gorro',cobre:1,f:c=>[domo(1.2,.3,c,1.12),tint(cil(1.2,1.2,.3,32,true).translate(0,.36,0),lt(c,.25)),tint(aro(1.2,.05).rotateX(PI/2).translate(0,.51,0),lt(c,.25)),tint(aro(1.2,.05).rotateX(PI/2).translate(0,.21,0),lt(c,.25)),tint(bola(.27,14,10).translate(0,1.46,0),'#f6f1e6')]},
 {n:'Cowboy',cobre:1,f:()=>[tint(torno([[1.16,.35],[1.14,.6],[1.06,.95],[.92,1.2],[.6,1.3],[.2,1.18],[.001,1.12]]),'#9a6234'),tint(cil(1.17,1.18,.17,32,true).translate(0,.48,0),'#4a2a16'),tint(grid(48,5,(u,v)=>{const a=u*2*PI,r=1.05+v*.85;return[sin(a)*r*.94,.36+.5*v*v*sin(a)**2-.12*v*cos(a)**2,-cos(a)*r]}),'#a56c3a')]},
 {n:'Coroa',cobre:1,f:()=>[tint(cil(1.1,1.06,.34,32,true).translate(0,.62,0),'#ffc531'),...Array.from({length:8},(_,i)=>{const a=i/8*2*PI;return tint(cone(.25,.48,4).scale(1,1,.3).translate(0,1.0,-1.07).rotateY(a),'#ffc531')}),...Array.from({length:8},(_,i)=>tint(bola(.085,8,6).translate(0,1.25,-1.07).rotateY(i/8*2*PI),i%2?'#e2242f':'#2f8fe8')),tint(aro(1.09,.05).rotateX(PI/2).translate(0,.47,0),'#e09a12')]},
 {n:'Capacete',cobre:1,f:()=>[domo(1.27,.16,'#66713f',.98),tint(aro(1.27,.05).rotateX(PI/2).translate(0,.18,0),'#4c552f'),...[-1,1].map(s=>tint(box(.08,.42,.5).translate(s*1.2,.04,.05),'#4c552f')),tint(box(.34,.2,.12).translate(0,.72,-1.14).rotateX(0),'#30343a'),...[-1,1].map(s=>tint(arco(1.08,.04,s*1.55,s*1.2,-.2),'#30343a'))]},
 {n:'Gatinho',cobre:1,f:c=>[tint(aro(1.17,.05,30,PI).rotateX(-.05),'#26272c'),...[-1,1].flatMap(s=>[tint(cone(.34,.62,4).scale(1,1,.45).rotateZ(-s*.35).translate(s*.62,1.32,-.05),'#26272c'),tint(cone(.2,.4,4).scale(1,1,.3).rotateZ(-s*.35).translate(s*.61,1.28,-.17),'#ff9ec2')])]},
 {n:'Coelho',cobre:1,f:()=>[tint(aro(1.17,.05,30,PI).rotateX(-.05),'#f4efe6'),...[-1,1].flatMap(s=>[tint(ovo(.21,.72,.12).rotateZ(-s*.16).translate(s*.4,1.75,0),'#f4efe6'),tint(ovo(.11,.54,.06).rotateZ(-s*.16).translate(s*.4,1.74,-.1),'#ff9ec2')])]},
 {n:'Chifres',cobre:1,f:()=>[-1,1].map(s=>tint(tubo([[s*.55,.8,-.25],[s*.85,1.15,-.35],[s*.95,1.5,-.3],[s*.78,1.78,-.25]],.2,t=>1-.9*t),'#d8202e'))},
 {n:'Cartola',cobre:1,f:(c,t)=>[tint(torno([[1.62,.44],[1.62,.5],[1.05,.52],[1.0,.9],[1.08,1.75],[.001,1.76]]),'#1f2025'),tint(grid(32,1,(u,v)=>[sin(u*2*PI)*(.95+v*.67),.44,-cos(u*2*PI)*(.95+v*.67)]),'#1f2025'),tint(cil(1.04,1.05,.24,32,true).translate(0,.68,0),t)]},
 {n:'Auréola',f:()=>[tint(aro(.62,.09,32).rotateX(PI/2+.15).translate(0,1.62,0),'#ffe36b')]},
 {n:'Fone',cobre:1,f:c=>[tint(aro(1.26,.075,30,PI),'#2a2c33'),...[-1,1].flatMap(s=>[tint(cil(.36,.36,.22,20).rotateZ(PI/2).translate(s*1.2,-.02,0),c),tint(cil(.27,.27,.26,20).rotateZ(PI/2).translate(s*1.23,-.02,0),'#2a2c33')])]},
 {n:'Bruxa',cobre:1,f:c=>[tint(torno([[1.95,.36],[1.9,.42],[1.1,.52],[.92,.95],[.55,1.75],[.2,2.5],[.001,2.75]]).translate(0,0,0),'#2b2238'),tint(cil(1.03,1.1,.24,32,true).translate(0,.64,0),c),tint(box(.34,.3,.06).translate(0,.64,-1.1),'#ffc531')]},
 {n:'Natal',cobre:1,f:()=>[tint(tubo([[0,.45,0],[0,1.05,.02],[.18,1.6,.1],[.62,1.75,.2],[1.05,1.35,.28]],1.12,t=>1-.85*t**.9,20,20),'#d8202e'),tint(aro(1.12,.2,28).rotateX(PI/2).translate(0,.42,0),'#fbf8f0'),tint(bola(.28,14,10).translate(1.12,1.2,.3),'#fbf8f0')]},
 {n:'Flores',f:()=>[tint(aro(1.16,.05,30).rotateX(PI/2-.12).translate(0,.52,0),'#3f9a4a'),...Array.from({length:11},(_,i)=>{const a=-2+i*.4;return[tint(ovo(.19,.19,.1,10).rotateY(-a).translate(sin(a)*1.18,.52+.14*cos(a),-cos(a)*1.18),['#ff7fb8','#ffffff','#ffc21f','#ff5a5a'][i%4]),tint(bola(.07,8,6).translate(sin(a)*1.28,.52+.14*cos(a),-cos(a)*1.28),'#ffb300')]}).flat()]},
 {n:'Chapéu de palha',cobre:1,f:(c,t)=>[tint(torno([[1.17,.38],[1.14,.72],[1.0,1.02],[.6,1.16],[.001,1.18]]),'#e8c877'),tint(grid(40,4,(u,v)=>{const a=u*2*PI,r=1.08+v*.9;return[sin(a)*r,.38-.12*v+.03*sin(a*6)*v,-cos(a)*r]}),'#f0d58c'),tint(cil(1.17,1.18,.2,32,true).translate(0,.5,0),t)]},
 {n:'Sapinho',cobre:1,f:()=>[domo(1.2,.18,'#4fb04a'),...[-1,1].flatMap(s=>[tint(bola(.34).translate(s*.58,1.12,-.35),'#4fb04a'),tint(bola(.24).translate(s*.6,1.15,-.53),'#ffffff'),tint(bola(.13).translate(s*.6,1.16,-.69),'#1c1a1f')]),tint(arco(1.21,.03,-.5,.5,.42),'#2c7a30')]}];

/* ---------- no rosto ---------- */
const lente=(s,r,c,ex=1,z=1.07)=>tint(new T.CircleGeometry(r,24).scale(ex,1,1).rotateY(PI).rotateY(-s*.3).translate(s*.34,.0,-z),c),armacao=c=>[-1,1].map(s=>tint(arco(1.09,.028,s*.52,s*1.65,.04),c));
const FACES=[
 {n:'Nada',f:()=>[]},
 {n:'Óculos redondo',f:()=>[...[-1,1].map(s=>tint(aro(.27,.03,24).rotateY(-s*.3).translate(s*.34,0,-1.07),'#c4862e')),tint(arco(1.12,.026,-.09,.09,.05),'#c4862e'),...armacao('#c4862e')]},
 {n:'Óculos escuros',f:()=>[...[-1,1].map(s=>lente(s,.29,'#14151a',1.1)),...[-1,1].map(s=>tint(aro(.29,.028,24).scale(1.1,1,1).rotateY(-s*.3).translate(s*.34,0,-1.07),'#ffc531')),tint(arco(1.13,.03,-.1,.1,.08),'#ffc531'),...armacao('#ffc531')]},
 {n:'Óculos pixel',f:()=>{const L=[];for(let y=0;y<4;y++)for(let x=0;x<14;x++)if(y===0||(x>=1&&x<=5&&!(y===3&&(x<2||x>4)))||(x>=7&&x<=11&&!(y===3&&(x<8||x>10)))){const w=(x+y)%2===0&&y>0&&y<3&&(x===2||x===3||x===8||x===9);L.push(tint(box(.121,.121,.08).translate((x-6)*.12,.2-y*.12,-1.12),w?'#ffffff':'#101114'))}return[...L,...[-1,1].map(s=>tint(box(.05,.1,1).translate(s*.82,.2,-.65),'#101114'))]}},
 {n:'Óculos coração',f:()=>[...[-1,1].map(s=>tint(coracao(.3,.05).rotateY(PI-s*.3).translate(s*.36,-.02,-1.06),'#ff3f7f')),tint(arco(1.12,.03,-.1,.1,.05),'#ff3f7f'),...armacao('#ff3f7f')]},
 {n:'Máscara ninja',f:c=>[tint(casca(1.05,0-1.9,3.8,PI/2+.2,.95),dk(c,.55)),tint(casca(1.052,-1.9,3.8,PI/2+.2,.07),dk(c,.4))]},
 {n:'Bandana',f:c=>[tint(casca(1.05,-1.7,3.4,PI/2+.22,.62),(x,y,z)=>sin(x*22)*sin(y*22)>.55?'#fbf6ea':c),tint(cone(.62,.75,4).scale(1,1,.25).rotateZ(PI).translate(0,-.82,-.86).rotateX(0),c)]},
 {n:'Bigode',f:(c,t,k)=>[-1,1].map(s=>tint(tubo([[0,-.4,-1.0],[s*.2,-.42,-1.02],[s*.42,-.46,-.95],[s*.58,-.32,-.88]],.1,x=>1-.8*x*x),k))},
 {n:'Barba',f:(c,t,k)=>{const g=new T.SphereGeometry(1,48,36),P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),a=abs(Math.atan2(x,-z)),L=-.36+.5*ss(.35,1.35,a),m=1-ss(.16,.24,hypot(x*.8,(y+.64)*1.5)),q=ss(L+.06,L-.06,y)*(1-ss(1.45,1.65,a))*(1-m),R=.93+q*(.2+.12*ss(-.5,-.95,y)+.015*sin(a*40));P.setXYZ(i,x*R,y*R,z*R)}g.computeVertexNormals();return[tint(g,k)]}},
 {n:'Tapa-olho',f:()=>[tint(ovo(.29,.3,.08).rotateY(-.33).translate(.34,.0,-1.0),'#7a3b22'),tint(aro(1.045,.03,40).rotateX(PI/2).rotateZ(.42).translate(0,.1,0),'#7a3b22')]},
 {n:'Nariz de palhaço',f:()=>[tint(bola(.2,18,14).translate(0,-.22,-1.1),'#ec1c2c')]},
 {n:'Máscara de herói',f:c=>{const g=grid(40,10,(u,v)=>{const a=(u-.5)*2.5,h=.3-.12*abs(u-.5)*2,y=(v-.5)*2*h+.02+.12*abs(u-.5)*2*(v>.5?1:.2),r=1.035;return[sin(a)*r*sqrt(max(.1,1-y*y)),y,-cos(a)*r*sqrt(max(.1,1-y*y))]});const e=[-1,1].map(s=>tint(ovo(.14,.17,.05).rotateY(-s*.33).translate(s*.33,.02,-1.0),'#ffffff'));return[tint(g,dk(c,.7)),...e]}},
 {n:'Pintura de guerra',f:()=>[-1,1].flatMap(s=>[0,1].map(i=>tint(casca(1.02+i*.002,s*.44-.24,.48,PI/2+.33+i*.17,.11,8,2),i?'#38a04a':'#fbf6ea')))}];

/* ---------- roupas ---------- */
const PERFIL={ // raio do tronco, do quadril (0) ao pescoço (1)
 justa:[[-.1,.096],[.12,.084],[.45,.09],[.72,.103],[.86,.094],[.94,.064],[1.02,.044]],
 fem:[[-.05,.086],[.2,.064],[.48,.078],[.7,.088],[.86,.077],[.95,.052],[1.02,.04]],
 larga:[[-.12,.1],[-.06,.112],[.08,.104],[.5,.108],[.74,.117],[.88,.102],[.95,.07],[1.03,.056]],
 fofa:[[-.12,.12],[0,.138],[.25,.128],[.5,.138],[.74,.142],[.88,.118],[.96,.08],[1.04,.07]],
 alca:[[-.07,.09],[.12,.082],[.45,.09],[.7,.098],[.8,.094],[.86,.084]],
 alcaF:[[-.04,.085],[.2,.063],[.48,.076],[.66,.087],[.76,.082]]};
const LT=.545;
function tronco(p){const N=18,a=PERFIL[p],y0=a[0][0],y1=a[a.length-1][0],P=[];for(let i=0;i<=N;i++){const y=y0+(y1-y0)*i/N;let k=0;while(k<a.length-2&&y>a[k+1][0])k++;const t=ss(0,1,(y-a[k][0])/(a[k+1][0]-a[k][0]));P.push([a[k][1]+(a[k+1][1]-a[k][1])*t,y*LT])}return torno(P,32).scale(1,1,.76)}
const saia=(pts,pl,c,barra,n=9)=>{const g=torno(pts,64),A=g.attributes.position,y0=pts[0][1],y1=pts[pts.length-1][1];for(let i=0;i<A.count;i++){const x=A.getX(i),z=A.getZ(i),t=(A.getY(i)-y1)/(y0-y1),q=1+pl*t*t*sin(Math.atan2(x,z)*n);A.setX(i,x*q);A.setZ(i,z*q)}g.computeVertexNormals();return tint(g,(x,y)=>(y-y1)/(y0-y1)>.93?barra:mix(dk(c,.72),c,ss(0,.75,(y-y1)/(y0-y1))))};
const SAIAS={curta:[[.222,-.235],[.217,-.21],[.196,-.16],[.165,-.09],[.125,-.02],[.095,.03],[.07,.075]],prega:[[.2,-.22],[.196,-.2],[.18,-.15],[.15,-.08],[.118,-.01],[.094,.04]],longa:[[.3,-.76],[.292,-.712],[.29,-.7],[.25,-.55],[.2,-.36],[.15,-.17],[.105,-.03],[.07,.07]]};
// desenho do tronco: tela 512x512, frente no meio (x=256), costas nas pontas, gola em cima
const X=256,poli=(g,c,p)=>{g.fillStyle=c;g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fill()},linha=(g,c,w,p)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke()},ret=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},disco=(g,c,x,y,r)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const pano=(g,c)=>{ret(g,c,0,0,512,512);const k=g.createLinearGradient(0,0,0,512);k.addColorStop(0,'rgba(255,255,255,.07)');k.addColorStop(.55,'rgba(0,0,0,0)');k.addColorStop(1,'rgba(0,0,0,.12)');ret(g,k,0,0,512,512)};
const raioz=(g,c,x,y,s)=>poli(g,c,[[x+.15*s,y-s],[x-.55*s,y+.12*s],[x-.05*s,y+.12*s],[x-.2*s,y+s],[x+.55*s,y-.2*s],[x+.05*s,y-.2*s]]);
const estr=(g,c,x,y,r)=>poli(g,c,Array.from({length:10},(_,i)=>{const a=i/10*2*PI-PI/2,q=i%2?r*.42:r;return[x+cos(a)*q,y+sin(a)*q]}));
const num=(g,c,b,n,x,y,s)=>{g.font=`900 ${s}px Impact,"Arial Black",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineWidth=s*.12;g.strokeStyle=b;g.strokeText(n,x,y);g.fillStyle=c;g.fillText(n,x,y)};
const zip=(g,y0,y1)=>{ret(g,'#caced4',X-4,y0,8,y1-y0);for(let y=y0;y<y1;y+=10)ret(g,'#6d737c',X-4,y,8,4)};
const quadril=(c,r)=>tint(ovo(r,.075,r*.78).translate(0,-.012,0),c),cinto=(c,f,y=.012,r=.1)=>[tint(aro(r,.013,28).rotateX(PI/2).scale(1,1.7,.78).translate(0,y,0),c),tint(box(.045,.04,.014).translate(0,y,-r*.78-.01),f)];
const OUTFITS=[
 {n:'Só o palito'},
 {n:'Camiseta',p:'justa',s:.6,l:2,lc:'#3b5a8c',sh:'#f3f0e7',d:(g,c)=>{pano(g,c);ret(g,dk(c,.75),0,0,512,26);ret(g,dk(c,.8),0,494,512,18);raioz(g,opp(c),X,190,62)}},
 {n:'Regata',p:'alca',s:0,l:.8,lc:'d',sh:'#23252b',faixa:'c',d:(g,c)=>{pano(g,c);ret(g,opp(c),0,0,512,16);ret(g,opp(c),0,470,512,14);num(g,opp(c),dk(c,.7),'07',X,200,130)}},
 {n:'Moletom',p:'larga',s:2,sr:.054,l:2,lc:'#4a4e57',sh:'#f3f0e7',d:(g,c)=>{pano(g,c);for(let x=0;x<512;x+=10)ret(g,dk(c,.78),x,476,6,36);poli(g,dk(c,.86),[[176,440],[196,318],[316,318],[336,440]]);linha(g,dk(c,.6),3,[[176,440],[196,318],[316,318],[336,440]]);linha(g,'#f6f1e6',7,[[232,20],[228,150]]);linha(g,'#f6f1e6',7,[[280,20],[284,132]])},x:c=>[tint(tubo([[-.07,.52,-.03],[-.095,.5,.03],[-.05,.44,.1],[.05,.44,.1],[.095,.5,.03],[.07,.52,-.03]],.036,null,18,8),dk(c,.88))]},
 {n:'Jaqueta de couro',p:'larga',s:2,sr:.052,l:2,lc:'#32405c',sh:'#5a3a22',d:(g,c)=>{pano(g,c);g.globalAlpha=.12;for(let i=0;i<60;i++)linha(g,'#fff',2,[[(i*83)%512,(i*131)%512],[(i*83)%512+18,(i*131)%512+8]]);g.globalAlpha=1;poli(g,'#f3f0e7',[[212,0],[300,0],[292,512],[220,512]]);for(const s of[-1,1]){poli(g,dk(c,.7),[[X+s*40,0],[X+s*104,20],[X+s*92,150],[X+s*38,210]]);linha(g,'#caced4',6,[[X+s*37,205],[X+s*36,512]]);linha(g,'#caced4',5,[[X+s*70,330],[X+s*112,300]])}ret(g,dk(c,.7),0,482,212,30);ret(g,dk(c,.7),300,482,212,30)}},
 {n:'Colete tático',p:'larga',s:2,sr:.046,l:2,lc:'#6d6a4c',sh:'#4a3a28',gl:'#30343a',d:(g,c)=>{pano(g,c);const v='#3d4238';ret(g,v,150,70,212,400);ret(g,v,0,70,96,400);ret(g,v,416,70,96,400);for(const x of[168,300])ret(g,v,x,0,44,80);ret(g,v,0,250,512,36);for(let i=0;i<3;i++){ret(g,'#565c4c',164+i*64,300,54,104);ret(g,'#2b2f27',164+i*64,300,54,26)}for(let y=100;y<240;y+=30)ret(g,'#565c4c',164,y,184,12);ret(g,'#f3f0e7',214,140,84,30)},x:()=>[...cinto('#2b2f27','#8b929c',.0,.115),tint(box(.13,.19,.06).translate(0,.33,.105),'#4a5044'),tint(box(.05,.09,.035).translate(-.1,.05,-.05),'#2b2f27')]},
 {n:'Terno',p:'justa',s:2,sr:.046,l:2,lc:'c',sh:'#17181b',d:(g,c)=>{pano(g,c);poli(g,'#fbf8f0',[[206,0],[306,0],[X,300]]);poli(g,'#c81e2e',[[242,14],[270,14],[266,44],[276,220],[X,262],[236,220],[246,44]]);for(const s of[-1,1])poli(g,dk(c,.72),[[X+s*48,0],[X+s*96,24],[X+s*82,130],[X+s*4,312],[X+s*2,290]]);linha(g,dk(c,.5),4,[[X,300],[X,512]]);disco(g,'#e9d9a0',X+12,350,9);disco(g,'#e9d9a0',X+12,410,9);ret(g,'#fbf8f0',X+70,176,42,12)}},
 {n:'Futebol',p:'justa',s:.6,l:.7,lc:'#f3f0e7',sh:'#23252b',meia:'c',d:(g,c)=>{pano(g,c);const o=claro(c)?'#2f7d3a':'#f3f0e7';for(let i=0;i<8;i+=2)ret(g,o,i*64+32,0,64,512);ret(g,dk(c,.7),0,0,512,20);num(g,'#fff','#17181b','10',X,250,150);for(const x of[0,512])num(g,'#fff','#17181b','10',x,240,230)}},
 {n:'Ninja',p:'justa',s:2,sr:.044,l:2,lc:'d',sh:'#17181b',gl:'#17181b',d:(g,c)=>{pano(g,dk(c,.7));for(const s of[-1,1])linha(g,dk(c,.42),13,[[X+s*52,0],[X-s*70,400]]);poli(g,'#e9e2d2',[[222,0],[290,0],[X,112]]);ret(g,'#d8202e',0,396,512,62)},x:()=>[-1,1].map(s=>tint(box(.022,.17,.008).translate(0,-.09,0).rotateZ(s*.25).translate(.03,.055,-.082),'#d8202e'))},
 {n:'Super-herói',p:'justa',s:2,sr:.04,l:2,lr:.05,lc:'c',sh:'#ffc531',gl:'#ffc531',capa:1,d:(g,c)=>{pano(g,c);for(const s of[-1,1])linha(g,dk(c,.7),5,[[X+s*90,60],[X+s*60,400]]);poli(g,'#ffc531',[[X,70],[X+78,128],[X+44,236],[X,278],[X-44,236],[X-78,128]]);raioz(g,'#c81e2e',X,172,70);ret(g,'#ffc531',0,430,512,44)}},
 {n:'Macacão',p:'justa',s:.62,l:2,lc:'#3f68a8',sh:'#8a5a2c',d:(g,c)=>{pano(g,'#f3f0e7');for(let y=0;y<512;y+=52)ret(g,c,0,y,512,26);const j='#3f68a8';ret(g,j,176,190,160,130);ret(g,j,0,310,512,202);for(const x of[184,302])ret(g,j,x,0,26,200);for(const x of[60,426])ret(g,j,x,0,26,320);linha(g,'#dfae4e',3,[[182,316],[182,196],[330,196],[330,316]]);ret(g,'#345a94',216,222,80,66);disco(g,'#ffc531',197,206,11);disco(g,'#ffc531',315,206,11)}},
 {n:'Agasalho',p:'larga',s:2,sr:.05,l:2,lc:'c',sh:'#f3f0e7',d:(g,c)=>{pano(g,c);for(const x of[118,136,154,352,370,388])ret(g,'#fbf8f0',x,0,9,512);ret(g,dk(c,.75),0,484,512,28);ret(g,dk(c,.75),0,0,512,24);zip(g,0,484);estr(g,'#fbf8f0',X+58,150,24)}},
 {n:'Havaiana',p:'larga',s:.66,sr:.058,l:.8,lc:'#e6d3a8',sh:'#8a5a2c',d:(g,c)=>{pano(g,c);for(let i=0;i<30;i++){const x=(i*157)%512,y=(i*97+(i%3)*30)%512,k=['#fff7e2','#ffcf3f','#ff7f9e'][i%3];for(const ox of[-512,0,512]){for(let j=0;j<5;j++){const a=j/5*2*PI+i;disco(g,k,x+ox+cos(a)*15,y+sin(a)*15,11)}disco(g,'#e8541f',x+ox,y,7)}if(i%2)poli(g,'#2f8f4a',[[x+30,y+20],[x+66,y+34],[x+34,y+44]])}linha(g,dk(c,.6),4,[[X,120],[X,512]]);poli(g,'#f6d3b3',[[222,0],[290,0],[X,120]]);for(let y=170;y<500;y+=80)disco(g,'#fff7e2',X+10,y,7)}},
 {n:'Astronauta',p:'fofa',s:2,sr:.068,l:2,lr:.074,lc:'#eceff2',sc:'#eceff2',sh:'#c9ced6',gl:'c',anel:'c',d:(g,c)=>{pano(g,'#eceff2');ret(g,c,0,0,512,26);ret(g,c,0,430,512,34);for(const s of[-1,1])linha(g,'#c3c9d1',6,[[X+s*118,30],[X+s*110,430]]);ret(g,'#aeb6c0',192,190,128,110);ret(g,'#2b2f38',204,202,58,38);disco(g,'#ec3a1c',288,216,11);disco(g,'#ffc21f',306,250,9);disco(g,'#2fa84f',276,250,9);for(let i=0;i<4;i++)ret(g,'#1f86e8',208+i*13,256,8,28)},x:c=>[tint(box(.2,.3,.09).translate(0,.3,.155),'#d5dae0'),tint(cil(.032,.032,.26,12).translate(-.055,.31,.21),c),tint(cil(.032,.032,.26,12).translate(.055,.31,.21),c),tint(aro(.085,.02,24).rotateX(PI/2).translate(0,.555,0),c)]},
 {n:'Papai Noel',p:'larga',s:2,sr:.056,l:2,lr:.06,lc:'c',sh:'#17181b',gl:'#17181b',punho:'#fbf8f0',d:(g,c)=>{pano(g,c);ret(g,'#fbf8f0',232,0,48,512);ret(g,'#fbf8f0',0,468,512,44);ret(g,'#fbf8f0',0,0,512,44);ret(g,'#17181b',0,350,512,52);ret(g,'#ffc531',216,340,80,72);ret(g,'#17181b',232,356,48,40)}},
 {n:'Dinossauro',p:'fofa',s:2,sr:.058,l:2,lr:.066,lc:'c',sh:'c',gl:'c',d:(g,c)=>{pano(g,c);g.globalAlpha=.25;for(let i=0;i<24;i++)disco(g,dk(c,.5),(i*157)%512,(i*89)%512,12+i%3*5);g.globalAlpha=1;g.fillStyle=lt(c,.6);g.beginPath();g.ellipse(X,280,88,220,0,0,7);g.fill();for(let y=120;y<480;y+=46)linha(g,lt(c,.35),6,[[X-74,y],[X,y+10],[X+74,y]])},x:c=>[tint(tubo([[0,.05,.08],[0,-.05,.2],[0,-.16,.32],[0,-.14,.46]],.085,t=>1-.88*t,14,12),c),...[0,1,2,3,4].map(i=>tint(cone(.045,.09,4).scale(.4,1,1).rotateX(PI/2-.1).translate(0,.47-i*.095,.125+.012*sin(i)),'#ffc531')),...[0,1,2].map(i=>tint(cone(.035,.07,4).scale(.4,1,1).rotateX(.6).translate(0,-.0-i*.05,.2+i*.08),'#ffc531'))]},
 {n:'Esqueleto',p:'justa',s:2,sr:.042,sc:'#1b1c20',l:2,lr:.047,lc:'#1b1c20',sh:'#1b1c20',gl:'#f3f0e7',osso:'#f3f0e7',d:g=>{pano(g,'#1b1c20');const b='#f6f1e4';ret(g,b,X-9,40,18,440);for(let i=0;i<5;i++)for(const s of[-1,1])linha(g,b,15,[[X+s*14,96+i*54],[X+s*(76-i*5),84+i*54],[X+s*(98-i*8),112+i*54]]);for(const s of[-1,1])linha(g,b,20,[[X+s*12,470],[X+s*74,430],[X+s*66,490]]);for(const x of[0,512]){ret(g,b,x-9,40,18,440);for(let i=0;i<5;i++)for(const s of[-1,1])linha(g,b,13,[[x+s*12,90+i*56],[x+s*80,104+i*56]])}}},
 {n:'Vestido',p:'fem',s:0,l:0,sh:'c',k:'curta',d:(g,c)=>{pano(g,c);ret(g,'#fbf8f0',0,0,512,22);ret(g,'#fbf8f0',0,392,512,30)}},
 {n:'Vestido de bolinha',p:'fem',s:.42,sr:.06,l:0,sh:'#c81e2e',k:'curta',bola:1,d:(g,c)=>{pano(g,c);for(let y=0;y<9;y++)for(let x=0;x<9;x++)disco(g,opp(c),x*64+(y%2)*32,y*62,12);poli(g,'#fbf8f0',[[196,0],[316,0],[292,70],[X,34],[220,70]]);ret(g,'#c81e2e',0,392,512,36)}},
 {n:'Vestido de festa',p:'alcaF',s:0,l:0,sh:'#ffc531',k:'longa',gl:'c',d:(g,c)=>{pano(g,c);for(let i=0;i<260;i++){g.globalAlpha=.35+.6*random();estr(g,'#fff6cf',random()*512,random()*512,2+random()*6)}g.globalAlpha=1;ret(g,'#ffc531',0,0,512,14);ret(g,'#ffc531',0,372,512,18)}},
 {n:'Saia e blusa',p:'fem',s:.6,sc:'#fbf8f0',l:0,sh:'#23252b',meia:'#fbf8f0',k:'prega',d:(g,c)=>{pano(g,'#fbf8f0');for(const s of[-1,1])poli(g,c,[[X+s*30,0],[X+s*110,0],[X+s*96,84],[X+s*8,130]]);poli(g,c,[[0,0],[80,0],[70,120],[0,120]]);poli(g,c,[[512,0],[432,0],[442,120],[512,120]]);for(const s of[-1,1])poli(g,'#d8202e',[[X,140],[X+s*62,108],[X+s*62,176]]);disco(g,'#b01624',X,142,14)}},
 {n:'Jardineira de saia',p:'fem',s:.62,sc:'c',l:0,sh:'#8a5a2c',meia:'#fbf8f0',k:'jeans',d:(g,c)=>{pano(g,c);for(let y=0;y<512;y+=44)ret(g,'#fbf8f0',0,y,512,16);const j='#3f68a8';ret(g,j,176,180,160,332);ret(g,j,0,330,512,182);for(const x of[182,304,60,426])ret(g,j,x,0,26,340);ret(g,'#345a94',216,216,80,64);disco(g,'#ffc531',195,196,11);disco(g,'#ffc531',317,196,11)}}];
function roupa(i,c,fem){const o=OUTFITS[i]||OUTFITS[0],p=({justa:fem?'fem':'justa',fem:fem?'fem':'justa',alca:fem?'alcaF':'alca',alcaF:fem?'alcaF':'alca'})[o.p]||o.p,q=k=>k==='c'?c:k==='d'?dk(c,.62):k;
  const R={o,corM:o.s?q(o.sc||(o.d&&o.n==='Macacão'?'#f3f0e7':'c')):null,corP:o.l?q(o.lc):null,sap:o.sh?q(o.sh):null,luva:o.gl?q(o.gl):null,meia:o.meia?q(o.meia):null,punho:o.punho||o.anel&&q(o.anel),osso:o.osso};if(!o.p)return R;
  R.tronco=tronco(p);const L=o.x?o.x(c):[];if(o.l)L.push(quadril(R.corP,o.lr>.056?.106:.078));R.extra=pack(L);
  if(o.k){const j=o.k==='jeans',k=j?'#3f68a8':c;const g=saia(SAIAS[j?'curta':o.k],o.k==='prega'?.075:.09,k,o.k==='longa'?'#ffc531':j?'#dfae4e':o.k==='prega'?dk(k,.7):'#fbf8f0',o.k==='prega'?18:9);R.saia=o.bola?pack([g,...Array.from({length:33},(_,n)=>{const j=n%3,a=n/33*2*PI+j*.1,y=[-.19,-.125,-.06][j],T0=(y-.075)/(-.31),q=1+.09*T0*T0*sin(a*9),R0=[.207,.181,.146][j]*q;return tint(ovo(.015,.015,.007,8).rotateY(a).translate(sin(a)*R0,y,cos(a)*R0),opp(c))})]):g}
  if(o.capa){const k=/^#(ec3a1c|8c1c3a|ff8a1f|ff6fae)$/.test(c)?'#22396e':'#c81e2e';R.capa=tint(grid(14,12,(u,v)=>{const t=1-v,a=(u-.5)*(1.9-.5*t),r=.1+.09*t;return[sin(a)*r*(1+.5*t),-t*.82,cos(a)*r*.8+.012*sin(u*22)*t]}),(x,y)=>y>-.05?'#ffc531':k)}
  return R}
function telaRoupa(i,c){const o=OUTFITS[i];if(!o||!o.d)return null;const e=document.createElement('canvas');e.width=e.height=512;o.d(e.getContext('2d'),c);const t=new T.CanvasTexture(e);t.encoding=T.sRGBEncoding;t.wrapS=T.RepeatWrapping;t.anisotropy=4;return t}

/* ---------- cabeça montada ---------- */
const CAB=[];
function cabelo(i){i=HAIR[i]?i:0;if(CAB[i]!==undefined)return CAB[i];const L=HAIR[i].f();return CAB[i]=L.length?fuse(L,[['position',3],['normal',3]]):null}
const BAIXO={};function cabeloBaixo(i){if(BAIXO[i]!==undefined)return BAIXO[i];const g=cabelo(i);if(!g)return BAIXO[i]=null;const h=g.clone(),P=h.attributes.position;for(let k=0;k<P.count;k++){const x=P.getX(k),y=P.getY(k),z=P.getZ(k),r=hypot(x,y,z),t=ss(.12,.4,y/(r||1));if(r>1.1&&t>0){const q=(r+(1.1-r)*t)/r;P.setXYZ(k,x*q,y*q,z*q)}}h.computeVertexNormals();return BAIXO[i]=h} // debaixo do chapéu
function cabeca(a,g,c,t,k){return pack([...(HATS[a]||HATS[0]).f(c,t,k),...(FACES[g]||FACES[0]).f(c,t,k)])}
function rosto(g,fem,modo){ // modo 0 palito, 1 pele clara, 2 pele escura
  const E=modo?'#1c1a1f':'#ffffff',S=modo===2?'#120c0a':fem?'#7a4022':'#3a2418',B=modo===2?'#e8a08c':'#c8353f';g.clearRect(0,0,512,512);
  for(const s of[-1,1]){g.save();g.translate(256,256);g.scale(s,1);
    if(fem&&modo){const k=g.createRadialGradient(128,92,4,128,92,50),q=modo===2?'255,90,90':'255,120,120';k.addColorStop(0,`rgba(${q},.6)`);k.addColorStop(1,`rgba(${q},0)`);g.fillStyle=k;g.fillRect(70,40,120,110)}
    const x=modo?82:92,y=modo?20:-4,w=modo?(fem?25:23):34,h=modo?(fem?40:36):58;
    if(modo===2){g.fillStyle='#fff';g.beginPath();g.ellipse(x,y,w+9,h+7,0,0,7);g.fill()}
    g.fillStyle=E;g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fill();if(modo){g.fillStyle='#fff';g.beginPath();g.ellipse(x-8,y-16,9,13,0,0,7);g.fill();g.beginPath();g.ellipse(x+7,y+16,4.5,6,0,0,7);g.fill()}
    g.lineCap='round';if(fem){g.strokeStyle=modo?'#1c1a1f':'#fff';const d=x-82,u=y-20-(modo?0:16);if(modo){g.lineWidth=9;g.beginPath();g.moveTo(56,-10);g.quadraticCurveTo(82,-38,112,-10);g.stroke()}g.lineWidth=8;for(const[a,b,c,e]of[[104,-18,126,-34],[111,-8,136,-16],[94,-25,108,-46]]){g.beginPath();g.moveTo(a+d+(modo?0:5),b+u);g.lineTo(c+d+(modo?0:5),e+u);g.stroke()}}
    if(modo){g.strokeStyle=S;g.lineWidth=fem?9:15;g.beginPath();if(fem){g.moveTo(52,-62);g.quadraticCurveTo(84,-84,118,-66)}else{g.moveTo(48,-52);g.quadraticCurveTo(84,-70,122,-54)}g.stroke()}
    g.restore()}
  if(modo){g.strokeStyle=fem?B:S;g.lineWidth=9;g.lineCap='round';g.beginPath();const w=fem?24:36;g.moveTo(256-w,fem?352:346);g.quadraticCurveTo(256,fem?374:372,256+w,fem?352:340);g.stroke()}}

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
 {n:'Melancia',esc:.2,d:g=>{ret(g,'#ff4f5e',0,0,512,512);for(let i=0;i<34;i++){const x=rn()*512,y=130+rn()*250;g.fillStyle='#1b1512';g.beginPath();g.ellipse(x,y,6,12,.3,0,7);g.fill()}ret(g,'#f3ffd8',0,0,512,96);ret(g,'#2f9a45',0,0,512,66);for(let i=0;i<8;i++)ret(g,'#1d6b30',i*64+10,0,26,60);ret(g,'#f3ffd8',0,430,512,20);ret(g,'#2f9a45',0,450,512,62)},poly:'#1d6b30'}];
const TELA=[];function telaArma(i){if(TELA[i])return TELA[i];sem=7+i*991;const e=document.createElement('canvas');e.width=e.height=512;SKINS[i].d(e.getContext('2d'));const t=new T.CanvasTexture(e);t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return TELA[i]=t}
return{CORES,CABELOS,PELES,HAIR,HATS,FACES,OUTFITS,SKINS,roupa,telaRoupa,cabelo,cabeloBaixo,cabeca,rosto,telaArma,dk,opp,LT};
};
