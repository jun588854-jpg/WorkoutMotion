// Rigid shoe roll, with toe angle applied in the plane of the support.
// The view at the back of the right leg always has anatomical medial on screen left.
function atlasPose(kind,p,o={}){
 const rig=kind==='sled',yaw=o.yaw||0;
 const pitch=rig?-.233+.784*p:.54*p,footAngle=(rig?pi/2:0)-pitch;
 const shoe=studioBody.foot.attributes.position;
 const rotation=(u,angle)=>new T.Quaternion().setFromAxisAngle(u,angle);
 function footQuat(s){
  if(s<0&&rig)return new T.Quaternion();
  return rotation(rig?V(1,0,0):V(0,1,0),s*yaw*(rig?1:-1)).multiply(rotation(V(0,0,1),footAngle))
 }
 function contact(theta){
   const si=1.12*sin(theta),co=cos(theta);
   let dy=0;
   for(let i=0;i<shoe.count;i++)dy=Math.max(dy,si*shoe.getX(i)+co*(.21665-shoe.getY(i)));
   return dy
 }
 const arms={},hands={},elbows={};
 let A,K,H,D,farLeg,dist,edge=.22;
 let headDir=V(.032,.9995,0),headAngle=.093;
 if(rig){
  H=V(-1.2,1.25,0);D=H.clone().add(V(-.247,1.266,0));
  K=H.clone().add(V(.994,.055,0)); A=H.clone().add(V(1.991,0,0));
  const lift=pitch<=0?(.21665+edge*sin(pitch))/cos(pitch):contact(pitch);
  dist=1.991+lift;
  const Af=V(-.214,.21665,0),rel=Af.clone().sub(H),q=rel.length();
  const kf=H.clone().lerp(Af,.5).addScaledVector(V(-rel.y,rel.x,0).normalize(),Math.sqrt(.994-q*q/4));
  farLeg={K:kf,A:Af};headDir=V(-.016,.9999,0);headAngle=.092
 }else{
  const roll=pitch*(contact(0)+4*contact(.5*pitch)+contact(pitch))/6;
  A=V(roll*cos(yaw),contact(pitch),0);
  K=A.clone().add(V(.054,Math.sqrt(1-.061**2-.054**2),0));
  H=K.clone().add(V(-.091,Math.sqrt(1-.079**2-.091**2),0));
  D=H.clone().add(V(.058,1.2887,0));
 }
 function arm(sh,s){
  if(!rig)return relaxedArms(sh,s);
  const hand=H.clone().add(V(.218,.055,.707*s)),dir=hand.clone().sub(sh),l=dir.length();
  dir.normalize();const v=V(-1,-.37,.26*s);v.addScaledVector(dir,-v.dot(dir)).normalize();
  const d=(.755**2-.715**2+l*l)/(2*l);
  const elbow=sh.clone().addScaledVector(dir,d).addScaledVector(v,Math.sqrt(Math.max(0,.755**2-d*d)));
  hands[s]=hand;elbows[s]=elbow;return {hand,elbow}
 }
 function palm(h,s){
  if(!rig){restingHand(h,s);return}
  if(s>0)secondSide(H,D,farLeg,D.clone().addScaledVector(headDir,.592),{elbow:elbows[-1],hand:hands[-1]});
  coverGrip(h,s,false);
 }
 function equipment(){if(rig)machine23(H,dist,edge,o)}
 return {A,K,H,D,arm,palm,footAngle,footQuat,headDir,headAngle,farLeg,dist,edge,equipment}
}

// Horizontal selectorized calf press. Coordinates relative to the pelvis.
// The moving footplate and lifted stack share a 1:1 cable displacement.
function machine23(H,dist,yEdge,o={}){
  const iron=graphite,steel=graphite+1,gold=graphite+2,rubber=graphite+3;
  const point=(x,y,z=0)=>V(H.x+x,H.y+y,H.z+z);
  const block=(x,y,z,w,h,d,m=iron,a=0)=>{
    const part=obj(pad,point(x,y,z),w,h,d,m);
    part.rotation.z=a;
    return part;
  };
  const brace=(a,b,h,d,m=iron)=>{
    const u=b.clone().sub(a);
    obj(pad,a.clone().lerp(b,.5),u.length(),h,d,m).quaternion
      .setFromUnitVectors(V(1,0,0),u.normalize());
  };
  const tube=(a,b,r,m=steel)=>seg(a,b,r,r,m,cyl,0);
  const axle=(x,y,z,r,w,m=steel)=>{obj(cyl,point(x,y,z),r,w,r,m).rotation.x=pi/2};
  const bolt=(x,y,z,r=.047)=>{
    axle(x,y,z,r,.029,rubber);
    axle(x,y,z+.018,r*.72,.016,gold);
    axle(x,y,z+.028,r*.35,.012,steel);
  };
  // Rear and front stabilizers. Keep the floor ahead of the seat clear.
  const floor=-H.y;
  for(const x of [-.805,1.637,3.177]){
    const w=x===1.637?1.047:1.483;
    block(x,floor+.094,0,.185,.124,w);
    for(const s of [-1,1])block(x,floor+.076,s*(w/2-.061),.213,.152,.179,rubber);
  }
  block(1.21,floor+.129,0,4.07,.113,.177);
  brace(point(-.804,floor+.162),point(-.463,.608),.145,.152);
  brace(point(-.646,-.939),point(.31,-.358),.138,.148);
  // Backrest pitches rearward in the same plane as the trunk.
  const slope=Math.atan2(.247,1.266);
  block(-.545,.596,0,.105,1.913,.542,iron,slope);
  block(-.422,.623,0,.178,1.963,.835,rubber,slope);
  block(.032,-.378,0,.794,.108,.712);
  block(.045,-.266,0,.821,.18,.951,rubber);
  block(-.448,-.341,0,.279,.195,.545,iron,slope);
  bolt(-.438,-.337,.274,.078);
  for(const s of [-1,1]){
    const z=s*.529;
    brace(point(.103,-.387,s*.31),point(.103,-.387,z),.094,.098);
    brace(point(.103,-.394,z),point(.218,.055,z),.089,.083);
    axle(.218,.055,.687*s,.043,.391);
    axle(.218,.055,.707*s,.057,.282,rubber);
    axle(.218,.055,.856*s,.062,.025,gold);
    axle(.218,.055,.876*s,.053,.019,iron);
  }
  // Parallel linear bearings and a relieved heel area under the tread.
  const post=dist+.217;
  const lip=yEdge,top=lip+.813;
  for(const s of [-1,1]){
    const z=s*.393;
    block(2.244,-.725,z,1.36,.126,.119);
    block(2.244,-.639,z,1.313,.046,.061,steel);
    block(1.638,-.921,z,.12,.342,.126);
    brace(point(2.868,-.746,z),point(3.164,-1.118,z),.114,.12);
    block(2.879,-.638,z,.087,.149,.149,rubber);
    block(2.829,-.638,z,.015,.146,.144,gold);
    block(post-.037,-.568,z,.382,.101,.166);
    block(post-.037,-.515,z,.296,.035,.128,steel);
    block(post,(top-.556)/2,z,.111,top+.556,.121);
    brace(point(post,-.229,z),point(dist+.103,lip+.293,z),.087,.104);
    block(dist+.155,top-.123,z,.134,.099,.111);
  }
  block(post-.035,-.574,0,.163,.087,.795);
  block(post-.035,-.694,0,.092,.251,.093);
  bolt(post,-.557,.488,.059);
  block(dist+.078,lip+.406,0,.115,.813,1.494);
  block(dist+.014,lip+.408,0,.028,.814,1.5,rubber);
  block(dist+.076,lip+.015,0,.143,.029,1.496,gold);
  for(let i=1;i<9;i++)block(dist+.06,lip+.093*i,0,.098,.019,1.507,steel);
  // Cable runs beneath the rails to a return sheave, then up the tower.
  const x=3.153,tower=1.45,turn=1.639,low=-.928,r=.114,upper=.141;
  const corner=x-2*upper-r,spool=x-upper;
  const wire=(x1,y1,x2,y2)=>tube(point(x1,y1),point(x2,y2),.013);
  wire(post-.035,low+r,turn,low+r);
  wire(turn,low-r,corner,low-r);
  wire(corner+r,low,corner+r,tower);
  for(const [cx,cy,rad] of [[turn,low,r],[corner,low,r],[spool,tower,upper]]){
    axle(cx,cy,0,rad,.088,steel);
    for(const s of [-1,1])axle(cx,cy,s*.055,rad+.009,.03,rubber);
    axle(cx,cy,0,rad*.33,.203,iron);
    bolt(cx,cy,.099,.048);
  }
  // Twin guide rods, a fixed stop, and a pin carried by the lowest selected plate.
  for(const s of [-1,1]){
    block(3.325,.239,s*.413,.129,2.699,.123);
    block(3.325,1.378,s*.413,.133,.036,.13,gold);
    tube(point(x,-1.016,s*.21),point(x,1.525,s*.21),.022);
    block(3.171,1.466,s*.239,.443,.087,.078);
  }
  block(3.329,1.518,0,.149,.19,.954);
  axle(spool,tower,0,.031,.555,steel);
  block(x,-1.031,0,.423,.087,.804,iron);
  block(x,-.966,0,.394,.05,.713,rubber);
  const rise=Math.max(0,dist-2.14),first=6,count=13,step=.102;
  for(let i=0;i<count;i++){
    const y=-.891+i*step+(i>=first?rise:0);
    block(x,y,0,.358,.094,.667,i===first?iron:rubber);
    block(x-.065,y,.336,.087,.024,.009,i===first?gold:iron);
    if(i===first){
      axle(x+.049,y,.363,.026,.079,steel);
      axle(x+.049,y,.421,.048,.05,gold);
    }
  }
  const cap=-.891+step*(count-1)+rise+.081;
  block(x,cap,0,.317,.071,.664);
  tube(point(x,cap),point(x,cap+.131),.044,steel);
  wire(x,cap+.13,x,tower);
}

// Medial and lateral gastrocnemius. Distal ends converge toward the Achilles.
// Frame follows the shin, including a component of axial rotation of the leg.
function atlasMuscle({H,D,k,a,add,weight}){
 const st=atlasConfig.current,{kind,p,pose,o}=st;
 const axis=a.clone().sub(k).normalize();
 const post=V(axis.y,-axis.x,0).normalize().applyAxisAngle(axis,(o.yaw||0)*.46);
 const side=post.clone().cross(axis).normalize();
 const at=(u,d,z)=>k.clone().lerp(a,u).addScaledVector(post,d).addScaledVector(side,z);
 const med=at(.372-.042*p,.098,-.066),lat=at(.314-.037*p,.095,.068);
 const foot=(x,y)=>V(x,y,0).applyQuaternion(pose.footQuat(1)).add(a);
 st.markers={med,lat,knee:k,ankle:a,mt:at(.375,.169,-.07),lt:at(.318,.161,.074),
  otherMed:med.clone().setZ(-med.z),otherLat:lat.clone().setZ(-lat.z),gast:at(.342-.04*p,.124,0),
  toe:foot(.418,-.188),heel:foot(-.094,-.181),ball:foot(.302,-.21665),
  tendon:at(.805,.111,0),dorsal:at(.184,.114,0)};
 if(kind==='sled')st.markers.lip=H.clone().add(V(pose.dist,pose.edge,.35));
 const fade=st.far?0:1;
 const n=z=>post.clone().addScaledVector(side,z).normalize();
 weight(fade*(o.med??1));
 add(med,axis.clone().addScaledVector(side,.081),n(-.415),.302-.038*p,.087+.008*p,.075+.008*p,.71+.28*p,-.215,.28,'forearm');
 weight(fade*(o.lat??1));
 add(lat,axis.clone().addScaledVector(side,-.073),n(.436),.251-.032*p,.081+.007*p,.072+.0065*p,.71+.28*p,.176,.284,'forearm');
}
