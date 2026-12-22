/* ride.js — «Go for a ride»: βόλτα με το όχημά σου (φορτώνεται μόνο όταν πατηθεί το κουμπί) */
(function(){
"use strict";
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),wrapPi=a=>a-2*Math.PI*Math.round(a/(2*Math.PI));
const sgn=x=>x<0?-1:1;
/* ============ ΠΙΣΤΑ ============ */
const W=7,N=720;
function rnd(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const CLASSIC=[[0,0],[120,-10],[200,50],[210,140],[140,200],[60,170],[-20,210],[-100,170],[-110,80],[-60,30]].map(p=>[p[0]*.85,p[1]*.85]);
function spline(c){const n=c.length,raw=[];for(let i=0;i<n;i++){const p0=c[(i+n-1)%n],p1=c[i],p2=c[(i+1)%n],p3=c[(i+2)%n];for(let t=0;t<1;t+=.01){const t2=t*t,t3=t2*t;raw.push([0,1].map(k=>.5*((2*p1[k])+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3)))}}
  let L=0;const cum=[0];for(let i=1;i<=raw.length;i++){L+=Math.hypot(raw[i%raw.length][0]-raw[i-1][0],raw[i%raw.length][1]-raw[i-1][1]);cum.push(L)}
  const pts=[];let j=0;for(let i=0;i<N;i++){const d=i/N*L;while(cum[j+1]<d)j++;const f=(d-cum[j])/(cum[j+1]-cum[j]),a=raw[j],b=raw[(j+1)%raw.length];pts.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f])}
  return{pts,L}}
function geom(pts,L){const tan=pts.map((p,i)=>{const q=pts[(i+1)%N],o=pts[(i+N-1)%N],dx=q[0]-o[0],dz=q[1]-o[1],m=Math.hypot(dx,dz);return[dx/m,dz/m]}),SP=L/N,K=8;
  const curv=tan.map((t,i)=>{const u=tan[(i+K)%N];return wrapPi(Math.atan2(u[0],u[1])-Math.atan2(t[0],t[1]))/(K*SP)});return{tan,SP,curv}}
/* τυχαία πίστα από seed: αστεροειδής βρόχος, έλεγχος ελάχιστης ακτίνας στροφής και αυτοτομών */
/* v324: πίστες με χαρακτήρα ανά περιβάλλον (0 δάσος, 1 έρημος, 2 χιόνι, 3 πόλη): στριφτή / μεγάλες ευθείες με φουρκέτες / ρέουσες καμπύλες / οικοδομικά τετράγωνα με στροφές 90° */
function fitCtl(c){const sp0=spline(c);const k=clamp(1280/sp0.L,.7,2.4),c2=c.map(p=>[p[0]*k,p[1]*k]),sp=spline(c2),g=geom(sp.pts,sp.L);
  let mx=0;for(let i=0;i<N;i++)mx=Math.max(mx,Math.abs(g.curv[i]));if(mx>1/12.5)return null;
  for(let i=0;i<N;i+=5)for(let j=i+90;j<N-90+i&&j<N;j+=5){if(Math.hypot(sp.pts[i][0]-sp.pts[j][0],sp.pts[i][1]-sp.pts[j][1])<2*W+14)return null}
  return c2}
function ctlCity(R){const GW=4,GH=3,cells=new Set(),key=(x,y)=>x+","+y,nb=[[1,0],[-1,0],[0,1],[0,-1]];
  cells.add(key(1+Math.floor(R()*2),1));const want=6+Math.floor(R()*4);let guard=0;
  while(cells.size<want&&guard++<200){const arr=[...cells],b=arr[Math.floor(R()*arr.length)].split(",").map(Number),d=nb[Math.floor(R()*4)],x=b[0]+d[0],y=b[1]+d[1];if(x>=0&&x<GW&&y>=0&&y<GH)cells.add(key(x,y))}
  const has=(x,y)=>cells.has(key(x,y)),E=new Map();let ne=0;
  for(const s of cells){const[x,y]=s.split(",").map(Number);
    if(!has(x,y-1)){E.set(x+","+y,[x+1,y]);ne++}
    if(!has(x+1,y)){E.set((x+1)+","+y,[x+1,y+1]);ne++}
    if(!has(x,y+1)){E.set((x+1)+","+(y+1),[x,y+1]);ne++}
    if(!has(x-1,y)){E.set(x+","+(y+1),[x,y]);ne++}}
  /* κάθε κορυφή πρέπει να έχει μία μόνο έξοδο (αλλιώς πινακίδα με «χιαστί» ή τρύπα) */
  if(E.size!==ne)return null;
  const start=E.keys().next().value,loop=[start];let cur=start,n=0;
  while(n++<200){const nx=E.get(cur);if(!nx)return null;const k=nx[0]+","+nx[1];if(k===start)break;loop.push(k);cur=k}
  if(loop.length!==ne)return null;
  const S=135+R()*35,P=loop.map(k=>k.split(",").map(Number)),V=[];
  for(let i=0;i<P.length;i++){const a=P[(i+P.length-1)%P.length],b=P[i],c3=P[(i+1)%P.length],d1=[Math.sign(b[0]-a[0]),Math.sign(b[1]-a[1])],d2=[Math.sign(c3[0]-b[0]),Math.sign(c3[1]-b[1])];
    if(d1[0]===d2[0]&&d1[1]===d2[1])continue;
    const o=.34*S,q=[(b[0]-d1[0]*.32)*S,(b[1]-d1[1]*.32)*S],r=[(b[0]+d2[0]*.32)*S,(b[1]+d2[1]*.32)*S];V.push(q,[b[0]*S+(d2[0]-d1[0])*-o*.0,b[1]*S],r)}
  /* κορυφές: δύο σημεία πριν/μετά τη γωνία, χωρίς το ίδιο το σημείο (στρογγυλεύει σε στροφή ~90°) */
  const out=[];for(let i=0;i<V.length;i+=3){out.push(V[i],V[i+2])}
  const cx=out.reduce((s,p)=>s+p[0],0)/out.length,cz=out.reduce((s,p)=>s+p[1],0)/out.length,rot=R()<.5?0:Math.PI/2*0;
  return out.map(p=>[p[0]-cx,p[1]-cz])}
function ctlDesert(R){const n=14,sx=1.9+R()*.8,p=2.6+R()*.8,c=[],ph=R()*6.28,amp=22+R()*18;
  for(let i=0;i<n;i++){const t=i/n*Math.PI*2,ct=Math.cos(t),st=Math.sin(t);let x=Math.sign(ct)*Math.pow(Math.abs(ct),2/p)*100*sx,z=Math.sign(st)*Math.pow(Math.abs(st),2/p)*78;
    if(Math.abs(st)>.7)z+=Math.sin(x*.022+ph)*amp*Math.sign(st);  /* σικάνες στις ευθείες */
    c.push([x,z])}
  const rot=R()*6.28;return c.map(q=>[q[0]*Math.cos(rot)-q[1]*Math.sin(rot),q[0]*Math.sin(rot)+q[1]*Math.cos(rot)])}
function ctlSnow(R){const n=18,k=3+Math.floor(R()*2),ph=R()*6.28,ph2=R()*6.28,sx=1.2+R()*.5,c=[],base=105+R()*25,a1=.28+R()*.14,a2=.1+R()*.1;
  for(let i=0;i<n;i++){const t=i/n*Math.PI*2,r=base*(1+a1*Math.sin(k*t+ph)+a2*Math.sin(2*t+ph2));c.push([Math.cos(t)*r*sx,Math.sin(t)*r])}
  return c}
const isHard=s=>typeof s==="number"&&s>=100000&&s<200000;
function ctlHard(seed){const R=rnd(seed*7919+101);
  for(let at=0;at<900;at++){const n=11+Math.floor(R()*4),sx=1.15+R()*.5,rot=R()*6.28,base=110+R()*35,c=[];
    for(let i=0;i<n;i++){const a=(i+(R()-.5)*.45)/n*Math.PI*2,rr=base*(i%2?.62+R()*.2:1.12+R()*.3),x=Math.cos(a)*rr*sx,z=Math.sin(a)*rr;c.push([x*Math.cos(rot)-z*Math.sin(rot),x*Math.sin(rot)+z*Math.cos(rot)])}
    let sp=spline(c);const k=clamp(1550/sp.L,.7,2.4),c2=c.map(p=>[p[0]*k,p[1]*k]);sp=spline(c2);const g=geom(sp.pts,sp.L);
    let mx=0;for(let i=0;i<N;i++)mx=Math.max(mx,Math.abs(g.curv[i]));if(mx>1/11)continue;
    let ok=true;for(let i=0;i<N&&ok;i+=5)for(let j=i+80;j<N-80+i&&j<N;j+=5){if(Math.hypot(sp.pts[i][0]-sp.pts[j][0],sp.pts[i][1]-sp.pts[j][1])<2*W+12){ok=false;break}}
    if(ok)return c2}
  return null}
function genControl(seed){if(isHard(seed)){const c=ctlHard(seed);if(c)return c}const st=typeof seed==="number"?Math.abs(seed|0)%4:0;
  if(st){const R=rnd(seed*104729+7);for(let at=0;at<60;at++){const c=st===3?ctlCity(R):st===1?ctlDesert(R):ctlSnow(R);if(!c)continue;const f=fitCtl(c);if(f)return f}}
  return genControlBase(seed)}
function genControlBase(seed){const R=rnd(seed*7919+13);
  for(let at=0;at<150;at++){const n=8+Math.floor(R()*5),sx=1+R()*.55,rot=R()*6.28,base=95+R()*40,c=[];let prev=base;
    for(let i=0;i<n;i++){const a=(i+(R()-.5)*.55)/n*Math.PI*2,rr=clamp(prev+(R()-.5)*125,50,185);prev=rr*.5+base*.5+(R()-.5)*20;const x=Math.cos(a)*rr*sx,z=Math.sin(a)*rr;c.push([x*Math.cos(rot)-z*Math.sin(rot),x*Math.sin(rot)+z*Math.cos(rot)])}
    let sp=spline(c);const k=clamp(1280/sp.L,.7,2.4);const c2=c.map(p=>[p[0]*k,p[1]*k]);sp=spline(c2);const g=geom(sp.pts,sp.L);
    let mx=0;for(let i=0;i<N;i++)mx=Math.max(mx,Math.abs(g.curv[i]));if(mx>1/12.5)continue;
    let ok=true;for(let i=0;i<N&&ok;i+=5)for(let j=i+90;j<N-90+i&&j<N;j+=5){if(Math.hypot(sp.pts[i][0]-sp.pts[j][0],sp.pts[i][1]-sp.pts[j][1])<2*W+14){ok=false;break}}
    if(ok)return c2}
  return null}
const BRAKE_CTL=[[0,-40],[0,100],[0,250],[0,400],[55,470],[130,470],[185,400],[185,250],[185,100],[185,-40],[130,-110],[55,-110]];
/* v344: ⛰️ Βουνό της ερήμου: ανοιχτή σπειροειδής διαδρομή από τη βάση ως την κορυφή */
function mtnTrack(){
  const TH=2.2*Math.PI*2,R0=165,R1=46,HM=90,M=4000,F=[];let L=0,px=R0,pz=0;
  let ar=0,pr=R0;const RAD=[];for(let k=0;k<=M;k++){const th=TH*k/M,base=R0+(R1-R0)*k/M;ar+=base*TH/M;const q=k/M,env=clamp((q-.04)/.08,0,1)*clamp((.93-q)/.1,0,1),r=base+11*env*Math.sin(ar/165*2*Math.PI);RAD.push(r);const x=r*Math.cos(th),z=r*Math.sin(th);if(k)L+=Math.hypot(x-px,z-pz);px=x;pz=z;F.push([L,th])}
  const pts=[],ths=[],rs=[],H=[];let k=0;
  const raw=u=>clamp((u-.035)/.915,0,1);
  for(let i=0;i<N;i++){const s=L*i/(N-1);while(k<M-1&&F[k+1][0]<s)k++;const a=F[k],b=F[k+1],f=b[0]>a[0]?clamp((s-a[0])/(b[0]-a[0]),0,1):0,th=a[1]+(b[1]-a[1])*f,r=RAD[k]+(RAD[k+1]-RAD[k])*f;
    pts.push([r*Math.cos(th),r*Math.sin(th)]);ths.push(th);rs.push(r);let h=0;for(let d=-4;d<=4;d++)h+=raw((i+d*3)/(N-1));H.push(HM*h/9)}
  const SP=L/(N-1),tan=[],curv=new Float32Array(N);
  for(let i=0;i<N;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(N-1,i+1)],m=Math.hypot(b[0]-a[0],b[1]-a[1])||1;tan.push([(b[0]-a[0])/m,(b[1]-a[1])/m])}
  for(let i=0;i<N;i++){const a=tan[Math.max(0,i-2)],b=tan[Math.min(N-1,i+2)],m=(Math.min(N-1,i+2)-Math.max(0,i-2))*SP;curv[i]=wrapPi(Math.atan2(b[0],b[1])-Math.atan2(a[0],a[1]))/m}
  const nrm=tan.map(t=>[t[1],-t[0]]),st=14,fin=N-18;
  return{pts,tan,nrm,N,W,L:Math.round((fin-8)*SP),SP,curv,wallL:new Uint8Array(N),wallR:new Uint8Array(N),tun:[-9999,-9999],seed:9,corners:8,brake:false,gate:0,mtn:{TH,R0,R1,HM,H,ths,rs},st,fin}}
function buildMountain(T,G){
  const{pts,tan,nrm,SP}=T,{TH,R0,R1,HM,H,ths,rs}=T.mtn,R=rnd(90917),parts=[];let g=new G.Geo();
  const push=()=>{if(g.i.length)parts.push({g});g=new G.Geo()},chk=()=>{if(g.p.length/3>52000)push()};
  const TAU=Math.PI*2,nz=(i,k)=>Math.sin(i*.41+k*2.1)*.6+Math.sin(i*.137-k*1.3)*.4;
  const atT=th=>{let a=0,b=N-1;while(b-a>1){const m=(a+b)>>1;if(ths[m]<=th)a=m;else b=m}const f=clamp((th-ths[a])/(ths[b]-ths[a]||1),0,1);return{r:rs[a]+(rs[b]-rs[a])*f,h:H[a]+(H[b]-H[a])*f}};
  const tri=(A,B,C,col)=>{let ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=C[0]-A[0],vy=C[1]-A[1],vz=C[2]-A[2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const m=Math.hypot(x,y,z);if(m<1e-6)return;x/=m;y/=m;z/=m;if(y<0){x=-x;y=-y;z=-z}
    const o=g.p.length/3;[A,B,C].forEach(p=>g.v(p,[x,y,z],col,20,[0,0]));g.i.push(o,o+1,o+2)};
  const quad=(A,B,C,D,col)=>{tri(A,B,C,col);tri(A,C,D,col)};
  const BAND=[[.76,.43,.24],[.6,.31,.18],[.87,.6,.35],[.69,.39,.22],[.8,.5,.28]],SAND=[.82,.63,.38],GRAV=[.64,.52,.37];
  const rock=(y,i,k)=>{const c=BAND[((Math.floor((y+nz(i>>2,3)*1.2)/4.5)%5)+5)%5],s=.93+.07*nz(i,k*3);return[c[0]*s,c[1]*s,c[2]*s]};
  /* v346: όλο το βουνό είναι ΜΙΑ συνεχής επιφάνεια σε πολικό πλέγμα (γωνία × ακτίνα), ώστε να μη μένουν κενά ανάμεσα σε δρόμο και βράχο */
  const h3=(x,y,z)=>{const v=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return v-Math.floor(v)},n3=(x,y,z)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),f=t=>t*t*(3-2*t),a=f(x-X),b=f(y-Y),c=f(z-Z),L=(p,q,t)=>p+(q-p)*t;
    return L(L(L(h3(X,Y,Z),h3(X+1,Y,Z),a),L(h3(X,Y+1,Z),h3(X+1,Y+1,Z),a),b),L(L(h3(X,Y,Z+1),h3(X+1,Y,Z+1),a),L(h3(X,Y+1,Z+1),h3(X+1,Y+1,Z+1),a),b),c)};
  const base=sv=>R0+(R1-R0)*sv/TH;
  const turn=sv=>{if(sv>TH){return{r:Math.max(12,base(sv)),h:HM,we:W+2,i:-1}}
    let a=0,b=N-1;while(b-a>1){const m=(a+b)>>1;if(ths[m]<=sv)a=m;else b=m}const f=clamp((sv-ths[a])/(ths[b]-ths[a]||1),0,1),r=rs[a]+(rs[b]-rs[a])*f,dr=(rs[b]-rs[a])/((ths[b]-ths[a])||1);
    return{r,h:H[a]+(H[b]-H[a])*f,we:(W+1.55)*Math.hypot(1,dr/r)+.35,i:a}};
  const roadH=(x,z,i)=>{let bd=1e18,bi=i;for(let k=Math.max(0,i-14);k<=Math.min(N-1,i+14);k++){const q=(pts[k][0]-x)**2+(pts[k][1]-z)**2;if(q<bd){bd=q;bi=k}}
    const u=clamp(((x-pts[bi][0])*tan[bi][0]+(z-pts[bi][1])*tan[bi][1])/SP,-1,1),j=clamp(bi+(u<0?-1:1),0,N-1);return H[bi]+(H[j]-H[bi])*Math.abs(u)};
  const profile=th=>{const cs=Math.cos(th),sn=Math.sin(th),P=[],T4=[0,1,2,3].map(m=>turn(th+m*TAU));
    const add=(r,y,t)=>P.push({x:cs*r,y,z:sn*r,r,t});
    let ra=T4[0].r+T4[0].we+14,ha=-.08;add(ra,ha,0);
    T4.forEach((q,m)=>{const rb=Math.min(ra-.7,q.r+q.we),hb=Math.max(ha,q.h-.06),dh=hb-ha,gap=ra-rb,run=Math.min(gap-.4,3+dh*.2),amp=Math.min(1,dh/9);
      add(rb+run+(gap-run)*.5,ha,1);add(rb+run,ha,1);
      [[.84,.1],[.66,.24],[.57,.4],[.5,.53],[.4,.66],[.31,.8],[.22,.92]].forEach(([fr,fy],k)=>{const y=ha+dh*fy,rr=rb+run*fr,n=n3(cs*rr*.22,y*.3,sn*rr*.22)-.5,n2=n3(cs*rr*.8,y*.9,sn*rr*.8)-.5;
        add(clamp(rr+amp*(n*5+n2*1.6),rb+.5,ra-.3),y+amp*n2*1.1,k<1?2:3)});
      add(rb+Math.min(.7,gap*.3),hb-Math.min(.5,dh*.1),3);add(rb,hb,4);
      const real=q.i>=0&&th+m*TAU<=TH,mid=Math.max(2,q.r),inn=Math.max(1,q.r-q.we),yat=r=>real?roadH(cs*r,sn*r,q.i)-.06:hb;
      if(real){P[P.length-1].y=yat(rb)}
      add(Math.min(rb,mid),yat(mid),4);add(Math.min(rb,inn),yat(inn),4);ra=Math.min(rb,inn);ha=real?yat(inn):hb});
    add(0,HM-.06,5);return P};
  const M=470,rows=[];for(let k=0;k<=M;k++)rows.push(profile(TAU*k/M));
  const flat=(t,y)=>t===5?[.86,.68,.42]:t===4?GRAV:SAND;
  for(let k=0;k<M;k++){const A=rows[k],B=rows[k+1];for(let j=0;j<A.length-1;j++){const a=A[j],b=B[j],c=B[j+1],e=A[j+1];
      const y=(a.y+b.y+c.y+e.y)/4,dy=Math.abs(e.y-a.y)+Math.abs(c.y-b.y),dx=Math.abs(e.r-a.r)+Math.abs(c.r-b.r),steep=dy>dx*.45,t=e.t;
      if(dx<.02&&dy<.02)continue;
      const col=steep?rock(y,(k>>2)+j*3,j):t===2&&dy>.4?[.72,.48,.29]:flat(t,y);
      const Q=(p,q,r)=>{let ux=q.x-p.x,uy=q.y-p.y,uz=q.z-p.z,vx=r.x-p.x,vy=r.y-p.y,vz=r.z-p.z,nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nzz=ux*vy-uy*vx;const m=Math.hypot(nx,ny,nzz);if(m<1e-5)return;nx/=m;ny/=m;nzz/=m;if(ny<0){nx=-nx;ny=-ny;nzz=-nzz}
        const o=g.p.length/3;[p,q,r].forEach(v=>g.v([v.x,v.y,v.z],[nx,ny,nzz],col,20.45,[0,0]));g.i.push(o,o+1,o+2)};
      Q(a,b,c);Q(a,c,e)}chk()}
  /* βραχάκια που εξέχουν στα πρανή και πεσμένες πέτρες στη βάση τους */
  for(let n=0;n<520;n++){const k=Math.floor(R()*M),P=rows[k],j=Math.floor(R()*(P.length-2)),a=P[j],b=P[j+1];if(a.t===4||b.t===4||a.t===5||b.t===5)continue;
    const face=Math.abs(b.y-a.y)>1.2,sz=face?.5+R()*1.3:.3+R()*.9;if(!face&&Math.abs(a.r-b.r)<3)continue;const u=R();
    G.sphere(g,a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u+(face?0:sz*.25),a.z+(b.z-a.z)*u,sz,sz*(face?.55:.6),sz*.85,BAND[n%5],20.45,5);chk()}
  push();
  const P3=(i,o,y)=>[pts[i][0]+nrm[i][0]*o,y,pts[i][1]+nrm[i][1]*o];
  /* οδόστρωμα και κράσπεδα */
  const ribbon=(a,b,y,k,col,v)=>{const o=g.p.length/3;for(let i=0;i<N;i++){const c=col?col(i):[1,1,1],vv=v?i*SP:0;g.v(P3(i,a,H[i]+y),[0,1,0],c,k,[0,vv]);g.v(P3(i,b,H[i]+y),[0,1,0],c,k,[1,vv])}
    for(let i=0;i<N-1;i++){const q=o+i*2;g.i.push(q,q+1,q+2,q+1,q+3,q+2)}};
  ribbon(-W,W,.03,21,null,true);const curb=i=>Math.floor(i/3)%2?[.5,.31,.16]:[.46,.28,.14];ribbon(W,W+1.4,.045,20.3,curb);ribbon(-W-1.4,-W,.045,20.3,curb);push();
  /* έδαφος της ερήμου */
  {const o=g.p.length/3;[[-2500,-.4,-2500],[2500,-.4,-2500],[2500,-.4,2500],[-2500,-.4,2500]].forEach(p=>g.v(p,[0,1,0],[0,0,0],22,[0,0]));g.i.push(o,o+2,o+1,o,o+3,o+2)}
  push();
  /* τοπίο κάτω χαμηλά: ποτάμι με φοίνικες, χωριό, σκούρες κηλίδες άμμου και επίπεδα υψώματα */
  {const flat=(A,B,wd,y,col)=>{const dx=B[0]-A[0],dz=B[1]-A[1],m=Math.hypot(dx,dz)||1,nx=-dz/m*wd,nz2=dx/m*wd;quad([A[0]-nx,y,A[1]-nz2],[A[0]+nx,y,A[1]+nz2],[B[0]+nx,y,B[1]+nz2],[B[0]-nx,y,B[1]-nz2],col)},
     ringPt=(a,d)=>[Math.cos(a)*d,Math.sin(a)*d];
    const riv=a=>R0+95+Math.sin(a*3)*28+Math.sin(a*7)*9;
    for(let k=0;k<150;k++){const a0=k/150*TAU,a1=(k+1)/150*TAU,p0=ringPt(a0,riv(a0)),p1=ringPt(a1,riv(a1));flat(p0,p1,13,-.05,[.55,.68,.36]);flat(p0,p1,7,-.02,[.16,.55,.78]);
      if(k%3===0){const q=ringPt(a0,riv(a0)+(k%2?11:-11)),h=3+R()*2.5;G.cyl(g,[q[0],0,q[1]],[q[0]+.5,h,q[1]],.28,.2,[.5,.34,.18],20,5);for(let m=0;m<6;m++){const b=m*1.05;G.cyl(g,[q[0]+.5,h,q[1]],[q[0]+.5+Math.cos(b)*2,h-.6,q[1]+Math.sin(b)*2],.22,.03,[.2,.55,.22],20,3)}}chk()}
    for(let k=0;k<60;k++){const a=R()*TAU,d=R0+W+45+R()*360,c=ringPt(a,d),r=8+R()*22,col=R()<.5?[.66,.46,.27]:[.88,.73,.47],o=g.p.length/3;g.v([c[0],-.2+R()*.08,c[1]],[0,1,0],col,20,[0,0]);for(let m=0;m<=9;m++){const b=m/9*TAU,rr=r*(.75+.35*Math.sin(m*2.3+k));g.v([c[0]+Math.cos(b)*rr,-.22,c[1]+Math.sin(b)*rr*.7],[0,1,0],col,20,[0,0])}for(let m=0;m<9;m++)g.i.push(o,o+2+m,o+1+m);chk()}
    [[.9,R0+62],[2.9,R0+150],[4.9,R0+66]].forEach(([a,d])=>{for(let k=0;k<11;k++){const c=ringPt(a+(R()-.5)*.28,d+(R()-.5)*34),w=3+R()*3,h=2.4+R()*2.2;G.box(g,c[0],h/2,c[1],w,h,w*.8,[.95,.9,.8],20);G.box(g,c[0],h+.3,c[1],w*1.12,.6,w*.92,[.8,.3,.2],20);G.box(g,c[0]+w/2+.03,1,c[1],.08,2,.9,[.35,.22,.14],20)}chk()});
    for(let k=0;k<14;k++){const a=k/14*TAU+R()*.3,d=R0+230+R()*280,c=ringPt(a,d),r=20+R()*34,h=16+R()*30;G.cyl(g,[c[0],0,c[1]],[c[0],h*.45,c[1]],r*1.25,r,BAND[k%5],20,9);G.cyl(g,[c[0],h*.45,c[1]],[c[0],h,c[1]],r*.86,r*.78,BAND[(k+2)%5],20,9);G.cyl(g,[c[0],h,c[1]],[c[0],h+1.2,c[1]],r*.8,r*.8,[.84,.66,.42],20,9);chk()}}
  push();
  /* αψίδες εκκίνησης και τερματισμού */
  const arch=(i,flag)=>{const P=pts[i],Tn=tan[i],Nr=nrm[i],h=H[i];
    for(let a=0;a<14;a++)for(let b=0;b<3;b++){const u=-W+a,v=(b-1)*.8,c=(a+b)%2?[.95,.95,.95]:[.05,.05,.06],q=(uu,vv)=>[P[0]+Nr[0]*uu+Tn[0]*vv,h+.07+vv*(H[Math.min(N-1,i+1)]-H[i])/SP,P[1]+Nr[1]*uu+Tn[1]*vv],o=g.p.length/3;[q(u,v-.4),q(u+1,v-.4),q(u+1,v+.4),q(u,v+.4)].forEach(p=>g.v(p,[0,1,0],c,20.3,[0,0]));g.i.push(o,o+2,o+1,o,o+3,o+2)}
    [-1,1].forEach(sd=>G.box(g,P[0]+Nr[0]*sd*(W+1.7),h+3.6,P[1]+Nr[1]*sd*(W+1.7),.8,7.2,.8,[.85,.86,.9],20));
    for(let a=0;a<18;a++)G.box(g,P[0]+Nr[0]*(-W-1.2+a*(2*W+2.4)/17),h+7.4,P[1]+Nr[1]*(-W-1.2+a*(2*W+2.4)/17),(2*W+2.4)/17+.02,1.6,.5,a%2?[.95,.95,.95]:(flag?[.1,.1,.12]:[.86,.12,.18]),20)};
  arch(T.st,false);arch(T.fin,true);
  /* κορυφή: σημαία και βράχοι */
  G.cyl(g,[0,HM,0],[0,HM+13,0],.25,.18,[.85,.86,.9],20,8);G.box(g,2.6,HM+11.4,0,5,2.8,.16,[.93,.2,.16],4);G.sphere(g,0,HM+13.2,0,.45,.45,.45,[1,.82,.2],20,8);
  for(let k=0;k<14;k++){const a=R()*TAU,d=4+R()*14,s=.5+R()*1.4;G.sphere(g,Math.cos(a)*d,HM+s*.3,Math.sin(a)*d,s,s*.7,s*.85,BAND[k%5],20,5)}
  /* κάκτοι και βράχοι: κάτω στην έρημο και πάνω στις «βεράντες» του βουνού */
  const cactus=(x,y,z,s)=>{const c=[.22,.48,.24];G.cyl(g,[x,y,z],[x,y+3.4*s,z],.3*s,.3*s,c,20,6);G.sphere(g,x,y+3.4*s,z,.3*s,.3*s,.3*s,c,20,5);const a=R()*TAU,ca=Math.cos(a),sa=Math.sin(a);[[1,1.6],[-1,2.1]].forEach(([sd,hh])=>{const ax=x+ca*sd*.9*s,az=z+sa*sd*.9*s;G.cyl(g,[x,y+hh*s,z],[ax,y+hh*s,az],.18*s,.18*s,c,20,5);G.cyl(g,[ax,y+hh*s,az],[ax,y+(hh+1)*s,az],.18*s,.18*s,c,20,5);G.sphere(g,ax,y+(hh+1)*s,az,.18*s,.18*s,.18*s,c,20,4)});chk()};
  for(let k=0;k<150;k++){const a=R()*TAU,d=R0+W+42+R()*230;cactus(Math.cos(a)*d,0,Math.sin(a)*d,.8+R()*.9)}
  for(let k=0;k<70;k++){const a=R()*TAU,d=R0+W+40+R()*260,s=.8+R()*3;G.sphere(g,Math.cos(a)*d,s*.25,Math.sin(a)*d,s,s*.6,s*.8,BAND[k%5],20,5);chk()}
  for(let n=0;n<110;n++){const k=Math.floor(R()*M),P=rows[k],c=[];for(let j=0;j<P.length-1;j++)if(P[j].t===1&&P[j+1].t===1&&Math.abs(P[j].r-P[j+1].r)>4&&P[j].y>1)c.push(j);
    if(!c.length)continue;const j=c[Math.floor(R()*c.length)],a=P[j],b=P[j+1],u=.2+R()*.6,x=a.x+(b.x-a.x)*u,z=a.z+(b.z-a.z)*u;
    if(R()<.5)cactus(x,a.y-.1,z,.6+R()*.5);else{const sz=.6+R()*1.4;G.sphere(g,x,a.y+sz*.2,z,sz,sz*.65,sz*.85,BAND[n%5],20.45,5);chk()}}
  /* αερόστατα: δείχνουν πόσο ψηλά ανεβαίνεις */
  [[.6,R0+90,48,[.95,.3,.25]],[2.4,R0+120,82,[.2,.65,.95]],[4.3,R0+70,30,[1,.8,.2]],[5.4,R0+150,104,[.45,.8,.4]]].forEach(([a,d,y,c])=>{const x=Math.cos(a)*d,z=Math.sin(a)*d;G.sphere(g,x,y,z,6,7,6,c,20,12);G.sphere(g,x,y,z,6.15,2,6.15,[.97,.97,.97],20,12);G.box(g,x,y-10.5,z,2,1.6,2,[.45,.3,.18],20);[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([u,v])=>G.cyl(g,[x+u*.9,y-9.8,z+v*.9],[x+u*3,y-5.6,z+v*3],.06,.06,[.3,.25,.2],20,3));chk()});
  push();T.pads=[];return parts}
/* προς τα πού είναι ο γκρεμός και πόσο βαθύς, σε κάθε σημείο της ανάβασης */
function mtnDrop(T){const{pts,nrm,N,mtn}=T,{H,ths}=mtn;mtn.out=[];mtn.drop=[];
  for(let i=0;i<N;i++){mtn.out.push(Math.sign(nrm[i][0]*pts[i][0]+nrm[i][1]*pts[i][1])||1);const s=ths[i]-Math.PI*2;let low=0;if(s>0){let a=0;while(a<N-1&&ths[a]<s)a++;low=H[a]}mtn.drop.push(H[i]-low)}}
function makeTrack(seed){
  if(seed===9)return mtnTrack();
  const BR=seed==="brake",ctl=BR?BRAKE_CTL:((seed?genControl(seed):null)),c=ctl||CLASSIC;let{pts,L}=spline(c);
  if((ctl&&!BR)){const g=geom(pts,L);let bi=0,bs=1e9;for(let a=0;a<N;a+=3){let q=0;for(let d=-16;d<=16;d++)q+=Math.abs(g.curv[(a+d+N)%N]);if(q<bs){bs=q;bi=a}}pts=pts.map((_,i)=>pts[(i+bi)%N])}
  const{tan,SP,curv}=geom(pts,L),nrm=tan.map(t=>[t[1],-t[0]]);
  const wallL=new Uint8Array(N),wallR=new Uint8Array(N);
  for(let i=0;i<N;i++){if(Math.abs(curv[i])>.011){for(let d=-14;d<=14;d++){const q=(i+d+N)%N;curv[i]>0?wallL[q]=1:wallR[q]=1}}}
  let bi=Math.floor(N*.34),bs=1e9;for(let a=Math.floor(N*.3);a<N*.8;a+=4){let s=0;for(let d=0;d<64;d++)s+=Math.abs(curv[(a+d)%N]);if(s<bs){bs=s;bi=a}}
  let corners=0,inC=false;for(let i=0;i<N;i++){const h=Math.abs(curv[i])>.011;if(h&&!inC)corners++;inC=h}
  let gate=0;if(BR){let m=1e9;for(let i=0;i<N;i++){const d=Math.hypot(pts[i][0]-0,pts[i][1]-300);if(d<m){m=d;gate=i}}}
  return{pts,tan,nrm,N,W,L,SP,curv,wallL,wallR,tun:[bi,bi+64],seed:seed||0,corners,brake:BR,gate,hard:isHard(seed)};
}
/* ============ ΦΥΣΙΚΗ (καθαρή, δοκιμάζεται και στο node) ============ */
function carPerf(rank,wet,dk){const r=clamp(rank||0,-5,29);return{vm:26+r*30/29,ac:21+r*.35,wet:wet?1:0,dk:dk||3}}
function newState(T,cp,q0){cp=cp||{vm:44,ac:25,wet:0};const q=q0==null?(T.mtn?8:N-6):q0;return{tyB:cp.tyB||1,tyG:cp.tyG||1,offK:cp.offK||1,real:T&&T.brake?1:0,vm:cp.vm,ac:cp.ac,wet:cp.wet,dk:cp.dk||3,x:T.pts[q][0],z:T.pts[q][1],y:0,fallT:0,h:Math.atan2(T.tan[q][0],T.tan[q][1]),vx:0,vz:0,steer:0,idx:q,prog:T.mtn?q:q-N,t:0,started:false,done:false,off:false,top:0,spin:0,pitch:0,roll:0,slip:0,lat:0,hit:0,aL:0,vF:0,skid:false,lastIdx:q,nitro:0,boost:false,driftD:0}}
function step(s,inp,dt,T){
  const{pts,tan,nrm}=T;let ev=null;
  if(s.fallT>0){ /* πτώση στον γκρεμό: ο χρόνος τρέχει, το αμάξι πέφτει, μετά γυρίζει στον δρόμο */
    s.fallT+=dt;if(s.started&&!s.done)s.t+=dt;s.fv-=22*dt;s.fy+=s.fv*dt;s.x+=s.vx*dt;s.z+=s.vz*dt;s.vx*=1-.5*dt;s.vz*=1-.5*dt;
    if(s.fallT>1.7){const i=s.idx;s.x=pts[i][0];s.z=pts[i][1];s.h=Math.atan2(tan[i][0],tan[i][1]);s.vx=s.vz=s.vF=s.lat=0;s.steer=0;s.fallT=0;s.jy=null;s.air=0;s.pitch=s.roll=s.pv=s.rv=s.yv=s.y=0;if(s.started)s.t+=3;return"respawn"}
    return null}
  if(!s.started&&inp.gas>0&&inp.go)s.started=true;
  if(s.started&&!s.done)s.t+=dt;
  const road=!s.off,boost=!!(inp.nitro&&inp.go&&s.nitro>0),vmax=(road?s.vm:Math.min(s.vm,(15+(s.vm-44)*.1)*(s.offK||1)))+(boost?(road?14:6):0);s.boost=boost;
  s.steer+=(inp.steer-s.steer)*Math.min(1,dt*10);
  const sp0=Math.hypot(s.vx,s.vz);
  let vFo=s.vx*Math.sin(s.h)+s.vz*Math.cos(s.h);
  const drA=road&&!s.lab&&!s.real&&inp.go&&inp.gas>0&&Math.abs(s.steer)>.6-.05*(s.dk||3)&&vFo>14;
  s.h+=s.steer*2.05*clamp(vFo/7,-1,1)/(1+Math.abs(vFo)/(21*Math.max(1,s.vm/44)))*(road?1:.75)*(drA?1.15:1)*dt;
  const sn=Math.sin(s.h),cs=Math.cos(s.h);
  let vF=s.vx*sn+s.vz*cs,vL=s.vx*cs-s.vz*sn;
  if(inp.go){
    if(inp.gas>0){if(s.lab===4){}else if(s.lab){vF+=inp.gas*3*dt;if(s.lab===1&&vF>20)vF=20}else vF+=inp.gas*(s.air?0:1)*s.ac*(s.wet?.82:1)*(s.sn?.9:1)*(1-Math.max(0,vF)/vmax)*dt}
    if(inp.brake>0){if(vF>.8)vF-=inp.brake*(s.brA||(s.real?(s.wet?4.2:7):(s.wet?30:40)))*(s.tyB||1)*(s.onIce?.3:1)*(s.sn?.75:1)*(s.air?0:1)*dt;else vF-=inp.brake*(s.brA||7)*dt}
    if(s.lab===4){const m=s.m||1000,G=m*10*Math.sin(s.slope||0),Fn=inp.gas>0?(s.Fe||0):0,Tf=s.Tf||0;let net=Fn-G;if(vF<=.02){if(net>0)net=Math.max(0,net-Tf);else net=0}else net-=Tf;if(vF<=.02&&net===0&&!inp.brake)vF=Math.max(0,vF);else vF+=net/m*dt;if(vF<0&&!(net<0&&G>0))vF=0}
  }
  if(boost){vF+=18*(1-Math.max(0,vF)/vmax)*dt;s.nitro=Math.max(0,s.nitro-dt*.34)}
  if(s.lab===4){}
  else if(s.lab){if(!(inp.gas>0&&inp.go)&&Math.abs(vF)>.01)vF-=sgn(vF)*Math.min(Math.abs(vF),.4*dt)}
  else if(s.brA&&inp.brake>0&&inp.go){}
  else{vF-=vF*(road?.035:.9/(s.offK||1))*dt;if(Math.abs(vF)>.01)vF-=sgn(vF)*Math.min(Math.abs(vF),1.1*dt)}
  if(s.lab!==4)vF-=Math.abs(s.steer)*vF*Math.abs(vF)*.0022*dt;
  vF=clamp(vF,-8,vmax+8);
  const slip=!!(T.ice&&!(s.air>0)&&T.ice.some(p=>(p.x-s.x)*(p.x-s.x)+(p.z-s.z)*(p.z-s.z)<p.r*p.r));s.onIce=slip;
  const hard=inp.brake>.5&&vF>16,grip=slip?.9:road?(hard?3.4:6.8)*(s.wet?.66:1)*(s.sn?.68:1)*(s.air?.08:1)*(s.tyG||1):2.1*(s.offK||1);
  vL*=Math.exp(-grip*(drA?[.62,.52,.42,.34,.27][(s.dk||3)-1]:1)*dt);
  s.aL+=((vF-vFo)/dt-s.aL)*Math.min(1,dt*8);
  s.vx=sn*vF+cs*vL;s.vz=cs*vF-sn*vL;s.vF=vF;s.lat=vL;
  s.x+=s.vx*dt;s.z+=s.vz*dt;
  const sp=Math.hypot(s.vx,s.vz);s.top=Math.max(s.top,sp);s.spin+=vF*dt/.42;
  /* πλησιέστερο σημείο */
  let lo=-40,hi=40;if(T.sc&&s.idx>=T.sc.a-12&&s.idx<=T.sc.b+12&&T.scD(s.x,s.z)<T.sc.w+3){lo=T.sc.a-12-s.idx;hi=T.sc.b+12-s.idx} /* μέσα στη συντόμευση */
  let best=1e9,bi=s.idx;for(let d=lo;d<=hi;d++){const i=(s.idx+d+N)%N,dx=pts[i][0]-s.x,dz=pts[i][1]-s.z,q=dx*dx+dz*dz;if(q<best){best=q;bi=i}}
  let dd=bi-s.idx;if(dd>N/2)dd-=N;if(dd<-N/2)dd+=N;s.idx=bi;s.prog+=dd;
  const px=s.x-pts[bi][0],pz=s.z-pts[bi][1],d=px*nrm[bi][0]+pz*nrm[bi][1],ad=Math.abs(d);
  s.off=ad>W+1.5;const onSc=!!(T.sc&&bi>=T.sc.a-12&&bi<=T.sc.b+12&&T.scD(s.x,s.z)<T.sc.w+.6);if(onSc)s.off=false;s.ld=d;
  /* τοίχοι / προστατευτικά */
  const inT=bi>=T.tun[0]&&bi<=T.tun[1],wl=W+2.7,w1=inT?W+1.9:wl;
  if(!onSc&&((d>w1&&(T.wallR[bi]||inT))||(d<-w1&&(T.wallL[bi]||inT)))){
    const sd=d>0?1:-1,nx=nrm[bi][0]*sd,nz=nrm[bi][1]*sd,vn=s.vx*nx+s.vz*nz;
    s.x-=nx*(ad-w1);s.z-=nz*(ad-w1);
    if(vn>0){s.vx-=1.3*vn*nx;s.vz-=1.3*vn*nz;s.vx*=.88;s.vz*=.88;s.hit=clamp(vn/14,.15,1);ev="wall";
      const hh=Math.atan2(s.vx,s.vz);if(sp>3)s.h+=wrapPi(hh-s.h)*.25}
  }
  if(T.dip&&!(bi>=T.tun[0]&&bi<=T.tun[1])&&bi>T.tun[0]-T.dip.R&&bi<T.tun[1]+T.dip.R&&ad>W+1.9){const sd=d>0?1:-1,nx=nrm[bi][0]*sd,nz=nrm[bi][1]*sd,vn=s.vx*nx+s.vz*nz;s.x-=nx*(ad-W-1.9);s.z-=nz*(ad-W-1.9);if(vn>0){s.vx-=1.3*vn*nx;s.vz-=1.3*vn*nz;s.vx*=.92;s.vz*=.92;s.hit=clamp(vn/14,.15,1);ev="wall"}}
  if(T.mtn&&T.mtn.out&&!s.done&&!s.lab&&d*T.mtn.out[bi]>W+2.3&&T.mtn.drop[bi]>3){
    const sd=T.mtn.out[bi],nx=nrm[bi][0]*sd,nz=nrm[bi][1]*sd,vn=s.vx*nx+s.vz*nz,push=Math.max(0,6-vn);s.vx+=nx*push;s.vz+=nz*push;s.fallT=1e-3;s.fy=T.mtn.H[bi];s.fv=0;s.fell=(s.fell||0)+1;s.obsHit=(s.obsHit||0)+1;s.skid=false;s.boost=false;return"fall"}
  if(T.cw&&ad>T.cw&&!(T.mtn&&T.mtn.out&&d*T.mtn.out[bi]>0&&T.mtn.drop[bi]>3)){const sd=d>0?1:-1,nx=nrm[bi][0]*sd,nz=nrm[bi][1]*sd,vn=s.vx*nx+s.vz*nz;s.x-=nx*(ad-T.cw);s.z-=nz*(ad-T.cw);if(vn>0){s.vx-=1.3*vn*nx;s.vz-=1.3*vn*nz;s.vx*=.9;s.vz*=.9;s.hit=clamp(vn/14,.15,1);ev="wall"}}
  if(T.cliff&&!onSc&&!s.lab&&!s.done&&bi>=T.cliff.a&&bi<=T.cliff.b&&d*T.cliff.side>W+3.2){
    s.x=pts[bi][0];s.z=pts[bi][1];s.h=Math.atan2(tan[bi][0],tan[bi][1]);s.vx=s.vz=0;s.steer=0;s.hit=1;s.idx=bi;
    if(s.started)s.t+=5;s.fell=(s.fell||0)+1;s.obsHit=(s.obsHit||0)+1;ev="fall"}
  if(T.obs&&!s.noObs&&!(s.jy!=null&&s.jy-(T.hy?T.hy(s.idx):0)>1.1)){const ob=T.obs;for(let k=0;k<ob.length;k++){const o=ob[k];if(o.dead||(s.whl>0&&o.r<=1))continue;let di=s.idx-o.i;if(di>N/2)di-=N;if(di<-N/2)di+=N;if(di>16||di<-16)continue;const dx=s.x-o.x,dz=s.z-o.z,dd=Math.hypot(dx,dz),Rr=o.r+1.0;
    if(dd<Rr){const nx=dd>1e-4?dx/dd:0,nz=dd>1e-4?dz/dd:1;
      const gk=!o.kn&&T.og&&T.og[o.g];
      if(gk){if(s.vx*nx+s.vz*nz>=0)continue;const fk={cone:.82,drift:.72,crate:.72,barrel:.66,tyres:.64,jersey:.55,rock:.55,car:.55}[gk.kind]||.65;
        s.hitG={g:o.g,vx:s.vx,vz:s.vz};for(const q of ob)if(!q.dyn&&q.g===o.g)q.dead=true;s.hit=clamp(Math.hypot(s.vx,s.vz)/20,.3,1);s.vx*=fk;s.vz*=fk;s.obsHit=(s.obsHit||0)+1;if(ev!=="finish")ev="obs";continue}
      s.x=o.x+nx*Rr;s.z=o.z+nz*Rr;const vn=(s.vx-(o.vx||0))*nx+(s.vz-(o.vz||0))*nz;
      if(vn<0&&o.kn){s.hitO=o;s.hitVx=s.vx;s.hitVz=s.vz;s.hitNx=nx;s.hitNz=nz;s.vx-=.4*vn*nx;s.vz-=.4*vn*nz;const fk=o.kn===2?.95:.88;s.vx*=fk;s.vz*=fk;s.hit=clamp(-vn/14,.2,.7);
        if(o.kn===2)ev="smash";else{const q=s.ocd||(s.ocd=[]);if(!(q[k]>s.t-1.2)){q[k]=s.t;s.obsHit=(s.obsHit||0)+1;if(ev!=="finish")ev="obs"}}}
      else if(vn<0){s.vx-=1.5*vn*nx;s.vz-=1.5*vn*nz;s.vx*=.62;s.vz*=.62;s.hit=clamp(-vn/12,.3,1);s.h-=(nx*Math.cos(s.h)-nz*Math.sin(s.h))*.12*Math.min(1,-vn/8);
        const q=s.ocd||(s.ocd=[]);if(!(q[k]>s.t-1.2)){q[k]=s.t;s.obsHit=(s.obsHit||0)+1;if(ev!=="finish")ev="obs"}}}}}
  ;
  if(ad>W+38&&!onSc){s.x=pts[bi][0];s.z=pts[bi][1];s.h=Math.atan2(tan[bi][0],tan[bi][1]);s.vx=s.vz=0;ev="reset"}
  s.hit=Math.max(0,s.hit-dt*2.2);
  s.skid=road?(Math.abs(vL)>1.8||(hard&&inp.brake>.5)):false;
  s.slip=Math.abs(vL);if(s.skid&&inp.go){s.driftD+=Math.abs(vF)*dt;if(!boost)s.nitro=Math.min(1,s.nitro+dt*.3*clamp(s.slip/4,.5,1.5))}
  if(T.mtn&&(s.idx>=N-5||(s.idx<=1&&vF<0))){s.vx*=.8;s.vz*=.8}
  if((!s.done&&s.started&&(T.mtn?s.idx>=T.fin:s.prog>=N))){s.done=true;ev="finish"}
  return ev;
}
function autoInput(s,T,fr){
  const{pts}=T,look=Math.floor(8+Math.max(0,s.vF)*.55),tg=pts[T.mtn?Math.min(N-1,s.idx+look):(s.idx+look)%N];
  const err=wrapPi(Math.atan2(tg[0]-s.x,tg[1]-s.z)-s.h),sj=pts[T.mtn?Math.min(N-1,s.idx+Math.floor(s.vF*1.3)+12):(s.idx+Math.floor(s.vF*1.3)+12)%N];
  const sharp=Math.abs(wrapPi(Math.atan2(sj[0]-s.x,sj[1]-s.z)-s.h));
  let gas=1,br=0;if(sharp>(fr||.5)&&s.vF>20){gas=0;br=.6}
  return{steer:clamp(err*2.6,-1,1),gas,brake:br,go:true};
}
function apLap(T,cp){const s=newState(T,cp);for(let k=0;k<8000;k++){const i=autoInput(s,T,.5);step(s,i,1/60,T);if(s.done)return{t:s.t,top:s.top}}return null}

/* ============ v198: ΣΤΑΔΙΑ ΟΔΗΓΗΣΗΣ (Ράλι Κινηματικής) ============ */
const gr=x=>(Math.round(x*10)/10).toFixed(1).replace(".",",");
const STG_DEF=[
 {n:"Ομαλή κίνηση",guide:"ar",gres:"gal",
  say:"«Ένα σώμα κινείται μόνο όσο το σπρώχνεις. Όταν σταματήσεις να σπρώχνεις, σταματά αμέσως.»",
  task:"Πάτα γκάζι μέχρι τα 20 m/s και κράτα την ταχύτητα 6 s. Μετά άφησε το γκάζι και δες τι γίνεται.",
  pq:{q:"Όσο κρατάς σταθερή ταχύτητα, πώς θα φαίνεται η θέση x στον χρόνο (γράφημα x–t);",o:[["line","Ευθεία που ανεβαίνει",1],["flat","Οριζόντια ευθεία"],["up","Καμπύλη που ανεβαίνει όλο και πιο απότομα"]]},
  res:"Σταθερή ταχύτητα σημαίνει ευθεία στο x–t, με κλίση ίση με την ταχύτητα u. Και όταν άφησες το γκάζι δεν σταμάτησες αμέσως: το σώμα συνεχίζει με αδράνεια και το επιβραδύνουν μόνο οι τριβές. Ο Αριστοτέλης έκανε λάθος!"},
 {n:"Επιτάχυνση",guide:"gal",gres:"gal",
  say:"«Όταν ένα σώμα επιταχύνεται ομοιόμορφα από ηρεμία, η απόσταση που διανύει είναι ανάλογη του τετραγώνου του χρόνου.»",
  task:"Ξεκίνησε από στάση και κράτα πατημένο το γκάζι για 6 s χωρίς να το αφήσεις.",
  pq:{q:"Με σταθερή επιτάχυνση από στάση, πώς θα φαίνεται η θέση x στον χρόνο (x–t);",o:[["line","Ευθεία που ανεβαίνει"],["up","Καμπύλη που ανεβαίνει όλο και πιο απότομα",1],["flatten","Καμπύλη που ανεβαίνει και ισιώνει"]]},
  res:"Με σταθερή επιτάχυνση η ταχύτητα αυξάνεται ομοιόμορφα (u = α·t) και η θέση ακολουθεί παραβολή: x = ½·α·t². Διπλάσιος χρόνος, τετραπλάσια απόσταση."},
 {n:"Φρενάρισμα",guide:"gal",gres:"gal",
  say:"«Η απόσταση που χρειάζεται ένα όχημα για να σταματήσει είναι θέμα ζωής ή θανάτου στον δρόμο.»",
  task:"Φτάσε τουλάχιστον 80 km/h, πέρασε την κόκκινη γραμμή και φρέναρε μέχρι να σταματήσεις.",
  pq:{q:"Αν διπλασιάσεις την ταχύτητα πριν το φρένο (ίδιο φρένο), η απόσταση σταματήματος γίνεται…",o:[["x2","Διπλάσια"],["x4","Τετραπλάσια",1],["x1","Ίδια"]]},
  res:"Με σταθερή επιβράδυνση το u–t είναι ευθεία που πέφτει στο μηδέν. Η απόσταση σταματήματος είναι το εμβαδόν του τριγώνου: s = ½·u₀·t, με t = u₀/|α|. Με διπλάσια ταχύτητα διπλασιάζεται ο χρόνος και το ύψος του τριγώνου, άρα το εμβαδόν γίνεται τετραπλάσιο."},
 {n:"Κούρσα με τον Αρχιμήδη",boss:1,guide:"arc",gres:"arc",
  say:"«Δώσε μου ένα σημείο στήριξης και θα κινήσω τη Γη.» (Έτσι λέγεται ότι είπε.)",
  task:"Ο Αρχιμήδης ξεκινά 30 m μπροστά και τρέχει με σταθερή ταχύτητα 12 m/s. Εσύ ξεκινάς από στάση: κράτα πατημένο το γκάζι (α = 3 m/s²) και φτάσε τον.",
  pq:{q:"Αν κρατάς το γκάζι πατημένο από την εκκίνηση, πότε θα φτάσεις τον Αρχιμήδη;",o:[["a","Σε περίπου 5 s"],["b","Σε περίπου 10 s",1],["c","Σε περίπου 16 s"]]},
  res:"Ο Αρχιμήδης κινείται με σταθερή ταχύτητα: στο x–t είναι ευθεία, x = x₀ + u·t. Εσύ επιταχύνεις: στο x–t είναι καμπύλη (παραβολή), x = ½·α·t². Τον έφτασες εκεί που τέμνονται οι δύο γραμμές: ίδια θέση την ίδια χρονική στιγμή. Μετά τον προσπερνάς, γιατί η ταχύτητά σου συνεχίζει να αυξάνεται."}
];
/* ερωτήσεις από τα ΔΙΚΑ σου δεδομένα. d: {u,ur,u4,a,u6,x6,u0,s}. Επιστρέφει [{q,o:[{t,ok}],x}] */
function stgQs(k,d,rnd,w){
  if(w==="dyn2")return stgQs2(k,d,rnd);
  if(w==="dyn1")return stgQs1(k,d,rnd);
  if(w==="en")return stgQsE(k,d,rnd);
  rnd=rnd||Math.random;
  const mk=(q,ok,bad,x,fmt)=>{const f=fmt||(v=>gr(v)+" m/s");const seen=new Set([f(ok)]),o=[{t:f(ok),ok:1}];
    let g=0;bad.forEach(v=>{let t=f(v);while(seen.has(t)&&g++<20){v=v*1.37+.3;t=f(v)}if(!seen.has(t)){seen.add(t);o.push({t})}});
    o.sort(()=>rnd()-.5);return{q,o,x}};
  const tx=(q,okT,bad,x)=>{const o=[{t:okT,ok:1}].concat(bad.map(t=>({t})));o.sort(()=>rnd()-.5);return{q,o,x}};
  const x4=(q,x)=>tx(q,"Τετραπλάσια",["Διπλάσια","Ίδια","Τριπλάσια"],x);
  if(k===0){const u=d.u,x5=u*5,a=(d.ur-d.u4)/4;
    return[mk("Η ταχύτητά σου ήταν σταθερή, "+gr(u)+" m/s. Πόση απόσταση έκανες σε 5 s;",x5,[u/5,u+5,u*5/2],"x = u·t = "+gr(u)+" · 5 = "+gr(x5)+" m",v=>gr(v)+" m"),
      mk("Άφησες το γκάζι στα "+gr(d.ur)+" m/s και μετά από 4 s η ταχύτητα ήταν "+gr(d.u4)+" m/s. Πόση ήταν η μέση επιβράδυνση |α|;",a,[d.ur/4,d.u4/4,a*8],"|α| = Δu/Δt = ("+gr(d.ur)+" − "+gr(d.u4)+") / 4 = "+gr(a)+" m/s². Μικρή, γιατί μόνο οι τριβές επιβραδύνουν.",v=>gr(v)+" m/s²"),
      tx("Ο Αριστοτέλης έλεγε ότι χωρίς δύναμη το σώμα σταματά αμέσως. Τι έδειξε το πείραμά σου;","Συνέχισε να κινείται και επιβραδύνθηκε λίγο από τριβές",["Σταμάτησε αμέσως","Επιτάχυνε μόνο του","Γύρισε προς τα πίσω"],"Αδράνεια: χωρίς καθαρή δύναμη η ταχύτητα δεν αλλάζει. Εδώ άλλαξε λίγο μόνο λόγω τριβών.")]}
  if(k===1){const a=d.u6/6,x6=d.x6;
    return[mk("Η ταχύτητα ανέβηκε από 0 στα "+gr(d.u6)+" m/s σε 6 s. Πόση ήταν η επιτάχυνση α;",a,[d.u6,2*a,a/2],"α = Δu/Δt = "+gr(d.u6)+" / 6 = "+gr(a)+" m/s²",v=>gr(v)+" m/s²"),
      mk("Πόση απόσταση έκανες στα 6 s;",x6,[d.u6*6,d.u6,x6/2],"Το εμβαδόν κάτω από το u–t (τρίγωνο): x = ½·"+gr(d.u6)+"·6 = "+gr(x6)+" m. Όχι u·t, γιατί η ταχύτητα δεν ήταν σταθερή.",v=>gr(v)+" m"),
      x4("Αν κρατούσες το γκάζι 12 s αντί για 6 s (ίδια α), η απόσταση θα ήταν…","x = ½·α·t²: διπλάσιος χρόνος, τετραπλάσια απόσταση.")]}
  if(k===3){const tm=d.tm,xa=d.d0+d.uA*tm,xc=.5*3*tm*tm;
    return[mk("Ο Αρχιμήδης ξεκίνησε "+d.d0+" m μπροστά και κινείται με σταθερή ταχύτητα "+d.uA+" m/s. Σε "+gr(tm)+" s, σε ποια θέση x (από την εκκίνησή σου) βρίσκεται;",xa,[d.uA*tm,xa+d.d0,xa*2],"x = x₀ + u·t = "+d.d0+" + "+d.uA+" · "+gr(tm)+" = "+gr(xa)+" m",v=>gr(v)+" m"),
      mk("Εσύ ξεκινάς από στάση με σταθερή επιτάχυνση α = 3 m/s². Σε "+gr(tm)+" s, πόση απόσταση έχεις διανύσει;",xc,[3*tm*tm,3*tm,xc/2],"x = ½·α·t² = ½ · 3 · "+gr(tm)+"² = "+gr(xc)+" m. Σχεδόν ίδια θέση με τον Αρχιμήδη: γι' αυτό τον έφτασες τώρα.",v=>gr(v)+" m"),
      tx("Στο γράφημα x–t, ποιο σχήμα έχουν οι γραμμές του Αρχιμήδη και η δική σου;","Ευθεία για τον Αρχιμήδη, καμπύλη για σένα",["Ευθεία και οι δύο","Καμπύλη και οι δύο","Καμπύλη για τον Αρχιμήδη, ευθεία για σένα"],"Σταθερή ταχύτητα δίνει ευθεία στο x–t, και σταθερή επιτάχυνση δίνει καμπύλη (παραβολή).")]}
  const a=d.u0/d.t,sa=.5*d.u0*d.t;
  return[mk("Ξεκίνησες το φρενάρισμα στα "+gr(d.u0)+" m/s και σταμάτησες σε "+gr(d.t)+" s. Πόση ήταν η |α|;",a,[d.u0*d.t,d.t/d.u0,a/2],"|α| = Δu/Δt = "+gr(d.u0)+" / "+gr(d.t)+" = "+gr(a)+" m/s²",v=>gr(v)+" m/s²"),
    mk("Πόση απόσταση διάνυσες από την αρχή του φρεναρίσματος μέχρι να σταματήσεις;",sa,[d.u0*d.t,d.u0/d.t,d.u0+d.t],"Εμβαδόν τριγώνου στο u–t: s = ½·u₀·t = ½ · "+gr(d.u0)+" · "+gr(d.t)+" = "+gr(sa)+" m",v=>gr(v)+" m"),
    x4("Αν φρέναρες από διπλάσια ταχύτητα με την ίδια |α|, η απόσταση σταματήματος θα ήταν…","Ο χρόνος διπλασιάζεται (t = u₀/|α|) και η ταχύτητα διπλασιάζεται: το τρίγωνο έχει διπλάσια βάση και διπλάσιο ύψος, άρα τετραπλάσιο εμβαδόν.")]
}

/* ============ ΕΡΓΟΣΤΑΣΙΟ ΕΝΕΡΓΕΙΑΣ (en): κινητική ενέργεια, διατήρηση, ισχύς ============ */
const STG_DEFE=[
 {n:"Διπλή ταχύτητα, τετραπλή ενέργεια",guide:"jou",gres:"jou",
  say:"«Η κινητική ενέργεια ενός σώματος είναι K = ½·m·u². Εξαρτάται από το τετράγωνο της ταχύτητας.»",
  task:"Οδήγησε το ηλεκτρικό καρότσι (100 kg) πρώτα στα 10 m/s και μετά στα 20 m/s. Κράτα το γκάζι πατημένο μέχρι να φτάσεις κάθε στόχο.",
  pq:{q:"όταν διπλασιάζεις την ταχύτητα, πόσο γίνεται η κινητική ενέργεια;",o:[["k2","Διπλάσια"],["k4","Τετραπλάσια",1],["k8","Οκταπλάσια"]]},
  res:"Η καμπύλη είναι παραβολή: K = ½·m·u². Διπλή ταχύτητα σημαίνει τετραπλή ενέργεια. Καρότσι 100 kg: στα 10 m/s έχει 5 kJ, στα 20 m/s έχει 20 kJ."},
 {n:"Ράμπα ενέργειας",guide:"hle",gres:"hle",
  say:"«Χωρίς τριβές η μηχανική ενέργεια διατηρείται: K + U = σταθερό. Ό,τι χάνει η μία, το κερδίζει η άλλη.»",
  task:"Άφησε το βαγονέτο (100 kg) να κατέβει από ύψος 5 m σε ράμπα χωρίς τριβές και δες την ταχύτητά του κάτω.",
  pq:{q:"καθώς κατεβαίνει, τι κάνουν η δυναμική U και η κινητική K;",o:[["u1","U μειώνεται, K αυξάνεται",1],["u2","Και οι δύο μειώνονται"],["u3","U ίδια, K αυξάνεται"]]},
  res:"Το άθροισμα K + U μένει σταθερό (5 kJ). Κάτω όλη η ενέργεια έγινε κινητική: u = √(2·g·h) = √(2·10·5) = 10 m/s."},
 {n:"Ισχύς γερανού",guide:"wat",gres:"wat",
  say:"«Ισχύς είναι ο ρυθμός παραγωγής έργου: P = W / t. Ίδιο έργο σε λιγότερο χρόνο σημαίνει μεγαλύτερη ισχύ.»",
  task:"Σήκωσε το ίδιο κιβώτιο (100 kg) κατά 10 m με το βαρούλκο: μία φορά αργά (10 s) και μία γρήγορα (5 s). Κράτα το γκάζι πατημένο.",
  pq:{q:"στα 5 s, ο γερανός παράγει ίδιο έργο. Η ισχύς του είναι:",o:[["w1","Ίδια"],["w2","Διπλάσια",1],["w3","Μισή"]]},
  res:"Και στις δύο δοκιμές το έργο είναι W = m·g·h = 100·10·10 = 10 000 J. Η ισχύς P = W / t διπλασιάζεται όταν ο χρόνος υποδιπλασιάζεται."},
 {n:"Ο Διευθυντής",boss:1,guide:"dir",gres:"dir",
  say:"«Το έργο που παράγει μια μηχανή είναι ίσο με την ισχύ της επί τον χρόνο: W = P·t.»",
  task:"",pq:null,
  res:"Από τον ορισμό της ισχύος P = W / t προκύπτει W = P·t. Στο γράφημα P–t το έργο είναι το εμβαδόν του ορθογωνίου κάτω από τη γραμμή της ισχύος."}
];
function stgQsE(k,d,rnd){
  rnd=rnd||Math.random;const tr=v=>String(Math.round(v*10)/10).replace(".",",");
  const mk=(q,ok,bad,x,fmt)=>{const f=fmt||(v=>tr(v));const seen=new Set([f(ok)]),o=[{t:f(ok),ok:1}];let g=0;bad.forEach(v=>{let t=f(v);while(seen.has(t)&&g++<20){v=v*1.37+.3;t=f(v)}if(!seen.has(t)){seen.add(t);o.push({t})}});o.sort(()=>rnd()-.5);return{q,o,x}};
  const tx=(q,okT,bad,x)=>{const o=[{t:okT,ok:1}].concat(bad.map(t=>({t})));o.sort(()=>rnd()-.5);return{q,o,x}};
  const J=v=>String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g," ")+" J",W=v=>String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g," ")+" W";
  if(k===0){
    return[mk("Το καρότσι των 100 kg τρέχει με 20 m/s. Πόση είναι η κινητική του ενέργεια;",20000,[40000,2000,4000],"K = ½·m·u² = ½ · 100 · 20² = 20 000 J.",J),
      mk("Το ίδιο καρότσι τρέχει με 10 m/s. Πόση είναι η κινητική του ενέργεια;",5000,[1000,10000,500],"K = ½ · 100 · 10² = 5000 J.",J),
      tx("Όταν η ταχύτητα διπλασιάζεται (10 → 20 m/s), η κινητική ενέργεια γίνεται…","Τετραπλάσια",["Διπλάσια","Οκταπλάσια","Ίδια"],"K = ½·m·u²: το u υψώνεται στο τετράγωνο, άρα διπλή ταχύτητα δίνει τετραπλή ενέργεια (5000 → 20 000 J).")]}
  if(k===1){
    return[mk("Στα μισά της καθόδου (h = 2,5 m) το βαγονέτο έχει U = 2500 J. Πόση είναι η K του εκεί;",2500,[5000,0,7500],"K + U = 5000 J σταθερό, άρα K = 5000 − 2500 = 2500 J.",J),
      mk("Στο κάτω σημείο (h = 0) η δυναμική ενέργεια U είναι 0. Πόση είναι η κινητική ενέργεια του βαγονέτου;",5000,[0,2500,10000],"Όλη η ενέργεια έγινε κινητική: K = 5000 J, δηλαδή ½·100·u² = 5000, άρα u = 10 m/s.",J),
      mk("Στην κορυφή το βαγονέτο ξεκινά από ηρεμία από ύψος 5 m (g = 10 m/s²). Με πόση ταχύτητα φτάνει κάτω;",10,[5,25,50],"u = √(2·g·h) = √(2·10·5) = 10 m/s. Στο πείραμά σου: "+tr(d.ub)+" m/s.",v=>tr(v)+" m/s")]}
  if(k===2){
    const P1=d.r[0].P/1000,P2=d.r[1].P/1000;
    return[mk("Ο γερανός σηκώνει κιβώτιο 100 kg κατά 10 m σε 5 s (g = 10 m/s²). Πόση είναι η ισχύς του;",2000,[1000,500,10000],"W = m·g·h = 100·10·10 = 10 000 J και P = W / t = 10 000 / 5 = 2000 W. Στο πείραμά σου: "+tr(P2)+" kW.",W),
      mk("Το ίδιο κιβώτιο ανεβαίνει σε 10 s. Πόση είναι τώρα η ισχύς;",1000,[2000,500,100000],"P = W / t = 10 000 / 10 = 1000 W. Στο πείραμά σου: "+tr(P1)+" kW.",W),
      tx("Ίδιο έργο σε λιγότερο χρόνο σημαίνει…","Μεγαλύτερη ισχύ",["Μικρότερη ισχύ","Ίδια ισχύ","Μεγαλύτερο έργο"],"P = W / t: με ίδιο W, όσο μικραίνει το t τόσο μεγαλώνει η ισχύς. Το έργο (10 000 J) έμεινε το ίδιο.")]}
  const Wk=d.P*d.T;
  return[mk("Η μηχανή έχει ισχύ "+d.P+" W και δουλεύει "+d.T+" s. Πόσο έργο παράγει;",Wk,[d.P/d.T,d.P+d.T,Wk*2],"W = P·t = "+d.P+" · "+d.T+" = "+J(Wk)+".",J),
    mk("Αν η μηχανή δούλευε τον μισό χρόνο ("+tr(d.T/2)+" s) με την ίδια ισχύ, πόσο έργο θα παρήγαγε;",Wk/2,[Wk,Wk*2,Wk/4],"W = P·t = "+d.P+" · "+tr(d.T/2)+" = "+J(Wk/2)+". Μισός χρόνος, μισό έργο.",J),
    mk("Ποια ισχύς θα παρήγαγε το ίδιο έργο ("+J(Wk)+") σε μισό χρόνο ("+tr(d.T/2)+" s);",d.P*2,[d.P,d.P/2,d.P*4],"P = W / t = "+J(Wk)+" / "+tr(d.T/2)+" s = "+W(d.P*2)+". Μισός χρόνος, διπλάσια ισχύς.",W)]
}

/* ============ ΔΙΑΣΤΗΜΙΚΟΣ ΣΤΑΘΜΟΣ (dyn1): 2ος νόμος Νεύτωνα, βαρύτητα, ισορροπία δυνάμεων ============ */
const STG_DEF1=[
 {n:"Ίδια ώθηση, διπλό φορτίο",guide:"nwt",gres:"nwt",
  say:"«Η επιτάχυνση είναι ανάλογη της συνισταμένης δύναμης και αντιστρόφως ανάλογη της μάζας: α = ΣF / m.»",
  task:"Οδήγησε το όχημα του σταθμού 5 s με πλήρες γκάζι, άδειο. Μετά φόρτωσέ το με το διπλάσιο φορτίο και ξαναδοκίμασε.",
  pq:{q:"με την ίδια ώθηση και διπλάσια μάζα, πώς αλλάζει η επιτάχυνση (κλίση του u–t);",o:[["p2","Διπλάσια"],["p1","Ίδια"],["p05","Μισή",1]]},
  res:"Η κλίση είναι η επιτάχυνση α = ΣF / m. Με την ίδια ώθηση (2000 N), διπλάσια μάζα δίνει μισή επιτάχυνση: 2 → 1 m/s²."},
 {n:"Πτώση στη Σελήνη",guide:"apo",gres:"apo",
  say:"«Στη Σελήνη η επιτάχυνση βαρύτητας είναι περίπου 1,6 m/s², δηλαδή το 1/6 της γήινης (9,8 m/s²).»",
  task:"Άφησε το όχημα να κατέβει την ίδια ράμπα πτώσης δύο φορές: πρώτα με βαρύτητα Γης, μετά με βαρύτητα Σελήνης. Κράτα το γκάζι πατημένο 5 s σε καθεμία.",
  pq:{q:"στη Σελήνη, πώς θα φαίνεται το u–t της πτώσης σε σχέση με τη Γη;",o:[["g1","Ίδιο με τη Γη"],["g05","Πιο ήπιο",1],["g2","Πιο απότομο"]]},
  res:"Η κλίση της πτώσης είναι το g. Στη Σελήνη είναι 1,6 m/s², περίπου το 1/6 της Γης, άρα η ταχύτητα αυξάνεται πολύ πιο αργά: στα 5 s 49 m/s στη Γη και μόλις 8 m/s στη Σελήνη."},
 {n:"Σταθερή ταχύτητα με αντίσταση",guide:"nwt",gres:"nwt",
  say:"«Όταν οι δυνάμεις ισορροπούν (ΣF = 0), η ταχύτητα δεν αλλάζει: το σώμα μένει ακίνητο ή κινείται ευθύγραμμα και ομαλά.»",
  task:"Μπαίνεις σε περιοχή με αστρική σκόνη (αντίσταση 2 kN) με 15 m/s. Ρύθμισε την ώθηση του κινητήρα (− και +) ώστε η ταχύτητα να μένει σταθερή για 4 s.",
  pq:{q:"για να μένει σταθερή η ταχύτητα, πώς είναι η δύναμη του κινητήρα σε σχέση με την αντίσταση;",o:[["e1","Μεγαλύτερη από την αντίσταση"],["e2","Ίση με την αντίσταση",1],["e3","Μηδέν"]]},
  res:"Σταθερή ταχύτητα δεν σημαίνει «καμία δύναμη». Σημαίνει συνισταμένη μηδέν: ο κινητήρας εξισώνεται με την αντίσταση, ΣF = 0."},
 {n:"Ο Κυβερνήτης",boss:1,guide:"kyb",gres:"kyb",
  say:"«Η μάζα και η συνισταμένη δύναμη καθορίζουν πόσο γρήγορα αλλάζει η ταχύτητα: α = ΣF / m.»",
  task:"",pq:null,
  res:"Από τον 2ο νόμο του Νεύτωνα α = ΣF / m. Για να αλλάξει η ταχύτητα κατά Δu χρειάζεται χρόνος t = Δu / α, και στο u–t η κλίση της ευθείας είναι ακριβώς η επιτάχυνση."}
];
function stgQs1(k,d,rnd){
  rnd=rnd||Math.random;const tr=v=>String(Math.round(v*10)/10).replace(".",",");
  const mk=(q,ok,bad,x,fmt)=>{const f=fmt||(v=>tr(v)+" m/s");const seen=new Set([f(ok)]),o=[{t:f(ok),ok:1}];let g=0;bad.forEach(v=>{let t=f(v);while(seen.has(t)&&g++<20){v=v*1.37+.3;t=f(v)}if(!seen.has(t)){seen.add(t);o.push({t})}});o.sort(()=>rnd()-.5);return{q,o,x}};
  const tx=(q,okT,bad,x)=>{const o=[{t:okT,ok:1}].concat(bad.map(t=>({t})));o.sort(()=>rnd()-.5);return{q,o,x}};
  const a2=v=>tr(v)+" m/s²",kN=v=>tr(v)+" kN",sec=v=>tr(v)+" s";
  if(k===0){
    return[mk("Το άδειο όχημα (m = 1000 kg) δέχεται συνισταμένη 2000 N. Πόση είναι η επιτάχυνσή του;",2,[.5,20,2000],"α = ΣF / m = 2000 / 1000 = 2 m/s². Στο πείραμά σου: "+tr(d.r[0].u5)+" m/s σε 5 s, δηλαδή α ≈ "+tr(d.r[0].u5/5)+" m/s².",a2),
      mk("Φόρτωσες το όχημα (m = 2000 kg) και η ώθηση έμεινε 2000 N. Πόση έγινε η επιτάχυνση;",1,[2,4,.5],"α = ΣF / m = 2000 / 2000 = 1 m/s². Στο πείραμά σου το φορτωμένο έφτασε "+tr(d.r[1].u5)+" m/s στα 5 s.",a2),
      tx("Με την ίδια ώθηση και διπλάσια μάζα, η επιτάχυνση γίνεται…","Μισή",["Διπλάσια","Ίδια","Τετραπλάσια"],"α = ΣF / m: διπλασιάζεται ο παρονομαστής, άρα η α υποδιπλασιάζεται (2 → 1 m/s²).")]}
  if(k===1){
    return[mk("Αφήνεις ένα σώμα να πέσει στη Σελήνη (g = 1,6 m/s²). Πόση ταχύτητα έχει μετά από 5 s;",8,[49,3.2,.3],"u = g·t = 1,6 · 5 = 8 m/s. Στο πείραμά σου: "+tr(d.r[1].u5)+" m/s.",v=>tr(v)+" m/s"),
      mk("Στη Γη (g = 9,8 m/s²) το σώμα πέφτει 3 s. Πόση ταχύτητα αποκτά;",29.4,[4.8,9.8,49],"u = g·t = 9,8 · 3 = 29,4 m/s.",v=>tr(v)+" m/s"),
      tx("Τι δείχνει η κλίση του u–t στην ελεύθερη πτώση;","Την επιτάχυνση της βαρύτητας g",["Τη μάζα του σώματος","Την απόσταση που έπεσε","Το βάρος του σώματος"],"Η κλίση είναι Δu/Δt, δηλαδή η επιτάχυνση. Στην ελεύθερη πτώση αυτή είναι το g του πλανήτη: "+tr(d.r[0].u5/5)+" m/s² στη Γη και "+tr(d.r[1].u5/5)+" m/s² στη Σελήνη.")]}
  if(k===2){
    return[mk("Κρατάς σταθερά τα 15 m/s και η αντίσταση της σκόνης είναι 2 kN. Πόση δύναμη δίνει ο κινητήρας;",2,[0,1,4],"Σταθερή ταχύτητα ⇒ ΣF = 0 ⇒ κινητήρας = αντίσταση = 2 kN.",kN),
      mk("Αν η αντίσταση ήταν 3 kN, ποια ώθηση κινητήρα θα κρατούσε σταθερή ταχύτητα;",3,[0,1.5,6],"Πάλι ΣF = 0: ο κινητήρας πρέπει να ισούται με την αντίσταση, 3 kN.",kN),
      tx("Το όχημα κινείται με σταθερή ταχύτητα. Η συνισταμένη δύναμη είναι…","Μηδέν",["Ίση με τη δύναμη του κινητήρα","Μεγαλύτερη από την αντίσταση","Αρνητική"],"Σταθερή ταχύτητα σημαίνει α = 0, άρα ΣF = m·α = 0. Οι δυνάμεις ισορροπούν.")]}
  const a=d.F/d.m,t=d.du/a;
  return[mk("Ο σταθμός έχει μάζα "+d.m+" kg και η συνισταμένη των κινητήρων είναι "+d.F+" N. Πόση είναι η επιτάχυνσή του;",a,[d.F*d.m,d.m/d.F,a*2],"α = ΣF / m = "+d.F+" / "+d.m+" = "+tr(a)+" m/s².",v=>String(Math.round(v*100)/100).replace(".",",")+" m/s²"),
    mk("Με α = "+String(Math.round(a*100)/100).replace(".",",")+" m/s², σε πόσο χρόνο ανεβαίνει η ταχύτητα κατά "+d.du+" m/s;",t,[t/2,t*2,d.du*a],"t = Δu / α = "+d.du+" / "+String(Math.round(a*100)/100).replace(".",",")+" = "+tr(t)+" s. Στο πείραμά σου: "+tr(d.t)+" s.",sec),
    mk("Αν η συνισταμένη δύναμη διπλασιαζόταν ("+(2*d.F)+" N), σε πόσο χρόνο θα έφτανες την ίδια ταχύτητα;",t/2,[t,t*2,t/4],"Διπλάσια ΣF ⇒ διπλάσια α ⇒ μισός χρόνος: "+tr(t)+" / 2 = "+tr(t/2)+" s.",sec)]
}

/* ============ ΛΙΜΑΝΙ ΔΥΝΑΜΕΩΝ (dyn2): τριβή, σύνθεση δυνάμεων, κεκλιμένο, 2ος νόμος ============ */
const STG_DEF2=[
 {n:"Φρένο στη βροχή",guide:"mar",gres:"mar",
  say:"«Η τριβή ολίσθησης είναι T = μ·N. Στο βρεγμένο και στο λάδι ο συντελεστής μ είναι πολύ μικρότερος απ' ό,τι στη στεγνή άσφαλτο.»",
  task:"Φρέναρε πλήρως από τουλάχιστον 20 m/s (72 km/h) τρεις φορές: σε στεγνή άσφαλτο, σε βρεγμένη και σε λάδι.",
  pq:{q:"σε ποια επιφάνεια θα φαίνεται η πιο απότομη πτώση της ταχύτητας (u–t);",o:[["dn","Στεγνή άσφαλτος",1],["mid","Βρεγμένη"],["slow","Λάδι"]]},
  res:"Η κλίση κάθε γραμμής στο u–t είναι η επιβράδυνση α = μ·g. Στη στεγνή άσφαλτο α ≈ 6 m/s², στη βρεγμένη ≈ 3 m/s² και στο λάδι ≈ 1 m/s². Όσο μικρότερο το μ, τόσο πιο ήπια η κλίση και τόσο μεγαλύτερη η απόσταση σταματήματος."},
 {n:"Δύο ρυμουλκά",guide:"syn",gres:"syn",
  say:"«Δύο δυνάμεις στο ίδιο σώμα αντικαθίστανται από τη συνισταμένη τους. Αν είναι κάθετες: F = √(F₁² + F₂²).»",
  task:"Το ρυμουλκό 1 τραβά το πλοίο ανατολικά με 3 kN. Στρέψε το ρυμουλκό 2 (4 kN) στις γωνίες 0°, 90° και 180° και πάτα «Τράβα» σε καθεμία.",
  pq:{q:"όταν το ρυμουλκό 2 τραβά κάθετα (βόρεια), πόση θα είναι η συνολική δύναμη στο πλοίο;",o:[["t7","7 kN"],["t5","5 kN",1],["t1","1 kN"]]},
  res:"Η συνισταμένη είναι η διαγώνιος του παραλληλογράμμου των δύο δυνάμεων. Προς την ίδια κατεύθυνση προστίθενται (7 kN), προς αντίθετες αφαιρούνται (1 kN), και όταν είναι κάθετες F = √(3² + 4²) = 5 kN."},
 {n:"Ράμπα φόρτωσης",guide:"ste",gres:"ste",
  say:"«Σε κεκλιμένο επίπεδο μόνο η συνιστώσα του βάρους κατά μήκος της ράμπας, w·ημφ, τραβά το σώμα προς τα κάτω.»",
  task:"Ανέβα με σταθερή ταχύτητα 10 m/s πρώτα σε ράμπα 10° και μετά σε 20°. Ρύθμισε την ώθηση του κινητήρα (− και +) ώστε η ταχύτητα να μένει σταθερή για 4 s.",
  pq:{q:"στην πιο απότομη ράμπα, πόση ώθηση κινητήρα χρειάζεσαι για την ίδια ταχύτητα;",o:[["r1","Λιγότερη"],["r2","Ίδια"],["r3","Περισσότερη",1]]},
  res:"Για σταθερή ταχύτητα (ΣF = 0, χωρίς τριβή) η ώθηση ισούται με τη συνιστώσα του βάρους: F = w·ημφ = m·g·ημφ. Με m = 1000 kg και g = 10 m/s²: στις 10° περίπου 1,7 kN, στις 20° περίπου 3,4 kN. Όσο πιο απότομη η ράμπα, τόσο μεγαλύτερη η ώθηση."},
 {n:"Ο Αρχιμηχανικός",boss:1,guide:"apx",gres:"apx",
  say:"«Η συνισταμένη δύναμη είναι αυτή που αλλάζει την κίνηση: ΣF = m·α.»",
  task:"",pq:null,
  res:"Η συνισταμένη στο κιβώτιο είναι ΣF = F − T (η τριβή αντιτίθεται στην κίνηση). Από τον 2ο νόμο του Νεύτωνα α = ΣF / m, και στο u–t η κλίση της ευθείας είναι ακριβώς αυτή η επιτάχυνση."}
];
function stgQs2(k,d,rnd){
  rnd=rnd||Math.random;const tr=v=>String(Math.round(v*10)/10).replace(".",",");
  const mk=(q,ok,bad,x,fmt)=>{const f=fmt||(v=>tr(v)+" m/s");const seen=new Set([f(ok)]),o=[{t:f(ok),ok:1}];let g=0;bad.forEach(v=>{let t=f(v);while(seen.has(t)&&g++<20){v=v*1.37+.3;t=f(v)}if(!seen.has(t)){seen.add(t);o.push({t})}});o.sort(()=>rnd()-.5);return{q,o,x}};
  const tx=(q,okT,bad,x)=>{const o=[{t:okT,ok:1}].concat(bad.map(t=>({t})));o.sort(()=>rnd()-.5);return{q,o,x}};
  const a2=v=>tr(v)+" m/s²",kN=v=>tr(v)+" kN",N=v=>Math.round(v)+" N";
  if(k===0){const r=d.r,a1=r[0].u0/r[0].t,u3=r[2].u0,t3=r[2].t,s3=.5*u3*t3,R=Math.max(2,Math.round((r[0].u0/r[0].t)/(r[2].u0/r[2].t)));
    return[mk("Στη στεγνή άσφαλτο έπεσες από "+tr(r[0].u0)+" m/s στο 0 σε "+tr(r[0].t)+" s. Πόση ήταν η επιβράδυνση |α|;",a1,[r[0].u0*r[0].t,r[0].t/r[0].u0,a1*2],"|α| = Δu/Δt = "+tr(r[0].u0)+" / "+tr(r[0].t)+" = "+tr(a1)+" m/s²",a2),
      mk("Στο λάδι ξεκίνησες το φρενάρισμα από "+tr(u3)+" m/s και σταμάτησες σε "+tr(t3)+" s. Πόση απόσταση χρειάστηκες;",s3,[u3*t3,s3/2,u3/t3],"Εμβαδόν τριγώνου στο u–t: s = ½·u₀·t = ½ · "+tr(u3)+" · "+tr(t3)+" = "+tr(s3)+" m",v=>tr(v)+" m"),
      mk("Πόσες φορές μεγαλύτερη ήταν η επιβράδυνση στη στεγνή άσφαλτο από ό,τι στο λάδι;",R,[R*2,Math.max(1,R-3),R+4],"Η α = μ·g είναι ανάλογη του μ. Στη στεγνή η κλίση ήταν περίπου "+R+" φορές πιο απότομη.",v=>Math.round(v)+" φορές")]}
  if(k===1){
    return[mk("Τα δύο ρυμουλκά τραβούν προς την ίδια κατεύθυνση με 3 kN και 4 kN. Πόση είναι η συνολική δύναμη;",7,[5,1,12],"Ίδια κατεύθυνση: F = F₁ + F₂ = 3 + 4 = 7 kN.",kN),
      mk("Τα ρυμουλκά τραβούν κάθετα, με 3 kN και 4 kN. Πόση είναι η συνισταμένη;",5,[7,1,3.5],"F = √(F₁² + F₂²) = √(3² + 4²) = √25 = 5 kN.",kN),
      mk("Το πλοίο έχει μάζα 5000 kg και η συνισταμένη των κάθετων δυνάμεων είναι 5 kN. Πόση είναι η επιτάχυνσή του;",1,[5,.5,25],"α = ΣF / m = 5000 / 5000 = 1 m/s².",a2)]}
  if(k===2){
    return[mk("Αυτοκίνητο 1000 kg ανεβαίνει ράμπα 30° (ημ30° = 0,5) με σταθερή ταχύτητα, χωρίς τριβή. Πόση ώθηση χρειάζεται; (g = 10 m/s²)",5000,[10000,500,8660],"F = m·g·ημφ = 1000 · 10 · 0,5 = 5000 N.",N),
      mk("Ράμπα 10° (ημ10° ≈ 0,17), αυτοκίνητο 1000 kg, g = 10 m/s². Πόση ώθηση χρειάζεται για σταθερή ταχύτητα;",1.7,[17,.17,8.5],"F = m·g·ημφ = 1000 · 10 · 0,17 ≈ 1700 N = 1,7 kN. Το ίδιο βρήκες και στο πείραμά σου (≈ "+tr(d.f[0])+" kN).",kN),
      tx("Αν η ράμπα γίνει πιο απότομη, η συνιστώσα w·ημφ του βάρους κατά μήκος της…","Μεγαλώνει, άρα χρειάζεται μεγαλύτερη ώθηση",["Μικραίνει, άρα χρειάζεται μικρότερη ώθηση","Μένει ίδια","Μηδενίζεται"],"Το ημφ αυξάνεται με τη γωνία: στις 20° χρειάστηκες περίπου "+tr(d.f[1])+" kN, περισσότερο από τις 10°.")]}
  const sF=d.F-d.T,a=sF/d.m,a2T=(d.F-2*d.T)/d.m;
  return[mk("Το κιβώτιο τραβιέται με F = "+d.F+" N και η τριβή είναι T = "+d.T+" N. Πόση είναι η συνισταμένη δύναμη;",sF,[d.F+d.T,d.F,d.T],"ΣF = F − T = "+d.F+" − "+d.T+" = "+sF+" N.",N),
    mk("Η μάζα του κιβωτίου είναι "+d.m+" kg. Πόση είναι η επιτάχυνσή του;",a,[d.F/d.m,sF*d.m/1000,a*2],"α = ΣF / m = "+sF+" / "+d.m+" = "+tr(a)+" m/s². Τόση ήταν και η κλίση του u–t.",a2),
    mk("Αν η τριβή διπλασιαζόταν (T = "+(2*d.T)+" N), πόση θα ήταν η επιτάχυνση;",a2T,[a,a2T*2,(d.F+2*d.T)/d.m],"ΣF = "+d.F+" − "+(2*d.T)+" = "+(d.F-2*d.T)+" N, άρα α = "+(d.F-2*d.T)+" / "+d.m+" = "+tr(a2T)+" m/s².",a2)]
}
const Core={mkShort,mkCliff,makeTrack,newState,step,autoInput,carPerf,apLap,N,W,STG_DEF,STG_DEF2,STG_DEF1,STG_DEFE,stgQs,stgQs2,stgQs1,stgQsE};
if(typeof module!=="undefined")module.exports=Core;
if(typeof window==="undefined"||typeof document==="undefined")return;
window.RIDE_CORE=Core;

/* ============ ΚΟΣΜΟΣ (γεωμετρία) ============ */
/* v217c: εμπόδια στον δρόμο: κύκλοι σύγκρουσης + ομάδες για τη γεωμετρία */
const BH=2.4,JH=2.6,smt=t=>t*t*(3-2*t);
function mkCliff(T){
  const{curv,pts,nrm,wallL,wallR,tun}=T;let best=null;
  for(let a=60;a<N-100;a+=4){const b=a+72;if(a<tun[1]+(T.dip?68:24)&&b>tun[0]-(T.dip?68:24))continue;if(T.zs&&T.zs.some(z=>b>=z.a-14&&a<=z.b+14))continue;
    let sum=0,mx=0;for(let i=a;i<=b;i++){sum+=curv[i];mx=Math.max(mx,Math.abs(curv[i]))}
    if(mx>.02)continue;const sc=Math.abs(sum);if(!best||sc>best.sc)best={a,b,sc,side:sum>0?-1:1}}
  if(!best)return;const{a,b,side}=best;
  for(let i=a-6;i<=b+6;i++){const j=(i+N)%N;(side<0?wallL:wallR)[j]=0}
  T.cliff={a,b,side};const cs=[];
  for(let i=a-8;i<=b+8;i+=4){const j=(i+N)%N;[20,62].forEach(dd=>cs.push([pts[j][0]+nrm[j][0]*side*(W+dd),pts[j][1]+nrm[j][1]*side*(W+dd)]))}
  T.cliffX=(x,z)=>cs.some(c=>(c[0]-x)*(c[0]-x)+(c[1]-z)*(c[1]-z)<26*26)}
function mkShort(T,R){
  R=R||Math.random;const{pts,nrm,wallL,wallR,tun}=T,found=[];
  for(let a=56;a<N-130;a+=4)for(let len=48;len<=132;len+=12){const b=a+len;if(b>N-70)break;
    if(a<tun[1]+(T.dip?68:24)&&b>tun[0]-(T.dip?68:24))continue;if(T.zs&&T.zs.some(z=>b>=z.a-14&&a<=z.b+14))continue;if(T.cliff&&b>=T.cliff.a-14&&a<=T.cliff.b+14)continue;
    let arc=0;for(let i=a;i<b;i++)arc+=Math.hypot(pts[i+1][0]-pts[i][0],pts[i+1][1]-pts[i][1]);
    const mi=a+(len>>1),Pa=pts[a],Pb=pts[b],cx=(Pa[0]+Pb[0])/2-pts[mi][0],cz=(Pa[1]+Pb[1])/2-pts[mi][1],sd=(cx*nrm[mi][0]+cz*nrm[mi][1])>0?1:-1,
      x0=Pa[0]+nrm[a][0]*sd*(W+.3),z0=Pa[1]+nrm[a][1]*sd*(W+.3),x1=Pb[0]+nrm[b][0]*sd*(W+.3),z1=Pb[1]+nrm[b][1]*sd*(W+.3),dx=x1-x0,dz=z1-z0,ch=Math.hypot(dx,dz),gain=arc-ch;
    if(gain<22||ch<40||ch>230)continue;
    /* η ευθεία να μην κόβει τον δρόμο πουθενά ενδιάμεσα */
    let ok=true;for(let k=2;k<=18&&ok;k++){const x=x0+dx*k/20,z=z0+dz*k/20,m=Math.min(1,Math.min(k,20-k)/5),need=W+4+6*m;
      for(let i=0;i<N;i+=3){if(Math.hypot(pts[i][0]-x,pts[i][1]-z)<(i>a-10&&i<b+10?W+1+4*m:need)){ok=false;break}}}
    if(ok)found.push({a,b,side:sd,x0,z0,x1,z1,gain,ch})}
  if(!found.length)return;
  const mx=Math.max(...found.map(f=>f.ch)),big=found.filter(f=>f.ch>=mx*.6),best=big[Math.floor(R()*big.length)];
  for(let i=best.a-4;i<=best.b+4;i++){const j=(i+N)%N;(best.side<0?wallL:wallR)[j]=0}
  best.w=5.4;T.sc=best;const dx=best.x1-best.x0,dz=best.z1-best.z0,L2=dx*dx+dz*dz||1;
  T.scD=(x,z)=>{let t=((x-best.x0)*dx+(z-best.z0)*dz)/L2;t=t<0?0:t>1?1:t;return Math.hypot(x-best.x0-dx*t,z-best.z0-dz*t)};
  T.scX=(x,z)=>T.scD(x,z)<13}
function zoneInit(T,sd,off){T.zs=[];T.jz=null;T.wb=null;T.inZ=(i,m)=>{m=m||0;return T.zs.some(z=>i>=z.a-m&&i<=z.b+m)};T.gap=()=>false;T.hy=()=>0;
  if(off||(T.env|0)===3)return;
  const R=rnd((Math.imul(sd|0,0x85EBCA6B)^0x1B873593)>>>0),{curv,tun}=T;
  const straight=(a,b)=>{for(let i=a;i<=b;i++){if(Math.abs(curv[i])>.007||(i>=tun[0]-(T.dip?60:14)&&i<=tun[1]+(T.dip?60:14)))return false}return true};
  const pick=len=>{for(let t=0;t<300;t++){const a=Math.floor(70+R()*(N-140-len));if(straight(a,a+len)&&T.zs.every(z=>a>z.b+30||a+len<z.a-30))return a}return null};
  const jb=R()<.5;
  const w0=jb?null:pick(60),j0=pick(34),w1=jb&&j0!=null?pick(60):null,wa=w0!=null?w0:w1;
  if(wa!=null){T.wb=wa+30;T.zs.push({a:wa,b:wa+60})}
  if(j0!=null&&(wa==null||j0>wa+90||j0+34<wa-30)){T.jz=j0+4;T.zs.push({a:j0,b:j0+34})}
  T.hy=i=>{i=((i%N)+N)%N;let h=0;if(T.jz!=null){const u=i-T.jz;if(u>=0&&u<=8)h=JH*u/8}if(T.wb!=null){const u=Math.abs(i-T.wb);h=u<=9?BH:u<27?BH*smt(1-(u-9)/18):h}return h};
  T.gap=i=>T.jz!=null&&i>T.jz+8.3&&i<T.jz+15.7}
function genObs(T,sd){const R=rnd((Math.imul(sd|0,2246822519)^0x9E3779B9)>>>0),{pts,tan,nrm,curv,tun}=T,gr=[],ci=[];
  const bad=i=>(i>=tun[0]-(T.dip?56:18)&&i<=tun[1]+(T.dip?56:18))||(T.inZ&&T.inZ(i,16)),E=T.env|0,kinds=E===2?["cone","barrel","tyres","crate","jersey","drift","crate"]:E===1?["cone","barrel","tyres","crate","rock","rock","crate"]:E>=3?["cone","barrel","crate","jersey","barrel","jersey","tyres"]:["cone","barrel","tyres","crate","rock","jersey","tyres"],RR={cone:1.55,barrel:1.2,tyres:1.25,crate:1.0,rock:1.25,drift:1.6,jersey:1,car:1};
  let i=96+Math.floor(R()*22),prev=0,g=0;
  while(i<N-90&&gr.length<(T.hard?24:13)){if(bad(i)||Math.abs(curv[i])>(T.hard?.04:.02)){i+=5;continue}
    const kind=kinds[Math.floor(R()*kinds.length)];let lat=(R()*2-1)*(W-2.7);if(prev*lat>0&&R()<.75)lat=-lat*(.55+R()*.45);prev=lat;
    const P=pts[i],Nr=nrm[i],Tn=tan[i],x=P[0]+Nr[0]*lat,z=P[1]+Nr[1]*lat;gr.push({kind,i,lat,x,z,tx:Tn[0],tz:Tn[1],nx:Nr[0],nz:Nr[1]});
    if(kind==="car")[-1.35,0,1.35].forEach(o=>ci.push({x:x+Tn[0]*o,z:z+Tn[1]*o,r:1,i,g}));
    else if(kind==="jersey")[-1.15,1.15].forEach(o=>ci.push({x:x+Nr[0]*o,z:z+Nr[1]*o,r:.95,i,g}));
    else ci.push({x,z,r:RR[kind],i,g});
    g++;i+=Math.floor(T.hard?22+R()*18:46+R()*34)}
  T.og=gr;T.obs=ci;
  /* ζόρικη: πάγος ή λάδια στον δρόμο */
  T.ice=null;if(T.hard){T.ice=[];let j=120;while(j<N-80&&T.ice.length<9){if(bad(j)||gr.some(o=>Math.abs(o.i-j)<9)){j+=5;continue}const lat=(R()*2-1)*(W-3.5);T.ice.push({i:j,x:pts[j][0]+nrm[j][0]*lat,z:pts[j][1]+nrm[j][1]*lat,r:4.2});j+=Math.floor(48+R()*30)}}}
const ENVD=[{id:0,n:"🌲 δάσος",ga:[.1,.28,.07],gb:[.3,.5,.14],fog:[.74,.86,.97],skt:[.2,.43,.86],sun:[1,.85,.55]},
 {id:1,n:"🏜️ έρημος",ga:[.72,.54,.3],gb:[.92,.76,.48],fog:[.96,.85,.66],skt:[.36,.55,.82],sun:[1,.9,.6]},
 {id:2,n:"❄️ χιόνι",ga:[.78,.84,.92],gb:[.97,.98,1],fog:[.85,.9,.96],skt:[.44,.6,.84],sun:[1,.95,.85]},
 {id:3,n:"🏙️ πόλη",ga:[.24,.26,.3],gb:[.4,.42,.47],fog:[.7,.76,.85],skt:[.24,.42,.8],sun:[1,.88,.6]}];
const HOLC={};
function holMesh(k){if(HOLC[k])return HOLC[k];const K=window.HOL,m=K.m[k],bin=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a.buffer},P=new Int16Array(bin(m.p)),I=new Uint16Array(bin(m.i)),C=new Uint8Array(bin(m.c)),v=[],n=[],c=[],gl=[],id=[],H=new Map(),q=1/m.s;
  for(let t=0;t<C.length;t++){const p=[0,1,2].map(j=>{const o=I[t*3+j]*3;return[P[o]*q,P[o+1]*q,P[o+2]*q]}),ux=p[1][0]-p[0][0],uy=p[1][1]-p[0][1],uz=p[1][2]-p[0][2],wx=p[2][0]-p[0][0],wy=p[2][1]-p[0][1],wz=p[2][2]-p[0][2];let nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
    const kk=Math.round(nx*20)+","+Math.round(ny*20)+","+Math.round(nz*20)+","+C[t];for(let j=0;j<3;j++){const key=I[t*3+j]+"|"+kk;let x=H.get(key);if(x===undefined){x=c.length;H.set(key,x);v.push(p[j]);n.push([nx,ny,nz]);c.push(C[t]?K.pal[C[t]-1].map(e=>e/255):[1,.84,.42]);gl.push(C[t]?20:4)}id.push(x)}}
  return HOLC[k]={v,n,c,gl,id,d:m.d}}
function holAdd(g,k,x,y,z,fx,fz,sc){const m=holMesh(k),o=g.p.length/3,rx=fz,rz=-fx;for(let i=0;i<m.v.length;i++){const p=m.v[i],n=m.n[i];g.v([x+(rx*p[0]+fx*p[2])*sc,y+p[1]*sc,z+(rz*p[0]+fz*p[2])*sc],[rx*n[0]+fx*n[2],n[1],rz*n[0]+fz*n[2]],m.c[i],m.gl[i],[0,0])}for(let i=0;i<m.id.length;i++)g.i.push(o+m.id[i])}
/* χειμερινή πίστα: θέσεις για χωριό, τελεφερίκ και παγωμένη λίμνη */
function snowPlan(T){if(T.stg)return null;if(T.snow!==undefined)return T.snow;const{pts,nrm,tan,curv,tun}=T;
  const dT=(x,z)=>{let m=1e18;for(let i=0;i<N;i+=2){const dx=pts[i][0]-x,dz=pts[i][1]-z,q=dx*dx+dz*dz;if(q<m)m=q}return Math.sqrt(m)};
  const free=i=>!(i<0||i>=N||(i>=tun[0]-20&&i<=tun[1]+20)||(T.inZ&&T.inZ(i,14))||(T.bridge!=null&&Math.abs(i-T.bridge)<30));
  const used=[],far=i=>used.every(u=>Math.abs(u-i)>70&&Math.abs(u-i)<N-70);
  const find=(a0,ok)=>{for(let e=0;e<260;e++){const i=a0+(e%2?1:-1)*(e>>1);if(free(i)&&far(i)){const r=ok(i);if(r){used.push(i);return r}}}return null};
  const at=(i,sd,l)=>{const j=((i%N)+N)%N;return{x:pts[j][0]+nrm[j][0]*sd*l,z:pts[j][1]+nrm[j][1]*sd*l,fx:-nrm[j][0]*sd,fz:-nrm[j][1]*sd,tx:tan[j][0],tz:tan[j][1],i:j}};
  const P={vil:[],lake:null,lift:null,dT,at};
  const step=Math.max(3,Math.ceil(11/T.SP));
  const village=a0=>find(a0,i=>{for(const sd of[1,-1]){const H=[-1,0,1].map(k=>at(i+k*step,sd,W+11));if(H.every((h,k)=>free(i+(k-1)*step)&&dT(h.x,h.z)>W+8.5)&&Math.hypot(H[0].x-H[2].x,H[0].z-H[2].z)>16)return{i,sd,H}}return null});
  const v1=village(112);if(v1)P.vil.push(v1);
  P.lake=find(250,i=>{for(const sd of[1,-1]){const c=at(i,sd,W+24);if(dT(c.x,c.z)>W+19)return{i,sd,x:c.x,z:c.z,r:14}}return null});
  P.lift=find(390,i=>{if(Math.abs(curv[i])>.009)return null;const q=[-1,1].map(sd=>at(i,sd,W+9));return q.every(o=>dT(o.x,o.z)>W+7)?{i}:null});
  const v2=village(540);if(v2)P.vil.push(v2);
  return T.snow=P}
function dipFn(T){const{a,b,R,D,h}=T.dip,L=[];for(let i=a-R;i<=b+R;i++){const j=((i%N)+N)%N;L.push([T.pts[j][0],T.pts[j][1],i])}
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;L.forEach(p=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])});x0-=35;z0-=35;x1+=35;z1+=35;const memo=new Map();
  return(x,z)=>{if(x<x0||x>x1||z<z0||z>z1)return 0;const key=(Math.round(x*2)+9000)*40000+Math.round(z*2)+9000;let v=memo.get(key);if(v!==undefined)return v;
    let bd=1e18,bk=0;for(let k=0;k<L.length;k+=4){const dx=x-L[k][0],dz=z-L[k][1],q=dx*dx+dz*dz;if(q<bd){bd=q;bk=k}}
    for(let k=Math.max(0,bk-3),e=Math.min(L.length-1,bk+3);k<=e;k++){const dx=x-L[k][0],dz=z-L[k][1],q=dx*dx+dz*dz;if(q<bd){bd=q;bk=k}}
    if(bd>34*34)v=0;else{const i=L[bk][2],j=((i%N)+N)%N,u=((x-L[bk][0])*T.tan[j][0]+(z-L[bk][1])*T.tan[j][1])/T.SP;v=h(i+clamp(u,-1,1))}
    memo.set(key,v);return v}}
function buildWorld(T,G){
  if(T.mtn)return buildMountain(T,G);
  const inZ=(i,m)=>T.inZ?T.inZ(i,m):false;
  const{pts,tan,nrm,SP,wallL,wallR,tun}=T,R=rnd((20261206^(T.brake?(Math.random()*4294967295>>>0):(typeof T.seed==="number"?Math.imul(T.seed,2654435761)>>>0:0)))>>>0),parts=[],E=T.env|0,DES=E===1,SNOW=E===2,CITY=E===3||E===4;let g=new G.Geo();
  const push=()=>{if(g.i.length)parts.push({g});g=new G.Geo()},chk=()=>{if(g.p.length/3>56000)push()};
  const SP2=SNOW&&window.HOL&&!T.brake?snowPlan(T):null;
  const AQ=!!T.dip&&!!window.SEA&&!!window.ANI;if(!AQ)T.dip=null;const AHW=W+2.4+22,AHH=20;
  const nearAQ=(x,z,m)=>{for(let i=T.tun[0]-46;i<=T.tun[1]+46;i+=3){const P=T.pts[((i%N)+N)%N];if(Math.hypot(x-P[0],z-P[1])<AHW+m)return true}return false};
  const SX=(x,z)=>{if(AQ&&nearAQ(x,z,4))return true;if(!SP2)return false;if(SP2.lake&&Math.hypot(x-SP2.lake.x,z-SP2.lake.z)<SP2.lake.r+4)return true;if(SP2.vil.some(v=>v.H.some(h=>Math.hypot(x-h.x,z-h.z)<10)))return true;if(SP2.lift){const i=SP2.lift.i,P=pts[i],Tn=tan[i],dx=x-P[0],dz=z-P[1];if(Math.abs(dx*Tn[0]+dz*Tn[1])<6&&Math.hypot(dx,dz)<75)return true}return false};
  const near=i=>!!SP2&&(SP2.vil.some(v=>Math.abs(i-v.i)<18)||(!!SP2.lake&&Math.abs(i-SP2.lake.i)<12));
  const ribbon=(a,b,y,k,colf,uvf,i0,i1)=>{const o=g.p.length/3;for(let i=i0;i<=i1;i++){const j=((i%N)+N)%N,P=pts[j],Nr=nrm[j],c=colf?colf(i):[1,1,1],v=uvf?uvf(i):0;
      g.v([P[0]+Nr[0]*a,y,P[1]+Nr[1]*a],[0,1,0],c,k,[0,v]);g.v([P[0]+Nr[0]*b,y,P[1]+Nr[1]*b],[0,1,0],c,k,[1,v])}
    for(let i=0;i<i1-i0;i++){const q=o+i*2;g.i.push(q,q+1,q+2,q+1,q+3,q+2)}};
  /* οδόστρωμα (δύο κομμάτια για να μην ξεπερνάμε τα 65k) */
  ribbon(-W,W,0,21,null,i=>i*SP,0,N);
  /* κράσπεδα */
  const curb=i=>(T.env|0)===0?(Math.floor(i/3)%2?[.13,.24,.06]:[.15,.27,.07]):(T.env|0)===1?(Math.floor(i/3)%2?[.5,.31,.16]:[.46,.28,.14]):(Math.floor(i/4)%2)?[.95,.95,.95]:[.86,.12,.18];
  ribbon(W,W+1.4,.012,20.3,curb,null,0,N);ribbon(-W-1.4,-W,.012,20.3,curb,null,0,N);
  /* έδαφος */
  {const gq=(x0,z0,x1,z1)=>{if(g.p.length/3>60000)push();const o=g.p.length/3;[[x0,-.06,z0],[x1,-.06,z0],[x1,-.06,z1],[x0,-.06,z1]].forEach(p=>g.v(p,[0,1,0],[0,0,0],22,[0,0]));g.i.push(o,o+2,o+1,o,o+3,o+2)};
    if(!T.dip)gq(-2500,-2500,2500,2500);
    else{const{a,b,R}=T.dip,L=[];for(let i=a-R;i<=b+R;i++)L.push([pts[i%N][0],pts[i%N][1],i]);
      let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;L.forEach(p=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])});x0=Math.floor(x0-36);z0=Math.floor(z0-36);const C=4,nx=Math.ceil((x1+36-x0)/C),nz=Math.ceil((z1+36-z0)/C);x1=x0+nx*C;z1=z0+nz*C;
      gq(-2500,-2500,2500,z0);gq(-2500,z1,2500,2500);gq(-2500,z0,x0,z1);gq(x1,z0,2500,z1);
      for(let r=0;r<nz;r++){let st=-1;for(let c=0;c<=nx;c++){let keep=false;if(c<nx){const x=x0+(c+.5)*C,z=z0+(r+.5)*C;let bd=1e18,bi=0;for(let k=0;k<L.length;k++){const dx=x-L[k][0],dz=z-L[k][1],q=dx*dx+dz*dz;if(q<bd){bd=q;bi=L[k][2]}}const h=(bi>=a&&bi<=b)?30:19,u=(x-pts[bi%N][0])*tan[bi%N][0]+(z-pts[bi%N][1])*tan[bi%N][1];keep=bd>=h*h||(bi===a-R&&u<0)||(bi===b+R&&u>0)}
          if(keep&&st<0)st=c;if(!keep&&st>=0){gq(x0+st*C,z0+r*C,x0+c*C,z0+(r+1)*C);st=-1}}}}}
  push();
  /* προστατευτικά */
  const wall=(side,i0,i1)=>{const o=g.p.length/3,off=side*(W+2.9);let n=0;
    for(let i=i0;i<=i1;i++){const j=((i%N)+N)%N,P=pts[j],Nr=nrm[j],wd=(T.env|0)===0,top=wd?(Math.floor(i/3)%2?[.46,.29,.13]:[.54,.35,.17]):(Math.floor(i/6)%2)?[.95,.95,.95]:[.86,.12,.18];
      g.v([P[0]+Nr[0]*off,0,P[1]+Nr[1]*off],[-Nr[0]*side,0,-Nr[1]*side],wd?[.3,.19,.09]:[.35,.36,.4],20,[0,0]);g.v([P[0]+Nr[0]*off,.55,P[1]+Nr[1]*off],[-Nr[0]*side,0,-Nr[1]*side],top,20,[0,0]);
      g.v([P[0]+Nr[0]*off,.55,P[1]+Nr[1]*off],[-Nr[0]*side,0,-Nr[1]*side],wd?[.6,.4,.2]:[.78,.8,.84],20,[0,0]);g.v([P[0]+Nr[0]*off,1.0,P[1]+Nr[1]*off],[-Nr[0]*side,0,-Nr[1]*side],wd?[.66,.45,.23]:[.8,.82,.86],20,[0,0]);n++}
    for(let i=0;i<n-1;i++){const q=o+i*4;[0,2].forEach(k=>g.i.push(q+k,q+k+1,q+k+4,q+k+1,q+k+5,q+k+4))}};
  [[wallL,-1],[wallR,1]].forEach(([arr,side])=>{let a=-1;for(let i=0;i<=N;i++){const on=i<N&&arr[i]&&!(i>=tun[0]-4&&i<=tun[1]+4)&&!inZ(i,3);if(on&&a<0)a=i;if(!on&&a>=0){if(i-1>a)wall(side,a,i-1);a=-1}}});
  chk();
  /* γκρεμός */
  if(T.cliff){const{a,b,side}=T.cliff,o=g.p.length/3,n=b-a+1,wd=i=>{const u=Math.min(1,(i-a)/10,(b-i)/10);return Math.max(.0,u)};
    for(let i=a;i<=b;i++){const j=i%N,P=pts[j],Nr=nrm[j],u=wd(i),x0=side*(W+1.4),x1=side*(W+3.4),x2=side*(W+3.4+78*u+1),cl=[.34,.28,.22],cv=[.07,.16,.15];
      g.v([P[0]+Nr[0]*x0,.006,P[1]+Nr[1]*x0],[0,1,0],cl,20,[0,0]);g.v([P[0]+Nr[0]*x1,.006,P[1]+Nr[1]*x1],[0,1,0],cl,20,[0,0]);
      g.v([P[0]+Nr[0]*x1,-.015,P[1]+Nr[1]*x1],[0,1,0],cv,20,[0,0]);g.v([P[0]+Nr[0]*x2,-.015,P[1]+Nr[1]*x2],[0,1,0],[.13,.25,.27],20,[0,0])}
    for(let i=0;i<n-1;i++){const q=o+i*4;[0,2].forEach(k=>g.i.push(q+k,q+k+1,q+k+4,q+k+1,q+k+5,q+k+4))}
    for(let i=a+2;i<=b-2;i+=5){const j=i%N,P=pts[j],Nr=nrm[j],x=side*(W+2.6);G.box(g,P[0]+Nr[0]*x,.5,P[1]+Nr[1]*x,.18,1,.18,(Math.floor(i/5)%2)?[.95,.95,.95]:[.86,.12,.18],20)}
    [a-4,b+4].forEach(i=>{const j=(i+N)%N,P=pts[j],Nr=nrm[j],x=side*(W+3.2);G.box(g,P[0]+Nr[0]*x,1.1,P[1]+Nr[1]*x,.2,2.2,.2,[.4,.4,.44],20);G.box(g,P[0]+Nr[0]*x,2.3,P[1]+Nr[1]*x,1.3,1.3,.12,[1,.8,.1],20)});
    chk()}
  /* πάγος / λάδια */
  if(T.ice){const snow=(T.env|0)===2;T.ice.forEach(p=>{[[p.r,snow?[.62,.82,.96]:[.06,.06,.09],.03],[p.r*.55,snow?[.86,.95,1]:[.16,.13,.24],.034],[p.r*.2,snow?[1,1,1]:[.3,.34,.5],.038]].forEach(([rad,col,y],n)=>{const o=g.p.length/3,M=18,cx=p.x+n*rad*.25,cz=p.z-n*rad*.2;
      g.v([cx,y,cz],[0,1,0],col,20,[0,0]);for(let k=0;k<=M;k++){const a=k/M*Math.PI*2,w=1+.16*Math.sin(a*3+p.i);g.v([cx+Math.cos(a)*rad*w,y,cz+Math.sin(a)*rad*w],[0,1,0],col,20,[0,0])}
      for(let k=0;k<M;k++)g.i.push(o,o+1+k,o+2+k)})});chk()}
  /* κρυφή συντόμευση */
  if(T.sc){const sc=T.sc,dx=sc.x1-sc.x0,dz=sc.z1-sc.z0,L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,px=-uz,pz=ux,o=g.p.length/3,K=Math.ceil(L/4);
    for(let k=0;k<=K;k++){const u=k/K,x=sc.x0+dx*u,z=sc.z0+dz*u;
      [-1,1].forEach(sd=>g.v([x+px*sd*sc.w,.025,z+pz*sd*sc.w],[0,1,0],[.52,.42,.29],21,[sd<0?2:3,u*L]))}
    for(let k=0;k<K;k++){const q=o+k*2;g.i.push(q,q+1,q+2,q+1,q+3,q+2)}
    chk()}
  /* τούνελ */
  {const Rr=W+2.4,H0=2.2,K=12,o=g.p.length/3;
    const m=tun[1]-tun[0];
    if(!AQ){for(let i=tun[0];i<=tun[1];i++){const j=i%N,P=pts[j],Nr=nrm[j];
      for(let a=0;a<=K;a++){const t=a/K*Math.PI,x=Math.cos(t)*Rr,y=H0+Math.sin(t)*(Rr*.62);const col=a%2?[.5,.5,.54]:[.56,.56,.6];g.v([P[0]+Nr[0]*x,y,P[1]+Nr[1]*x],[-Nr[0]*Math.cos(t),-Math.sin(t),-Nr[1]*Math.cos(t)],col,20,[0,0])}}
    for(let i=0;i<m;i++)for(let a=0;a<K;a++){const q=o+i*(K+1)+a;g.i.push(q,q+1,q+K+1,q+1,q+K+2,q+K+1)}
    /* πλευρικοί τοίχοι κάτω από την αψίδα + λάμπες */
    [-1,1].forEach(sd=>{const o2=g.p.length/3;for(let i=tun[0];i<=tun[1];i++){const j=i%N,P=pts[j],Nr=nrm[j];g.v([P[0]+Nr[0]*Rr*sd,0,P[1]+Nr[1]*Rr*sd],[-Nr[0]*sd,0,-Nr[1]*sd],[.4,.4,.44],20,[0,0]);g.v([P[0]+Nr[0]*Rr*sd,H0,P[1]+Nr[1]*Rr*sd],[-Nr[0]*sd,0,-Nr[1]*sd],[.52,.52,.56],20,[0,0])}
      for(let i=0;i<m;i++){const q=o2+i*2;g.i.push(q,q+1,q+2,q+1,q+3,q+2)}});
    for(let i=tun[0]+3;i<tun[1];i+=10){const j=i%N,P=pts[j],Nr=nrm[j];[-1,1].forEach(sd=>G.box(g,P[0]+Nr[0]*sd*5.2,H0+Rr*.62*.9,P[1]+Nr[1]*sd*5.2,1.2,.12,.5,[1,.96,.8],4))}}
    /* πύλες */
    if(!AQ)[tun[0],tun[1]].forEach(i=>{const j=i%N,P=pts[j],Nr=nrm[j],T0=tan[j];[-1,1].forEach(sd=>G.box(g,P[0]+Nr[0]*sd*(Rr+1.2),3.4,P[1]+Nr[1]*sd*(Rr+1.2),2.2,6.8,2.2,[.42,.42,.46],20));G.box(g,P[0],H0+Rr*.62+1.1,P[1],Rr*2+4,1.6,2.2,[.86,.12,.18],20)})
    /* v241: περισσότερη λεπτομέρεια στο τούνελ */
    {const D=H0+Rr*.62,wstrip=(sd,y0,y1,col,ins)=>{const o3=g.p.length/3;for(let i=tun[0];i<=tun[1];i++){const j=i%N,P=pts[j],Nr=nrm[j],x=(Rr-ins)*sd;g.v([P[0]+Nr[0]*x,y0,P[1]+Nr[1]*x],[-Nr[0]*sd,0,-Nr[1]*sd],col,20,[0,0]);g.v([P[0]+Nr[0]*x,y1,P[1]+Nr[1]*x],[-Nr[0]*sd,0,-Nr[1]*sd],col,20,[0,0])}for(let i=0;i<m;i++){const q=o3+i*2;g.i.push(q,q+1,q+2,q+1,q+3,q+2)}};
      [-1,1].forEach(sd=>{wstrip(sd,0,AQ?.55:1.15,AQ?[.2,.42,.48]:[.88,.88,.92],.05);wstrip(sd,AQ?.55:1.15,AQ?.72:1.38,[.95,.74,.1],.05);if(!AQ)wstrip(sd,1.38,1.52,[.2,.2,.24],.05)});
      /* νευρώσεις αψίδας κάθε 6 δείγματα */
      for(let i=tun[0]+2;i<tun[1]-1;i+=6){const o4=g.p.length/3;for(let k2=0;k2<2;k2++){const j=(i+k2)%N,P=pts[j],Nr=nrm[j];for(let a=0;a<=K;a++){const t=a/K*Math.PI,x=Math.cos(t)*(Rr-.2),y=H0+Math.sin(t)*(Rr*.62-.12);g.v([P[0]+Nr[0]*x,y,P[1]+Nr[1]*x],[-Nr[0]*Math.cos(t),-Math.sin(t),-Nr[1]*Math.cos(t)],AQ?[.55,.72,.76]:[.3,.3,.34],20,[0,0])}}
        if(AQ){const P=pts[i%N],Nr=nrm[i%N];[0,K].forEach(a=>{const x=a?-Rr+.2:Rr-.2;G.cyl(g,[P[0]+Nr[0]*x,.5,P[1]+Nr[1]*x],[P[0]+Nr[0]*x,H0,P[1]+Nr[1]*x],.16,.16,[.55,.72,.76],20,6)})}for(let a=0;a<K;a++){const q=o4+a;g.i.push(q,q+1,q+K+1,q+1,q+K+2,q+K+1)}}
      /* συνεχής φωτεινή λωρίδα στην κορυφή */
      {const o5=g.p.length/3;for(let i=tun[0];i<=tun[1];i++){const j=i%N,P=pts[j],Nr=nrm[j];[-.35,.35].forEach(x=>g.v([P[0]+Nr[0]*x,D-.05,P[1]+Nr[1]*x],[0,-1,0],[1,.96,.8],4,[0,0]))}for(let i=0;i<m;i++){const q=o5+i*2;g.i.push(q,q+1,q+2,q+1,q+3,q+2)}}
      if(AQ){[.17,.36,.64,.83].forEach(f=>{const t=f*Math.PI,x=Math.cos(t)*(Rr-.12),y=H0+Math.sin(t)*(Rr*.62-.08);for(let i=tun[0];i<tun[1];i+=4){const j=i%N,k=Math.min(tun[1],i+4)%N;G.cyl(g,[pts[j][0]+nrm[j][0]*x,y,pts[j][1]+nrm[j][1]*x],[pts[k][0]+nrm[k][0]*x,y,pts[k][1]+nrm[k][1]*x],.07,.07,[.55,.72,.76],20,4)}})}
      else for(let i=tun[0]+2;i<tun[1];i++){const j=i%N,P=pts[j],Nr=nrm[j],T0=tan[j];
        if((i-tun[0])%4===2)[-1,1].forEach(sd=>G.box(g,P[0]+Nr[0]*sd*Rr*.6,H0+.8*Rr*.62-.1,P[1]+Nr[1]*sd*Rr*.6,1,.14,.5,[1,.96,.8],4));
        if((i-tun[0])%3===0)[-1,1].forEach(sd=>G.box(g,P[0]+Nr[0]*sd*(Rr-.1),.7,P[1]+Nr[1]*sd*(Rr-.1),.22,.14,.22,sd<0?[1,1,1]:[1,.55,.1],4));
        if((i-tun[0])%22===9)[-1,1].forEach(sd=>{const x=Rr*.28*sd;G.cyl(g,[P[0]+Nr[0]*x-T0[0]*1.8,D-1.1,P[1]+Nr[1]*x-T0[1]*1.8],[P[0]+Nr[0]*x+T0[0]*1.8,D-1.1,P[1]+Nr[1]*x+T0[1]*1.8],.55,.55,[.62,.64,.7],20,10);G.cyl(g,[P[0]+Nr[0]*x+T0[0]*1.8,D-1.1,P[1]+Nr[1]*x+T0[1]*1.8],[P[0]+Nr[0]*x+T0[0]*1.85,D-1.1,P[1]+Nr[1]*x+T0[1]*1.85],.45,.45,[.12,.12,.14],20,10)});
        if((i-tun[0])%24===12){G.box(g,P[0]+Nr[0]*(Rr-.15),1.1,P[1]+Nr[1]*(Rr-.15),1.4,2.2,1.4,[.1,.5,.25],20);G.box(g,P[0]+Nr[0]*(Rr-.15),2.9,P[1]+Nr[1]*(Rr-.15),1.2,.5,.5,[.2,1,.45],4)}
        if((i-tun[0])%24===24-6)G.box(g,P[0]-Nr[0]*(Rr-.15),1,P[1]-Nr[1]*(Rr-.15),.9,1.4,.9,[.95,.45,.1],20)}
      /* πύλες: πλαίσιο αψίδας, ριγέ κολώνες, πινακίδα και πτερυγότοιχοι */
      [[tun[0],-1],[tun[1],1]].forEach(([i,dir])=>{const j=i%N,P=pts[j],Nr=nrm[j],T0=tan[j];
        if(AQ){const M=28,arc=(rx,dh,r,col,off)=>{let pv=null;for(let a=0;a<=M;a++){const t=a/M*Math.PI,x=Math.cos(t)*rx,q=[P[0]+Nr[0]*x+T0[0]*off*dir,H0+Math.sin(t)*dh,P[1]+Nr[1]*x+T0[1]*off*dir];if(pv)G.cyl(g,pv,q,r,r,col,20,10);G.sphere(g,q[0],q[1],q[2],r,r,r,col,20,6);pv=q}};
          arc(Rr+.6,Rr*.62+.5,.75,[.82,.86,.9],.3);arc(Rr+.05,Rr*.62+.02,.22,[.45,.95,1],1.05);
          [-1,1].forEach(sd=>{const x=sd*(Rr+.6),b=[P[0]+Nr[0]*x+T0[0]*.3*dir,0,P[1]+Nr[1]*x+T0[1]*.3*dir];G.cyl(g,b,[b[0],H0,b[2]],.75,.75,[.82,.86,.9],20,10);G.cyl(g,b,[b[0],.5,b[2]],1.05,.9,[.5,.55,.62],20,10)});
          const tp=[P[0]+T0[0]*.3*dir,D+1.6,P[1]+T0[1]*.3*dir];G.sphere(g,tp[0],tp[1],tp[2],.9,.9,.9,[1,.82,.2],20,8);return}
        for(let a=0;a<=K;a++){const t=a/K*Math.PI,x=Math.cos(t)*(Rr+.5),y=H0+Math.sin(t)*(Rr*.62+.4);G.box(g,P[0]+Nr[0]*x,y,P[1]+Nr[1]*x,1.5,1.5,1.5,[.36,.36,.4],20)}
        [-1,1].forEach(sd=>{for(let b=0;b<6;b++)G.box(g,P[0]+Nr[0]*sd*(Rr+1.2),.4+b*1.2,P[1]+Nr[1]*sd*(Rr+1.2),2.5,.62,2.5,b%2?[.95,.95,.95]:[.86,.12,.18],20);
          for(let k=0;k<5;k++){const o6=(2.4+k*2.3)*dir,h=6.4-k*1.25;G.box(g,P[0]+Nr[0]*sd*(Rr+1.2)+T0[0]*o6,h/2,P[1]+Nr[1]*sd*(Rr+1.2)+T0[1]*o6,2.2,h,2.2,[.4+k*.03,.4+k*.03,.44+k*.03],20)}});
        G.box(g,P[0]+T0[0]*.3*dir,D+3.3,P[1]+T0[1]*.3*dir,4.4,1.8,4.4,[.1,.3,.7],20);G.box(g,P[0]+T0[0]*.3*dir,D+3.3,P[1]+T0[1]*.3*dir,3.4,.3,3.4,[1,1,1],4)})}}
  push();
  /* εκκίνηση: γραμμή, αψίδα, εξέδρα */
  {const P=pts[0],T0=tan[0],Nr=nrm[0];
    for(let a=0;a<14;a++)for(let b=0;b<3;b++){const u=-W+a,v=(b-1)*.8,c=(a+b)%2?[.95,.95,.95]:[.05,.05,.06];
      const q=(uu,vv)=>[P[0]+Nr[0]*uu+T0[0]*vv,.02,P[1]+Nr[1]*uu+T0[1]*vv],o=g.p.length/3;[q(u,v-.4),q(u+1,v-.4),q(u+1,v+.4),q(u,v+.4)].forEach(p=>g.v(p,[0,1,0],c,20.3,[0,0]));g.i.push(o,o+2,o+1,o,o+3,o+2)}
    [-1,1].forEach(sd=>G.box(g,P[0]+Nr[0]*sd*(W+1.8),3.6,P[1]+Nr[1]*sd*(W+1.8),.8,7.2,.8,[.85,.86,.9],20));
    for(let a=0;a<18;a++)G.box(g,P[0]+Nr[0]*(-W-1.2+a*(2*W+2.4)/17),7.4,P[1]+Nr[1]*(-W-1.2+a*(2*W+2.4)/17),(2*W+2.4)/17+.02,1.6,.5,a%2?[.95,.95,.95]:[.86,.12,.18],20);
    /* γιρλάντες με σημαιάκια και φωτεινοί στύλοι (στυλ γιορτής) */
    if(!T.brake){const BC=[[.95,.3,.35],[.98,.82,.25],[.3,.85,.9],[.96,.96,.96]],bunt=(i,hh)=>{const j=((i%N)+N)%N,Pb=pts[j],Nb=nrm[j],Tb=tan[j],xs=W+1.8,K=16,nz=[Tb[0],0,Tb[1]];
        [-1,1].forEach(sd=>G.cyl(g,[Pb[0]+Nb[0]*sd*xs,0,Pb[1]+Nb[1]*sd*xs],[Pb[0]+Nb[0]*sd*xs,hh,Pb[1]+Nb[1]*sd*xs],.14,.2,[.55,.95,1],20,6));
        const sg=x=>hh-.5-Math.sin(Math.PI*(x+xs)/(2*xs))*1.1;
        for(let a=0;a<K;a++){const u0=-xs+2*xs*a/K,u1=-xs+2*xs*(a+1)/K,um=(u0+u1)/2,A0=[Pb[0]+Nb[0]*u0,sg(u0),Pb[1]+Nb[1]*u0],A1=[Pb[0]+Nb[0]*u1,sg(u1),Pb[1]+Nb[1]*u1],A2=[Pb[0]+Nb[0]*um,sg(um)-.75,Pb[1]+Nb[1]*um];G.quad(g,A0,A1,A2,A2,nz,BC[a%4],20)}};
      bunt(5,7.6);
      for(let i=70;i<N-25;i+=95){if(i>=tun[0]-12&&i<=tun[1]+12)continue;if(T.inZ&&T.inZ(i,8))continue;const a0=Math.atan2(tan[i%N][1],tan[i%N][0]),a1=Math.atan2(tan[(i+4)%N][1],tan[(i+4)%N][0]);let da=Math.abs(a1-a0);if(da>Math.PI)da=2*Math.PI-da;if(da<.04)bunt(i,6.6)}}
    /* εξέδρα θεατών */
    const base=[P[0]+Nr[0]*(W+16)+T0[0]*18,P[1]+Nr[1]*(W+16)+T0[1]*18];
    for(let row=0;row<4;row++)for(let k=0;k<26;k++){const t=-22+k*1.6,c=[.2+R()*.8,.2+R()*.8,.2+R()*.8];
      G.box(g,P[0]+Nr[0]*(W+14+row*1.7)+T0[0]*t,1+row*.9,P[1]+Nr[1]*(W+14+row*1.7)+T0[1]*t,.7,.7,.7,c,20)}
    for(let row=0;row<4;row++)for(let k=0;k<27;k++){const t=-22+k*1.6;G.box(g,P[0]+Nr[0]*(W+14+row*1.7)+T0[0]*t,(.8+row*.9)/2-.05,P[1]+Nr[1]*(W+14+row*1.7)+T0[1]*t,1.7,.8+row*.9,1.7,[.55,.56,.6],20)}
    chk()}
  if(T.brake){const g0=T.gate,P=pts[g0],Nr=nrm[g0],Tn=tan[g0];
    [-1,1].forEach(sd=>G.box(g,P[0]+Nr[0]*sd*(W+1.6),3.2,P[1]+Nr[1]*sd*(W+1.6),.7,6.4,.7,[.9,.15,.2],20));
    for(let a=0;a<14;a++){const o=-W-1.2+a*(2*W+2.4)/13;G.box(g,P[0]+Nr[0]*o,6.7,P[1]+Nr[1]*o,(2*W+2.4)/13+.02,1.3,.5,a%2?[.95,.95,.95]:[.9,.15,.2],20)}
    for(let k=0;k<=14;k++){const j=Math.round(g0+k*10/SP)%N,Q=pts[j],Nq=nrm[j],Tq=tan[j],h=k===0?.5:.2,c=k===0?[.95,.15,.2]:(k%5===0?[.95,.75,.1]:[1,1,1]),ow=k===0?W:W*(k%5===0?.9:.7);
      const q=(a,b)=>[Q[0]+Nq[0]*a+Tq[0]*b,.026,Q[1]+Nq[1]*a+Tq[1]*b];G.quad(g,q(-ow,-h),q(ow,-h),q(ow,h),q(-ow,h),[0,1,0],c,20.3)}
    for(let k=5;k<=14;k+=5){const j=Math.round(g0+k*10/SP)%N,Q=pts[j],Nq=nrm[j];[-1,1].forEach(sd=>{G.cyl(g,[Q[0]+Nq[0]*sd*(W+2),0,Q[1]+Nq[1]*sd*(W+2)],[Q[0]+Nq[0]*sd*(W+2),2.4,Q[1]+Nq[1]*sd*(W+2)],.07,.07,[.95,.75,.1],20,5);G.box(g,Q[0]+Nq[0]*sd*(W+2),2.6,Q[1]+Nq[1]*sd*(W+2),.9,.7,.12,[.95,.75,.1],20)})}}
  /* πινακίδες στις στροφές */
  for(let i=0;i<N;i+=1){if(Math.abs(T.curv[i])>.016&&Math.abs(T.curv[(i+N-6)%N])<.016&&Math.abs(T.curv[(i+N-20)%N])<.016){const j=(i+N-30)%N,P=pts[j],Nr=nrm[j],sd=T.curv[i]>0?-1:1;
    for(let q=0;q<3;q++){const jj=(j+q*3)%N,Pq=pts[jj],Nq=nrm[jj];if(T.dip&&jj>T.dip.a-T.dip.R-4&&jj<T.dip.b+T.dip.R+4)continue;if(SNOW&&window.HOL&&!T.brake&&!T.stg&&snowPlan(T).vil.some(v=>Math.abs(jj-v.i)<22))continue;G.box(g,Pq[0]+Nq[0]*sd*(W+4.6),1.5,Pq[1]+Nq[1]*sd*(W+4.6),.25,2.4,.25,[.3,.3,.32],20);G.box(g,Pq[0]+Nq[0]*sd*(W+4.5),2.3,Pq[1]+Nq[1]*sd*(W+4.5),.3,1.4,1.4,q%2?[.08,.08,.1]:[1,.78,.1],20)}}}
  push();
  /* δέντρα */
  const nearTrack=(x,z,r)=>{if(T.sc&&T.scD(x,z)<Math.max(r,T.sc.w+3))return true;for(let i=0;i<N;i+=2){const dx=pts[i][0]-x,dz=pts[i][1]-z;if(dx*dx+dz*dz<r*r)return true}return false};
  let bx0=1e9,bx1=-1e9,bz0=1e9,bz1=-1e9;pts.forEach(p=>{bx0=Math.min(bx0,p[0]);bx1=Math.max(bx1,p[0]);bz0=Math.min(bz0,p[1]);bz1=Math.max(bz1,p[1])});
  const NT=window.NAT||null;let cnt=0,tries=0;while(cnt<(CITY?0:NT?150:260)&&tries<6000){tries++;const x=bx0-90+R()*(bx1-bx0+180),z=bz0-90+R()*(bz1-bz0+180);
    if(nearTrack(x,z,W+9+R()*8)||SX(x,z)||Math.hypot(x-pts[0][0],z-pts[0][1])<45||(T.cliffX&&T.cliffX(x,z))||(T.scX&&T.scX(x,z)))continue;cnt++;
    const s=.8+R()*1.1,gc=[.1+R()*.08,.34+R()*.18,.12+R()*.06];
    if(DES){const gc2=[.22,.48,.24];G.cyl(g,[x,0,z],[x,3.4*s,z],.3*s,.3*s,gc2,20,7);G.sphere(g,x,3.4*s,z,.3*s,.3*s,.3*s,gc2,20,6);const aa=R()*6.28,ca=Math.cos(aa),sa=Math.sin(aa);[[1,1.6],[-1,2.1]].forEach(([sd,hh])=>{const ax=x+ca*sd*.9*s,az=z+sa*sd*.9*s;G.cyl(g,[x,hh*s,z],[ax,hh*s,az],.18*s,.18*s,gc2,20,6);G.cyl(g,[ax,hh*s,az],[ax,(hh+1)*s,az],.18*s,.18*s,gc2,20,6);G.sphere(g,ax,(hh+1)*s,az,.18*s,.18*s,.18*s,gc2,20,5)})}
    else if(SNOW){G.cyl(g,[x,0,z],[x,1.6*s,z],.3*s,.38*s,[.3,.2,.12],20,6);[[1.2,4.4,2.3],[3.0,6.4,1.8],[4.6,8.2,1.3]].forEach(([y0,y1,r])=>{G.cyl(g,[x,y0*s,z],[x,y1*s,z],r*s,.05,[.1,.3,.16],20,7);G.cyl(g,[x,(y0+(y1-y0)*.35)*s,z],[x,(y1+.05)*s,z],r*s*.72,.04,[.95,.97,1],20,7)})}
    else if(R()<.65){G.cyl(g,[x,0,z],[x,2*s,z],.3*s,.38*s,[.36,.24,.14],20,6);G.cyl(g,[x,1.6*s,z],[x,5.2*s,z],2.1*s,.05,gc,20,7);G.cyl(g,[x,3.8*s,z],[x,7.4*s,z],1.5*s,.05,gc.map(v=>v*1.1),20,7)}
    else{const au=R()<.2,bi=R()<.3,lc=au?[.82+R()*.12,.45+R()*.2,.08]:[gc[0]*1.2,gc[1]*1.15,gc[2]];G.cyl(g,[x,0,z],[x,2.4*s,z],.28*s,.36*s,bi?[.9,.9,.86]:[.38,.26,.15],20,6);G.sphere(g,x,3.7*s,z,1.9*s,1.7*s,1.9*s,lc,20,6)}
    chk()}
  /* Quaternius: δέντρα, θάμνοι, βράχοι κοντά στο δρόμο (CC0) */
  if(NT){const tn=DES||CITY?[]:SNOW?["PineTree_1","PineTree_4","PineTree_1","PineTree_4"]:["CommonTree_3","PineTree_1","CommonTree_5","PineTree_4"],OV=nm=>DES?{cm:nm==="Bush_1"?[1.9,1.5,.55]:[1.5,1.05,.65]}:SNOW?{snow:1}:null,inT=j=>j>=tun[0]-8&&j<=tun[1]+8;
    const put=(name,off0,off1,s0,s1,tint)=>{for(let q=0;q<40;q++){const j=Math.floor(R()*N),sd=R()<.5?-1:1;if(inT(j))continue;const o=off0+R()*(off1-off0),x=pts[j][0]+nrm[j][0]*o*sd,z=pts[j][1]+nrm[j][1]*o*sd;
        if(Math.hypot(x-pts[0][0],z-pts[0][1])<30||SX(x,z)||(T.sc&&T.scD(x,z)<T.sc.w+3))continue;NT.place(g,name,x,0,z,s0+R()*(s1-s0),R()*6.28,tint*(.9+R()*.2),OV(name));chk();return}};
    for(let k=0;k<(tn.length?36:0);k++)put(tn[k%4],W+9,W+34,2.5,3.5,SNOW?1.1:1.35);
    for(let k=0;k<(CITY?0:40);k++)put("Bush_1",W+4.5,W+16,1.5,2.4,1.4);
    for(let k=0;k<(CITY?0:80);k++)put(k%2?"Rock_2":"Rock_4",W+4.5,W+22,1.6,3.4,1.15)}
  /* βράχια */
  for(let k=0;k<(NT?0:50);k++){const x=bx0-70+R()*(bx1-bx0+140),z=bz0-70+R()*(bz1-bz0+140);if(nearTrack(x,z,W+6))continue;const s=.5+R()*1.6;G.sphere(g,x,.3*s,z,1.4*s,.8*s,1.1*s,[.5,.5,.52],20,5)}
  push();
  /* ---- λεπτομέρεια τοπίου ---- */
  const dTrack=(x,z)=>{let m=1e9,bi=0;for(let i=0;i<N;i+=2){const dx=pts[i][0]-x,dz=pts[i][1]-z,q=dx*dx+dz*dz;if(q<m){m=q;bi=i}}return[T.sc?Math.min(Math.sqrt(m),T.scD(x,z)+W-T.sc.w):Math.sqrt(m),bi]};
  const rndNear=(d0,d1)=>{for(let t=0;t<40;t++){const i=Math.floor(R()*N),sd=R()<.5?-1:1,d=d0+R()*(d1-d0),x=pts[i][0]+nrm[i][0]*d*sd,z=pts[i][1]+nrm[i][1]*d*sd;if(dTrack(x,z)[0]>d0-1&&!SX(x,z)&&!(T.cliffX&&T.cliffX(x,z))&&!(T.scX&&T.scX(x,z)))return[x,z,i,sd]}return null};
  const gable=(x,z,w,d,h,rh,col)=>{const a=[x-w/2,h,z-d/2],b=[x+w/2,h,z-d/2],c=[x+w/2,h,z+d/2],e=[x-w/2,h,z+d/2],r0=[x-w/2-.3,h+rh,z],r1=[x+w/2+.3,h+rh,z];
    G.quad(g,[a[0]-.3,h-.05,a[2]-.5],[b[0]+.3,h-.05,b[2]-.5],r1,r0,[0,.6,-.8],col,20);G.quad(g,[e[0]-.3,h-.05,e[2]+.5],r0.slice(),r1.slice(),[c[0]+.3,h-.05,c[2]+.5],[0,.6,.8],col,20);
    const o=g.p.length/3;[[a[0],h,a[2]],[e[0],h,e[2]],[x-w/2,h+rh,z]].forEach(p=>g.v(p,[-1,0,0],[.85,.82,.76],20,[0,0]));g.i.push(o,o+1,o+2);
    const o2=g.p.length/3;[[b[0],h,b[2]],[c[0],h,c[2]],[x+w/2,h+rh,z]].forEach(p=>g.v(p,[1,0,0],[.85,.82,.76],20,[0,0]));g.i.push(o2,o2+2,o2+1)};
  T.houses=[];
  for(let cl=0;cl<(CITY||SP2?0:3);cl++){const c0=rndNear(34,52);if(!c0)continue;
    for(let k=0;k<3+(cl%2);k++){const x=c0[0]+(k%2)*15+R()*3,z=c0[1]+Math.floor(k/2)*14+R()*3;if(dTrack(x,z)[0]<26)continue;
      const w=7+R()*3,d=6+R()*2,h=3+R()*.8,wc=(DES?[[.86,.7,.48],[.8,.6,.42],[.9,.78,.58],[.78,.55,.4]]:[[.93,.9,.82],[.95,.78,.5],[.82,.88,.95],[.92,.7,.65]])[Math.floor(R()*4)];
      G.box(g,x,h/2,z,w,h,d,wc,20);if(DES)G.box(g,x,h+.12,z,w+.5,.3,d+.5,[.74,.52,.36],20);else gable(x,z,w,d,h,2.1,SNOW?[.95,.97,1]:(R()<.5?[.72,.28,.2]:[.45,.3,.22]));
      G.box(g,x,1.0,z+d/2+.04,1,2,.1,[.4,.25,.15],20);[-1,1].forEach(q=>G.box(g,x+q*2.4,1.8,z+d/2+.04,1.1,1.1,.1,[.25,.4,.55],20));G.box(g,x+w*.3,h+(DES?.9:2.6),z-.5,.8,2,.8,[.55,.35,.3],20);
      T.houses.push([x,z]);chk()}}
  {const b0=CITY||SP2?null:rndNear(36,55);if(b0){const[x,z]=b0;G.box(g,x,2.6,z,12,5.2,9,[.72,.18,.15],20);gable(x,z,12,9,5.2,3.2,[.4,.4,.42]);G.box(g,x,1.6,z+4.55,3.4,3.2,.1,[.95,.95,.95],20);
    for(let k=0;k<6;k++)G.cyl(g,[x+10+(k%3)*1.5-.8,.6+Math.floor(k/3)*1.1,z-2+Math.floor(k/3)*.3],[x+10+(k%3)*1.5+.8,.6+Math.floor(k/3)*1.1,z-2+Math.floor(k/3)*.3],.6,.6,[.9,.78,.3],20,8);T.houses.push([x,z])}}
  chk();
  /* λίμνη */
  {const L0=(DES||CITY||SP2)?null:rndNear(62,95);if(L0){const r=24+R()*12;if(dTrack(L0[0],L0[1])[0]>r+14){G.sphere(g,L0[0],-.045,L0[1],r+3,.03,(r+3)*.8,SNOW?[.9,.93,.97]:[.8,.74,.52],20.3,10);G.sphere(g,L0[0],-.02,L0[1],r,.04,r*.8,SNOW?[.68,.84,.95]:[.2,.5,.82],20.3,10);T.lake={x:L0[0],z:L0[1],r:r*.9};
    for(let k=0;k<10;k++){const a=R()*6.28,rr=(r+1.5)*(.85+R()*.2);G.cyl(g,[L0[0]+Math.cos(a)*rr,0,L0[1]+Math.sin(a)*rr*.8],[L0[0]+Math.cos(a)*rr,1.5+R(),L0[1]+Math.sin(a)*rr*.8],.04,.04,[.35,.42,.2],20,4)}}}}
  /* λόφοι */
  for(let k=0;k<(CITY?0:26);k++){const a=R()*Math.PI*2,rr=(Math.max(bx1-bx0,bz1-bz0)/2)+90+R()*230,x=(bx0+bx1)/2+Math.cos(a)*rr,z=(bz0+bz1)/2+Math.sin(a)*rr,rx=45+R()*80,ry=10+R()*26;
    if(dTrack(x,z)[0]<rx*.9+12||(AQ&&nearAQ(x,z,rx+8)))continue;if(DES){R();R();R();R()}else G.sphere(g,x,-ry*.3,z,rx,ry,rx*(.7+R()*.4),SNOW?[.9+R()*.05,.93+R()*.04,.97]:[.22+R()*.12,.44+R()*.14,.16+R()*.06],20,8);chk()}
  if(DES)for(let k=0;k<9;k++){const a=R()*Math.PI*2,rr=(Math.max(bx1-bx0,bz1-bz0)/2)+130+R()*260,x=(bx0+bx1)/2+Math.cos(a)*rr,z=(bz0+bz1)/2+Math.sin(a)*rr,h=22+R()*40,r=18+R()*26;if(dTrack(x,z)[0]<r+30)continue;const c=[.66+R()*.1,.34+R()*.06,.2];}
  if(CITY){const KIT=!!window.CIT&&!T.brake,bls=[],bl=(x,z,w,d,h,col)=>{if(KIT){const nb=Math.floor((h-3)/3.4);for(let y=0;y<nb;y++)R();bls.push([x,z,Math.max(w,d)]);return}G.box(g,x,h/2,z,w,h,d,col,20);const nb=Math.floor((h-3)/3.4);for(let y=0;y<nb;y++)G.box(g,x,3+y*3.4,z,w+.12,1.2,d+.12,R()<.25?[1,.88,.5]:[.5,.72,.9],20);G.box(g,x,h+.3,z,w+.6,.6,d+.6,[.3,.31,.35],20);G.box(g,x,2,z+d/2+.06,2.4,3.6,.1,[.2,.2,.24],20);bls.push([x,z,Math.max(w,d)]);chk()};
    for(let t=0;t<420&&bls.length<46&&E===3;t++){const q=rndNear(W+16,W+78);if(!q)continue;const w=8+R()*12,d=8+R()*12,dd=dTrack(q[0],q[1])[0],h=12+R()*28+dd*.45;if(Math.hypot(q[0]-pts[0][0],q[1]-pts[0][1])<50)continue;if(bls.some(b=>Math.hypot(b[0]-q[0],b[1]-q[1])<(b[2]+Math.max(w,d))/2+5))continue;
      bl(q[0],q[1],w,d,h,[[.62,.64,.7],[.72,.7,.66],[.56,.6,.68],[.78,.76,.72],[.5,.52,.58]][Math.floor(R()*5)])}
    [-1,1].forEach(sd=>ribbon(sd>0?W+1.4:-W-4.4,sd>0?W+4.4:-W-1.4,.02,20.3,()=>[.66,.66,.7],null,0,N));
    for(let i=0;i<N;i+=12){const P=pts[i],Nr=nrm[i];[-1,1].forEach(sd=>{if(i>=tun[0]-8&&i<=tun[1]+8)return;const x=P[0]+Nr[0]*sd*(W+3.4),z=P[1]+Nr[1]*sd*(W+3.4);G.cyl(g,[x,0,z],[x,7,z],.12,.1,[.3,.32,.36],20,6);G.cyl(g,[x,7,z],[x-Nr[0]*sd*1.4,7.2,z-Nr[1]*sd*1.4],.07,.07,[.3,.32,.36],20,5);G.box(g,x-Nr[0]*sd*1.5,7.1,z-Nr[1]*sd*1.5,.8,.2,.45,[1,.95,.75],4)})}
    for(let k=0;k<(KIT?0:4);k++){const a=150+k*160,P=pts[a%N],Nr=nrm[a%N],Tn=tan[a%N];if(Math.abs(T.curv[a%N])>.006||inZ(a,18)||(a>=tun[0]-12&&a<=tun[1]+12)||(T.bridge!=null&&Math.abs(a-T.bridge)<30))continue;for(let b=-6;b<=6;b++){const q=(u,v)=>[P[0]+Nr[0]*u+Tn[0]*v,.028,P[1]+Nr[1]*u+Tn[1]*v];G.quad(g,q(b*1.05-.35,-1.6),q(b*1.05+.35,-1.6),q(b*1.05+.35,1.6),q(b*1.05-.35,1.6),[0,1,0],[.95,.95,.95],20.3)}}
  }
  ;
  push();
  /* θάμνοι και λουλούδια */
  for(let k=0;k<(CITY?0:110);k++){const q=rndNear(W+4,W+17);if(!q)continue;const sz=.7+R()*1.1,c=DES?[.5+R()*.12,.42+R()*.1,.22]:SNOW?[.9,.93,.97]:[.1+R()*.08,.3+R()*.14,.1+R()*.05];G.sphere(g,q[0],.5*sz,q[1],sz,.75*sz,sz,c,20,5);if(E===0&&R()<.4)G.sphere(g,q[0]+sz*.5,.8*sz,q[1],.25,.25,.25,[.9,.2+R()*.3,.3],20,3);chk()}
  const fcol=[[.95,.2,.25],[1,.85,.15],[1,1,1],[.7,.3,.9],[1,.55,.1]];
  for(let k=0;k<(E===0?190:0);k++){const q=rndNear(W+3,W+26);if(!q)continue;const c=fcol[Math.floor(R()*fcol.length)];for(let m=0;m<4;m++)G.sphere(g,q[0]+(R()-.5)*2.4,.2,q[1]+(R()-.5)*2.4,.17,.17,.17,c,20,3);if(k%40==0)chk()}
  push();
  /* φράχτες */
  for(let k=0;k<6;k++){let a=Math.floor(R()*N),ok=true;for(let d=0;d<40;d++){const j=(a+d)%N;if(Math.abs(T.curv[j])>.01||(j>=tun[0]-6&&j<=tun[1]+6)||j<30||j>N-30){ok=false;break}}
    if(!ok)continue;const sd=R()<.5?-1:1,off=W+5.8;let prev=null;
    for(let d=0;d<=40;d+=4){const j=(a+d)%N,P=pts[j],Nr=nrm[j],x=P[0]+Nr[0]*off*sd,z=P[1]+Nr[1]*off*sd;G.cyl(g,[x,0,z],[x,1.15,z],.09,.09,[.5,.36,.22],20,5);
      if(prev){[.45,.9].forEach(hh=>G.cyl(g,[prev[0],hh,prev[1]],[x,hh,z],.045,.045,[.6,.45,.28],20,4))}prev=[x,z]}chk()}
  /* λάμπες στην εκκίνηση */
  for(let i=-30;i<=70;i+=14){const j=(i+N)%N,P=pts[j],Nr=nrm[j],x=P[0]+Nr[0]*(W+3.6),z=P[1]+Nr[1]*(W+3.6);G.cyl(g,[x,0,z],[x,6.2,z],.12,.1,[.3,.32,.36],20,6);G.cyl(g,[x,6.2,z],[x-Nr[0]*1.4,6.4,z-Nr[1]*1.4],.07,.07,[.3,.32,.36],20,5);G.box(g,x-Nr[0]*1.5,6.3,z-Nr[1]*1.5,.7,.18,.4,[1,.95,.75],4)}
  /* στύλοι ρεύματος */
  if(!(CITY&&window.CIT)){let prev=null;for(let i=60;i<N-40;i+=42){const P=pts[i],Nr=nrm[i],x=P[0]+Nr[0]*(W+34),z=P[1]+Nr[1]*(W+34);if(dTrack(x,z)[0]<W+26||(AQ&&nearAQ(x,z,6))){prev=null;continue}
    G.cyl(g,[x,0,z],[x,9,z],.24,.2,[.42,.3,.2],20,6);G.cyl(g,[x-1.4,8.6,z],[x+1.4,8.6,z],.07,.07,[.42,.3,.2],20,4);
    if(prev)[-1.3,0,1.3].forEach(o=>G.cyl(g,[prev[0]+o,8.6,prev[1]],[x+o,8.6,z],.022,.022,[.08,.08,.1],20,3));prev=[x,z]}}
  /* διαφημιστικές πινακίδες */
  for(let k=0;k<3;k++){const q=rndNear(W+9,W+14);if(!q||(CITY&&window.CIT)||SX(q[0],q[1]))continue;const[x,z]=q,c=[[.1,.5,.9],[.9,.3,.2],[.2,.7,.4]][k];G.cyl(g,[x-3,0,z],[x-3,5,z],.14,.14,[.3,.3,.34],20,5);G.cyl(g,[x+3,0,z],[x+3,5,z],.14,.14,[.3,.3,.34],20,5);G.box(g,x,5.6,z,8,3.4,.3,[.95,.95,.95],20);G.box(g,x,5.6,z+.17,7.2,2.7,.1,c,20);G.box(g,x-1.2,5.6,z+.24,3.2,.5,.06,[1,1,1],20)}
  /* ανεμόμυλοι σε λόφους */
  for(let k=0;k<(CITY?0:2);k++){const a=R()*Math.PI*2,rr=(Math.max(bx1-bx0,bz1-bz0)/2)+110+R()*80,x=(bx0+bx1)/2+Math.cos(a)*rr,z=(bz0+bz1)/2+Math.sin(a)*rr;if(dTrack(x,z)[0]<70)continue;
    G.cyl(g,[x,0,z],[x,26,z],1.2,.6,[.95,.95,.95],20,8);G.sphere(g,x,26.5,z,1.1,1,1.4,[.9,.9,.92],20,6);for(let b=0;b<4;b++){const an=b*Math.PI/2+.3;G.cyl(g,[x,26.5,z+1.5],[x+Math.cos(an)*12,26.5+Math.sin(an)*12,z+1.5],.3,.12,[.96,.96,.96],20,4)}}
  push();
  /* ---- v190b: ακόμη περισσότερη λεπτομέρεια ---- */
  const obox=(P,Tn,Nn,l,w,y0,y1,col)=>{const c=(a,b,y)=>[P[0]+Tn[0]*a+Nn[0]*b,y,P[1]+Tn[1]*a+Nn[1]*b],hl=l/2,hw=w/2,
      A=[c(-hl,-hw,y0),c(hl,-hw,y0),c(hl,hw,y0),c(-hl,hw,y0)],B=[c(-hl,-hw,y1),c(hl,-hw,y1),c(hl,hw,y1),c(-hl,hw,y1)];
    G.quad(g,B[0],B[1],B[2],B[3],[0,1,0],col,20);G.quad(g,A[0],A[1],A[2],A[3],[0,-1,0],col.map(v=>v*.6),20);
    for(let k=0;k<4;k++){const k2=(k+1)%4;G.quad(g,A[k],A[k2],B[k2],B[k],[Nn[0]*(k%2?1:0)+Tn[0]*(k%2?0:1),0,Nn[1]*(k%2?1:0)+Tn[1]*(k%2?0:1)],col.map(v=>v*.85),20)}};
  /* v347: πέτρινη τοξωτή γέφυρα πάνω από τον δρόμο (λιθοδομή, θολίτες, στηθαίο, φανάρια· χιόνι και σταλακτίτες στον χειμώνα) */
  {let bi=-1;for(let a=Math.floor(N*.55);a<N-40&&bi<0;a++){let ok=true;for(let d=-10;d<=10;d++){const j=a+d;if(Math.abs(T.curv[j])>.006||(j>=tun[0]-8&&j<=tun[1]+8)||inZ(j,12)){ok=false;break}}if(ok)bi=a}
    if(bi<0)for(let a=40;a<N-40&&bi<0;a++){let ok=true;for(let d=-10;d<=10;d++){const j=a+d;if(j<0||j>=N||Math.abs(T.curv[j])>.008||(j>=tun[0]-8&&j<=tun[1]+8)||inZ(j,12)){ok=false;break}}if(ok)bi=a}
    if(bi>=0){const P=pts[bi],Nr=nrm[bi],Tn=tan[bi],S=W+3.3,E=S+4.2,SY=3.6,RI=4.6,TOP=10.2,D=1.9,snow=(T.env|0)===2,desert=(T.env|0)===1,R2=rnd(4711);
      const base=desert?[.72,.53,.34]:[.56,.53,.49],tint=k=>{const v=.82+R2()*.32;return[base[0]*v*k,base[1]*v*k,base[2]*v*k]},mortar=[base[0]*.55,base[1]*.55,base[2]*.55],snowC=[.95,.97,1];
      const at=(o,y,t)=>[P[0]+Nr[0]*o+Tn[0]*t,y,P[1]+Nr[1]*o+Tn[1]*t],bx=(o,w,y0,y1,dp,c,t)=>obox([P[0]+Nr[0]*o+Tn[0]*(t||0),P[1]+Nr[1]*o+Tn[1]*(t||0)],Tn,Nr,dp,w,y0,y1,c);
      const arch=o=>SY+RI*Math.sqrt(Math.max(0,1-(o/S)*(o/S)));
      /* λιθοδομή: στρώσεις με εναλλασσόμενους αρμούς σε βάθρα και τύμπανα */
      const CH=.62;for(let row=0,y=0;y<TOP-.05;row++,y+=CH){const y1=Math.min(TOP,y+CH);let o=-E+(row%2?-.6:0);while(o<E){const w=1.15+R2()*.55,a=Math.max(-E,o),b=Math.min(E,o+w);o+=w;if(b-a<.25)continue;
          const parts=[[a,b]];const cut=[];parts.forEach(([u,v])=>{const inside=q=>Math.abs(q)<S&&y1<=arch(q)+.75||Math.abs(q)<S&&y<arch(q)+.45;const m=(u+v)/2;
            if(!inside(u+.04)&&!inside(m)&&!inside(v-.04))cut.push([u,v]);else{let st=null;for(let q=u;q<=v+1e-6;q+=.2){const free=!inside(Math.min(q,v));if(free&&st===null)st=q;if((!free||q+.2>v+1e-6)&&st!==null){const e=free?v:q;if(e-st>.2)cut.push([st,e]);st=null}}}});
          cut.forEach(([u,v])=>{bx((u+v)/2,v-u-.07,y+.04,y1-.03,D*2,tint(1))})}}
      /* αρμοκονίαμα πίσω από τις πέτρες */
      [-1,1].forEach(sd=>bx(sd*(S+E)/2,E-S-.16,0,TOP-.1,D*2-.16,mortar));
      for(let k=0;k<20;k++){const u=-S+2*S*k/20,v=-S+2*S*(k+1)/20,m=(u+v)/2;bx(m,v-u+.02,Math.max(arch(u),arch(v))+.3,TOP-.1,D*2-.16,mortar)}
      /* θολίτες και εσωράχιο */
      const NV=25;for(let k=0;k<NV;k++){const a0=Math.PI*k/NV,a1=Math.PI*(k+1)/NV,key=k===(NV-1)/2,th=key?1.35:.95,c=k%2?tint(1.18):tint(.92),p=(a,r,t)=>at(-Math.cos(a)*(S+r),SY+Math.sin(a)*(RI+r),t),g0=.008;
        [-1,1].forEach(sd=>{const t=sd*(D+(key?.3:.18)),n=[Tn[0]*sd,0,Tn[1]*sd];G.quad(g,p(a0+g0,0,t),p(a1-g0,0,t),p(a1-g0,th,t),p(a0+g0,th,t),n,c,20);G.quad(g,p(a0+g0,th,t),p(a1-g0,th,t),p(a1-g0,th,sd*(D-.05)),p(a0+g0,th,sd*(D-.05)),[0,1,0],c,20)});
        G.quad(g,p(a0,0,-D-.18),p(a1,0,-D-.18),p(a1,0,D+.18),p(a0,0,D+.18),[0,-1,0],k%2?tint(.62):tint(.52),20)}
      /* βάσεις, αντηρίδες και κιονόκρανα στην αρχή του τόξου */
      [-1,1].forEach(sd=>{bx(sd*(S+2.1),4.5,0,.75,D*2+.9,tint(.75));bx(sd*(S+.55),1.3,SY-.35,SY+.05,D*2+.7,tint(1.15));
        [-1,1].forEach(td=>{bx(sd*(S+2.6),1.5,0,5.4,.7,tint(.9),td*(D+.3));bx(sd*(S+2.6),1.7,5.4,5.75,.9,tint(1.15),td*(D+.3))})});
      /* γείσο, στηθαίο με πεσσίσκους και καπάκια */
      bx(0,E*2+.5,TOP,TOP+.45,D*2+.7,tint(1.12));
      [-1,1].forEach(td=>{const t=td*(D+.1);for(let o=-E+.3;o<E;o+=.95)bx(o,.34,TOP+.45,TOP+1.25,.34,tint(1),t);bx(0,E*2,TOP+1.25,TOP+1.55,.6,tint(1.15),t);
        [-E,-E/3,E/3,E].forEach(o=>{bx(o,.85,TOP+.45,TOP+1.85,.85,tint(.95),t);bx(o,1.05,TOP+1.85,TOP+2.05,1.05,tint(1.15),t)});
        [-E/3,E/3].forEach(o=>{G.cyl(g,at(o,TOP+2.05,t),at(o,TOP+3.1,t),.08,.08,[.12,.12,.14],20,5);bx(o,.45,TOP+3.1,TOP+3.55,.45,[1,.85,.45],t);bx(o,.65,TOP+3.55,TOP+3.7,.65,[.12,.12,.14],t)});
        if(snow){bx(0,E*2,TOP+1.55,TOP+1.72,.7,snowC,t);[-E,-E/3,E/3,E].forEach(o=>G.sphere(g,at(o,0,t)[0],TOP+2.05,at(o,0,t)[2],.55,.25,.55,snowC,20,6));bx(0,E*2+.5,TOP+.45,TOP+.56,.4,snowC,td*(D+.45))}});
      if(snow)[-1,1].forEach(td=>{for(let o=-S+.8;o<S-.7;o+=.45+R2()*.7){const y=arch(o)+.02,l=.15+R2()*R2()*.9;G.cyl(g,at(o,y,td*D),at(o,y-l,td*D),.08,.005,[.8,.92,1],20,4)}});
      T.bridge=bi}}
  /* v217e: γέφυρα με ποτάμι + ράμπα άλματος πάνω από νερό */
  if(T.zs&&T.zs.length){const pp=(i,l,y)=>{const j=((Math.round(i)%N)+N)%N;return[pts[j][0]+nrm[j][0]*l,y,pts[j][1]+nrm[j][1]*l]},ASP=[.2,.2,.23],CON=[.62,.62,.66],wc=SNOW?[.68,.84,.95]:[.2,.5,.82],sand=SNOW?[.9,.93,.97]:[.8,.74,.52];
    const water=(i0,i1,lw)=>{G.quad(g,pp(i0,-lw-2,.045),pp(i1,-lw-2,.045),pp(i1,lw+2,.045),pp(i0,lw+2,.045),[0,1,0],sand,20.3);G.quad(g,pp(i0,-lw,.07),pp(i1,-lw,.07),pp(i1,lw,.07),pp(i0,lw,.07),[0,1,0],wc,20.3)};
    const deck=(i0,i1,rails)=>{for(let i=i0;i<i1;i++){const h0=T.hy(i),h1=T.hy(i+1);if(h0<.02&&h1<.02)continue;G.quad(g,pp(i,-W,h0+.05),pp(i+1,-W,h1+.05),pp(i+1,W,h1+.05),pp(i,W,h0+.05),[0,1,0],ASP,20);
        [-1,1].forEach(sd=>{G.quad(g,pp(i,sd*W,-.4),pp(i+1,sd*W,-.4),pp(i+1,sd*W,h1+.05),pp(i,sd*W,h0+.05),[nrm[i][0]*sd,0,nrm[i][1]*sd],CON,20);const P=pp(i+.5,sd*(W-.35),0);obox([P[0],P[2]],tan[i],nrm[i],SP2*1.05,.7,(h0+h1)/2,(h0+h1)/2+.14,(i%2)?[.9,.9,.92]:[.86,.12,.18])});
        if(i%2===0){const P=pts[i];obox([P[0],P[1]],tan[i],nrm[i],1.6,.16,h0+.05,h0+.07,[.95,.95,.95])}
        if(rails&&h0>.3)[-1,1].forEach(sd=>{const P=pp(i,sd*(W+.1),0),q=[P[0],P[2]];obox(q,tan[i],nrm[i],SP2*1.05,.12,h0+.95,h0+1.08,[.85,.86,.9]);obox(q,tan[i],nrm[i],SP2*1.05,.1,h0+.5,h0+.58,[.7,.72,.78]);if(i%3===0)obox(q,tan[i],nrm[i],.22,.22,h0,h0+1.1,[.8,.82,.86])})}};
    const SP2=T.SP;
    if(T.wb!=null){const b=T.wb;water(b-8,b+8,75);deck(b-27,b+27,true);for(let u=-8;u<=8;u+=4)[-1,1].forEach(sd=>{const P=pp(b+u,sd*(W-1.4),0);obox([P[0],P[2]],tan[b+u],nrm[b+u],1.3,1.3,-.5,BH,[.55,.55,.6])});
      [-1,1].forEach(sd=>{const P=pp(b+sd*9,0,0);obox([P[0],P[2]],tan[b],nrm[b],1,2*W-.6,BH-.55,BH-.05,[.45,.45,.5])})}
    if(T.jz!=null){const j=T.jz;water(j+8,j+16,48);deck(j,j+8,false);G.quad(g,pp(j+8,-W,-.4),pp(j+8,W,-.4),pp(j+8,W,JH+.05),pp(j+8,-W,JH+.05),[tan[j][0],0,tan[j][1]],CON,20);
      {const P=pts[j+8];obox([P[0],P[1]],tan[j+8],nrm[j+8],1.0,2*W,JH+.05,JH+.12,[1,.8,.1])}
      for(let u=-16;u<=-14;u+=2)[-1,1].forEach(sd=>{const P=pp(j+u,sd*(W+1.6),0),q=[P[0],P[2]];obox(q,tan[j],nrm[j],.15,.15,0,3.4,[.3,.3,.33]);obox(q,tan[j],nrm[j],.12,2.0,2.2,3.4,[1,.82,.1]);obox(q,tan[j],nrm[j],.14,1.9,2.9,3.0,[.1,.1,.12])});
      for(let u=1;u<8;u+=2){const P=pts[j+u];[-1,1].forEach(sd=>{const q=pp(j+u,sd*(W-.9),0);obox([q[0],q[2]],tan[j+u],nrm[j+u],1.4,.4,T.hy(j+u),T.hy(j+u)+.16,[1,.8,.1])})}}
  }
  /* v217: πλάκες ώθησης στις ευθείες (μόνο στη ελεύθερη βόλτα) */
  T.pads=[];if(!T.brake){const okp=a=>{for(let d=-14;d<=14;d++){const j=((a+d)%N+N)%N;if(Math.abs(T.curv[j])>.004||(j>=tun[0]-(T.dip?52:10)&&j<=tun[1]+(T.dip?52:10))||inZ(j,8))return false}if(T.bridge!=null&&Math.abs(a-T.bridge)<26)return false;if(T.obs&&T.obs.some(o=>Math.abs(o.i-a)<36))return false;return a>45&&a<N-60};
    for(let a=60;a<N-60&&T.pads.length<3;a+=6){if(okp(a)&&T.pads.every(p=>Math.abs(p-a)>170))T.pads.push(a)}
    T.pads.forEach(a=>{const P=pts[a],Nr=nrm[a],Tn=tan[a];for(let k=0;k<3;k++){const o=(k-1)*3.2,c0=[P[0]+Nr[0]*o,P[1]+Nr[1]*o],hw=W*.48,L0=k*2.6-3.4,col=k===1?[1,.82,.1]:[.1,.9,1];
      const q=(x,y)=>[c0[0]+Tn[0]*y+Nr[0]*x,.03,c0[1]+Tn[1]*y+Nr[1]*x];
      const A=q(-hw*.5,L0),B=q(0,L0+1.6),C=q(hw*.5,L0),D=q(hw*.5,L0+.7),E=q(0,L0+2.3),F=q(-hw*.5,L0+.7);
      G.quad(g,A,B,E,F,[0,1,0],col,20.3);G.quad(g,B,C,D,E,[0,1,0],col,20.3)}
      G.quad(g,[P[0]-Nr[0]*W*.9-Tn[0]*4,.028,P[1]-Nr[1]*W*.9-Tn[1]*4],[P[0]+Nr[0]*W*.9-Tn[0]*4,.028,P[1]+Nr[1]*W*.9-Tn[1]*4],[P[0]+Nr[0]*W*.9+Tn[0]*4,.028,P[1]+Nr[1]*W*.9+Tn[1]*4],[P[0]-Nr[0]*W*.9+Tn[0]*4,.028,P[1]-Nr[1]*W*.9+Tn[1]*4],[0,1,0],[.05,.12,.2],20.3)})}
  chk();
  /* v217b: λεπτομέρεια ανά περιβάλλον */
  {const okI=i=>!(near(i)||inZ(i,12)||(i>=tun[0]-(T.dip?50:10)&&i<=tun[1]+(T.dip?50:10))||(T.bridge!=null&&Math.abs(i-T.bridge)<14)||i<26||i>N-26);
   if(SNOW){for(let i=0;i<N;i+=4){if(!okI(i))continue;const P=pts[i],Nr=nrm[i];[-1,1].forEach(sd=>{if(R()<.3)return;const o=W+2.5+R()*.8,q=.5+R()*.6;G.sphere(g,P[0]+Nr[0]*sd*o,.12*q,P[1]+Nr[1]*sd*o,q*1.6,q*.7,q*1.2,[.94,.96,1],20,5)});if(i%64==0)chk()}
    for(let k=0;k<(SP2?0:8);k++){const q=rndNear(W+6,W+24);if(!q)continue;const[x,z]=q,wh=[.97,.98,1];G.sphere(g,x,.7,z,.78,.72,.78,wh,20,7);G.sphere(g,x,1.78,z,.56,.52,.56,wh,20,7);G.sphere(g,x,2.58,z,.38,.36,.38,wh,20,6);G.cyl(g,[x,2.55,z],[x+.55,2.5,z+.2],.07,.02,[1,.5,.1],20,5);G.cyl(g,[x,2.86,z],[x,3.16,z],.34,.28,[.15,.15,.2],20,6);[-.14,.14].forEach(o=>G.sphere(g,x+.3,2.66,z+o,.05,.05,.05,[.05,.05,.05],20,3))}
    for(let k=0;k<14;k++){const q=rndNear(W+8,W+30);if(!q)continue;G.sphere(g,q[0],.25,q[1],1.8+R()*1.2,.5,1.5+R(),[.93,.95,.99],20,6)}}
   if(DES){for(let k=0;k<26;k++){const q=rndNear(W+5,W+40);if(!q)continue;const[x,z]=q,s0=.6+R()*.5;for(let m=0;m<5;m++){const a=m*1.26;G.sphere(g,x+Math.cos(a)*.25*s0,.55*s0,z+Math.sin(a)*.25*s0,.5*s0,.4*s0,.5*s0,[.62,.48,.26],20,5)}}
    for(let k=0;k<130;k++){const q=rndNear(W+3,W+30);if(!q)continue;const[x,z]=q;for(let m=0;m<4;m++){const a=m*1.57+R();G.cyl(g,[x,0,z],[x+Math.cos(a)*.35,.7+R()*.3,z+Math.sin(a)*.35],.03,.01,[.72,.62,.32],20,3)}if(k%30==0)chk()}
    for(let k=0;k<5;k++){const q=rndNear(W+8,W+26);if(!q)continue;const[x,z]=q;G.cyl(g,[x,0,z],[x,2.6,z],.08,.08,[.42,.3,.2],20,5);G.box(g,x,2.4,z,1.5,.9,.1,[.9,.82,.55],20)}}
   if(CITY){const cc=[[.8,.1,.1],[.1,.3,.8],[.9,.9,.9],[.1,.1,.12],[.9,.75,.1],[.3,.5,.35],[.55,.55,.6]];
    for(let t=0,n=0;t<500&&n<28;t++){const i=Math.floor(R()*N);if(!okI(i)||Math.abs(T.curv[i])>.012)continue;const sd=R()<.5?-1:1,P=pts[i],Nr=nrm[i],Tn=tan[i],pp=[P[0]+Nr[0]*sd*(W+6.4),P[1]+Nr[1]*sd*(W+6.4)],c=cc[Math.floor(R()*cc.length)];
      obox(pp,Tn,Nr,4.3,1.8,.35,.95,c);obox([pp[0]-Tn[0]*.2,pp[1]-Tn[1]*.2],Tn,Nr,2.3,1.6,.95,1.5,[c[0]*.55+.2,c[1]*.55+.25,c[2]*.55+.3]);
      [[-1.4,-.95],[1.4,-.95],[-1.4,.95],[1.4,.95]].forEach(([a,b])=>{const e=b+Math.sign(b)*.2;G.cyl(g,[pp[0]+Tn[0]*a+Nr[0]*b,.32,pp[1]+Tn[1]*a+Nr[1]*b],[pp[0]+Tn[0]*a+Nr[0]*e,.32,pp[1]+Tn[1]*a+Nr[1]*e],.32,.32,[.05,.05,.06],20,6)});n++;chk()}
    for(let i=6;i<N;i+=24){if(!okI(i))continue;const P=pts[i],Nr=nrm[i];[-1,1].forEach(sd=>{const x=P[0]+Nr[0]*sd*(W+3.9),z=P[1]+Nr[1]*sd*(W+3.9);G.cyl(g,[x,0,z],[x,2.4,z],.14,.1,[.35,.25,.15],20,5);G.sphere(g,x,3.6,z,1.5,1.3,1.5,[.14+R()*.08,.38+R()*.1,.16],20,6)})}
    for(let i=18;i<N;i+=48){if(!okI(i))continue;const P=pts[i],Nr=nrm[i],Tn=tan[i],sd=R()<.5?-1:1,pp=[P[0]+Nr[0]*sd*(W+3.1),P[1]+Nr[1]*sd*(W+3.1)];obox(pp,Tn,Nr,1.8,.5,.45,.55,[.45,.3,.18]);obox([pp[0]+Nr[0]*sd*.2,pp[1]+Nr[1]*sd*.2],Tn,Nr,1.8,.1,.55,1.0,[.45,.3,.18])}}}
  /* v217c: εμπόδια + πινακίδες προειδοποίησης */
  if(T.og){T.og.forEach(o=>{const x=o.x,z=o.z,Tn=[o.tx,o.tz],Nr=[o.nx,o.nz],k=o.kind;o.parts=[];push();const cut=()=>{if(g.i.length){const q={g};o.parts.push(q);parts.push(q);g=new G.Geo()}};
      if(k==="cone")[[0,0],[.9,.55],[-.9,.55],[.45,-.7],[-.45,-.7]].forEach(([a,b])=>{cut();const cx=x+Tn[0]*a*.7+Nr[0]*b*.95,cz=z+Tn[1]*a*.7+Nr[1]*b*.95;obox([cx,cz],Tn,Nr,.95,.95,0,.05,[.1,.1,.12]);G.cyl(g,[cx,.05,cz],[cx,1.15,cz],.38,.05,[1,.42,.08],20,8);G.cyl(g,[cx,.48,cz],[cx,.74,cz],.26,.2,[1,1,1],20,8)});
      else if(k==="barrel")[-.55,.55].forEach(b=>{cut();const bx=x+Nr[0]*b,bz=z+Nr[1]*b;G.cyl(g,[bx,0,bz],[bx,1.15,bz],.55,.55,[.95,.35,.1],20,10);[.3,.78].forEach(h=>G.cyl(g,[bx,h,bz],[bx,h+.12,bz],.57,.57,[.95,.95,.95],20,10));G.cyl(g,[bx,1.15,bz],[bx,1.17,bz],.5,.5,[.2,.2,.22],20,10)});
      else if(k==="tyres")[-.6,.6].forEach((b,j)=>{cut();const bx=x+Nr[0]*b,bz=z+Nr[1]*b,hh=3+j;for(let h=0;h<hh;h++)G.cyl(g,[bx+(h%2)*.05,h*.34,bz],[bx+(h%2)*.05,h*.34+.32,bz],.62,.62,[.09,.09,.1],20,12);G.cyl(g,[bx,hh*.34,bz],[bx,hh*.34+.02,bz],.36,.36,[.8,.1,.1],20,10)});
      else if(k==="crate"){obox([x,z],Tn,Nr,1.5,1.5,0,1.2,[.62,.44,.24]);obox([x,z],Tn,Nr,1.56,.16,.55,.65,[.4,.28,.15]);obox([x,z],Tn,Nr,.16,1.56,.55,.65,[.4,.28,.15])}
      else if(k==="jersey")[0,1].forEach(q=>{cut();const o2=(q-.5)*2.3;obox([x+Nr[0]*o2,z+Nr[1]*o2],Nr,Tn,2.25,.7,0,.9,q?[.92,.92,.9]:[.95,.5,.12])});
      else if(k==="rock"){const c=DES?[.62,.38,.26]:[.5,.5,.52];G.sphere(g,x,.55,z,1.3,.95,1.1,c,20,7);G.sphere(g,x+Nr[0]*.7,.4,z+Nr[1]*.7,.7,.55,.7,c.map(v=>v*.9),20,6)}
      else if(k==="drift"){G.sphere(g,x,.2,z,1.9,.75,1.4,[.94,.96,1],20,7);G.sphere(g,x+Nr[0]*.8,.18,z+Nr[1]*.8,1.1,.5,.9,[.9,.93,.98],20,6)}
      cut();
      const sj=((o.i-30)%N+N)%N,Ps=pts[sj],Ns=nrm[sj],Ts=tan[sj],sp=[Ps[0]+Ns[0]*(W+2.2),Ps[1]+Ns[1]*(W+2.2)];
      G.cyl(g,[sp[0],0,sp[1]],[sp[0],2.1,sp[1]],.06,.06,[.55,.56,.6],20,5);obox(sp,Ts,Ns,.1,1.35,2.0,3.35,[1,.62,.1]);obox([sp[0]-Ts[0]*.07,sp[1]-Ts[1]*.07],Ts,Ns,.06,.2,2.35,3.0,[.08,.08,.1]);obox([sp[0]-Ts[0]*.07,sp[1]-Ts[1]*.07],Ts,Ns,.06,.2,2.1,2.25,[.08,.08,.1]);chk()})}
  /* ελαστικά και μπάλες άχυρου στις εξωτερικές των στροφών, κώνοι */
  for(let i=20;i<N-20;i+=1){if(Math.abs(T.curv[i])>.016&&Math.abs(T.curv[(i+N-5)%N])<=.016){const sd=T.curv[i]>0?-1:1,j=(i+14)%N;
      for(let q=0;q<5;q++){const jj=(j+q*3)%N,P=pts[jj],Nr=nrm[jj],off=W+4.4,x=P[0]+Nr[0]*sd*off,z=P[1]+Nr[1]*sd*off;
        for(let h=0;h<3;h++)G.cyl(g,[x,h*.42,z],[x,h*.42+.4,z],.42,.42,h%2?[.95,.95,.95]:[.12,.12,.14],20,9);G.cyl(g,[x,1.2,z],[x,1.26,z],.2,.2,[.1,.1,.1],20,6)}
      i+=60}}
  for(let k=0;k<9;k++){const q=rndNear(W+5,W+9);if(!q)continue;const[x,z]=q;G.cyl(g,[x-.6,.55,z],[x+.6,.55,z],.55,.55,[.88,.74,.3],20,10);if(R()<.5)G.cyl(g,[x-.4,1.45,z],[x+.5,1.45,z],.5,.5,[.9,.76,.32],20,10)}
  {const sp=[[8,1],[10,-1],[12,1],[14,-1]];sp.forEach(([d,sd])=>{const j=(N+d*-3)%N,P=pts[j],Nr=nrm[j],x=P[0]+Nr[0]*sd*(W+1.7),z=P[1]+Nr[1]*sd*(W+1.7);G.cyl(g,[x,0,z],[x,.7,z],.28,.03,[1,.45,.1],20,6);G.cyl(g,[x,0,z],[x,.03,z],.4,.4,[.1,.1,.1],20,6)})}
  push();
  /* σημαίες/λάβαρα κατά μήκος της εκκίνησης */
  for(let i=-24;i<=64;i+=6){const j=(i+N)%N,P=pts[j],Nr=nrm[j],Tn=tan[j];[-1,1].forEach(sd=>{const x=P[0]+Nr[0]*sd*(W+2.4),z=P[1]+Nr[1]*sd*(W+2.4),c=[[.9,.15,.2],[.1,.5,.9],[1,.85,.1]][((i+24)/6|0)%3];
      G.cyl(g,[x,0,z],[x,5.2,z],.07,.07,[.85,.85,.9],20,5);obox([x-Nr[0]*sd*.55,z-Nr[1]*sd*.55],Tn,Nr,.04,1.1,3.0,5.0,c)})}
  /* σκηνές και σταντ φαγητού πίσω από την εξέδρα */
  {const P=pts[0],Nr=nrm[0],Tn=tan[0];for(let k=0;k<6;k++){const x=P[0]+Nr[0]*(W+27)+Tn[0]*(-20+k*8),z=P[1]+Nr[1]*(W+27)+Tn[1]*(-20+k*8),c=[[.95,.3,.25],[.2,.6,.95],[1,.8,.2],[.3,.8,.45]][k%4];
      G.box(g,x,1.1,z,4.4,2.2,4.4,[.95,.95,.92],20);const o=g.p.length/3;[[x-2.5,2.2,z-2.5],[x+2.5,2.2,z-2.5],[x+2.5,2.2,z+2.5],[x-2.5,2.2,z+2.5]].forEach(q=>g.v(q,[0,1,0],c,20,[0,0]));g.v([x,3.7,z],[0,1,0],c,20,[0,0]);
      g.i.push(o,o+1,o+4,o+1,o+2,o+4,o+2,o+3,o+4,o+3,o,o+4)}}
  /* χωριό με καμπαναριό στο βάθος */
  {const v0=CITY?null:rndNear(70,110);if(v0&&dTrack(v0[0],v0[1])[0]>60){const[x,z]=v0;G.box(g,x,5,z,7,10,7,[.88,.84,.76],20);gable(x,z,7,7,10,3,[.55,.25,.2]);G.box(g,x+7,8,z,3.4,16,3.4,[.9,.86,.78],20);
      const o=g.p.length/3;[[x+5.3,16,z-1.7],[x+8.7,16,z-1.7],[x+8.7,16,z+1.7],[x+5.3,16,z+1.7]].forEach(q=>g.v(q,[0,1,0],[.5,.2,.18],20,[0,0]));g.v([x+7,21,z],[0,1,0],[.5,.2,.18],20,[0,0]);g.i.push(o,o+1,o+4,o+1,o+2,o+4,o+2,o+3,o+4,o+3,o,o+4);
      for(let k=0;k<5;k++){const hx=x+(k-2)*13+R()*4,hz=z+16+R()*8,w=6+R()*3,d=6,h=3+R()*1.5;G.box(g,hx,h/2,hz,w,h,d,[[.93,.9,.82],[.95,.8,.55],[.8,.88,.95]][k%3],20);gable(hx,hz,w,d,h,2.2,[.7,.3,.22]);T.houses.push([hx,hz])}
      T.houses.push([x,z]);chk()}}
  /* μακρινή πόλη στον ορίζοντα */
  for(let k=0;k<70;k++){const a=-.9+k/70*1.8+Math.PI*.15,rr=(Math.max(bx1-bx0,bz1-bz0)/2)+420+R()*40,x=(bx0+bx1)/2+Math.cos(a)*rr,z=(bz0+bz1)/2+Math.sin(a)*rr,w=10+R()*18,h=18+R()*70,gr=.45+R()*.2;
    G.box(g,x,h/2,z,w,h,w,[gr,gr+.04,gr+.12],19.7);if(k%7==0)chk()}
  push();
  /* πυκνότερο δάσος δεύτερου πλάνου */
  {let c2=0,tr=0;while(c2<(CITY||DES?0:340)&&tr<9000){tr++;const x=bx0-160+R()*(bx1-bx0+320),z=bz0-160+R()*(bz1-bz0+320);if(nearTrack(x,z,W+24+R()*20)||SX(x,z)||Math.hypot(x-pts[0][0],z-pts[0][1])<70)continue;c2++;
      const sc=1.1+R()*1.6,gc=SNOW?[.12,.28,.18]:[.08+R()*.07,.28+R()*.14,.1+R()*.05];G.cyl(g,[x,0,z],[x,2.2*sc,z],.28*sc,.34*sc,[.33,.22,.13],20,5);G.cyl(g,[x,1.5*sc,z],[x,6.6*sc,z],2.3*sc,.05,gc,20,6);G.cyl(g,[x,4*sc,z],[x,9.2*sc,z],1.6*sc,.05,gc.map(v=>v*1.1),20,6);if(SNOW)G.cyl(g,[x,5.4*sc,z],[x,9.3*sc,z],1.3*sc,.04,[.95,.97,1],20,6);if(c2%60==0)chk()}}
  push();
  /* πέτρινος τοίχος και μικρό ρυάκι-γεφυράκι κοντά στη λίμνη */
  for(let k=0;k<3;k++){const q=rndNear(W+8,W+14);if(!q)continue;const j=q[2],Tn=tan[j],Nr=nrm[j];for(let m=0;m<7;m++){const o=(m-3)*2.6;G.box(g,q[0]+Tn[0]*o,.45,q[1]+Tn[1]*o,2.7,.9,.7,[.5+R()*.1,.5+R()*.08,.48],20)}}
  push();
  /* βουνά και σύννεφα */
  const cx=(bx0+bx1)/2,cz=(bz0+bz1)/2;
  for(let i=0;i<16;i++){const a=i/16*Math.PI*2+R()*.2,r=640+R()*180,h=110+R()*170,col=DES?[.62+R()*.1,.42+R()*.06,.3]:SNOW?[.82+R()*.08,.88+R()*.06,.95]:[.36+R()*.12,.42+R()*.1,.5+R()*.1];
    R()}
  for(let i=0;i<14;i++){const a=R()*Math.PI*2,r=120+R()*620,y=140+R()*90,s=26+R()*34;[[0,0,1],[.8,.1,.7],[-.8,0,.8],[.2,.3,.6]].forEach(q=>G.sphere(g,cx+Math.cos(a)*r+q[0]*s,y+q[1]*s*.3,cz+Math.sin(a)*r+q[2]*s*.4,s*q[2],s*.32*q[2],s*q[2]*.8,[1,1,1],19.7,6))}
  push();
  /* v336: αμμόλοφοι και βράχινα πλατώματα στην έρημο (πάντα έξω από το όριο W+38 της οδήγησης) */
  if(DES){const Q=rnd(4711+Math.round(bx0*7+bz1*3)),wind=Q()*6.28,used=[],free=(x,z,r)=>dTrack(x,z)[0]>W+39+r&&!used.some(o=>Math.hypot(o[0]-x,o[1]-z)<(o[2]+r)*.72);
    const sm=t=>{t=t<0?0:t>1?1:t;return t*t*(3-2*t)},tri=(A,B,C,c)=>{const ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=C[0]-A[0],vy=C[1]-A[1],vz=C[2]-A[2];let n=[uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx];const l=Math.hypot(n[0],n[1],n[2]);if(l<1e-6)return;if(n[1]<0){n=[-n[0],-n[1],-n[2]];const t=B;B=C;C=t}n=[n[0]/l,n[1]/l,n[2]/l];const o=g.p.length/3;g.v(A,n,c,20);g.v(B,n,c,20);g.v(C,n,c,20);g.i.push(o,o+1,o+2)};
    const dune=(x,z,L,D,H,an)=>{const nu=12,nv=8,ca=Math.cos(an),sa=Math.sin(an),V=[];for(let i=0;i<=nu;i++){const r=[],u=i/nu*2-1;for(let j=0;j<=nv;j++){const v=j/nv*2-1,c=.3,e=1-u*u,h=v<c?sm((v+1)/(1+c)):sm((1-v)/(1-c)),in_=i>0&&i<nu&&j>0&&j<nv,jx=in_?(Q()-.5)*.09:0,jz=in_?(Q()-.5)*.12:0,a=(u+jx)*L,b=(v*(.35+.65*e)+jz+u*u*.75)*D;r.push([x+ca*a-sa*b,-.15+H*Math.pow(e,1.15)*h*(in_?.9+Q()*.2:1),z+sa*a+ca*b])}V.push(r)}
      for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const t=.93+Q()*.12,lee=j>=5?.9:1,c=[.93*t*lee,.66*t*lee,.36*t*lee],A=V[i][j],B=V[i+1][j],C=V[i+1][j+1],E2=V[i][j+1];if((i+j)&1){tri(A,B,C,c);tri(A,C,E2,c)}else{tri(A,B,E2,c);tri(B,C,E2,c)}}};
    const mesa=(x,z,r,H)=>{const n=11,rs=[1.5,1.12,.98,.9,.94,.8],hs=[-.02,.2,.42,.62,.86,1],J=[];for(let k=0;k<n;k++)J.push(.82+Q()*.36);const P=(l,k)=>{const a=k%n/n*6.283,w=r*rs[l]*J[k%n];return[x+Math.cos(a)*w,H*hs[l],z+Math.sin(a)*w]};
      const CC=[[.8,.52,.29],[.62,.37,.2],[.72,.44,.24],[.55,.32,.18],[.7,.43,.24]];for(let l=0;l<5;l++)for(let k=0;k<n;k++){const t=.92+Q()*.14,c=CC[l].map(q=>q*t),A=P(l,k),B=P(l,k+1),C=P(l+1,k+1),D=P(l+1,k),o=g.p.length/3,m=(k+.5)/n*6.283,nn=[Math.cos(m)*.92,l===0?.55:.18,Math.sin(m)*.92];[A,B,C,D].forEach(v=>g.v(v,nn,c,20));g.i.push(o,o+2,o+1,o,o+3,o+2)}
      for(let k=0;k<n;k++)tri([x,H*1.01,z],P(5,k),P(5,k+1),[.82,.55,.32])};
    for(let k=0,t=0;k<7&&t<200;t++){const a=Q()*6.28,d=110+Q()*330,x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d,r=16+Q()*20;if(!free(x,z,r*1.5))continue;used.push([x,z,r*1.7]);mesa(x,z,r,18+Q()*30);k++}
    chk();
    for(let k=0,t=0;k<84&&t<2600;t++){const nr=k<46,L=nr?14+Q()*20:24+Q()*30;let x,z;if(nr){const i=Math.floor(Q()*N),o=(Q()<.5?-1:1)*(W+40+L*.7+Q()*38);x=pts[i][0]+nrm[i][0]*o;z=pts[i][1]+nrm[i][1]*o}else{x=bx0-240+Q()*(bx1-bx0+480);z=bz0-240+Q()*(bz1-bz0+480)}if(!free(x,z,L*.7)){if(nr&&t>1500)k=46;continue}used.push([x,z,L]);dune(x,z,L,L*(.42+Q()*.22),L*(.27+Q()*.15),wind+(Q()-.5)*.7);k++;chk()}
    push()}
  /* v337: πόλη με μοντέλα (Kenney City Kit, Quaternius – CC0): σειρές κτιρίων, ουρανοξύστες, ορίζοντας, φανάρια */
  if(CITY&&window.CIT&&!T.brake){const K=window.CIT,MC={},Q=rnd(977+(typeof T.seed==="number"?T.seed:5)*31),bin=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a.buffer};
    const mod=k=>{if(MC[k])return MC[k];const m=K.m[k],P=new Int16Array(bin(m.p)),I=new Uint16Array(bin(m.i)),C=new Uint8Array(bin(m.c)),v=[],n=[],c=[],id=[],H=new Map(),q=1/m.s;
      for(let t=0;t<C.length;t++){const p=[0,1,2].map(j=>{const o=I[t*3+j]*3;return[P[o]*q,P[o+1]*q,P[o+2]*q]}),ux=p[1][0]-p[0][0],uy=p[1][1]-p[0][1],uz=p[1][2]-p[0][2],wx=p[2][0]-p[0][0],wy=p[2][1]-p[0][1],wz=p[2][2]-p[0][2];let nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
        const kk=Math.round(nx*20)+","+Math.round(ny*20)+","+Math.round(nz*20)+","+C[t];for(let j=0;j<3;j++){const key=I[t*3+j]+"|"+kk;let x=H.get(key);if(x===undefined){x=c.length;H.set(key,x);v.push(p[j]);n.push([nx,ny,nz]);c.push(C[t])}id.push(x)}}
      return MC[k]={v,n,c,id,d:m.d}};
    const put=(k,x,z,fx,fz,sc,tint)=>{const m=mod(k),rx=fz,rz=-fx,PL=[tint,tint.map(q=>q*.5+.06),Q()<.12?[1,.86,.5]:[.45,.68,.88],[.16,.18,.23],[tint[2]*.5+.1,tint[0]*.35+.25,.34],[.45,.68,.88]];if(g.p.length/3+m.v.length>60000)push();const o=g.p.length/3;
      for(let i=0;i<m.v.length;i++){const p=m.v[i],n=m.n[i],q=m.c[i],col=q<8?PL[q]:K.pal[q-8].map(e=>e/255);g.v([x+(rx*p[0]+fx*p[2])*sc,p[1]*sc,z+(rz*p[0]+fz*p[2])*sc],[rx*n[0]+fx*n[2],n[1],rz*n[0]+fz*n[2]],col,20,[0,0])}for(let i=0;i<m.id.length;i++)g.i.push(o+m.id[i])};
    const TN=[[.93,.88,.78],[.8,.47,.36],[.88,.72,.5],[.62,.72,.8],[.72,.4,.33],[.9,.9,.88],[.66,.74,.62],[.95,.8,.62],[.55,.6,.7],[.83,.63,.55]],OB=[];
    const sat=(a,b)=>{for(const[q,w]of[[a,b],[b,a]])for(const ax of[[q.f[0],q.f[1]],[q.f[1],-q.f[0]]]){const hf=o=>Math.abs(o.f[0]*ax[0]+o.f[1]*ax[1])*o.hd+Math.abs(o.f[1]*ax[0]-o.f[0]*ax[1])*o.hw;if(Math.abs((q.x-w.x)*ax[0]+(q.z-w.z)*ax[1])>hf(q)+hf(w))return false}return true};
    const fit=(x,z,f,hw,hd,clr)=>{const o={x,z,f,hw,hd};if(T.sc&&T.scD(x,z)<T.sc.w+Math.hypot(hw,hd)+1)return null;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(dTrack(x+f[1]*hw*a+f[0]*hd*b,z-f[0]*hw*a+f[1]*hd*b)[0]<W+clr)return null;return OB.some(q=>sat(o,q))?null:o};
    const okB=i=>{const j=((i%N)+N)%N;return j>20&&j<N-20&&!(j>=tun[0]-12&&j<=tun[1]+12)};let lt=-1;
    const row=(keys,s0,s1,o0,o1,gap,clr)=>[-1,1].forEach(sd=>{for(let i=22;i<N-20;){if(!okB(i)){i+=4;continue}const k=keys[Math.floor(Q()*keys.length)],d=K.m[k].d,sc=s0+Q()*(s1-s0),w=d[0]*sc,dp=d[2]*sc,j=i%N,f=[-nrm[j][0]*sd,-nrm[j][1]*sd],of=(W+o0+Q()*(o1-o0)+dp/2)*sd,x=pts[j][0]+nrm[j][0]*of,z=pts[j][1]+nrm[j][1]*of,o=fit(x,z,f,w/2+.6,dp/2+.6,clr);
        if(!o){i+=3;continue}OB.push(o);let t=Math.floor(Q()*TN.length);if(t===lt)t=(t+3)%TN.length;lt=t;put(k,x,z,f[0],f[1],sc,TN[t]);
        if(clr<12&&Q()<.16){const r=[f[1],-f[0]],u=w/2+1.6;put("DU",x+r[0]*u+f[0]*(dp/2-1.5),z+r[1]*u+f[1]*(dp/2-1.5),f[0],f[1],.95,[1,1,1])}
        i+=Math.max(3,Math.ceil((w+gap+Q()*gap*2)/SP))}});
    row(["S1","S2","S3","S4","S5","S6","L3","L7","S2","S4","L1","L6","K5","L2"],8.6,10,11,13.5,3,9.5);
    row(["K1","K2","K3","K4","K6","L5","L4","K3","K6"],10,13,30,42,12,24);
    /* ορίζοντας: απλοί όγκοι μακριά */
    for(let k=0,t=0;k<70&&t<900;t++){const a=Q()*6.283,r=90+Q()*300,x=(bx0+bx1)/2+Math.cos(a)*((bx1-bx0)/2+r),z=(bz0+bz1)/2+Math.sin(a)*((bz1-bz0)/2+r),q="F"+(1+Math.floor(Q()*11)),d=K.m[q].d,sc=20+Q()*16+r*.03,an=Math.floor(Q()*4)*1.5708+.2,o=fit(x,z,[Math.sin(an),Math.cos(an)],d[0]*sc/2+2,d[2]*sc/2+2,60);if(!o)continue;OB.push(o);put(q,x,z,Math.sin(an),Math.cos(an),sc,[.6+Q()*.2,.64+Q()*.16,.72+Q()*.12]);k++}
    /* φανάρια στις διαβάσεις */
    const XS=[];for(let k=0;k<5;k++){let ba=-1;for(let e=0;e<56&&ba<0;e++){const a=110+k*122+(e%2?1:-1)*(e>>1);if(!okB(a)||(T.bridge!=null&&Math.abs(a-T.bridge)<22)||XS.some(q=>Math.abs(q-a)<50)||(T.obs||[]).some(o=>!o.dyn&&Math.abs(o.i-a)<7))continue;let c=0;for(let q=-4;q<=4;q++)c=Math.max(c,Math.abs(T.curv[(a+q+N)%N]));if(c<.007)ba=a}if(ba<0)continue;XS.push(ba);
      const a=ba,P=pts[a],Nr=nrm[a],Tn=tan[a];for(let b=-6;b<=6;b++){const q=(u,v)=>[P[0]+Nr[0]*u+Tn[0]*v,.028,P[1]+Nr[1]*u+Tn[1]*v];G.quad(g,q(b*1.05-.35,-1.6),q(b*1.05+.35,-1.6),q(b*1.05+.35,1.6),q(b*1.05-.35,1.6),[0,1,0],[.95,.95,.95],20.3)}
      {const m=mod("TL"),lo=m.v.filter(p=>p[1]<.3),px=lo.reduce((q,p)=>q+p[0],0)/lo.length,pz=lo.reduce((q,p)=>q+p[2],0)/lo.length,sc=1.5;[1,-1].forEach(sd=>{let f=[Tn[0],Tn[1]],dt=f[1]*Nr[0]-f[0]*Nr[1];if(dt*px*sd<0){f=[-Tn[0],-Tn[1]];dt=-dt}const of=(W+2.2)*sd-dt*px*sc,al=-sd*3-(f[0]*Tn[0]+f[1]*Tn[1])*pz*sc;put("TL",P[0]+Nr[0]*of+Tn[0]*al,P[1]+Nr[1]*of+Tn[1]*al,f[0],f[1],sc,[1,1,1])})}}
    T.xs=XS;
    /* κρουνοί */
    for(let i=40;i<N-20;i+=61){if(!okB(i))continue;const sd=(i%2)?1:-1,x=pts[i][0]+nrm[i][0]*sd*(W+1.9),z=pts[i][1]+nrm[i][1]*sd*(W+1.9),c=[.85,.1,.08];G.cyl(g,[x,0,z],[x,.16,z],.27,.27,c,20,8);G.cyl(g,[x,.16,z],[x,.72,z],.18,.17,c,20,8);G.sphere(g,x,.74,z,.2,.17,.2,c,20,7);G.cyl(g,[x-.32,.5,z],[x+.32,.5,z],.08,.08,[.9,.75,.2],20,6)}
    push()}
  /* v341: γυάλινο τούνελ μέσα σε υποβρύχιο κόσμο (δάσος). Ψάρια: Quaternius, βυθός: Kenney Nature Kit – CC0 */
  if(AQ){const Q=rnd(5511+(typeof T.seed==="number"?T.seed:4)),Rr=W+2.4,H0=2.2,K=18,a0=tun[0],a1=tun[1],HW=AHW,HH=AHH;push();
    const at=(i,x,y)=>{const j=((i%N)+N)%N;return[pts[j][0]+nrm[j][0]*x,y,pts[j][1]+nrm[j][1]*x]};
    const WC=y=>{const u=Math.min(1,y/HH);return[.01+.07*u,.1+.42*u*u+.1*u,.2+.5*u+.05*u*u]};
    const shell=(hw,hh,colf,kind,up)=>{const o=g.p.length/3;for(let i=a0;i<=a1;i+=2){const j=i%N,Nr=nrm[j];for(let a=0;a<=K;a++){const t=a/K*Math.PI,x=Math.cos(t)*hw,y=Math.sin(t)*hh,sg=up?1:-1;g.v(at(i,x,y),[Nr[0]*Math.cos(t)*sg,Math.sin(t)*sg,Nr[1]*Math.cos(t)*sg],colf(y,i,a),kind,[0,0])}}
      const m=(a1-a0)/2;for(let i=0;i<m;i++)for(let a=0;a<K;a++){const q=o+i*(K+1)+a;g.i.push(q,q+1,q+K+1,q+1,q+K+2,q+K+1)}};
    shell(HW-.8,HH-.8,y=>WC(y),26,false);
    shell(HW,HH,(y,i,a)=>{const v=((i*7+a*13)%9)/9;return[.2+v*.07,.42+v*.12,.13+v*.04]},20,true);
    /* μέτωπα στις δύο εισόδους: βράχος έξω, νερό μέσα */
    [[a0,-1],[a1,1]].forEach(([i,dir])=>{const Tn=tan[i%N],ring=(off,colf,kind)=>{const o=g.p.length/3,n=[Tn[0]*dir*(kind===26?-1:1),0,Tn[1]*dir*(kind===26?-1:1)],mv=p=>[p[0]+Tn[0]*dir*off,p[1],p[2]+Tn[1]*dir*off],pr=[];
        pr.push([[Rr+.3,0],[HW,0]]);for(let a=0;a<=K;a++){const t=a/K*Math.PI;pr.push([[Math.cos(t)*(Rr+.3),H0+Math.sin(t)*(Rr*.62+.3)],[Math.cos(t)*HW,Math.sin(t)*HH]])}pr.push([[-Rr-.3,0],[-HW,0]]);
        pr.forEach(([p,q],k)=>{const M=[(p[0]+q[0])/2,(p[1]+q[1])/2];[p,M,q].forEach(v=>g.v(mv(at(i,v[0],v[1])),n,colf(v[1],k),kind,[0,0]))});
        for(let k=0;k<pr.length-1;k++){const q=o+k*3;[0,1].forEach(h=>g.i.push(q+h,q+h+1,q+h+3,q+h+1,q+h+4,q+h+3))}};
      ring(.3,(y,k)=>{const v=((k*5+Math.round(y*3))%7)/7;return[.42+v*.1,.39+v*.08,.34+v*.07]},20);ring(-.3,y=>WC(y),26);
      for(let a=0;a<=K;a++){const t=a/K*Math.PI,c=at(i,Math.cos(t)*HW*.97,Math.sin(t)*HH*.97);G.sphere(g,c[0]+Tn[0]*dir*.2,c[1],c[2]+Tn[1]*dir*.2,1.5+Q()*.8,1.2+Q()*.8,1.5+Q()*.8,a%4===1?[.2+Q()*.08,.44+Q()*.1,.16]:[.34+Q()*.08,.33+Q()*.07,.3],20,7)}});
    push();
    /* δέντρα πάνω στον λόφο */
    for(let k=0;k<26;k++){const i=a0+4+Math.floor(Q()*(a1-a0-8)),t=.22+Q()*.56,a=t*Math.PI,c=at(i,Math.cos(a)*HW,Math.sin(a)*HH-.3);if(NT)NT.place(g,["CommonTree_3","PineTree_1","CommonTree_5","PineTree_4"][k%4],c[0],c[1],c[2],2.2+Q(),Q()*6.28,1.3,null);chk()}
    push();
    /* βυθός */
    [-1,1].forEach(sd=>{const o=g.p.length/3;for(let i=a0;i<=a1;i++){[[Rr+.2,.05],[Rr+7,.35],[HW-.9,.1]].forEach(([l,y],k)=>g.v(at(i,sd*l,y),[0,1,0],[[.6,.56,.4],[.5,.52,.4],[.2,.32,.34]][k],20,[0,0]))}
      for(let i=0;i<a1-a0;i++){const q=o+i*3;[0,1].forEach(h=>g.i.push(q+h,q+h+1,q+h+3,q+h+1,q+h+4,q+h+3))}});
    const SEA=window.SEA,dec=b=>{const x=atob(b),u=new Uint8Array(x.length);for(let i=0;i<x.length;i++)u[i]=x.charCodeAt(i);return u.buffer};
    const put=(k,x,y,z,an,sc,tint)=>{const m=SEA.m[k],P=new Int16Array(dec(m.p)),I=new Uint16Array(dec(m.i)),C=new Uint8Array(dec(m.c)),q=sc/m.s,ca=Math.cos(an),sa=Math.sin(an);if(g.p.length/3+C.length*3>60000)push();
      for(let t=0;t<C.length;t++){const p=[0,1,2].map(j=>{const o=I[t*3+j]*3,px=P[o]*q,py=P[o+1]*q,pz=P[o+2]*q;return[x+px*ca+pz*sa,y+py,z-px*sa+pz*ca]}),u=[0,1,2].map(j=>p[1][j]-p[0][j]),v=[0,1,2].map(j=>p[2][j]-p[0][j]);let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(n[0],n[1],n[2])||1;n=n.map(e=>e/l);
        const c=SEA.pal[C[t]-1].map((e,j)=>e/255*(tint?tint[j]:1)),o=g.p.length/3;p.forEach(e=>g.v(e,n,c,20,[0,0]));g.i.push(o,o+1,o+2)}};
    const ST=[.8,.95,1],RK=[.62,.68,.78],PG=[.55,1,.6],len=a1-a0;
    const spot=(u,sd,l,k,sc,tint,y)=>{const c=at(a0+Math.round(u*len),sd*l,y||.1);put(k,c[0],c[1],c[2],Q()*6.28,sc,tint)};
    spot(.14,1,Rr+6,"HD",1.2,ST);spot(.3,-1,Rr+5,"CO",1,ST);spot(.34,-1,Rr+9,"CD",1.1,ST);spot(.38,-1,Rr+5.5,"BL",1,ST);spot(.5,1,Rr+8,"RG",1.3,ST);spot(.62,-1,Rr+7,"CN",1.2,[.75,.7,.65],.5);spot(.7,1,Rr+5,"OB",1,ST);spot(.74,1,Rr+10,"CD",1,ST);spot(.86,-1,Rr+6,"HD",1.4,ST);
    for(let k=0;k<22;k++){const sd=k%2?1:-1;spot(.04+Q()*.92,sd,Rr+9+Q()*9,["RA","RB","RL"][k%3],.6+Q()*.8,RK)}
    for(let k=0;k<70;k++){const sd=k%2?1:-1;spot((k+Q())/70,sd,Rr+1.8+Q()*13,k%3?"PB":"PL",.6+Q()*.9,PG);if(k%8===0)chk()}
    /* φύκια και κοράλλια */
    for(let k=0;k<60;k++){const sd=k%2?1:-1,c=at(a0+1+Math.floor(Q()*(len-2)),sd*(Rr+2+Q()*15),0),h=2.5+Q()*5,col=[.12+Q()*.1,.45+Q()*.25,.2];let pv=[c[0],0,c[2]];for(let n=1;n<=5;n++){const nx=[c[0]+Math.sin(n*1.3+k)*.45,h*n/5,c[2]+Math.cos(n*1.1+k)*.45];G.cyl(g,pv,nx,.16*(1-n/7),.16*(1-(n+1)/7),col,20,4);pv=nx}if(k%10===0)chk()}
    for(let k=0;k<34;k++){const sd=k%2?1:-1,c=at(a0+1+Math.floor(Q()*(len-2)),sd*(Rr+1.6+Q()*8),0),col=[[1,.35,.3],[1,.6,.15],[.95,.4,.75],[.65,.4,.95],[1,.85,.25]][k%5];for(let n=0;n<6;n++){const a=n*1.05+k,r=.35+Q()*.7,h=.5+Q()*1.3,e=[c[0]+Math.cos(a)*r,h,c[2]+Math.sin(a)*r];G.cyl(g,[c[0],0,c[2]],e,.14,.09,col,20,5);G.sphere(g,e[0],e[1],e[2],.15,.15,.15,col,20,4)}chk()}
    push()}
  /* v340: χειμερινό χωριό, τελεφερίκ, παγωμένη λίμνη (Kenney Holiday Kit – CC0) */
  if(SP2){const Q=rnd(8123+(typeof T.seed==="number"?T.seed:6)),dT=SP2.dT,at=SP2.at,BL=[[1,.22,.2],[1,.82,.2],[.25,.9,.4],[.3,.6,1],[1,.4,.8]];
    const put=(k,x,z,fx,fz,sc,y)=>{if(g.p.length/3+holMesh(k).v.length>60000)push();holAdd(g,k,x,y||0,z,fx,fz,sc||1)};
    const bulb=(x,y,z,c,r)=>{G.sphere(g,x,y,z,r||.17,r||.17,r||.17,c,4,5);chk()};
    const garland=(i,h)=>{const a=at(i,-1,W+2.6),b=at(i,1,W+2.6);[a,b].forEach(o=>G.cyl(g,[o.x,0,o.z],[o.x,h+1,o.z],.12,.1,[.35,.22,.14],20,6));let pv=null;for(let k=0;k<=30;k++){const u=k/30,x=a.x+(b.x-a.x)*u,z=a.z+(b.z-a.z)*u,y=h+1-Math.sin(u*Math.PI)*1.5;if(pv)G.cyl(g,pv,[x,y,z],.025,.025,[.1,.2,.12],20,3);pv=[x,y,z];if(k>0&&k<30)bulb(x,y-.2,z,BL[k%5],.2)}};
    SP2.vil.forEach((v,vi)=>{v.H.forEach((h,k)=>{put((k+vi)%2?"CB":"CA",h.x,h.z,h.fx,h.fz,1);
        const rx=h.fz,rz=-h.fx,W2=(u,y,f)=>[h.x+rx*u+h.fx*f,y,h.z+rz*u+h.fz*f];
        for(let m=0;m<=16;m++){const u=-4.2+m*.525,y=3.15+(1-Math.abs(u)/4.2)*4.1,q=W2(u,y,2.42);bulb(q[0],q[1],q[2],BL[(m+k)%5],.14)}
        const s1=W2(3.6,0,4.2),s2=W2(-3.4,0,3.8);put(k===1?"P1":"P2",s1[0],s1[2],h.fx,h.fz,1.1);if(k===2)put("SL",s2[0],s2[2],h.tx,h.tz,1.2);chk()});
      const mid=k=>{const q=at(v.i+k*Math.max(2,Math.round(5.5/T.SP)),v.sd,W+7);return dT(q.x,q.z)>W+5.5?q:null};
      let q=mid(1);if(q){put("XT",q.x,q.z,q.fx,q.fz,1.35);put("P1",q.x+q.tx*2.3,q.z+q.tz*2.3,q.fx,q.fz,1);put("P2",q.x-q.tx*2.4,q.z-q.tz*2.4,q.fx,q.fz,1.1);bulb(q.x,9.35,q.z,[1,.9,.3],.4)}
      q=mid(-1);if(q){put("RD",q.x,q.z,q.tx,q.tz,1.25);put("SM",q.x+q.tx*3,q.z+q.tz*3,q.fx,q.fz,1.2)}
      [-2,0,2].forEach(k=>{const l=at(v.i+k*Math.max(2,Math.round(6/T.SP)),v.sd,W+4.9);put("LN",l.x,l.z,l.fx,l.fz,1);bulb(l.x,3.7,l.z,[1,.8,.35],.3)});
      garland(v.i-Math.ceil(17/T.SP),6.2);garland(v.i+Math.ceil(17/T.SP),6.2)});
    const lk=SP2.lake;
    if(lk){const{x,z,r}=lk;G.sphere(g,x,-.02,z,r+2.2,.09,r+2.2,[.96,.98,1],20,18);G.sphere(g,x,.03,z,r,.07,r,[.6,.82,.96],20,24);
      for(let k=0;k<40;k++){const a=Q()*6.28,d=Math.sqrt(Q())*(r-2),an=Q()*3.14,L=.6+Q()*1.8;G.cyl(g,[x+Math.cos(a)*d,.105,z+Math.sin(a)*d],[x+Math.cos(a)*d+Math.cos(an)*L,.105,z+Math.sin(a)*d+Math.sin(an)*L],.02,.02,[.88,.95,1],20,3)}
      for(let k=0;k<16;k++){const a=k/16*6.283,px=x+Math.cos(a)*(r+1.3),pz=z+Math.sin(a)*(r+1.3);G.cyl(g,[px,0,pz],[px,2.6,pz],.07,.07,[.35,.22,.14],20,4);bulb(px,2.75,pz,BL[k%5],.26)}
      for(let k=0;k<5;k++){const a=k*1.26+.5,px=x+Math.cos(a)*(r+3.6),pz=z+Math.sin(a)*(r+3.6);if(dT(px,pz)>W+17)put(k%2?"T1":"XT",px,pz,0,1,.9)}chk()}
    if(SP2.lift){const i=SP2.lift.i,P=pts[i],Nr=nrm[i],Tn=tan[i],H=13,at2=(l,o,y)=>[P[0]+Nr[0]*l+Tn[0]*o,y,P[1]+Nr[1]*l+Tn[1]*o];
      [-58,-(W+9),W+9,58].forEach(l=>{const c=at2(l,0,0);if(dT(c[0],c[2])<W+5)return;G.cyl(g,c,[c[0],H+.6,c[2]],.42,.3,[.34,.38,.46],20,8);G.cyl(g,at2(l,-2.4,H+.35),at2(l,2.4,H+.35),.18,.18,[.86,.14,.16],20,6);G.cyl(g,c,[c[0],1,c[2]],.9,.8,[.96,.98,1],20,8)});
      [-1.9,1.9].forEach(o=>G.cyl(g,at2(-66,o,H),at2(66,o,H),.06,.06,[.12,.13,.16],20,4));
      [-1,1].forEach(sd=>{const c=at2(sd*68,0,0);if(dT(c[0],c[2])>W+8){put("CB",c[0],c[2],-Nr[0]*sd,-Nr[1]*sd,1.05)}});chk()}
    /* χιονισμένα δέντρα και βράχοι του πακέτου κοντά στον δρόμο */
    for(let k=0,t=0;k<60&&t<600;t++){const q=rndNear(W+9,W+38);if(!q)continue;const a=Q()*6.28;put(k%2?"T1":"T2",q[0],q[1],Math.sin(a),Math.cos(a),.85+Q()*.6);k++}
    for(let k=0,t=0;k<12&&t<200;t++){const q=rndNear(W+10,W+30);if(!q)continue;const a=Q()*6.28;put("RK",q[0],q[1],Math.sin(a),Math.cos(a),.6+Q()*.8);k++}
    push()}
  /* v243: έξτρα λεπτομέρεια στις πίστες  */
  {
    const okI=i=>!near(i)&&!(i>=tun[0]-(T.dip?50:10)&&i<=tun[1]+(T.dip?50:10))&&i>26&&i<N-26&&!inZ(i,8)&&!(T.bridge!=null&&Math.abs(i-T.bridge)<30);
    const at=(i,sd,l)=>{const j=((i%N)+N)%N;return[pts[j][0]+nrm[j][0]*sd*l,pts[j][1]+nrm[j][1]*sd*l,tan[j][0],tan[j][1]]};
    const OB=(x,z,tx,tz,L,Wd,h,y0,col,k)=>{const nx=-tz,nz=tx,hl=L/2,hw=Wd/2,P=(a,b,y)=>[x+tx*a+nx*b,y,z+tz*a+nz*b],y1=y0+h;k=k||20;
      G.quad(g,P(-hl,-hw,y0),P(hl,-hw,y0),P(hl,-hw,y1),P(-hl,-hw,y1),[-nx,0,-nz],col,k);G.quad(g,P(hl,hw,y0),P(-hl,hw,y0),P(-hl,hw,y1),P(hl,hw,y1),[nx,0,nz],col,k);
      G.quad(g,P(hl,-hw,y0),P(hl,hw,y0),P(hl,hw,y1),P(hl,-hw,y1),[tx,0,tz],col,k);G.quad(g,P(-hl,hw,y0),P(-hl,-hw,y0),P(-hl,-hw,y1),P(-hl,hw,y1),[-tx,0,-tz],col,k);
      G.quad(g,P(-hl,-hw,y1),P(hl,-hw,y1),P(hl,hw,y1),P(-hl,hw,y1),[0,1,0],col,k)};
    const person=(x,z,col,sk)=>{G.box(g,x,.45,z,.3,.9,.22,[.18,.2,.3],20);G.box(g,x,1.2,z,.44,.62,.26,col,20);G.sphere(g,x,1.72,z,.17,.17,.17,sk||[.9,.7,.55],20,5)};
    const BRIGHT=[[.9,.2,.2],[.2,.5,.9],[.95,.75,.15],[.2,.7,.4],[.8,.3,.8],[.95,.5,.1]];
    /* ελαστικά στις εξωτερικές των στροφών */
    for(let i=2;i<N;i+=1){if(Math.abs(T.curv[i])>.016&&Math.abs(T.curv[(i+N-6)%N])<.016&&Math.abs(T.curv[(i+N-20)%N])<.016){const sd=T.curv[i]>0?-1:1;for(let q=0;q<7;q++){const ii=i+q*2;if(!okI(ii))continue;const a=at(ii,sd,W+2.2);for(let h=0;h<3;h++)G.cyl(g,[a[0],h*.46,a[1]],[a[0],h*.46+.44,a[1]],.5,.5,(q+h)%2?[.95,.95,.95]:[.86,.12,.18],20,8)}chk()}}
    /* διαφημιστικά πάνελ στις ευθείες */
    for(let i=60,k=0;i<N-40;i+=58,k++){if(!okI(i)||Math.abs(T.curv[i])>.006)continue;const sd=k%2?1:-1,a=at(i,sd,W+5.4),c=BRIGHT[k%6];
      [-2.6,2.6].forEach(o=>G.cyl(g,[a[0]+a[2]*o,0,a[1]+a[3]*o],[a[0]+a[2]*o,3.2,a[1]+a[3]*o],.1,.1,[.3,.3,.34],20,5));OB(a[0],a[1],a[2],a[3],6.4,.22,1.9,1.4,c);OB(a[0],a[1],a[2],a[3],6.5,.24,.3,1.4,[1,1,1]);OB(a[0],a[1],a[2],a[3],4.2,.24,.5,2.3,[1,1,1]);chk()}
    if(E===0){
      /* ξύλινος φράχτης */
      for(let s0=80;s0<N-60;s0+=140){const sd=(s0/140|0)%2?1:-1;for(let q=0;q<16;q++){const i=s0+q*2;if(!okI(i))continue;const a=at(i,sd,W+6.3);G.cyl(g,[a[0],0,a[1]],[a[0],1.2,a[1]],.09,.09,[.42,.28,.16],20,5);if(q<15){const b=at(i+2,sd,W+6.3);[.5,.95].forEach(y=>G.cyl(g,[a[0],y,a[1]],[b[0],y,b[1]],.05,.05,[.55,.38,.22],20,4))}}chk()}
      /* κούτσουρα και μανιτάρια */
      for(let k=0;k<26;k++){const i=30+Math.floor(R()*(N-60));if(!okI(i))continue;const sd=R()<.5?-1:1,a=at(i,sd,W+4+R()*9);if(R()<.5){G.cyl(g,[a[0],0,a[1]],[a[0],.55,a[1]],.34,.34,[.4,.27,.16],20,7);G.cyl(g,[a[0],.55,a[1]],[a[0],.57,a[1]],.28,.28,[.8,.65,.42],20,7)}else for(let m=0;m<3;m++){const x=a[0]+(R()-.5)*1.4,z=a[1]+(R()-.5)*1.4,s=.6+R()*.6;G.cyl(g,[x,0,z],[x,.4*s,z],.07*s,.07*s,[.92,.9,.82],20,5);G.sphere(g,x,.42*s,z,.26*s,.14*s,.26*s,[.85,.16,.14],20,6)}}
      /* λουλούδια */
      for(let k=0;k<60;k++){const i=30+Math.floor(R()*(N-60));if(!okI(i))continue;const a=at(i,R()<.5?-1:1,W+3.2+R()*6),c=[[1,.9,.2],[.95,.4,.6],[.95,.95,.98],[.6,.5,.95]][k%4];for(let m=0;m<4;m++)G.sphere(g,a[0]+(R()-.5)*1.4,.2,a[1]+(R()-.5)*1.4,.11,.11,.11,c,20,4)}
    }
    if(E===1){
      /* στύλοι τηλεφώνου με καλώδια */
      const pole=[];for(let i=40;i<N-30;i+=26){if(!okI(i)||!okI(i+26)){pole.push(null);continue}const a=at(i,-1,W+6.5);pole.push(a);G.cyl(g,[a[0],0,a[1]],[a[0],8.2,a[1]],.16,.12,[.45,.32,.2],20,5);OB(a[0],a[1],a[2],a[3],.2,2.6,.22,7.7,[.4,.28,.18])}
      for(let k=0;k+1<pole.length;k++){const a=pole[k],b=pole[k+1];if(!a||!b)continue;[-1.1,0,1.1].forEach(o=>{G.cyl(g,[a[0]-a[3]*o,7.9,a[1]+a[2]*o],[b[0]-b[3]*o,7.9,b[1]+b[2]*o],.03,.03,[.1,.1,.12],20.1,3)})}
      /* ξερά χόρτα, τσουκνίδες, κρανία ζώων, βαρέλια */
      for(let k=0;k<30;k++){const i=30+Math.floor(R()*(N-60));if(!okI(i))continue;const a=at(i,R()<.5?-1:1,W+3.5+R()*10);if(k%3===0){G.sphere(g,a[0],.5,a[1],.55,.5,.55,[.62,.5,.3],20,5)}else if(k%3===1){for(let m=0;m<5;m++)G.cyl(g,[a[0]+(R()-.5),0,a[1]+(R()-.5)],[a[0]+(R()-.5)*1.3,.7,a[1]+(R()-.5)*1.3],.03,.01,[.7,.6,.3],20,3)}else{G.cyl(g,[a[0],0,a[1]],[a[0],1,a[1]],.4,.4,[.55,.25,.15],20,8);G.cyl(g,[a[0],.4,a[1]],[a[0],.45,a[1]],.43,.43,[.25,.25,.28],20,8)}}
    }
    if(E===2){
      /* πάγκοι χιονιού κατά μήκος του δρόμου */
      for(let i=28;i<N-26;i+=5){if(!okI(i))continue;[-1,1].forEach(sd=>{const a=at(i,sd,W+3.4+R()*.5);G.sphere(g,a[0],.3,a[1],1.8+R()*.5,.7,1.3,[.96,.97,1],20,5)});if(i%30===3)chk()}
      /* φράχτες χιονιού (πορτοκαλί) και χιονάνθρωποι */
      for(let s0=70;s0<N-60;s0+=150){const sd=(s0/150|0)%2?1:-1;for(let q=0;q<12;q++){const i=s0+q*2;if(!okI(i))continue;const a=at(i,sd,W+6);G.cyl(g,[a[0],0,a[1]],[a[0],1.5,a[1]],.07,.07,[.35,.25,.15],20,4);if(q<11){const b=at(i+2,sd,W+6);G.quad(g,[a[0],.4,a[1]],[b[0],.4,b[1]],[b[0],1.4,b[1]],[a[0],1.4,a[1]],[0,0,1],[.95,.5,.12],20)}}chk()}
      for(let k=0;k<(SP2?0:7);k++){const i=60+Math.floor(R()*(N-120));if(!okI(i))continue;const a=at(i,R()<.5?-1:1,W+7+R()*6);G.sphere(g,a[0],.7,a[1],.8,.7,.8,[.97,.98,1],20,7);G.sphere(g,a[0],1.7,a[1],.58,.52,.58,[.97,.98,1],20,7);G.sphere(g,a[0],2.45,a[1],.4,.36,.4,[.97,.98,1],20,7);G.cyl(g,[a[0],2.52,a[1]],[a[0]+.45,2.45,a[1]+.1],.07,.01,[1,.5,.1],20,5);G.cyl(g,[a[0],2.74,a[1]],[a[0],3.15,a[1]],.28,.28,[.15,.15,.2],20,7);G.cyl(g,[a[0],2.74,a[1]],[a[0],2.78,a[1]],.46,.46,[.15,.15,.2],20,7)}
      /* στύλοι φωτισμού */
      for(let i=40;i<N-30;i+=22){if(!okI(i))continue;const a=at(i,1,W+4.2);G.cyl(g,[a[0],0,a[1]],[a[0],5.4,a[1]],.1,.08,[.3,.32,.38],20,5);G.sphere(g,a[0],5.6,a[1],.34,.34,.34,[1,.95,.75],4,5)}
    }
    if(E===3){
      /* παρκαρισμένα αυτοκίνητα */
      for(let k=0,i=34;i<N-30;i+=19,k++){if(!okI(i)||Math.abs(T.curv[i])>.012)continue;const a=at(i,k%2?1:-1,W+6.4),c=[[.8,.16,.16],[.2,.4,.8],[.9,.9,.92],[.15,.15,.18],[.9,.7,.1],[.2,.6,.4]][k%6];
        OB(a[0],a[1],a[2],a[3],4.2,1.8,.7,.35,c);OB(a[0]-a[2]*.3,a[1]-a[3]*.3,a[2],a[3],2.2,1.6,.6,1.05,[c[0]*.6+.2,c[1]*.6+.25,c[2]*.6+.3]);[[1.4,-.9],[-1.4,-.9],[1.4,.9],[-1.4,.9]].forEach(([u,v])=>{const wx=a[0]+a[2]*u-a[3]*v,wz=a[1]+a[3]*u+a[2]*v;G.sphere(g,wx,.32,wz,.34,.34,.34,[.08,.08,.1],20,5)});chk()}
      /* στάσεις λεωφορείου με επιβάτες */
      for(let i=100;i<N-60;i+=170){if(!okI(i)||Math.abs(T.curv[i])>.01)continue;const sd=(i/170|0)%2?1:-1,a=at(i,sd,W+4.6);OB(a[0],a[1],a[2],a[3],4.4,1.1,.14,2.6,[.2,.45,.7]);[-2,2].forEach(o=>G.cyl(g,[a[0]+a[2]*o,0,a[1]+a[3]*o],[a[0]+a[2]*o,2.7,a[1]+a[3]*o],.06,.06,[.3,.32,.36],20,5));OB(a[0]+a[3]*sd*-.5,a[1]-a[2]*sd*-.5,a[2],a[3],4.2,.06,1.6,.8,[.6,.82,.92]);OB(a[0],a[1],a[2],a[3],1.8,.4,.1,.5,[.45,.3,.2]);
        for(let p=0;p<3;p++)person(a[0]+a[2]*(p-1)*.9+a[3]*sd*.7,a[1]+a[3]*(p-1)*.9-a[2]*sd*.7,BRIGHT[(i+p)%6],p===1?[.55,.38,.28]:null);chk()}
      /* φανάρια στις διαβάσεις και πεζοί που περιμένουν */
      for(let k=0;k<4;k++){const a0=150+k*160,j=a0%N;if(Math.abs(T.curv[j])>.006||inZ(a0,18)||(a0>=tun[0]-(T.dip?52:12)&&a0<=tun[1]+(T.dip?52:12))||(T.bridge!=null&&Math.abs(a0-T.bridge)<30))continue;[-1,1].forEach(sd=>{const a=at(a0-3,sd,W+3.2);G.cyl(g,[a[0],0,a[1]],[a[0],4.2,a[1]],.07,.07,[.25,.26,.3],20,5);OB(a[0],a[1],a[2],a[3],.3,.3,1.1,3.2,[.1,.1,.12]);[[3.95,[1,.15,.1]],[3.7,[1,.8,.1]],[3.45,[.15,.9,.3]]].forEach(([y,c],q)=>G.sphere(g,a[0],y,a[1],.1,.1,.1,c,q===0?4:20,5));for(let p=0;p<2;p++)person(a[0]+a[2]*(p?.6:-.5),a[1]+a[3]*(p?.6:-.5),BRIGHT[(k+p+sd+2)%6])});chk()}
      /* δέντρα σε γλάστρες και παγκάκια */
      for(let i=36;i<N-30;i+=24){if(!okI(i))continue;const a=at(i,i%48?1:-1,W+3.7);G.cyl(g,[a[0],0,a[1]],[a[0],.5,a[1]],.5,.42,[.5,.32,.2],20,7);G.cyl(g,[a[0],.5,a[1]],[a[0],2.2,a[1]],.11,.09,[.4,.28,.18],20,5);G.sphere(g,a[0],3.1,a[1],1.1,1.05,1.1,[.22+R()*.1,.5+R()*.12,.2],20,6)}
      for(let i=50;i<N-30;i+=44){if(!okI(i)||Math.abs(T.curv[i])>.01)continue;const a=at(i,i%88?-1:1,W+3.2);OB(a[0],a[1],a[2],a[3],1.8,.5,.1,.5,[.5,.32,.2]);OB(a[0],a[1],a[2],a[3],1.8,.1,.5,.6,[.5,.32,.2]);if(i%2===0)person(a[0]+a[2]*.4,a[1]+a[3]*.4,BRIGHT[i%6])}
    }
    push()
  }
  /* v342: βυθίζουμε ό,τι βρίσκεται πάνω στη διαδρομή και χτίζουμε τις δεξαμενές στις ράμπες */
  if(T.dip){const{a,b,R,D}=T.dip,dipAt=dipFn(T);push();
    parts.forEach(pt=>{const q=pt.g;if(!q||pt.sky)return;const P=q.p;for(let v=0;v<q.k.length;v++){if(q.k[v]===22)continue;const d=dipAt(P[v*3],P[v*3+2]);if(d)P[v*3+1]+=d}});
    const Q=rnd(9917+(typeof T.seed==="number"?T.seed:4)),PW=17,BY=-D-.3,at=(i,x,y)=>{const j=((i%N)+N)%N;return[pts[j][0]+nrm[j][0]*x,y,pts[j][1]+nrm[j][1]*x]};
    const WC=y=>{const u=clamp((y+D)/D,0,1);return[.02+.08*u,.16+.34*u,.3+.42*u]};
    const strip=(i0,i1,pf,cf,kind,nf)=>{if(g.p.length/3>52000)push();const o=g.p.length/3;let m=0;for(let i=i0;i<=i1;i++){const A=pf(i);A.forEach((v,k)=>g.v(v,nf(i,k),cf(i,k),kind,[0,0]));m=A.length}for(let i=0;i<i1-i0;i++)for(let k=0;k<m-1;k++){const c=o+i*m+k;g.i.push(c,c+1,c+m,c+1,c+m+1,c+m)}};
    const up=()=>[0,1,0],side=sd=>i=>{const j=((i%N)+N)%N;return[-nrm[j][0]*sd,0,-nrm[j][1]*sd]};
    [[a-R,a],[b,b+R]].forEach(([i0,i1])=>{[-1,1].forEach(sd=>{
        strip(i0,i1,i=>[at(i,sd*PW,BY),at(i,sd*PW,-3.5),at(i,sd*PW,.02)],(i,k)=>WC([BY,-3.5,0][k]),26,side(sd));
        strip(i0,i1,i=>[at(i,sd*(W+2.9),BY),at(i,sd*(W+9),BY+.35),at(i,sd*PW,BY)],(i,k)=>[[.62,.57,.4],[.5,.52,.4],[.2,.32,.34]][k],20,up);
        /* ώμος δρόμου και τοιχίο κάτω από αυτόν */
        strip(i0,i1,i=>[at(i,sd*(W+1.35),T.hy(i)+.01),at(i,sd*(W+2.9),T.hy(i)+.01)],()=>[.55,.56,.6],20,up);
        strip(i0,i1,i=>[at(i,sd*(W+2.9),BY),at(i,sd*(W+2.9),T.hy(i)+.01)],(i,k)=>k?[.5,.52,.56]:[.2,.3,.34],20,(i)=>{const n=side(sd)(i);return[-n[0],0,-n[2]]});
        /* χειρολισθήρας πάνω στο τζάμι + ακτή γύρω από το νερό */
        for(let i=i0;i<i1;i+=3){const top=k=>Math.max(T.hy(k)+1.15,-.2),p=at(i,sd*(W+2.9),top(i)),q=at(Math.min(i1,i+3),sd*(W+2.9),top(Math.min(i1,i+3)));G.cyl(g,p,q,.11,.11,[.75,.86,.9],20,5);G.cyl(g,[p[0],T.hy(i),p[2]],p,.09,.09,[.55,.72,.76],20,5);if(g.p.length/3>56000)push()}
        strip(i0,i1,i=>[at(i,sd*(PW-.2),.03),at(i,sd*(PW+1.6),.09),at(i,sd*(PW+5.5),.02)],(i,k)=>[[.55,.58,.6],[.78,.72,.52],[.66,.66,.42]][k],20,up);
        for(let i=i0+2;i<i1;i+=3){const c=at(i,sd*(PW+.6+Q()*1.2),.1),r=.45+Q()*.7;G.sphere(g,c[0],c[1],c[2],r,r*.7,r,[.45+Q()*.12,.44+Q()*.1,.4],20,6);if(g.p.length/3>56000)push()}
        /* φύκια και κοράλλια στον πυθμένα */
        for(let k=0;k<12;k++){const i=i0+2+Math.floor(Q()*(i1-i0-4)),c=at(i,sd*(W+4.5+Q()*10),0),h=2+Q()*3.6,col=[.12+Q()*.1,.45+Q()*.25,.2];let pv=[c[0],BY,c[2]];for(let n=1;n<=4;n++){const nx=[c[0]+Math.sin(n*1.3+k)*.45,BY+h*n/4,c[2]+Math.cos(n*1.1+k)*.45];G.cyl(g,pv,nx,.17*(1-n/6),.17*(1-(n+1)/6),col,20,4);pv=nx}if(g.p.length/3>54000)push()}
        for(let k=0;k<9;k++){const i=i0+2+Math.floor(Q()*(i1-i0-4)),c=at(i,sd*(W+4+Q()*9),0),col=[[1,.35,.3],[1,.6,.15],[.95,.4,.75],[.65,.4,.95],[1,.85,.25]][k%5];for(let n=0;n<5;n++){const an=n*1.25+k,r=.35+Q()*.7,e=[c[0]+Math.cos(an)*r,BY+.6+Q()*1.3,c[2]+Math.sin(an)*r];G.cyl(g,[c[0],BY,c[2]],e,.15,.09,col,20,5);G.sphere(g,e[0],e[1],e[2],.17,.17,.17,col,20,4)}if(g.p.length/3>54000)push()}
      });
      /* κλείσιμο της δεξαμενής στην αρχή και στο τέλος */
      const ie=i0===a-R?i0:i1,T0=tan[ie%N],od=i0===a-R?-1:1;[-1,1].forEach(sd=>{const p=at(ie,sd*(W+2.9),BY),q=at(ie,sd*PW,BY),P0=[p[0],.02,p[2]],Q0=[q[0],.02,q[2]];G.quad(g,p,q,Q0,P0,[-T0[0]*od,0,-T0[1]*od],WC(-3),26);
        const mv=(v,d,y)=>[v[0]+T0[0]*od*d,y,v[2]+T0[1]*od*d];G.quad(g,mv(P0,0,.03),mv(Q0,0,.03),mv(Q0,3,.02),mv(P0,3,.02),[0,1,0],[.74,.69,.5],20)})});
    /* πρασιά γύρω από τον λόφο */
    [-1,1].forEach(sd=>strip(a,b,i=>[at(i,sd*27.5,.015),at(i,sd*34,.012)],(i,k)=>k?[.3,.5,.18]:[.26,.46,.16],20,up));
    push()}
  push();
  /* ουρανός */
  const sg=new G.Geo();G.sphere(sg,0,0,0,460,460,460,[1,1,1],23,10);parts.push({g:sg,sky:true});
  return parts;
}

/* ============ ΠΑΙΧΝΙΔΙ ============ */
const fmt=t=>{const q=Math.round(t*10),m=Math.floor(q/600),r=(q-m*600)/10;return m+":"+(r<10?"0":"")+r.toFixed(1)};
let G=null;

function start(opts){
  opts=opts||{};if(G){return};
  const P=opts.profile||{},T=makeTrack(opts.seed||0);T.env=opts.env!=null?opts.env:(typeof opts.seed==="number"&&opts.seed>0?Math.abs(opts.seed|0)%4:Math.floor(Math.random()*4));{let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;T.pts.forEach(p=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])});T.bx0=x0;T.bx1=x1;T.bz0=z0;T.bz1=z1}
  ;
  T.stg=!!opts.stage;
  /* v342: δάσος → μακρύτερο γυάλινο τούνελ κάτω από το νερό, με κατηφόρα και ανηφόρα */
  if(T.env===0&&!opts.stage&&!T.brake&&(window.PIM_AQ!=null?window.PIM_AQ:Math.random()<.45)){T.tun=[T.tun[0]-16,T.tun[1]+16];const a=T.tun[0],b=T.tun[1],R=44,D=7;
    T.dip={a,b,R,D,h:i=>{const u=((i%N)+N)%N;return u<=a-R||u>=b+R?0:u<a?-D*smt((u-a+R)/R):u>b?-D*smt((b+R-u)/R):-D}}}
  zoneInit(T,typeof opts.seed==="number"?opts.seed:Math.floor(Math.random()*1e9),!!opts.stage||!!T.brake||!!T.mtn);
  if(T.mtn){const Hh=T.mtn.H;T.hy=i=>{i=clamp(i,0,N-1);const a=Math.floor(i),b=Math.min(N-1,a+1);return Hh[a]+(Hh[b]-Hh[a])*(i-a)};T.cw=W+1.9;mtnDrop(T)}
  if(T.dip){const h0=T.hy;T.hy=i=>h0(i)+(T.dip?T.dip.h(i):0)}
  if(!opts.stage&&!T.brake&&!T.mtn)genObs(T,typeof opts.seed==="number"?opts.seed:Math.floor(Math.random()*1e9));T.tank=/^q-tank/.test((opts.sel||{}).t);T.blast=T.tank||((opts.sel||{}).t==="firetruck"&&((opts.sel||{}).a||[]).indexOf("water")>=0);if(T.env===3&&!opts.stage&&!T.brake)T.cw=W+8.4;if((T.env<=2&&!opts.stage&&!T.brake&&!T.mtn)&&typeof opts.seed==="number")mkShort(T,opts.mp?rnd(opts.seed*31+5):Math.random);let parts=null;const RK=opts.rank==null?17:(opts.stage||T.brake)?Math.max(1,opts.rank):opts.rank;
  const root=document.createElement("div");root.id="rideov";root.innerHTML=`
<style>
#rideov{position:fixed;inset:0;z-index:99999;background:#9dd3f5;touch-action:none;-webkit-user-select:none;user-select:none;font:600 14px system-ui,-apple-system,sans-serif;color:#fff;overflow:hidden}
#rideov .g3c{position:absolute;inset:0;width:100%;height:100%;display:block}
#rideov .hd{position:absolute;pointer-events:none;text-shadow:0 2px 8px rgba(0,0,0,.65)}
#rv-nt{left:max(18px,env(safe-area-inset-left,0px));top:10px;font-size:11px;letter-spacing:.1em;width:220px}
#rv-nt .nbar{height:12px;border-radius:6px;background:rgba(255,255,255,.28);overflow:hidden;margin:3px 0 6px}#rv-nt .nbar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#3b82ff,#7de3ff)}
#rv-nt.lk .nbar i{background:#888}#rv-dr{font-size:12px;font-weight:700}#rv-tl{font-size:10px;opacity:.9;margin-top:3px;letter-spacing:0;font-variant-numeric:tabular-nums}
#rv-pr{position:relative;width:210px;height:10px;border-radius:5px;background:rgba(255,255,255,.3);margin:7px auto 0}#rv-pr i{display:block;height:100%;width:0;border-radius:5px;background:linear-gradient(90deg,#19e6c1,#ffd34d)}#rv-pr b{position:absolute;right:-16px;top:-7px;font-size:17px}
#rv-dl{left:50%;bottom:6px;transform:translateX(-50%);width:100px;height:100px}
#rv-sl{position:absolute;inset:0;pointer-events:none;opacity:0;background:repeating-conic-gradient(from 3deg at 50% 54%,rgba(255,255,255,0) 0 5deg,rgba(255,255,255,.34) 5deg 5.7deg);-webkit-mask-image:radial-gradient(circle at 50% 54%,transparent 34%,#000 88%);mask-image:radial-gradient(circle at 50% 54%,transparent 34%,#000 88%)}
#rv-fire{display:none;position:absolute;right:max(170px,calc(env(safe-area-inset-right,0px) + 160px));bottom:104px;width:62px;height:52px;flex-direction:column;align-items:center;justify-content:center;font-size:22px;line-height:1;border-color:rgba(255,170,60,.95);background:linear-gradient(180deg,#c2541a,#5a1a06);color:#fff}#rv-fire small{font-size:10px;font-weight:800;margin-top:2px}#rv-fire.cool{opacity:.4}
#rv-nw{position:absolute;right:max(96px,calc(env(safe-area-inset-right,0px) + 86px));bottom:104px;width:62px;display:none}
#rv-nb{position:relative;right:auto;bottom:auto;width:62px;height:52px;align-items:center;flex-direction:column;justify-content:center;gap:2px;border-color:rgba(110,180,255,.95);background:linear-gradient(180deg,#1f4fb4,#0a1a45)}#rv-nb b{padding:0;font-size:10px}
#rv-nb::before{content:"";position:absolute;left:0;right:0;bottom:0;height:calc(var(--p,0)*1%);background:rgba(125,227,255,.38)}#rv-nb svg{position:relative}
#rv-nbw{height:9px;border-radius:5px;background:rgba(0,0,20,.55);border:1.5px solid rgba(125,227,255,.9);margin-bottom:5px;overflow:hidden;opacity:0;transition:opacity .15s}#rv-nbw.on{opacity:1}#rv-nbw i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#3b82ff,#7de3ff);box-shadow:0 0 10px #7de3ff}
#rv-tm{left:50%;top:8px;transform:translateX(-50%);text-align:center;font-size:11px;letter-spacing:.12em}
#rv-tm b{display:block;font-size:38px;line-height:1;font-variant-numeric:tabular-nums}
#rv-tm small{display:none}#rideov.brk #rv-tm,#rideov.brk #rv-nt{display:none}#rv-tt{left:50%;top:70px;transform:translateX(-50%);background:rgba(0,0,0,.5);padding:7px 16px;border-radius:999px;font-size:14px;font-weight:700;display:none;white-space:normal;text-align:center;max-width:min(86vw,560px);line-height:1.25}
#rv-warn{left:50%;top:82px;transform:translateX(-50%);color:#ff6272;font-size:15px;letter-spacing:.12em;opacity:0;transition:opacity .15s}
#rv-warn.on{opacity:1}
#rv-mm{right:max(16px,env(safe-area-inset-right,0px));top:58px;width:104px;height:104px;border-radius:12px;box-shadow:0 4px 14px rgba(0,0,0,.45);position:absolute;pointer-events:none}
#rv-wx,#rv-rn,#rv-fv{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:none}
#rv-wx.r{display:block;background:linear-gradient(rgba(62,76,96,.62),rgba(96,108,124,.38))}
#rv-wx.n{display:block;mix-blend-mode:multiply;background:radial-gradient(ellipse 46% 58% at 50% 68%,#fff 0%,#aab2d4 42%,#2b3361 78%,#101530 100%)}
#rv-wx.o{display:block;clip-path:polygon(43% 35%,57% 35%,100% 100%,0 100%);background:linear-gradient(rgba(14,8,26,.3),rgba(14,8,26,.5)),conic-gradient(from 160deg at 50% 100%,rgba(255,0,150,.62),rgba(0,200,255,.58),rgba(140,255,80,.5),rgba(255,210,0,.56),rgba(255,0,150,.62));animation:rvoil 5s linear infinite}@keyframes rvoil{to{filter:hue-rotate(360deg)}}
#rv-cn{position:absolute;left:max(16px,env(safe-area-inset-left,0px));top:40px;font:800 15px system-ui;color:#ffd84a;text-shadow:0 1px 3px #000;pointer-events:none;z-index:4}#rv-ms{position:absolute;left:max(16px,env(safe-area-inset-left,0px));top:70px;font:800 15px system-ui;color:#ffd84a;background:rgba(20,30,50,.62);padding:4px 10px;border-radius:10px;text-shadow:0 1px 3px #000;pointer-events:none;z-index:4;max-width:40vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:none}#rv-ob{position:absolute;left:50%;top:26%;transform:translateX(-50%);padding:6px 16px;border-radius:14px;background:rgba(210,40,40,.92);font:800 20px system-ui;opacity:0;transition:opacity .15s;pointer-events:none;z-index:5}#rv-ob.on{opacity:1}
#rv-td{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:none;mix-blend-mode:soft-light}#rv-td.g{display:block;background:linear-gradient(180deg,rgba(255,120,40,.7),rgba(255,190,90,.35) 55%,rgba(255,110,30,.45))}#rv-td.c{display:block;background:linear-gradient(180deg,rgba(130,145,170,.65),rgba(170,178,190,.35))}
#rv-rn.on,#rv-fv.on{display:block}
#rv-mb{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .25s;backdrop-filter:blur(2.5px);-webkit-backdrop-filter:blur(2.5px);-webkit-mask-image:radial-gradient(ellipse at 50% 58%,transparent 36%,#000 100%);mask-image:radial-gradient(ellipse at 50% 58%,transparent 36%,#000 100%)}#rv-mb.on{opacity:1}
#rv-fu{left:max(18px,env(safe-area-inset-left,0px));top:88px;right:auto;font-size:12px}
#rv-fb{right:calc(max(16px,env(safe-area-inset-right,0px)) + 156px)}#rv-fb.on{background:rgba(25,230,193,.55);border-color:#19e6c1}
#rv-ib{display:flex;gap:22px;align-items:center;justify-content:center;max-width:100%}#rv-ic{height:min(80vh,330px);width:min(80vh,330px);flex:none;border-radius:16px}
#rv-ii{text-align:left;max-width:300px}#rv-it{font-size:22px;font-weight:800}#rv-is,#rv-im2{font-size:13px;opacity:.9;margin:3px 0}
.rvw{border:1.5px solid rgba(255,255,255,.4);background:rgba(255,255,255,.1);color:#fff;border-radius:12px;padding:7px 10px;font:700 13px system-ui;margin:6px 6px 0 0}.rvw.on{background:#19e6c1;color:#04251f;border-color:#19e6c1}.rvw.lk{opacity:.55}
@media(max-height:430px){.rvo{padding:6px max(14px,env(safe-area-inset-right,0px)) 6px max(14px,env(safe-area-inset-left,0px));justify-content:safe center;overflow-y:auto}
#rv-ib{gap:14px}#rv-ic{height:min(84vh,300px);width:min(84vh,300px)}#rv-ii{max-width:360px}#rv-it{font-size:17px}#rv-is,#rv-im2{font-size:12px;margin:2px 0}
.rvw{padding:5px 9px;font-size:12px;margin:4px 4px 0 0}.rvg{padding:8px 14px;font-size:15px;margin-top:6px}#rv-ii .rvg,.rvo .rvg.s{margin-left:0;margin-right:6px}#rv-pz .rvg.s,#rv-end .rvg.s{margin-left:0}
.rvo h1{font-size:22px;margin:0 0 2px}.rvo p{margin:2px 0;font-size:13px}.rvbig{font-size:38px;margin:0}#rv-md{font-size:34px!important}}
@media(max-height:430px){#rv-end .rvg{padding:7px 11px;font-size:13px;margin:5px 3px 0}#rv-end>div:last-child{display:flex;flex-wrap:wrap;justify-content:center}}
@media(max-height:340px){#rv-et{display:none}#rv-end .rvbig{font-size:26px}#rv-ei{font-size:12px;line-height:1.3}#rv-ei>div{margin:2px 0}.rvbig{font-size:30px}#rv-md{font-size:26px!important}.rvo p{font-size:12px}#rv-ic{height:min(88vh,260px);width:min(88vh,260px)}}
.rvb{position:absolute;top:10px;border:1px solid rgba(255,255,255,.25);border-radius:999px;background:rgba(10,16,32,.55);color:#fff;font:700 13px system-ui;padding:8px 12px}
#rv-x{right:max(16px,env(safe-area-inset-right,0px))} #rideov.flyin #rv-x{z-index:60}
#rv-sn{right:calc(max(16px,env(safe-area-inset-right,0px)) + 52px)}#rv-ps{right:calc(max(16px,env(safe-area-inset-right,0px)) + 104px)}#rv-fu{pointer-events:none;display:none}
#rv-vg{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 55%,rgba(0,0,0,0) 52%,rgba(0,0,0,.55) 100%);opacity:0}
#rv-lz{position:absolute;left:0;top:0;bottom:0;width:46%;touch-action:none}
#rv-jb{position:absolute;width:130px;height:130px;margin:-65px 0 0 -65px;border-radius:50%;border:2px solid rgba(255,255,255,.4);background:rgba(255,255,255,.1);display:none}
#rv-jk{position:absolute;left:50%;top:50%;width:58px;height:58px;margin:-29px 0 0 -29px;border-radius:50%;background:rgba(25,230,193,.9);box-shadow:0 0 18px rgba(25,230,193,.6)}
#rv-jh{position:absolute;left:max(40px,calc(env(safe-area-inset-left,0px) + 24px));bottom:34px;width:130px;height:130px;border-radius:50%;border:2px dashed rgba(255,255,255,.45);display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,.7);font-size:22px;pointer-events:none}
.rvp{position:absolute;bottom:22px;border-radius:20px 20px 26px 26px;display:flex;align-items:flex-end;justify-content:center;touch-action:none;overflow:hidden;border:2px solid rgba(255,255,255,.38);background:linear-gradient(180deg,#3a404c,#171a21);box-shadow:inset 0 2px 0 rgba(255,255,255,.25),0 6px 14px rgba(0,0,0,.45);transition:transform .06s}
.rvp .rib{position:absolute;inset:7px 9px 9px;border-radius:12px;background:repeating-linear-gradient(180deg,rgba(255,255,255,.34) 0 4px,rgba(0,0,0,.35) 4px 11px);box-shadow:inset 0 0 0 2px rgba(0,0,0,.3)}
.rvp b{display:none;position:relative;font-size:10px;letter-spacing:.1em;padding-bottom:4px;text-shadow:0 1px 3px #000}#rideov #rv-pb b,#rideov #rv-pg b{display:none!important}#rideov.lab #rv-pb b,#rideov.lab #rv-pg b{display:block!important}#rideov.lab .rvp .rib{bottom:22px}
.rvp.on{transform:translateY(5px) scale(.97);filter:brightness(1.35)}
#rv-pg{right:max(20px,calc(env(safe-area-inset-right,0px) + 10px));width:68px;height:100px;border-color:rgba(25,230,193,.95);background:linear-gradient(180deg,#1c6b60,#0b2a27)}
#rv-pb{right:max(96px,calc(env(safe-area-inset-right,0px) + 86px));width:62px;height:70px;border-color:rgba(255,77,94,.95);background:linear-gradient(180deg,#7a2430,#2b0c11)}
#rv-cd{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);font-size:100px;font-weight:900;text-shadow:0 4px 18px rgba(0,0,0,.6);pointer-events:none;opacity:0}
.rvo{position:absolute;inset:0;display:none;align-items:center;justify-content:center;flex-direction:column;text-align:center;background:rgba(6,10,22,.7);backdrop-filter:blur(4px);padding:20px;box-sizing:border-box}
.rvo.on{display:flex}.rvo h1{margin:0 0 6px;font-size:32px}.rvo p{margin:4px 0;color:#c4d0e8;max-width:440px;line-height:1.45}
#rv-pa{display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap;margin-top:12px}#rv-pa .rvg{margin:0;padding:8px 14px;font-size:15px}#rv-pv{-webkit-appearance:none;appearance:none;width:140px;height:6px;padding:0;margin:0 6px;border:0;border-radius:3px;background:rgba(255,255,255,.3);outline:0}#rv-pv::-webkit-slider-thumb{-webkit-appearance:none;width:24px;height:24px;border-radius:50%;background:#19e6c1;border:0}#rv-pv::-moz-range-thumb{width:24px;height:24px;border-radius:50%;background:#19e6c1;border:0}#rv-pe{font-size:13px!important}#rv-gc{touch-action:none;display:block;margin:0 auto}#rv-gt{display:flex;gap:6px;justify-content:center;margin-bottom:4px}#rv-gt button{border:0;border-radius:10px;background:rgba(255,255,255,.14);color:#fff;font:700 14px system-ui;padding:6px 16px}#rv-gt button.on{background:#19e6c1;color:#04251f}.rvo.gz #rv-md,.rvo.gz #rv-et{display:none}.rvo.gz .rvbig{font-size:30px;margin:0}
.rvs{font-size:12px;opacity:.75}.rvg{margin-top:14px;border:0;border-radius:14px;background:#19e6c1;color:#04251f;font:800 18px system-ui;padding:13px 32px}.rvg.s{background:rgba(255,255,255,.16);color:#fff;margin-left:8px}
.rvbig{font-size:54px;font-weight:800;font-variant-numeric:tabular-nums;margin:4px 0}
.stg #rv-ic,.stg #rv-iw{display:none}.stg #rv-ii{max-width:min(600px,92vw)}
#rv-pq .pqq{font-size:13px;font-weight:700;margin:4px 0}#rv-pq .pqo{display:flex;gap:8px;flex-wrap:wrap}
.pqb{border:1.5px solid rgba(255,255,255,.4);background:rgba(255,255,255,.1);color:#fff;border-radius:12px;padding:5px 8px;font:600 12px system-ui;display:flex;flex-direction:column;align-items:center;gap:3px;width:108px}
.pqb.on{background:#19e6c1;color:#04251f;border-color:#19e6c1}.pqb svg{width:70px;height:38px}
.gsp{display:flex;gap:10px;align-items:flex-start;text-align:left;background:rgba(255,255,255,.1);border-radius:14px;padding:8px 10px;margin:6px 0;font-size:13px;line-height:1.35}
.gsp .gf{flex:none;width:44px;height:44px;border-radius:50%;overflow:hidden;background:#1b2440}.gsp .gf svg,.gsp .gf img{width:100%;height:100%;object-fit:cover}
#rv-sgb{display:flex;gap:14px;align-items:flex-start;justify-content:center;width:100%;max-width:100%}#rv-sgl,#rv-sgr{flex:1 1 46%;min-width:0;max-width:430px}#rv-sgr{text-align:left;font-size:13px;line-height:1.4}
#rv-sgx{margin-top:4px;display:flex;flex-wrap:wrap;justify-content:center}#rv-sgx .rvg{padding:7px 14px;font-size:14px;margin:4px 3px 0}
.sgq b{display:block;margin-bottom:5px}.sgq .rvw{display:block;width:100%;text-align:left;margin:4px 0 0}.sgq .rvw.ok{background:#19e6c1;color:#04251f;border-color:#19e6c1}.sgq .rvw.no{background:#ff4d5e;border-color:#ff4d5e}
@media(max-height:340px){.stg #rv-it{font-size:14px;margin:0 0 2px}.stg #rv-pq .pqq{font-size:12px;margin:2px 0}#rv-pq .pqo{flex-wrap:nowrap;gap:6px}.pqb{width:auto;flex:1 1 0;min-width:0;max-width:none;flex-direction:row;padding:4px 6px;gap:5px;font-size:11px;text-align:left;line-height:1.15}.pqb span{min-width:0;overflow-wrap:anywhere}.pqb svg{width:36px;height:22px;flex:none}.stg #rv-go{padding:8px 22px;font-size:15px;margin-top:2px}#rv-sgt{display:none}.gsp{padding:5px 8px;font-size:12px;margin:3px 0}.gsp .gf{width:34px;height:34px}.pqb{width:96px}.pqb svg{height:30px}}
.pips{display:none}
@media(orientation:landscape){
.stg #rv-sg{text-align:left;background:linear-gradient(180deg,#0e1730,#1f2a55 60%,#3a2f5a);-webkit-backdrop-filter:none;backdrop-filter:none}
.stg #rv-sgt{font-size:20px;text-align:left;margin:0 0 4px}
.stg .pips{display:flex;gap:6px;margin:0 0 6px}
.stg .sgq b{font-size:15px;line-height:1.3;text-align:left}
.stg #rv-sgo{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.stg .sgq .rvw{margin:0;min-height:46px;border-radius:12px;text-align:left}
.stg #rv-gt{background:rgba(255,255,255,.08);border-radius:12px;padding:3px}
.stg #rv-sgl{background:rgba(5,10,28,.55);border:1px solid #26356b;border-radius:14px;padding:8px}
.stg #rv-sgx .rvg:not(.s){height:46px;padding:0 24px;border-radius:12px}
.stg #rv-sgx .rvg.s{background:transparent;color:#9db0dc;font-weight:600}
.stg #rv-in{text-align:left;background:linear-gradient(180deg,#0e1730,#1f2a55 60%,#3a2f5a);-webkit-backdrop-filter:none;backdrop-filter:none}
.stg #rv-ii{max-width:760px;width:100%;margin:0 auto;text-align:left}
.stg #rv-it{text-align:left;font-size:20px;margin:0 0 4px}
.stg .pips{display:flex;gap:6px;margin:0 0 6px}.stg .pips i{flex:1;height:5px;border-radius:3px;background:#2a3a70}.stg .pips i.d{background:#19e6c1}.stg .pips i.on{background:#ffb84d}
.stg .gsp{background:rgba(255,255,255,.08);margin:0 0 6px}
.stg #rv-im2{background:#ffb84d;color:#3a2300;font-weight:700;border-radius:12px;padding:8px 12px;margin:0 0 6px;opacity:1}
.stg #rv-go{height:46px;padding:0 28px;border-radius:12px}
.stg #rv-ii .rvg.s{background:transparent;color:#9db0dc;font-weight:600}
}
@media(orientation:portrait){
.stg #rv-in,.stg #rv-sg{justify-content:flex-start;align-items:stretch;text-align:left;padding:max(18px,env(safe-area-inset-top,0px)) 18px max(20px,env(safe-area-inset-bottom,0px));background:linear-gradient(180deg,#0e1730,#1f2a55 60%,#3a2f5a);-webkit-backdrop-filter:none;backdrop-filter:none;overflow-y:auto}
.stg #rv-ib{width:100%;display:flex;flex:1}
.stg #rv-ii{max-width:none;width:100%;display:flex;flex-direction:column;gap:10px;flex:1}
.stg #rv-it,.stg #rv-sgt{font-size:22px;font-weight:800;margin:0;line-height:1.2;text-align:left}
.stg .pips{display:flex;gap:6px;margin:0}.stg .pips i{flex:1;height:5px;border-radius:3px;background:#2a3a70}.stg .pips i.d{background:#19e6c1}.stg .pips i.on{background:#ffb84d}
.stg #rv-is{margin:0}.stg .gsp{margin:0;background:rgba(255,255,255,.08);cursor:pointer}
.stg .gsp>div:last-child{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}.stg .gsp.x>div:last-child{display:block}
.stg #rv-im2{background:#ffb84d;color:#3a2300;font-weight:700;font-size:14px;line-height:1.35;border-radius:14px;padding:11px 14px;margin:0;opacity:1}
.stg #rv-pq .pqq{font-size:15px;margin:4px 0 6px}
.stg #rv-pq .pqo{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.stg .pqb{width:auto;min-width:0;padding:10px 4px 8px;gap:6px;border-radius:14px;font-size:12px;text-align:center;line-height:1.25}.stg .pqb svg{width:60px;height:44px}
.stg #rv-ii>div:last-child{margin-top:auto;display:flex;flex-direction:column;gap:8px}
.stg #rv-go{width:100%;height:54px;padding:0;margin:0;border-radius:14px;font-size:16px}
.stg #rv-ii .rvg.s,.stg #rv-sgx .rvg.s{background:transparent;color:#9db0dc;font-size:13px;font-weight:600;padding:6px;margin:0;width:100%}
.stg #rv-sgb{flex-direction:column;align-items:stretch;justify-content:flex-start;align-content:flex-start;gap:10px;flex:none;margin:0}.stg #rv-sg{gap:10px}.stg #rv-sgr{margin:0}.stg #rv-sgl,.stg #rv-sgr{flex:none;max-width:none;width:100%}
.stg #rv-gt{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));padding:4px;border-radius:14px;background:rgba(255,255,255,.08);gap:0;margin-bottom:8px}.stg #rv-gt button{height:40px;border-radius:11px;background:transparent;padding:0}.stg #rv-gt button.on{background:#19e6c1;color:#052c25}
.stg #rv-sgl{padding:8px;border-radius:14px;background:rgba(5,10,28,.55);border:1px solid #26356b}
.stg #rv-sgx{margin-top:auto;flex-direction:column;flex-wrap:nowrap;align-items:stretch;gap:8px;display:flex}.stg #rv-sgx .rvg:not(.s){height:54px;padding:0;margin:0;border-radius:14px;font-size:16px;width:100%}
.stg .sgq b{font-size:18px;line-height:1.35;margin-bottom:10px}.stg #rv-sgo{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.stg .sgq .rvw{min-height:54px;font-size:16px;margin:0;border-radius:14px}
.stg #rv-sg.qs #rv-sgl{height:92px;overflow:hidden;position:relative;cursor:pointer}.stg #rv-sg.qs #rv-gt,.stg #rv-sg.qs #rv-gi{display:none}.stg #rv-sg.qs #rv-gc{transform:scale(.5);transform-origin:0 0;width:200%}.stg #rv-sg.qs.big #rv-sgl{height:auto}.stg #rv-sg.qs.big #rv-gc{transform:none}.stg #rv-sg.qs.big #rv-gt,.stg #rv-sg.qs.big #rv-gi{display:flex}
}
#rv-tgw{display:flex;flex-wrap:wrap;gap:14px;justify-content:center;align-items:center;max-width:780px}#rv-tgc{width:min(340px,92vw);height:auto;aspect-ratio:340/220;border-radius:14px;border:1px solid #26356b}#rv-tgp{display:flex;flex-direction:column;gap:8px;align-items:center;min-width:220px}#rv-tgh{font:800 18px system-ui}#rv-tgk{display:flex;gap:6px}#rv-tga{width:200px}#rv-tgl{font:600 13px system-ui;color:#c4d0e8}#rv-tgp .rvg{margin-top:4px}
#rv-fs{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);display:none;align-items:center;gap:8px;background:rgba(5,10,28,.78);border:1.5px solid #3a5a9a;border-radius:16px;padding:7px 12px;color:#fff;font:700 13px system-ui;z-index:5}#rv-fs button{min-width:46px;height:42px;border-radius:12px;border:1.5px solid rgba(255,255,255,.4);background:rgba(255,255,255,.12);color:#fff;font:800 15px system-ui}#rv-fs b{min-width:66px;text-align:center;font-size:18px;color:#19e6c1}
/* v366: τερματισμός με καρτέλες + πανοραμική στην αρχή */
.rvmed{display:inline-block;width:100%;height:100%;filter:drop-shadow(0 6px 10px rgba(0,0,0,.45))}
#rv-md{width:92px;height:92px;margin:0 auto;position:relative;z-index:5;will-change:transform;flex:none}
#rv-end.gz #rv-md{display:none}
#rv-end #rv-ei{width:100%;max-width:none}
.rvchips{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:2px 0 8px}.rvchips>span{background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.18);border-radius:999px;padding:4px 11px;font:700 13px system-ui}.rvchips>span.rec{background:linear-gradient(120deg,#ffd86b,#ff9a3d);color:#2a1a00;border:0}
.rvcards{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px;width:min(640px,92vw);margin:0 auto 6px;text-align:left}
.rvc{display:flex;gap:10px;align-items:center;border-radius:16px;padding:9px 12px;background:linear-gradient(160deg,rgba(40,56,104,.94),rgba(17,24,52,.94));border:2px solid rgba(255,255,255,.16);box-shadow:0 8px 18px rgba(0,0,0,.35)}
.rvc.ok{border-color:#2ee6a6}.rvc.no{border-color:#ff5d6c}
.rvc div{min-width:0}.rvc small{display:block;font:800 10.5px system-ui;letter-spacing:.08em;color:#9db4ee}.rvc b{display:block;font:700 13.5px/1.3 system-ui}.rvc em{display:block;font:600 11.5px/1.3 system-ui;font-style:normal;color:#b9c8ee;margin-top:2px}
.rvc i{flex:none;width:40px;height:40px}.rvc i svg{width:100%;height:100%;display:block}.rvc i path{fill:none;stroke-width:5;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:60;stroke-dashoffset:0}
.rvthr{display:flex;flex-wrap:wrap;gap:4px 12px;justify-content:center;align-items:center;font:600 12px system-ui;color:#b9c8ee}.rvthr .rvmed{width:18px;height:18px;vertical-align:-4px}
/* v367: πιο καθαρά γράμματα στις καρτέλες */
.rvc{font-family:Roboto,"Segoe UI",system-ui,sans-serif;text-shadow:none}
#rv-end .rvc small,#rv-in.fly .rvc small{font:800 11.5px/1.2 Roboto,"Segoe UI",system-ui,sans-serif;letter-spacing:.09em;color:#ffc857;margin-bottom:3px}
#rv-end .rvc b,#rv-in.fly .rvc b{font:800 17px/1.22 Roboto,"Segoe UI",system-ui,sans-serif;color:#fff;letter-spacing:0}
#rv-end .rvc em,#rv-in.fly .rvc em{font:500 13px/1.3 Roboto,"Segoe UI",system-ui,sans-serif;color:#c9d6f5;margin-top:4px}
#rv-end .rvc em b{display:inline;font-size:inherit;color:#7ff0c1}
#rv-in.fly .rvc{align-items:flex-start}#rv-in.fly .rvc>span{width:38px;height:38px;font-size:30px;line-height:38px}
@media(max-height:430px){#rv-end .rvc small,#rv-in.fly .rvc small{font-size:10px;margin-bottom:2px}#rv-end .rvc b,#rv-in.fly .rvc b{font-size:14.5px}#rv-end .rvc em,#rv-in.fly .rvc em{font-size:11.5px;margin-top:2px}#rv-in.fly .rvc>span{width:30px;height:30px;font-size:24px;line-height:30px}}
#rv-end.anim>:not(#rv-md):not(#rv-ei):not(#rv-qz){animation:rvup .5s 1.55s both}
#rv-end.anim>div:last-child{animation-delay:2.5s}
#rv-end.anim .rvchips>span{animation:rvup .4s both;animation-delay:calc(1.55s + var(--k)*.09s)}
#rv-end.anim .rvc.l{animation:rvl .55s 1.9s both cubic-bezier(.2,1.3,.4,1)}#rv-end.anim .rvc.r{animation:rvr .55s 2.05s both cubic-bezier(.2,1.3,.4,1)}
#rv-end.anim .rvc i path{animation:rvdraw .5s 2.55s both}#rv-end.anim .rvc.r i path{animation-delay:2.95s}
#rv-end.anim .rvthr{animation:rvup .4s 2.3s both}
#rv-end.anim #rv-ei>.rvs{animation:rvup .4s 2.4s both}
@keyframes rvup{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes rvl{from{opacity:0;transform:translateX(-45vw) rotate(-6deg)}to{opacity:1;transform:none}}
@keyframes rvr{from{opacity:0;transform:translateX(45vw) rotate(6deg)}to{opacity:1;transform:none}}
@keyframes rvdraw{from{stroke-dashoffset:60}to{stroke-dashoffset:0}}
#rv-in.fly{background:linear-gradient(180deg,rgba(6,10,22,.72),rgba(6,10,22,0) 34%,rgba(6,10,22,0) 45%,rgba(6,10,22,.82));-webkit-backdrop-filter:none;backdrop-filter:none;padding:10px max(14px,env(safe-area-inset-right,0px)) 10px max(14px,env(safe-area-inset-left,0px));justify-content:flex-start;overflow-y:auto}
#rv-in.fly #rv-ib{display:block;width:100%;height:100%;position:relative}
#rv-in.fly #rv-ic{position:absolute;right:0;top:44px;width:96px;height:96px;background:rgba(6,10,22,.55)}
#rv-in.fly #rv-ii{max-width:none;width:100%;min-height:100%;display:flex;flex-direction:column;align-items:flex-start;text-align:left;text-shadow:0 1px 4px #000}
#rv-in.fly #rv-is{max-width:calc(100% - 110px)}
#rv-in.fly #rv-im2{margin-top:auto;width:100%}
#rv-in.fly #rv-ii>div:last-child{align-self:center;text-shadow:none}
#rv-in.fly .rvcards{width:min(820px,100%);grid-template-columns:repeat(3,1fr);gap:8px;margin:0 auto}
#rv-in.fly .rvc{padding:8px 10px;gap:8px}#rv-in.fly .rvc>span{flex:none;width:30px;height:30px;font-size:24px;line-height:30px;text-align:center}
#rv-in.fly.anim .rvc{animation:rvup .5s both}#rv-in.fly.anim .rvc:nth-child(1){animation-delay:.5s}#rv-in.fly.anim .rvc:nth-child(2){animation:rvup .5s 1.5s both,rvglow 1.2s 1.6s}#rv-in.fly.anim .rvc:nth-child(3){animation:rvup .5s 2.5s both,rvglow 1.2s 2.6s}
@keyframes rvglow{40%{border-color:#ffc857;box-shadow:0 0 22px rgba(255,200,87,.7)}}
@media(max-width:620px){#rv-in.fly .rvcards{grid-template-columns:1fr}}
#rideov.flyin :is(#rv-tm,#rv-dl,#rv-mm,#rv-fb,#rv-ps,#rv-sn,#rv-lz,#rv-jh,#rv-nw,#rv-nt,#rv-tt,#rv-warn,#rv-pb,#rv-pg,#rv-fire){visibility:hidden}
@media(max-height:430px){#rv-end{padding-top:4px;padding-bottom:4px}#rv-md{width:52px;height:52px}#rv-end h1{font-size:19px;margin:0;line-height:1.2}#rv-end .rvbig{font-size:28px;line-height:1.1;margin:0}#rv-ei{margin:0;line-height:1.3}#rv-ei>.rvs{font-size:11px;margin:1px 0}.rvcards{margin-bottom:3px}#rv-end .rvc b{line-height:1.2}#rv-end .rvg{margin-top:3px}.rvchips{margin:0 0 6px}.rvchips>span{padding:2px 9px;font-size:11.5px}.rvc{padding:4px 9px;border-radius:13px}.rvc i{width:32px;height:32px}.rvc b{font-size:12.5px}#rv-in.fly .rvc b{font-size:12px}#rv-in.fly .rvc em{font-size:10.5px}}
@media(prefers-reduced-motion:reduce){#rv-end.anim *,#rv-in.fly.anim *{animation:none!important}}
</style>
<div id="rv-h" style="position:absolute;inset:0"></div><div id="rv-vg"></div>
<div id="rv-td"></div><div id="rv-ob"></div><div id="rv-cn"></div><div id="rv-ms"></div><div id="rv-wx"></div><canvas id="rv-rn"></canvas><div id="rv-mb"></div><div id="rv-sl"></div><canvas id="rv-fv"></canvas>
<div class="hd" id="rv-tt"></div><div class="hd" id="rv-nt"><div class="nlb" id="rv-nl"></div><div id="rv-dr">DRIFT 0 m</div><div id="rv-tl"></div></div>
<div class="hd" id="rv-tm"><b id="rv-t">0:00.0</b><small id="rv-b"></small><div id="rv-pr"><i></i><b>🏁</b></div></div>
<canvas class="hd" id="rv-dl" width="260" height="260"></canvas>
<div class="hd" id="rv-warn">⚠ ΕΚΤΟΣ ΠΙΣΤΑΣ</div><canvas id="rv-mm" width="256" height="256"></canvas>
<button class="rvb" id="rv-x" aria-label="Έξοδος">✕</button><button class="rvb" id="rv-sn" aria-label="Ήχος">🔊</button><button class="rvb" id="rv-ps" aria-label="Παύση">⏸</button><button class="rvb" id="rv-fb" aria-label="Διανύσματα">↗ u,α</button><div class="rvb" id="rv-fu"></div>
<div id="rv-cd"></div>
<div id="rv-lz"><div id="rv-jb"><div id="rv-jk"></div></div></div><div id="rv-jh">◀ ▶</div>
<div class="rvp" id="rv-fire">💥<small>ΠΥΡ</small></div><div id="rv-nw"><div id="rv-nbw"><i></i></div><div class="rvp" id="rv-nb"><svg viewBox="0 0 24 32" width="22" height="28"><path d="M12 1c1 6 8 9 8 17a8 8 0 01-16 0c0-4 2-6 4-8 0 3 1 4 2 4 1-5-1-8 2-13z" fill="#7de3ff"/><path d="M12 14c.5 3 4 4.5 4 8a4 4 0 01-8 0c0-2 1-3 2-4 0 1.5.5 2 1 2 .5-2.5-.5-4 1-6z" fill="#fff"/></svg><b>NITRO</b></div></div>
<div class="rvp" id="rv-pb" role="button" aria-label="Φρένο"><div class="rib"></div><b>ΦΡΕΝΟ</b></div><div class="rvp" id="rv-pg" role="button" aria-label="Γκάζι"><div class="rib"></div><b>ΓΚΑΖΙ</b></div>
<div class="rvo on" id="rv-ld"><h1>🏁 Go for a ride</h1><p id="rv-lt">Φορτώνω την πίστα…</p></div>
<div class="rvo" id="rv-end"><div style="font-size:50px" id="rv-md">🥇</div><h1 id="rv-et">Τερμάτισες!</h1><div class="rvbig" id="rv-ti">0:00.0</div><p id="rv-ei"></p><div id="rv-qz" style="display:none;max-width:520px"></div><div><button class="rvg" id="rv-ag">ΞΑΝΑ</button><button class="rvg s" id="rv-nt3">🎲 Νέα πίστα</button><button class="rvg s" id="rv-qb">🧠 Ερώτηση</button><button class="rvg s" id="rv-gb">📈 Γραφήματα</button><button class="rvg s" id="rv-ex">Έξοδος</button></div></div>
<div class="rvo" id="rv-in"><div id="rv-ib"><canvas id="rv-ic" width="660" height="660"></canvas><div id="rv-ii"><div id="rv-it"></div><div id="rv-is"></div><div id="rv-iw"></div><div id="rv-im2"></div><div id="rv-pq" style="display:none"></div><div><button class="rvg" id="rv-go">ΕΚΚΙΝΗΣΗ ▶</button><button class="rvg s" id="rv-nt2">🎲 Νέα πίστα</button><button class="rvg s" id="rv-bk2" style="display:none"></button></div></div></div></div>
<div class="rvo" id="rv-sg"><h1 id="rv-sgt"></h1><div id="rv-sgb"><div id="rv-sgl"><div id="rv-sgg"></div></div><div id="rv-sgr"><div id="rv-sgm"></div><div id="rv-sgq"></div></div></div><div id="rv-sgx"></div></div>
<div class="rvo" id="rv-bkp"><div style="font-size:40px">🛑</div><h1>Φρενάρισμα</h1><div id="rv-bkr" style="font-size:15px;line-height:1.55;max-width:460px"></div><div><button class="rvg" id="rv-ba">ΞΑΝΑ</button><button class="rvg s" id="rv-bw">🌧️</button><button class="rvg s" id="rv-bx">Έξοδος</button></div></div>
<div class="rvo" id="rv-tg"><div id="rv-tgw"><canvas id="rv-tgc" width="340" height="220"></canvas><div id="rv-tgp"><div id="rv-tgh">⚓ Δύο ρυμουλκά</div><div id="rv-tgk"></div><input type="range" id="rv-tga" min="0" max="180" step="15" value="90" aria-label="Γωνία ρυμουλκού 2"><div id="rv-tgl"></div><div><button class="rvg" id="rv-tgb">ΤΡΑΒΑ ▶</button><button class="rvg s" id="rv-tgx">‹ Πίσω στην Αποστολή</button></div></div></div></div>
<div id="rv-fs"><span>Ώθηση κινητήρα</span><button data-d="-0.5">−0,5</button><button data-d="-0.1">−0,1</button><b id="rv-fsv">1 kN</b><button data-d="0.1">+0,1</button><button data-d="0.5">+0,5</button></div>
<div class="rvo" id="rv-pz"><div style="font-size:46px">⏸</div><h1>Παύση</h1><p id="rv-pf"></p><div id="rv-pa"><button class="rvg s" id="rv-rp">⚠️ Αναφορά προβλήματος</button><button class="rvg s" id="rv-pm">🔊</button><input type="range" id="rv-pv" min="0" max="100" aria-label="Ένταση"><button class="rvg s" id="rv-pe">Ήχος κινητήρα: νέος</button></div><div><button class="rvg" id="rv-rs">ΣΥΝΕΧΕΙΑ</button><button class="rvg s" id="rv-rx">Έξοδος</button></div></div>
<div class="rvo" id="rv-rot"><div style="font-size:60px">📱↻</div><h1>Γύρισε το κινητό οριζόντια</h1><p>Η βόλτα παίζεται σε landscape.</p></div>`;
  document.body.appendChild(root);
  const $=id=>root.querySelector("#"+id);
  /* βελτιώσεις (δοκιμαστικό): κινητήρας → τελική και επιτάχυνση, λάστιχα → κράτημα και φρένο */
  const PERF=w=>{const c=carPerf(RK,w,opts.drift),u=opts.up;if(!u||T.brake||opts.stage)return c;c.ac*=u.acK;c.vm=c.ac/((c.ac-1.1)/(u.top/3.6)-.035);c.tyB=c.tyG=w?u.w/.6:u.d/.9;c.offK=u.off;return c};
  const S0=newState(T,PERF(false)),s=S0,inp={steer:0,gas:0,brake:0,go:false};
  let vol=.8,auto=!!opts.auto,muted=true,paused=false,camMode=0,raf=0,closed=false,mount=null,bb={x0:-2.1,x1:2.1,z1:.95};
  try{const q=JSON.parse(localStorage.getItem("pim_ride_vol")||"null");if(q){vol=clamp(+q.v>=0?+q.v:.8,0,1);muted=!!q.m}}catch(_){}
  if(opts.sndOn===false)muted=true;
  const saveV=()=>{try{localStorage.setItem("pim_ride_vol",JSON.stringify({v:vol,m:muted?1:0}))}catch(_){}};
  const cam={e:[0,3,-8],t:[0,1,0],fov:.84};
  const skid={g:new G3.Geo(),dirty:false};const skSeg=[];let lastW=null;
  let flyT=0,droneV=null;
  /* θέση του drone: η πίστα να χωράει ανάμεσα στον τίτλο και τις καρτέλες */
  const droneFit=()=>{const P=T.pts,n=P.length,hy=i=>(T.mtn||T.dip)?T.hy(i):0;let mx=0,mz=0;P.forEach(p=>{mx+=p[0]/n;mz+=p[1]/n});let xx=0,zz=0,xz=0;P.forEach(p=>{const a=p[0]-mx,b=p[1]-mz;xx+=a*a;zz+=b*b;xz+=a*b});
    const axis=.5*Math.atan2(2*xz,xx-zz),az=Math.atan2(-Math.sin(axis),Math.cos(axis)),el=.95,ce=Math.cos(el),se=Math.sin(el),th=Math.tan(.31),asp=Math.max(1,innerWidth/Math.max(1,innerHeight)),sn=Math.sin(az),cs=Math.cos(az),
      F=[sn*ce,-se,cs*ce],R=[-cs,0,sn],U=[sn*se,ce,cs*se],t=[mx,0,mz];let lo=40,hi=4000,D=600;
    for(let it=0;it<28;it++){D=(lo+hi)/2;let x=0,y0=9,y1=-9;for(let q=0;q<5;q++){x=0;y0=9;y1=-9;for(let i=0;i<n;i+=3){const v=[P[i][0]-(t[0]-F[0]*D),hy(i)-(t[1]-F[1]*D),P[i][1]-(t[2]-F[2]*D)],z=v[0]*F[0]+v[1]*F[1]+v[2]*F[2];if(z<1){x=9;continue}
            const a=(v[0]*R[0]+v[2]*R[2])/(z*th*asp),b=(v[0]*U[0]+v[1]*U[1]+v[2]*U[2])/(z*th);x=Math.max(x,Math.abs(a));y0=Math.min(y0,b);y1=Math.max(y1,b)}
          const sh=clamp(((y0+y1)/2-.27)*D*th/se,-D*.4,D*.4);t[0]+=sn*sh;t[2]+=cs*sh}
      if(x>.8||y1-y0>.66)lo=D;else hi=D}
    let top=0;for(let i=0;i<n;i++)top=Math.max(top,hy(i));return{t,D,az,ce,se,top:top+60,fogK:Math.max(1.05,D*3.6/380)}};
  let dAcc=0;const puffs=[],drv={parts:[],env:T.mtn?Object.assign({},ENVD[1],{id:1.2}):(T.env|0)===0?Object.assign({},ENVD[0],{id:.1}):ENVD[T.env],s,cam,skid,puffs,ghost:null,rs:Math.min(1,1.6/(window.devicePixelRatio||1)+.2),rsMax:1,tick:null};
  /* v217d: κίνηση στη σκηνή: αυτοκίνητα, πεζοί, πουλιά */
  const TRM=!opts.stage&&!T.brake,mkG=()=>new G3.Geo(),Bx=(g,x,y,z,sx,sy,sz,c,k)=>G3.box(g,x,y,z,sx,sy,sz,c,k||20);
  const carGeo=c=>{const g=mkG();Bx(g,0,.65,0,4.2,.6,1.8,c);Bx(g,-.3,1.2,0,2.3,.55,1.6,[c[0]*.55+.2,c[1]*.55+.25,c[2]*.55+.3]);[-.6,.6].forEach(b=>{Bx(g,2.1,.6,b,.1,.2,.35,[1,.95,.7],4);Bx(g,-2.1,.7,b*1.15,.1,.22,.3,[.9,.1,.1],4)});[[1.35,-.95],[-1.35,-.95],[1.35,.95],[-1.35,.95]].forEach(([a,b])=>G3.cyl(g,[a,.32,b],[a,.32,b+Math.sign(b)*.2],.32,.32,[.05,.05,.06],20,6));return g};
  const pedGeo=(c,sw)=>{const g=mkG();G3.cyl(g,[0,.55,0],[0,1.25,0],.24,.2,c,20,6);G3.sphere(g,0,1.45,0,.17,.19,.17,[.9,.72,.58],20,5);Bx(g,-.2,1.0,0,.12,.4,.34,[c[0]*.6,c[1]*.6,c[2]*.6]);[-.1,.1].forEach((b,j)=>{const d=(j?-1:1)*sw*.28;G3.cyl(g,[0,.58,b],[d,.04,b],.07,.06,[.2,.22,.3],20,4)});return g};
  const ANC=[[.55,.36,.2],[.78,.62,.35],[.93,.93,.96],[.6,.45,.3]];
  const ANISP=[["deer","stag"],["alpaca","donkey"],["wolf","husky"],["shiba","fox"]],ANG={};
  const aniGet=nm=>{const D=window.ANI&&window.ANI.D&&window.ANI.D[nm];if(!D)return null;if(ANG[nm])return ANG[nm];
    const u=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a.buffer};
    const F=new Int16Array(u(D.f)),TR=new Uint16Array(u(D.t)),CL=new Uint8Array(u(D.c)),NT=TR.length/3,g=new G3.Geo();
    for(let k=0;k<NT;k++)for(let c=0;c<3;c++){g.p.push(0,0,0);g.n.push(0,1,0);g.c.push(CL[k*3]/255,CL[k*3+1]/255,CL[k*3+2]/255);g.k.push(2);g.t.push(0,0);g.i.push(k*3+c)}
    return ANG[nm]={nm,D,F,TR,NT,g,fi:-1,ph:0}};
  const aniFrame=(a,f)=>{if(a.fi===f)return;a.fi=f;const D=a.D,F=a.F,TR=a.TR,p=a.g.p,n=a.g.n,K=1/D.sc,NV=D.nv;
    for(let k=0;k<a.NT;k++){const o=k*9;for(let c=0;c<3;c++){const v=TR[k*3+c],q=(f*NV+v)*3;p[o+c*3]=F[q]*K;p[o+c*3+1]=F[q+1]*K;p[o+c*3+2]=F[q+2]*K}
      const ux=p[o+3]-p[o],uy=p[o+4]-p[o+1],uz=p[o+5]-p[o+2],vx=p[o+6]-p[o],vy=p[o+7]-p[o+1],vz=p[o+8]-p[o+2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
      for(let c=0;c<3;c++){n[o+c*3]=nx;n[o+c*3+1]=ny;n[o+c*3+2]=nz}}};
  const aniOK=()=>!!aniGet(ANISP[T.env|0][0]);
  const PCH=["man","mans","wom","womd","womt","manl","man2","womc"],PGG={};
  const pedGet=(ch,f)=>{const P=window.ANI&&window.ANI.P&&window.ANI.P[PCH[ch]];if(!P)return null;const id="pp"+ch+"_"+f;if(PGG[id])return PGG[id];
    let A=PGG["A"+ch];if(!A){const u=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a.buffer};A=PGG["A"+ch]={F:new Int16Array(u(P.f)),TR:new Uint16Array(u(P.t)),CL:new Uint8Array(u(P.c))}}
    const NT=A.TR.length/3,K=1/P.sc,NV=P.nv,Fa=k=>new Float32Array(NT*k),g={p:Fa(9),n:Fa(9),c:Fa(9),k:Fa(3).fill(2),t:Fa(6),i:new Uint16Array(NT*3)},v3=[0,0,0,0,0,0,0,0,0];
    for(let k=0;k<NT;k++){for(let c=0;c<3;c++){const q=(f*NV+A.TR[k*3+c])*3;v3[c*3]=A.F[q]*K;v3[c*3+1]=A.F[q+1]*K;v3[c*3+2]=A.F[q+2]*K}
      const ux=v3[3]-v3[0],uy=v3[4]-v3[1],uz=v3[5]-v3[2],vx=v3[6]-v3[0],vy=v3[7]-v3[1],vz=v3[8]-v3[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
      for(let c=0;c<3;c++){const o=k*9+c*3;for(let a=0;a<3;a++){g.p[o+a]=v3[c*3+a];g.c[o+a]=A.CL[k*3+a]/255}g.n[o]=nx;g.n[o+1]=ny;g.n[o+2]=nz;g.i[k*3+c]=k*3+c}}
    return PGG[id]={id,g,dur:P.dur,n:P.n}};

  const birdGeo=(up,c)=>{const g=mkG();G3.sphere(g,0,0,0,.4,.14,.16,c,20,5);G3.sphere(g,.4,.03,0,.14,.1,.1,c,20,4);[-1,1].forEach(sd=>{Bx(g,0,up?.2:-.08,sd*.6,.45,.035,1.1,c.map(v=>v*1.2),20)});return g};
  const tcols=["#e8e8ee","#2a62d0","#e8b820","#2e9a58","#c8202a","#7b3fc2","#f07a1a","#15c2b6"],ENVB=[[.28,.2,.14],[.12,.1,.1],[.06,.06,.08],[.5,.5,.54],[.3,.28,.26]],TG={},PG={},BG={};
  let arcA=null,lastDt=.016;const traf=[],peds=[],birds=[],coins=[],props=[],snakes=[];let trT=0,cnN=0,anim=null,evT=20;const AG={},cnEl=()=>$("rv-cn"),drawCn=()=>{const e=cnEl();if(!e)return;if(!TRM||!coins.length){e.textContent="";return}let tot=0;try{tot=+localStorage.getItem("pim_ride_coins")||0}catch(_){}e.textContent="🪙 "+cnN+" / "+coins.length+"  · σύνολο "+tot};
  const snakeAt=(q,dt)=>{q.lat+=q.dir*q.v*dt;if(Math.abs(q.lat)>q.hw){q.lat=Math.sign(q.lat)*q.hw;q.dir=-q.dir}const p=posAt(q.ti,q.lat);q.x=p.x;q.z=p.z;q.y=T.mtn?T.hy(q.ti):0;q.h=Math.atan2(p.tz*q.dir,-p.tx*q.dir);q.o.x=p.x;q.o.z=p.z};
  const GAD=(()=>{const t=(opts.sel||{}).t||"",a=(opts.sel||{}).a||[],h=x=>a.indexOf(x)>=0;return /^q-tank/.test(t)?"tank":h("siren")&&/^(police|ambulance)$/.test(t)?"siren":h("water")&&t==="firetruck"?"water":h("wheelie")&&t==="motorcycle"?"wheelie":h("parcels")&&/^delivery(-flat)?$/.test(t)?"parcels":""})(),targets=[];let sirT=0,sprT=0,drpA=0,sirB=0,hits=0;
  const say=(t,ms)=>{const ob=$("rv-ob");if(ob){ob.textContent=t;ob.classList.add("on");clearTimeout(obT);obT=setTimeout(()=>ob.classList.remove("on"),ms||1400)}};
  const ahead=(i,n)=>{let d=i-s.idx;if(d>N/2)d-=N;if(d<-N/2)d+=N;return d>-6&&d<n};
  const trInit=()=>{sirT=0;sprT=0;hits=0;s.whl=0;targets.length=0;if(GAD==="parcels"&&!T.brake&&!opts.stage){const Q=rnd(911+(typeof T.seed==="number"?T.seed:3));for(let a=90;a<(T.mtn?T.fin:N)-60&&targets.length<10;a+=85+Math.floor(Q()*30)){if(a>=T.tun[0]-40&&a<=T.tun[1]+40)continue;const i=a%N,lat=(Q()-.5)*4,P=T.pts[i],Nr=T.nrm[i];targets.push({i,x:P[0]+Nr[0]*lat,z:P[1]+Nr[1]*lat,y:(T.mtn||T.dip)?T.hy(i):0,hit:0})}}shells.length=0;cool=0;(T.obs||[]).forEach(o=>o.dead=false);flyReset();traf.length=0;peds.length=0;birds.length=0;drv.cars=[];if(T.obs)T.obs=T.obs.filter(o=>!o.dyn);const R=rnd(T.env*977+Math.round(T.L)+13);
    if(TRM&&!T.mtn&&!opts.mp){[110,310,500].forEach((i0,k)=>{const lat=(k%2?1:-1)*(3+R()*1.2),c={ti:i0+R()*20,lat,tl:lat,v:12+k*1.5+R()*1.5,col:k%8,cs:[0,1,2].map(()=>({dyn:true,kn:1,x:0,z:0,r:1,i:i0,vx:0,vz:0,g:100+k}))};c.cs.forEach(o=>T.obs&&T.obs.push(o));traf.push(c)});
      {const np=T.env>=3?130:0;for(let k=0;k<np;k++){const st=R()<.3;peds.push({s:60+R()*(N-120),dir:k%2?1:-1,lat:(R()<.5?-1:1)*(W+2.2+R()*1.6),v:st?0:1.1+R()*.6,col:k%3,ch:Math.floor(R()*8),ph0:R()})}}
    s.sn=T.env===2?1:0;coins.length=0;cnN=0;anim=null;evT=9+R()*6;
    {const nc=0,used=[];for(let g=0;g<nc;g++){let a=0,ok=false;for(let tr=0;tr<30&&!ok;tr++){a=Math.floor(50+R()*(N-130));ok=used.every(u=>Math.abs(u-a)>38)&&!(T.obs||[]).some(o=>!o.dyn&&Math.abs(o.i-a)<45)&&!(a>=T.tun[0]-8&&a<=T.tun[1]+8)}if(!ok)continue;used.push(a);const lc=(R()-.5)*5,am=1.6+R()*1.6;for(let q=0;q<6;q++){const p=posAt(a+q*5,lc+Math.sin(q*.9)*am);coins.push({x:p.x,z:p.z,i:(a+q*5)%N,got:0})}}}
    drawCn()}
    snakes.length=0;if((T.env|0)===1&&TRM&&!T.brake&&!opts.stage){const Q=rnd(4177+(T.mtn?9:0)),i0=70,i1=(T.mtn?T.fin:N)-60,cnt=T.mtn?5:6,hw=T.mtn?W-.9:W+1.4;T.obs=T.obs||[];
      for(let k=0;k<cnt;k++){let a=0,ok=false;for(let t=0;t<40&&!ok;t++){a=Math.floor(i0+(k+Q()*.8)*(i1-i0)/cnt)+t*3;ok=a<i1+40&&!T.obs.some(o=>!o.dyn&&Math.abs(o.i-a)<14)&&!(a>=T.tun[0]-10&&a<=T.tun[1]+10)}if(!ok)continue;
        const o={dyn:true,kn:1,x:0,z:0,r:.55,i:a%N,vx:0,vz:0,g:700+k},q={ti:a,lat:(Q()*2-1)*hw,dir:Q()<.5?-1:1,v:.7+Q()*.6,hw,o,k:null};snakeAt(q,0);T.obs.push(o);snakes.push(q)}}
    props.length=0;if(T.sc&&!T.brake&&!opts.stage){const sc=T.sc,dx=sc.x1-sc.x0,dz=sc.z1-sc.z0,L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,px=-uz,pz=ux,cx=sc.x0+ux*4.2,cz=sc.z0+uz*4.2,ia=sc.a+2;
      for(let m=0;m<7;m++){const l=(m-3)*1.55,o={dyn:true,kn:2,x:cx+px*l,z:cz+pz*l,r:.85,i:ia,vx:0,vz:0,g:400+m};T.obs&&T.obs.push(o);props.push({o,id:"crate",m,x:o.x,y:0,z:o.z,h:Math.atan2(ux,uz)+(R()-.5)*.25,k:null})}
      for(let m=0;m<6;m++){const l=(m-2.5)*1.55;props.push({o:null,id:"crate",top:m,x:cx+px*l,y:1.4,z:cz+pz*l,h:Math.atan2(ux,uz)+(R()-.5)*.35,k:null})}}
    if(T.env===2&&window.HOL&&T.obs&&!T.brake&&!opts.stage){const Q=rnd(331+(typeof T.seed==="number"?T.seed:6));let prev=1;
      for(let a=80+Math.floor(Q()*20),n=0;a<N-70&&n<10;a+=4){if((a>=T.tun[0]-14&&a<=T.tun[1]+14)||T.inZ(a,14)||Math.abs(T.curv[a])>.015||(T.bridge!=null&&Math.abs(a-T.bridge)<22)||(T.og||[]).some(o=>Math.abs(o.i-a)<13))continue;
        prev=-prev;const sd=prev,lat=sd*(W-1.5-Q()*1.6),p=posAt(a,lat),o={dyn:true,kn:2,x:p.x,z:p.z,r:.75,i:a,vx:0,vz:0,g:600+n};T.obs.push(o);
        props.push({o,id:"sman",sm:1,x:p.x,y:0,z:p.z,h:Math.atan2(-p.tx,-p.tz)+(Q()-.5)*.9,k:null});n++;a+=44+Math.floor(Q()*24)}}
    for(let k=0;k<0;k++)birds.push({th:R()*6.28,rx:35+R()*45,rz:30+R()*45,al:13+R()*13,w:.2+R()*.14,sc:1.8+R()*1.0,ph:R()});
    trPlace()};
  const posAt=(ti,lat)=>{const i0=Math.floor(((ti%N)+N)%N),i1=(i0+1)%N,f=((ti%N)+N)%N-i0,P=T.pts[i0],Q=T.pts[i1],Nr=T.nrm[i0],Tn=T.tan[i0];return{x:P[0]+(Q[0]-P[0])*f+Nr[0]*lat,z:P[1]+(Q[1]-P[1])*f+Nr[1]*lat,h:Math.atan2(Tn[0],Tn[1]),tx:Tn[0],tz:Tn[1]}};
  const trPlace=()=>{traf.forEach(c=>{if(c.k)return;const p=posAt(c.ti,c.lat);c.x=p.x;c.z=p.z;c.h=p.h;[-1.35,0,1.35].forEach((o,j)=>{const q=c.cs[j];q.x=p.x+p.tx*o;q.z=p.z+p.tz*o;q.i=Math.floor(((c.ti%N)+N)%N);q.vx=p.tx*c.v;q.vz=p.tz*c.v})})};
  
  
  
    const shells=[];let cool=0;
    const boom=(x,y,z)=>{for(let k=0;k<16;k++){spawnPuff(x+(Math.random()-.5)*3,z+(Math.random()-.5)*3,k<9?[1,.5,.12]:[.3,.28,.27],.95,1.8+Math.random()*1.4)}shk=Math.max(shk,.6);thump();try{navigator.vibrate&&navigator.vibrate(35)}catch(e){}};
    const fire=()=>{if(!GAD||cool>0||!running||paused)return;
      if(GAD==="siren"){cool=11;sirT=6;sirB=0;say("🚨 Κάντε στην άκρη!");return}
      if(GAD==="water"){cool=2.6;sprT=1.1;drpA=0;return}
      if(GAD==="wheelie"){cool=3;s.whl=1.25;beep(520,.1);return}
      if(GAD==="parcels"){cool=.8;shells.push({p:1,x:s.x,y:(s.dy||0)+2.6,z:s.z,vx:s.vx,vz:s.vz,vy:0,t:0,x0:s.x,z0:s.z,u:Math.hypot(s.vx,s.vz),gy:(T.mtn||T.dip)?T.hy((s.idx+Math.round(Math.hypot(s.vx,s.vz)*.68/T.SP))%N):0});beep(380,.08);return}
      cool=1.1;const hx=Math.sin(s.h),hz=Math.cos(s.h),y=(s.dy||0)+1.7;shells.push({x:s.x+hx*3.4,y,z:s.z+hz*3.4,hx,hz,v:75+Math.hypot(s.vx,s.vz),d:0});for(let k=0;k<3;k++)spawnPuff(s.x+hx*3.6,s.z+hz*3.6,[1,.75,.25],.9,.5);thump()};
    const fly=[];
    const fling=(gi,vx,vz)=>{const gr=T.og&&T.og[gi];if(!gr||!gr.parts)return;const sp=Math.hypot(vx,vz)||1;
      gr.parts.forEach(q=>{if(q.fl)return;q.fl=1;const P=q.g.p;let cx=0,cy=0,cz=0,lo=1e9;const n=P.length/3;for(let i=0;i<P.length;i+=3){cx+=P[i]/n;cy+=P[i+1]/n;cz+=P[i+2]/n;lo=Math.min(lo,P[i+1])}
        const sd=(cx-gr.x)*(-vz)+(cz-gr.z)*vx>0?1:Math.random()<.5?1:-1,out=(3+Math.random()*6)*sd,a=Math.random()*6.28;
        fly.push({q,c:[cx,cy,cz],h:cy-lo,d:[0,0,0],vx:vx*(.55+Math.random()*.55)-vz/sp*out,vz:vz*(.55+Math.random()*.55)+vx/sp*out,vy:3+Math.random()*3+sp*.14,ax:[vz/sp+Math.cos(a)*.5,Math.sin(a)*.4,-vx/sp+Math.sin(a)*.5],w:4+Math.random()*7,ang:0,hop:0})})};
    const flyStep=dt=>{for(const f of fly){if(f.done)continue;f.vy-=16*dt;f.d[0]+=f.vx*dt;f.d[1]+=f.vy*dt;f.d[2]+=f.vz*dt;f.ang+=f.w*dt;
        const floor=-f.h*.55;if(f.d[1]<floor&&f.vy<0){f.d[1]=floor;f.vy*=-.35;f.vx*=.55;f.vz*=.55;f.w*=.5;if(++f.hop>2)f.done=1}
        let[x,y,z]=f.ax;const l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l;const C=Math.cos(f.ang),S=Math.sin(f.ang),k=1-C,m=[C+x*x*k,y*x*k+z*S,z*x*k-y*S,0,x*y*k-z*S,C+y*y*k,z*y*k+x*S,0,x*z*k+y*S,y*z*k-x*S,C+z*z*k,0,0,0,0,1],c=f.c;
        for(let r=0;r<3;r++)m[12+r]=c[r]+f.d[r]-(m[r]*c[0]+m[4+r]*c[1]+m[8+r]*c[2]);f.q.M=m}};
    const flyReset=()=>{fly.forEach(f=>{f.q.M=null;f.q.fl=0});fly.length=0};
    const knock=(o,hx,hz,v)=>{if(o.dyn){s.hitO=o;s.hitVx=hx*v;s.hitVz=hz*v;s.hitNx=-hx;s.hitNz=-hz}else{fling(o.g,hx*v,hz*v);T.obs.forEach(q=>{if(!q.dyn&&q.g===o.g)q.dead=true})}};
    const gadStep=dt=>{if(s.whl>0)s.whl=Math.max(0,s.whl-dt);
      if(sprT>0){sprT-=dt;drpA+=dt;while(drpA>.025){drpA-=.025;const hx=Math.sin(s.h),hz=Math.cos(s.h),j=(Math.random()-.5)*.2,dx=hx+hz*j,dz=hz-hx*j;shells.push({w:1,x:s.x+hx*2.6,y:(s.dy||0)+3.7,z:s.z+hz*2.6,vx:dx*26+s.vx,vz:dz*26+s.vz,vy:5+Math.random()*1.5,t:0,gy:s.dy||0})}}
      if(sirT>0){sirT-=dt;sirB-=dt;if(sirB<=0){sirB=.45;beep(Math.floor(sirT/.45)%2?960:700,.4)}
        snakes.forEach(q=>{if(!q.k&&ahead(q.ti,70)){q.dir=q.lat>=0?1:-1;q.lat=clamp(q.lat+q.dir*4*dt,-q.hw,q.hw)}});if(anim&&!anim.k&&anim.lat!=null&&ahead(anim.ti,70))anim.lat+=anim.dir*6*dt}};
    const shellStep=dt=>{cool=Math.max(0,cool-dt);$("rv-fire").classList.toggle("cool",cool>0);gadStep(dt);
      for(let n=shells.length-1;n>=0;n--){const b=shells[n];let gone=false;
        if(b.w){b.t+=dt;b.vy-=10*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;const o=(T.obs||[]).find(o=>!o.dead&&Math.hypot(b.x-o.x,b.z-o.z)<o.r+.8);
          if(o){const m=Math.hypot(b.vx,b.vz)||1;knock(o,b.vx/m,b.vz/m,13);spawnPuff(b.x,b.z,[.65,.85,1],.8,.9)}if(o||b.y<b.gy+.1||b.t>1.6){if(!o&&Math.random()<.2)spawnPuff(b.x,b.z,[.65,.85,1],.45,.4);shells.splice(n,1)}continue}
        if(b.p){b.t+=dt;b.vy-=9.8*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;if(b.y<=b.gy+.35){const x=Math.hypot(b.x-b.x0,b.z-b.z0),g=targets.find(g=>!g.hit&&Math.hypot(b.x-g.x,b.z-g.z)<3.4),law="x = u·t = "+Math.round(b.u)+" m/s × "+b.t.toFixed(2).replace(".",",")+" s ≈ "+Math.round(x)+" m";
            if(g){g.hit=1;hits++;beep(1200,.12);try{localStorage.setItem("pim_ride_coins",String((+localStorage.getItem("pim_ride_coins")||0)+1))}catch(e){}say("🎯 Στόχος "+hits+"/"+targets.length+" · "+law,2400)}else say("📦 "+law,1600);
            spawnPuff(b.x,b.z,[.8,.7,.5],.7,.6);shells.splice(n,1)}continue}
        for(let q=0;q<4&&!gone;q++){const st=b.v*dt/4;b.x+=b.hx*st;b.z+=b.hz*st;b.d+=st;
          const o=(T.obs||[]).find(o=>!o.dead&&Math.hypot(b.x-o.x,b.z-o.z)<o.r+.9);
          if(o){gone=true;boom(b.x,b.y,b.z);
            if(o.dyn){s.hitO=o;s.hitVx=b.hx*24;s.hitVz=b.hz*24;s.hitNx=-b.hx;s.hitNz=-b.hz}
            else{fling(o.g,b.hx*24,b.hz*24);T.obs.forEach(q=>{if(!q.dyn&&q.g===o.g)q.dead=true})}}}
        if(gone||b.d>70)shells.splice(n,1)}};

    const trStep=dt=>{if(!running&&gstate!=="run")return;lastDt=dt;shellStep(dt);snakes.forEach(q=>{if(q.gone)return;if(q.k){const k=q.k;k.t+=dt;k.vy-=15*dt;q.x+=k.vx*dt;q.z+=k.vz*dt;q.y+=k.vy*dt;q.h+=k.w*dt;q.rz=(q.rz||0)+k.w*.6*dt;if(k.t>2)q.gone=true}else snakeAt(q,dt)});;;trT+=dt;traf.forEach(c=>{if(c.k){const k=c.k;k.t+=dt;k.vy-=14*dt;k.y+=k.vy*dt;if(k.y<0){k.y=0;k.vy=k.vy<-2?-k.vy*.2:0}c.x+=k.vx*dt;c.z+=k.vz*dt;const f=Math.exp(-(k.y>0?.1:1.3)*dt);k.vx*=f;k.vz*=f;c.h+=k.w*dt;k.w*=Math.exp(-1.1*dt);if(k.t>2.8){c.k=null;c.ti=(s.idx+Math.floor(N*.45))%N;c.lat=c.tl=(c.lat>0?1:-1)*3.4;c.cs.forEach(o=>{if(T.obs&&T.obs.indexOf(o)<0)T.obs.push(o)})}return}c.ti+=c.v*dt/T.SP;if(T.jz!=null){const u=(c.ti%N)-T.jz;if(u>-8&&u<26)c.ti=T.jz+26.5}let tl=(c.lat>0?1:-1)*3.4;if(T.og)T.og.forEach(o=>{let d=o.i-c.ti%N;if(d<-N/2)d+=N;if(d>N/2)d-=N;if(d>-4&&d<26&&Math.abs(o.lat-tl)<3.1)tl=o.lat>0?-3.6:3.6});if(sirT>0&&ahead(Math.floor(((c.ti%N)+N)%N),80)){tl=(c.lat>0?1:-1)*(W-.5);c.lat+=clamp(tl-c.lat,-3*dt,3*dt)}c.tl=tl;c.lat+=clamp(tl-c.lat,-2*dt,2*dt)});
    props.forEach(p=>{const k=p.k;if(!k)return;k.t+=dt;k.vy-=15*dt;p.y+=k.vy*dt;if(p.y<(p.top!=null?0:0)){p.y=0;k.vy=k.vy<-2.5?-k.vy*.3:0;k.vx*=.6;k.vz*=.6;k.w*=.6}p.x+=k.vx*dt;p.z+=k.vz*dt;const f=Math.exp(-(p.y>0?.1:2.6)*dt);k.vx*=f;k.vz*=f;p.h+=k.w*dt;p.rz=(p.rz||0)+(p.y>0?k.w*.4*dt:0)});
    peds.forEach(p=>{p.s+=p.dir*p.v*dt/T.SP;if(p.s>N-30)p.s=40;if(p.s<40)p.s=N-30});trPlace();
    if(TRM&&running&&s.started&&!s.done){
      coins.forEach(c=>{if(c.got)return;if(Math.hypot(c.x-s.x,c.z-s.z)<2.5){c.got=1;cnN++;try{localStorage.setItem("pim_ride_coins",String((+localStorage.getItem("pim_ride_coins")||0)+1))}catch(_){}beep(1100+Math.min(cnN,12)*40,.08);drawCn()}});
      if(!anim){evT-=dt;if(evT<=0){const sp=Math.hypot(s.vx,s.vz),ia=Math.round(s.idx+Math.max(16,sp)*3.4/T.SP)%N;if(!T.mtn&&aniOK()&&sp>9&&!(ia>=T.tun[0]-(T.dip?56:12)&&ia<=T.tun[1]+(T.dip?56:12))&&!T.inZ(ia,18)&&!(T.obs||[]).some(o=>!o.dyn&&Math.abs(o.i-ia)<14)){const sd=Math.random()<.5?1:-1;anim={ti:ia,ci:Math.floor(Math.random()*4),lat:sd*(W+2.5),dir:-sd,c:{dyn:true,kn:1,x:0,z:0,r:.95,i:ia,vx:0,vz:0,g:300}};T.obs&&T.obs.push(anim.c);evT=20+Math.random()*14;}else evT=2}}
      else if(anim.k){const k=anim.k;k.t+=dt;k.vy-=15*dt;k.y+=k.vy*dt;if(k.y<0){k.y=0;k.vy=k.vy<-3?-k.vy*.28:0;k.vx*=.7;k.vz*=.7;k.w*=.7}anim.x+=k.vx*dt;anim.z+=k.vz*dt;const f=Math.exp(-(k.y>0?.15:2.2)*dt);k.vx*=f;k.vz*=f;anim.h+=k.w*dt;k.rz+=(k.y>0?k.w*.5*dt:0);if(k.t>2.6)anim=null}
      else{anim.lat+=anim.dir*4.2*dt;const p=posAt(anim.ti,anim.lat);anim.x=p.x;anim.z=p.z;const nx=p.tz,nz=-p.tx;anim.h=Math.atan2(nx*anim.dir,nz*anim.dir);anim.c.x=p.x;anim.c.z=p.z;anim.c.i=anim.ti%N;if(Math.abs(anim.lat)>W+3){const k=T.obs.indexOf(anim.c);if(k>=0)T.obs.splice(k,1);anim=null}}}};
  let AQG=null;const AQM={};
  const aqItems=out=>{const a0=T.tun[0],a1=T.tun[1],len=a1-a0,Rr=W+2.4,H0=2.2,mid=T.pts[(a0+len/2|0)%N];if(Math.hypot(mid[0]-s.x,mid[1]-s.z)>len*T.SP/2+230)return;
    let ci=s.idx-a0;if(ci>N/2)ci-=N;if(ci<-N/2)ci+=N;const cu=clamp(ci/len,-.3,1.3),sent={};
    const fish=(nm,u,l,y,dir,sc,roll,side)=>{u=clamp(u,.015,.985);const a=aniGet(nm);if(!a)return;const ph=((trT/(a.D.dur*(nm==="f_whale"?1.6:1))))%1;let st=sent[nm];if(st===undefined){const f0=a.fi;aniFrame(a,Math.floor(ph*a.D.n)%a.D.n);st=sent[nm]=a.fi!==f0}
      const p=posAt(a0+u*len,l),o={id:nm,g:a.g,dirty:st,x:p.x,y:y-T.dip.D,z:p.z,h:Math.atan2(p.tx*dir+p.tz*(side||0),p.tz*dir-p.tx*(side||0))};sent[nm]=false;if(sc)o.s=sc;if(roll)o.rz=roll;out.push(o)};
    const wrap=v=>((v%1)+1)%1,ping=v=>{const w=wrap(v/2)*2;return w<1?[w,1]:[2-w,-1]};
    /* κοπάδια */
    [["f_clown",-1,.12,2.6,7,.5],["f_tuna",1,.28,4.2,9,.34],["f_blue",-1,.55,5.5,9,.45],["f_clown",1,.66,2.2,6,.4],["f_tuna",-1,.8,3.4,8,.38],["f_blue",1,.9,6.2,7,.3]].forEach(([nm,sd,u0,y,n,sp],g0)=>{const[c,d]=ping(u0+trT*sp*.07);
      for(let k=0;k<n;k++){const h1=((k*37+g0*11)%17)/17,h2=((k*53+g0*5)%13)/13,h3=((k*29+g0*7)%11)/11;fish(nm,c+(h1-.5)*.11,sd*(Rr+1.6+h2*3.8),y+(h3-.5)*2.4+Math.sin(trT*1.7+k)*.25,d,1.15+h1*.6,Math.sin(trT*3+k)*.05)}});
    /* καρχαρίας που σε συνοδεύει, δελφίνια μπροστά, σαλάχι και φάλαινα από πάνω */
    fish("f_shark",cu+.16+Math.sin(trT*.35)*.1,Rr+6.5+Math.sin(trT*.5)*1.5,4.6+Math.sin(trT*.8)*.6,1,0,0);
    fish("f_shark",1-wrap(trT*.045),-(Rr+10),7,-1,.8,0);
    [[0,-4,9.9],[.07,2.5,10.7]].forEach(([du,l,y],k)=>fish("f_dolphin",cu+.2+du+Math.sin(trT*.4+k*2)*.05+Math.sin(trT*.137+k*5)*.11,l+Math.sin(trT*.9+k)*1.5+Math.sin(trT*.23+k*4)*5,y+.5+Math.sin(trT*2+k*2.4)*.5+Math.sin(trT*.31+k*2)*1.1,1,0,Math.sin(trT*2+k)*.12+Math.sin(trT*.31+k*2+1.57)*.25));
    {const[c,d]=ping(.3+trT*.035);fish("f_manta",c,-Rr-3+Math.sin(trT*.3)*5,9.6+Math.sin(trT*.7),d,0,Math.sin(trT*.9)*.1)}
    fish("f_whale",.86-clamp(cu,0,1)*.45,-(Rr+8)+Math.sin(trT*.2)*1.5,3.6+Math.sin(trT*.6)*.6,-1,1.15,0,.1);
    /* ψάρια στις δεξαμενές πριν και μετά το τούνελ, και ένα δελφίνι που πηδάει έξω */
    {const{a,b,R,D}=T.dip,pool=(nm,i,l,y,dir,sc)=>{const u=(i-a0)/len,an=aniGet(nm);if(!an)return;let st=sent[nm];if(st===undefined){const f0=an.fi;aniFrame(an,Math.floor(((trT/an.D.dur)%1)*an.D.n)%an.D.n);st=sent[nm]=an.fi!==f0}const p=posAt(i,l);out.push({id:nm,g:an.g,dirty:st,x:p.x,y,z:p.z,h:Math.atan2(p.tx*dir,p.tz*dir),s:sc});sent[nm]=false};
      [[a-R,a],[b,b+R]].forEach(([i0,i1],z)=>{[["f_clown",-1,.18],["f_blue",1,.35],["f_tuna",-1,.55],["f_clown",1,.7],["f_blue",-1,.85]].forEach(([nm,sd,u0],g0)=>{const[c,d]=ping(u0+z*.13+trT*.03);
          for(let k=0;k<5;k++)pool(nm,i0+3+clamp(c+(k-2)*.025,0,1)*(i1-i0-6),sd*(W+5.5+((k*3+g0)%5)*1.7),-1.6-((k*7+g0*3)%9)*.5+Math.sin(trT*1.8+k)*.2,d,1.3)});
        {const tt=trT+z*3.4,n=Math.floor(tt/6.5),u=tt/6.5-n,hs=k=>{const v=Math.sin(n*12.9898+z*78.233+k*37.719)*43758.5453;return v-Math.floor(v)},kind=Math.floor(hs(1)*4),sd=hs(2)<.5?-1:1,dir=hs(4)<.5?-1:1,sink=clamp(1-Math.min(u,1-u)*9,0,1)*5;
          let l=W+7+hs(5)*7,y=-3,rz=0,run=10+hs(6)*10;
          if(kind===0){const q=clamp((u-.2)/.45,0,1);y=-3+Math.sin(q*Math.PI)*(6+hs(7)*3);rz=(q>0&&q<1)?Math.cos(q*Math.PI)*.95:0}
          else if(kind===1){const q=clamp((u-.12)/.7,0,1),w=q*Math.PI*(hs(7)<.5?2:3);y=-3+Math.abs(Math.sin(w))*4.6;rz=(q>0&&q<1)?Math.cos(w)*sgn(Math.sin(w))*.7:0;run*=1.3}
          else if(kind===2){y=-2.6+Math.sin(u*14)*.5;rz=Math.cos(u*14)*.18;l+=Math.sin(u*Math.PI)*5;run*=1.6}
          else{const q=clamp((u-.3)/.3,0,1);y=-3.4+Math.sin(q*Math.PI)*5;rz=(q>0&&q<1)?Math.cos(q*Math.PI)*.7:0;run*=.6}
          const ij=clamp(i0+(.1+hs(3)*.75)*(i1-i0)+dir*(u-.5)*run,i0+2,i1-2);pool("f_dolphin",ij,sd*l,y-sink,dir,.85+hs(8)*.35);if(out.length&&out[out.length-1].id==="f_dolphin")out[out.length-1].rz=rz}
        pool("f_shark",i0+wrap(trT*.02+z*.4)*(i1-i0),(z?1:-1)*(W+11),-4.6,1,.8)})}
    /* φυσαλίδες */
    if(!AQM.bub){const g=mkG();G3.sphere(g,0,0,0,.14,.14,.14,[.75,.92,1],4,5);AQM.bub=g}
    for(let k=0;k<30;k++){const u=((k*41)%30+.5)/30,sd=k%2?1:-1,y=wrap(trT*(.09+(k%5)*.012)+k*.37)*11,p=posAt(a0+u*len,sd*(Rr+1.5+((k*7)%11)));out.push({id:"bub",g:AQM.bub,x:p.x+Math.sin(trT*2+k)*.2,y:y-T.dip.D,z:p.z,h:0,s:.5+(k%4)*.3})}
    /* το γυαλί σχεδιάζεται τελευταίο, για να φαίνονται τα ψάρια πίσω του */
    if(!AQG){const g=mkG(),K=14;for(let i=a0;i<=a1;i++){const j=i%N,P=T.pts[j],Nr=T.nrm[j];for(let a=0;a<=K+2;a++){let x,y,nx,ny;if(a===0){x=Rr;y=.6;nx=1;ny=0}else if(a===K+2){x=-Rr;y=.6;nx=-1;ny=0}else{const t=(a-1)/K*Math.PI;x=Math.cos(t)*Rr;y=H0+Math.sin(t)*Rr*.62;nx=Math.cos(t);ny=Math.sin(t)}g.v([P[0]+Nr[0]*x,y,P[1]+Nr[1]*x],[-Nr[0]*nx,-ny,-Nr[1]*nx],[.6,.9,1],27,[0,0])}}
        for(let i=0;i<len;i++)for(let a=0;a<K+2;a++){const q=i*(K+3)+a;g.i.push(q,q+1,q+K+3,q+1,q+K+4,q+K+3)}
        for(let v=1;v<g.p.length;v+=3)g.p[v]-=T.dip.D;
        /* ράμπες: τζάμι δεξιά-αριστερά και επιφάνεια νερού */
        const{a,b,R}=T.dip,band=(i0,i1,f,n,kd)=>{const o=g.p.length/3;for(let i=i0;i<=i1;i++){const j=i%N,P=T.pts[j],Nr=T.nrm[j];f(i).forEach(([x,y])=>g.v([P[0]+Nr[0]*x,y,P[1]+Nr[1]*x],n,[.6,.9,1],kd,[0,0]))}for(let i=0;i<i1-i0;i++){const q=o+i*2;g.i.push(q,q+1,q+2,q+1,q+3,q+2)}};
        [[a-R,a],[b,b+R]].forEach(([i0,i1])=>[-1,1].forEach(sd=>{band(i0,i1,i=>[[sd*(W+2.95),-.3],[sd*17,-.3]],[0,1,0],27);band(i0,i1,i=>[[sd*(W+2.9),T.hy(i)],[sd*(W+2.9),Math.max(T.hy(i)+1.1,-.28)]],[sd,0,0],28)}));AQG=g}
    out.push({id:"aqgl",g:AQG,x:0,y:0,z:0,h:Math.PI/2})};
  let dipFn0=null;
  const trItems=()=>{const out=[];const ph=Math.floor(trT*3);
    drv.cars=traf.map(c=>({y:c.k?c.k.y:T.hy(c.ti),x:c.x,z:c.z,h:c.h,col:tcols[c.col],ty:c.col,st:clamp((c.tl-c.lat)*.08,-.3,.3),wa:trT*c.v/.42}));if(opts.mp)drv.cars=drv.cars.concat(opts.mp.cars(trT));;
    ;
    peds.forEach(p=>{const sj=((Math.floor(p.s))%N+N)%N;if((sj>=T.tun[0]-(T.dip?48:10)&&sj<=T.tun[1]+(T.dip?48:10))||T.inZ(sj,6))return;const q=posAt(p.s,p.lat);if(Math.hypot(q.x-s.x,q.z-s.z)>130)return;const hh=Math.atan2(q.tx*p.dir,q.tz*p.dir),f0=p.v>0?Math.floor(((trT*p.v/1.4/1.04+p.ph0)%1)*10)%10:10,pg=pedGet(p.ch|0,f0);if(pg){out.push({id:pg.id,g:pg.g,x:q.x,y:0,z:q.z,h:hh});return}const sw=(ph+p.col)%2,id="pd"+p.col+sw,cc=[[.8,.2,.2],[.2,.45,.8],[.85,.7,.2]][p.col];if(!PG[id])PG[id]=pedGeo(cc,sw?1:-1);out.push({id,g:PG[id],x:q.x,y:Math.abs(Math.sin(trT*5+p.col))*.03,z:q.z,h:hh})});
    ;
    if(GAD==="parcels"){const tg=(id,c)=>{if(!BG[id]){const g=mkG();[[3.2,c,.05],[2.3,[.97,.97,.97],.07],[1.4,c,.09],[.55,[.97,.97,.97],.11]].forEach(([r,col,h])=>G3.cyl(g,[0,0,0],[0,h,0],r,r,col,4,28));BG[id]=g}return BG[id]};
      targets.forEach(g=>{if(!ahead(g.i,170))return;const id=g.hit?"tgok":"tg";out.push({id,g:tg(id,g.hit?[.15,.75,.3]:[.9,.16,.18]),x:g.x,y:g.y+.02,z:g.z,h:0});
        if(!g.hit){if(!BG.tgm){const m=mkG();G3.cyl(m,[0,0,0],[0,1.1,0],.02,.75,[1,.2,.15],4,14);G3.cyl(m,[0,1.1,0],[0,1.9,0],.28,.28,[1,.2,.15],4,10);BG.tgm=m}out.push({id:"tgm",g:BG.tgm,x:g.x,y:g.y+3.2+Math.sin(trT*4)*.3,z:g.z,h:trT*2})}})}
    if(sirT>0){const k=Math.floor(sirT*7)%2,id="sir"+k;if(!BG[id]){const g=mkG();G3.sphere(g,0,0,0,.34,.24,.34,k?[1,.12,.12]:[.15,.4,1],4,10);BG[id]=g}const hx=Math.sin(s.h),hz=Math.cos(s.h),sd=k?.45:-.45;out.push({id,g:BG[id],x:s.x+hz*sd,y:s.y+(bb.y1||1.6)+.22,z:s.z-hx*sd,h:s.h})}
    shells.forEach(b=>{if(b.w){if(!BG.drop){const g=mkG();G3.sphere(g,0,0,0,.3,.3,.3,[.45,.75,1],4,6);BG.drop=g}out.push({id:"drop",g:BG.drop,x:b.x,y:b.y,z:b.z,h:0});return}
      if(b.p){if(!BG.parcel){const g=mkG();Bx(g,0,0,0,.8,.6,.8,[.7,.5,.28]);Bx(g,0,0,0,.83,.63,.16,[.9,.82,.6]);BG.parcel=g}out.push({id:"parcel",g:BG.parcel,x:b.x,y:b.y,z:b.z,h:b.t*3});return}
      if(!BG.shell){const gg=mkG();G3.sphere(gg,0,0,0,.28,.28,.28,[1,.75,.2],4,8);BG.shell=gg}out.push({id:"shell",g:BG.shell,x:b.x,y:b.y,z:b.z,h:0})});
    props.forEach(p=>{if(p.gone)return;if(p.sm||p.sb){const dx=p.x-s.x,dz=p.z-s.z;if(dx*dx+dz*dz>48400)return;
        if(p.sm){if(!BG.sman){const gg=mkG();holAdd(gg,"SH",0,0,0,0,1,1);BG.sman=gg}out.push({id:"sman",g:BG.sman,x:p.x,y:0,z:p.z,h:p.h})}
        else{const id="sb"+p.sb;if(!BG[id]){const gg=mkG();if(p.sb===1)G3.sphere(gg,0,0,0,.44,.42,.44,[.97,.98,1],20,7);else if(p.sb===2)G3.sphere(gg,0,0,0,.24,.22,.24,[.93,.95,1],20,6);else{G3.cyl(gg,[0,0,0],[0,.45,0],.26,.24,[.14,.14,.18],20,8);G3.cyl(gg,[0,0,0],[0,.05,0],.44,.44,[.14,.14,.18],20,8)}BG[id]=gg}out.push({id,g:BG[id],x:p.x,y:p.y+(p.sb===3?0:p.sb===1?.3:.15),z:p.z,h:p.h,rz:p.rz||0})}return}
      if(!BG.crate){const gg=mkG();Bx(gg,0,.7,0,1.4,1.4,1.4,[.64,.46,.26]);Bx(gg,0,.7,0,1.47,.17,1.47,[.5,.34,.18]);Bx(gg,0,.7,0,.17,1.47,1.47,[.5,.34,.18]);Bx(gg,0,.7,0,1.47,1.47,.17,[.5,.34,.18]);BG.crate=gg}out.push({id:"crate",g:BG.crate,x:p.x,y:p.y,z:p.z,h:p.h,rz:p.rz||0})});
    if(T.env===2&&T.snow){const lk=T.snow.lake,lf=T.snow.lift;
      if(lk&&Math.hypot(lk.x-s.x,lk.z-s.z)<230){for(let k=0;k<7;k++){const id="sk"+(k%4);if(!BG[id]){const gg=mkG(),c=[[.9,.15,.2],[.15,.45,.9],[.98,.75,.1],[.2,.7,.4]][k%4];[-.16,.16].forEach(o=>{Bx(gg,o,.45,0,.18,.7,.2,[.14,.16,.24]);Bx(gg,o,.07,.04,.07,.07,.55,[.8,.82,.88])});Bx(gg,0,1.13,.06,.55,.68,.34,c);[-.46,.46].forEach(o=>Bx(gg,o,1.28,.04,.4,.14,.14,c));G3.sphere(gg,0,1.7,.1,.21,.21,.21,[.93,.72,.56],20,6);G3.sphere(gg,0,1.85,.09,.22,.16,.22,c,20,6);G3.sphere(gg,0,2.02,.09,.09,.09,.09,[1,1,1],20,4);BG[id]=gg}
          const dir=k%3===0?-1:1,rr=lk.r*(.32+(k%4)*.17),a=trT*dir*(4.2/rr)+k*1.9,w=rr+Math.sin(trT*.7+k)*.8;out.push({id,g:BG[id],x:lk.x+Math.cos(a)*w,y:.1,z:lk.z+Math.sin(a)*w,h:Math.atan2(-Math.sin(a)*dir,Math.cos(a)*dir),rz:dir*(.12+Math.sin(trT*5+k)*.06)})}}
      if(lf){const P=T.pts[lf.i],Nr=T.nrm[lf.i],Tn=T.tan[lf.i];if(Math.hypot(P[0]-s.x,P[1]-s.z)<260){for(let k=0;k<14;k++){const id="ch"+(k%4);if(!BG[id]){const gg=mkG(),c=[[.9,.15,.2],[.15,.45,.9],[.98,.75,.1],[.6,.25,.75]][k%4],m=[.2,.22,.28];Bx(gg,0,-1.5,0,.14,3,.14,m);Bx(gg,0,-3,-.1,1.9,.14,.8,[.86,.14,.16]);Bx(gg,0,-2.6,-.48,1.9,.7,.12,[.86,.14,.16]);[-.45,.45].forEach(o=>{Bx(gg,o,-2.55,-.12,.5,.7,.34,c);G3.sphere(gg,o,-1.98,-.1,.22,.22,.22,[.93,.72,.56],20,6);G3.sphere(gg,o,-1.82,-.1,.23,.16,.23,c,20,5);[-.16,.16].forEach(e=>{Bx(gg,o+e,-3.05,.3,.14,.14,.7,[.14,.16,.24]);Bx(gg,o+e,-3.62,.55,.14,1,.14,[.14,.16,.24]);Bx(gg,o+e,-4.15,.75,.1,.07,1.3,c)})});BG[id]=gg}
          const sd=k<7?1:-1,l=((((k%7)*18+trT*2.6)%126)-63)*sd,o=1.9*sd;out.push({id,g:BG[id],x:P[0]+Nr[0]*l+Tn[0]*o,y:13,z:P[1]+Nr[1]*l+Tn[1]*o,h:Math.atan2(Nr[0]*sd,Nr[1]*sd),rz:Math.sin(trT*1.4+k)*.035})}}}}
    if(snakes.length){const a=aniGet("snake");if(a){const f0=a.fi;aniFrame(a,Math.floor((trT/(a.D.dur*1.5))*a.D.n)%a.D.n);let dirty=a.fi!==f0;snakes.forEach(q=>{if(q.gone)return;const dx=q.x-s.x,dz=q.z-s.z;if(dx*dx+dz*dz>40000)return;const o={id:"snake",g:a.g,dirty,x:q.x,y:q.y,z:q.z,h:q.h};if(q.k)o.rz=q.rz;out.push(o);dirty=false})}}
    if(anim&&anim.x!=null){const a=aniGet(ANISP[T.env|0][anim.ci&1]);if(a){if(!anim.k)a.ph=(a.ph+lastDt/(a.D.dur*1.15))%1;const f0=a.fi;aniFrame(a,Math.floor(a.ph*a.D.n)%a.D.n);const o={id:"an_"+a.nm,g:a.g,dirty:a.fi!==f0,x:anim.x,y:anim.k?anim.k.y:0,z:anim.z,h:anim.h};if(anim.k)o.rz=anim.k.rz;out.push(o)}}
    if(coins.length){if(!AG.cn)AG.cn=(()=>{const g=mkG();G3.cyl(g,[0,0,-.1],[0,0,.1],.8,.8,[1,.72,.1],4,18);G3.cyl(g,[0,0,.095],[0,0,.12],.56,.56,[1,.92,.45],4,16);G3.cyl(g,[0,0,-.12],[0,0,-.095],.56,.56,[1,.92,.45],4,16);return g})();coins.forEach((c,k)=>{if(c.got)return;let d=c.i-s.idx;if(d>N/2)d-=N;if(d<-N/2)d+=N;if(d<-8||d>150)return;out.push({id:"cn",g:AG.cn,x:c.x,y:1.3+Math.sin(trT*3+k)*.12,z:c.z,h:trT*3+k})})}
    const bc=ENVB[T.env|0],bx=s.x+Math.sin(s.h)*70,bz=s.z+Math.cos(s.h)*70;birds.forEach((b,k)=>{const a=b.th+trT*b.w,vx=-b.rx*Math.sin(a),vz=b.rz*Math.cos(a),up=(Math.floor(trT*5+b.ph*5)%2)?1:0,id="bd"+(T.env|0)+up;if(!BG[id])BG[id]=birdGeo(up,bc);out.push({id,g:BG[id],x:bx+b.rx*Math.cos(a),y:b.al+Math.sin(trT*1.3+k)*3,z:bz+b.rz*Math.sin(a),h:Math.atan2(vx,vz)+Math.PI/2*0,s:b.sc})});
    if(T.dip&&window.SEA){const dp=dipFn0||(dipFn0=dipFn(T));out.forEach(o=>{if(o.id==="cn"||o.id==="crate"||o.id[0]==="p"||o.id.slice(0,3)==="an_")o.y+=dp(o.x,o.z)});aqItems(out)}
    return out};
  if(!T.brake)drv.extra=trItems;
  drv.rs=clamp(drv.rs,.6,1);
  let wx="d";const XPv=opts.xp||0,WXU={d:0,r:300,n:600};
  let gold=30,silver=38,best=null,bestT=0,rec=[],recT=0,ghostI=0,ut=[],utA=0;
  const bkey=()=>"pim_ride:"+(P.code||"x")+":"+(T.seed||0)+":"+Math.round(RK)+":"+wx;
  const medals=()=>{if(T.brake)return;let r=null;try{r=apLap(Object.assign({},T,{obs:null}),PERF(wx==="r"))}catch(e){}const ap=r?r.t:T.L/(s.vm*.62);gold=Math.ceil(ap*1.14*10)/10;silver=Math.ceil(ap*1.43*10)/10};
  const lblB=()=>{$("rv-b").textContent=(bestT?"καλύτερος "+fmt(bestT)+" · 🥇 ≤ "+fmt(gold):"στόχος χρυσό ≤ "+fmt(gold))};
  const loadBest=()=>{try{best=JSON.parse(localStorage.getItem(bkey())||"null")}catch(e){best=null}bestT=best&&best.t||0;lblB();drv.ghost=best&&best.rec&&best.rec.length?{x:best.rec[0][0],y:0,z:best.rec[0][1],h:best.rec[0][2]}:null};
  const STG=opts.stage||null,BRK=!!T.brake&&!STG;if(T.brake)root.classList.add("brk");if(STG)root.classList.add("stg");
  const wxOK=w=>T.brake||XPv>=WXU[w]||opts.wxAll;
  {const td=$("rv-td"),r0=Math.random(),ti=r0<.45?0:r0<.78?1:2;if(td)td.className=ti===0?"":ti===1?"g":"c";const L=ti===0?[.45,.8,.4]:ti===1?[.86,.2,.45]:[.2,.9,.15],m=Math.hypot(L[0],L[1],L[2]);drv.ls=L.map(v=>v/m);drv.sha=ti===0?.46:ti===1?.52:.16;drv.sh=true;drv.tod=ti;drv.ss=ti===1}
  const setWx=w=>{wx=w;s.wet=w==="r"?1:0;const e=$("rv-wx");e.className=w==="d"?"":w;$("rv-rn").className=w==="r"?"on":"";medals();loadBest();try{localStorage.setItem("pim_ride_wx",w)}catch(_){}};
  const topV=()=>(s.ac-1.1)/(s.ac/s.vm+.035);
  const cpNow=()=>PERF(wx==="r");

  /* ήχος */
  let eP=null,mg=null,esrc=[],elp=null,ac=null,eo=null,eo2=null,eg=null,tg=null,wg=null,ns=null;
  const audio=()=>{if(ac)return;try{ac=new(window.AudioContext||window.webkitAudioContext)();
    const EP=opts.eng||{w:"sawtooth",w2:"square",f0:38,fk:150,r2:.5,g2:.35,lp:900,lfo:0,ld:0,g:1};eP=EP;
    mg=ac.createGain();mg.gain.value=vol;mg.connect(ac.destination);let EL=null;try{if(opts.engL)EL=opts.engL()}catch(_){}
    const lp=ac.createBiquadFilter();lp.type="lowpass";lp.frequency.value=EP.lp;elp=lp;const am=ac.createGain();am.gain.value=EL?1:1-EP.ld/2;eg=ac.createGain();eg.gain.value=0;lp.connect(am);am.connect(eg);eg.connect(mg);
    if(EL){const mk=(d,sr)=>{const b=ac.createBuffer(1,d.length,sr);b.copyToChannel(d,0);return b};const add=(d,sr,fp,c)=>{const bs=ac.createBufferSource(),gn=ac.createGain();bs.buffer=mk(d,sr);bs.loop=true;gn.gain.value=0;bs.connect(gn);gn.connect(lp);bs.start();esrc.push({bs,gn,fp,c,smp:!!EL.smp})};if(EL.smp)add(EL.d,EL.sr,1,0);else EL.lay.forEach(o=>add(o.d,o.sr,o.fp,o.c));eo=esrc[0].bs}
    else{if(EP.lfo){const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=EP.lfo;lg.gain.value=EP.ld/2;l.connect(lg);lg.connect(am.gain);l.start()}
    eo=ac.createOscillator();eo.type=EP.w;eo.connect(lp);eo.start();eo2=ac.createOscillator();eo2.type=EP.w2;const g2=ac.createGain();g2.gain.value=EP.g2;eo2.connect(g2);g2.connect(lp);eo2.start()}
    const buf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    ns=ac.createBufferSource();ns.buffer=buf;ns.loop=true;const bp=ac.createBiquadFilter();bp.type="bandpass";bp.frequency.value=1800;bp.Q.value=2.2;tg=ac.createGain();tg.gain.value=0;ns.connect(bp);bp.connect(tg);tg.connect(mg);
    const bp2=ac.createBiquadFilter();bp2.type="lowpass";bp2.frequency.value=600;wg=ac.createGain();wg.gain.value=0;ns.connect(bp2);bp2.connect(wg);wg.connect(mg);ns.start()}catch(e){ac=null}};
  const beep=(f,d)=>{if(!ac||muted)return;try{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.value=.12;o.connect(g);g.connect(mg||ac.destination);o.start();g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.stop(ac.currentTime+d)}catch(e){}};
  const thump=()=>{if(!ac||muted)return;try{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=70;g.gain.value=.3;o.connect(g);g.connect(mg||ac.destination);o.start();o.frequency.exponentialRampToValueAtTime(28,ac.currentTime+.18);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.2);o.stop(ac.currentTime+.22)}catch(e){}};
  const gw=()=>s.vm/5.2,gearOf=v=>Math.min(5,Math.floor(v/gw()));
  /* v338: μαρσάρισμα στην αντίστροφη μέτρηση */
  let rev=0,revV=0;const NOX=/^(kick-scooter|unicycle|hover)$/.test((opts.sel||{}).t||""),revRpm=()=>clamp(.15+rev*.8+(rev>.8?Math.sin(performance.now()*.045)*.055:0),.12,1);
  const sound=()=>{if(!ac||!eo)return;if(mg)mg.gain.value=vol;const v=Math.max(0,s.vF),g=gearOf(v),lo=g*gw(),cdR=gstate==="cd",rpm=cdR?revRpm():clamp(.18+(v-lo)/gw()*.78+(inp.gas>0?.06:0),.12,1);s.rpm=rpm;
    const on=(running||cdR)&&!muted&&!paused;const f=eP.f0+rpm*eP.fk+(s.boost?eP.f0*.8:0);
    if(esrc.length){const x=clamp((f-eP.f0)/eP.fk,0,1.4);if(esrc[0].smp){const r=eP.sm||[.7,1.5];esrc[0].bs.playbackRate.value=clamp(r[0]+(r[1]-r[0])*x,.4,2.2);esrc[0].gn.gain.value=1;elp.frequency.value=5000}else{esrc.forEach(o=>{o.bs.playbackRate.value=clamp(f/o.fp,.4,3);o.gn.gain.value=Math.sqrt(Math.max(0,1-Math.abs(x-o.c)/.5))});elp.frequency.value=Math.max(1600,eP.lp*2.2)*(.7+.4*rpm)}}
    else{eo.frequency.value=f;eo2.frequency.value=f*eP.r2;elp.frequency.value=eP.lp*(.65+.5*rpm)}
    eg.gain.value=on?(.05+.05*(inp.gas>0?1:.4))*eP.g*(esrc.length?1.8:1):0;
    tg.gain.value=on&&s.skid?clamp(s.slip/8,.1,.32)*.5:0;wg.gain.value=on?clamp(v/s.vm,0,1)*.12+(s.off?.06:0):0};

  /* είσοδος */
  const lz=$("rv-lz"),jb=$("rv-jb"),jk=$("rv-jk"),jh=$("rv-jh");let jid=null,ox=0,oy=0;
  lz.addEventListener("pointerdown",e=>{if(jid!==null)return;jid=e.pointerId;lz.setPointerCapture(jid);e.preventDefault();ox=e.clientX;oy=e.clientY;jb.style.display="block";jb.style.left=ox+"px";jb.style.top=oy+"px";jk.style.transform="translate(0,0)";jh.style.opacity=0});
  lz.addEventListener("pointermove",e=>{if(e.pointerId!==jid)return;let dx=e.clientX-ox,dy=e.clientY-oy;const m=Math.hypot(dx,dy);if(m>55){dx*=55/m;dy*=55/m}jk.style.transform=`translate(${dx}px,${dy}px)`;const x=clamp(dx/55*1.15,-1,1);inp.steer=-Math.sign(x)*Math.pow(Math.abs(x),1.3)});
  const jup=e=>{if(e.pointerId!==jid)return;jid=null;inp.steer=0;jb.style.display="none";jh.style.opacity=1};lz.addEventListener("pointerup",jup);lz.addEventListener("pointercancel",jup);
  const pad=(id,k)=>{const el=$(id);el.addEventListener("pointerdown",e=>{el.setPointerCapture(e.pointerId);inp[k]=1;el.classList.add("on");e.preventDefault()});const off=()=>{inp[k]=0;el.classList.remove("on")};el.addEventListener("pointerup",off);el.addEventListener("pointercancel",off)};
  $("rv-fire").style.setProperty("display",GAD?"flex":"none","important");if(GAD&&GAD!=="tank"){const L={siren:["🚨","ΣΕΙΡ"],water:["💦","ΝΕΡΟ"],wheelie:["🏍️","ΑΛΜΑ"],parcels:["📦","ΔΕΜΑ"]}[GAD];$("rv-fire").innerHTML=L[0]+"<small>"+L[1]+"</small>"}$("rv-fire").addEventListener("pointerdown",e=>{e.preventDefault();fire()});pad("rv-pg","gas");pad("rv-pb","brake");pad("rv-nb","nitro");
  const keys={},kb=()=>{const l=keys.ArrowLeft||keys.a||keys.A,r=keys.ArrowRight||keys.d||keys.D;if(l||r||keys._w)inp.steer=(l?1:0)-(r?1:0);keys._w=!!(l||r);
    if(keys.ArrowUp||keys.w||keys.W)inp.gas=1;else if(!$("rv-pg").classList.contains("on"))inp.gas=0;
    if(keys.ArrowDown||keys.s||keys.S||keys[" "])inp.brake=1;else if(!$("rv-pb").classList.contains("on"))inp.brake=0};
  const KN=e=>{const c=e.code||"";return /^Key[A-Z]$/.test(c)?c[3].toLowerCase():c==="Space"?" ":c==="Escape"?"Escape":c.startsWith("Arrow")?c:(e.key||"")},kd=e=>{const k=KN(e);if(k==="Escape"){setP(!paused);return}if(k==="p"){if(opts.wxAll)auto=!auto;return}if(k==="f"){fire();return}if(k==="n"){inp.nitro=1;return}keys[k]=true;kb();if(k===" "||k.startsWith("Arrow"))e.preventDefault()},ku=e=>{const k=KN(e);keys[k]=false;if(k==="n")inp.nitro=0;kb()};
  addEventListener("keydown",kd);addEventListener("keyup",ku);
  const syncSn=()=>{const t=muted?"🔇":"🔊";$("rv-sn").textContent=t;$("rv-pm").textContent=t;$("rv-pv").value=Math.round(vol*100);if(mg)mg.gain.value=vol;$("rv-pe").textContent="Ήχος κινητήρα: "+(localStorage.getItem("pim_eng")==="old"?"απλός":"νέος")};
  const togM=()=>{muted=!muted;if(!muted&&vol<.05)vol=.5;audio();saveV();syncSn()};
  $("rv-sn").onclick=togM;$("rv-pm").onclick=togM;
  $("rv-pv").oninput=e=>{vol=clamp(+e.target.value/100,0,1);muted=vol===0;saveV();syncSn()};
  $("rv-pe").onclick=()=>{try{localStorage.setItem("pim_eng",localStorage.getItem("pim_eng")==="old"?"new":"old")}catch(_){}syncSn();$("rv-pe").textContent+=" (από την επόμενη βόλτα)"};
  syncSn();

  /* κίνηση καμερας + εφέ */
  let ck=1,camP=null,camH=s.h,shk=0,running=false,gstate="ld",cdT=0,rsAcc=0;const rr=rnd(7);
  const DIRT=(T.env|0)<2,PMAX=DIRT?64:26;const spawnPuff=(x,z,c,a,r)=>{if(puffs.length>=PMAX)puffs.shift();puffs.push({x,y:.25+((T.dip||T.mtn)?T.hy(s.idx):0),z,vy:.7+rr()*.8,vx:(rr()-.5)*1.2,vz:(rr()-.5)*1.2,r,gr:1.8+rr()*1.4,a,a0:a,c,life:0,max:.9+rr()*.5})};
  const addSkid=()=>{const wx=bb.x0*.62,hz=Math.max(.7,bb.z1*.82),sn=Math.sin(s.h),cs=Math.cos(s.h);
    const pL=[s.x+sn*wx+cs*hz,s.z+cs*wx-sn*hz],pR=[s.x+sn*wx-cs*hz,s.z+cs*wx+sn*hz];
    if(lastW&&s.skid&&!T.mtn&&!(T.dip&&drv.shx)){[[lastW[0],pL],[lastW[1],pR]].forEach(([a,b])=>{const dx=b[0]-a[0],dz=b[1]-a[1],m=Math.hypot(dx,dz)||1,nx=-dz/m*.1,nz=dx/m*.1;skSeg.push([a[0]-nx,a[1]-nz,a[0]+nx,a[1]+nz,b[0]+nx,b[1]+nz,b[0]-nx,b[1]-nz,clamp(s.slip/6,.3,.8)])});if(skSeg.length>2400)skSeg.splice(0,skSeg.length-2400);skid.dirty=true;skid.pend=true}
    lastW=s.skid?[pL,pR]:null};
  const rebuildSkid=()=>{if(!skid.pend)return;skid.pend=false;const g=new G3.Geo(),nS=skSeg.length;skSeg.forEach((q,qi)=>{const o=g.p.length/3,al=q[8]*(.35+.65*qi/Math.max(1,nS-1));[[0,1],[2,3],[4,5],[6,7]].forEach(([a,b])=>g.v([q[a],.03,q[b]],[0,1,0],[0,0,0],24,[al,0]));g.i.push(o,o+1,o+2,o,o+2,o+3)});skid.g=g;skid.dirty=true};
  const nitroOK=!!opts.nitro;$("rv-nl").textContent=nitroOK?"":"🔒 Nitro: αξεσουάρ Twin-Turbo";$("rv-nw").style.display=nitroOK?"block":"none";
  const dl=$("rv-dl"),dx2=dl.getContext("2d");
  const drawDial=()=>{const c=dx2,S=260,cx=130,cy=128,a0=.75*Math.PI,a1=2.25*Math.PI,kmax=Math.ceil((s.vm+14)*3.6/40)*40,ks=kmax>200?40:20;c.clearRect(0,0,S,S);
    c.fillStyle="rgba(8,14,30,.6)";c.beginPath();c.arc(cx,cy,120,0,7);c.fill();c.lineWidth=4;c.strokeStyle="rgba(255,255,255,.3)";c.stroke();
    const rp=clamp(s.rpm||.15,0,1);c.lineWidth=9;c.lineCap="round";c.strokeStyle=rp>.86?"#ff4d5e":"#19e6c1";c.beginPath();c.arc(cx,cy,109,a0,a0+(a1-a0)*rp);c.stroke();
    c.textAlign="center";c.textBaseline="middle";
    for(let k=0;k<=kmax;k+=ks){const a=a0+(a1-a0)*k/kmax,big=k%(ks*2)===0;c.lineWidth=big?4:2;c.strokeStyle="#fff";c.beginPath();c.moveTo(cx+Math.cos(a)*92,cy+Math.sin(a)*92);c.lineTo(cx+Math.cos(a)*(big?76:83),cy+Math.sin(a)*(big?76:83));c.stroke();
      if(big&&k>0&&k<kmax){c.fillStyle="#fff";c.font="700 19px system-ui";c.fillText(k,cx+Math.cos(a)*60,cy+Math.sin(a)*60)}}
    const kmh=clamp(Math.abs(s.vF)*3.6,0,kmax*1.04),an=a0+(a1-a0)*kmh/kmax;
    c.strokeStyle="#ff4d5e";c.lineWidth=5;c.beginPath();c.moveTo(cx-Math.cos(an)*13,cy-Math.sin(an)*13);c.lineTo(cx+Math.cos(an)*86,cy+Math.sin(an)*86);c.stroke();
    c.fillStyle="#fff";c.beginPath();c.arc(cx,cy,8,0,7);c.fill();
    c.font="800 38px system-ui";c.fillText(Math.round(kmh),cx,cy+46);c.font="600 14px system-ui";c.fillStyle="#cfe";c.fillText("km/h  ·  "+(s.vF<-.5?"R":s.vF<.5?"N":(gearOf(s.vF)+1)+"η"),cx,cy+72)};
  const mmC=$("rv-mm"),mx=mmC.getContext("2d");
  const bnd=(()=>{const b={x0:1e9,x1:-1e9,z0:1e9,z1:-1e9};(T.pts).forEach(p=>{b.x0=Math.min(b.x0,p[0]);b.x1=Math.max(b.x1,p[0]);b.z0=Math.min(b.z0,p[1]);b.z1=Math.max(b.z1,p[1])});return b})();
  const mkRoute=(size,pad,lw,big)=>{const cv=document.createElement("canvas");cv.width=cv.height=size;const c=cv.getContext("2d"),av=size-2*pad,sc=Math.min(av/(bnd.x1-bnd.x0),av/(bnd.z1-bnd.z0)),ox=pad+(av-(bnd.x1-bnd.x0)*sc)/2,oy=pad+(av-(bnd.z1-bnd.z0)*sc)/2,mp=(x,z)=>[ox+(x-bnd.x0)*sc,oy+(z-bnd.z0)*sc];
    c.fillStyle="rgba(10,20,44,.62)";c.beginPath();c.roundRect?c.roundRect(0,0,size,size,size*.07):c.rect(0,0,size,size);c.fill();
    ;
    const path=(a,b)=>{c.beginPath();for(let k=a;k<=b;k++){const q=mp(...T.pts[((k%N)+N)%N]);k===a?c.moveTo(q[0],q[1]):c.lineTo(q[0],q[1])}};
    c.lineJoin="round";c.lineCap="round";path(0,T.mtn?N-1:N);c.lineWidth=lw+4;c.strokeStyle="rgba(0,0,0,.5)";c.stroke();path(0,T.mtn?N-1:N);c.lineWidth=lw;c.strokeStyle="rgba(255,255,255,.92)";c.stroke();
    path(T.tun[0],T.tun[1]);c.lineWidth=lw;c.strokeStyle="rgba(120,130,160,.95)";c.setLineDash([lw*.9,lw*.9]);c.stroke();c.setLineDash([]);
    {const z=T.st||0,a=mp(T.pts[z][0]-T.nrm[z][0]*W*1.1,T.pts[z][1]-T.nrm[z][1]*W*1.1),b=mp(T.pts[z][0]+T.nrm[z][0]*W*1.1,T.pts[z][1]+T.nrm[z][1]*W*1.1);c.lineWidth=lw*.9;c.strokeStyle="#111";c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke();c.setLineDash([lw*.45,lw*.45]);c.strokeStyle="#fff";c.stroke();c.setLineDash([])}
    for(let k=60;k<N;k+=big?90:140){const q=mp(...T.pts[k]),t=T.tan[k],a=Math.atan2(t[1],t[0]),r=big?9:5;c.fillStyle="#19e6c1";c.save();c.translate(q[0],q[1]);c.rotate(a);c.beginPath();c.moveTo(r,0);c.lineTo(-r*.8,r*.8);c.lineTo(-r*.8,-r*.8);c.closePath();c.fill();c.restore()}
    if(big){let n=0,k=0;const cx=(bnd.x0+bnd.x1)/2,cz=(bnd.z0+bnd.z1)/2;while(k<N){if(Math.abs(T.curv[k])>.011){let e=k,ap=k;while(e<N&&Math.abs(T.curv[e])>.011){if(Math.abs(T.curv[e])>Math.abs(T.curv[ap]))ap=e;e++}n++;const q=mp(...T.pts[ap]),dx=T.pts[ap][0]-cx,dz=T.pts[ap][1]-cz,m=Math.hypot(dx,dz)||1,tx=q[0]+dx/m*26,ty=q[1]+dz/m*26;c.fillStyle="#ffd34d";c.beginPath();c.arc(tx,ty,12,0,7);c.fill();c.fillStyle="#1a1a1a";c.font="800 15px system-ui";c.textAlign="center";c.textBaseline="middle";c.fillText(n,tx,ty+1);k=e+8}else k++}}
    return{cv,mp,sc}};
  const MM=mkRoute(256,22,12,false);
  const drawMap=()=>{const c=mx;c.clearRect(0,0,256,256);c.drawImage(MM.cv,0,0);
    if(drv.ghost){const g=MM.mp(drv.ghost.x,drv.ghost.z);c.fillStyle="rgba(130,205,255,.95)";c.beginPath();c.arc(g[0],g[1],8,0,7);c.fill();c.strokeStyle="#fff";c.lineWidth=2.5;c.stroke()}
    if(TRM){coins.forEach(k=>{if(k.got)return;const m=MM.mp(k.x,k.z);c.fillStyle="#ffd84a";c.beginPath();c.arc(m[0],m[1],1.9,0,7);c.fill()});(T.obs||[]).forEach(o=>{if(o.dyn||o.dead)return;const m=MM.mp(o.x,o.z);c.fillStyle="#ff7a1a";c.beginPath();c.arc(m[0],m[1],4.2,0,7);c.fill();c.strokeStyle="#fff";c.lineWidth=1.3;c.stroke()});if(T.jz!=null){const q=T.pts[T.jz],m=MM.mp(q[0],q[1]);c.fillStyle="#2ee6ff";c.beginPath();c.arc(m[0],m[1],5.5,0,7);c.fill();c.strokeStyle="#fff";c.lineWidth=1.4;c.stroke()}if(T.wb!=null){const q=T.pts[T.wb],m=MM.mp(q[0],q[1]);c.fillStyle="#3b7bff";c.beginPath();c.arc(m[0],m[1],5.5,0,7);c.fill();c.strokeStyle="#fff";c.lineWidth=1.4;c.stroke()}
    traf.forEach(t=>{const m=MM.mp(t.x,t.z);c.fillStyle="#fff";c.beginPath();c.arc(m[0],m[1],4.6,0,7);c.fill();c.strokeStyle="#444";c.lineWidth=1.3;c.stroke()});if(anim&&anim.x!=null){const m=MM.mp(anim.x,anim.z);c.fillStyle="#ff3b3b";c.beginPath();c.arc(m[0],m[1],5,0,7);c.fill()}}
    ;
    const q=MM.mp(s.x,s.z),a=Math.atan2(Math.cos(s.h),Math.sin(s.h)),pl=11+2*Math.sin(performance.now()*.006);
    c.fillStyle=s.boost?"rgba(125,227,255,.4)":"rgba(255,77,94,.35)";c.beginPath();c.arc(q[0],q[1],pl+5,0,7);c.fill();
    c.save();c.translate(q[0],q[1]);c.rotate(a);c.fillStyle=s.boost?"#7de3ff":"#ff4d5e";c.strokeStyle="#fff";c.lineWidth=3;c.beginPath();c.moveTo(14,0);c.lineTo(-9,9);c.lineTo(-4,0);c.lineTo(-9,-9);c.closePath();c.fill();c.stroke();c.restore();
    ;c.fillStyle="rgba(255,255,255,.9)";c.font="700 18px system-ui";c.textAlign="left";c.textBaseline="top";c.fillText(Math.min(100,Math.round(clamp(s.prog/N,0,1)*100))+"%",10,8)};
  /* διανύσματα u, α, ακ πάνω στο όχημα */
  const fv=$("rv-fv"),fc=fv.getContext("2d");let fvOn=false,wR=0,hPrev=s.h;try{fvOn=localStorage.getItem("pim_ride_fv")==="1"}catch(_){}
  const rn=$("rv-rn"),rc=rn.getContext("2d"),drops=[];const sizeRn=()=>{rn.width=Math.round(innerWidth/2);rn.height=Math.round(innerHeight/2)};sizeRn();addEventListener("resize",sizeRn);
  const drawRain=dt=>{const W2=rn.width,H2=rn.height;rc.clearRect(0,0,W2,H2);while(drops.length<110)drops.push({x:Math.random()*W2,y:Math.random()*H2,l:6+Math.random()*10,v:380+Math.random()*220});rc.strokeStyle="rgba(205,220,240,.5)";rc.lineWidth=1.1;rc.beginPath();
    const sk=-.18-clamp(s.vF/60,0,1)*.15;drops.forEach(d=>{d.y+=d.v*dt;d.x+=d.v*dt*sk;if(d.y>H2||d.x<-10){d.y=-10;d.x=Math.random()*(W2+60)}rc.moveTo(d.x,d.y);rc.lineTo(d.x-d.l*sk,d.y-d.l)});rc.stroke()};
  let obT=0;const fxp=[];let fxT=0;
  const drawFx=dt=>{const W2=rn.width,H2=rn.height,sn=T.env===2;fxT+=dt;rc.clearRect(0,0,W2,H2);const n=sn?110:46;while(fxp.length<n)fxp.push({x:Math.random()*W2,y:Math.random()*H2,r:.8+Math.random()*1.8,v:sn?18+Math.random()*34:260+Math.random()*260,p:Math.random()*6.28,l:20+Math.random()*50});
    if(sn){rc.fillStyle="rgba(255,255,255,.85)";rc.beginPath();fxp.forEach(f=>{f.y+=f.v*dt;f.x+=Math.sin(fxT*1.3+f.p)*14*dt-clamp(s.vF/40,0,1)*40*dt;if(f.y>H2+4){f.y=-4;f.x=Math.random()*W2}if(f.x<-4)f.x=W2+4;rc.moveTo(f.x+f.r,f.y);rc.arc(f.x,f.y,f.r,0,6.3)});rc.fill()}
    else{rc.strokeStyle="rgba(235,200,140,.28)";rc.lineWidth=1.2;rc.beginPath();fxp.forEach(f=>{f.x+=f.v*dt*(1+clamp(s.vF/30,0,1));if(f.x>W2+f.l){f.x=-f.l;f.y=H2*.45+Math.random()*H2*.55}rc.moveTo(f.x,f.y);rc.lineTo(f.x-f.l,f.y+f.l*.04)});rc.stroke()}};
  const sizeFv=()=>{fv.width=innerWidth;fv.height=innerHeight};sizeFv();addEventListener("resize",sizeFv);
  const setFv=v=>{fvOn=v;fv.className=v?"on":"";$("rv-fb").classList.toggle("on",v);if(!v)fc.clearRect(0,0,fv.width,fv.height);try{localStorage.setItem("pim_ride_fv",v?"1":"0")}catch(_){}};
  $("rv-fb").onclick=()=>setFv(!fvOn);setFv(fvOn);
  const proj=(X,Y,Z)=>{const e=cam.e,t=cam.t;let zx=e[0]-t[0],zy=e[1]-t[1],zz=e[2]-t[2];const zl=Math.hypot(zx,zy,zz)||1;zx/=zl;zy/=zl;zz/=zl;
    let xx=zz,xz=-zx;const xl=Math.hypot(xx,xz)||1;xx/=xl;xz/=xl;const yx=zy*xz,yy=zz*xx-zx*xz,yz=-zy*xx;
    const dx=X-e[0],dy=Y-e[1],dz=Z-e[2],cx=dx*xx+dz*xz,cy=dx*yx+dy*yy+dz*yz,cz=dx*zx+dy*zy+dz*zz;if(cz>-.1)return null;
    const f=1/Math.tan(cam.fov/2),asp=fv.width/Math.max(1,fv.height);return[(cx*f/(asp*-cz)*.5+.5)*fv.width,(.5-cy*f/(-cz)*.5)*fv.height]};
  let ar=0;const arrow=(dx,dz,len,col,lab,sub,val)=>{const row=ar++;const y=.9,a=proj(s.x,y,s.z),b=proj(s.x+dx*len,y,s.z+dz*len);if(!a||!b)return;const ang=Math.atan2(b[1]-a[1],b[0]-a[0]);
    fc.strokeStyle=col;fc.fillStyle=col;fc.lineWidth=5;fc.lineCap="round";fc.beginPath();fc.moveTo(a[0],a[1]);fc.lineTo(b[0],b[1]);fc.stroke();
    fc.beginPath();fc.moveTo(b[0]+Math.cos(ang)*12,b[1]+Math.sin(ang)*12);fc.lineTo(b[0]+Math.cos(ang+2.5)*11,b[1]+Math.sin(ang+2.5)*11);fc.lineTo(b[0]+Math.cos(ang-2.5)*11,b[1]+Math.sin(ang-2.5)*11);fc.fill();
    fc.font="800 17px system-ui";fc.textBaseline="middle";const tx=b[0]+Math.cos(ang)*20,ty=b[1]+Math.sin(ang)*20+row*20-20;fc.textAlign=Math.cos(ang)<-.3?"right":"left";
    fc.lineWidth=4;fc.strokeStyle="rgba(0,0,0,.6)";fc.fillStyle="#fff";const t1=lab,w1=fc.measureText(t1).width,sx=fc.textAlign==="right"?tx-w1:tx;fc.strokeText(t1,fc.textAlign==="right"?tx:tx,ty);fc.textAlign="left";fc.strokeText(t1,sx,ty);fc.fillText(t1,sx,ty);
    let ex=sx+w1;if(sub){fc.font="800 12px system-ui";fc.strokeText(sub,ex,ty+5);fc.fillText(sub,ex,ty+5);ex+=fc.measureText(sub).width}fc.font="700 15px system-ui";const t2=" "+val;fc.strokeText(t2,ex,ty);fc.fillStyle=col;fc.fillText(t2,ex,ty)};
  const drawVec=()=>{ar=0;fc.clearRect(0,0,fv.width,fv.height);const v=Math.hypot(s.vx,s.vz);if(v<1.5)return;const f=[Math.sin(s.h),Math.cos(s.h)],nr=[Math.cos(s.h),-Math.sin(s.h)],c1=v*Math.abs(wR),sg=wR>=0?1:-1,fm=x=>x.toFixed(1).replace(".",",");
    arrow(s.vx/v,s.vz/v,Math.min(7,v*.22),"#19e6c1","u","",fm(v)+" m/s");
    if(Math.abs(s.aL)>.8)arrow(f[0]*Math.sign(s.aL),f[1]*Math.sign(s.aL),Math.min(5,Math.abs(s.aL)*.32),"#ffb020","α","",(s.aL>=0?"+":"")+fm(s.aL)+" m/s²");
    if(c1>1)arrow(nr[0]*sg,nr[1]*sg,Math.min(5,c1*.32),"#ff5ec8","α","κ",fm(c1)+" m/s²")};
  /* είσοδος: ο χάρτης πριν το countdown */
  const RT=mkRoute(660,34,22,true);
  let tutNeed=true,tutT=0;try{tutNeed=localStorage.getItem("pim_ride_tut")!=="1"}catch(_){}if(opts.auto)tutNeed=false;if(tutNeed)root.classList.add("lab");
  const tutEl=$("rv-tt");;
  const fm1=x=>x.toFixed(1).replace(".",","),brkRes={};let brk={ph:"drive",u0:0,d:0,rel:0};
  const startBrk=()=>{softReset();brk={ph:"drive",u0:0,d:0,rel:0};running=true;inp.go=true;gstate="run";$("rv-bkp").classList.remove("on");tutEl.style.display="block";tutEl.textContent="🛑 Γκάζι ≥ 80 km/h · μετά την κόκκινη γραμμή φρέναρε"};
  const brkShow=()=>{const r=brkRes[wx],o=brkRes[wx==="r"?"d":"r"],ln=(k,v)=>v?"<div>"+(k==="d"?"☀️ Ξηρό":"🌧️ Βρεγμένο")+": α = "+fm1(v.a)+" m/s² · από 80 km/h: <b>"+fm1(v.s80)+" m</b></div>":"";
    $("rv-bkr").innerHTML="<div>u<sub>0</sub> = "+fm1(r.u0)+" m/s ("+Math.round(r.u0*3.6)+" km/h) · s = <b>"+fm1(r.s)+" m</b></div><div>|α| = u<sub>0</sub>² / (2s) = <b>"+fm1(r.a)+" m/s²</b></div><hr style='opacity:.2;width:100%'>"+ln("d",brkRes.d)+ln("r",brkRes.r)+(o?"<div style='margin-top:6px;opacity:.9'>"+(brkRes.r&&brkRes.d?"Στη βροχή χρειάζεσαι "+(brkRes.r.s80>brkRes.d.s80?"+"+Math.round((brkRes.r.s80/brkRes.d.s80-1)*100)+"% μεγαλύτερη":"διαφορετική")+" απόσταση.":"")+"</div>":"<div style='margin-top:6px;opacity:.9'>Δοκίμασε και "+(wx==="r"?"στεγνό":"βρεγμένο")+" οδόστρωμα για σύγκριση.</div>");
    $("rv-bw").textContent=wx==="r"?"☀️ Δοκίμασε στεγνό":"🌧️ Δοκίμασε βροχή";tutEl.style.display="none";$("rv-bkp").classList.add("on")};
  const sfx=()=>{try{return D2&&!D1&&!E3&&STG&&STG.k===0?SUR[stg.run][2]+" "+SUR[stg.run][0]+" · ":""}catch(e){return""}};
  const brkStep=dt=>{const gp=((s.idx-T.gate+N)%N)<N/3;
    if(brk.ph==="drive"){if(gp&&inp.brake>.5&&s.vF>6){brk.ph="brake";brk.u0=s.vF;brk.d=0;brk.t=0;brk.rel=0;brk.ut=[s.vF];brk.ac=0}else tutEl.textContent=sfx()+(gp?"🛑 Φρέναρε τώρα · u = "+fm1(Math.max(0,s.vF))+" m/s":"🛑 Γκάζι ≥ "+(D2?"72":"80")+" km/h · "+Math.round(Math.max(0,s.vF)*3.6)+" km/h · μετά την κόκκινη γραμμή φρέναρε")}
    else if(brk.ph==="brake"){brk.d+=Math.max(0,s.vF)*dt;brk.t=(brk.t||0)+dt;brk.ac=(brk.ac||0)+dt;if(brk.ac>=.1){brk.ac-=.1;if(brk.ut)brk.ut.push(Math.max(0,s.vF))}tutEl.textContent=sfx()+"🛑 s = "+fm1(brk.d)+" m · u = "+fm1(Math.max(0,s.vF))+" m/s";
      brk.rel=inp.brake<.2?brk.rel+dt:0;if(brk.rel>.5){brk.ph="drive";tutEl.textContent="⚠ Κράτα πατημένο το φρένο μέχρι να σταματήσεις"}
      else if(s.vF<.3&&brk.d>1){brk.ph="done";const a=brk.u0*brk.u0/(2*brk.d),u80=80/3.6;brkRes[wx]={u0:brk.u0,s:brk.d,a,s80:u80*u80/(2*a)};running=false;inp.gas=0;inp.brake=0;setTimeout(()=>{if(!closed)STG?(D2?d2Brake():stgDone()):brkShow()},500)}}};
  $("rv-ba").onclick=startBrk;$("rv-bw").onclick=()=>{setWx(wx==="r"?"d":"r");startBrk()};$("rv-bx").onclick=()=>close();
  const startTut=()=>{Object.assign(s,newState(T,cpNow(),T.mtn?40:N-91));rec=[];drv.ghost=null;camP=null;tutT=0;inp.go=true;running=true;gstate="tut";tutEl.style.display="block";tutEl.textContent="🎮 Δοκιμή 5″ · γκάζι δεξιά · στρίψιμο: σύρε αριστερά"};
  const endTut=()=>{running=false;gstate="tutend";inp.gas=0;inp.brake=0;inp.steer=0;inp.nitro=0;tutNeed=false;try{localStorage.setItem("pim_ride_tut","1")}catch(_){}root.classList.remove("lab");tutEl.textContent="✅ Έτοιμος! Ξεκινάμε στα σοβαρά";setTimeout(()=>{if(closed)return;tutEl.style.display="none";softReset();countdown()},1300)};
  /* ---- v198: στάδια οδήγησης ---- */
  const D1=!!STG&&STG.w==="dyn1",E3=!!STG&&STG.w==="en",D2=!!STG&&(STG.w==="dyn2"||D1||E3),SD=STG?(E3?STG_DEFE:D1?STG_DEF1:D2?STG_DEF2:STG_DEF)[STG.k]:null,GN={jou:"Τζέιμς Τζάουλ (1818–1889)",hle:"Ηλέκτρα, η μηχανικός",wat:"Τζέιμς Βατ (1736–1819)",dir:"Διευθυντής",nwt:"Νεύτωνας",apo:"Απόλλων 11 (1969)",kyb:"Κυβερνήτης",ar:"Αριστοτέλης",gal:"Γαλιλαίος",arc:"Αρχιμήδης",mar:"Μαρίνα, η αρχιμηχανικός",syn:"Η σύνθεση δυνάμεων",ste:"Σίμων Στέβιν",apx:"Αρχιμηχανικός"};let stg={pred:null,ok:null,ph:"",hold:0,rel:0,ur:0,u4:0,x:0,tries:0,d:{},done:false,q0:N-6,met:0,h2:0};const RV={d0:30,u:12,lat:-3.5,tm:10,xf:250};let arcM=null;
  const SC2=[[100,400,100],[200,700,100],[50,300,50],[80,360,40],[100,500,200],[150,750,150]];let lastS2=-1,B2={m:100,F:400,T:100};const SC1=[[2000,500,5],[1000,500,5],[2000,1000,10],[4000,1000,5],[1500,300,6],[800,400,4],[1200,600,6]];let lastS1=-1,B1={m:2000,F:500,du:5,t:20};const newSc1=()=>{let i;do{i=Math.floor(Math.random()*SC1.length)}while(i===lastS1);lastS1=i;B1={m:SC1[i][0],F:SC1[i][1],du:SC1[i][2],t:SC1[i][2]*SC1[i][0]/SC1[i][1]}};
  const SCE=[[2000,10],[1000,12],[500,20],[1500,10],[2500,8],[800,15],[3000,5]];let lastSE=-1,BE={P:2000,T:10};const newScE=()=>{let i;do{i=Math.floor(Math.random()*SCE.length)}while(i===lastSE);lastSE=i;BE={P:SCE[i][0],T:SCE[i][1]}};
  const newSc2=()=>{let i;do{i=Math.floor(Math.random()*SC2.length)}while(i===lastS2);lastS2=i;B2={m:SC2[i][0],F:SC2[i][1],T:SC2[i][2]}};
  const SCN=[[30,12,10],[16,10,8],[32,8,8],[24,16,12],[18,6,6],[50,10,10],[48,14,12],[6,8,6]];let lastSc=-1;
  const newSc=()=>{let i;do{i=Math.floor(Math.random()*SCN.length)}while(i===lastSc);lastSc=i;RV.d0=SCN[i][0];RV.u=SCN[i][1];RV.tm=SCN[i][2]};
  const taskTxt=()=>SD.boss&&E3?"Η μηχανή του εργοστασίου έχει ισχύ "+BE.P+" W και δουλεύει συνεχώς, χωρίς απώλειες. Λειτούργησε τη γραμμή παραγωγής για "+BE.T+" s (κράτα το γκάζι πατημένο). Πόσο έργο παράγει η μηχανή;":SD.boss&&D1?"Ο σταθμός μάζας "+B1.m+" kg χάνει ύψος. Η συνισταμένη δύναμη των κινητήρων του είναι "+B1.F+" N. Ανέβασε την ταχύτητά του από 0 σε "+B1.du+" m/s κρατώντας το γκάζι πατημένο.":SD.boss&&D2?"Ο γερανός τραβά κιβώτιο μάζας "+B2.m+" kg με οριζόντια δύναμη "+B2.F+" N. Η τριβή στο έδαφος είναι "+B2.T+" N. Κράτα το γκάζι 5 s και δες πώς κινείται το κιβώτιο.":SD.boss?"Ο Αρχιμήδης ξεκινά "+RV.d0+" m μπροστά και τρέχει με σταθερή ταχύτητα "+RV.u+" m/s. Εσύ ξεκινάς από στάση με σταθερή επιτάχυνση α = 3 m/s² (κράτα το γκάζι). Φτάσε τον και συνέχισε μέχρι τα "+RV.xf+" m.":SD.task;
  const pnum=t=>{t=String(t).replace(/\s/g,"");if(/^\d{1,3}(\.\d{3})+$/.test(t))t=t.replace(/\./g,"");return parseFloat(t.replace(",","."))};
  const GF=id=>{try{return opts.face?opts.face(id)||"":""}catch(e){return""}};
  const pipsSet=el=>{try{const o=el.parentNode.querySelector(":scope>.pips");if(o)o.remove();const k=STG?STG.k:0,d=document.createElement("div");d.className="pips";d.innerHTML=[0,1,2].map(i=>"<i class='"+(i<k?"d":i===k?"on":"")+"'></i>").join("");el.after(d)}catch(e){}};
  const guideH=(id,txt)=>'<div class="gsp" onclick="this.classList.toggle(\'x\')"><div class="gf">'+(GF(id)||"🧑‍🔬")+'</div><div><b>'+GN[id]+'</b><br>'+txt+'</div></div>';
  const THUMB={k2:"M6 36 L50 20",k4:"M6 36 C30 34 50 24 64 4",k8:"M6 36 C40 36 54 20 64 2",p2:"M6 36 L50 4",p1:"M6 36 L64 20",p05:"M6 36 L64 28",g1:"M6 36 L64 8",g05:"M6 36 L64 28",g2:"M6 36 L40 4",dn:"M6 6 L64 36",mid:"M6 6 L64 24",slow:"M6 6 L64 14",line:"M6 34 L64 6",flat:"M6 22 L64 22",up:"M6 36 C28 34 46 26 64 4",flatten:"M6 36 C16 12 40 6 64 6"};
  const thumb=k=>'<svg viewBox="0 0 70 40"><path d="M5 3V36H67" fill="none" stroke="currentColor" opacity=".5" stroke-width="1.5"/><path d="'+THUMB[k]+'" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';

  const winFx=W2=>{try{const WX=W2||{i:"archimedes",t:"🏆 Νίκησες τον Αρχιμήδη!",s:"«Εύρηκα! Με νίκησε η επιτάχυνση!»"};const o=document.createElement("div");o.id="rv-win";o.style.cssText="position:fixed;inset:0;z-index:2147482000;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle,#1b2d62ee,#050a1eee);animation:rvwin .4s both";
    o.innerHTML='<style>@keyframes rvwin{from{opacity:0}to{opacity:1}}@keyframes rvpop{0%{transform:scale(.3) rotate(-8deg);opacity:0}60%{transform:scale(1.1) rotate(2deg)}100%{transform:scale(1) rotate(0);opacity:1}}@keyframes rvsp{to{transform:rotate(360deg)}}@keyframes rvfl{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}</style><canvas id="rv-wc" style="position:absolute;inset:0;width:100%;height:100%"></canvas><div style="position:relative;text-align:center;animation:rvpop .8s both"><div style="position:relative;width:min(38vh,210px);height:min(38vh,210px);margin:0 auto;animation:rvfl 2.2s ease-in-out infinite"><div style="position:absolute;inset:-22%;border-radius:50%;background:conic-gradient(#ffd24d66,transparent 12%,#ffd24d66 25%,transparent 37%,#ffd24d66 50%,transparent 62%,#ffd24d66 75%,transparent 87%,#ffd24d66);animation:rvsp 7s linear infinite;-webkit-mask:radial-gradient(circle,#000 35%,transparent 70%);mask:radial-gradient(circle,#000 35%,transparent 70%)"></div><img src="cars/co/'+WX.i+'.webp" alt="" style="position:relative;width:100%;height:100%;object-fit:contain"></div><div style="font:800 min(6.4vh,30px) system-ui;color:#ffd24d;margin-top:8px;text-shadow:0 2px 14px #000">'+WX.t+'</div><div style="font:600 min(3.8vh,17px) system-ui;color:#fff;margin:4px 0 10px">'+WX.s+'</div><button id="rv-winb" class="rvg">Συνέχεια ▶</button></div>';
    document.body.appendChild(o);try{navigator.vibrate&&navigator.vibrate([60,40,60,40,120])}catch(e){}
    const cv=o.querySelector("#rv-wc"),dpr=Math.min(2,window.devicePixelRatio||1);cv.width=innerWidth*dpr;cv.height=innerHeight*dpr;const c=cv.getContext("2d");c.scale(dpr,dpr);
    const cols=["#ffd24d","#19e6c1","#ff6b8b","#6bb5ff","#ffffff","#b388ff"],P=[];for(let i=0;i<140;i++)P.push({x:Math.random()*innerWidth,y:-20-Math.random()*innerHeight*.8,vx:(Math.random()-.5)*60,vy:90+Math.random()*160,w:6+Math.random()*7,h:4+Math.random()*6,r:Math.random()*6,vr:(Math.random()-.5)*10,c:cols[i%cols.length]});
    let t0=performance.now(),last=t0;const loop=n=>{if(!document.body.contains(o))return;const dt=Math.min(.05,(n-last)/1000);last=n;c.clearRect(0,0,innerWidth,innerHeight);
      P.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;if(p.y>innerHeight+20&&n-t0<4500){p.y=-20;p.x=Math.random()*innerWidth}c.save();c.translate(p.x,p.y);c.rotate(p.r);c.fillStyle=p.c;c.fillRect(-p.w/2,-p.h/2,p.w,p.h);c.restore()});requestAnimationFrame(loop)};requestAnimationFrame(loop);
    o.querySelector("#rv-winb").onclick=()=>o.remove()}catch(e){}};
  const introStg=()=>{if(SD.boss)E3?newScE():D1?newSc1():D2?newSc2():newSc();$("rv-it").textContent=(SD.boss?"Αρχηγός":"Στάδιο "+(STG.k+1))+" · "+SD.n;pipsSet($("rv-it"));$("rv-is").innerHTML=guideH(SD.guide,SD.say);$("rv-im2").textContent="🎯 "+taskTxt();
    if(SD.boss){const pq=$("rv-pq"),go=$("rv-go");pq.style.display="block";
      pq.innerHTML=(E3?'<div class="pqq">🔮 Πρόβλεψη: πόσο έργο παράγει η μηχανή; <b>W = P · t</b> (σε J)</div>':D1?'<div class="pqq">🔮 Πρόβλεψη: πόσα δευτερόλεπτα θα χρειαστείς; <b>α = ΣF / m και t = Δu / α</b></div>':D2?'<div class="pqq">🔮 Πρόβλεψη: με πόση επιτάχυνση ξεκινά το κιβώτιο; <b>α = ΣF / m, με ΣF = F − T</b></div>':'<div class="pqq">🔮 Πρόβλεψη: σε πόσα δευτερόλεπτα θα τον φτάσεις; Βάλε x<sub>Αρχιμήδη</sub> = x<sub>δικό σου</sub>: <b>'+RV.d0+' + '+RV.u+'·t = ½·3·t²</b></div>')+'<div class="pqo" style="align-items:center"><input id="rv-pn" inputmode="decimal" placeholder="'+(E3?"W = … J":D2&&!D1?"α = … m/s²":"t = … s")+'" style="flex:1 1 0;min-width:0;padding:8px;border-radius:10px;border:1.5px solid #3a5a9a;background:#0b1428;color:#fff;font:700 16px system-ui"><button class="pqb" id="rv-pc" style="flex:0 0 auto">🧮</button></div>';
      stg.pred=null;go.disabled=true;go.style.opacity=.5;go.textContent="ΞΕΚΙΝΑ ▶";$("rv-nt2").style.display="none";
      const inp2=$("rv-pn");inp2.oninput=()=>{const v=E3?pnum(inp2.value):parseFloat(inp2.value.replace(",","."));if(isNaN(v)){stg.pred=null;go.disabled=true;go.style.opacity=.5;return}stg.pred=E3?"W = "+inp2.value.trim()+" J":D2&&!D1?"α = "+inp2.value.trim()+" m/s²":"t = "+inp2.value.trim()+" s";stg.ok=E3?Math.abs(v-BE.P*BE.T)<=Math.max(50,BE.P*BE.T*.02):D1?Math.abs(v-B1.t)<=Math.max(.6,B1.t*.05):D2?Math.abs(v-(B2.F-B2.T)/B2.m)<=.15:Math.abs(v-RV.tm)<=.6;go.disabled=false;go.style.opacity=1};
      $("rv-pc").onclick=()=>{try{window.PIMCALC&&window.PIMCALC()}catch(e){}};return}
    const pq=$("rv-pq"),go=$("rv-go");pq.style.display="block";pq.innerHTML='<div class="pqq">🔮 Πρόβλεψη: '+SD.pq.q+'</div><div class="pqo"></div>';const row=pq.querySelector(".pqo");
    stg.pred=null;go.disabled=true;go.style.opacity=.5;go.textContent="ΞΕΚΙΝΑ ▶";
    SD.pq.o.slice().sort(()=>Math.random()-.5).forEach(([k,t,okf])=>{const b=document.createElement("button");b.className="pqb";b.innerHTML=(THUMB[k]?thumb(k):"")+"<span>"+t+"</span>";
      b.onclick=()=>{[...row.children].forEach(x=>x.classList.remove("on"));b.classList.add("on");stg.pred=t;stg.ok=!!okf;go.disabled=false;go.style.opacity=1};row.appendChild(b)});
    $("rv-nt2").style.display="none"};
  const startStg=()=>{if(D2){startD2();return}wx="d";$("rv-wx").className="";$("rv-rn").className="";softReset();stg.ph="go";stg.hold=0;stg.rel=0;stg.ur=0;stg.u4=0;stg.x=0;stg.d={};stg.done=false;stg.tries++;
    stg.met=0;stg.h2=0;stg.q0=N-6;if(STG.k===3){Object.assign(s,newState(T,cpNow(),24));stg.q0=24;camP=null}if(STG.k===2)brk={ph:"drive",u0:0,d:0,rel:0};else s.lab=STG.k===3?2:STG.k+1;
    running=true;inp.go=true;gstate="run";tutEl.style.display="block";tutEl.textContent="🎯 "+taskTxt()};
  const stgStep=dt=>{if(!STG||stg.done||stg.ph==="wait")return;const k=STG.k;if(D2){d2Step(dt);return}if(k===2){brkStep(dt);return}
    if(k===0){
      if(stg.ph==="go"){if(inp.gas>0&&s.vF>=19.85)stg.hold+=dt;else if(inp.gas<=0)stg.hold=0;
        tutEl.textContent="🎯 Κράτα 20 m/s · u = "+fm1(Math.max(0,s.vF))+" m/s · "+fm1(Math.min(6,stg.hold))+" / 6 s";
        if(stg.hold>=6){stg.ph="coast";stg.ur=s.vF;stg.rel=0}}
      else if(stg.ph==="coast"){if(inp.gas>0){tutEl.textContent="✋ Άφησε το γκάζι! Θα σταματήσει αμέσως;";stg.rel=0;return}
        stg.rel+=dt;tutEl.textContent="👀 Παρατήρησε… u = "+fm1(Math.max(0,s.vF))+" m/s · "+fm1(Math.min(4,stg.rel))+" / 4 s";
        if(stg.rel>=4){stg.u4=s.vF;stg.d={u:stg.ur,ur:stg.ur,u4:stg.u4};stgDone()}}}
    else if(k===1){if(!s.started)return;
      if(inp.gas<=0&&s.t<6){stg.ph="wait";tutEl.textContent="⚠ Κράτα το γκάζι πατημένο 6 s! Ξαναρχίζουμε…";running=false;setTimeout(()=>{if(!closed)startStg()},1300);return}
      stg.x+=Math.max(0,s.vF)*dt;tutEl.textContent="🎯 Γκάζι πατημένο · u = "+fm1(Math.max(0,s.vF))+" m/s · "+fm1(Math.min(6,s.t))+" / 6 s";
      if(s.t>=6){stg.d={u6:s.vF,x6:stg.x};stgDone()}}
    else if(k===3){if(!s.started)return;const X=RV.d0+RV.u*s.t,again=m=>{stg.ph="wait";tutEl.textContent=m;running=false;setTimeout(()=>{if(!closed)startStg()},1500)};
      if(inp.gas<=0){again("⚠ Κράτα το γκάζι πατημένο μέχρι τη γραμμή των "+RV.xf+" m! Ξαναρχίζουμε…");return}
      stg.x+=Math.max(0,s.vF)*dt;
      if(!stg.met){tutEl.textContent="🏺 Αρχιμήδης: "+Math.round(X)+" m · Εσύ: "+Math.round(stg.x)+" m · Διαφορά: "+Math.round(X-stg.x)+" m";if(stg.x>=X){stg.met=Math.max(.1,s.t);stg.xm=stg.x}else if(s.t>24)again("⚠ Δεν τον έφτασες. Ξαναρχίζουμε…")}
      else{stg.h2+=dt;tutEl.textContent="✅ Τον έφτασες στα "+fm1(stg.met)+" s, στα "+Math.round(stg.xm)+" m! Συνέχισε μέχρι τα "+RV.xf+" m · "+Math.round(stg.x)+" m";if(stg.x>=RV.xf){stg.d={d0:RV.d0,uA:RV.u,tm:stg.met,xm:stg.xm};stgDone()}}}};
  const stgDone=()=>{if(stg.done)return;fsEl.style.display="none";if(!D2&&STG.k===2&&brk.u0<22){stg.done=true;running=false;inp.gas=0;inp.brake=0;tutEl.textContent="⚠ Ξεκίνα το φρένο από τουλάχιστον 80 km/h. Ξαναρχίζουμε…";setTimeout(()=>{if(!closed)startStg()},1600);return}stg.done=true;if(!D2&&STG.k===2)stg.d={u0:brk.u0,s:brk.d,t:Math.max(.1,brk.t||0)};running=false;inp.gas=0;inp.brake=0;tutEl.textContent="✅ Έτοιμο! Δες τα δεδομένα σου";setTimeout(()=>{if(!closed)stgShow()},900)};
  /* ---- Λιμάνι Δυνάμεων (dyn2): μηχανική και πειράματα ---- */
  const fsEl=$("rv-fs"),tgEl=$("rv-tg"),trf=v=>String(Math.round(v*10)/10).replace(".",",");
  const SUR=[["Στεγνή άσφαλτος",6,"☀️"],["Βρεγμένη άσφαλτος",3,"🌧️"],["Λάδι στον δρόμο",1,"🛢️"]];
  let oilOn=false;const d2Surf=()=>{softReset();oilOn=stg.run===2;wx=stg.run===1?"r":"d";$("rv-wx").className=stg.run===1?"r":stg.run===2?"o":"";$("rv-rn").className=stg.run===1?"on":"";s.lab=0;s.m=0;s.slope=0;s.brA=SUR[stg.run][1];brk={ph:"drive",u0:0,d:0,rel:0};running=true;inp.go=true;gstate="run";tutEl.style.display="block";tutEl.textContent=SUR[stg.run][2]+" "+SUR[stg.run][0]+" ("+(stg.run+1)+"/3) · Γκάζι ≥ 72 km/h και μετά την κόκκινη γραμμή φρέναρε"};
  const d2Brake=()=>{if(brk.u0<18.5){tutEl.textContent="⚠ Ξεκίνα το φρένο από τουλάχιστον 72 km/h (20 m/s). Ξαναρχίζουμε…";stg.ph="wait";setTimeout(()=>{if(closed)return;stg.ph="go";d2Surf()},1500);return}
    const t=Math.max(.1,brk.t||0);stg.runs.push({u0:brk.u0,t,s:brk.d,a:brk.u0/t,ut:brk.ut||[]});stg.run++;
    if(stg.run>=3){stg.d={r:stg.runs};stgDone();return}
    tutEl.textContent="✅ "+SUR[stg.run-1][0]+": σταμάτησες σε "+fm1(t)+" s. Επόμενη: "+SUR[stg.run][2]+" "+SUR[stg.run][0];stg.ph="wait";setTimeout(()=>{if(closed)return;stg.ph="go";d2Surf()},1900)};
  /* κάτοψη: δύο ρυμουλκά */
  const tgx=$("rv-tgc").getContext("2d");let tgs={ang:90,anim:0,tried:{}};
  const tgR=a=>Math.hypot(3+4*Math.cos(a*Math.PI/180),4*Math.sin(a*Math.PI/180));
  const tgDraw=pr=>{const c=tgx,W=340,H=220;c.clearRect(0,0,W,H);const sea=c.createLinearGradient(0,0,0,H);sea.addColorStop(0,"#0c3a66");sea.addColorStop(1,"#1e6f9f");c.fillStyle=sea;c.fillRect(0,0,W,H);
    const a=tgs.ang*Math.PI/180,sc=22,e=pr*pr*(3-2*pr),ox=118+e*(3+4*Math.cos(a))*10,oy=150-e*4*Math.sin(a)*10,rx=3+4*Math.cos(a),ry=4*Math.sin(a);
    c.strokeStyle="rgba(255,255,255,.12)";c.lineWidth=1;for(let i=1;i<7;i++){c.beginPath();c.moveTo(0,i*32);c.lineTo(W,i*32);c.stroke()}
    c.save();c.translate(ox,oy);c.fillStyle="#e8eeff";c.beginPath();c.rect(-22,-10,44,20);c.fill();c.fillStyle="#cf3b3b";c.fillRect(-7,-6,14,12);c.restore();
    const arr=(dx,dy,col,w,dash)=>{const x2=ox+dx,y2=oy+dy,an=Math.atan2(dy,dx);c.strokeStyle=col;c.fillStyle=col;c.lineWidth=w;c.setLineDash(dash||[]);c.beginPath();c.moveTo(ox,oy);c.lineTo(x2,y2);c.stroke();c.setLineDash([]);if(Math.hypot(dx,dy)>8){c.beginPath();c.moveTo(x2,y2);c.lineTo(x2-10*Math.cos(an-.45),y2-10*Math.sin(an-.45));c.lineTo(x2-10*Math.cos(an+.45),y2-10*Math.sin(an+.45));c.closePath();c.fill()}};
    arr(rx*sc,-ry*sc,"#19e6c1",3,[6,5]);arr(3*sc,0,"#ffb84d",4);arr(4*sc*Math.cos(a),-4*sc*Math.sin(a),"#ffb84d",4);
    c.font="700 12px system-ui";c.fillStyle="#ffb84d";c.textAlign="left";c.fillText("F₁ = 3 kN",ox+4,oy+22);c.fillText("F₂ = 4 kN",ox+4*sc*Math.cos(a)+(Math.cos(a)<-.3?-62:6),oy-4*sc*Math.sin(a)+(Math.sin(a)>.5?-6:16));
    c.font="800 17px system-ui";c.fillStyle="#19e6c1";c.fillText("ΣF = "+trf(tgR(tgs.ang))+" kN",10,24);c.font="600 11px system-ui";c.fillStyle="#cfd9f3";c.fillText("Κάτοψη · Α = δεξιά · Β = πάνω",10,H-8)};
  const tgUpd=()=>{$("rv-tga").value=tgs.ang;$("rv-tgl").textContent="Γωνία ρυμουλκού 2: "+tgs.ang+"° · ΣF = "+trf(tgR(tgs.ang))+" kN";$("rv-tgk").innerHTML=[0,90,180].map(a=>'<button class="rvw'+(tgs.tried[a]?" on":"")+'" data-a="'+a+'">'+(tgs.tried[a]?"✓ ":"")+a+"°</button>").join("");[...$("rv-tgk").children].forEach(b=>b.onclick=()=>{if(tgs.anim)return;tgs.ang=+b.dataset.a;tgUpd();tgDraw(0)})};
  $("rv-tga").oninput=e=>{if(tgs.anim)return;tgs.ang=+e.target.value;tgUpd();tgDraw(0)};
  $("rv-tgb").onclick=()=>{if(tgs.anim)return;tgs.anim=1;const a=tgs.ang,t0=performance.now(),L=t=>{const pr=Math.min(1,(t-t0)/1700);tgDraw(pr);if(pr<1&&!closed)requestAnimationFrame(L);else{tgs.anim=0;if(a===0||a===90||a===180){tgs.tried[a]=1;tgUpd();if(tgs.tried[0]&&tgs.tried[90]&&tgs.tried[180])setTimeout(()=>{if(closed)return;tgEl.classList.remove("on");stg.d={r:[7,5,1]};stgDone()},1100)}}};requestAnimationFrame(L)};
  $("rv-tgx").onclick=()=>close();
  const tugOpen=()=>{tgs.tried={};tgs.ang=90;tgs.anim=0;tgEl.classList.add("on");tgUpd();tgDraw(0)};
  /* ράμπα: ώθηση κινητήρα */
  const fsUpd=()=>{$("rv-fsv").textContent=trf(stg.F)+" kN";s.Fe=stg.F*1000};
  fsEl.querySelectorAll("button").forEach(b=>b.onclick=()=>{stg.F=clamp(Math.round((stg.F+ +b.dataset.d)*10)/10,0,8);fsUpd()});
  const rampStart=()=>{const deg=stg.ramp?20:10;softReset();s.lab=4;s.brA=0;s.m=1000;s.slope=deg*Math.PI/180;s.Tf=0;s.Fe=stg.F*1000;s.started=true;s.vx=Math.sin(s.h)*10;s.vz=Math.cos(s.h)*10;s.vF=10;stg.hold=0;stg.pu=10;stg.aS=0;stg.ph="go";fsEl.style.display="flex";fsUpd();running=true;inp.go=true;gstate="run";tutEl.style.display="block"};
  const startD2=()=>{wx="d";$("rv-wx").className="";$("rv-rn").className="";softReset();s.lab=0;s.brA=0;s.m=0;s.slope=0;s.Tf=0;s.Fe=0;stg.ph="go";stg.done=false;stg.tries++;stg.hold=0;stg.d={};fsEl.style.display="none";tgEl.classList.remove("on");const k=STG.k;
    if(D1){startD1();return}
    if(E3){startE3();return}
    if(k===0){stg.runs=[];stg.run=0;d2Surf()}
    else if(k===1){running=false;gstate="run";tutEl.style.display="none";tugOpen()}
    else if(k===2){stg.ramp=0;stg.F=1;stg.f=[0,0];rampStart()}
    else{s.lab=4;s.m=B2.m;s.slope=0;s.Fe=B2.F;s.Tf=B2.T;running=true;inp.go=true;gstate="run";tutEl.style.display="block";tutEl.textContent="🎯 "+taskTxt()}};
  const d2Again=(m,fn)=>{stg.ph="wait";tutEl.textContent=m;running=false;setTimeout(()=>{if(closed)return;stg.ph="go";(fn||startD2)()},1500)};
  const d2Step=dt=>{const k=STG.k;if(D1){d1Step(dt);return}if(E3){e3Step(dt);return}
    if(k===0){brkStep(dt);return}
    if(k===1)return;
    if(k===2){const v=s.vF,a=(v-stg.pu)/dt;stg.pu=v;stg.aS+=(a-stg.aS)*.04;const deg=stg.ramp?20:10;
      if(s.prog>N*.33){const sl=s.slope,Fe=s.Fe;Object.assign(s,newState(T,cpNow()),{lab:4,m:1000,slope:sl,Tf:0,Fe,started:true});s.vx=Math.sin(s.h)*v;s.vz=Math.cos(s.h)*v;s.vF=v;camP=null;return}
      if(v<2.5||v>22){d2Again("⚠ Η ταχύτητα ξέφυγε. Ξαναρχίζουμε τη ράμπα "+deg+"°…",rampStart);return}
      const ok=Math.abs(stg.aS)<.15&&v>=8&&v<=12&&inp.gas>0;
      if(ok)stg.hold+=dt;else stg.hold=Math.max(0,stg.hold-dt*2);
      tutEl.textContent="⛰️ Ράμπα "+deg+"° · u = "+fm1(v)+" m/s · α ≈ "+fm1(stg.aS)+" m/s² · "+(inp.gas<=0?"κράτα πατημένο το γκάζι":ok?"✅ σταθερή "+fm1(Math.min(4,stg.hold))+" / 4 s":stg.aS>.15?"η ώθηση είναι πολλή: επιταχύνεις":"η ώθηση είναι λίγη: επιβραδύνεις");
      if(stg.hold>=4){stg.f[stg.ramp]=stg.F;if(stg.ramp===0){stg.ramp=1;stg.hold=0;s.slope=20*Math.PI/180;stg.pu=s.vF;stg.aS=0;tutEl.textContent="✅ Ράμπα 10°: F = "+fm1(stg.F)+" kN. Τώρα ράμπα 20°: ξαναρύθμισε την ώθηση!"}else{stg.d={f:[stg.f[0],stg.f[1]]};stgDone()}}
      return}
    if(!s.started)return;
    if(inp.gas<=0&&s.t<5){d2Again("⚠ Κράτα το γκάζι πατημένο 5 s! Ξαναρχίζουμε…");return}
    tutEl.textContent="📦 u = "+fm1(s.vF)+" m/s · t = "+fm1(Math.min(5,s.t))+" / 5 s";
    if(s.t>=5){stg.d={m:B2.m,F:B2.F,T:B2.T,a:s.vF/5};stgDone()}};
  /* ---- Διαστημικός Σταθμός (dyn1): μηχανική και πειράματα ---- */
  const GP=[["🌍 Γη",9.8],["🌙 Σελήνη",1.6]],LD=[["Άδειο όχημα",1000],["Φορτωμένο όχημα (διπλό φορτίο)",2000]];
  const d1Setup=(m,F,Tf)=>{softReset();s.lab=4;s.brA=0;s.m=m;s.slope=0;s.Fe=F;s.Tf=Tf||0;s.vm=60};
  const d1Go=()=>{stg.ph="go";running=true;inp.go=true;gstate="run";tutEl.style.display="block"};
  const d1Load=()=>{const L=LD[stg.run];d1Setup(L[1],2000,0);d1Go();tutEl.textContent="🚀 "+L[0]+" ("+(stg.run+1)+"/2) · m = "+L[1]+" kg · ώθηση 2000 N · κράτα το γκάζι 5 s"};
  const d1Fall=()=>{const G=GP[stg.run];d1Setup(1000,1000*G[1],0);d1Go();tutEl.textContent=G[0]+" · g = "+trf(G[1])+" m/s² ("+(stg.run+1)+"/2) · κράτα το γκάζι 5 s"};
  const dustStart=()=>{d1Setup(1000,stg.F*1000,2000);s.started=true;s.vx=Math.sin(s.h)*15;s.vz=Math.cos(s.h)*15;s.vF=15;stg.hold=0;stg.pu=15;stg.aS=0;stg.hist=[];stg.ha=0;fsEl.style.display="flex";fsUpd();d1Go()};
  const bossStart=()=>{d1Setup(B1.m,B1.F,0);d1Go();tutEl.textContent="🎯 "+taskTxt()};
  const startD1=()=>{const k=STG.k;if(k===0||k===1){stg.runs=[];stg.run=0;k?d1Fall():d1Load()}else if(k===2){stg.F=1;dustStart()}else bossStart()};
  const d1Again=(m,fn)=>{stg.ph="wait";tutEl.textContent=m;running=false;setTimeout(()=>{if(closed)return;stg.ph="go";fn()},1500)};
  const d1Step=dt=>{const k=STG.k;
    if(k<2){if(!s.started)return;const redo=k?d1Fall:d1Load;
      if(inp.gas<=0&&s.t<5){d1Again("⚠ Κράτα το γκάζι πατημένο 5 s! Ξαναρχίζουμε…",redo);return}
      tutEl.textContent=(k?GP[stg.run][0]:LD[stg.run][0])+" · u = "+fm1(s.vF)+" m/s · t = "+fm1(Math.min(5,s.t))+" / 5 s";
      if(s.t>=5){stg.runs.push({u5:s.vF,ut:ut.slice()});stg.run++;
        if(stg.run>=2){stg.d={r:stg.runs};stgDone();return}
        stg.ph="wait";tutEl.textContent="✅ "+(k?GP[0][0]:LD[0][0])+": "+fm1(stg.runs[0].u5)+" m/s στα 5 s. Επόμενο: "+(k?GP[1][0]:LD[1][0]);setTimeout(()=>{if(closed)return;stg.ph="go";redo()},1900)}
      return}
    if(k===2){const v=s.vF,a=(v-stg.pu)/dt;stg.pu=v;stg.aS+=(a-stg.aS)*.04;
      stg.ha+=dt;if(stg.ha>=.1){stg.ha-=.1;stg.hist.push(stg.F)}
      if(s.prog>N*.33){const Fe=s.Fe;Object.assign(s,newState(T,cpNow()),{lab:4,m:1000,slope:0,Tf:2000,Fe,started:true,vm:60});s.vx=Math.sin(s.h)*v;s.vz=Math.cos(s.h)*v;s.vF=v;camP=null;return}
      if(v<4||v>28){d1Again("⚠ Η ταχύτητα ξέφυγε. Ξαναρχίζουμε…",dustStart);return}
      const ok=Math.abs(stg.aS)<.15&&v>=12&&v<=18&&inp.gas>0;
      if(ok)stg.hold+=dt;else stg.hold=Math.max(0,stg.hold-dt*2);
      tutEl.textContent="☄️ Σκόνη: αντίσταση 2 kN · u = "+fm1(v)+" m/s · α ≈ "+fm1(stg.aS)+" m/s² · "+(inp.gas<=0?"κράτα πατημένο το γκάζι":ok?"✅ σταθερή "+fm1(Math.min(4,stg.hold))+" / 4 s":stg.aS>.15?"η ώθηση είναι πολλή: επιταχύνεις":"η ώθηση είναι λίγη: επιβραδύνεις");
      if(stg.hold>=4){stg.d={hist:stg.hist.slice(-90),F:stg.F};stgDone()}
      return}
    if(!s.started)return;
    if(inp.gas<=0&&s.vF<B1.du-.05){d1Again("⚠ Κράτα το γκάζι πατημένο μέχρι τα "+B1.du+" m/s! Ξαναρχίζουμε…",bossStart);return}
    tutEl.textContent="🛰️ u = "+fm1(s.vF)+" m/s (στόχος "+B1.du+") · t = "+fm1(s.t)+" s";
    if(s.vF>=B1.du){stg.d={m:B1.m,F:B1.F,du:B1.du,t:s.t,ut:ut.slice()};stgDone()}
    else if(s.t>60)d1Again("⚠ Πολύ αργά. Ξαναρχίζουμε…",bossStart)};
  const graphD1=(q,k,d,g,W,H,L0,R0,T0,B0,I,PX,PY,axes)=>{
    const line=(arr,tm,vm,col,dash,w)=>{g.beginPath();g.moveTo(PX(0,tm),PY(0,vm));arr.forEach((u,i)=>g.lineTo(PX((i+1)*.1,tm),PY(u,vm)));g.strokeStyle=col;g.lineWidth=w||2.4;g.setLineDash(dash||[]);g.stroke();g.setLineDash([])};
    const lab=(t,col,j,L)=>{g.fillStyle=col;g.textAlign=L?"left":"right";g.font="700 11px system-ui";g.fillText(t,L?L0+8:W-R0-4,T0+12+j*14)};
    if(k===0){const r=d.r,vm=Math.max(5,Math.ceil(Math.max(r[0].u5,r[1].u5)/5)*5);axes(5,vm,5,"t (s)","u (m/s)");
      line(r[0].ut,5,vm,"#19e6c1");line(r[1].ut,5,vm,"#ff7a6b");lab("άδειο m = 1000 kg: α = "+trf(r[0].u5/5)+" m/s²","#19e6c1",0);lab("φορτωμένο m = 2000 kg: α = "+trf(r[1].u5/5)+" m/s²","#ff7a6b",1);
      I.innerHTML="Η <b>κλίση</b> είναι η επιτάχυνση <b>α = ΣF / m</b>. Με την ίδια ώθηση (2000 N), διπλάσια μάζα δίνει <b>μισή</b> επιτάχυνση: στα 5 s το άδειο έφτασε "+trf(r[0].u5)+" m/s και το φορτωμένο "+trf(r[1].u5)+" m/s."}
    else if(k===1){const r=d.r,vm=Math.max(10,Math.ceil(Math.max(r[0].u5,r[1].u5)/10)*10);axes(5,vm,vm>20?10:5,"t (s)","u (m/s)");
      line(r[0].ut,5,vm,"#9db0dc",[6,4]);line(r[1].ut,5,vm,"#19e6c1");lab("Γη: g = "+trf(r[0].u5/5)+" m/s²","#9db0dc",0,1);lab("Σελήνη: g = "+trf(r[1].u5/5)+" m/s²","#19e6c1",1,1);
      I.innerHTML="Η <b>κλίση</b> της πτώσης είναι το <b>g</b>. Στη Σελήνη είναι 1,6 m/s², περίπου το 1/6 της Γης: στα 5 s έφτασες "+trf(r[0].u5)+" m/s στη Γη και μόλις "+trf(r[1].u5)+" m/s στη Σελήνη."}
    else if(k===2){const h=d.hist,n=h.length,tm=Math.max(5,Math.ceil(n/10)),vm=Math.max(4,Math.ceil(Math.max(...h)));axes(tm,vm,1,"t (s)","F (kN)");
      g.beginPath();g.moveTo(PX(0,tm),PY(2,vm));g.lineTo(PX(tm,tm),PY(2,vm));g.strokeStyle="#ff7a6b";g.lineWidth=2.4;g.stroke();
      g.beginPath();h.forEach((f,i)=>{const x=PX((i+1)*.1,tm),y=PY(f,vm);i?g.lineTo(x,y):g.moveTo(x,y)});g.strokeStyle="#19e6c1";g.lineWidth=2.4;g.stroke();
      lab("κινητήρας","#19e6c1",0);lab("αντίσταση 2 kN","#ff7a6b",1);
      I.innerHTML="Οι δύο δυνάμεις <b>εξισώθηκαν</b>: κινητήρας = αντίσταση = "+trf(d.F)+" kN, άρα <b>ΣF = 0</b> και η ταχύτητα έμεινε σταθερή."}
    else{const tm=Math.max(5,Math.ceil(d.t/5)*5),vm=Math.max(5,Math.ceil(d.du/5)*5),a=d.F/d.m;axes(tm,vm,vm>20?10:5,"t (s)","u (m/s)");
      line(d.ut,tm,vm,"#19e6c1");g.strokeStyle="rgba(255,176,32,.8)";g.setLineDash([5,4]);g.lineWidth=1.5;g.beginPath();g.moveTo(PX(0,tm),PY(d.du,vm));g.lineTo(PX(tm,tm),PY(d.du,vm));g.stroke();g.setLineDash([]);
      g.fillStyle="#19e6c1";g.textAlign="left";g.font="700 12px system-ui";g.fillText("κλίση = α = "+String(Math.round(a*100)/100).replace(".",",")+" m/s²",L0+8,T0+12);
      I.innerHTML="Ο σταθμός (m = "+d.m+" kg) με ΣF = "+d.F+" N έχει <b>α = ΣF / m = "+String(Math.round(a*100)/100).replace(".",",")+" m/s²</b>. Για Δu = "+d.du+" m/s χρειάζεται <b>t = Δu / α = "+trf(d.du/a)+" s</b>. Εσύ χρειάστηκες "+trf(d.t)+" s."}};
  /* ---- Εργοστάσιο Ενέργειας (en): μηχανική και πειράματα ---- */
  const CART=[10,20],WIN=[["🐢 Αργό βαρούλκο",1],["🐇 Γρήγορο βαρούλκο",2]];
  const eSetup=m=>{softReset();s.lab=4;s.brA=0;s.m=m||100;s.slope=0;s.Fe=0;s.Tf=0;s.vm=60;stg.x=0};
  const eGo=()=>{stg.ph="go";running=true;inp.go=true;gstate="run";tutEl.style.display="block"};
  const eCart=()=>{const u=CART[stg.run];eSetup(100);s.Fe=250;eGo();tutEl.textContent="🛒 Στόχος "+u+" m/s ("+(stg.run+1)+"/2) · κράτα το γκάζι μέχρι να τον φτάσεις"};
  const eRamp=()=>{eSetup(100);s.slope=-Math.PI/6;s.started=true;stg.sm=[];eGo();tutEl.textContent="🛤️ Το βαγονέτο κατεβαίνει από ύψος 5 m, χωρίς τριβές"};
  const eCrane=()=>{const w=WIN[stg.run];eSetup(100);eGo();tutEl.textContent=w[0]+" ("+(stg.run+1)+"/2) · κράτα το γκάζι: το βαρούλκο σηκώνει κιβώτιο 100 kg κατά 10 m"};
  const eBoss=()=>{eSetup(100);eGo();tutEl.textContent="🎯 "+taskTxt()};
  const startE3=()=>{const k=STG.k;if(k===0||k===2){stg.runs=[];stg.run=0;k?eCrane():eCart()}else if(k===1)eRamp();else eBoss()};
  const eVel=v=>{s.vx=Math.sin(s.h)*v;s.vz=Math.cos(s.h)*v;s.vF=v};
  const e3Step=dt=>{const k=STG.k,kJ=v=>trf(v/1000);
    if(k===0){if(!s.started)return;const u=CART[stg.run];
      if(inp.gas<=0&&s.vF<u-.05){d1Again("⚠ Κράτα το γκάζι πατημένο μέχρι τα "+u+" m/s! Ξαναρχίζουμε…",eCart);return}
      tutEl.textContent="🛒 u = "+fm1(s.vF)+" m/s (στόχος "+u+" m/s)";
      if(s.vF>=u){stg.runs.push({u,K:.5*100*u*u});stg.run++;
        if(stg.run>=2){stg.d={r:stg.runs};stgDone();return}
        stg.ph="wait";tutEl.textContent="✅ "+CART[0]+" m/s: K = ½·m·u² = "+kJ(stg.runs[0].K)+" kJ. Επόμενος στόχος: "+CART[1]+" m/s";setTimeout(()=>{if(closed)return;stg.ph="go";eCart()},2000)}
      return}
    if(k===1){stg.x+=Math.max(0,s.vF)*dt;stg.sm.push([stg.x,s.vF]);const h=Math.max(0,5-stg.x*.5);tutEl.textContent="🛤️ h = "+fm1(h)+" m · u = "+fm1(s.vF)+" m/s";
      if(stg.x>=10){stg.d={sm:stg.sm,ub:s.vF};stgDone()}
      return}
    if(k===2){if(!s.started)return;const v=WIN[stg.run][1];
      if(inp.gas<=0&&stg.x<10){d1Again("⚠ Κράτα το γκάζι πατημένο μέχρι να ανέβει το κιβώτιο! Ξαναρχίζουμε…",eCrane);return}
      eVel(v);stg.x+=v*dt;tutEl.textContent=WIN[stg.run][0]+" · ύψος κιβωτίου "+fm1(Math.min(10,stg.x))+" / 10 m · t = "+fm1(s.t)+" s";
      if(stg.x>=10){const t=Math.max(.1,s.t);stg.runs.push({t,P:10000/t});stg.run++;
        if(stg.run>=2){stg.d={r:stg.runs};stgDone();return}
        stg.ph="wait";tutEl.textContent="✅ Το κιβώτιο ανέβηκε σε "+fm1(t)+" s. Τώρα το γρήγορο βαρούλκο";setTimeout(()=>{if(closed)return;stg.ph="go";eCrane()},2000)}
      return}
    if(!s.started)return;
    if(inp.gas<=0&&s.t<BE.T){d1Again("⚠ Κράτα το γκάζι πατημένο "+BE.T+" s! Ξαναρχίζουμε…",eBoss);return}
    eVel(3);tutEl.textContent="⚙️ Η μηχανή δουλεύει · t = "+fm1(Math.min(BE.T,s.t))+" / "+BE.T+" s";
    if(s.t>=BE.T){stg.d={P:BE.P,T:BE.T};stgDone()}};
  const graphE3=(q,k,d,g,W,H,L0,R0,T0,B0,I,PX,PY,axes)=>{
    const lab=(t,col,j,L)=>{g.fillStyle=col;g.textAlign=L?"left":"right";g.font="700 11px system-ui";g.fillText(t,L?L0+8:W-R0-4,T0+12+j*14)};
    if(k===0){axes(20,20,5,"u (m/s)","K (kJ)");g.beginPath();for(let u=0;u<=20.01;u+=.5){const x=PX(u,20),y=PY(.05*u*u,20);u?g.lineTo(x,y):g.moveTo(x,y)}g.strokeStyle="#19e6c1";g.lineWidth=2.4;g.stroke();
      d.r.forEach(r=>{const x=PX(r.u,20),y=PY(r.K/1000,20);g.fillStyle="#ffb020";g.beginPath();g.arc(x,y,4.5,0,7);g.fill();g.fillStyle="#e8eeff";g.font="700 11px system-ui";g.textAlign=r.u<15?"left":"right";g.fillText(r.u+" m/s: "+trf(r.K/1000)+" kJ",x+(r.u<15?8:-8),y-6)});
      lab("K = ½·m·u²  (m = 100 kg)","#19e6c1",0,1);
      I.innerHTML="Η καμπύλη είναι <b>παραβολή</b>: <b>K = ½·m·u²</b>. Διπλή ταχύτητα σημαίνει <b>τετραπλή</b> ενέργεια: "+trf(d.r[0].K/1000)+" kJ στα 10 m/s και "+trf(d.r[1].K/1000)+" kJ στα 20 m/s."}
    else if(k===1){axes(0,6,1,"","E (kJ)");const n=d.sm.length,m=100,PXs=f=>L0+(W-L0-R0)*f,pt=(fn)=>{g.beginPath();d.sm.forEach((p,i)=>{const f=Math.min(1,p[0]/10),x=PXs(f),y=PY(fn(p),6);i?g.lineTo(x,y):g.moveTo(x,y)})};
      pt(p=>Math.max(0,m*10*(5-p[0]*.5))/1000);g.strokeStyle="#ffb020";g.lineWidth=2.4;g.stroke();
      pt(p=>.5*m*p[1]*p[1]/1000);g.strokeStyle="#19e6c1";g.lineWidth=2.4;g.stroke();
      pt(p=>(Math.max(0,m*10*(5-p[0]*.5))+.5*m*p[1]*p[1])/1000);g.strokeStyle="rgba(255,255,255,.55)";g.setLineDash([5,4]);g.lineWidth=1.6;g.stroke();g.setLineDash([]);
      g.fillStyle="#9fb0d0";g.font="11px system-ui";g.textAlign="left";g.fillText("h = 5 m",L0,H-B0+14);g.textAlign="right";g.fillText("h = 0",W-R0,H-B0+14);
      g.font="700 11px system-ui";g.fillStyle="#19e6c1";g.textAlign="left";g.fillText("K = ½·m·u²",L0+8,PY(1.3,6));g.fillStyle="#ffb020";g.textAlign="right";g.fillText("U = m·g·h",W-R0-4,PY(1.3,6));g.fillStyle="#cfd9f3";g.textAlign="center";g.fillText("K + U",L0+(W-L0-R0)*.5,PY(5,6)-6);
      I.innerHTML="Το άθροισμα <b>K + U μένει σταθερό</b> (5 kJ). Κάτω όλη η ενέργεια έγινε κινητική: <b>u = √(2·g·h) = 10 m/s</b>. Εσύ μέτρησες "+trf(d.ub)+" m/s."}
    else if(k===2){axes(0,2.5,.5,"","P (kW)");const bw=Math.min(70,(W-L0-R0)/4),xs=[L0+(W-L0-R0)*.28,L0+(W-L0-R0)*.72];
      d.r.forEach((r,j)=>{const x=xs[j]-bw/2,Pk=r.P/1000;g.fillStyle=j?"#ff7a6b":"#19e6c1";g.fillRect(x,PY(Pk,2.5),bw,PY(0,2.5)-PY(Pk,2.5));g.fillStyle="#e8eeff";g.textAlign="center";g.font="700 12px system-ui";g.fillText(trf(Pk)+" kW",xs[j],PY(Pk,2.5)-5);g.fillStyle="#9fb0d0";g.fillText("σε "+trf(r.t)+" s",xs[j],H-B0+14)});
      I.innerHTML="Και στις δύο δοκιμές το έργο είναι <b>W = m·g·h = 100·10·10 = 10 000 J</b>. Η ισχύς <b>P = W / t</b> διπλασιάζεται όταν ο χρόνος υποδιπλασιάζεται."}
    else{const tm=Math.max(5,Math.ceil(d.T/5)*5),Pk=d.P/1000,vm=Math.max(1,Math.ceil(Pk*2)/2);axes(tm,vm,vm>3?1:.5,"t (s)","P (kW)");
      g.fillStyle="rgba(25,230,193,.22)";g.fillRect(PX(0,tm),PY(Pk,vm),PX(d.T,tm)-PX(0,tm),PY(0,vm)-PY(Pk,vm));g.strokeStyle="#19e6c1";g.lineWidth=2.6;g.beginPath();g.moveTo(PX(0,tm),PY(Pk,vm));g.lineTo(PX(d.T,tm),PY(Pk,vm));g.stroke();
      g.fillStyle="#e8eeff";g.textAlign="center";g.font="700 12px system-ui";g.fillText("W = εμβαδόν",(PX(0,tm)+PX(d.T,tm))/2,(PY(Pk,vm)+PY(0,vm))/2+4);lab("P = "+d.P+" W","#19e6c1",0,1);
      I.innerHTML="Η μηχανή με <b>P = "+d.P+" W</b> δουλεύει <b>"+d.T+" s</b>: <b>W = P·t = "+d.P+" · "+d.T+" = "+String(d.P*d.T).replace(/\B(?=(\d{3})+(?!\d))/g," ")+" J</b>. Στο P–t το έργο είναι το εμβαδόν του ορθογωνίου."}};
  const graphD2=(q,k,d)=>{q.innerHTML='<canvas id="rv-gc"></canvas><div id="rv-gi" style="margin-top:5px;font-size:13px;line-height:1.35"></div>';
    const c=q.querySelector("#rv-gc"),dpr=Math.min(2,window.devicePixelRatio||1),W=Math.min(480,q.clientWidth||480),H=clamp(innerHeight-215,110,innerHeight>innerWidth?210:150);c.width=W*dpr;c.height=H*dpr;c.style.width=W+"px";c.style.height=H+"px";const g=c.getContext("2d");g.scale(dpr,dpr);
    const L0=40,R0=10,T0=16,B0=28,I=q.querySelector("#rv-gi"),PX=(t,tm)=>L0+(W-L0-R0)*t/tm,PY=(v,vm)=>H-B0-(H-B0-T0)*v/vm;
    const axes=(tm,vm,st,lx,ly)=>{g.font="11px system-ui";g.lineWidth=1;for(let v=0;v<=vm+1e-9;v+=st){const y=PY(v,vm);g.strokeStyle=v?"rgba(255,255,255,.12)":"rgba(255,255,255,.45)";g.beginPath();g.moveTo(L0,y);g.lineTo(W-R0,y);g.stroke();g.fillStyle="#9fb0d0";g.textAlign="right";g.fillText(trf(v),L0-4,y+4)}if(tm){const ts=tm>12?5:tm>6?2:1;g.textAlign="center";for(let t=0;t<=tm+1e-9;t+=ts)g.fillText(t,PX(t,tm),H-B0+13)}g.textAlign="left";g.fillText(ly,2,10);g.textAlign="right";if(lx)g.fillText(lx,W-R0,H-3)};
    if(D1){graphD1(q,k,d,g,W,H,L0,R0,T0,B0,I,PX,PY,axes);return}
    if(E3){graphE3(q,k,d,g,W,H,L0,R0,T0,B0,I,PX,PY,axes);return}
    if(k===0){const r=d.r,tm=Math.max(5,Math.ceil(Math.max(...r.map(x=>x.t))/5)*5),vm=Math.ceil(Math.max(...r.map(x=>x.u0))/5)*5,col=["#19e6c1","#ffb020","#ff6b6b"],nm=["στεγνή","βρεγμένη","λάδι"];axes(tm,vm,5,"t (s)","u (m/s)");
      r.forEach((x,j)=>{g.beginPath();g.moveTo(PX(0,tm),PY(x.u0,vm));(x.ut||[]).forEach((u,i)=>{if(i)g.lineTo(PX(i*.1,tm),PY(u,vm))});g.lineTo(PX(x.t,tm),PY(0,vm));g.strokeStyle=col[j];g.lineWidth=2.2;g.stroke();g.fillStyle=col[j];g.textAlign="right";g.font="700 11px system-ui";g.fillText(nm[j]+": α = "+trf(x.a)+" m/s²",W-R0-4,T0+12+j*14)});
      I.innerHTML="Η <b>κλίση</b> κάθε γραμμής είναι η επιβράδυνση <b>α = μ·g</b>. Απόσταση σταματήματος: στεγνή "+Math.round(r[0].s)+" m · βρεγμένη "+Math.round(r[1].s)+" m · λάδι "+Math.round(r[2].s)+" m. Όσο μικρότερο το μ, τόσο πιο ήπια η κλίση."}
    else if(k===1){g.clearRect(0,0,W,H);const sc=Math.min((H-46)/4,(W-90)/4),ox=Math.round(W/2-1.5*sc),oy=H-22,ex=ox+3*sc,ey=oy-4*sc;
      const ar=(x1,y1,x2,y2,col,w,dash)=>{const an=Math.atan2(y2-y1,x2-x1);g.strokeStyle=col;g.fillStyle=col;g.lineWidth=w;g.setLineDash(dash||[]);g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();g.setLineDash([]);g.beginPath();g.moveTo(x2,y2);g.lineTo(x2-10*Math.cos(an-.45),y2-10*Math.sin(an-.45));g.lineTo(x2-10*Math.cos(an+.45),y2-10*Math.sin(an+.45));g.closePath();g.fill()};
      g.strokeStyle="rgba(255,255,255,.25)";g.setLineDash([3,4]);g.lineWidth=1;g.beginPath();g.moveTo(ex,oy);g.lineTo(ex,ey);g.lineTo(ox,ey);g.stroke();g.setLineDash([]);
      ar(ox,oy,ex,oy,"#ffb020",3.5);ar(ox,oy,ox,ey,"#ffb020",3.5);ar(ox,oy,ex,ey,"#19e6c1",4,[6,4]);
      g.font="700 12px system-ui";g.textAlign="left";g.fillStyle="#ffb020";g.fillText("F₁ = 3 kN",ox+sc,oy-6);g.fillText("F₂ = 4 kN",ox+6,oy-2*sc);g.fillStyle="#19e6c1";g.fillText("F = 5 kN",ex+6,ey+14);
      I.innerHTML="Ίδια κατεύθυνση: <b>7 kN</b> · κάθετες: <b>5 kN</b> (F = √(3² + 4²)) · αντίθετες: <b>1 kN</b>. Η συνισταμένη είναι η διαγώνιος του παραλληλογράμμου των δύο δυνάμεων."}
    else if(k===2){axes(0,4,1,"","F (kN)");const bw=Math.min(70,(W-L0-R0)/4),xs=[L0+(W-L0-R0)*.28,L0+(W-L0-R0)*.72],id=[1.74,3.42],lb=["10°","20°"];
      d.f.forEach((f,j)=>{const x=xs[j]-bw/2;g.fillStyle="#19e6c1";g.fillRect(x,PY(f,4),bw,PY(0,4)-PY(f,4));g.fillStyle="#e8eeff";g.textAlign="center";g.font="700 12px system-ui";g.fillText(trf(f)+" kN",xs[j],PY(f,4)-5);g.fillStyle="#9fb0d0";g.fillText(lb[j],xs[j],H-B0+14);g.strokeStyle="#ffb020";g.lineWidth=2;g.beginPath();g.moveTo(x-6,PY(id[j],4));g.lineTo(x+bw+6,PY(id[j],4));g.stroke()});
      I.innerHTML="Για σταθερή ταχύτητα <b>F = m·g·ημφ</b> (κίτρινη γραμμή: 10° → 1,7 kN, 20° → 3,4 kN). Εσύ έβαλες "+trf(d.f[0])+" kN και "+trf(d.f[1])+" kN. Όσο πιο απότομη η ράμπα, τόσο μεγαλύτερη ώθηση."}
    else{const tm=5,vm=Math.max(5,Math.ceil(d.a*5/5)*5);axes(tm,vm,vm>20?10:5,"t (s)","u (m/s)");g.beginPath();g.moveTo(PX(0,tm),PY(0,vm));ut.forEach((u,i)=>g.lineTo(PX((i+1)*.1,tm),PY(u,vm)));g.strokeStyle="#19e6c1";g.lineWidth=2.4;g.stroke();g.fillStyle="#19e6c1";g.textAlign="left";g.font="700 12px system-ui";g.fillText("κλίση = α = "+trf(d.a)+" m/s²",L0+8,T0+12);
      I.innerHTML="Το κιβώτιο (m = "+d.m+" kg) τραβιέται με F = "+d.F+" N και η τριβή είναι T = "+d.T+" N: ΣF = F − T = "+(d.F-d.T)+" N, άρα <b>α = ΣF / m = "+trf((d.F-d.T)/d.m)+" m/s²</b>. Η κλίση του u–t είναι η επιτάχυνση."}};
  const stgShow=()=>{tutEl.style.display="none";if(D2){oilOn=false;wx="d";$("rv-wx").className="";$("rv-rn").className=""}const d=stg.d,o=$("rv-sg"),R=$("rv-sgm"),Q=$("rv-sgq"),X=$("rv-sgx");$("rv-sgt").textContent=(SD.boss?"Αρχηγός":"Στάδιο "+(STG.k+1))+" · "+SD.n;pipsSet($("rv-sgt"));$("rv-sgl").onclick=()=>{if(o.classList.contains("qs"))o.classList.toggle("big")};
    o.classList.add("on");if(D2)graphD2($("rv-sgg"),STG.k,d);else graphTo($("rv-sgg"),STG.k<2||STG.k===3?"x":"u",ut,Math.max(.1,ut.length*.1),0,0,215,STG.k===3?Object.assign({},RV,{tm:stg.d.tm}):null);
    R.innerHTML='<div>🔮 Πρόβλεψή σου: «'+stg.pred+'» '+(stg.ok?"✅":"❌")+'</div>'+guideH(SD.gres,SD.res);Q.innerHTML="";const exitS=()=>{close();try{opts.onExit&&opts.onExit()}catch(e){}};const top0=()=>{o.classList.remove("qs","big");R.style.display="";Q.innerHTML="";X.innerHTML='<button class="rvg" id="rv-sgn">3 ερωτήσεις στα δεδομένα σου ▶</button><button class="rvg s" id="rv-sge0">‹ Πίσω στην Αποστολή</button>';$("rv-sgn").onclick=()=>{qi=0;good=0;ask()};$("rv-sge0").onclick=exitS};X.innerHTML="";
    const qs=stgQs(STG.k,d,null,STG.w);let qi=0,good=0;const backB='<button class="rvg s" id="rv-sgb2">‹ Πίσω</button><button class="rvg s" id="rv-sgc">🧮</button>',bindB=()=>{const b=$("rv-sgb2");if(b)b.onclick=top0;const c=$("rv-sgc");if(c)c.onclick=()=>{try{window.PIMCALC&&window.PIMCALC()}catch(e){}}};
    const ask=()=>{const q=qs[qi];R.style.display="none";o.classList.add("qs");Q.innerHTML='<div class="sgq"><b>'+(qi+1)+"/3 · "+q.q+'</b><div id="rv-sgo"></div><div id="rv-sgf" style="margin-top:6px"></div></div>';X.innerHTML=backB;bindB();
      q.o.forEach(op=>{const b=document.createElement("button");b.className="rvw";b.textContent=op.t;b.onclick=()=>{[...$("rv-sgo").children].forEach(x=>{x.disabled=true;if(x.dataset.ok)x.classList.add("ok")});if(op.ok){good++;b.classList.add("ok")}else b.classList.add("no");
        $("rv-sgf").innerHTML=(op.ok?"✅ ":"❌ ")+q.x;X.innerHTML='<button class="rvg" id="rv-sgn">'+(qi<2?"Επόμενη ▶":"Αποτέλεσμα ▶")+'</button>'+backB;bindB();$("rv-sgn").onclick=()=>{qi++;qi<3?ask():fin()}};if(op.ok)b.dataset.ok="1";$("rv-sgo").appendChild(b)})};
    const fin=()=>{o.classList.remove("qs","big");const pass=good>=2;let msg="";if(pass&&SD.boss)winFx(E3?{i:"joule",t:"🏆 Νίκησες τον Διευθυντή!",s:"«Η ενέργεια δεν χάνεται, μετατρέπεται!»"}:D1?{i:"galileo",t:"🏆 Νίκησες τον Κυβερνήτη!",s:"«Η μάζα και η δύναμη κάνουν τη διαφορά!»"}:D2?{i:"newton",t:"🏆 Νίκησες τον Αρχιμηχανικό!",s:"«Η συνισταμένη δύναμη κάνει τη διαφορά!»"}:null);try{if(opts.onStage)msg=opts.onStage({k:STG.k,w:STG.w||"kin",pass,pred:stg.pred,predOK:!!stg.ok,qOK:good,qN:3,tries:stg.tries})||""}catch(e){}
      R.style.display="";R.innerHTML='<div style="font-size:15px;margin:4px 0"><b>'+(pass?"🏁 Στάδιο ολοκληρώθηκε!":"Χρειάζονται 2 από 3 σωστές")+"</b> · "+good+"/3 σωστές</div>"+(msg?"<div style='margin:6px 0'>"+msg+"</div>":"")+(pass?"":"<div>Δοκίμασε ξανά: τα δεδομένα αλλάζουν κάθε φορά.</div>");Q.innerHTML="";
      const NX=pass&&opts.next;X.innerHTML=(NX?'<button class="rvg" id="rv-sgnx">'+opts.next.txt+'</button>':'')+'<button class="rvg'+(NX?" s":"")+'" id="rv-sga">↻ Ξανά</button><button class="rvg s" id="rv-sge">Πίσω στην Αποστολή</button>';
      $("rv-sga").onclick=()=>{o.classList.remove("on");stg.d={};intro()};$("rv-sge").onclick=()=>{close();try{opts.onExit&&opts.onExit()}catch(e){}};
      if(NX)$("rv-sgnx").onclick=()=>{close();try{opts.next.fn?opts.next.fn():opts.onExit&&opts.onExit()}catch(e){}}};
    top0()};
  const introCards=()=>{const G0=GOAL[0],how=/χτύπημα/.test(G0)?"Απόφυγε εμπόδια, τοίχους και άλλα οχήματα.":/drift/.test(G0)?"Στρίψε με ταχύτητα, ώστε να γλιστράει το αμάξι.":/km\/h/.test(G0)?"Πάτα γκάζι στις ευθείες και δες το κοντέρ.":"Κράτα ταχύτητα και κλείσε τις στροφές σωστά.",
      card=(ic,head,title,note)=>'<div class="rvc"><span>'+ic+'</span><div><small>'+head+'</small><b>'+title+'</b><em>'+note+'</em></div></div>';
    return'<div class="rvcards">'+card(medalSVG(1),"ΧΡΟΝΟΣ","Χρυσό σε ≤ "+fmt(gold),"Ασημένιο ≤ "+fmt(silver)+(bestT?" · ρεκόρ σου "+fmt(bestT):""))+card("🎯","ΣΤΟΧΟΣ ΠΙΣΤΑΣ",G0,how)+card("🎓","ΠΡΟΚΛΗΣΗ ΦΥΣΙΚΗΣ",SYLT(),SYK===0?"Γκάζι από την εκκίνηση: αμ = Δu/Δt.":"Σε ευθεία, σταθερό γκάζι: u σταθερή, άρα α = 0.")+'</div>'};
  const intro=()=>{gstate="in";running=false;const e=$("rv-in"),c=$("rv-ic").getContext("2d");c.clearRect(0,0,660,660);c.drawImage(RT.cv,0,0);
    const a=RT.mp(T.pts[T.st||0][0],T.pts[T.st||0][1]);c.fillStyle="#fff";c.font="800 22px system-ui";c.textAlign="center";c.fillText("START",a[0],a[1]+40);
    $("rv-it").textContent=opts.trackName||"Πίστα";const info=()=>{const w=(wx==="r"?"🌧️ βρεγμένο οδόστρωμα (λιγότερη πρόσφυση)":wx==="n"?"🌙 νύχτα":"☀️ ημέρα")+" · "+ENVD[T.env].n;$("rv-is").textContent=BRK?"Ευθεία 400 m με λευκή γραμμή και χάρακες ανά 10 m · "+w:Math.round(T.L)+" m · "+T.corners+" στροφές · τούνελ · "+w+(fuelTxt()?" · "+fuelTxt().split(" · ")[0]:"");
      if(BRK){$("rv-im2").textContent="Φτάσε τουλάχιστον 80 km/h, πέρασε την κόκκινη γραμμή και φρέναρε μέχρι να σταματήσεις. Μετράμε την απόσταση φρεναρίσματος."}else if(!STG){$("rv-is").textContent+=" · όχημα έως "+Math.round(topV()*3.6)+" km/h";$("rv-im2").innerHTML=introCards()}};
    const wb=$("rv-iw");wb.innerHTML="";[["d","☀️ Ημέρα"],["r","🌧️ Βροχή"],["n","🌙 Νύχτα"]].forEach(([k,l])=>{const b=document.createElement("button"),ok=wxOK(k);b.className="rvw"+(wx===k?" on":"")+(ok?"":" lk");b.textContent=ok?l:"🔒 "+l.slice(3)+" "+WXU[k]+" XP";
      b.onclick=()=>{if(!ok){$(STG||BRK?"rv-im2":"rv-is").textContent="Ξεκλειδώνει στα "+WXU[k]+" XP";return}setWx(k);wb.querySelectorAll(".rvw").forEach(x=>x.classList.remove("on"));b.classList.add("on");info()};wb.appendChild(b)});
    info();if(STG)introStg();e.classList.add("on");if(!STG&&!BRK){flyT=0;droneV=null;e.classList.add("fly","anim");root.classList.add("flyin")}
    $("rv-go").onclick=()=>{if(opts.mp){const b=$("rv-go");b.disabled=true;b.textContent="Περιμένουμε τους άλλους…";audio();if(ac&&ac.state==="suspended")ac.resume();opts.mp.ready(()=>{if(closed)return;e.classList.remove("on","fly","anim");root.classList.remove("flyin");softReset();opts.mp.grid(s,T);drv.ghost=null;countdown()});return}e.classList.remove("on","fly","anim");root.classList.remove("flyin");audio();if(ac&&ac.state==="suspended")ac.resume();STG?startStg():BRK?startBrk():tutNeed?startTut():countdown()};if(opts.mp){root.classList.add("mp");softReset();opts.mp.grid(s,T);drv.ghost=null;$("rv-ex").textContent="Πίσω στο δωμάτιο";$("rv-go").textContent="Είμαι έτοιμος ✓";setWx("d")}$("rv-nt2").onclick=()=>{close(1);try{opts.onNew&&opts.onNew()}catch(_){}};if(BRK){$("rv-nt2").style.display="none";$("rv-go").textContent="ΞΕΚΙΝΑ ▶"}if(STG){const b=$("rv-bk2");b.style.display="";b.textContent="‹ Πίσω στην Αποστολή";b.onclick=()=>{close();try{opts.onExit&&opts.onExit()}catch(_){}}}};

  const GL=Math.max(0,Math.min(3,+opts.gl||0)),GSP=[90,110,130,150][GL],GDR=[100,200,300,450][GL],GK=Math.floor(Date.now()/864e5)%4,gsp=()=>Math.min(GSP,Math.max(60,Math.floor(topV()*3.6*.92/10)*10)),
  GOALS=[[["Τερμάτισε χωρίς χτύπημα",(t,s)=>!s.obsHit],["Φτάσε "+gsp()+" km/h",(t,s)=>s.top*3.6>=gsp()],["Κάνε drift "+GDR+" m",(t,s)=>s.driftD>=GDR],["Πάρε "+(GL>=2?"🥇":"🥈 ή 🥇"),(t,s)=>t<=(GL>=2?gold:silver)]],
  [["Τερμάτισε χωρίς χτύπημα",(t,s)=>!s.obsHit],["Φτάσε "+gsp()+" km/h",(t,s)=>s.top*3.6>=gsp()],["Κάνε drift "+GDR+" m",(t,s)=>s.driftD>=GDR],["Πάρε "+(GL>=2?"🥇":"🥈 ή 🥇"),(t,s)=>t<=(GL>=2?gold:silver)]],
  [["🥈 ή 🥇 χωρίς χτύπημα",(t,s)=>!s.obsHit&&t<=silver],["Φτάσε "+gsp()+" km/h",(t,s)=>s.top*3.6>=gsp()],["Κάνε drift "+GDR+" m",(t,s)=>s.driftD>=GDR],["Πάρε "+(GL>=2?"🥇":"🥈 ή 🥇"),(t,s)=>t<=(GL>=2?gold:silver)]],
  [["🥇 χωρίς χτύπημα",(t,s)=>!s.obsHit&&t<=gold],["Φτάσε "+gsp()+" km/h",(t,s)=>s.top*3.6>=gsp()],["Κάνε drift "+GDR+" m",(t,s)=>s.driftD>=GDR],["🥇 και "+Math.min(130,gsp())+" km/h",(t,s)=>t<=gold&&s.top*3.6>=Math.min(130,gsp())]]][GL],GOAL=GOALS[GK];
  const SYK=Math.floor(Date.now()/864e5)%2,SU=()=>Math.max(10,Math.floor(s.vm*.8/5)*5),STL=[8,6,4.5,3.5][GL],SWN=[3,5,7,10][GL],STOL=[1.5,1,.8,.6][GL],fm1x=x=>x.toFixed(1).replace(".",","),
  SYLT=()=>SYK===0?"Φτάσε "+SU()+" m/s ("+Math.round(SU()*3.6)+" km/h) σε ≤ "+fm1x(STL)+" s":"Κράτα σταθερή ταχύτητα (πάνω από 10 m/s) για "+SWN+" s",
  sylRes=()=>{const u=ut,dt=.1;if(SYK===0){const U=SU(),i=u.findIndex(v=>v>=U);if(i<0)return{ok:false,txt:"Δεν έφτασες τα "+U+" m/s"};const t=(i+1)*dt;return{ok:t<=STL,txt:"Σε "+fm1x(t)+" s: αμ = Δu/Δt = "+U+" / "+fm1x(t)+" = <b>"+fm1x(U/t)+" m/s²</b>"}}
    const n=SWN*10;for(let i=0;i+n<=u.length;i++){let lo=1e9,hi=-1e9;for(let j=i;j<i+n;j++){const v=u[j];if(v<lo)lo=v;if(v>hi)hi=v}if(lo>=10&&hi-lo<=STOL)return{ok:true,txt:"u ≈ "+fm1x((lo+hi)/2)+" m/s σταθερή ⇒ Δu ≈ 0 ⇒ <b>α ≈ 0</b> (ευθύγραμμη ομαλή)"}}
    return{ok:false,txt:"Δεν κράτησες σταθερή ταχύτητα αρκετή ώρα (στις στροφές και στα τούνελ αλλάζει η u)"}};
  const finish=()=>{running=false;gstate="end";if(opts.mp){const x=document.getElementById("mpres")||document.createElement("div");x.id="mpres";$("rv-ei").before(x);opts.mp.finish(s.t)}const t=s.t,med=t<=gold?"🥇":t<=silver?"🥈":"🥉";
    const nb=!best||t<best.t;if(nb){try{best={t,rec:rec.slice(),med};localStorage.setItem(bkey(),JSON.stringify(best))}catch(e){}bestT=t;lblB()}
    const stars=1+(t<=silver?1:0)+(!s.obsHit?1:0),gok=!!GOAL[1](t,s),sy=T.brake||!ut.length?null:sylRes();
    const chips=[nb?["🏆 Νέο ρεκόρ","rec"]:null,["⚡ "+Math.round(s.top*3.6)+" km/h"],["🌀 Drift "+Math.round(s.driftD)+" m"],T.obs?[s.obsHit?"💥 Χτυπήματα: "+s.obsHit:"🧼 Καθαρή κούρσα"]:null,TRM&&coins.length?["🪙 "+cnN+"/"+coins.length]:null].filter(Boolean);
    const card=(cl,ok,head,title,note)=>'<div class="rvc '+cl+(ok?" ok":" no")+'">'+markSVG(ok)+'<div><small>'+head+'</small><b>'+title+'</b>'+(note?"<em>"+note+"</em>":"")+'</div></div>';
    let info='<div class="rvchips">'+chips.map((c,k)=>'<span class="'+(c[1]||"")+'" style="--k:'+k+'">'+c[0]+'</span>').join("")+'</div><div class="rvcards">'+card("l",gok,"🎯 ΣΤΟΧΟΣ ΠΙΣΤΑΣ",GOAL[0],gok?"Τα κατάφερες!":"Δοκίμασε ξανά")+(sy?card("r",sy.ok,"🎓 ΠΡΟΚΛΗΣΗ ΦΥΣΙΚΗΣ",SYLT(),sy.txt):"")+'</div><div class="rvthr"><span>'+medalSVG(1)+' ≤ '+fmt(gold)+'</span><span>'+medalSVG(2)+' ≤ '+fmt(silver)+'</span></div>';
    $("rv-et").textContent="Τερμάτισες! "+"⭐".repeat(stars)+"☆".repeat(3-stars);
    let xpTxt="";try{if(opts.onFinish){const r=opts.onFinish({t,med,drift:s.driftD,top:s.top,record:nb,stars,goal:gok,syl:!!(sy&&sy.ok)});if(r)xpTxt=r}}catch(e){}
    $("rv-md").innerHTML=medalSVG(t<=gold?1:t<=silver?2:3);$("rv-ti").textContent=fmt(t);$("rv-ei").innerHTML=info+(xpTxt||fuelTxt()?"<div class=\"rvs\"><b>"+xpTxt+"</b>"+(xpTxt&&fuelTxt()?" · ":"")+fuelTxt()+"</div>":"");fu();lastT=t;$("rv-qz").style.display="none";$("rv-ei").style.display="";$("rv-qb").style.display="";$("rv-gb").style.display=ut.length>5?"":"none";$("rv-end").classList.remove("gz");{const en=$("rv-end");en.classList.remove("anim");void en.offsetWidth;en.classList.add("anim","on")}medalPop();window.__ride_res={t,top:s.top}};
  /* v366: δικά μας μετάλλια */
  const medalSVG=r=>{const C=[["#fff3b0","#ffc53d","#b8720a","#6b3f00"],["#ffffff","#c9d6ea","#6f809c","#27344d"],["#ffd9b8","#e08a48","#8a4417","#4a1f05"]][r-1],id="rvm"+r;let tk="";for(let k=0;k<11;k++){const a=Math.PI*(.75+k*.15);tk+='<path d="M'+(60+Math.cos(a)*30).toFixed(1)+' '+(72+Math.sin(a)*30).toFixed(1)+'L'+(60+Math.cos(a)*35).toFixed(1)+' '+(72+Math.sin(a)*35).toFixed(1)+'" stroke="'+C[3]+'" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>'}
    return'<svg class="rvmed" viewBox="0 0 120 120" role="img" aria-label="Μετάλλιο '+r+'ης θέσης"><defs><radialGradient id="'+id+'" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="'+C[0]+'"/><stop offset=".55" stop-color="'+C[1]+'"/><stop offset="1" stop-color="'+C[2]+'"/></radialGradient></defs><path d="M28 4h24l16 40-20 8z" fill="#19e6c1"/><path d="M92 4H68L52 44l20 8z" fill="#ff5a5f"/><path d="M36 4h8l15 37-7 3z" fill="#fff" opacity=".45"/><circle cx="60" cy="72" r="45" fill="'+C[2]+'"/><circle cx="60" cy="72" r="41" fill="url(#'+id+')"/>'+tk+'<ellipse cx="60" cy="72" rx="44" ry="14" transform="rotate(-24 60 72)" fill="none" stroke="#fff" stroke-width="1.6" opacity=".6"/><circle cx="99" cy="54" r="4" fill="#fff"/><text x="60" y="86" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="900" font-size="40" fill="'+C[3]+'">'+r+'</text><path d="M40 96h40" stroke="'+C[3]+'" stroke-width="2.4" stroke-linecap="round" opacity=".6"/></svg>'};
  const markSVG=ok=>'<i><svg viewBox="0 0 40 40" aria-label="'+(ok?"Πέτυχε":"Δεν πέτυχε")+'">'+(ok?'<path d="M8 21l8 9 17-19" stroke="#2ee6a6"/>':'<path d="M11 11l18 18M29 11L11 29" stroke="#ff5d6c"/>')+'</svg></i>';
  const medalPop=()=>{const el=$("rv-md");try{if(matchMedia("(prefers-reduced-motion:reduce)").matches||!el.animate)return;const r=el.getBoundingClientRect(),dx=innerWidth/2-r.left-r.width/2,dy=innerHeight/2-r.top-r.height/2,S=Math.min(innerHeight*.72,320)/r.width,at="translate("+dx+"px,"+dy+"px) ";
      el.animate([{transform:at+"scale(.1) rotate(-220deg)",opacity:0,easing:"cubic-bezier(.2,.8,.3,1)"},{transform:at+"scale("+S*1.12+") rotate(8deg)",opacity:1,offset:.3},{transform:at+"scale("+S+") rotate(0deg)",offset:.42},{transform:at+"scale("+S+") rotate(0deg)",offset:.66,easing:"cubic-bezier(.6,0,.3,1)"},{transform:"none",opacity:1}],{duration:1900,easing:"linear"});setTimeout(()=>{try{beep(660,.15)}catch(e){}},450);setTimeout(()=>{try{beep(990,.25)}catch(e){}},620)}catch(e){}};
  let lastT=0;const quiz=()=>{const Lr=Math.round(T.L),tr=Math.round(lastT*10)/10,u=Lr/tr,fm=x=>x.toFixed(1).replace(".",","),o=[[u,1],[u/2,0],[u*2,0],[u*3.6,0]],R2=rnd(Math.round(lastT*100)+7);o.sort(()=>R2()-.5);
    const q=$("rv-qz");$("rv-ei").style.display="none";q.style.display="block";$("rv-end").classList.add("gz");
    q.innerHTML='<div style="font-size:15px;line-height:1.4;margin:4px 0 8px">🧠 Έκανες απόσταση s = '+Lr+' m σε χρόνο t = '+fm(tr)+' s. Ποια είναι η μέση ταχύτητα u<sub>μ</sub>;</div><div id="rv-qo"></div><div id="rv-qf" style="margin-top:8px;font-size:14px"></div>';
    o.forEach(([v,ok])=>{const b=document.createElement("button");b.className="rvw";b.textContent=fm(v)+" m/s";b.onclick=()=>{[...$("rv-qo").children].forEach(x=>x.disabled=true);b.classList.add("on");b.style.background=ok?"#19e6c1":"#ff4d5e";$("rv-qf").innerHTML=(ok?"✅ Σωστά! ":"❌ Όχι. ")+"u<sub>μ</sub> = s / t = "+Lr+" / "+fm(tr)+" = <b>"+fm(u)+" m/s</b> (= "+fm(u*3.6)+" km/h)"};$("rv-qo").appendChild(b)})};
  $("rv-qb").onclick=quiz;
  const graphTo=(q,tab0,U,Tm0,um,Lr,cmpH,RVG)=>{let gTab=tab0||"u";const draw0=()=>{
    const fm=x=>x.toFixed(1).replace(".",","),n=U.length,Tm=Math.max(.1,Tm0),dts=Tm/Math.max(1,n);
    const X=[];{let c=0;for(let i=0;i<n;i++){c+=U[i]*dts;X.push(c)}}
    const A=U.map((_,i)=>{const a=Math.max(0,i-2),b=Math.min(n-1,i+2);return b>a?(U[b]-U[a])/((b-a)*dts):0});
    const D={u:{y:U,l:"u (m/s)",z:0},a:{y:A,l:"α (m/s²)"},x:{y:X,l:"x (m)",z:0}}[gTab],Y=D.y;
    const nice=r=>{const e=Math.pow(10,Math.floor(Math.log10(r))),f=r/e;return (f<1.5?1:f<3.5?2:f<7.5?5:10)*e};
    let lo=Math.min(0,...Y),hi=Math.max(...Y);if(gTab==="a"){lo=Math.min(lo,-1);hi=Math.max(hi,1)}if(RVG&&gTab==="x")hi=Math.max(hi,RVG.d0+RVG.u*Tm);const st=nice((hi-lo)/4||1);lo=Math.floor(lo/st)*st;hi=Math.ceil(hi*1.04/st)*st;
    q.innerHTML='<div id="rv-gt"><button data-k="u">u–t</button><button data-k="a">α–t</button><button data-k="x">x–t</button></div><canvas id="rv-gc"></canvas><div id="rv-gi" style="margin-top:5px;font-size:13px;line-height:1.35"></div>';
    [...q.querySelectorAll("#rv-gt button")].forEach(b=>{b.className=b.dataset.k===gTab?"on":"";b.onclick=()=>{gTab=b.dataset.k;draw0()}});
    const c=q.querySelector("#rv-gc"),dpr=Math.min(2,window.devicePixelRatio||1),W=Math.min(480,q.clientWidth||480),H=clamp(innerHeight-(cmpH||170),90,innerHeight>innerWidth?200:140);c.width=W*dpr;c.height=H*dpr;c.style.width=W+"px";c.style.height=H+"px";const g=c.getContext("2d");g.scale(dpr,dpr);
    const L0=40,R0=10,T0=16,B0=28,px=t=>L0+(W-L0-R0)*t/Tm,py=v=>H-B0-(H-B0-T0)*(v-lo)/(hi-lo),tA=i=>(i+1)*dts;
    const draw=ci=>{g.clearRect(0,0,W,H);g.font="11px system-ui";g.lineWidth=1;
      for(let v=lo;v<=hi+1e-9;v+=st){g.strokeStyle=Math.abs(v)<1e-9?"rgba(255,255,255,.45)":"rgba(255,255,255,.12)";g.beginPath();g.moveTo(L0,py(v));g.lineTo(W-R0,py(v));g.stroke();g.fillStyle="#9fb0d0";g.textAlign="right";g.fillText(+v.toFixed(2),L0-4,py(v)+4)}
      const ts=Tm>40?10:5;g.fillStyle="#9fb0d0";g.textAlign="center";for(let t=0;t<=Tm;t+=ts)g.fillText(t,px(t),H-B0+13);
      g.textAlign="left";g.fillText(D.l,2,10);g.textAlign="right";g.fillText("t (s)",W-R0,H-3);
      if(gTab!=="x"){g.beginPath();g.moveTo(px(0),py(0));for(let i=0;i<n;i++)g.lineTo(px(tA(i)),py(Y[i]));g.lineTo(px(tA(n-1)),py(0));g.closePath();g.fillStyle="rgba(25,230,193,.22)";g.fill()}
      g.beginPath();if(gTab==="x")g.moveTo(px(0),py(0));for(let i=0;i<n;i++){const x=px(tA(i)),y=py(Y[i]);(i||gTab==="x")?g.lineTo(x,y):g.moveTo(x,y)}g.strokeStyle="#19e6c1";g.lineWidth=2;g.stroke();
      if(RVG&&gTab==="x"){g.strokeStyle="#ffb020";g.fillStyle="#ffb020";g.lineWidth=2;g.beginPath();g.moveTo(px(0),py(RVG.d0));g.lineTo(px(Tm),py(RVG.d0+RVG.u*Tm));g.stroke();g.textAlign="left";g.fillText("Αρχιμήδης (ευθεία)",L0+6,py(hi)+12);if(RVG.tm){g.setLineDash([3,3]);g.strokeStyle="#fff";g.beginPath();g.moveTo(px(RVG.tm),py(0));g.lineTo(px(RVG.tm),py(RVG.d0+RVG.u*RVG.tm));g.stroke();g.setLineDash([]);g.fillStyle="#fff";g.beginPath();g.arc(px(RVG.tm),py(RVG.d0+RVG.u*RVG.tm),4,0,7);g.fill();g.fillStyle="#ffb020";g.strokeStyle="#ffb020"}g.fillStyle="#19e6c1";g.fillText("Εσύ (καμπύλη)",L0+6,py(hi)+25)}
      g.setLineDash([6,4]);g.strokeStyle="#ffb020";g.fillStyle="#ffb020";g.lineWidth=1.5;g.textAlign="left";
      if(!um){}else if(gTab==="u"){g.beginPath();g.moveTo(L0,py(um));g.lineTo(W-R0,py(um));g.stroke();g.setLineDash([]);g.fillText("uμ = "+fm(um),L0+4,py(um)-4)}
      else if(gTab==="x"){g.beginPath();g.moveTo(px(0),py(0));g.lineTo(px(Tm),py(X[n-1]));g.stroke();g.setLineDash([]);g.fillText("κλίση = uμ",L0+6,py(hi)+12)}
      g.setLineDash([]);
      if(ci!=null){const x=px(tA(ci));g.strokeStyle="#fff";g.lineWidth=1;g.beginPath();g.moveTo(x,T0);g.lineTo(x,H-B0);g.stroke();g.fillStyle="#fff";g.beginPath();g.arc(x,py(Y[ci]),3.5,0,7);g.fill()}};
    const info=ci=>{if(ci==null)return gTab==="u"?"Η <b>κλίση</b> είναι η επιτάχυνση <b>α</b>, το <b>εμβαδόν</b> είναι η απόσταση <b>s</b> ≈ "+Math.round(X[n-1])+" m"+(Lr?" (πίστα "+Lr+" m)":"")+(um?". Διακεκομμένη: u<sub>μ</sub> = s/t.":".")
        :gTab==="a"?"Η επιτάχυνση <b>α</b> = Δu/Δt είναι η κλίση του u–t. Θετική όταν πατάς γκάζι, αρνητική στο φρένο και στις στροφές. Το εμβαδόν κάτω από το α–t είναι η μεταβολή της ταχύτητας Δu."
        :RVG&&gTab==="x"?"Ο <b>Αρχιμήδης</b> έχει σταθερή ταχύτητα: ευθεία στο x–t. <b>Εσύ</b> επιταχύνεις: καμπύλη. Εκεί που τέμνονται τον φτάνεις: ίδια θέση, ίδια στιγμή.":"Η θέση <b>x</b> (διανυθείσα απόσταση) μεγαλώνει συνεχώς· η <b>κλίση</b> της καμπύλης είναι η ταχύτητα u."+(um?" Διακεκομμένη: σταθερή ταχύτητα u<sub>μ</sub> = "+fm(um)+" m/s που θα έδινε τον ίδιο χρόνο.":" Ευθεία = σταθερή ταχύτητα, καμπύλη προς τα πάνω = αυξανόμενη ταχύτητα.");
      const t=fm(tA(ci))+" s";return gTab==="u"?"t = "+t+" · u = "+fm(U[ci])+" m/s ("+Math.round(U[ci]*3.6)+" km/h)":gTab==="a"?"t = "+t+" · α ≈ "+(A[ci]>=0?"+":"")+fm(A[ci])+" m/s² · u = "+fm(U[ci])+" m/s":"t = "+t+" · x ≈ "+Math.round(X[ci])+" m · u = "+fm(U[ci])+" m/s"};
    const at=e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,ci=clamp(Math.round((x-L0)/(W-L0-R0)*n)-1,0,n-1);draw(ci);q.querySelector("#rv-gi").innerHTML=info(ci)};
    c.addEventListener("pointerdown",e=>{c.setPointerCapture(e.pointerId);at(e)});c.addEventListener("pointermove",e=>{if(e.buttons||e.pointerType==="mouse")at(e)});
    draw(null);q.querySelector("#rv-gi").innerHTML=info(null)};draw0()};
  const graph=tab=>{const q=$("rv-qz");$("rv-ei").style.display="none";q.style.display="block";$("rv-end").classList.add("gz");const Lr=Math.round(T.L),tr=Math.round(lastT*10)/10;graphTo(q,typeof tab==="string"?tab:"u",ut,Math.max(.1,lastT),Lr/tr,Lr)};
  $("rv-gb").onclick=()=>graph();

  const reset=()=>{if(opts.tryFuel&&!opts.tryFuel()){$("rv-ei").innerHTML="⛽ Άδειο το ρεζερβουάρ!<br><b>"+fuelTxt()+"</b>";return}fu();softReset();$("rv-end").classList.remove("on","anim");countdown()};
  const softReset=()=>{Object.assign(s,newState(T,cpNow()));s.obsHit=0;s.ocd=null;s.jy=null;s.air=0;s.jh=0;s.ld=0;try{trInit()}catch(e){}inp.go=false;inp.gas=0;inp.brake=0;inp.steer=0;rec=[];recT=0;ghostI=0;ut=[];utA=0;skSeg.length=0;skid.g=new G3.Geo();skid.dirty=true;lastW=null;puffs.length=0;camP=null;
    const b=best&&best.rec&&best.rec.length?best:null;drv.ghost=b?{x:b.rec[0][0],y:0,z:b.rec[0][1],h:b.rec[0][2]}:null};
  const countdown=()=>{gstate="cd";running=false;const el=$("rv-cd");let n=3;el.style.opacity=1;audio();if(ac&&ac.state==="suspended")ac.resume();
    (function tick(){if(closed)return;if(n>0){el.textContent=n;beep(520,.2);n--;setTimeout(tick,700)}else{el.textContent="GO!";try{if(T.env===2&&TRM){const ob=$("rv-ob");ob.textContent="❄️ Χιόνι: λιγότερη πρόσφυση, φρένο νωρίς!";ob.classList.add("on");clearTimeout(obT);obT=setTimeout(()=>ob.classList.remove("on"),2600)}}catch(e){};beep(880,.4);if(rev>.35&&!NOX){const sn=Math.sin(s.h),cs=Math.cos(s.h),hz=Math.max(.6,bb.z1*.82);shk=Math.max(shk,.3);for(let k=0;k<12;k++){const e=k%2?hz:-hz;spawnPuff(s.x+sn*bb.x0*.62+cs*e,s.z+cs*bb.x0*.62-sn*e,[.84,.84,.86],.5,.6)}}running=true;inp.go=true;gstate="run";setTimeout(()=>{el.style.opacity=0},600)}})()};
  $("rv-ag").onclick=reset;$("rv-nt3").onclick=()=>{close(1);try{opts.onNew&&opts.onNew()}catch(_){}};
  const close=keepFs=>{if(closed)return;closed=true;if(opts.mp)try{opts.mp.left()}catch(e){}try{beatEnd()}catch(e){}cancelAnimationFrame(raf);removeEventListener("keydown",kd);document.removeEventListener("visibilitychange",vis);removeEventListener("keyup",ku);removeEventListener("resize",resize);clearInterval(rzi);clearInterval(lmi);try{if(fpsH.length>=2&&typeof lrpc==="function"&&P&&P.code){const k="rideperf:"+P.code+":"+new Date().toISOString().slice(0,10);if(!localStorage.getItem(k)){localStorage.setItem(k,"1");const av=fpsH.reduce((x,y)=>x+y,0)/fpsH.length;lrpc("ride_report",{p_app:"a",p_code:String(P.code),p_name:String(P.name||""),p_ver:typeof APPV!=="undefined"?APPV:"",p_info:{perf:1,fps:Math.round(av*10)/10,min:Math.round(Math.min(...fpsH)*10)/10,rs:Math.round(drv.rs*100)/100,sh:drv.sh?1:0,sec:Math.round((Date.now()-tOpen)/1000),ua:String(navigator.userAgent).slice(0,170),w:innerWidth,h:innerHeight,dpr:window.devicePixelRatio||1,pwa:matchMedia("(display-mode: standalone)").matches?1:0},p_msg:"perf"})}}}catch(e){}try{opts.onTime&&opts.onTime((Date.now()-tOpen)/1000)}catch(e){}removeEventListener("resize",sizeFv);removeEventListener("resize",sizeRn);try{mount&&mount.destroy()}catch(e){}try{ac&&ac.close()}catch(e){}const fsOff=()=>{try{if(document.fullscreenElement)document.exitFullscreen()}catch(e){}try{screen.orientation&&screen.orientation.unlock&&screen.orientation.unlock()}catch(e){}};if(keepFs===1){window.__fsKeep=Date.now();setTimeout(()=>{if(window.__fsKeep){window.__fsKeep=0;fsOff()}},3000)}else fsOff();root.remove();G=null;try{opts.onExit&&opts.onExit()}catch(e){}try{const fix=()=>{const m=document.querySelector("meta[name=viewport]");if(m){const c=m.content;m.content=c+",maximum-scale=1";setTimeout(()=>{m.content=c},60)}scrollTo(0,0);dispatchEvent(new Event("resize"))};setTimeout(fix,150);setTimeout(fix,700)}catch(e){}};
  $("rv-x").onclick=close;$("rv-ex").onclick=close;$("rv-rx").onclick=close;$("rv-rp").onclick=()=>{try{opts.report&&opts.report({fps:Math.round(fpsAvg*10)/10})}catch(e){}};
  const fuelTxt=()=>{try{return opts.fuel?opts.fuel():""}catch(e){return""}};
  const setP=v=>{if(v&&gstate!=="run")return;paused=v;$("rv-pz").classList.toggle("on",v);$("rv-pf").textContent=fuelTxt()+" · όχημα έως "+Math.round(topV()*3.6)+" km/h";$("rv-ps").textContent=v?"▶":"⏸";try{if(ac)v?ac.suspend():(!muted&&ac.resume())}catch(e){}};
  $("rv-ps").onclick=()=>setP(!paused);$("rv-rs").onclick=()=>setP(false);
  const vis=()=>{if(document.hidden)setP(true)};document.addEventListener("visibilitychange",vis);
  const fu=()=>{$("rv-fu").textContent=fuelTxt()};fu();
  const resize=()=>{const ov=!!STG&&["rv-in","rv-sg","rv-tg"].some(i=>{const e=$(i);return e&&e.classList.contains("on")});$("rv-rot").classList.toggle("on",!ov&&innerHeight>innerWidth*1.05&&matchMedia("(pointer:coarse)").matches)};addEventListener("resize",resize);resize();const rzi=setInterval(resize,300);const lmi=setInterval(()=>{try{if(STG||!opts.left)return;const l=opts.left((Date.now()-tOpen)/1000);if(l<=0&&!lmShown){lmShown=true;const d=document.createElement("div");d.className="rvo on";d.style.zIndex=99;d.innerHTML='<div style="font-size:46px">⏱️</div><h1>Τέλος χρόνου για σήμερα</h1><p>Η βόλτα ξεκουράζεται. Συνέχισε με κουίζ και έλα ξανά αύριο!</p><button class="rvg" id="rv-lx">Έξοδος</button>';root.appendChild(d);d.querySelector("#rv-lx").onclick=close}}catch(e){}},1000);
  try{window.__fsKeep=0;const e=document.documentElement;if(e.requestFullscreen&&!document.fullscreenElement)e.requestFullscreen().then(()=>{try{screen.orientation.lock("landscape").catch(()=>{})}catch(_){}}).catch(()=>{});else try{screen.orientation.lock("landscape").catch(()=>{})}catch(_){}}catch(_){}

  /* βρόχος παιχνιδιού: σταθερό βήμα φυσικής 1/60 */
  let acc=0,prv=null;
  let fpsN=0,fpsT=0,fpsAvg=0,fpsW=0,slowSent=false,lmShown=false;const fpsH=[];let fpsL=0;const tOpen=Date.now();
  let errN=0,elapsed=0;const LIVE="pim_ride_live",carId=(opts.sel||{}).t||"";
  const info=()=>"πίστα "+(T.seed||"")+" · "+carId+" · "+wx+" · "+gstate+" · "+Math.round(elapsed)+" s";
  const sendErr=m=>{if(errN++>=2)return;try{opts.report&&opts.report({msg:("auto: σφάλμα βόλτας: "+m+" · "+info()).slice(0,390),fps:Math.round(fpsAvg*10)/10},true)}catch(e){}};
  drv.err=e=>sendErr(String(e&&(e.stack||e.message)||e).replace(/https?:\/\/\S+\//g,"").slice(0,240));
  const onErr=ev=>sendErr(String(ev.message||ev.reason&&(ev.reason.message||ev.reason)||"?").slice(0,200)+" @"+String(ev.filename||"").split("/").pop()+":"+(ev.lineno||0));
  addEventListener("error",onErr);addEventListener("unhandledrejection",onErr);
  const beat=()=>{if(closed)return;if(!document.hidden&&gstate==="run")elapsed+=2;try{localStorage.setItem(LIVE,JSON.stringify({i:info(),fps:Math.round(fpsAvg*10)/10,h:document.hidden?1:0}))}catch(e){}};
  const beatI=setInterval(beat,2000),beatV=()=>beat();document.addEventListener("visibilitychange",beatV);addEventListener("pagehide",beatV);
  const beatEnd=()=>{clearInterval(beatI);removeEventListener("error",onErr);removeEventListener("unhandledrejection",onErr);document.removeEventListener("visibilitychange",beatV);removeEventListener("pagehide",beatV);try{localStorage.removeItem(LIVE)}catch(e){}};
  drv.lost=()=>{if(closed||document.getElementById("rv-lost"))return;sendErr("χάθηκαν τα γραφικά (webglcontextlost)");paused=true;const m=document.createElement("div");m.id="rv-lost";
    m.style.cssText="position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;text-align:center;background:#081222f2;color:#fff;font:700 16px/1.4 system-ui";
    m.innerHTML='<div>Η συσκευή διέκοψε τα γραφικά της βόλτας.<br>Κλείσε την και ξεκίνα ξανά.</div><button style="font:800 16px system-ui;padding:12px 26px;border:0;border-radius:14px;background:#19e6c1;color:#06231d">Κλείσιμο</button>';
    m.querySelector("button").onclick=()=>{m.remove();close()};document.body.appendChild(m)};
  drv.tick=dt=>{
     if(paused)return;
     ;
     const _n=performance.now(),_r=(_n-(fpsL||_n))/1000;fpsL=_n;if(!document.hidden&&_r<1){fpsT+=_r;fpsN++;if(fpsT>=6){fpsAvg=fpsN/fpsT;fpsW++;fpsH.push(fpsAvg);if(fpsW>=3&&fpsAvg<26&&drv.sh)drv.sh=false;if(fpsW>=2&&fpsAvg<16&&!slowSent){slowSent=true;try{opts.onSlow&&opts.onSlow(fpsAvg)}catch(e){}}fpsN=0;fpsT=0}}
    /* v362: η θέση ζωγραφίζεται ανάμεσα στα βήματα φυσικής, για ομαλή κίνηση σε οθόνες 90/120 Hz */
    if(s._x){s.x-=s._x[0];s.z-=s._x[1];s.h-=s._x[2];s._x=null}
    if(!$("rv-rot").classList.contains("on")){
      if(opts.mp){opts.mp.tick(s,running,(T.mtn||T.dip)?T.hy(s.idx):0,dt);drv.ghost=null}
      flyStep(dt);acc+=dt;let n=0;
      while(acc>=1/60&&n<4){acc-=1/60;n++;prv=[s.x,s.z,s.h];
        const i=auto?autoInput(s,T,.5):inp;if(auto)i.go=inp.go;
        const ev=running?step(s,i,1/60,T):step(s,{steer:0,gas:0,brake:0,go:false},1/60,T);
        if(s.hitG){const q=s.hitG;s.hitG=null;fling(q.g,q.vx,q.vz)}
        if(s.hitO){const o=s.hitO;s.hitO=null;const v=Math.hypot(s.hitVx,s.hitVz),hx=s.hitVx,hz=s.hitVz,lt=(Math.random()<.5?-1:1);
          if(o.kn===2){const p=props.find(q=>q.o===o);if(p&&p.sm){const i=T.obs?T.obs.indexOf(o):-1;if(i>=0)T.obs.splice(i,1);p.gone=1;
              [1,1,1,2,2,2,2,2,3].forEach((t,j)=>props.push({o:null,sb:t,x:p.x+(Math.random()-.5),y:t===3?1.9:.2+(j%3)*.6,z:p.z+(Math.random()-.5),h:Math.random()*6,k:{vx:hx*(.45+Math.random()*.6)+(Math.random()-.5)*7,vz:hz*(.45+Math.random()*.6)+(Math.random()-.5)*7,vy:2+Math.random()*4+v*.08,w:lt*(2+Math.random()*6),t:0}}));
              const ob=$("rv-ob");if(ob){ob.textContent="⛄ Μπαμ!";ob.classList.add("on");clearTimeout(obT);obT=setTimeout(()=>ob.classList.remove("on"),900)}}
            else if(p){const i=T.obs?T.obs.indexOf(o):-1;if(i>=0)T.obs.splice(i,1);p.k={vx:hx*.8+(Math.random()-.5)*3,vz:hz*.8+(Math.random()-.5)*3,vy:2.5+v*.12,w:lt*(3+Math.random()*5),t:0};
            props.forEach(q=>{if(q.top!=null&&!q.k&&(q.top===p.m||q.top===p.m-1))q.k={vx:hx*.6+(Math.random()-.5)*2,vz:hz*.6+(Math.random()-.5)*2,vy:1.5+v*.08,w:lt*(2+Math.random()*4),t:0}});
            if(!window.__scT){window.__scT=1;const ob=$("rv-ob");if(ob){ob.textContent="📦 Κρυφή συντόμευση!";ob.classList.add("on");clearTimeout(obT);obT=setTimeout(()=>ob.classList.remove("on"),1500)}}}}
          else if(snakes.some(q=>q.o===o)){const q=snakes.find(q=>q.o===o),i=T.obs?T.obs.indexOf(o):-1;if(i>=0)T.obs.splice(i,1);q.k={vx:hx*.95+s.hitNx*-2,vz:hz*.95+s.hitNz*-2,vy:4+v*.18,w:lt*(6+Math.random()*4),t:0}}
          else if(anim&&anim.c===o){const i=T.obs?T.obs.indexOf(o):-1;if(i>=0)T.obs.splice(i,1);anim.k={vx:hx*.95+s.hitNx*-2,vz:hz*.95+s.hitNz*-2,vy:4+v*.18,w:lt*(6+Math.random()*4),t:0,y:0,rz:0}}
          else{const c=traf.find(q=>q.cs.indexOf(o)>=0);if(c&&!c.k){c.cs.forEach(q=>{const i=T.obs?T.obs.indexOf(q):-1;if(i>=0)T.obs.splice(i,1)});const sdv=(c.x-s.x)*(-hz)+(c.z-s.z)*hx>0?1:-1;c.k={vx:hx*.55,vz:hz*.55,vy:1.2+v*.04,w:sdv*(1.5+v*.08),t:0,y:0}}}}
        if(ev==="smash"){shk=Math.max(shk,.5);thump();try{navigator.vibrate&&navigator.vibrate(20)}catch(e){}}
        if(ev==="obs"){shk=1;thump();try{navigator.vibrate&&navigator.vibrate([40,30,40])}catch(e){}for(let k=0;k<7;k++)spawnPuff(s.x,s.z,[1,.55,.15],.8,.7);const ob=$("rv-ob");if(ob){ob.textContent="💥 Εμπόδιο!";ob.classList.add("on");clearTimeout(obT);obT=setTimeout(()=>ob.classList.remove("on"),1100)}}
        if(ev==="fall"){shk=1;thump();try{navigator.vibrate&&navigator.vibrate([80,40,80])}catch(e){}for(let k=0;k<8;k++)spawnPuff(s.x,s.z,[.7,.6,.45],.9,.8);const ob=$("rv-ob");if(ob){ob.textContent=(T.mtn?"🪂 Έπεσες στον γκρεμό! +3 s ποινή":"🪂 Έπεσες στον γκρεμό! +5 s");ob.classList.add("on");clearTimeout(obT);obT=setTimeout(()=>ob.classList.remove("on"),1800)}}
        if(ev==="wall"){shk=Math.max(shk,s.hit);thump();try{navigator.vibrate&&navigator.vibrate(25)}catch(e){}for(let k=0;k<3;k++)spawnPuff(s.x,s.z,[1,.8,.4],.6,.5)}
        if(!STG&&!BRK&&T.pads&&running&&!s.off){for(const a of T.pads){let d=s.idx-a;if(d>N/2)d-=N;if(d<-N/2)d+=N;if(Math.abs(d)<=3&&(!s.padT||s.t-s.padT>3)){s.padT=s.t;s.nitro=Math.min(1,(s.nitro||0)+.5);const sn=Math.sin(s.h),cs=Math.cos(s.h);s.vx+=sn*5;s.vz+=cs*5;beep(880,.12);shk=Math.max(shk,.25);for(let k=0;k<4;k++)spawnPuff(s.x,s.z,[.2,.9,1],.5,.6)}}}
        if(ev==="finish"&&gstate!=="tut"&&!T.brake)finish();
        if(BRK&&gstate==="run")brkStep(1/60);if(STG&&gstate==="run")stgStep(1/60);
        {const dh=wrapPi(s.h-hPrev);hPrev=s.h;wR+=(dh*60-wR)*.12}
        if(running&&s.started){utA+=1/60;if(utA>=.1){utA-=.1;ut.push(Math.hypot(s.vx,s.vz))}recT+=1/60;if(recT>=.05){recT-=.05;rec.push([+s.x.toFixed(2),+s.z.toFixed(2),+s.h.toFixed(3)])}}
      }
      if(n>=4)acc=0;
      if(prv){const al=clamp(acc*60,0,1),dx=(s.x-prv[0])*al,dz=(s.z-prv[1])*al,dh=wrapPi(s.h-prv[2])*al;if(Math.abs(dx)+Math.abs(dz)<2&&Math.abs(dh)<.3){s._x=[dx,dz,dh];s.x+=dx;s.z+=dz;s.h+=dh}}
      if(gstate==="tut"){if(s.started){tutT+=dt;tutEl.textContent="🎮 Δοκιμή · "+Math.max(0,Math.ceil(5-tutT))+"″";if(tutT>=5)endTut()}}
    }
    /* ύψος, κλίση, αναρτήσεις */
    if(running&&s.started&&(T.jz!=null||T.wb!=null||T.dip||T.mtn)){const d2=Math.min(dt,.04),bi=s.idx,al=((s.x-T.pts[bi][0])*T.tan[bi][0]+(s.z-T.pts[bi][1])*T.tan[bi][1])/T.SP,fi=bi+clamp(al,-1,1),H=T.hy(fi);
      if(s.jy==null){s.jy=H;s.hp=H;s.hv=0;s.air=0;s.jv=0}
      if(s.air){s.jv-=16*d2;s.jy+=s.jv*d2;if(s.jy<=H){const hard=-s.jv;s.air=0;s.jy=H;s.jv=0;
          if(T.gap(fi)){s.vx*=.35;s.vz*=.35;shk=.9;thump();for(let k=0;k<12;k++)spawnPuff(s.x+(Math.random()-.5)*3,s.z+(Math.random()-.5)*3,[.75,.9,1],.8,.9);const ob=$("rv-ob");if(ob){ob.textContent="💦 Έπεσες στο νερό! Θέλει ταχύτητα > 70 km/h";ob.classList.add("on");clearTimeout(obT);obT=setTimeout(()=>ob.classList.remove("on"),2200)}}
          else{const dist=(fi-(s.ajx||fi))*T.SP;if(hard>3){shk=Math.min(1,hard/9);thump();for(let k=0;k<6;k++)spawnPuff(s.x,s.z,[.8,.75,.6],.6,.7)}if(dist>8){const ob=$("rv-ob");if(ob){ob.textContent="🚀 Άλμα "+Math.round(dist)+" m!";ob.classList.add("on");clearTimeout(obT);obT=setTimeout(()=>ob.classList.remove("on"),1800)}}}}}
      else{s.hv+=((H-s.hp)/d2-s.hv)*Math.min(1,d2*14);if(H<s.jy-.5){s.air=1;s.jv=Math.max(0,s.hv);s.ajx=fi}else{s.jy=H;if(T.gap(fi)){const f=1-2.2*d2;s.vx*=f;s.vz*=f}}}
      s.hp=H;
      if(T.inZ(bi,0)&&!s.air&&Math.abs(s.ld)>W-.6){const sg=Math.sign(s.ld),ex=Math.abs(s.ld)-(W-.6),nx=T.nrm[bi][0],nz=T.nrm[bi][1];s.x-=nx*sg*ex;s.z-=nz*sg*ex;const vn=s.vx*nx+s.vz*nz;if(vn*sg>0){s.vx-=nx*vn;s.vz-=nz*vn}}
      if(T.jz!=null&&!s.jh&&s.idx>=T.jz-34&&s.idx<T.jz-20){s.jh=1;const ob=$("rv-ob");if(ob){ob.textContent="🚀 Ράμπα! Γκάζι πάνω από 70 km/h";ob.classList.add("on");clearTimeout(obT);obT=setTimeout(()=>ob.classList.remove("on"),2400)}}}
    {const d2=Math.min(dt,.04),tp=clamp(s.aL*.0068,-.15,.15)+(s.slope||0)*.6+((T.jz!=null||T.wb!=null||T.dip||T.mtn)?clamp((s.air?s.jv:(s.hv||0))/Math.max(10,s.vF||0),-.35,.35)*.9:0),tr=clamp(-s.lat*.015-s.steer*s.vF*.0034,-.2,.2),ty=(s.off?Math.sin(performance.now()*.05)*.03*clamp(s.vF/12,0,1):0)-clamp(Math.abs(s.aL)*.0016,0,.035)+((T.dip||T.mtn)?0:(s.jy||0))+((!s.air&&Math.abs(s.ld)>W-.35)?Math.sin(performance.now()*.06)*.022*clamp(s.vF/18,0,1):0);
      {const w=s._w||(s._w=[0,0]);s.y-=w[0];s.pitch-=w[1];w[0]=w[1]=0}
      s.y-=s.dy||0;
      s.pv=(s.pv||0)+((tp-s.pitch)*95-(s.pv||0)*8.5)*d2;s.pitch+=s.pv*d2;s.rv=(s.rv||0)+((tr-s.roll)*85-(s.rv||0)*8)*d2;s.roll+=s.rv*d2;s.yv=(s.yv||0)+((ty-s.y)*130-(s.yv||0)*10)*d2;s.y+=s.yv*d2;s.dy=(T.dip||T.mtn)?(s.jy||0):0;s.y+=s.dy;if(s.fallT>0){s.jy=s.fy;s.dy=s.fy;s.y=s.fy;s.pitch=Math.min(1.1,s.fallT*.85);s.roll=s.fallT*1.9*(T.mtn.out[s.idx]>0?1:-1)}
      drv.shx=!!T.mtn||(!!T.dip&&s.idx>T.tun[0]-T.dip.R-30&&s.idx<T.tun[1]+T.dip.R+30)}
    {const w=s._w||(s._w=[0,0]);const u=s.whl>0?1-s.whl/1.25:0,h=Math.sin(Math.PI*u);w[0]=s.whl>0?h*1.5:0;w[1]=s.whl>0?Math.min(1,h*1.7)*.55:0;s.y+=w[0];s.pitch+=w[1]}
    /* v338: μαρσάρισμα: στροφές, τρέμουλο, καυσαέρια */
    {const tg=gstate==="cd"&&inp.gas>0?1:0;rev+=(tg-rev)*Math.min(1,dt*(tg?5.5:3.2));if(rev<.004)rev=0;if(gstate==="cd")s.rpm=revRpm();
      const o=s._r||(s._r=[0,0,0]),q=performance.now()*.001,A=gstate==="cd"?.12+rev*.88:rev*.5;s.y-=o[0];s.pitch-=o[1];s.roll-=o[2];
      if(A>.02){o[0]=(Math.sin(q*83)+Math.sin(q*61))*.009*A;o[1]=rev*.022+Math.sin(q*71)*.0055*A;o[2]=(Math.sin(q*67)+Math.sin(q*97)*.6)*.011*A}else o[0]=o[1]=o[2]=0;s.y+=o[0];s.pitch+=o[1];s.roll+=o[2];
      if(tg){shk=Math.max(shk,.05*rev);const nw=performance.now();if(nw-revV>130){revV=nw;try{navigator.vibrate&&navigator.vibrate(14)}catch(e){}}}
      if(gstate==="cd"&&!NOX&&Math.random()<dt*(3+rev*30)){const sn=Math.sin(s.h),cs=Math.cos(s.h),e=(Math.random()<.5?-1:1)*Math.max(.25,bb.z1*.5),d=.5+Math.random()*.28;spawnPuff(s.x+sn*bb.x0*1.02+cs*e,s.z+cs*bb.x0*1.02-sn*e,[d,d,d+.02],.2+rev*.45,.26+rev*.22);const u=puffs[puffs.length-1],z=Math.sign(e)*rev*(1+Math.random()*2.2);u.y=.42;u.vy+=rev*1.1;u.vx+=cs*z-sn*(.4+rev*1.2);u.vz+=-sn*z-cs*(.4+rev*1.2);u.gr*=1+rev*.4}}
    /* κάμερα */
    const sl=Math.atan2(s.lat,Math.max(2,s.vF)),th=s.h-clamp(sl,-.5,.5)*.5;camH+=wrapPi(th-camH)*Math.min(1,dt*(3.5+Math.abs(sl)*3));
    ck+=((gstate==="cd"||gstate==="ld"||gstate==="in")?1-ck:-ck)*Math.min(1,dt*2.2);const v=Math.max(0,s.vF),kk=clamp((drv.len||4.2)/4.2,.9,2.4),dist=(4.7+v*.03)*kk*(1+.9*ck),hgt=Math.max((2.2+v*.007)*(.75+.32*kk),(bb.y1||1.4)*1.6+.9)*(1+.6*ck),fx=Math.sin(camH),fz=Math.cos(camH);
    const ox=T.mtn?T.nrm[s.idx][0]:0,oz=T.mtn?T.nrm[s.idx][1]:0,jk=(T.dip||T.mtn)?1:.85,tgt=[s.x-fx*dist+ox*.9,hgt*(T.mtn?1.45:1-.14*clamp(v/s.vm,0,1))+(s.jy||0)*jk,s.z-fz*dist+oz*.9];if(s.fallT>0){const i=s.idx,o=T.mtn.out[i];tgt[0]=T.pts[i][0]+T.nrm[i][0]*o*(W+1)-fx*5;tgt[1]=T.mtn.H[i]+9;tgt[2]=T.pts[i][1]+T.nrm[i][1]*o*(W+1)-fz*5}else if(drv.wf)camP=null;drv.wf=s.fallT>0;if(!camP)camP=tgt.slice();const k=1-Math.exp(-dt*(8-clamp(v/10,0,3)));camP[0]+=(tgt[0]-camP[0])*k;camP[1]+=(tgt[1]-camP[1])*k;camP[2]+=(tgt[2]-camP[2])*k;
    shk=Math.max(0,shk-dt*2.2);const am=(clamp(v/s.vm,0,1)*.012+(s.off?clamp(v/15,0,1)*.045:0)+shk*.18),tt=performance.now()*.001;
    cam.e=[camP[0]+(Math.sin(tt*37)*am),camP[1]+Math.sin(tt*43)*am,camP[2]+Math.sin(tt*31)*am];
    cam.t=[s.x+Math.sin(camH)*8+ox*.1,.6+(s.jy||0)*jk-(T.mtn?.7:0),s.z+Math.cos(camH)*8+oz*.1];
    if(camMode===2){const L=drv.len||4.2,hx=Math.sin(s.h),hz=Math.cos(s.h);cam.e=[s.x+hx*L*.1+Math.sin(tt*37)*am,(1.05*(.7+.3*kk))+(s.jy||0)+Math.sin(tt*43)*am,s.z+hz*L*.1+Math.sin(tt*31)*am];cam.t=[s.x+hx*30,.85+((T.dip||T.mtn)?(s.jy||0):0),s.z+hz*30]}
    if(s.fallT>0){cam.e=camP.slice();cam.t=[s.x,s.fy+.6,s.z];cam.up=[0,1,0]}
    {let dh=wrapPi(s.h-(drv.ph==null?s.h:drv.ph));drv.ph=s.h;const yr=dt>0?clamp(dh/dt,-2,2):0;drv.roll=(drv.roll||0)+(clamp(yr*.055,-.075,.075)*clamp(v/s.vm*1.6,0,1)-(drv.roll||0))*Math.min(1,dt*5);const ro=camMode===2?drv.roll*.5:drv.roll;cam.up=[Math.cos(s.h)*ro,1,-Math.sin(s.h)*ro]}
    const tf=.8+.3*clamp(v/s.vm,0,1)+(s.boost?.16:0)+.12*ck;cam.fov+=(tf-cam.fov)*Math.min(1,dt*3);
    /* v367: πανοραμική σαν drone: ξεκινά από το αμάξι και ανεβαίνει ώσπου να φανεί όλη η πίστα */
    if(gstate==="in"&&!STG&&!BRK){const V=droneV||(droneV=droneFit()),now=performance.now(),tt=(now-(flyT||(flyT=now)))/1000,u=clamp((tt-.7)/6.5,0,1),ease=x=>x*x*x*(x*(x*6-15)+10),k=ease(u),ky=ease(Math.pow(u,.75)),
        az=V.az+.1*Math.sin(Math.max(0,tt-7.2)*.16),E=[V.t[0]-Math.sin(az)*V.D*V.ce,V.t[1]+V.D*V.se,V.t[2]-Math.cos(az)*V.D*V.ce];
      cam.e=[cam.e[0]+(E[0]-cam.e[0])*k,cam.e[1]+(E[1]-cam.e[1])*ky,cam.e[2]+(E[2]-cam.e[2])*k];cam.t=[0,1,2].map(q=>cam.t[q]+(V.t[q]-cam.t[q])*k);cam.up=[0,1,0];cam.fov+=(.62-cam.fov)*k;cam.far=700+V.D*3*k;cam.fogK=1+(V.fogK-1)*ky;cam.near=Math.max(.5,(cam.e[1]-V.top)*.5)}
    else{cam.far=0;cam.fogK=1;cam.near=0}
    /* σημάδια λάστιχων, καπνός */
    addSkid();rsAcc+=dt;if(rsAcc>.25){rsAcc=0;rebuildSkid()}
    const sn=Math.sin(s.h),cs=Math.cos(s.h);
    if(s.skid&&!DIRT&&Math.random()<.7){const hz=Math.max(.7,bb.z1*.82);[-1,1].forEach(q=>spawnPuff(s.x+sn*bb.x0*.62+cs*hz*q,s.z+cs*bb.x0*.62-sn*hz*q,[.82,.82,.84],.42,.7))}
    if(s.off&&v>5&&Math.random()<.6)spawnPuff(s.x+sn*bb.x0*.6,s.z+cs*bb.x0*.6,[.48,.4,.26],.5,.8);
    if(s.boost){const hz=Math.max(.5,bb.z1*.5);[-1,1].forEach(q=>spawnPuff(s.x+sn*bb.x0+cs*hz*q*.6,s.z+cs*bb.x0-sn*hz*q*.6,[.35,.62,1],.8,.55))}
    if(running&&inp.gas>0&&v<4&&Math.random()<.4)spawnPuff(s.x+sn*bb.x0,s.z+cs*bb.x0,[.8,.8,.82],.3,.5);
    for(let i=puffs.length-1;i>=0;i--){const q=puffs[i];q.life+=dt;if(q.life>q.max){puffs.splice(i,1);continue}q.y+=q.vy*dt;q.x+=q.vx*dt;q.z+=q.vz*dt;q.r+=q.gr*dt;q.a=q.a0*(1-q.life/q.max)}
    /* σκόνη χωματόδρομου από τις πίσω ρόδες */
    if(DIRT&&v>3&&running&&!(s.air>0)){const hz=Math.max(.45,bb.z1*.72),f=clamp(v/s.vm,0,1);dAcc+=dt*(12+34*f+(s.skid?18:0));while(dAcc>=1){dAcc-=1;const q=Math.random()<.5?-1:1,d=Math.random()*.2;spawnPuff(s.x+sn*bb.x0*.95+cs*hz*q,s.z+cs*bb.x0*.95-sn*hz*q,(T.env|0)===0?[.5+d*.3,.38+d*.25,.24+d*.2]:[.74+d*.3,.55+d*.3,.33+d*.25],(T.env|0)===0?.28+.2*f:.42+.3*f,.55+.3*f);const u=puffs[puffs.length-1];u.vx=s.vx*.55+(Math.random()-.5)*2.4;u.vz=s.vz*.55+(Math.random()-.5)*2.4;u.vy=.5+Math.random()*1.1+f*.6;u.gr=2.4+Math.random()*2;u.max=.8+Math.random()*.7}}
    /* φάντασμα */
    if(drv.ghost&&best&&best.rec&&best.rec.length&&running&&s.started){const f=(s.t+(s._x?acc:0))/.05,i=Math.min(best.rec.length-1,Math.floor(f)),j=Math.min(best.rec.length-1,i+1),u=f-Math.floor(f),a=best.rec[i],b=best.rec[j];if(s.t>best.t+.5)drv.ghost=null;else{const gx=a[0]+(b[0]-a[0])*u,gz=a[1]+(b[1]-a[1])*u;let gy=0;if(T.mtn){let bd=1e18;const c=drv.gi||8;for(let d=-30;d<=30;d++){const q=clamp(c+d,0,N-1),m=(T.pts[q][0]-gx)**2+(T.pts[q][1]-gz)**2;if(m<bd){bd=m;drv.gi=q}}gy=T.hy(drv.gi)}drv.ghost={x:gx,y:gy,z:gz,h:a[2]+wrapPi(b[2]-a[2])*u}}}
    if(drv.rival&&stg){const X=RV.d0+RV.u*s.t,q=stg.q0+X/T.SP,i0=Math.floor(q),f=q-i0,A=T.pts[i0%N],B2=T.pts[(i0+1)%N],tn=T.tan[i0%N],nr=T.nrm[i0%N],rv=drv.rival;
      rv.x=A[0]+(B2[0]-A[0])*f+nr[0]*RV.lat;rv.z=A[1]+(B2[1]-A[1])*f+nr[1]*RV.lat;rv.h=Math.atan2(tn[0],tn[1]);rv.u=(s.started&&!stg.done&&!stg.ph.startsWith("w")?RV.u:0);rv.dt+=dt}
    /* HUD */
    $("rv-t").textContent=fmt(s.t);$("rv-warn").classList.toggle("on",s.off&&running);
    $("rv-vg").style.opacity=clamp((v/s.vm-.59)/.41,0,1)*.8;$("rv-sl").style.opacity=clamp((v/s.vm-.61)/.36,0,1)*.7+(s.boost?.3:0);$("rv-mb").classList.toggle("on",!!s.boost);
    $("rv-pr").firstElementChild.style.width=Math.round(clamp(s.prog/N,0,1)*100)+"%";
    $("rv-nbw").classList.toggle("on",!!s.boost);$("rv-nbw").firstElementChild.style.width=Math.round(s.nitro*100)+"%";$("rv-nb").style.setProperty("--p",Math.round(s.nitro*100));$("rv-dr").textContent=s.skid?"DRIFT "+Math.round(s.driftD)+" m":"";$("rv-tl").style.display=fvOn?"block":"none";
    $("rv-tl").textContent="u "+Math.abs(s.vF).toFixed(0)+" m/s · α "+s.aL.toFixed(1)+" m/s² · x "+(Math.max(0,s.prog)*T.SP).toFixed(0)+" m";
    drawDial();
    trStep(Math.min(dt,.05));drv.wet=wx==="r"?1:(oilOn?.8:(T.env===2?.35:0));drawMap();if(fvOn)drawVec();if(wx==="r")drawRain(dt);else if(T.env===1||T.env===2){if(!rn.classList.contains("on"))rn.className="on";drawFx(dt)}
    sound();
  };

  /* φόρτωση κόσμου και οχήματος */
  const go=()=>{
    try{parts=buildWorld(T,G3)}catch(e){$("rv-lt").textContent="Σφάλμα φόρτωσης πίστας";console.error(e);return}
    drv.parts=parts;try{trInit()}catch(e){console.error(e)}Object.assign(s,newState(T,cpNow()));{let w0="d";try{w0=localStorage.getItem("pim_ride_wx")||"d"}catch(_){}if(!wxOK(w0))w0="d";setWx(w0)}
    const sel=opts.sel||{t:"rally",a:[]};
    const mnt=()=>{try{mount=G3.mount($("rv-h"),sel,opts.color||"#d8323a",opts.num||"7",{co:opts.co||null,dr:opts.dr||null,drive:drv,still:1,onReady:b=>{if(b){bb=b;drv.len=b.x1-b.x0}$("rv-ld").classList.remove("on");intro()}});
      if(!mount){$("rv-lt").textContent="Η συσκευή δεν υποστηρίζει WebGL";return}
      if(G3.GLBT[sel.t]==null){$("rv-ld").classList.remove("on");intro()}}catch(e){$("rv-lt").textContent="Σφάλμα: "+e;console.error(e)}};
    if(STG&&STG.k===3&&!D2&&window.ARC){arcM=window.ARC.make(G3);drv.rival={x:0,z:0,h:0,u:0,dt:0};drv.extra=()=>{if(!drv.rival)return[];const d=drv.rival.dt;drv.rival.dt=0;return arcM.items(drv.rival,d)}}
    mnt();if(drv.len)bb={x0:-drv.len/2,x1:drv.len/2,z1:.95*Math.max(.9,drv.len/4.2)};
    };
  G={close,state:s,inp,drv,T,setAuto:v=>{auto=v},finish};
  const need=[];if(!window.NAT)need.push("nat.js?v=203");{const e=T.env|0;if(!aniGet(ANISP[e][0]))need.push("ani"+e+".js?v=1")}if((T.env|0)===1&&!aniGet("snake"))need.push("anisn.js?v=1");if((T.env|0)>=3&&!(window.ANI&&window.ANI.P))need.push("peds.js?v=2");if((T.env|0)===3&&!T.brake&&!opts.stage&&!window.CIT)need.push("bld.js?v=1");if((T.env|0)===2&&!T.brake&&!opts.stage&&!window.HOL)need.push("hol.js?v=1");if((T.env|0)===0&&!T.brake&&!opts.stage&&!window.SEA)need.push("sea.js?v=1");if(STG&&STG.k===3&&!window.ARC)need.push("arc.js?v=204");
  const ld=i=>{if(i>=need.length){setTimeout(go,30);return}const sc=document.createElement("script");sc.src=need[i];sc.onload=()=>{sc.onload=sc.onerror=null;ld(i+1)};sc.onerror=()=>{sc.onload=sc.onerror=null;if(/nat|ani|peds|bld|hol|sea/.test(need[i])||(/arc/.test(need[i])&&!STG))ld(i+1);else $("rv-lt").textContent="Δεν φορτώθηκε το άρμα. Έλεγξε τη σύνδεσή σου."};document.head.appendChild(sc)};ld(0);
  return G;
}
window.RIDE={start,fmt,get cur(){return G}};
})();
