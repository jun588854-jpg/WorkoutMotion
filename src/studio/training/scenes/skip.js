// Physically grounded alternating gait. A cycle has two steps or two step-hops.
// Applied time scaling multiplies belt and limb velocities together.
function atlasPose(kind,p,o){
 const skip=!o.blue, stride=skip?7.52:4.72, sole=gaitFeet();
 const L1=Math.sqrt(1-(hipSpan()-.287)**2), L2=Math.sqrt(1-.061**2);
 const V2=(x,y)=>V(x,y,0), win=(x,a,b)=>ease((x-a)/(b-a));
 const blend=(x0,x1,d0,d1,r,t)=>mix(x0,x1,t*t*(3-2*t))+r*t*(1-t)*((1-t)*d0-t*d1);
 function keys(u,arr){
  let i=0;while(i<arr.length-2&&u>arr[i+1][0])i++;
  const a=arr[i],b=arr[i+1],r=b[0]-a[0],t=cl((u-a[0])/r);
  return a[1].map((x,j)=>blend(x,b[1][j],a[2][j],b[2][j],r,t))
 }
 const pos=x=>((x%1)+1)%1;
 const u2=pos(p*2)*.5;
 const py=skip
   ?keys(u2,[[0,[2.057],[-1.21]],[.081,[1.971],[0]],[.17,[2.158],[2.45]],[.26,[2.272],[0]],[.35,[2.158],[-2.45]],[.45,[2.066],[.11]],[.5,[2.057],[-1.21]]])[0]
   :keys(u2,[[0,[2.079],[-1.63]],[.151,[1.935],[0]],[.321,[2.079],[1.31]],[.41,[2.136],[0]],[.5,[2.079],[-1.63]]])[0];
 const H=V2(0,py);
 function target(u) {
   let x=0,y=0,ang=0,roll=0;
   if(skip) {
     if(u<=.17){x=.569-stride*u;ang=-.031-.94*win(u,.081,.17)}
     else if(u<=.35){
       let v=(u-.17)/.18;
       x=blend(.569-stride*.17,.31,-stride,-stride,.18,v);
       ang=mix(-.971,-.385,ease(v));y=.207*(4*v*(1-v));
     }else if(u<=.54){x=.31-stride*(u-.35);ang=-.385*(1-win(u,.35,.417))-.925*win(u,.438,.54)}
     else {
       [x,y,ang]=keys(u,[
        [.54,[.31-stride*.19,0,-.925],[-stride,1.8,0]],
        [.642,[-1.49,.39,-1.34],[2.6,4.0,0]],
        [.736,[-.638,.719,-.92],[12.9,2.1,6.6]],
        [.81,[.39,.776,-.39],[12.2,-.7,5.2]],
        [.939,[.88,.229,.118],[0,-5.2,-.9]],
        [1,[.569,0,-.031],[-stride,-2.23,0]]
       ])
     }
   } else {
     if(u<=.321){x=.612-stride*u;ang=.081*(1-win(u,0,.09))-.989*win(u,.154,.321)}
     else{
       [x,y,ang]=keys(u,[
        [.321,[.612-stride*.321,0,-.989],[-stride,1.35,0]],
        [.459,[-1.32,.381,-1.284],[0,3.23,0]],
        [.566,[-1.0,.683,-1.16],[5.77,1.57,2.9]],
        [.717,[.152,.702,-.564],[7.9,-1.6,4.9]],
        [.902,[.939,.267,.103],[0,-3.04,.21]],
        [1,[.612,0,.081],[-stride,-1.13,0]]
       ])
     }
   }
   const [bottom,dx]=sole(ang);
   return {x:x+dx,y:bottom+Math.max(0,y),ang};
 }
 const aR=target(p),aL=target(pos(p+.5));
 for(const a of [aR,aL]){
   let cap=a.y+Math.sqrt(Math.max(0,(L1+L2-.014)**2-a.x**2));
   H.y=.5*(H.y+cap-Math.hypot(H.y-cap,.019));
 }
 function leg(a,z){
   const A=V2(a.x,a.y),delta=A.clone().sub(H),r=delta.length(),along=(L1*L1+r*r-L2*L2)/(2*r);
   const K=H.clone().addScaledVector(delta,along/r).addScaledVector(V2(-delta.y,delta.x),Math.sqrt(Math.max(0,L1*L1-along*along))/r);
   const toe=A.clone().add(V(.502,-.155,0).applyAxisAngle(V(0,0,1),a.ang)).setZ(.348*z);
   return {A,K,toe,footAngle:a.ang}
 }
 const near=leg(aR,1),left=leg(aL,-1);
 const t=p*2,cycle=cos(pi*t+(skip?.99:1.10)),yaw=-cycle*.206,spin=cycle*.073;
 const lean=(skip?.057:.151)+.018*cos(pi*2*t+.43);
 const D=H.clone().add(V2(sin(lean)*1.29,cos(lean)*1.29));
 const headAngle=.04+.021*sin(pi*2*t);
 const headDir=V(.155,1,0).normalize(),head=D.clone().addScaledVector(headDir,.592);
 const hands={},shoulders={},pelvis={},marks={H,D,head,k:near.K.clone().setZ(.287),a:near.A.clone().setZ(.348),toe:near.toe,farToe:left.toe,
   farK:left.K.clone().setZ(-.287),farA:left.A.clone().setZ(-.348),quad:H.clone().lerp(near.K,.48).setZ(.327),chest:H.clone().lerp(D,.77)};
 const up=V(0,1,0);
 for(const s of [1,-1]){
   shoulders[s]=D.clone().add(V(0,0,shoulderSpan()*s).applyAxisAngle(up,yaw));
   pelvis[s]=H.clone().add(V(0,0,s*hipSpan()).applyAxisAngle(up,spin));
   marks[s>0?'rightHip':'leftHip']=pelvis[s];
   marks[s>0?'rightD':'leftD']=shoulders[s];
 }
 function arm(d,s){
   d.copy(shoulders[s]);
   const swing=s*cycle;
   const a=-.224-(skip?.756:.715)*swing,b=1.382-.799*swing;
   const elbow=d.clone().add(V(sin(a),-cos(a),s*.115).setLength(.755));
   const hand=elbow.clone().add(V(sin(b),-cos(b),s*(-.147+.153*swing)).setLength(.715));
   marks[s>0?'el':'farEl']=elbow;
   marks[s>0?'wrist':'farWrist']=hand;
   return hands[s]={elbow,hand}
 }
 function palm(hand,s,el){
   if(s>0)secondSide(H,D,left,head,hands[-1]);
   const first=j;restingHand(hand,s);
   const dir=hand.clone().sub(el).normalize();
   const orient=new T.Quaternion().setFromUnitVectors(V(0,-1,0),dir);
   for(let i=first;i<j;i++){pool[i].position.sub(hand).applyQuaternion(orient).add(hand);pool[i].quaternion.premultiply(orient)}
 }
 const footQuat=s=>new T.Quaternion().setFromAxisAngle(V(0,0,1),s>0?near.footAngle:left.footAngle);
 return {...near,farLeg:left,H,D,arm,palm,headDir,headAngle,marks,lean,shoulders,pelvis,footQuat}
}
