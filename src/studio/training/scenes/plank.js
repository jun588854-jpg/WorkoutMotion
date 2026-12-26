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


// The shaded body is bilaterally symmetric by default. For one-leg holds
// the second field supplies an independent hip chain and grounded shoe.
function secondSide(H,D,leg,head,far){
 const m=pool[j-1];if(!m?.geometry.userData.continuousBody)return;
 const main=atlasConfig.current,mirror=v=>v.clone().setZ(-v.z);
 try{
   atlasConfig.current={...main,far:true};
   walkOtherHalf??=createContinuousBody();
   walkOtherHalf({H,D,K:leg.K,A:leg.A,b:H.clone().setZ(hipSpan()),
    k:leg.K.clone().setZ(main.pose.side?.169:.287),a:leg.A.clone().setZ(main.pose.side?.117:.348),d:D.clone().setZ(shoulderSpan()),
    el:mirror(far.elbow),hand:mirror(far.hand),head},5);
   walkHalf(m,1);walkHalf(pool[j-1],-1)
 }finally{atlasConfig.current=main}
}
function rollAll(side){
 const roll=new T.Quaternion().setFromAxisAngle(V(1,0,0),pi*.5*side);
 const slope=.324, q=new T.Quaternion().setFromAxisAngle(V(0,0,1),slope).multiply(roll);
 const h=.116+(shoulderSpan()+.754)*cos(slope)-1.21*sin(slope);
 for(let i=0;i<j;i++){
   const m=pool[i];m.position.applyQuaternion(q);m.position.y+=h;m.quaternion.premultiply(q)
 }
}
function atlasPose(kind,p,o){
 const side=o.side||0,one=o.one||0,stopped=o.drop||0,sway=p-.5;
 const shin=Math.sqrt(1-.061**2),thigh=Math.sqrt(1-(.287-hipSpan())**2);
 const footAngle=side?-1.2:-1.275,mesh=studioBody.foot.attributes.position;
 let h=0;
 for(let i=0;i<mesh.count;i++)h=Math.max(h,-sin(footAngle)*1.12*mesh.getX(i)-cos(footAngle)*(mesh.getY(i)-.21665));
 const along=(len,a)=>V(cos(a)*len,sin(a)*len,0);
 const A=V(-2.07,side?0:h,0);
 const lean=.025+sway*.047,dz=.041,
    shoulder=.131+Math.sqrt(.755**2-lean*lean-dz*dz),
    t=side?0:Math.asin((shoulder-A.y)/(shin+thigh+1.29)),breathe=.013*sway;
 const K=A.clone().add(along(shin,mix(t-.026+breathe,Math.asin((.148-h)/shin),stopped)));
 const H=K.clone().add(along(thigh,mix(t+.026+breathe,.277,stopped)));
 const D=H.clone().add(along(1.29,side?0:Math.asin((shoulder-H.y)/1.29)));
 const headDir=V(1,t-.039+breathe*3-.151*stopped,0).normalize(),headAngle=-pi/2+t+.052+breathe*4-.175*stopped;
 const base={A,K,footAngle},raised={K:H.clone().sub(along(thigh,-.297+breathe)),footAngle:-.855};
 raised.A=raised.K.clone().sub(along(shin,-.284+breathe));
 const leg=one===1?raised:base,left=one===-1?raised:base,hands={};
 function arm(d,s){
  let upper=V(lean,-.755,.041*s).setLength(.755),fore=V(1,-.032,0).setLength(.715);
  if(side){
    if(s===side){upper=V(-.127,-.021,s*.744).setLength(.755);fore=V(.079,-.708,s*.044).setLength(.715)}
    else{upper=V(-.748,-.037,s*.086).setLength(.755);fore=V(-.624,-.10,-.258*s).setLength(.715)}
  }
  const elbow=d.clone().add(upper),hand=elbow.clone().add(fore);
  return hands[s]={elbow,hand}
 }
 function palm(w,s){
  if(s===1&&(one||side))secondSide(H,D,left,D.clone().addScaledVector(headDir,.592),hands[-1]);
  const start=j;
  if(side){
    restingHand(w,s);
    const q=new T.Quaternion().setFromAxisAngle(V(0,0,1),s===side?.11:-1.328);
    for(let i=start;i<j;i++){pool[i].position.sub(w).applyQuaternion(q).add(w);pool[i].quaternion.premultiply(q)}
    return
  }
  const pt=(x,y,z)=>w.clone().add(V(x,y,z*s));
  seg(pt(-.045,0,0),pt(.12,-.032,0),.072,.102,0,geo,.57);
  for(let i=0;i<4;i++){
    const z=(i-1.5)*.048;
    seg(pt(.095,-.042,z),pt([.23,.266,.283,.259][i],-.076,z*1.13),.026,.021)
  }
  seg(pt(.037,-.019,-.075),pt(.169,-.059,-.137),.031,.03)
 }
 return {...leg,left,H,D,arm,palm,headDir,headAngle,side}
}

function atlasMuscle({H,D,b,k,a,d,el,up,rear,anatomy,add,zone,band,weight}){
 const {kind,p,pose,o}=atlasConfig.current,{humerus,thigh,kneeFront,radius}=anatomy;
 const outside=V(0,0,1),spine=D.clone().sub(H).normalize(),front=V(spine.y,-spine.x,0),side=thigh.clone().cross(kneeFront).normalize();
 const dir=(v,u,t)=>v.clone().multiplyScalar(cos(t)).addScaledVector(u,sin(t));
 const pt=(f,y,z)=>H.clone().lerp(D,f).addScaledVector(front,y).addScaledVector(outside,z);
 const h=pose.hands?.[1]||el;
 atlasConfig.current.markers={D,H,k,a,d,el,head:D.clone().addScaledVector(pose.headDir,.592),impact:pose.impact||a,core:pt(.375,.109,.291),hand:h,gauge:h.clone().add(V(.081,.275,.046)),quad:b.clone().lerp(k,.48).addScaledVector(kneeFront,.114).addScaledVector(outside,.068),grip:el.clone().addScaledVector(radius,.291).addScaledVector(outside,.078)};
 if(kind==='plank'){
   weight(.97*(1-(o.drop||0)));
   for(let i=0;i<4;i++)add(pt(.205+i*.122,.187+.014*i,.096),spine,front,.078,.08,.057,.93,.034,.019,'back');
   weight(.94*(1-(o.drop||0)));
   for(let i=0;i<2;i++){
     const face=dir(front,outside,.92+.45*i),axis=spine.clone().addScaledVector(outside,.43).addScaledVector(front,-.18);
     add(pt(.39,.113-.083*i,.211+.038*i),axis,face,.246,.078,.08,.86,.26,.31,'back')
   }
   weight(.53*(1-(o.drop||0)));
   add(d.clone().lerp(el,.094).addScaledVector(outside,.114),humerus,outside,.182,.103,.081,.84,.012,.21,'arm')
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
   if(pose.side)rollAll(pose.side);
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
 const anchors=Object.fromEntries(Object.entries(atlasConfig.current.markers||{}).map(([key,v])=>[key,project(v)]));
 atlasConfig.current=null;
 return {anchors,plate:pose?.B?project(pose.B.clone().setZ(1.52)):null,bar:pose?.B?project(pose.B):null,hip:project(ref.H),knee:project(ref.K),shoulder:project(ref.D),floor:project(V()),ground:project(V(pose?.A.x??0,0,0)),audit:window.audit};
}
