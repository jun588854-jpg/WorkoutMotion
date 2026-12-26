// A foot rolls onto and off a moving inclined plane. The contact point,
 // rather than the ankle origin, follows the constant belt velocity.
function atlasPose(kind,p,o){
 const {grade,gather,lean}=o, alpha=Math.atan(grade),sole=gaitFeet();
 const stride=3.27, cycle=p*pi*2,roll=cos(cycle+.19), slope=sin(alpha);
 const L1=Math.hypot(1,0)-.0032,L2=.998;
 const B0=.785, Hx=-.025-.085*lean+.022*sin(2*cycle-.37);
 const H=V(Hx,2.055-.057*cos(2*cycle-1.01)+grade*Hx,0);
 function foot(u){
   const smooth=(x,a,b)=>ease((x-a)/(b-a));
   const hermite=(a,b,s,t,v,h)=>a+(b-a)*v*v*(3-2*v)+v*(1-v)*h*((1-v)*s-v*t);
   const off=.61;
   let x=B0-stride*u, y=0, pitch=.183*(1-smooth(u,0,.1))-.875*smooth(u,.355,off);
   if(u>off){
     let v=(u-off)/(1-off);
     x=hermite(B0-stride*off,B0,-stride,-stride,v,1-off);
     pitch=-.875-.15*smooth(v,0,.17)+1.208*smooth(v,.17,.821);
     y=.19*sin(v*pi)*(.89+.37*cos(v*pi));
   }
   const [height,delta]=sole(pitch);
   const A=V(x+delta,height+y).applyAxisAngle(V(0,0,1),alpha);
   const cap=A.y+Math.sqrt(Math.max(0,(L1+L2-.016)**2-(A.x-Hx)**2));
   H.y=.5*(H.y+cap-Math.hypot(H.y-cap,.024));
   return {A,footAngle:pitch+alpha}
 }
 const near=foot(p),far=foot((p+.5)%1);
 function knee(leg,side){
   const v=leg.A.clone().sub(H),d=v.length(),r=(L1*L1+d*d-L2*L2)/(2*d);
   leg.K=H.clone().addScaledVector(v,r/d).addScaledVector(V(-v.y,v.x), Math.sqrt(Math.max(0,L1*L1-r*r))/d);
   leg.toe=leg.A.clone().setZ(.348*side).add(V(.5,-.13,0).applyAxisAngle(V(0,0,1),leg.footAngle))
 }
 knee(near,1);knee(far,-1);
 const gripY=2.74,gripX=1.076;
 const angle=.088+.014*sin(2*cycle)-.059*gather-.222*lean;
 const D=H.clone().add(V(1.29*sin(angle),1.29*cos(angle)));
 const going=V(gripX-.12,gripY+.092,.148);D.x=mix(D.x,going.x-Math.sqrt(1.462**2-(D.y-going.y)**2-going.z**2),lean); D.y=H.y+Math.sqrt(1.29**2-(D.x-H.x)**2);
 const headDir=V(.117-.04*lean+.023*cos(cycle*2),1,0).normalize(),head=D.clone().addScaledVector(headDir,.592);
 const marks={H,D,head,k:near.K.clone().setZ(.287),a:near.A.clone().setZ(.348),toe:near.toe,farToe:far.toe,farK:far.K.clone().setZ(-.287),farA:far.A.clone().setZ(-.348)};
 const hands={},shoulders={},pelvis={},axis=V(0,1,0);
 for(const s of [1,-1]){
   shoulders[s]=D.clone().add(V(0,0,shoulderSpan()*s).applyAxisAngle(axis,-.137*roll*(1-gather)));
   pelvis[s]=H.clone().add(V(0,0,s*hipSpan()).applyAxisAngle(axis,.10*roll));
   marks[s>0?'rightD':'leftD']=shoulders[s];
 }
 const grip=s=>V(gripX,gripY,s*.645);
 marks.grip=grip(1);
 function arm(d,s){
   d.copy(shoulders[s]);
   const f=s*roll;
   let elbow=d.clone().add(V(sin(-.17-.33*f),-cos(-.17-.33*f),s*.119).setLength(.755));
   let hand=elbow.clone().add(V(sin(.29-.379*f),-cos(.29-.379*f),s*.054).setLength(.715));
   if(gather>0){
     const dst=grip(s).add(V(-.12,.092,s*-.02));
     const via=V(.471,3.025,s*.507); hand.lerp(via,ease(gather/.614)).lerp(dst,ease((gather-.614)/.386));
     const delta=hand.clone().sub(d),r=delta.length(),len=(.755**2+r*r-.715**2)/(2*r);
     const perp=V(delta.y,-delta.x,.052*s);
     perp.addScaledVector(delta,-perp.dot(delta)/(r*r)).normalize();
     elbow=d.clone().addScaledVector(delta,len/r).addScaledVector(perp,Math.sqrt(Math.max(0,.755**2-len**2)));
   }
   marks[s>0?'el':'farEl']=elbow;marks[s>0?'wrist':'farWrist']=hand;
   return hands[s]={hand,elbow}
 }
 function palm(hand,s,el){
  if(s>0)secondSide(H,D,far,head,hands[-1]);
  if(gather<.07){
   const first=j;restingHand(hand,s);
   const dir=hand.clone().sub(el).normalize();
   const orient=new T.Quaternion().setFromUnitVectors(V(0,-1,0),dir);
   for(let i=first;i<j;i++){pool[i].position.sub(hand).applyQuaternion(orient).add(hand);pool[i].quaternion.premultiply(orient)}
   return;
  }
  const q=cl((gather-.07)/.59),fold=ease((gather-.89)/.11),rotZ=1.41*(1-q);
  const knot=(x,y,z)=>hand.clone().add(V(x,y,s*z).applyAxisAngle(V(0,0,-1),rotZ));
  const mid=knot(.085,.003,0);
  const palm=ball(mid,.136,.066,.093);palm.rotation.z=-rotZ;
  for(let i=0;i<4;i++){
    const l=(i-1.5)*.05, u=knot(.12+l,.001,.042),v=knot(.12+l,-.022,.103),w=knot(.12+l,-.042-.044*fold,.17-.064*fold),z=knot(.12+l,-.051-.08*fold,.225-.145*fold);
    for(const [a,b] of [[u,v],[v,w],[w,z]])seg(a,b,.028,.026,0,geo,.84)
  }
  seg(knot(.035,0,-.057),knot(.12,-.064,-.079),.033,.031);
 }
 const footQuat=s=>new T.Quaternion().setFromAxisAngle(V(0,0,1),s>0?near.footAngle:far.footAngle);
 return {...near,farLeg:far,H,D,arm,palm,headDir,headAngle:.02,marks,shoulders,pelvis,footQuat}
}

const atlasConfig={current:null};
const glows=[0xffc54e,0x58dbff].map(color=>new T.MeshBasicMaterial({color}));
const tones=[
 [0x191b22,0x677388,42], [0x343945,0x677587,27],[0x08090b,0x22252b,24],[0x515660,0xaebcc7,40],[0x141923,0xabc8da,124],[0xfc6324,0xfca754,46],[0x293c4e,0x78859e,45],[0x384654,0xa2c4d6,65]
].map(([color,specular,shininess])=>new T.MeshPhongMaterial({color,specular,shininess}));
S.add(new T.AmbientLight(0xebefff,.56));
for(const [color,k,v] of [[0xc9ddff,1.27,[-3,7,3]],[0xffdaa4,.81,[6,4,2]],[0xa8d1ff,.74,[1,2,-6]]]){
 const light=new T.DirectionalLight(color,k);light.position.set(...v);S.add(light);
}
const cachebox=new Map();
function roundedBox(l,h,w,r){
 const key=[l,h,w,r].join('_'); if(cachebox.has(key))return cachebox.get(key);
 const g=new T.BoxGeometry(l,h,w,8,8,8),p=g.attributes.position,n=g.attributes.normal;
 r=Math.min(r,l*.498,h*.498,w*.498);
 const limit=V(l*.5-r,h*.5-r,w*.5-r);
 for(let i=0;i<p.count;i++){
   let u=V().fromBufferAttribute(p,i);
   for(const k of ['x','y','z']){
     const L=limit[k]+r;
     const q=Math.abs(u[k])/L;
     u[k]=Math.sign(u[k])*(q<=.25?limit[k]*q*4:limit[k]+r*(q-.25)/.75)
   }
   const ctr=u.clone().clamp(limit.clone().negate(),limit);
   const norm=u.clone().sub(ctr).normalize();
   u=ctr.addScaledVector(norm,r);p.setXYZ(i,u.x,u.y,u.z);n.setXYZ(i,norm.x,norm.y,norm.z)
 }
 cachebox.set(key,g);return g;
}
function gear(o,pose){
 const accent=glows[+!!o.blue];
 const m=v=>typeof v==='number'?tones[v]:v;
 const block=(u,l,h,w,r,k,angle=0)=>{
    const a=obj(roundedBox(l,h,w,r),u,1,1,1);a.material=m(k);a.rotation.z=angle;return a
 };
 const bar=(u,v,l,k,w=l)=>{const a=seg(u,v,l,w,0,cyl,0);a.material=m(k);return a};
 const tilt=Math.atan(o.grade),deck=(x,y,z=0)=>V(x,y,z).applyAxisAngle(V(0,0,1),tilt);
 // Fixed motor chassis, rotating belt cover, side rails and an adjustable strut.
 block(V(0,-.557,0),4.31,.105,1.65,.042,0);
 block(deck(.06,-.147),4.61,.23,1.435,.096,2,tilt);
 block(deck(.06,-.031),4.53,.055,1.318,.025,0,tilt);
 for(let i=0;i<16;i++){
   const xp=-2.18+((i*34/12-o.phase*34+68)% (34/12*16))*(3.27/34);
   if(xp>1.91)continue;
   const t=bar(deck(xp,-.006,-.665),deck(xp,-.006,.665),.009,1)
 }
 for(let s of [1,-1]){
  const at=(x,y,z=.788)=>V(x,y,z*s),b=(x,y,z=.768)=>deck(x,y,z*s);
  block(at(-1.95,-.602),.505,.122,.267,.06,2);
  block(at(1.89,-.601),.67,.12,.28,.05,2);
  bar(b(1.36,-.11),at(1.68,-.525),.087,0);
  bar(b(1.34,-.097),b(1.56,-.48),.064,3);
  block(b(.041,-.127),4.597,.248,.18,.087,1,tilt);
  block(b(.049,-.042,.826),4.31,.053,.08,.024,3,tilt);
  block(b(.036,-.079,.856),4.148,.014,.014,.006,accent,tilt);
  for(let x of [-2.109,2.209]){
   bar(b(x,-.142,.847),b(x,-.142,.877),.084,2);
   bar(b(x,-.142,.875),b(x,-.142,.893),.047,3);
   bar(b(x,-.142,.892),b(x,-.142,.896),.022,2);
  }
  block(at(2.01,1.08),.182,3.25,.146,.068,1,-.025);
  block(at(2.103,1.44),.05,2.165,.11,.02,0,-.025);
  block(at(2.013,1.43,.862),.044,2.054,.015,.007,3,-.025);
  block(at(2.014,1.77,.871),.024,1.21,.008,.004,accent,-.025);
  block(at(2.04,.521),.232,.544,.195,.041,0,-.025);
  block(at(1.923,2.77,.66),.224,.26,.215,.055,1,-.34);
  bar(at(.775,2.716,.645),at(2.036,2.826,.645),.068,1);
  bar(at(.809,2.719,.645),at(1.326,2.761,.645),.071,2);
  for(let n=0;n<19;n++)bar(at(.826+n*.026,2.72+n*.0021,.645),at(.831+n*.026,2.721+n*.0021,.645),.072,0);
  bar(at(.799,2.718,.645),at(.812,2.719,.645),.072,accent);
  bar(at(1.32,2.762,.645),at(1.341,2.763,.645),.072,3);
  block(at(.774,2.717,.645),.066,.136,.136,.033,0);
  block(at(1.933,3.3,.681),.118,.47,.062,.028,1,-.42)
 }
 block(deck(2.043,.056),.618,.233,1.378,.104,1,tilt-.083);
 for(let i=0;i<11;i++)block(deck(1.827+i*.039,.169),.016,.016,.924,.008,2,tilt-.083);
 block(V(2.003,2.833,0),.292,.197,1.633,.083,0,-.08);
 block(V(1.947,3.245,0),.165,.797,1.35,.074,1,-.416);
 block(V(1.881,3.3,0),.074,.663,1.247,.035,4,-.416);
 for(let k=0;k<13;k++)block(V(1.831+.005*sin(k),3.296+.006*sin(k),-.386+k*.062),.024,.05+.047*sin(k*1.33),.021,.005,accent,-.416);
 block(V(1.801,2.889,0),.222,.052,1.38,.018,1,-.131);
 block(V(1.768,2.936,0),.108,.063,.188,.025,5,-.131);
 if(!o.mask && !o.sensor)return;
 const head=pose.marks.head;
 const headAt=(x,y,z=0)=>head.clone().add(V(x,y,z));
 // Breath analysis mask and its flow sensor. Keep left/right straps on the skull.
 for(let s of [1,-1]){
   for(let y of [.115,-.055]){
    const spots=[[-.272,y,.135],[-.21,y-.014,.225],[-.09,y-.031,.306],[.022,y-.052,.316],[.185,y-.069,.28],[.26,y-.081,.205]];
    for(let k=1;k<spots.length;k++){
      const p=spots[k-1],q=spots[k];
      bar(headAt(p[0],p[1],p[2]*s),headAt(q[0],q[1],q[2]*s),.018,7)
    }
   }
   const w=pose.marks[s>0?'wrist':'farWrist'],el=pose.marks[s>0?'el':'farEl'];
   bar(w.clone().lerp(el,.098),w.clone().lerp(el,.185),.108,accent)
 }
 let face=ball(headAt(.263,-.104),.17,.173,.24);face.material=tones[6];
 face=ball(headAt(.29,-.103),.162,.147,.223);face.material=tones[7];
 const nozzle=(v)=>headAt(v,-.103-(v-.29)*.352);
 bar(nozzle(.389),nozzle(.554),.103,1);bar(nozzle(.437),nozzle(.45),.107,accent);
 for(let i=0;i<4;i++)bar(nozzle(.472+i*.016),nozzle(.478+i*.016),.106,3);
 bar(nozzle(.551),nozzle(.609),.082,0);
 pose.marks.valve=nozzle(.609);
 pose.marks.deckL=deck(-2.18,-.043,.841);pose.marks.deckR=deck(2.18,-.043,.841);
 pose.marks.floorL=V(-2.21,-.662,.921);pose.marks.floorR=V(2.21,-.662,.921);
}
function atlasScene(kind,p,o={}){
 const {x=540,y=960,scale=220,angle=.35,tilt=.045,center=[0,2.13],opacity=0}=o;
 selectMale("kinetic");muscleStyle="off";xrayOpacity=0;time=p*2;window.audit=[];
 hideEquipment=true;
 const pose=atlasPose(kind,p,o);
 atlasConfig.current={kind,p,pose,o,markers:pose.marks};
 const ref=body(false,0,5,time,pose.arm,pose);
 gear(o,pose);hideEquipment=false;
 for(let i=j;i<pool.length;i++)pool[i].visible=false;
 const aim=V(...center);C.position.copy(aim).add(V(sin(angle)*14,14*tilt,cos(angle)*14));
 C.zoom=6/o.span;C.updateProjectionMatrix();C.lookAt(aim);C.updateMatrixWorld();R.render(S,C);
 const size=o.span*scale;
 c.drawImage(R.domElement,x-size/2,y-size/2,size,size);
 const project=v=>{let pt=v.clone().project(C);return [x+pt.x*size*.5,y-pt.y*size*.5]};
 const anchors=Object.fromEntries(Object.entries(pose.marks).map(([key,v])=>[key,project(v)]));
 atlasConfig.current=null;
 return {anchors,floor:project(V()),audit:window.audit};
}
