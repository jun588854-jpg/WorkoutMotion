// Frame-local FK. Arms have independent elbow and wrist joints; feet stay planted.
function atlasPose(kind,p,o={}){
 const press=kind==="press",flex=kind==="flex",swing=!!o.cheat;
 const hands={},elbows={},drive=swing?(o.drive??0):0,wind=swing?(o.wind??0):0;
 const lean=press?.035+drive*.425:.027+wind*.392-drive*.332;
 const bend=press?.075+.365*drive:.063+.351*wind-.038*drive;
 const hip=press?.113+.418*drive:.071+.565*wind+.036*drive;
 const A=V(0,.21665,0),K=A.clone().add(V(sin(bend),cos(bend),0).multiplyScalar(.998));
 const H=K.clone().add(V(-sin(hip),cos(hip),0).multiplyScalar(.9969));
 const D=H.clone().add(V(sin(lean),cos(lean),0).multiplyScalar(1.29));
 const headDir=V(sin(.067+.59*lean),cos(.067+.59*lean),0);
 function arm(d,s){
  let hand,elbow;
  const a=(press?.136:.039)+(press?.11*drive:.145*drive-.17*wind)+.026*p;
  if(flex){
    const alpha=-1.11+1.19*p,gamma=-1.23+3.205*p;
    const n=V(.297,0,s*.955).normalize();
    elbow=d.clone().addScaledVector(n,.755*cos(alpha)).add(V(0,.755*sin(alpha),0));
    hand=elbow.clone().add(V(.21,sin(gamma),s*cos(gamma)).setLength(.715))
  }else if(s<0)({hand,elbow}=relaxedArms(d,s));
  else{
    elbow=d.clone().add(V(sin(a),-cos(a),press?.192+.302*drive:.211).setLength(.755));
    const b=a+(press?.054+(1-p)*2.008:.045+p*2.317);
    hand=elbow.clone().add(V(sin(b),-cos(b),press?.115-.252*drive:.195-.047*p).setLength(.715));
  }
  hands[s]=hand;elbows[s]=elbow;return {hand,elbow}
 }
 function palm(h,s){
  if(s>0)secondSide(H,D,{K,A},D.clone().addScaledVector(headDir,.592),{elbow:elbows[-1],hand:hands[-1]});
  if(s<0&&!flex){restingHand(h,s);return}
  const dir=h.clone().sub(elbows[s]).normalize();
  const q=new T.Quaternion().setFromUnitVectors(V(1,0,0),dir);
  let i=j;
  if(flex){
    ball(h,.113,.108,.105);
    for(let k=0;k<4;k++){
      const z=(k-1.5)*.046;
      seg(h.clone().add(V(.018,.063,z)),h.clone().add(V(.079,.044,z)),.03,.032);
      seg(h.clone().add(V(.079,.044,z)),h.clone().add(V(.081,-.021,z)),.032,.029)
    }
    seg(h.clone().add(V(-.014,-.043,-.084*s)),h.clone().add(V(.069,-.038,-.06*s)),.045,.037)
  }else coverGrip(h,s,false);
  for(;i<j;i++){pool[i].position.sub(h).applyQuaternion(q).add(h);pool[i].quaternion.premultiply(q)}
 }
 function equipment(){
  if(flex)return;
  if(press){pressMachine22(hands[1],o);return}
  const h=hands[1];
  function ring(z,r,w,m){
    obj(cyl,h.clone().add(V(0,0,z)),r,w,r,m).rotation.x=pi/2
  }
  ring(0,.042,.912,3);
  for(let s of [1,-1]){
    ring(.145*s,.062,.028,graphite+2);
    ring(.208*s,.086,.082,graphite+1);
    const r=swing?.281:.191;
    ring(.313*s,r,.149,graphite);
    ring(.326*s,r+.004,.072,graphite+3);
    ring(.393*s,r-.016,.029,graphite+1);
    ring(.411*s,r-.026,.021,2);
    ring(.423*s,r*.551,.01,graphite);
    ring(.43*s,r*.387,.013,graphite+2);
    ring(.453*s,.061,.036,3);
  }
 }
 return {A,K,H,D,arm,palm,hands,elbows,headDir,headAngle:.125-lean*.49,equipment}
}

// Single-arm high pulley. The fixed-length cable rides two sheaves in the XY plane.
// Free-end travel includes the variable wrap angle on the first sheave.
function pressMachine22(hand,o={}){
  const iron=graphite,steel=graphite+1,gold=graphite+2,rubber=graphite+3;
  const z0=.735,y0=4.642,x0=1.304,r=.148,stackX=1.833;
  const block=(p,x,y,z,m=iron)=>obj(pad,p,x,y,z,m);
  const tube=(a,b,r,m=steel)=>seg(a,b,r,r,m,cyl,0);
  const axle=(p,r,d,m=steel)=>{obj(cyl,p,r,d,r,m).rotation.x=pi/2};
  const at=(x,y,z=0)=>V(x,y,z0+z);
  const near=at(x0,y0),far=at(stackX-r,y0);
  const ds=near.clone().sub(hand),d=Math.max(.001,Math.hypot(ds.x,ds.y));
  const t=Math.min(.9999,r/d),k=Math.sqrt(1-t*t);
  const normal=V((-ds.y*k-ds.x*t)/d,(ds.x*k-ds.y*t)/d,0);
  const contact=near.clone().addScaledVector(normal,r);
  const wrap=Math.atan2(-normal.x,normal.y);
  const cable=contact.clone().sub(hand);
  const lift=Math.max(0,Math.min(2.31,cable.length()+r*wrap-1.095));
  const dir=cable.normalize(),grip=(u,z=0)=>hand.clone().addScaledVector(dir,u).add(V(0,0,z));
  // The steel bow clears the palm on both sides. The rubber handle turns on a pin.
  axle(hand,.039,.384,steel);axle(hand,.049,.303,rubber);
  for(const s of [-1,1]){
    const a=grip(0,.174*s),b=grip(.124,.184*s),c1=grip(.242,.099*s),e=grip(.274);
    tube(a,b,.022);tube(b,c1,.022);tube(c1,e,.022);
    for(const p of [b,c1])ball(p,.022,.022,.022,steel);
    axle(a,.047,.039,iron);axle(grip(0,.197*s),.029,.012,gold);
  }
  tube(grip(.269),grip(.361),.036,steel);
  ball(grip(.349),.054,.054,.054,rubber);
  tube(grip(.355),grip(.401),.027,gold);
  tube(grip(.4),contact,.014,steel);
  const run=(a,b)=>tube(a,b,.014,steel);
  run(at(near.x,y0+r),at(far.x,y0+r));
  // Steel channel and outrigger feet with isolator pads.
  for(const sign of [-1,1]){
    const z=.459*sign;
    block(at(1.556,.096,z),1.266,.132,.139);
    for(const x of [.986,2.112])block(at(x,.059,z),.213,.118,.168,rubber);
    block(at(2.09,2.456,z),.159,4.632,.132);
    block(at(2.09,.292,z),.188,.275,.156,rubber);
    block(at(2.09,4.514,z),.177,.05,.148,gold);
    block(at(2.09,4.759,z),.197,.121,.167,rubber);
    tube(at(stackX,.17,.228*sign),at(stackX,4.577,.228*sign),.024,steel);
    block(at(1.692,y0,.109*sign),.955,.132,.062);
  }
  block(at(stackX,.151),.468,.139,1.033,iron);
  block(at(stackX,.246),.424,.054,.719,rubber);
  block(at(2.064,4.656),.202,.194,1.051);
  block(at(stackX,4.545),.151,.088,.704,iron);
  // The selected plates separate as one mass. The lower stack stays on its stop.
  const first=o.ice===1?8:6,count=12,dy=.111;
  for(let n=0;n<count;n++){
    const y=.329+n*dy+(n>=first?lift:0);
    block(at(stackX,y),.443,.102,.701,n===first?iron:rubber);
    block(at(stackX-.032,y,.353),.109,.032,.011,n===first?gold:iron);
    if(n===first){
      axle(at(stackX-.032,y,.381),.028,.074,steel);
      axle(at(stackX-.032,y,.433),.052,.05,gold);
    }
  }
  const linkY=.329+dy*(count-1)+.067+lift;
  block(at(stackX,linkY),.336,.062,.622,iron);
  tube(at(stackX,linkY),at(stackX,linkY+.107),.047,steel);
  run(at(stackX,linkY+.101),at(stackX,y0));
  for(const pivot of [near,far]){
    axle(pivot,r,.095,rubber);
    for(const s of [-1,1]){
      const cap=t=>pivot.clone().setZ(z0+s*t);
      axle(cap(.055),r+.011,.021,iron);
      axle(cap(.068),r*.827,.008,rubber);
      axle(cap(.08),r*.429,.038,steel);
      axle(cap(.148),r*.414,.024,rubber);
      axle(cap(.165),r*.303,.017,gold);
      axle(cap(.178),r*.157,.012,steel);
    }
  }
}

function atlasMuscle({H,D,d,el,anatomy,add,weight}){
 const state=atlasConfig.current,{kind,pose,o,p}=state;
 const {humerus,inside,flex}=anatomy;
 const anterior=kind==='flex'?inside.clone():V(-humerus.y,humerus.x,0).normalize();
 if(kind!=='flex'&&anterior.x<0)anterior.negate();
 const posterior=kind==='press'||o.posterior;
 const lat=humerus.clone().cross(anterior).normalize();
 if(lat.z<0&&kind!=='flex')lat.negate();
 if(posterior)anterior.negate();
 const contraction=posterior?1-flex:flex;
 const point=t=>d.clone().lerp(el,t).addScaledVector(anterior,.098+.018*contraction).addScaledVector(lat,kind==='flex'?-.025:.052);
 const b=point(.541-.047*contraction),h=pose.hands[1];
 state.markers={el,d,h,b,bb:V(b.x,b.y,-b.z),p65:point(.65),p55:point(.55),hip:H,ank:pose.A,elFront:el.clone().setZ(h.z),edge:h.clone().setZ(h.z+.45)};
 weight(state.far&&!o.both?0:o.active??1);
 for(const s of [-1,1]){
  const n=anterior.clone().multiplyScalar(.862).addScaledVector(lat,.507*s).normalize();
  const center=d.clone().lerp(el,.57-.067*contraction+.013*s).addScaledVector(n,.079+.028*contraction);
  add(center,humerus.clone().addScaledVector(lat,-s*.087),n,.322-.068*contraction+.011*s,.071+.014*contraction,.067+.017*contraction,.61+.355*contraction,s*.111,.09,'arm');
 }
}
