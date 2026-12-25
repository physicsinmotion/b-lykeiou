/* scn.js: πλούσιο σκηνικό για τις πίστες: άκρη δρόμου, τοπίο, ζωντανές στιγμές, ζώνες επιφάνειας, πινακίδες */
(()=>{"use strict";
const PI=Math.PI,cl=(x,a,b)=>x<a?a:x>b?b:x,sm=u=>{u=cl(u,0,1);return u*u*(3-2*u)};
const rnd=s=>{let a=s>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
const mul=(c,k)=>[Math.min(1,c[0]*k),Math.min(1,c[1]*k),Math.min(1,c[2]*k)],mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],nz=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
/* εργαλεία πάνω σε Geo· στρέφονται γύρω από κέντρο (x,z) με γωνία: f=(fx,fz) μπροστά, r=(fz,-fx) δεξιά */
function tools(G,ref){const K={get g(){return ref.g}};
  K.face=(p,c,k,out)=>{const g=ref.g;let n=nz(cr(sub(p[1],p[0]),sub(p[2],p[0])));if(out&&n[0]*out[0]+n[1]*out[1]+n[2]*out[2]<0)n=[-n[0],-n[1],-n[2]];const o=g.p.length/3;p.forEach(v=>g.v(v,n,c,k||20,[0,0]));for(let i=1;i<p.length-1;i++)g.i.push(o,o+i,o+i+1)};
  K.fr=(x,z,fx,fz)=>(u,y,f)=>[x+fz*u+fx*f,y,z-fx*u+fz*f];/* u δεξιά, y πάνω, f μπροστά */
  K.box=(P,u,y,f,su,sy,sf,c,k)=>{const a=su/2,b=sf/2,q=(i,j,l)=>P(u+i*a,y+j*sy,f+l*b),o=P(0,0,0),d=(i,j,l)=>sub(P(i,j,l),o);
    K.face([q(-1,0,1),q(1,0,1),q(1,1,1),q(-1,1,1)],c,k,d(0,0,1));K.face([q(1,0,-1),q(-1,0,-1),q(-1,1,-1),q(1,1,-1)],c,k,d(0,0,-1));K.face([q(1,0,1),q(1,0,-1),q(1,1,-1),q(1,1,1)],c,k,d(1,0,0));K.face([q(-1,0,-1),q(-1,0,1),q(-1,1,1),q(-1,1,-1)],c,k,d(-1,0,0));K.face([q(-1,1,1),q(1,1,1),q(1,1,-1),q(-1,1,-1)],c,k,[0,1,0])};
  K.cyl=(a,b,r0,r1,c,k,n)=>G.cyl(ref.g,a,b,r0,r1,c,k||20,n||7);K.sph=(x,y,z,rx,ry,rz,c,k,n)=>G.sphere(ref.g,x,y,z,rx,ry,rz,c,k||20,n||5);
  /* γωνιώδης βράχος: παραμορφωμένο θόλος με επίπεδες έδρες */
  K.rock=(x,z,r,h,c,R,k,cap)=>{const n=7,L=3,V=[];const a0=R()*6.28;for(let j=0;j<=L;j++){const t=j/L,w=Math.cos(t*PI/2*.92),ring=[];for(let i=0;i<n;i++){const a=a0+i/n*2*PI,q=r*w*(.78+R()*.44);ring.push([x+Math.cos(a)*q,(t*h)*(j?.9+R()*.2:1)-(j?0:.25),z+Math.sin(a)*q*.85])}V.push(ring)}
    for(let j=0;j<L;j++)for(let i=0;i<n;i++){const i2=(i+1)%n,m=.86+R()*.28,cc=cap&&j>=cap?[.95,.97,1]:mul(c,m),out=[V[j][i][0]-x,.4,V[j][i][2]-z];K.face([V[j][i],V[j][i2],V[j+1][i2]],cc,k,out);K.face([V[j][i],V[j+1][i2],V[j+1][i]],cc,k,out)}
    const tp=V[L];K.face(tp,cap?[.97,.98,1]:mul(c,1.12),k,[0,1,0])};
  /* ομαλός σωρός που σβήνει στο έδαφος */
  K.mound=(x,z,r,h,c0,c1,R,sx)=>{const g=ref.g,n=12,L=4,a0=R()*6.28,ca=Math.cos(a0),sa=Math.sin(a0),o=g.p.length/3,w=[];for(let i=0;i<n;i++)w.push(.8+R()*.4);for(let j=0;j<=L;j++){const t=j/L,q=r*(1-t),y=h*sm(t)-(j?0:.08);for(let i=0;i<=n;i++){const a=(i%n)/n*2*PI,u=Math.cos(a)*q*w[i%n]*(sx||1),v=Math.sin(a)*q*w[i%n],e=h/r*1.4*Math.sin(t*PI);g.v([x+u*ca-v*sa,y,z+u*sa+v*ca],nz([(Math.cos(a)*ca-Math.sin(a)*sa)*e,1,(Math.cos(a)*sa+Math.sin(a)*ca)*e]),mix(c0,c1,sm(t*1.2)),20.3,[0,0])}}
    for(let j=0;j<L;j++)for(let i=0;i<n;i++){const p=o+j*(n+1)+i;g.i.push(p,p+n+1,p+1,p+1,p+n+1,p+n+2)}};
  /* επίπεδη ακανόνιστη κηλίδα στο έδαφος */
  K.blot=(x,z,r,c,R,y,sx)=>{const g=ref.g,n=11,o=g.p.length/3,a0=R()*6.28,ca=Math.cos(a0),sa=Math.sin(a0);g.v([x,y,z],[0,1,0],c,20.3,[0,0]);for(let i=0;i<=n;i++){const a=(i%n)/n*2*PI,q=r*(.72+.34*Math.abs(Math.sin(a*2.5+a0*3))+.12*Math.sin(a*5+a0)),u=Math.cos(a)*q*(sx||1),v=Math.sin(a)*q;g.v([x+u*ca+v*sa,y,z-u*sa+v*ca],[0,1,0],c,20.3,[0,0])}for(let i=0;i<n;i++)g.i.push(o,o+2+i,o+1+i)};
  /* τούφα χορταριού: λεπίδες με σκούρα βάση και φωτεινή μύτη */
  K.tuft=(x,z,h,n,c0,c1,R,sp)=>{const g=ref.g;for(let i=0;i<n;i++){const a=R()*6.28,q=R()*(sp||.22),bx=x+Math.cos(a)*q,bz=z+Math.sin(a)*q,w=h*.1+R()*.05,b=a+1.57,H=h*(.65+R()*.55),l=H*(.2+R()*.45),o=g.p.length/3,N=[Math.cos(a)*.35,.94,Math.sin(a)*.35];
      g.v([bx-Math.cos(b)*w,0,bz-Math.sin(b)*w],N,c0,20.3,[0,0]);g.v([bx+Math.cos(b)*w,0,bz+Math.sin(b)*w],N,c0,20.3,[0,0]);g.v([bx+Math.cos(a)*l,H,bz+Math.sin(a)*l],N,c1,20.3,[0,0]);g.i.push(o,o+1,o+2)}};
  /* φτέρη / αγαύη: φύλλα σε κύκλο, δύο τμήματα το καθένα */
  K.fern=(x,z,h,n,w,c0,c1,R,dr)=>{const a0=R()*6.28;for(let i=0;i<n;i++){const a=a0+i/n*6.283+R()*.3,ca=Math.cos(a),sa=Math.sin(a),L=h*(.85+R()*.4),P=(t,y,s)=>[x+ca*t-sa*s,y,z+sa*t+ca*s],up=[ca*.3,.95,sa*.3];
      K.face([P(.05,.03,0),P(L*.5,h*.72,-w),P(L*.5,h*.8,0),P(L*.5,h*.72,w)],c0,20.3,up);K.face([P(L*.5,h*.72,-w),P(L,h*(dr==null?.42:dr),0),P(L*.5,h*.72,w),P(L*.5,h*.8,0)],c1,20.3,up)}};
  /* ψηφία επτά τμημάτων, για πινακίδες */
  const SEG={0:"abcdef",1:"bc",2:"abged",3:"abgcd",4:"fgbc",5:"afgcd",6:"afgedc",7:"abc",8:"abcdefg",9:"abcdfg","-":"g"};
  K.text=(P,str,u0,y,f,s,c)=>{const w=s*.52,st=s*.13;let u=u0-(str.length*(w+st*2)-st*2)/2+w/2;for(const ch of str){const b=(x,yy,sx,sy)=>K.face([P(u+x-sx/2,y+yy-sy/2,f),P(u+x+sx/2,y+yy-sy/2,f),P(u+x+sx/2,y+yy+sy/2,f),P(u+x-sx/2,y+yy+sy/2,f)],c,20.3,sub(P(0,0,1),P(0,0,0)));
      if(ch==="m"){b(0,-s*.02,w*1.1,st);[-1,0,1].forEach(q=>b(q*w*.5,-s*.26,st,s*.48))}else if(ch==="%"){b(-w*.3,s*.3,st*1.7,st*1.7);b(w*.3,-s*.3,st*1.7,st*1.7);for(let q=-3;q<=3;q++)b(q*w*.13,q*s*.12,st*.9,s*.15)}
      else if(ch==="/"){for(let q=-3;q<=3;q++)b(q*w*.13,q*s*.12,st*.9,s*.15)}else if(ch==="A")seg("abcefg",b);else if(ch==="B"){b(-w/2,0,st*1.5,s+st);[s/2,0,-s/2].forEach(q=>b(-w*.08,q,w*.84,st));b(w*.4,s/4,st*1.2,s*.34);b(w*.46,-s/4,st*1.2,s*.36)}else if(SEG[ch])seg(SEG[ch],b);u+=w+st*2}
    function seg(g,b){if(g.includes("a"))b(0,s/2,w,st);if(g.includes("g"))b(0,0,w,st);if(g.includes("d"))b(0,-s/2,w,st);if(g.includes("f"))b(-w/2,s/4,st,s/2);if(g.includes("b"))b(w/2,s/4,st,s/2);if(g.includes("e"))b(-w/2,-s/4,st,s/2);if(g.includes("c"))b(w/2,-s/4,st,s/2)}};
  return K}

/* ---------- σχέδιο: τι έχει κάθε πίστα. Ίδιο για όλους με το ίδιο seed ---------- */
function plan(T,W){const N=T.pts.length,sd=typeof T.seed==="number"?T.seed:7,Q=rnd(Math.imul(sd+17,2654435761)),E=T.env|0,tun=T.tun,dm=T.dip?66:14;
  const inZ=(i,m)=>T.inZ?T.inZ(i,m):false,free=(i,m)=>i>32+m&&i<N-34-m&&!(i>=tun[0]-dm-m&&i<=tun[1]+dm+m)&&!inZ(i,m+4)&&!(T.bridge!=null&&Math.abs(i-T.bridge)<16+m)&&!(T.sc&&i>T.sc.a-8-m&&i<T.sc.b+8+m)&&!(T.cliff&&i>T.cliff.a-8-m&&i<T.cliff.b+8+m);
  const crv=(i,h)=>{let c=0;for(let q=-h;q<=h;q+=2)c=Math.max(c,Math.abs(T.curv[((i+q)%N+N)%N]));return c},busy=[],ok=(i,m,h,cm)=>free(i,m)&&crv(i,h)<cm&&busy.every(b=>Math.abs(b[0]-i)>b[1]+m);
  const find=(m,h,cm,u0,u1)=>{let b=null,bc=9;for(let t=0;t<160;t++){const i=Math.floor(N*(u0+Q()*(u1-u0)));if(!ok(i,m,h,1))continue;const c=crv(i,h);if(c<cm){busy.push([i,m]);return i}if(c<bc){bc=c;b=i}}if(b!=null&&bc<cm*1.7){busy.push([b,m]);return b}return null};
  const S={E,Q};
  /* ζωντανές στιγμές: μία μεγάλη και μία μικρή */
  S.train=find(9,8,.006,.25,.8);
  S.herd=find(8,4,.02,.12,.95);
  S.heli=E>=2&&sd%2===0?1:0;
  if(E===1||E===2)S.fall=find(12,4,.05,.15,.9);
  if(E===1){const a=Math.floor(N*(.1+Q()*.3));S.storm={a,b:a+Math.floor(N*.3)}}
  if(E===2){const a=Math.floor(N*(.45+Q()*.2));S.storm={a,b:a+Math.floor(N*.25)}}
  /* ζώνη επιφάνειας: 0 νερό, 1 άμμος, 2 πάγος, 3 βρεγμένο */
  {const L=E===2?11:9,i=find(L+4,8,.012,.1,.92);if(i!=null)S.zone={a:i-(L>>1),b:i+(L>>1),kind:E===0?0:E===1?1:E===2?2:3}}
  /* ζώνη μέσης ταχύτητας */
  {let b=null;for(let t=0;t<200&&!b;t++){const n=Math.round(100/T.SP),i=Math.floor(N*(.08+Q()*.8));if(!(S.zone&&S.zone.b>i-10&&S.zone.a<i+n+10)&&free(i,4)&&free(i+n,4)&&crv(i,3)<.02&&crv(i+n,3)<.02&&busy.every(q=>Math.abs(q[0]-i)>q[1]+4&&Math.abs(q[0]-i-n)>q[1]+4))b={a:i,b:i+n,d:Math.round(n*T.SP)}}S.avg=b}
  /* πινακίδες κλίσης στα πιο απότομα σημεία */
  S.grade=[];if(T.H){const G=[];for(let i=20;i<N-20;i+=2){const p=T.pts[i],q=T.pts[(i+6)%N];G.push([i,(T.H(q[0],q[1])-T.H(p[0],p[1]))/(6*T.SP)])}G.sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]));for(const[i,g]of G){if(S.grade.length>=4||Math.abs(g)<.045)break;const j=i-Math.round(16/T.SP);if(free(j,1)&&S.grade.every(q=>Math.abs(q.i-j)>60))S.grade.push({i:j,g})}}
  return S}

function build(c){const{T,G,parts,W,near,SX,dTrack,lv}=c,{pts,nrm,tan,N,SP,curv,tun}=T,E=T.env|0,S=T.scn||plan(T,W),Q=rnd(Math.imul((typeof T.seed==="number"?T.seed:7)+5,40503)),D=lv>1?.3:lv?.6:1;T.scn=S;
  const ref={g:new G.Geo()},K=tools(G,ref),push=()=>{if(ref.g.i.length)parts.push({g:ref.g,scn:1});ref.g=new G.Geo()},chk=()=>{if(ref.g.p.length/3>54000)push()};
  /* κατειλημμένα τετράγωνα (2 m) από ό,τι υπάρχει ήδη */
  const occ=new Set(),ck=(x,z)=>Math.floor(x/2)*100003+Math.floor(z/2);parts.forEach(p=>{if(p.sky||p.mv)return;const P=p.g.p;for(let i=0;i<P.length;i+=3)if(P[i+1]>.7&&P[i+1]<30)occ.add(ck(P[i],P[i+2]))});
  const clear=(x,z,r)=>{for(let a=-r;a<=r;a+=2)for(let b=-r;b<=r;b+=2)if(occ.has(ck(x+a,z+b)))return false;return true},mark=(x,z,r)=>{for(let a=-r;a<=r;a+=2)for(let b=-r;b<=r;b+=2)occ.add(ck(x+a,z+b))};
  const J=i=>((i%N)+N)%N,at=(i,l,y)=>{const j=J(i);return[pts[j][0]+nrm[j][0]*l,y||0,pts[j][1]+nrm[j][1]*l]},dm=T.dip?50:6,inT=i=>i>=tun[0]-dm&&i<=tun[1]+dm,zn=(i,m)=>T.inZ?T.inZ(i,m):false;
  const okS=(i,l,m)=>{const j=J(i);if(inT(j)||zn(j,3)||near(j))return false;const p=at(j,l);if(SX(p[0],p[2])||(T.scX&&T.scX(p[0],p[2]))||(T.cliffX&&T.cliffX(p[0],p[2])))return false;return dTrack(p[0],p[2])[0]>Math.min(Math.abs(l),W+20)-(m||.8)};
  const inS=(z,i,m)=>z&&i>=z.a-m&&i<=z.b+m;
  /* σταθερή λωρίδα κατά μήκος του δρόμου: prof(i)=>[[απόσταση,ύψος],...] */
  const strip=(sd,i0,i1,prof,col,k,st)=>{st=st||1;let pv=null;for(let i=i0;i<=i1;i+=st){const P=prof(i).map(([o,y])=>at(i,sd*o,y));if(pv)for(let q=0;q<P.length-1;q++){const n=nrm[J(i)],m=[pv[q],P[q],P[q+1],pv[q+1]];K.face(m,col(i,q),k||20,[-n[0]*sd*.5,.8,-n[1]*sd*.5])}pv=P;chk()}};
  const wallRuns=f=>{[[T.wallL,-1],[T.wallR,1]].forEach(([A,sd])=>{let a=-1;for(let i=0;i<=N;i++){const on=i<N&&A[i]&&!(i>=tun[0]-4&&i<=tun[1]+4)&&!zn(i,3);if(on&&a<0)a=i;if(!on&&a>=0){if(i-1>a)f(sd,a,i-1);a=-1}}})};
  const corners=f=>{for(let i=2;i<N;i++)if(Math.abs(curv[i])>.016&&Math.abs(curv[J(i-6)])<.016&&Math.abs(curv[J(i-20)])<.016){const sd=curv[i]>0?-1:1,L=[];for(let q=0;q<9;q++){const j=i+q*2;if(j>26&&j<N-26&&!inT(j)&&!zn(j,8)&&!near(j)&&!(T.bridge!=null&&Math.abs(j-T.bridge)<14))L.push(j)}if(L.length>2)f(L,sd);chk()}};

  /* ================= 1. ΑΚΡΗ ΔΡΟΜΟΥ ================= */
  if(E===0){const BK=[[.34,.22,.12],[.4,.26,.14],[.29,.19,.11]],CUT=[.78,.6,.36];
    wallRuns((sd,a,b)=>{for(let i=a;i<b;i+=4){const e=Math.min(b,i+4),o=W+3.05,j=(i>>2)%3;[[.3,.3,0],[.86,.25,.06]].forEach(([y,r,s],q)=>{const p=at(i,sd*(o+s),y),t=at(e,sd*(o+s),y);K.cyl(p,t,r,r*.94,BK[(j+q)%3],20,7);if(i===a)K.sph(p[0],p[1],p[2],r*.9,r*.9,r*.9,CUT,20,4)});const p=at(i,sd*(o+.38),0),p2=at(i,sd*(o-.36),0);K.cyl(p,[p[0],1.45,p[2]],.12,.1,BK[(j+1)%3],20,6);K.cyl([p2[0],0,p2[2]],[p2[0],.66,p2[2]],.09,.08,BK[j],20,5);if(Q()<.3){const m=at(i+2,sd*(o-.05),1.12);K.sph(m[0],m[1],m[2],.5,.09,.26,[.24,.42,.12],20,4)}chk()}});
    corners((L,sd)=>L.forEach((j,q)=>{const p=at(j,sd*(W+2.2)),n=nrm[J(j)],t=tan[J(j)],P=K.fr(p[0],p[2],t[0],t[1]);if(q%2)return;K.cyl(P(-.75,.62,0),P(.75,.62,0),.62,.62,[.86,.7,.32],20,12);[-.76,.76].forEach(u=>K.cyl(P(u,.62,0),P(u*1.02,.62,0),.6,.02,[.93,.8,.46],20,12));[-.35,.35].forEach(u=>K.cyl(P(u-.03,.62,0),P(u+.03,.62,0),.635,.635,[.62,.3,.16],20,12))}))}
  if(E===1){const ST=[[.74,.55,.36],[.66,.46,.3],[.8,.62,.42],[.6,.42,.28]];
    wallRuns((sd,a,b)=>{const o=W+2.95,hh=i=>.78+.22*Math.sin(i*1.7)+.1*Math.sin(i*4.1),ta=i=>cl(Math.min(i-a+.6,b-i+.6)/2,.15,1);strip(sd,a,b,i=>{const h=hh(i)*ta(i);return[[o,-.1],[o+.06,h*.5],[o+.14,h],[o+.62,h*.96],[o+.8,-.1]]},(i,q)=>mul(ST[(i*7+q*3)%4],q===2?1.12:.92+((i*13+q*5)%7)*.025),20);
      for(let i=a+1;i<b;i+=3){if(Q()<.55*D){const p=at(i,sd*(o-.35-Q()*.3));K.rock(p[0],p[2],.28+Q()*.3,.3+Q()*.3,ST[(i*3)%4],Q,20);chk()}}});
    corners((L,sd)=>L.forEach((j,q)=>{const p=at(j,sd*(W+2.3));for(let h=0;h<3-(q%2);h++){const a=.36*h;K.cyl([p[0],a,p[2]],[p[0],a+.34,p[2]],.56,.56,(q+h)%3?[.09,.09,.1]:[.9,.88,.82],20,10);K.cyl([p[0],a+.34,p[2]],[p[0],a+.341,p[2]],.54,.24,[.13,.13,.14],20,10)}0}))}
  if(E===2){const SN=[[.9,.93,.98],[.95,.97,1],[.86,.9,.97]];
    [-1,1].forEach(sd=>{let a=-1;const A=sd<0?T.wallL:T.wallR;for(let i=26;i<=N-26;i++){const on=i<N-26&&!inT(i)&&!zn(i,4)&&!near(i)&&!(T.bridge!=null&&Math.abs(i-T.bridge)<13)&&!(T.sc&&i>T.sc.a-7&&i<T.sc.b+7)&&!(T.cliff&&i>T.cliff.a-6&&i<T.cliff.b+6);if(on&&a<0)a=i;if((!on||i===N-26)&&a>=0){const b=i-1;if(b-a>4)strip(sd,a,b,k=>{const w=A[k]?1:.52,t=cl(Math.min(k-a,b-k)/4,0,1),h=t*w*(1.35+.24*Math.sin(k*.9)+.18*Math.sin(k*2.3+sd));return[[W+1.9,-.02],[W+2.5,h*.62],[W+3.0,h*.97],[W+3.9,h*1.04],[W+5.2,h*.5],[W+6.8,-.04]]},(k,q)=>[[.6,.71,.89],[.76,.84,.96],[1,1,1],[.9,.94,1],[.86,.9,.97]][q].map((v,m)=>Math.min(1,v*(.95+((k*5+q*2)%4)*.025))),20.3);a=-1}}});
    for(let i=30;i<N-28;i+=9){if(!okS(i,W+2.9,2))continue;[-1,1].forEach(sd=>{const p=at(i,sd*(W+2.75));K.cyl(p,[p[0],2.5,p[2]],.05,.05,[.95,.35,.08],20,5);K.cyl([p[0],1.9,p[2]],[p[0],2.2,p[2]],.055,.055,[.1,.1,.12],20,5)});chk()}
    corners((L,sd)=>L.forEach((j,q)=>{const p=at(j,sd*(W+2.5)),t=tan[J(j)],P=K.fr(p[0],p[2],-nrm[J(j)][0]*sd,-nrm[J(j)][1]*sd);if(q%2)return;K.box(P,0,.75,0,1.9,.85,.08,[.86,.1,.14],20);for(let u=-1;u<=1;u+=2)K.cyl(P(u*.75,0,-.06),P(u*.75,1.7,-.06),.05,.05,[.25,.27,.32],20,5);const s=curv[J(j)]>0?1:-1;[-.45,.35].forEach(o=>{K.face([P(o-.18*s,.85,.06),P(o+.04*s,.85,.06),P(o+.26*s,1.17,.06),P(o+.04*s,1.17,.06)],[1,1,1],20.3,sub(P(0,0,1),P(0,0,0)));K.face([P(o+.04*s,1.17,.06),P(o+.26*s,1.17,.06),P(o+.04*s,1.5,.06),P(o-.18*s,1.5,.06)],[1,1,1],20.3,sub(P(0,0,1),P(0,0,0)))})}))}
  if(E===3){const AD=[[.12,.34,.74],[.88,.18,.2],[.96,.74,.12],[.1,.6,.48],[.93,.93,.95],[.46,.2,.66]];
    wallRuns((sd,a,b)=>{const o=W+2.95;strip(sd,a,b,()=>[[o-.12,0],[o-.1,.16],[o+.04,.34],[o+.08,.86],[o+.3,.86],[o+.42,0]],(i,q)=>q===2?AD[Math.floor(i/5)%6]:q===3?[.8,.81,.84]:[.62,.63,.67],20);
      for(let i=a;i<=b;i+=2){const p=at(i,sd*(o+.2));K.cyl([p[0],.86,p[2]],[p[0],1.62,p[2]],.035,.035,[.55,.57,.62],20,4)}[1.2,1.6].forEach(y=>{for(let i=a;i<b;i+=3)K.cyl(at(i,sd*(o+.2),y),at(Math.min(b,i+3),sd*(o+.2),y),.035,.035,[.68,.7,.75],20,4)});chk()});
    corners((L,sd)=>L.forEach((j,q)=>{const p=at(j,sd*(W+2.25)),t=tan[J(j)],P=K.fr(p[0],p[2],t[0],t[1]),c=q%2?[.95,.95,.96]:[.88,.13,.13];K.box(P,0,0,0,.62,.34,1.9,mul(c,.86),20);K.box(P,0,.34,0,.4,.62,1.8,c,20);K.box(P,0,.96,-.5,.2,.1,.2,[.1,.1,.12],20);K.box(P,0,.96,.5,.2,.1,.2,[1,.62,.1],4)}))}
  push();

  /* ================= 2. ΤΟΠΙΟ ΚΟΝΤΑ ΣΤΟΝ ΔΡΟΜΟ ================= */
  const scat=(n,l0,l1,f,m)=>{for(let q=0;q<n*D;q++){const i=Math.floor(Q()*N),sd=Q()<.5?-1:1,l=l0+Math.pow(Q(),1.35)*(l1-l0);if(i<8||i>N-8||!okS(i,sd*l,m==null?.6:m))continue;const p=at(i,sd*l);f(p[0],p[2],i,sd,l);if((q&15)===0)chk()}chk()};
  /* βραχώδη τοιχώματα φαραγγιού δίπλα στον δρόμο */
  const cliffs=(cnt,hmin,hmax,cols,cap)=>{let made=0;for(let t=0;t<900&&made<cnt;t++){const i0=40+Math.floor(Q()*(N-120)),sd=Q()<.5?-1:1,len=14+Math.floor(Q()*22),o0=W+7.6+Q()*4,dep=9+Q()*6;let good=true;
      for(let i=i0-2;i<=i0+len+2&&good;i+=2){for(const l of[o0-1.5,o0+dep*.6,o0+dep])if(!okS(i,sd*l,1.5)){good=false;break}if(!good)break;const p=at(i,sd*(o0+dep*.5));if((E!==1&&!clear(p[0],p[2],2))||(T.lm&&T.lmD(p[0],p[2])<6)||(T.houses||[]).some(h=>Math.hypot(h[0]-p[0],h[1]-p[2])<18)||inS(S.zone,i,6)||(S.train!=null&&Math.abs(i-S.train)<9)||(S.herd!=null&&Math.abs(i-S.herd)<7)||(S.avg&&(Math.abs(i-S.avg.a)<4||Math.abs(i-S.avg.b)<4)))good=false}
      if(!good)continue;made++;(S.cl=S.cl||[]).push({a:i0,b:i0+len,sd,o:o0-.6});const h0=hmin+Q()*(hmax-hmin),LV=[0,.14,.3,.34,.55,.6,.82,1],SB=[0,.35,.5,1.5,1.8,3,3.3,3.8],n=Math.ceil(len/1.5),V=[];
      for(let s=0;s<=n;s++){const i=i0+s*len/n,ii=Math.round(i),u=s/n,tp=Math.pow(Math.sin(PI*cl(u,.02,.98)),.42),h=h0*tp*(.86+.28*Math.abs(Math.sin(s*1.13+t))),w=.9*Math.sin(s*2.1+t)+.6*Math.sin(s*4.7);V.push(LV.map((q,j)=>at(ii,sd*(o0+(1-tp)*3+w*(j<7?.7:.3)+SB[j]*(.7+.5*Math.abs(Math.sin(s*3.3+j*1.9)))),q*h-(j?0:.4))).concat([at(ii,sd*(o0+dep*.8+w),h*.72),at(ii,sd*(o0+dep+3),-.3)]))}
      for(let s=0;s<n;s++)for(let j=0;j<V[0].length-1;j++){const a=V[s][j],b=V[s+1][j],d=V[s][j+1],e=V[s+1][j+1],nn=nrm[J(i0)],out=j>7?[nn[0]*sd,1.2,nn[1]*sd]:[-nn[0]*sd,.35,-nn[1]*sd],flat=j===2||j===4||j===6,c=cap&&(flat||j>=6)?[.95,.97,1]:mul(cols[(j+made)%cols.length],flat?1.16:1),k=cap&&(flat||j>=6)?20.3:20.45;K.face([a,b,e],c,k,out);K.face([a,e,d],c,k,out)}
      for(let s=1;s<n;s+=2){const p=at(Math.round(i0+s*len/n),sd*(o0-1-Q()*1.6));K.rock(p[0],p[2],.5+Q()*1.1,.5+Q()*1.1,cols[s%cols.length],Q,20.45,cap?2:0)}
      for(let i=i0;i<i0+len;i+=1){const p=at(i,sd*(o0+dep*.5));mark(p[0],p[2],6)}chk()}return made};

  if(E===0){const g0=[.12,.27,.06],g1=[[.42,.68,.18],[.54,.74,.24],[.36,.6,.16],[.7,.76,.32]];
    for(let i=0;i<N;i++)for(const sd of[-1,1])for(let q=0;q<(D>.9?6:D>.5?3:1);q++){const l=W+1.1+Math.pow(Q(),1.7)*11;if(l>W+2.4&&l<W+3.7&&(sd<0?T.wallL:T.wallR)[i])continue;if(!okS(i,sd*l,.5))continue;const p=at(i,sd*l);K.tuft(p[0]+Q()-.5,p[2]+Q()-.5,.42+Q()*.55,5,g0,g1[Math.floor(Q()*4)],Q,.3);if((i&31)===0)chk()}
    scat(420,W+3.8,W+15,(x,z)=>K.fern(x,z,.55+Q()*.55,7,.1+Q()*.04,[.2,.46,.13],[.46,.72,.24],Q));
    scat(110,W+4.5,W+18,(x,z)=>K.rock(x,z,.4+Q()*1.1,.35+Q()*.9,[.42,.42,.4],Q,20.45));
    /* μικρά δεντράκια και θάμνοι με φυλλωσιά από έδρες */
    scat(150,W+5.5,W+20,(x,z)=>{const h=1.1+Q()*1.7,c=[.16+Q()*.12,.4+Q()*.16,.1+Q()*.05];K.cyl([x,0,z],[x,h*.5,z],.07,.05,[.36,.24,.14],20,4);for(let q=0;q<4;q++){const a=q*1.7+h;K.sph(x+Math.cos(a)*h*.24,h*(.42+q*.13),z+Math.sin(a)*h*.24,h*(.36-q*.04),h*(.3-q*.03),h*(.36-q*.04),mul(c,.85+q*.13),20,6)}});
    /* πεσμένοι κορμοί με βρύα */
    scat(26,W+5,W+15,(x,z)=>{const a=Q()*6.28,L=2.4+Q()*3,r=.3+Q()*.22,e=[x+Math.cos(a)*L,r*.8,z+Math.sin(a)*L];K.cyl([x,r*.8,z],e,r,r*.8,[.36,.25,.15],20,8);K.cyl([x,r*.8,z],[x-Math.cos(a)*.01,r*.8,z-Math.sin(a)*.01],r*.95,.02,[.8,.64,.4],20,8);K.sph((x+e[0])/2,r*1.5,(z+e[2])/2,L*.24,.12,r*.9,[.26,.46,.13],20,5);for(let q=0;q<3;q++){const t=.2+Q()*.6;K.sph(x+(e[0]-x)*t+Q()*.4,.14,z+(e[2]-z)*t+Q()*.4,.14,.1,.14,[.86,.3,.16],20,4)}});
    /* μανιτάρια, αγριολούλουδα σε συστάδες */
    scat(130,W+3.6,W+13,(x,z)=>{const c=[[1,.86,.2],[.93,.36,.55],[.97,.97,1],[.58,.48,.95],[1,.5,.15]][Math.floor(Q()*5)];for(let q=0;q<6;q++){const a=x+(Q()-.5)*1.6,b=z+(Q()-.5)*1.6,h=.28+Q()*.25;K.cyl([a,0,b],[a,h,b],.015,.012,[.2,.45,.12],20.3,3);for(let m=0;m<4;m++){const t=m*1.571;K.face([[a,h,b],[a+Math.cos(t-.5)*.12,h+.05,b+Math.sin(t-.5)*.12],[a+Math.cos(t+.5)*.12,h+.05,b+Math.sin(t+.5)*.12]],c,20.3,[0,1,0])}}});
    cliffs(3,3,6,[[.46,.45,.42],[.4,.4,.38],[.5,.48,.44]])}
  if(E===1){const RS=[[.78,.48,.3],[.86,.6,.38],[.7,.4,.26],[.9,.68,.45],[.74,.44,.28]];
    cliffs(9,5,14,RS);
    /* χαμηλοί αμμόλοφοι δίπλα στον δρόμο */
    scat(44,W+6,W+24,(x,z,i)=>{if(!clear(x,z,2))return;const a=.7+(Q()-.5)*.6,L=3+Q()*4.5,h=.5+Q()*1.1,ca=Math.cos(a),sa=Math.sin(a),P=(u,v,y)=>[x+u*ca-v*sa,y,z+u*sa+v*ca],n=8,A=[],B=[],C=[];for(let q=0;q<=n;q++){const t=q/n*2-1,w=1-t*t;A.push(P(t*L,-L*.5*w,-.05));B.push(P(t*L,L*.1*w+t*t*L*.18,h*w));C.push(P(t*L,L*.42*w+t*t*L*.18,-.05))}for(let q=0;q<n;q++){K.face([A[q],A[q+1],B[q+1],B[q]],[.93,.78,.52],20.3,[0,1,0]);K.face([B[q],B[q+1],C[q+1],C[q]],[.76,.57,.35],20.3,[0,1,0])}});
    for(let i=0;i<N;i+=D>.9?1:2)for(const sd of[-1,1]){if(Q()<.45)continue;const l=W+1.4+Math.pow(Q(),1.6)*12;if(l>W+2.4&&l<W+4&&(sd<0?T.wallL:T.wallR)[i])continue;if(!okS(i,sd*l,.5))continue;const p=at(i,sd*l);K.tuft(p[0],p[2],.35+Q()*.5,6,[.5,.38,.2],[[.86,.74,.42],[.76,.66,.34],[.66,.62,.32]][Math.floor(Q()*3)],Q,.26);if((i&31)<2)chk()}
    scat(520,W+1.6,W+16,(x,z)=>{const r=.08+Q()*.22;K.sph(x,r*.3,z,r*1.3,r*.8,r,mul(RS[Math.floor(Q()*5)],.8+Q()*.3),20,3)});
    scat(130,W+4.6,W+24,(x,z)=>K.rock(x,z,.5+Q()*1.6,.4+Q()*1.5,RS[Math.floor(Q()*5)],Q,20.45));
    /* αγαύες, βαρελόκακτοι με λουλούδι, φραγκοσυκιές */
    scat(90,W+4.6,W+18,(x,z)=>K.fern(x,z,.8+Q()*.5,11,.13,[.28,.46,.3],[.5,.66,.42],Q,.95));
    scat(70,W+4.6,W+17,(x,z)=>{for(let q=0;q<1+Q()*3;q++){const a=x+(q?(Q()-.5)*1.6:0),b=z+(q?(Q()-.5)*1.6:0),r=.26+Q()*.24;K.sph(a,r*.8,b,r,r*1.05,r,[.24,.45,.2],20,6);for(let m=0;m<8;m++){const t=m*.785;K.cyl([a+Math.cos(t)*r*.95,r*.2,b+Math.sin(t)*r*.95],[a+Math.cos(t)*r*.45,r*1.75,b+Math.sin(t)*r*.45],.035,.02,[.62,.72,.4],20.3,3)}K.sph(a,r*1.86,b,.11,.09,.11,[.95,.3,.5],20,4)}});
    scat(46,W+5,W+18,(x,z)=>{const pad=(a,y,b,s,t)=>K.sph(a,y,b,s*Math.abs(Math.cos(t))+.09,s*1.2,s*Math.abs(Math.sin(t))+.09,[.3+Q()*.06,.52+Q()*.08,.26],20,6);for(let q=0;q<4;q++){const t=Q()*3.14,a=x+(Q()-.5),b=z+(Q()-.5);pad(a,.42,b,.36,t);pad(a+.22*Math.cos(t),1.02,b+.22*Math.sin(t),.28,t+.3);if(Q()<.6){pad(a-.2*Math.cos(t),.98,b-.2*Math.sin(t),.24,t);K.sph(a-.2*Math.cos(t),1.3,b-.2*Math.sin(t),.07,.1,.07,[.86,.16,.32],20,4)}}});
    /* εγκαταλειμμένα: ρόδες κάρου, κρανία, ξύλινος φράχτης */
    scat(16,W+5,W+13,(x,z)=>{const a=Q()*6.28,P=K.fr(x,z,Math.cos(a),Math.sin(a)),n=14;for(let q=0;q<n;q++){const t=q/n*6.283,u=(q+1)/n*6.283;K.cyl(P(Math.cos(t)*.85,.75+Math.sin(t)*.85,Math.sin(t)*.2),P(Math.cos(u)*.85,.75+Math.sin(u)*.85,Math.sin(u)*.2),.06,.06,[.42,.28,.17],20,4);if(q%2)K.cyl(P(0,.75,0),P(Math.cos(t)*.85,.75+Math.sin(t)*.85,Math.sin(t)*.2),.035,.035,[.5,.35,.22],20,3)}K.cyl(P(0,.75,-.12),P(0,.75,.12),.13,.13,[.35,.23,.14],20,7)});
    scat(16,W+4,W+11,(x,z)=>{const a=Q()*6.28,P=K.fr(x,z,Math.cos(a),Math.sin(a)),b=[.93,.89,.78];K.sph(x,.24,z,.2,.2,.2,b,20,6);K.box(P,0,.06,.3,.17,.17,.36,b,20);[-1,1].forEach(s=>{K.cyl(P(s*.16,.34,-.04),P(s*.5,.42,-.05),.055,.045,b,20,5);K.cyl(P(s*.5,.42,-.05),P(s*.62,.68,.04),.045,.012,b,20,5);K.sph(...P(s*.1,.27,.17),.05,.05,.05,[.1,.08,.07],20,4)})})}
  if(E===2){const RK=[[.36,.4,.48],[.42,.46,.54],[.32,.35,.43]];
    cliffs(6,4,10,[[.4,.45,.54],[.46,.52,.62],[.35,.4,.5]],1);
    /* απαλοί σωροί φρέσκου χιονιού */
    scat(120,W+7.5,W+30,(x,z)=>{const r=1.6+Q()*3.4;K.mound(x,z,r*1.3,r*(.3+Q()*.2),[.84,.89,.97],[1,1,1],Q,1+Q()*.6)});
    scat(130,W+7,W+26,(x,z)=>K.rock(x,z,.6+Q()*1.6,.6+Q()*1.8,RK[Math.floor(Q()*3)],Q,20.45,2));
    /* ξερά χόρτα και κλαδιά που ξεπροβάλλουν */
    scat(420,W+6.6,W+18,(x,z)=>K.tuft(x,z,.35+Q()*.4,5,[.45,.36,.24],[.84,.74,.5],Q,.2));
    scat(60,W+7,W+18,(x,z)=>{const h=.9+Q()*1.1;for(let q=0;q<5;q++){const a=q*1.26+Q(),t=[x+Math.cos(a)*h*.45,h*(.7+Q()*.4),z+Math.sin(a)*h*.45];K.cyl([x,0,z],t,.05,.025,[.3,.22,.17],20,4);K.sph(t[0],t[1],t[2],.12,.07,.12,[.96,.98,1],20.3,4);if(Q()<.7)K.sph((x+t[0])/2,t[1]*.62,(z+t[2])/2,.07,.07,.07,[.86,.12,.14],20,4)}});
    /* κρύσταλλοι πάγου */
    scat(30,W+7,W+20,(x,z)=>{for(let q=0;q<4;q++){const a=Q()*6.28,h=.8+Q()*1.7,r=.16+Q()*.2,b=[x+Math.cos(a)*.5,0,z+Math.sin(a)*.5],t=[b[0]+Math.cos(a)*h*.35,h,b[2]+Math.sin(a)*h*.35],m=[b[0]+(t[0]-b[0])*.72,h*.72,b[2]+(t[2]-b[2])*.72];K.cyl(b,m,r,r*.86,[.56,.8,.95],20,6);K.cyl(m,t,r*.86,.01,[.78,.93,1],20,6)}});
    /* στοίβες ξύλα με χιόνι */
    scat(14,W+7,W+14,(x,z,i)=>{if(!clear(x,z,2))return;const t=tan[J(i)],P=K.fr(x,z,t[0],t[1]);for(let r=0;r<3;r++)for(let q=0;q<4-r;q++)K.cyl(P((q-(3-r)/2)*.46,.24+r*.4,-1),P((q-(3-r)/2)*.46,.24+r*.4,1),.22,.22,[.46,.31,.19],20,7);K.sph(...P(0,1.32,0),.62,.16,1.1,[.97,.98,1],20.3,6)})}
  if(E===3){/* πεζοδρόμιο με πλάκες, γρασίδι σε παρτέρια, βιτρίνες στα ισόγεια */
    [-1,1].forEach(sd=>{let a=-1;for(let i=6;i<=N-6;i++){const on=i<N-6&&okS(i,sd*(W+9.8),1)&&!(T.cliff&&i>T.cliff.a-4&&i<T.cliff.b+4);if(on&&a<0)a=i;if((!on||i===N-6)&&a>=0){if(i-1-a>3){const b=i-1;const RW=D<.5?1:4,rw=5.6/RW;for(let r=0;r<RW;r++)strip(sd,a,b,()=>[[W+4.4+r*rw,.055],[W+4.4+(r+1)*rw,.055]],(k)=>{const v=((k*5+r*3)%7)*.018+((k+r)%2?.05:0);return[.6+v,.57+v,.53+v]},20.3);strip(sd,a,b,()=>[[W+10,.055],[W+10.35,.13],[W+10.6,.13],[W+10.6,-.05]],()=>[.72,.72,.74],20.3)}a=-1}}});
    /* παρτέρια και δέντρα σε σειρά πίσω από το πεζοδρόμιο */
    for(let i=20;i<N-20;i+=7)for(const sd of[-1,1]){if(Q()<.25||!okS(i,sd*(W+7.6),1))continue;const p=at(i,sd*(W+7.6));if(!clear(p[0],p[2],1))continue;const t=tan[J(i)],P=K.fr(p[0],p[2],t[0],t[1]);K.box(P,0,.05,0,1.5,.34,4.4,[.58,.56,.55],20);K.box(P,0,.3,0,1.26,.14,4.16,[.22,.42,.13],20.3);for(let q=0;q<(D>.5?10:4);q++){const u=(Q()-.5)*1,f=(Q()-.5)*3.8,w=P(u,.44,f);if(q%3===0)K.sph(w[0],.58,w[2],.3,.26,.3,[.2+Q()*.1,.46+Q()*.1,.14],20,5);else K.sph(w[0],.5,w[2],.1,.1,.1,[[.95,.3,.35],[1,.8,.25],[.9,.5,.9]][q%3],20.3,4)}
      if(i%14<7){const w=P(0,0,0),h=2.7+Q()*.8,c=[.2+Q()*.08,.44+Q()*.12,.14];K.cyl([w[0],.4,w[2]],[w[0],h,w[2]],.13,.1,[.36,.25,.16],20,6);[[0,h+.9,0,1.35],[.8,h+.5,.3,.95],[-.7,h+.6,-.5,1],[.1,h+1.7,.1,.9]].forEach(([u,y,f,r],q)=>{const e=P(u,y,f);K.sph(e[0],e[1],e[2],r,r*.86,r,mul(c,.86+q*.1),20,6)})}chk()}
    /* βιτρίνες: περίπτερα και μικρά μαγαζιά όπου χωράνε */
    const SC=[[.86,.24,.2],[.14,.46,.72],[.95,.66,.14],[.18,.56,.36],[.62,.28,.62],[.9,.44,.2]];let sh=0;
    /* ισόγεια των κτιρίων: βιτρίνες, επιγραφή, τέντα, πόρτα */
    (T.fronts||[]).forEach((o,q0)=>{if(D<.5&&q0%2)return;const hw=o.hw-.6,hd=o.hd-.6,P=K.fr(o.x,o.z,o.f[0],o.f[1]),c=SC[(q0*5+1)%6],w=hw*2-.5,fz=hd+.12,n=Math.max(2,Math.round(w/2.6)),u0=-w/2,du=w/n,dr=q0%n,bw=[[.9,.87,.8],[.35,.24,.2],[.24,.28,.36],[.78,.74,.68]][q0%4];
      K.box(P,0,0,fz-.1,w+.3,.5,.44,mul(bw,.75),20);K.box(P,0,2.75,fz-.05,w+.3,.75,.5,c,20);K.box(P,0,3.5,fz,w+.5,.14,.7,mul(bw,.9),20);
      for(let i=0;i<=n;i++)K.box(P,u0+i*du,0,fz,.26,2.75,.42,bw,20);
      for(let i=0;i<n;i++){const u=u0+(i+.5)*du;if(i===dr){K.box(P,u,0,fz-.08,du-.3,2.7,.2,mul(c,.55),20);K.box(P,u,.9,fz+.03,du-.9,1.5,.06,[.5,.74,.88],20);K.box(P,u+du*.24,1,fz+.06,.07,.5,.08,[.95,.85,.5],20)}else{K.box(P,u,.5,fz-.08,du-.26,2.2,.16,(i+q0)%3?[1,.87,.58]:[.62,.84,.95],4);if(D>.5)for(let m=0;m<3;m++)K.box(P,u+(m-1)*du*.24,.5,fz+.02,du*.15,.45+((m*7+i*3+q0)%4)*.2,.06,SC[(m+i+q0)%6],20)}}
      if(q0%3!==1){const m=Math.round(w/.8);for(let i=0;i<m;i++){const a=-w/2+i*w/m,b=a+w/m,cc=i%2?[.97,.96,.93]:c;K.face([P(a,2.8,fz+.2),P(b,2.8,fz+.2),P(b,2.35,fz+1.5),P(a,2.35,fz+1.5)],cc,20,[0,1,0]);K.face([P(a,2.35,fz+1.5),P(b,2.35,fz+1.5),P(b,2.1,fz+1.5),P(a,2.1,fz+1.5)],mul(cc,.9),20,[o.f[0],0,o.f[1]])}}
      const L=3+q0%4;for(let i=0;i<L;i++)K.box(P,(i-(L-1)/2)*.62,2.93,fz+.22,.36,.4,.05,[1,.98,.92],4);chk()});
    for(let i=30;i<N-30;i+=5)for(const sd of[-1,1]){const w=6.4,o=W+13.4,p=at(i,sd*o);if(Math.abs(curv[J(i)])>.012||!okS(i,sd*(o+3),1)||!clear(p[0],p[2],4)||(S.train!=null&&Math.abs(i-S.train)<6))continue;const n=nrm[J(i)],P=K.fr(p[0],p[2],-n[0]*sd,-n[1]*sd),c=SC[sh%6],wl=[[.9,.86,.78],[.78,.5,.4],[.7,.74,.78],[.92,.8,.6]][sh%4];sh++;mark(p[0],p[2],5);(S.cl=S.cl||[]).push({a:i-Math.ceil(3.4/SP),b:i+Math.ceil(3.4/SP),sd,o:o-3.4});
      K.box(P,0,0,0,w,4.1,5,wl,20);K.box(P,0,4.1,0,w+.3,.35,5.3,mul(wl,.7),20);K.box(P,0,3.05,2.52,w-.4,.75,.14,mul(c,.8),20);if(D>.5)for(let q=0;q<5;q++)K.box(P,-1.7+q*.85,3.26,2.6,.5,.32,.04,[1,.97,.88],4);
      K.box(P,-1.1,.55,2.5,3.6,2.1,.06,[.99,.84,.52],4);[-2.9,-1.1,.7].forEach(u=>K.box(P,u,.5,2.54,.1,2.2,.08,[.2,.2,.24],20));K.box(P,1.95,0,2.5,1.15,2.5,.08,[.24,.3,.36],20);K.box(P,1.55,1.1,2.58,.06,.4,.05,[.9,.8,.4],20);
      for(let q=0;q<8;q++){const u=-w/2+.3+q*(w-.6)/8,v=u+(w-.6)/8,cc=q%2?[.97,.96,.93]:c;K.face([P(u,2.95,2.5),P(v,2.95,2.5),P(v,2.45,3.9),P(u,2.45,3.9)],cc,20,[0,1,0]);K.face([P(u,2.45,3.9),P(v,2.45,3.9),P(v,2.2,3.9),P(u,2.2,3.9)],mul(cc,.9),20,sub(P(0,0,1),P(0,0,0)))}
      if(sh%2){[-1.6,.2].forEach(u=>{const f=4.6;K.cyl(P(u,0,f),P(u,.72,f),.05,.05,[.3,.3,.33],20,5);K.cyl(P(u,.72,f),P(u,.78,f),.5,.5,[.92,.92,.9],20,10);K.cyl(P(u,.78,f),P(u,2.3,f),.03,.03,[.8,.8,.8],20,4);K.cyl(P(u,2.2,f),P(u,2.65,f),1.15,.04,c,20,10);[-.75,.75].forEach(q=>K.box(P,u+q,0,f,.34,.46,.34,mul(c,.8),20))})}else{for(let q=0;q<4;q++){K.box(P,-2.4+q*.95,0,3.5,.8,.62,.6,[.62,.44,.26],20);for(let m=0;m<6;m++){const e=P(-2.65+q*.95+(m%3)*.25,.68,3.38+(m>2?.24:0));K.sph(e[0],e[1],e[2],.12,.11,.12,[[.9,.2,.15],[.98,.62,.12],[.5,.75,.2],[.95,.85,.25]][q],20,4)}}}chk()}
    /* οδικά: καπάκια, διάβαση αποχέτευσης, κάδοι, ποδήλατα, γραμματοκιβώτια */
    for(let i=24;i<N-20;i+=17){const l=(Q()-.5)*W*1.1,p=at(i,l);if(inT(i)||zn(i,2))continue;K.cyl([p[0],.012,p[2]],[p[0],.02,p[2]],.46,.44,[.2,.2,.22],20.3,12);K.cyl([p[0],.021,p[2]],[p[0],.0215,p[2]],.36,.01,[.3,.3,.32],20.3,12)}
    for(let i=28;i<N-20;i+=11){const sd=i%2?1:-1;if(!okS(i,sd*(W+4.9),1))continue;const p=at(i,sd*(W+4.9));if(!clear(p[0],p[2],0))continue;const n=nrm[J(i)],P=K.fr(p[0],p[2],-n[0]*sd,-n[1]*sd),k=i%3;if(k===0){[-.5,.5].forEach((u,q)=>{K.box(P,u,.1,0,.8,1.05,.72,q?[.14,.4,.66]:[.2,.5,.24],20);K.box(P,u,1.15,.02,.86,.12,.8,[.12,.13,.15],20)})}else if(k===1){K.box(P,0,.05,0,.62,1.15,.5,[.96,.76,.1],20);K.box(P,0,1.2,0,.66,.12,.54,[.12,.28,.6],20);K.box(P,0,.86,.26,.4,.06,.03,[.1,.1,.1],20)}else{for(let q=0;q<3;q++){const f=(q-1)*.7,R0=.36;[-.55,.55].forEach(u=>{for(let m=0;m<10;m++){const a=m*.628,b=a+.628;K.cyl(P(u+Math.cos(a)*R0,.42+Math.sin(a)*R0,f),P(u+Math.cos(b)*R0,.42+Math.sin(b)*R0,f),.03,.03,[.1,.1,.12],20,3)}});const c=SC[(i+q)%6];K.cyl(P(-.55,.42,f),P(-.15,.95,f),.03,.03,c,20,4);K.cyl(P(-.15,.95,f),P(.4,.95,f),.03,.03,c,20,4);K.cyl(P(.4,1.15,f),P(.55,.42,f),.03,.03,c,20,4);K.cyl(P(-.15,.95,f),P(0,.4,f),.03,.03,c,20,4);K.cyl(P(0,.4,f),P(.42,.92,f),.03,.03,c,20,4);K.box(P,-.18,1.0,f,.26,.06,.14,[.1,.1,.1],20)}}chk()}}
  push();

  /* ================= 3. ΖΩΝΗ ΕΠΙΦΑΝΕΙΑΣ ================= */
  if(S.zone){const z=S.zone,g=ref.g,k=z.kind,C=[[.2,.42,.5],[.86,.68,.42],[.66,.84,.95],[.1,.11,.14]][k],C2=[[.42,.66,.7],[.94,.8,.55],[.9,.97,1],[.32,.38,.46]][k],xw=k===3?W-.4:W+1.3,n=z.b-z.a;
    /* πλέγμα που σβήνει στο χρώμα του δρόμου, με ακανόνιστο περίγραμμα */
    {const RD=[[.36,.26,.16],[.62,.46,.29],[.3,.32,.36],[.19,.195,.21]][k],NX=20,m=3,n2=n*m,V=[],ns=(a,b)=>.5+.25*Math.sin(a*1.7+b*.9+1)+.25*Math.sin(a*.63-b*2.1);
      for(let r=0;r<=n2;r++){const row=[],i=z.a+r/m,i0=Math.floor(i),fr=i-i0,j0=J(i0),j1=J(i0+1);for(let q=0;q<=NX;q++){const u=q/NX*2-1,l=u*xw,x=(pts[j0][0]+nrm[j0][0]*l)*(1-fr)+(pts[j1][0]+nrm[j1][0]*l)*fr,y=(pts[j0][1]+nrm[j0][1]*l)*(1-fr)+(pts[j1][1]+nrm[j1][1]*l)*fr,ed=Math.min(r,n2-r)/m*SP/3.4+(ns(q*.9,r*.5)-.55)*1.1,la=k===0?1:(1-Math.abs(u))*4+.1+ns(r*.7,q)*.5,f=sm(Math.min(ed,la)*1.25),h=ns(q*1.3+4,r*.8);row.push([[x,.026,y],mix(RD,mix(C,C2,sm(h*1.5-.3)),f)])}V.push(row)}
      for(let r=0;r<=n2;r++)for(let q=0;q<=NX;q++)g.v(V[r][q][0],[0,1,0],V[r][q][1],20.3,[0,0]);const o=g.p.length/3-(n2+1)*(NX+1);for(let r=0;r<n2;r++)for(let q=0;q<NX;q++){const p=o+r*(NX+1)+q;g.i.push(p,p+NX+1,p+1,p+1,p+NX+1,p+NX+2)}}
    if(k===0){for(let q=0;q<(D>.5?70:26);q++){const i=z.a+Math.floor(Q()*n),e=Q()<.5?z.a-.4:z.b+.4,l=(Q()*2-1)*(W+1.5),p=at(Q()<.7?Math.round(e):i,Q()<.7?l:(Q()<.5?-1:1)*(W+1.6));K.sph(p[0],.05,p[2],.16+Q()*.2,.12,.16+Q()*.16,[.5+Q()*.12,.5+Q()*.1,.47],20,4)}
      [-1,1].forEach(sd=>{strip(sd,z.a-1,z.b+1,()=>[[W+1.3,.03],[W+5,.03],[W+26,.024]],(i,q)=>[.22,.46,.54],20.3);for(let i=z.a-1;i<=z.b+1;i++)[z.a-1,z.b+1].forEach(e=>{const l=sd*(W+2+Q()*22),p=at(e,l);if(dTrack(p[0],p[2])[0]<W+1.5)return;K.rock(p[0],p[2],.35+Q()*.7,.3+Q()*.5,[.46,.46,.43],Q,20.45);if(Q()<.6)K.tuft(p[0]+.5,p[2]+.5,.9+Q()*.7,7,[.14,.32,.1],[.5,.62,.24],Q,.3)});chk()})}
    if(k===2)for(let q=0;q<40;q++){const p=at(z.a+Math.floor(Q()*n),(Q()*2-1)*W*.9),a=Q()*3.14,L=.5+Q()*1.6;K.cyl([p[0],.03,p[2]],[p[0]+Math.cos(a)*L,.03,p[2]+Math.sin(a)*L],.018,.01,[1,1,1],20.3,3)}
    if(k===1)[-1,1].forEach(sd=>{for(let i=z.a;i<z.b;i+=2){const p=at(i,sd*(W+1+Q()*2));K.mound(p[0],p[2],2+Q()*1.6,.4+Q()*.4,[.8,.63,.4],[.95,.8,.55],Q,1.4)}});
    if(k===3){const sd=1,p=at(z.a+1,sd*(W+2.6));K.cyl(p,[p[0],.8,p[2]],.2,.18,[.86,.12,.1],20,8);K.sph(p[0],.84,p[2],.22,.18,.22,[.86,.12,.1],20,6)}
    /* προειδοποιητική πινακίδα πριν τη ζώνη */
    [-1,1].forEach(sd=>{const i=z.a-Math.round(26/SP),p=at(i,sd*(W+4.3)),t=tan[J(i)],P=K.fr(p[0],p[2],-t[0],-t[1]),o=sub(P(0,0,1),P(0,0,0));K.cyl(P(0,0,-.05),P(0,3,-.05),.06,.06,[.55,.57,.6],20,5);K.face([P(-1.05,2,0),P(1.05,2,0),P(0,3.8,0)],[.85,.1,.1],20,o);K.face([P(-.78,2.15,.02),P(.78,2.15,.02),P(0,3.48,.02)],[.99,.98,.93],20.3,o);
      if(k===0)[2.35,2.62].forEach(y=>{for(let q=-2;q<2;q++)K.face([P(q*.22,y+(q&1?.09:0),.04),P(q*.22+.22,y+(q&1?0:.09),.04),P(q*.22+.22,y+(q&1?.08:.17),.04),P(q*.22,y+(q&1?.17:.08),.04)],[.1,.4,.75],20.3,o)});
      else{K.box(P,0,2.72,.04,.5,.16,.02,[.08,.08,.1],20.3);K.box(P,0,2.88,.04,.3,.13,.02,[.08,.08,.1],20.3);[-.2,.2].forEach((u,s)=>{for(let q=0;q<3;q++)K.box(P,u+(q%2?.07:-.07)*(s?1:1),2.28+q*.14,.04,.07,.14,.02,[.08,.08,.1],20.3)})}})}
  /* ================= 4. ΖΩΝΗ ΜΕΣΗΣ ΤΑΧΥΤΗΤΑΣ + ΠΙΝΑΚΙΔΕΣ ΚΛΙΣΗΣ ================= */
  if(S.avg)[[S.avg.a,"A"],[S.avg.b,"B"]].forEach(([i,ch],q)=>{const t=tan[J(i)],p0=pts[J(i)],P=K.fr(p0[0],p0[1],-t[0],-t[1]),M=[.2,.24,.32],cc=q?[.1,.75,.6]:[1,.72,.16],o=sub(P(0,0,1),P(0,0,0));
    [-1,1].forEach(s=>{K.box(P,s*(W+2.3),0,0,.42,6.6,.42,M,20);K.box(P,s*(W+2.3),0,0,.9,.4,.9,[.6,.6,.63],20)});K.box(P,0,6.2,0,2*W+5,.42,.42,M,20);K.box(P,0,6.62,0,2*W+5,.1,.5,cc,4);for(let u=-W;u<=W;u+=2)K.box(P,u,5.9,0,.08,.32,.08,mul(M,1.4),20);
    K.box(P,0,6.75,.05,3.2,2,.2,cc,20);K.box(P,0,6.87,.1,2.95,1.76,.2,[.07,.1,.18],20);K.text(P,ch,0,7.75,.23,1.15,[1,1,1]);
    K.box(P,-W*.62,6.7,.05,3.4,1.05,.16,[.07,.1,.18],20);K.text(P,q?S.avg.d+"m":"0m",-W*.62,7.22,.15,.62,cc);
    for(let u=-7;u<=7;u++)for(let r=0;r<2;r++){const a=u*W/7.5;K.face([P(a-.44,.032,r*.7-.7),P(a+.44,.032,r*.7-.7),P(a+.44,.032,r*.7),P(a-.44,.032,r*.7)],(u+r)&1?[1,1,1]:cc,20.3,[0,1,0])}chk()});
  S.grade.forEach(({i,g})=>{const t=tan[J(i)],sd=okS(i,W+4.3,1)?1:-1,p=at(i,sd*(W+4.3)),P=K.fr(p[0],p[2],-t[0],-t[1]),o=sub(P(0,0,1),P(0,0,0)),v=Math.round(Math.abs(g)*100),up=g>0?1:-1;K.cyl(P(0,0,-.06),P(0,2.4,-.06),.07,.07,[.55,.57,.6],20,5);
    K.face([P(-1.25,3.3,0),P(0,2.05,0),P(1.25,3.3,0),P(0,4.55,0)],[.1,.1,.12],20,o);K.face([P(-1.13,3.3,.02),P(0,2.17,.02),P(1.13,3.3,.02),P(0,4.43,.02)],[1,.78,.12],20.3,o);K.face([P(-.66,2.86,.04),P(.66,2.86,.04),P(.66*up,3.24,.04)],[.08,.08,.1],20.3,o);K.text(P,v+"%",0,3.72,.05,.52,[.08,.08,.1]);chk()});
  push();

  /* ================= 5. ΓΕΦΥΡΑ ΤΡΕΝΟΥ ================= */
  if(S.train!=null){const i0=S.train,P0=pts[i0],n=nrm[i0],t=tan[i0],H=T.H||(()=>0),X=(l,o)=>[P0[0]+n[0]*l+t[0]*o,P0[1]+n[1]*l+t[1]*o];let hm=-1e9;for(let l=-(W+3);l<=W+3;l+=2){const q=X(l,0);hm=Math.max(hm,H(q[0],q[1]))}for(let l=-96;l<=96;l+=4){const q=X(l,0);hm=Math.max(hm,H(q[0],q[1])-2.5)}
    const Y=hm+(E===3?8.6:8.8),L=104,P=(l,y,o)=>{const q=X(l,o);return[q[0],y-H(q[0],q[1]),q[1]]};S.tr={Y,X,L,h:Math.atan2(n[0],n[1])};
    const WD=E===3?[.5,.54,.6]:[.4,.27,.17],W2=E===3?[.62,.66,.72]:[.5,.35,.22];const bx=(l0,l1,o0,o1,y0,y1,c)=>{const A=(l,o,y)=>P(l,y,o),up=[0,1,0],fo=[t[0],0,t[1]],bk=[-t[0],0,-t[1]];K.face([A(l0,o0,y1),A(l1,o0,y1),A(l1,o1,y1),A(l0,o1,y1)],c,20,up);K.face([A(l0,o0,y0),A(l1,o0,y0),A(l1,o1,y0),A(l0,o1,y0)],mul(c,.6),20.3,[0,-1,0]);K.face([A(l0,o1,y0),A(l1,o1,y0),A(l1,o1,y1),A(l0,o1,y1)],c,20,fo);K.face([A(l0,o0,y0),A(l1,o0,y0),A(l1,o0,y1),A(l0,o0,y1)],c,20,bk)};
    for(let l=-L;l<L;l+=4){bx(l,l+4,-1.9,1.9,Y-.5,Y-.1,WD);[-.72,.72].forEach(o=>bx(l,l+4,o-.05,o+.05,Y-.1,Y+.07,[.62,.64,.68]));for(let q=0;q<4;q++)bx(l+q+.3,l+q+.62,-1.3,1.3,Y-.1,Y-.02,E===3?[.6,.6,.62]:[.3,.2,.13]);[-1.85,1.85].forEach(o=>{bx(l,l+4,o-.05,o+.05,Y+.85,Y+.95,W2);K.cyl(P(l,Y-.1,o),P(l,Y+.95,o),.05,.05,W2,20,4)});chk()}
    for(let l=-L+4;l<=L-4;l+=11){if(Math.abs(l)<W+3.2)l=l<0?-(W+3.6):l;const q=X(l,0);if(dTrack(q[0],q[1])[0]<W+2.6)continue;const yb=H(q[0],q[1])-.5;if(E===3){K.cyl(P(l,yb,0),P(l,Y-1.4,0),.75,.7,[.7,.71,.74],20,10);const a=P(l,Y-1.4,0);bx(l-.9,l+.9,-2,2,Y-1.4,Y-.5,[.66,.67,.7])}
      else{const w0=2.9,w1=1.5;[-1,1].forEach(s=>[-.8,.8].forEach(d=>K.cyl(P(l+d*1.3,yb,s*w0),P(l+d,Y-.5,s*w1),.17,.15,WD,20,6)));const m=3;for(let r=0;r<m;r++){const u=r/m,v=(r+1)/m,ya=yb+(Y-.5-yb)*u,yc=yb+(Y-.5-yb)*v,wa=w0+(w1-w0)*u,wc=w0+(w1-w0)*v;[-1,1].forEach(d=>{K.cyl(P(l+d,ya,-wa),P(l+d,yc,wc),.09,.09,W2,20,4);K.cyl(P(l+d,ya,wa),P(l+d,yc,-wc),.09,.09,W2,20,4);K.cyl(P(l+d,yc,-wc),P(l+d,yc,wc),.1,.1,WD,20,4)})}}chk();if(l===W+3.6)l=W+3.6}
    /* δοκάρια πάνω από τον δρόμο */
    [-1.9,1.9].forEach(o=>{bx(-(W+3.6),W+3.6,o-.12,o+.12,Y-1.15,Y-.5,E===3?[.86,.6,.14]:[.34,.23,.14])});push()}
  push();return S}

/* ================= ΖΩΝΤΑΝΕΣ ΣΤΙΓΜΕΣ ================= */
function live(T,G,o){const S=T.scn;if(!S)return null;const{W,s,say,spawn,shake,aniG,puffs}=o,N=T.pts.length,E=S.E,H=T.H||(()=>0),GE={},R=Math.random;let t=0,tr=null,hd=null,fl=null,st=0,av=null,he=null,zd=0,msg={},acc=0;
  const J=i=>((i%N)+N)%N,ah=i=>{let d=i-s.idx;if(d>N/2)d-=N;if(d<-N/2)d+=N;return d};
  const geo=(id,f)=>{if(!GE[id]){const ref={g:new G.Geo()};f(tools(G,ref),ref.g);GE[id]=ref.g}return GE[id]},F0=(u,y,f)=>[f,y,-u];/* εμπρός = +x, δεξιά = −z */
  const loco=()=>geo("tloc",K=>{const P=F0;if(E===3){const c=[.92,.93,.95],b=[.1,.42,.78];K.box(P,0,.35,0,2.5,2.5,14,c,2);K.box(P,0,.75,0,2.54,.34,14.02,b,2);K.box(P,0,1.35,0,2.56,.95,12.6,[.12,.16,.22],2);for(let f=-5.6;f<=5.6;f+=2.24)K.box(P,0,1.3,f,2.58,1.05,.24,c,2);K.box(P,0,2.85,0,1.6,.3,10,[.6,.62,.66],2);K.box(P,0,1.1,7,2.1,1.2,.3,[.1,.14,.2],2);[-.8,.8].forEach(u=>K.box(P,u,.55,7.05,.3,.22,.14,[1,.96,.8],4));K.box(P,0,0,0,2,.4,11,[.16,.17,.2],2);return}
      const c=[.12,.32,.2],k=[.1,.1,.12],r=[.72,.14,.12],gd=[.9,.7,.24];K.box(P,0,.55,-.3,2.1,.3,8,r,2);K.cyl(P(0,1.85,-1),P(0,1.85,3.7),.92,.92,c,2,16);K.cyl(P(0,1.85,3.7),P(0,1.85,4),.96,.86,k,2,16);[-.2,1.4,2.9].forEach(f=>K.cyl(P(0,1.85,f),P(0,1.85,f+.12),.95,.95,gd,2,16));K.cyl(P(0,2.6,3.1),P(0,3.8,3.1),.26,.34,k,2,10);K.cyl(P(0,3.8,3.1),P(0,3.95,3.1),.44,.4,k,2,10);K.sph(...P(0,2.8,1.6),.4,.42,.4,gd,2,8);K.box(P,0,.85,-2.5,2.3,2.3,2.7,c,2);K.box(P,0,3.15,-2.5,2.7,.18,3.1,k,2);K.box(P,0,2.1,-2.5,2.34,.75,1.5,[.75,.88,.95],2);[-1,1].forEach(s1=>{[-2.6,-.6,1.2].forEach(f=>{K.cyl(P(s1*.85,.62,f),P(s1*1.05,.62,f),.62,.62,r,2,14);K.cyl(P(s1*1.05,.62,f),P(s1*1.07,.62,f),.2,.02,gd,2,8)});[2.7,3.6].forEach(f=>K.cyl(P(s1*.85,.36,f),P(s1*1.05,.36,f),.36,.36,r,2,12));K.box(P,s1*1.1,.6,-.7,.08,.14,3.8,[.75,.77,.8],2)});K.cyl(P(0,2.35,4),P(0,2.35,4.22),.24,.26,[1,.95,.7],4,10);for(let u=-1;u<=1;u+=.25)K.cyl(P(u,.05,4.7-Math.abs(u)*.3),P(u*.8,.7,4),.05,.05,r,2,4)});
  const wag=k=>geo("twag"+k,K=>{const P=F0,k0=[.12,.12,.14];if(E===3){return loco(),0}
      K.box(P,0,.55,0,2.1,.25,7,k0,2);if(k===0){const c=[.68,.2,.16];K.box(P,0,.8,0,2.4,2.2,6.8,c,2);K.box(P,0,1.5,0,2.44,.85,6,[.98,.88,.6],2);for(let f=-3;f<=3;f+=1.2)K.box(P,0,1.45,f,2.46,.95,.3,c,2);K.box(P,0,3,0,2.7,.2,7.2,[.3,.32,.36],2)}else if(k===1){K.box(P,0,.8,0,2.4,1.2,6.8,[.42,.29,.18],2);for(let q=0;q<18;q++)K.sph(...P(((q*37)%19)/19*1.8-.9,2.05,((q*53)%31)/31*6-3),.45,.36,.45,[.14,.14,.16],2,4)}else{for(let r=0;r<3;r++)for(let q=0;q<4-r;q++)K.cyl(P((q-(3-r)/2)*.58,1.1+r*.5,-3.2),P((q-(3-r)/2)*.58,1.1+r*.5,3.2),.28,.28,[.5,.33,.2],2,8);[-2.4,0,2.4].forEach(f=>[-1,1].forEach(s1=>K.box(P,s1*1.16,.8,f,.1,1.5,.12,k0,2)))}
      [-1,1].forEach(s1=>[-2.3,2.3].forEach(f=>K.cyl(P(s1*.85,.38,f),P(s1*1.05,.38,f),.38,.38,[.2,.2,.23],2,12)))});
  const heli=()=>geo("heli",K=>{const P=F0,c=E===3?[.12,.26,.56]:[.86,.14,.14],w=[.95,.95,.97];K.sph(...P(0,0,.4),1.85,1.05,1.05,c,2,10);K.sph(...P(0,.15,1.25),1.15,.8,.92,[.16,.24,.34],2,9);K.cyl(P(0,.25,-.9),P(0,.6,-5),.42,.16,c,2,9);K.box(P,0,.5,-5,.1,1.4,.7,w,2);K.box(P,0,.75,-4.5,1.7,.08,.5,w,2);K.box(P,0,-.45,.2,2.02,.24,2,w,2);[-1,1].forEach(s1=>{K.cyl(P(s1*.95,-1.35,-1.3),P(s1*.95,-1.35,1.9),.06,.06,[.3,.32,.36],2,5);[-.6,1.1].forEach(f=>K.cyl(P(s1*.55,-.6,f),P(s1*.95,-1.35,f),.05,.05,[.3,.32,.36],2,4))});K.cyl(P(0,.9,.2),P(0,1.5,.2),.1,.1,[.2,.2,.22],2,6);K.sph(...P(0,-1.05,1.3),.22,.2,.22,[1,.95,.7],4,6)});
  const rotor=()=>geo("rotor",K=>{const P=F0;[0,1].forEach(q=>{const a=q*1.571,u=Math.cos(a),f=Math.sin(a);K.face([P(-u*4.4-f*.15,0,-f*4.4+u*.15),P(-u*4.4+f*.15,0,-f*4.4-u*.15),P(u*4.4+f*.15,0,f*4.4-u*.15),P(u*4.4-f*.15,0,f*4.4+u*.15)],[.12,.12,.14],2,[0,1,0])});K.cyl(P(0,-.1,0),P(0,.12,0),.16,.16,[.2,.2,.22],2,7)});
  const bould=k=>geo("bld"+k,K=>{const q=rnd(91+k*7);if(E===2){K.sph(0,0,0,.95,.9,.95,[.96,.98,1],2,8);for(let m=0;m<5;m++)K.sph(q()*1.2-.6,q()*1.2-.6,q()*1.2-.6,.5,.46,.5,[.92,.95,1],2,6)}else{K.rock(0,0,1,1,[.72,.46,.3],q,2);const g=K.g;for(let i=1;i<g.p.length;i+=3)g.p[i]-=.45;K.rock(.1,.05,.8,.75,[.62,.38,.25],q,2)}});
  const api={
    /* επιβράδυνση και πρόσφυση μέσα στη ζώνη */
    tick(dt,run){t+=dt;const i=s.idx,v=Math.abs(s.vF||0);
      if(S.tr){const d=ah(S.train);if(!tr&&d>0&&d<Math.max(34,v*4.2)/T.SP+18&&t>4)tr={x:-S.tr.L-10,v:E===3?24:15,k:0};if(tr){tr.x+=tr.v*dt;tr.sm=(tr.sm||0)-dt;if(E!==3&&tr.sm<0){tr.sm=.11;const l=tr.x+3.1,q=S.tr.X(l,0); if(Math.abs(d)<90){spawn(q[0],q[1],[.86,.86,.88],.6,1);const u=puffs[puffs.length-1];if(u){u.y=S.tr.Y+4-H(q[0],q[1]);u.vy=1.9;u.vx=0;u.vz=0;u.gr=1.7;u.max=1.9}}}if(tr.x>S.tr.L+44){tr=null;S.trn=(S.trn||0)+1;t=0}}}
      if(S.herd!=null&&aniG){const d=ah(S.herd);if(!hd&&d>0&&d*T.SP<170&&d*T.SP>70&&v>6){hd={l:-(W+9),q:[0,1,2,3,4].map(k=>({o:(k-2)*2.3+R(),d:-k*2.6-R(),k:k%2}))}}if(hd){hd.l+=dt*9.5;if(hd.l>W+42)hd=d<-30||d>140?null:hd}}
      if(S.fall!=null){const d=ah(S.fall)*T.SP;if(!fl&&d>0&&d<Math.max(36,v*1.9)&&v>6){const sd=S.fsd||(S.fsd=T.wallL[S.fall]&&!T.wallR[S.fall]?-1:1);fl={t:0,b:[...Array(E===2?20:11).keys()].map(k=>({l:sd*(W+17+R()*6),o:(R()-.5)*15,y:9+R()*5,vy:0,vl:-sd*(3.2+R()*3.4),r:.35+R()*.75,k:k%3,a:R()*6,de:R()*.7,sd,end:W+2.3+R()*2.6}))};if(!msg.fall){msg.fall=1;say(E===2?"❄️ Χιονοστιβάδα!":"🪨 Κατολίσθηση!",1700)}shake(.35)}
        if(fl){fl.t+=dt;fl.b.forEach(b=>{if(fl.t<b.de||b.st)return;b.vy-=13*dt;b.y+=b.vy*dt;b.l+=b.vl*dt;b.a+=dt*Math.abs(b.vl)/b.r;if(b.y<b.r*.6){b.y=b.r*.6;b.vy=Math.abs(b.vy)*.38;const q=o.pos(S.fall+b.o/T.SP,b.l);spawn(q.x,q.z,E===2?[.96,.97,1]:[.78,.6,.4],.8,E===2?2:1);if(b.vy<.8)b.vy=0}if(Math.abs(b.l)<b.end){b.l=b.sd*b.end;b.st=1}});if(fl.t>7&&(d<-40||d>120))fl=null}}
      {let tg=0;if(S.storm&&!(i>T.tun[0]-3&&i<T.tun[1]+3)){const u=(i-S.storm.a)/(S.storm.b-S.storm.a);if(u>0&&u<1&&run)tg=sm(Math.min(u,1-u)*5)}st+=(tg-st)*Math.min(1,dt*1.4);if(st<.004)st=0;if(tg>.3&&!msg.st){msg.st=1;say(E===2?"🌨️ Χιονοθύελλα! Κράτα τη γραμμή σου":"🌪️ Αμμοθύελλα! Κράτα τη γραμμή σου",2200)}
        if(st>.05){acc+=dt*26*st;while(acc>1){acc--;const a=s.h+(R()-.5)*1.5,d=9+R()*24;spawn(s.x+Math.sin(a)*d-6,s.z+Math.cos(a)*d,E===2?[.97,.98,1]:[.88,.7,.45],.34*st,1.6);const u=puffs[puffs.length-1];if(u){u.y=.4+R()*4+((T.dip||T.mtn)?0:(s.jy||0));u.vx=13+R()*6;u.vz=(R()-.5)*3;u.vy=(R()-.3);u.gr=2.2;u.max=.95}}}}
      if(S.heli){if(!he)he={x:s.x-30,z:s.z-30,y:20,h:0,p:0};const a=s.h,tx=s.x+Math.sin(a)*(26+v*.35)+Math.cos(a)*13*Math.sin(t*.23),tz=s.z+Math.cos(a)*(26+v*.35)-Math.sin(a)*13*Math.sin(t*.23),k=1-Math.exp(-dt*1.1),ox=he.x,oz=he.z;he.x+=(tx-he.x)*k;he.z+=(tz-he.z)*k;he.y=12.5+Math.sin(t*.7)*1.2;const vx=(he.x-ox)/Math.max(dt,.001),vz=(he.z-oz)/Math.max(dt,.001);if(Math.hypot(vx,vz)>2){let q=Math.atan2(vx,vz)-he.h;q-=2*PI*Math.round(q/(2*PI));he.h+=q*Math.min(1,dt*2)}he.p+=(-Math.min(.28,Math.hypot(vx,vz)*.007)-he.p)*Math.min(1,dt*2)}
      const z=S.zone;if(z&&run){const d=ah(z.a);if(!msg.z&&d>0&&d*T.SP<46){msg.z=1;say(["💧 Νερό στον δρόμο: η αντίσταση σε φρενάρει","🏜️ Άμμος στον δρόμο: λιγότερη πρόσφυση","🧊 Πάγος: μικρή τριβή, φρενάρεις σε μεγαλύτερη απόσταση","💦 Βρεγμένος δρόμος: μικρότερη τριβή"][z.kind],2600)}
        const inn=i>=z.a&&i<=z.b&&!s.off;if(inn&&v>4){zd+=dt*(z.kind===2?8:v*1.5);while(zd>1){zd--;const sn=Math.sin(s.h),cs=Math.cos(s.h),q=R()<.5?-1:1;spawn(s.x-sn*1.2+cs*q,s.z-cs*1.2-sn*q,[[.72,.88,.95],[.9,.74,.48],[.93,.97,1],[.78,.85,.92]][z.kind],z.kind===2?.35:.7,.6);const u=puffs[puffs.length-1];if(u&&z.kind!==2){u.vx=s.vx*.4+cs*q*(2+R()*5);u.vz=s.vz*.4-sn*q*(2+R()*5);u.vy=2.4+R()*3.4;u.gr=2.1;u.max=.7}}if(z.kind===0&&!api.spl){api.spl=1;shake(.3)}}else if(!inn)api.spl=0}
      if(S.avg&&run){const A=S.avg;if(av==null){if(i>=A.a&&i<A.a+6&&s.started){av=s.t;say("⏱️ Α → Β: "+A.d+" m. Μετράμε τη μέση ταχύτητά σου!",2300)}}else if(i>=A.b&&i<A.b+8){const dT=s.t-av;av=null;if(dT>.5&&dT<60)say("Μέση ταχύτητα: Δx / Δt = "+A.d+" m / "+dT.toFixed(1).replace(".",",")+" s = "+(A.d/dT).toFixed(1).replace(".",",")+" m/s",4200)}else if(i<A.a-20||i>A.b+20)av=null}},
    get storm(){return st},
    items(out){const near=(x,z,r)=>(x-s.x)**2+(z-s.z)**2<r*r;
      if(tr){const h=S.tr.h;for(let k=0;k<(E===3?3:6);k++){const l=tr.x-(E===3?k*14.5:k?9+(k-1)*7.8+.4:0);if(l>S.tr.L-3||l<-S.tr.L+3)continue;const q=S.tr.X(l,0);if(!near(q[0],q[1],320))continue;out.push({id:E===3||k===0?"tloc":"twag"+[0,0,1,2,1,2][k],g:E===3||k===0?loco():wag([0,0,1,2,1,2][k]),x:q[0],y:S.tr.Y+.07-H(q[0],q[1]),z:q[1],h})}}
      if(hd&&aniG){const a0=aniG(0),a1=aniG(1),q0=o.pos(S.herd,0);if(a0&&near(q0.x,q0.z,230)){[a0,a1].forEach((a,m)=>{if(!a)return;let first=true;hd.q.forEach(q=>{if(q.k!==m)return;const p=o.pos(S.herd+q.o/T.SP,hd.l+q.d),n=T.nrm[J(S.herd)];out.push({id:"an_"+a.nm,g:a.g,dirty:first&&a.dirty,x:p.x,y:Math.abs(Math.sin(t*9+q.o))*.12,z:p.z,h:Math.atan2(n[0],n[1])});first=false})})}}
      if(fl)fl.b.forEach(b=>{if(fl.t<b.de)return;const p=o.pos(S.fall+b.o/T.SP,b.l);if(near(p.x,p.z,200))out.push({id:"bld"+b.k,g:bould(b.k),x:p.x,y:b.y,z:p.z,h:Math.atan2(T.nrm[J(S.fall)][0]*-b.sd,T.nrm[J(S.fall)][1]*-b.sd),rz:-b.a,s:b.r})});
      if(he){const y=he.y+H(s.x,s.z)-H(he.x,he.z);out.push({id:"heli",g:heli(),x:he.x,y,z:he.z,h:he.h,rz:he.p});out.push({id:"rotor",g:rotor(),x:he.x,y:y+1.45,z:he.z,h:t*17})}},
    reset(){tr=null;hd=null;fl=null;st=0;av=null;msg={};t=3}};
  return api}

/* ---------- ώρα της ημέρας: παλέτες που αλλάζουν ουρανό, ομίχλη, φως ---------- */
const TOD=[null,null,null,
 {n:"πρωινή ομίχλη",fog:[.86,.88,.9],skt:[.55,.68,.84],sun:[1,.92,.78],ls:[.75,.42,.35],sha:.2,fk:.55,tint:[.97,.98,1.02]},
 {n:"χρυσή ώρα",fog:[1,.82,.56],skt:[.4,.55,.8],sun:[1,.86,.5],ls:[-.7,.38,.5],sha:.5,fk:1,tint:[1.08,.96,.78]},
 {n:"σούρουπο",fog:[.72,.5,.66],skt:[.2,.18,.42],sun:[1,.6,.55],ls:[-.8,.26,.3],sha:.4,fk:.85,tint:[.74,.6,.76]},
 {n:"νύχτα",fog:[.07,.1,.2],skt:[.015,.025,.08],sun:[.75,.82,1],ls:[-.5,.62,.6],sha:.25,fk:.8,tint:[.3,.37,.62],night:1}];
window.SCN={plan,build,live,TOD,rnd};
})();
