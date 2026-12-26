// Over-ear headphones: all coordinates local to the skull. Metal trim, cushion, gimbal and LED ring.
const ledIndex=M.push(new T.MeshBasicMaterial({color:0xffffff}))-1;
const bandPath=[...Array(33)].map((_,i)=>V(0,.417*sin(pi*i/32),.369*cos(pi*i/32)));
const archGeo=new T.TubeGeometry(new T.CatmullRomCurve3(bandPath),56,.031,16,false);
const cupRing=new T.TorusGeometry(.117,.009,10,48);
const rimGroove=new T.TorusGeometry(.136,.004,10,56);
const plateRim=new T.TorusGeometry(.338,.006,10,96);
function headSet(pose,o,center){
 const start=j,iron=graphite,black=iron+3,silver=iron+1;
 const a=o.sound??1;
 M[ledIndex].color.set(o.ice?'#67e7ff':'#ffd266').lerp(new T.Color(0x353742),1-a);
 obj(archGeo,V(-.026,.006,0),2.25,1,1,black);
 obj(archGeo,V(-.026,.023,0),1.9,1.018,1.048,iron);
 obj(archGeo,V(-.027,.04,0),.56,1.03,1.087,ledIndex);
 const puck=(s,z,h,r,mat,g=cyl)=>{obj(g,V(-.029,-.018,z*s),r,h,r,mat).rotation.x=pi/2};
 for(const s of [-1,1]){
   const z=s*.38;
   obj(pad,V(-.035,.125,z),.065,.222,.034,silver);
   puck(s,.299,.085,.166,black,plate);puck(s,.357,.06,.172,iron);
   puck(s,.392,.026,.149,black);puck(s,.41,.023,.131,iron);
   puck(s,.425,.01,.102,black);
   obj(cupRing,V(-.029,-.018,s*.425),1,1,1,ledIndex);
   obj(rimGroove,V(-.029,-.018,s*.409),1,1,1,silver);
   for(let i=0;i<5;i++){
     const h=[.035,.076,.099,.061,.035][i]*(1+.13*sin(12*o.t+i*1.6)*a);
     obj(pad,V(-.029+(i-2)*.023,-.018,s*.434),.011,h,.008,ledIndex)
   }
 }
 const q=new T.Quaternion().setFromAxisAngle(V(0,0,1),pose.headAngle);
 for(let i=start;i<j;i++){pool[i].position.applyQuaternion(q).add(center);pool[i].quaternion.premultiply(q)}
}
function stage(pose,o){
 const B=pose.B,iron=graphite,silver=iron+1,gold=iron+2,black=iron+3;
 const cube=(x,y,z,l,h,w,m=iron)=>obj(pad,V(x,y,z),l,h,w,m);
 const shaft=(z,d,r,m=silver,geo=cyl)=>{obj(geo,V(B.x,B.y,z),r,d,r,m).rotation.x=pi/2};
 cube(-.515,.855,0,2.875,.184,.807,black);
 cube(-.515,.765,0,2.758,.03,.771,iron);
 cube(-.49,.649,0,2.42,.156,.168);
 for(let x of [-1.53,.608]){
    cube(x,.375,0,.173,.596,.163);cube(x,.087,0,.253,.154,1.019);
    for(let s of [-1,1])cube(x,.057,.486*s,.273,.11,.141,black);
 }
 shaft(0,4.16,.043);shaft(0,.105,.045,gold);
 for(const s of [-1,1]){
   const z=s*1.334;
   cube(-.65,.086,z,2.32,.159,.208,black);
   for(const x of [-1.72,.43])cube(x,.055,z,.245,.108,.231,iron);
   cube(-1.16,1.42,z,.172,2.745,.14,iron);
   cube(-1.16,2.802,z,.173,.04,.141,gold);
   cube(-1.003,2.34,z,.341,.096,.129,iron);
   cube(-.862,2.394,z,.054,.084,.134,silver);
   cube(-.979,2.396,z,.16,.018,.132,black);
   for(let r=0;r<11;r++)cube(-1.071,.613+r*.148,z,.012,.053,.059,black);
   for(let r=0;r<3;r++)cube(-1.16,2.55+r*.056,z+.072*s,.085,.018,.005,gold);
   shaft(s*.926,.536,.044,iron);shaft(s*.83,.026,.046,gold);
   shaft(s*1.17,.022,.046,gold);
   shaft(s*1.472,.084,.104);
   const n=o.light?1:2;
   for(let i=0;i<n;i++){
     const zz=1.59+.167*i;
     shaft(s*zz,.154,.429,iron,plate);
     shaft(s*(zz+.079),.014,.369,black,plate);
     obj(plateRim,V(B.x,B.y,s*(zz+.088)),1,1,1,i===n-1?gold:silver);
     shaft(s*(zz+.095),.016,.172,iron);
   }
   const zz=1.72+.167*(n-1);
   shaft(s*zz,.039,.119,gold);shaft(s*(zz+.029),.029,.114,iron);
   shaft(s*1.837,.491,.078);shaft(s*2.083,.017,.06,black);shaft(s*2.091,.014,.018,silver)
 }
 cube(-1.16,.146,0,.115,.129,2.71,iron);
}

// Dimensions in the character's own units. Positive X towards the feet,
// Z along the bar, Y up. p=0 chest, p=1 lockout. Free bar, shoulderward drift during the concentric.
function atlasPose(kind,p,o){
 const H=V(.539,1.22,0), D=V(-.749,1.252,0),K=V(1.54,1.211,0),A=V(1.67,.21665,0);
 const B=V(-.49-.218*p-.252*(o.rack||0),1.630+.949*p-.128*(o.rack||0),0), hands={}, elbows={};
 function arm(sh,s){
   const hand=B.clone().setZ(s*1.035);
   const to=hand.clone().sub(sh),len=to.length(),dir=to.normalize();
   const perp=V(.54-.21*p,-.65,s*.732);
   perp.addScaledVector(dir,-perp.dot(dir)).normalize();
   const along=(.755**2-.715**2+len*len)/(2*len);
   const elbow=sh.clone().addScaledVector(dir,along).addScaledVector(perp,Math.sqrt(.755**2-along*along));
   hands[s]=hand;elbows[s]=elbow;return {elbow,hand};
 }
 function palm(hand,s,el){
    const i=j;coverGrip(hand,s,false);
    const q=new T.Quaternion().setFromAxisAngle(V(0,0,1),1.29-Math.atan2(hand.x-el.x,hand.y-el.y)*.48);
    for(let m=i;m<j;m++){
      pool[m].position.sub(hand).applyQuaternion(q).add(hand);
      pool[m].quaternion.premultiply(q);
    }
 }
 return {H,D,K,A,B,arm,elbows,hands,palm,headAngle:1.395,headDir:V(-1,.02,0),footAngle:0};
}

// Schematic under-skin fibres, driven identically for the two visual conditions.
// Visibility is an illustration, not a measured EMG signal.
function atlasMuscle({H,D,d,el,anatomy,add,weight}){
 const {p,pose,o}=atlasConfig.current;
 const {humerus,inside,flex}=anatomy;
 const spine=D.clone().sub(H).normalize(),front=V(spine.y,-spine.x,0),side=V(0,0,1);
 const pt=(t,depth,z)=>H.clone().lerp(D,t).addScaledVector(front,depth).addScaledVector(side,z);
 const lat=humerus.clone().cross(inside).normalize();if(lat.z<0)lat.negate();
 const pec=pt(.797,.246,.201);
 const tri=d.clone().lerp(el,.47).addScaledVector(inside,-.094);
 atlasConfig.current.markers={chest:pec,arm:tri,head:D.clone().addScaledVector(pose.headDir,.592),el,bar:pose.B,cuff:pose.hands[1],top:pose.B.clone().setY(2.579)};
 weight(1);
 add(pec,side.clone().addScaledVector(spine,.163+.06*p),front,.222-.028*p,.16,.073+.009*p,.8+.16*p,.23,.717,'back');
 const rear=inside.clone().negate();
 for(const sg of [-1,1]){
   const n=rear.clone().multiplyScalar(.822).addScaledVector(lat,sg*.57).normalize();
   weight(.92);
   add(d.clone().lerp(el,.48+.015*sg).addScaledVector(n,.084),humerus,n,.296-.048*p,.064+.01*p,.066+.014*p,.78+.17*p,.08*sg,.33,'arm');
 }
 weight(.64);
 const shoulder=front.clone().addScaledVector(side,.8).normalize();
 add(d.clone().lerp(el,.135).addScaledVector(shoulder,.085),humerus,shoulder,.173,.108,.094,.67+.11*p,.12,.3,'arm');
}

const atlasConfig={current:null};
function atlasScene(kind,p,o={}){
 const {x,y,scale,angle,tilt,center,opacity,span}=o;
 selectMale('kinetic');
 muscleStyle='xray';xrayOpacity=opacity;time=o.t;window.audit=[];hideEquipment=true;
 const pose=atlasPose(kind,p,o);
 atlasConfig.current={kind,p,pose,o};
 body(false,0,5,time,pose.arm,pose);hideEquipment=false;
 stage(pose,o);
 const head=pose.D.clone().addScaledVector(pose.headDir,.592);
 if(o.cans)headSet(pose,o,head);
 for(let i=j;i<pool.length;i++)pool[i].visible=false;
 const aim=V(...center);
 C.position.copy(aim).add(V(sin(angle)*14,14*tilt,cos(angle)*14));
 C.zoom=6/span;C.updateProjectionMatrix();C.lookAt(aim);C.updateMatrixWorld();R.render(S,C);
 const size=span*scale;
 c.drawImage(R.domElement,x-size/2,y-size/2,size,size);
 const project=v=>{const pt=v.clone().project(C);return [x+pt.x*size*.5,y-pt.y*size*.5]};
 const mp={head,ear:head.clone().setZ(.43),bench:V(-.5,0,0),...atlasConfig.current?.markers};
 for(let i=0;i<2;i++){
    const s=i?1:-1;
    mp['base'+i]=V(-.72,0,s*1.34);
    mp['sole'+i]=V(1.763,0,s*.35);
    mp['plate'+i]=pose.B.clone().setZ(s*2.1);
 }
 const anchors=Object.fromEntries(Object.entries(mp).map(([key,v])=>[key,project(v)]));
 atlasConfig.current=null;return {anchors,audit:window.audit};
}
