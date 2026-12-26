// Pedal motion, shoe rotation and both limb chains share a single crank.
function atlasPose(kind,p,o={}){
 const a=-2*pi*p,hub=V(-.185,.787,0);
 const H=V(-.79+.016*cos(2*a+.37),2.425+.012*sin(2*a),0),
 angle=.623+.022*sin(2*a)-.025*(o.drive||0),D=H.clone().add(V(1.29*sin(angle),1.29*cos(angle),0)),
 headDir=V(.494,.869,0),hands={},elbows={},legs={};
 function solve(a,b,l,r,bend){
   const d=b.clone().sub(a),m=d.length();d.normalize();
   if(m>l+r+.001)throw Error('Unreachable joint '+m);
   bend.addScaledVector(d,-bend.dot(d)).normalize();
   const u=(l*l-r*r+m*m)/(2*m);
   return a.clone().addScaledVector(d,u).addScaledVector(bend,Math.sqrt(Math.max(0,l*l-u*u)))
 }
 for(const s of [-1,1]){
   const pedal=hub.clone().add(V(.42*s*cos(a),.42*s*sin(a),0));
   const pitch=-.144+.118*sin(a)*s+.064*cos(a)*s;
   const A=pedal.clone().add(V(-.189,.251,0).applyAxisAngle(V(0,0,1),pitch));
   const K=solve(H,A,1,1,V(1,.35,0));
   const u=.5+.5*s*cos(a-.1);
   legs[s]={s,A,K,pedal,pitch,u,load:.21+.79*ease(.5+.5*s*cos(a+.18))};
 }
 function arm(sh,s){
    const hand=V(1.055,2.72,.476*s);
    const elbow=solve(sh,hand,.755,.715,V(-.67,-1,.37*s));
    hands[s]=hand;elbows[s]=elbow;return {hand,elbow}
 }
 function palm(h,s){
    if(s===1)secondSide(H,D,legs[-1],D.clone().addScaledVector(headDir,.592),{elbow:elbows[-1],hand:hands[-1]});
    coverGrip(h,s,false)
 }
 const footQuat=s=>new T.Quaternion().setFromAxisAngle(V(0,0,1),legs[s].pitch);
 return {H,D,K:legs[1].K,A:legs[1].A,headDir,headAngle:-.31,arm,palm,footAngle:0,footQuat,legs,farLeg:legs[-1],equipment(){gymParts.cycle(a)}}
}

// The superficial bellies converge on the patella. The fourth head lies
// underneath the rectus femoris. Colours identify the tested side only.
function atlasMuscle({b,k,add,weight}){
 const st=atlasConfig.current,leg=st.pose.legs[st.far?-1:1];
 if(!leg.load)return;
 const axis=k.clone().sub(b).normalize(),up=V(-axis.y,axis.x,0).normalize(),side=axis.clone().cross(up).normalize();
 weight(leg.load);
 for(const [theta,along,len,width,splay,projection] of [
   [0,.481,.355,.090,-.013,.112],
   [1.0,.515,.347,.112,-.092,.116],
   [-.962,.638,.247,.094,.119,.103],
   [0,.544,.306,.098,0,.042]
 ]){
   const dir=up.clone().multiplyScalar(cos(theta)).addScaledVector(side,sin(theta));
   const m=leg.u;
   const pt=b.clone().lerp(k,along+.027*(1-m)).addScaledVector(dir,projection);
   add(pt,axis.clone().addScaledVector(side,splay),dir,len+.036*(1-m),
       width+.007*m,.081+.01*m,.89+.11*m,theta*.19,theta===0?.11:.4)
 }
}

const atlasConfig={current:null};
function atlasScene(kind,p,o={}){
 const {angle=.27,tilt=.12,cyan=false,span=4.66}=o;
 selectMale('kinetic');muscleStyle='xray'; xrayOpacity=o.opacity??.88;window.audit=[];
 hideEquipment=true;
 const pose=atlasPose(kind,p,o);
 atlasConfig.current={kind,p,pose,o};
 body(false,0,5,p*2,pose.arm,pose);
 pose.equipment();
 hideEquipment=false;
 for(let i=j;i<pool.length;i++)pool[i].visible=false;
 const aim=V(.08,2.122,0);
 C.position.copy(aim).add(V(sin(angle)*14,14*tilt,cos(angle)*14));
 C.zoom=6/span;C.updateProjectionMatrix();C.lookAt(aim);C.updateMatrixWorld();R.render(S,C);
 const v=f=>{const pt=f.clone().project(C);return [pt.x*.5,-pt.y*.5]};
 const result={head:v(pose.D.clone().addScaledVector(pose.headDir,.592)),hud:v(V(1.04,2.88,0)),wheel:v(V(.988,.956,.198)),floor:v(V(.08,0,0)),knee:v(pose.K.clone().setZ(.287)),hub:v(V(-.185,.787,.24))};
 atlasConfig.current=null;
 return {surface:R.domElement,result}
}
