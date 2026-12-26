function atlasPose(kind,p,o){
 // One stride in two foot contacts. Time is slowed for the paired replay.
 const t=p*2,heel=-.092,roll=.98,leave=.439;
 const run=4.2,front=.525;
 const step=x=>run*x;
 const sole=gaitFeet(),upper=Math.sqrt(1-(hipSpan()-.287)**2),lower=Math.sqrt(1-.061**2);
 const smoothMin=(v,w)=>.5*(w+v-Math.sqrt((v-w)**2+.00048));
 const sw=(x,a,b)=>ease((x-a)/(b-a));
 function plant(u){
   const footAngle=heel*(1-sw(u,0,.166))-roll*sw(u,leave-.237,leave);
   const [y,dx]=sole(footAngle);
   return {x:front-step(u)+dx,y,footAngle};
 }
 // Height follows the supporting leg. A smooth cap avoids a knee snap
 // through midstance and the subsequent transition into flight.
 function pelvisHeight(v){
   v=(v+2)%1;
   let y=2.01+.145*sin(pi*(v-.218))**2;
   for(let s of [v-1,v,v+1]){
     if(s>leave+.1||s<-.15)continue;
     const sh=plant(Math.max(s,-.006)),cap=sh.y+Math.sqrt(Math.max(.01,(upper+lower-.007)**2-sh.x**2));
     y=mix(y,smoothMin(y,cap),sw(s,-.15,0)*(1-sw(s,leave,leave+.1)))
   }
   return y
 }
 const H=V(0,pelvisHeight(t),0);
 function angles(phase,u=pelvisHeight(phase)){
   const q=plant(phase),dy=u-q.y,dist=Math.hypot(q.x,dy),tilt=Math.atan2(q.x,dy);
   const cosine=(upper**2+dist**2-lower**2)/(2*upper*dist),a=tilt+Math.acos(cl(cosine));
   return [a,Math.atan2(q.x-upper*sin(a),dy-upper*cos(a)),q.footAngle]
 }
 // Keys: local step time, thigh angle and lower-leg angle from the
 // downward vertical, then shoe pitch. Flexion precedes extension.
 function swing(u,near){
   const a=angles(leave),b=angles(0),aa=angles(leave-.001),bb=angles(.001);
   const path=[
     [.647,-.269,-1.712,-1.24],[.846,.174,-2.107,-1.39],
     [1.07,.917,-1.738,-1.15],[1.34,1.352,-1.028,-.57],
     [1.55,1.265,-.375,-.206],[1.76,1.043,.096,.017],[1.902,.753,.168,-.048]
    ];
   const keys=[[leave-.001,...aa],[leave,...a],...path,[2,...b],[2.001,...bb]];
   let i=1;while(i<keys.length-3&&keys[i+1][0]<u)i++;
   const dt=keys[i+1][0]-keys[i][0],s=cl((u-keys[i][0])/dt);
   function derivative(k,c){
     const slope=g=>(keys[g+1][c]-keys[g][c])/(keys[g+1][0]-keys[g][0]);
     const l=slope(k-1),r=slope(k);
     return k===1?l:k===keys.length-2?r:l*r>0?2*l*r/(l+r):0
   }
   return [1,2,3].map(c=>mix(keys[i][c],keys[i+1][c],s*s*(3-2*s))+
      dt*s*(1-s)*((1-s)*derivative(i,c)-s*derivative(i+1,c)))
 }
 function leg(phase,near){
   const [a,b,footAngle]=phase<=leave?angles(phase,H.y):swing(phase,near);
   const K=H.clone().add(V(upper*sin(a),-upper*cos(a),0));
   const A=K.clone().add(V(lower*sin(b),-lower*cos(b),0));
   let clearance=A.y-sole(footAngle)[0];
   const rise=.046*sw(phase,leave,leave+.192)*(1-sw(phase,1.86,2));
   if(clearance<rise&&phase>leave){
      // Inverse kinematics preserve a small toe-off clearance.
      A.y+=rise-clearance;clearance=rise;
      const delta=A.clone().sub(H),d=delta.length(),along=(upper**2+d*d-lower**2)/(2*d);
      K.copy(H).addScaledVector(delta,along/d).addScaledVector(V(-delta.y,delta.x,0),Math.sqrt(Math.max(0,upper**2-along**2))/d)
   }
   const toe=A.clone().add(V(.487,-.16,0).applyAxisAngle(V(0,0,1),footAngle)).setZ(near?.348:-.348);
   return {K,A,phase,footAngle,toe,clearance,a,b};
 }
 const near=leg(t%2,true),left=leg((t+1)%2,false);
 const cycle=cos(pi*t+1.597);
 const yaw=-cycle*.255;
 const spin=cycle*.099;
 const lean=.211+.019*cos(pi*2*t+.43);
 const D=H.clone().add(V(sin(lean)*1.29,cos(lean)*1.29,0));
 const headAngle=.05+.021*sin(pi*2*t);
 const headDir=V(.188,1,0).normalize(),head=D.clone().addScaledVector(headDir,.592);
 const hands={},shoulders={},pelvis={},marks={H,D,head,k:near.K.clone().setZ(.287),a:near.A.clone().setZ(.348),toe:near.toe,farToe:left.toe,
   farK:left.K.clone().setZ(-.287),farA:left.A.clone().setZ(-.348),quad:H.clone().lerp(near.K,.48).setZ(.327),chest:H.clone().lerp(D,.77)};
 const up=V(0,1,0);
 const rot=(x,y,z)=>V(x,y,z).applyAxisAngle(up,yaw);
 for(const s of [1,-1]){
   shoulders[s]=D.clone().add(rot(0,0,shoulderSpan()*s));
   pelvis[s]=H.clone().add(V(0,0,s*hipSpan()).applyAxisAngle(up,spin));
   marks[s>0?'rightHip':'leftHip']=pelvis[s];
   marks[s>0?'rightD':'leftD']=shoulders[s];
 }
 // A level stance for the magnified side view and the weighing shot.
 if(o.stand){
   H.set(0,sole(0)[0]+Math.sqrt(upper*upper-.053*.053)+Math.sqrt(lower*lower-.053*.053),0);
   const br=.014*sin(t*pi);
   D.copy(H).add(V(.052+br,1.29,0));
   head.copy(D).addScaledVector(headDir,.592);
   for(const side of [1,-1]){
     const L=side>0?near:left;
     L.K.set(.053,H.y-Math.sqrt(upper*upper-.053*.053),0);
     L.A.set(0,sole(0)[0],0);L.footAngle=0;
     shoulders[side].copy(D).add(V(0,0,shoulderSpan()*side));
     pelvis[side].copy(H).add(V(0,0,side*hipSpan()));
     marks[side>0?'k':'farK'].copy(L.K).setZ(.287*side);
     marks[side>0?'a':'farA'].copy(L.A).setZ(.348*side);
   }
   marks.chest.copy(H).lerp(D,.77)
 }
 function arm(d,s){
   d.copy(shoulders[s]);
   let elbow,hand;
   const swing=s*cos(pi*t+1.54);
   const a=-.317-1.038*swing,b=1.513-1.018*swing;
   elbow=d.clone().add(V(sin(a),-cos(a),s*.081).setLength(.755));
   hand=elbow.clone().add(V(sin(b),-cos(b),s*(-.145+.148*swing)).setLength(.715));
   if(o.stand){
     if(o.stand==='scale'){
       elbow=d.clone().add(V(-.115,-.748,s*(.13+.014*sin(2*pi*p))).setLength(.755));
       hand=elbow.clone().add(V(.23,-.678,s*.038).setLength(.715))
     }else{
       elbow=d.clone().add(V(.471,-.59,s*.053).setLength(.755));
       hand=elbow.clone().add(V(.196,.582,-s*.271).setLength(.715))
     }
   }
   if(s>0){marks.d=d;marks.el=elbow;marks.hand=hand}
   marks[s>0?'el':'farEl']=elbow;
   marks[s>0?'wrist':'farWrist']=hand;
   return hands[s]={elbow,hand}
 }
 function palm(hand,s,el){
   if(s>0)secondSide(H,D,left,head,hands[-1]);
   const first=j;restingHand(hand,s);
   let dir=hand.clone().sub(el).normalize();
   const orient=new T.Quaternion().setFromUnitVectors(V(0,-1,0),dir);
   for(let i=first;i<j;i++){pool[i].position.sub(hand).applyQuaternion(orient).add(hand);pool[i].quaternion.premultiply(orient)}
 }
 const footQuat=s=>new T.Quaternion().setFromAxisAngle(V(0,0,1),s>0?near.footAngle:left.footAngle);
 return {...near,farLeg:left,H,D,arm,palm,headDir,headAngle,marks,lean,shoulders,pelvis,footQuat}
}

function atlasMuscle({H,D,b,k,up,rear,anatomy,add,weight}){
 const outside=V(0,0,1),bend=anatomy.hipBend;
 const {o,far,markers}=atlasConfig.current;
 // The deep and middle abductors occupy the outer ilium above the trochanter.
 // Their depth, anterior offset, fiber convergence and superior reach differ.
 if(o.layer==='min'||o.layer==='med'){
   if(far)return;
   const m=o.layer==='med',spine=D.clone().sub(H).normalize();
   const origin=H.clone().addScaledVector(spine,m?.401:.257).add(V(m?-.076:.006,0,m?.182:.146));
   const trochanter=b.clone().lerp(k,.086).add(V(m?-.061:-.007,0,m?.128:.101));
   const axis=origin.clone().sub(trochanter);
   const face=V(-.235,0,1).normalize();
   const middle=trochanter.clone().lerp(origin,.5);
   markers.glute=middle.clone().addScaledVector(face,.056);
   // Approximate volume ratio for the schematic only. No individual scan is depicted.
   const sc=o.blue?Math.cbrt(m?405/434:170/192):1.;
   add(middle,axis,face,axis.length()*.52*sc,(m?.248:.173)*sc,(m?.092:.067)*sc,.78,.03,m?2.:3.,'glute');
   return
 }
 const p=b.clone().addScaledVector(rear,.112).addScaledVector(up,-.009);
 const axis=up.clone().multiplyScalar(1.06).addScaledVector(rear,.59).addScaledVector(outside,-.31);
 const face=rear.clone().multiplyScalar(.7317).addScaledVector(outside,.6816);
 if(!atlasConfig.current.far)atlasConfig.current.markers.glute=p.clone().addScaledVector(face,.153);
 if(atlasConfig.current.far)weight(.37);
 add(p,axis,face,.304+.056*bend,.233,.209-.016*bend,.713-.18*bend,-.51,.87,'glute')
}
