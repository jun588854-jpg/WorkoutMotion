// One unit is the length of a leg segment. Independent leg IK at the step.
let supportY;
function atlasPose(kind,p,o){
 if(supportY===undefined){
  const points=studioBody.foot.attributes.position;
  supportY=0;
  for(let i=0;i<points.count;i++)supportY=Math.max(supportY,.21665-points.getY(i));
 }
 const lu=Math.sqrt(1-(hipSpan()-.287)**2),ll=Math.sqrt(1-.061**2);
 const A=V(0,supportY,0),K=V(),H=V(),D=V(),hands={},pelvis={},shoulders={};
 const u=cl(p),v=1-u,breath=o.breath||0;
 const leg=(sh,th)=>{
  K.copy(A).add(V(ll*sin(sh),ll*cos(sh),0));
  H.copy(K).add(V(-lu*sin(th),lu*cos(th),0))
 };
 const solve=(root,tip,guide,a,b)=>{
    const dr=tip.clone().sub(root),L=dr.length(),at=(L*L+a*a-b*b)/(2*L);
    dr.normalize();guide.addScaledVector(dr,-guide.dot(dr)).normalize();
    return root.clone().addScaledVector(dr,at).addScaledVector(guide,Math.sqrt(Math.max(0,a*a-at*at)));
 };
 leg(.058,.058);
 let incline=.025,neck=.06,headAngle=.112,barPos=null,handZ=.85,xrise=0;
 let farLeg,footAngle=0;
 if(kind==='squat'){
  leg(.046+.50*v,.065+1.497*v);incline=.085+.507*v;
  neck=.108+.36*v;headAngle=.131-.259*v;
 }else if(kind==='pull'){
  leg(.063+.206*v,.104+1.449*v);
  incline=.074+1.053*v;neck=.10+.79*v;headAngle=.092-.69*v;
 }else if(kind==='press'){
  incline=-.05+.073*u;neck=-.071+.096*u;headAngle=.181-.081*u;
 }else if(kind==='step'){
   const h=.64, elev=ease(u),x=.59,z=ease((u-.448)/.552);
   H.set(-.308+.875*ease(u*1.28),supportY+1.628+.987*elev,0);
   A.set(x,h+supportY,0);
   K.copy(solve(H,A,V(1,0,0),lu,ll));
   const away=V(-.594+1.23*z,supportY+.64*ease((u-.08)/.53)+.188*sin(pi*ease((u-.185)/.815)),0);
   const legLength=away.clone().sub(H).length();
   if(legLength>lu+ll-.003)away.y=H.y-Math.sqrt((lu+ll-.003)**2-(away.x-H.x)**2);
   farLeg={A:away,K:solve(H,away,V(1,0,0),lu,ll),angle:-.29*sin(pi*z)};
   incline=.34-.292*elev;neck=.19-.126*elev;
 }else if(kind==='sleep'){
   A.x=-.19;K.set(.035,A.y+Math.sqrt(ll*ll-(.035-A.x)**2),0);H.set(0,K.y+Math.sqrt(lu*lu-K.x*K.x),0);incline=.0;neck=.168+.017*breath;headAngle=.02;
 }
 const short=o.short?4.45*5.4/1750:0;
 const length=1.29-short+breath*.016;
 D.copy(H).add(V(sin(incline)*length,cos(incline)*length,0));
 const headDir=V(sin(neck),cos(neck),0),head=D.clone().addScaledVector(headDir,.592);
 // Head contact is measured from the maximum of the rotated skull mesh.
 const crown=head.clone(),positions=figureHead.attributes.position;
 for(let n=0;n<positions.count;n++){
   const vx=positions.getX(n)*.312,vy=positions.getY(n)*.366;
   const y=head.y+vx*sin(headAngle)+vy*cos(headAngle);
   if(crown.y<y)crown.set(head.x+vx*cos(headAngle)-vy*sin(headAngle),y,0);
 }
 if(kind==='squat')barPos=D.clone().add(V(.079*sin(incline)-.208*cos(incline),.079*cos(incline)+.208*sin(incline),0));
 if(kind==='pull'){
    handZ=.746;
    const x=.451-.055*u;
    barPos=V(x,D.y-Math.sqrt(1.466**2-(x-D.x)**2-(handZ-shoulderSpan())**2),0);
    if(barPos.y<.346)barPos.y=.346;
 }
 if(kind==='press'){
   handZ=.777;
   const angle=u*1.35,x=.468+.037*sin(2*pi*u)-.417*ease((u-.39)/.61);
   barPos=D.clone().add(V(x,.16+u*1.255,0));
 }
 const marks={crown,head,d:D,H,k:K.clone().setZ(.287),a:A.clone().setZ(.348),heel:A.clone().add(V(-.127,-supportY,.348)),back:D.clone().add(V(-.19,-.18,.079)),farA:(farLeg?.A||A).clone().setZ(-.348)};
 if(barPos){marks.plate=barPos.clone().setZ(1.489);marks.other=barPos.clone().setZ(-1.489);marks.bar=barPos;}
 for(let s of [-1,1]){pelvis[s]=H.clone().setZ(s*hipSpan());shoulders[s]=D.clone().setZ(s*shoulderSpan());}
 function arm(d,s){
   let elbow,hand;
   if(barPos){
    hand=barPos.clone().setZ(s*handZ);
    const guide=kind==='press'?V(.286,-.59,.77*s):kind==='squat'?V(-.58,-.94,s*.38):V(-.34,-.62,.56*s);
    elbow=solve(d,hand,guide,.755,.715);
   }else{
    const step=kind==='step',sleep=kind==='sleep',armAngle=step?s*(-.74+1.28*u):sleep?.078:-.134+.029*breath;
    const armBend=step?armAngle+.814:sleep?.192:.26+.019*breath;
    elbow=d.clone().add(V(sin(armAngle),-cos(armAngle),s*.11).setLength(.755));
    hand=elbow.clone().add(V(sin(armBend),-cos(armBend),s*.054).setLength(.715));
   }
   marks[s>0?'el':'farEl']=elbow;marks[s>0?'wrist':'farWrist']=hand;
   return hands[s]={hand,elbow,...(kind==='press'?{band:{normal:V(-1,0,0),extensor:true,flex:u}}:{})}
 }
 function palm(hand,s,el){
   if(s>0&&farLeg)secondSide(H,D,farLeg,head,hands[-1]);
   if(barPos){coverGrip(hand,s,kind!=='squat');return}
   const first=j;restingHand(hand,s);
   const orient=new T.Quaternion().setFromUnitVectors(V(0,-1,0),hand.clone().sub(el).normalize());
   for(let i=first;i<j;i++){pool[i].position.sub(hand).applyQuaternion(orient).add(hand);pool[i].quaternion.premultiply(orient)}
 }
 const footQuat=s=>new T.Quaternion().setFromAxisAngle(V(0,0,1),s<0&&farLeg?farLeg.angle:0);
 return {H,D,K,A,arm,palm,pelvis,shoulders,farLeg,marks,headDir,headAngle,footAngle,footQuat,barPos};
}

const atlasConfig={current:null};
const bands36=[0xffcc5f,0x64e0f4].map(color=>new T.MeshBasicMaterial({color}));
function atlasScene(kind,p,o){
 const {x,y,span,angle,tilt,center,blue,opacity}=o;
 selectMale("kinetic");muscleStyle=opacity?"xray":"off";xrayOpacity=opacity||0;time=p*2;window.audit=[];
 hideEquipment=true;
 const pose=atlasPose(kind,p,o);
 atlasConfig.current={kind,p,pose,o,markers:pose.marks};
 const ref=body(false,1-p,kind==="press"?5:kind==="pull"?4:kind==="step"?2:0,time,pose.arm,pose);
 const mat=bands36[+!!blue];
 if(pose.barPos) {
   let start=j;bar(pose.barPos);
   for(let i=start;i<j;i++)if(pool[i].geometry===plate)pool[i].material=plateFinish;
   const pos=z=>pose.barPos.clone().setZ(z);
   for(let s of [-1,1]){
    seg(pos(1.26*s),pos(1.295*s),.087,.087,3,cyl,0).material=mat;
   }
 }
 if(kind==='step'){
    obj(pad,V(.676,.567,.02),1.06,.146,1.385,2);
    obj(pad,V(.676,.482,.02),1.031,.025,1.356,2).material=mat;
    obj(box,V(.676,.256,.02),.943,.436,1.245,2);
    obj(pad,V(.676,.042,.02),1.065,.083,1.385,2)
 }
 if(kind!=="sleep")for(const s of [-1,1]){
  let wrist=pose.marks[s>0?'wrist':'farWrist'],el=pose.marks[s>0?'el':'farEl'];
  seg(wrist.clone().lerp(el,.108),wrist.clone().lerp(el,.206),.102,.102,0,cyl,0).material=mat;
 }
 hideEquipment=false;
 for(let i=j;i<pool.length;i++)pool[i].visible=false;
 const aim=V(...center);
 C.position.copy(aim).add(V(sin(angle)*14,14*tilt,cos(angle)*14));
 C.up.set(...(kind==='sleep'?[1,0,0]:[0,1,0]));
 C.zoom=6/span;C.updateProjectionMatrix();C.lookAt(aim);C.updateMatrixWorld();R.render(S,C);
 const size=span*o.scale; c.drawImage(R.domElement,x-size/2,y-size/2,size,size);
 const project=v=>{let pt=v.clone().project(C);return [x+pt.x*size/2,y-pt.y*size/2]};
 const anchors=Object.fromEntries(Object.entries({...pose.marks,root:V()}).map(([key,v])=>[key,project(v)]));
 atlasConfig.current=null;
 return {anchors,audit:window.audit};
}
