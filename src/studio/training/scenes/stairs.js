// Right and left half surfaces share the same pelvis and spinal axis.
let walkOtherHalf;
const walkingHalfShaders=new WeakMap();
function walkHalf(mesh,side){
 const m=mesh.material;
 if(!walkingHalfShaders.has(m)){
   const shader=new T.ShaderMaterial({uniforms:m.uniforms,vertexShader:m.vertexShader,
     fragmentShader:m.fragmentShader.replace('void main(){','void main(){if(worldPoint.z'+(side>0?'<':'>=')+'0.) discard;')});
   walkingHalfShaders.set(m,shader);
 }
 mesh.material=walkingHalfShaders.get(m);
}
function drawStairBox(x,y,z,w,h,d,k,ang=0){
 const q=obj(pad,V(x,y,z),w,h,d,graphite+k);q.rotation.z=ang;return q
}
function atlasPose(kind,p,o={}){
 const ascent=kind==='up',walking=ascent||kind==='down',sdir=ascent?1:-1;
 const smooth=x=>.5-.5*cos(pi*cl(x)), hold=kind==='test';
 // A two-step cycle in a translating camera. Each shoe rolls on its toe
 // before lift-off; the swing foot clears the nose before planting.
 const run=.892,rise=.394*sdir,t=2*p,u=t%1;
 const scaleP=1.12, points=studioBody.foot.attributes.position;
 function shoeHeight(a) {
   let h=0;for(let i=0;i<points.count;i++)
     h=Math.max(h,cos(a)*(.21665-points.getY(i))-sin(a)*scaleP*points.getX(i));
   return h
 }
 const dx=-run*t+(ascent?.433:.305),dy=-rise*t;
 function leg(phase){
   const base=t-phase, lift=smooth((phase-.88)/.347)*(1-smooth((phase-1.3)/.412));
   const footAngle=-lift*(ascent?.63:.39) + (ascent?.068:-.067)*sin(pi*cl((phase-1.56)/.44));
   const swing=cl((phase-1.145)/.855);
   const roll=-footAngle*(.21665+4*shoeHeight(footAngle*.5)+shoeHeight(footAngle))/6;
   const x=dx+base*run+2*run*smooth((phase-1.195)/.78)+roll;
   const z=ascent?(.54*smooth((phase-1.053)/.225)+.46*smooth((phase-1.30)/.355)):smooth((phase-1.639)/.361);
   const y=dy+base*rise+2*rise*z+shoeHeight(footAngle)+.18*sin(pi*swing)**2;
   const A=V(x,y,0);
   return {A,phase,footAngle}
 }
 const near=leg(t%2),left=leg((t+1)%2);
 const H=V(0,(ascent?1.838:2.10)+(ascent?.071:.053)*sin(pi*u)**2,0);
 for(const {A} of [near,left]){
   const limit=A.y+Math.sqrt(Math.max(0,1.988**2-A.x*A.x));
   H.y=.5*(H.y+limit-Math.sqrt((H.y-limit)**2+.0013))
 }
 for(const part of [near,left]){
   const delta=part.A.clone().sub(H),d=delta.length();
   const along=(1-.079*.079-1+.061*.061+d*d)/(2*d);
   const offset=Math.sqrt(Math.max(0,1-.079*.079-along*along));
   part.K=H.clone().addScaledVector(delta,along/d).addScaledVector(V(-delta.y,delta.x,0),offset/d);
 }
 const lean=(ascent?.236:.072)+.033*cos(2*pi*t+.2),D=H.clone().add(V(sin(lean)*1.29,cos(lean)*1.29,0));
 const armAt={};
 function arm(d,s){
   const swing=cos(pi*t-.19)*s;
   const upper=-.244-.345*swing,lower=.611-.424*swing;
   const elbow=d.clone().add(V(sin(upper),-cos(upper),.165*s).setLength(.755));
   const hand=elbow.clone().add(V(sin(lower),-cos(lower),.055*s).setLength(.715));
   return armAt[s]={elbow,hand}
 }
 function palm(hand,s,el){
   if(s>0){
     const moving=pool[j-1];
     if(moving?.geometry.userData.continuousBody){
       const cur=atlasConfig.current;
       const part=armAt[-1],mirror=v=>v.clone().setZ(-v.z);
       try{
         atlasConfig.current={...cur,far:true};
         walkOtherHalf??=createContinuousBody();
         walkOtherHalf({H,D,K:left.K,A:left.A,b:H.clone().setZ(hipSpan()),
           k:left.K.clone().setZ(.287),a:left.A.clone().setZ(.348),d:D.clone().setZ(shoulderSpan()),
           el:mirror(part.elbow),hand:mirror(part.hand),head:D.clone().add(V(.05,.59,0))},5);
         walkHalf(moving,1);walkHalf(pool[j-1],-1)
       }finally{atlasConfig.current=cur}
     }
   }
   const first=j;restingHand(hand,s);
   const rot=new T.Quaternion().setFromAxisAngle(V(0,0,1),Math.atan2(hand.x-el.x,el.y-hand.y)-.068);
   for(let i=first;i<j;i++){pool[i].position.sub(hand).applyQuaternion(rot).add(hand);pool[i].quaternion.premultiply(rot)}
 }
 function equipment(){
   for(let i=-4;i<8;i++){
     let x=dx+i*run+.172,y=dy+i*rise;
     if(Math.abs(x)>4.48)continue;
     drawStairBox(x,y-.066,0,run,.129,1.757,0);
     drawStairBox(x-run*.432*sdir,y-.048,.003,.085,.082,1.787,ascent?2:1);
     drawStairBox(x,y-.131,.88,run,.018,.018,3);
     drawStairBox(x,y-.337,-.414,run*1.1,.153,.116,3,Math.atan2(rise,run));
     drawStairBox(x,y-.337,.414,run*1.1,.153,.116,3,Math.atan2(rise,run));
     if(!o.rail)continue;
     drawStairBox(x,y+.948,-.846,.044,1.93,.044,0);
     drawStairBox(x,y+1.91,-.846,run*1.13,.085,.094,1,Math.atan2(rise,run));
   }
 }
 return {...near,left,H,D,arm,palm,equipment,headDir:V(.078,.997,0),headAngle:ascent?-.145:-.256}
}

function atlasMuscle({H,D,b,k,a,d,el,up,rear,anatomy,add,zone,band,weight}){
 const {kind,p,pose,o,far}=atlasConfig.current;
 const {thigh,kneeFront}=anatomy, side=thigh.clone().cross(kneeFront).normalize();
 const dir=t=>kneeFront.clone().multiplyScalar(Math.cos(t)).addScaledVector(side,Math.sin(t));
 const locate=(f,t=0,h=.139)=>b.clone().lerp(k,f).addScaledVector(dir(t),h);
 const phase=far?pose.left?.phase:pose.phase;
 const test=kind==='test',walk=phase!=null;
 const lit=walk?.118+.882*cl(Math.min((1.25-phase)/.43,(phase+.16)/.38)):test?(p*.85+.15):0;
 const flexion=1-Math.min(1,Math.max(0,anatomy.kneeBend));
 atlasConfig.current.markers={rf:locate(.47),quad:locate(.488,.9),d,k,b,a,H,D,calf:k.clone().lerp(a,.73),chest:H.clone().lerp(D,.849),spine:H.clone().lerp(D,.359)};
 if(!walk&&!test)return;
 for(const [len,along,theta,width,splay] of [[.368,.502,1.03,.115,-.1],[.273,.63,-.94,.084,.115],[.379,.464,.04,.086,0]]){
   weight(lit);
   add(locate(along+.032*(1-flexion),theta,.114),thigh.clone().addScaledVector(side,splay),dir(theta),
    len+.041*(1-flexion),width+.011*flexion,.084+.008*flexion,.65+.34*flexion,theta*.172,theta>.4?.36:.14);
 }
}

const atlasConfig={current:null};
function atlasScene(kind,p,o={}){
 const {x=540,y=960,scale=220,angle=.4,tilt=.045,center=kind==='pull'?[0,3.01]:kind==='push'?[0,1.1]:kind==='burpee'?[0,2.965]:[0,2.13],opacity=1,highlight="both"}=o;
 selectMale("kinetic");muscleStyle=opacity?"xray":"off";xrayOpacity=opacity;time=p*2;window.audit=[];
 let pose=null,ref,anchor; hideEquipment=kind!=='squat';
 pose=atlasPose(kind,p,o);
 atlasConfig.current={kind,p,pose,o};
 const z=kind==='squat'?1:5;
 if(pose){
   pose.headAngle??=.15-Math.atan2(pose.D.x-pose.H.x,pose.D.y-pose.H.y);
   pose.footAngle??=0;
   ref=body(false,0,z,time,pose.arm,pose);
   if(pose.equipment&&!o.clean)pose.equipment();
 }else ref=body(false,p,z,time);
 hideEquipment=false;
 for(let i=j;i<pool.length;i++)pool[i].visible=false;
 const aim=V(...center);
 C.position.copy(aim).add(V(sin(angle)*14,14*tilt,cos(angle)*14));
 C.zoom=6/(o.span||6);C.updateProjectionMatrix();C.lookAt(aim);C.updateMatrixWorld();R.render(S,C);
 const size=(o.span||6)*scale;
 c.drawImage(R.domElement,x-size/2,y-size/2,size,size);
 const project=v=>{let pt=v.clone().project(C);return [x+pt.x*size*.5,y-pt.y*size*.5]};
 const marks=atlasConfig.current.markers||{};if(pose){marks.head=pose.D.clone().addScaledVector(pose.headDir,.592);marks.coffee=V(1.03,2.167,.823)};const anchors=Object.fromEntries(Object.entries(marks).map(([key,v])=>[key,project(v)]));
 atlasConfig.current=null;
 return {anchors,plate:pose?.B?project(pose.B.clone().setZ(1.52)):null,bar:pose?.B?project(pose.B):null,hip:project(ref.H),knee:project(ref.K),shoulder:project(ref.D),floor:project(V()),ground:project(V(pose?.A.x??0,0,0)),audit:window.audit};
}
