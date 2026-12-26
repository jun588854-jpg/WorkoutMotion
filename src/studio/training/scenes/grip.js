// Standing isolations and dumbbell press. p is the normalized joint excursion.
// The shoulder and ankle offsets below match the kinetic figure drawn in body().
function atlasExtra(kind,p) {
  p=cl(p);
  const lift=kind==="calf"?p:0;
  const footAngle=-.66*lift;
  function height(t) {
    const mesh=studioBody.foot.attributes.position;
    const a=1.12*sin(t), b=cos(t);
    let h=0;
    for(let i=0;i<mesh.count;i++)
      h=Math.max(h,a*mesh.getX(i)+b*(.21665-mesh.getY(i)));
    return h;
  }
  // No-slip roll around the actual sole. Horizontal travel is the integral
  // of ankle height with respect to the changing foot pitch.
  const pitch=-footAngle, y=pitch?height(pitch):.21665;
  const dx=pitch?pitch*(.21665+4*height(.5*pitch)+y)/6:0;
  const A=V(dx,y,0);
  const link=(a,r)=>V(sin(a)*r,cos(a)*r,0);
  const K=A.clone().add(link(.075+.065*lift,Math.sqrt(1-.061**2)));
  const H=K.clone().add(link(-.045+.068*lift,Math.sqrt(1-.079**2)));
  const lean=kind==="press"?-.033:.045+.025*lift;
  const D=H.clone().add(link(lean,1.29));
  const grips=[];
  function arm(sh,s) {
    const upper=.755, lower=.715;
    let u,v;
    if(kind==="calf"){
      u=V(-.049,-.97,.242*s).setLength(upper);
      v=V(.21,-.97,.053*s).setLength(lower);
    } else if(kind==="curl"){
      const a=.265+2.17*p;
      u=V(.079+.064*p,-.94,.318*s).setLength(upper);
      v=V(sin(a),-cos(a),.04*s).setLength(lower);
    } else if(kind==="press"){
      // The elbows travel just in front of the torso, then move inwards
      // under the bells as the arms straighten above the head.
      const a=-.30+1.62*p, inward=.055+.142*sin(pi*p)-.061*p;
      u=V(.34*cos(a),sin(a),.94*s*cos(a)).setLength(upper);
      v=V(.076-.13*p,1,-s*inward).setLength(lower);
    } else if(kind==="raise"){
      const a=.211+1.38*p;
      u=V(.19*sin(a),-cos(a),.982*s*sin(a)).setLength(upper);
      v=V(.21+.24*sin(a),-cos(a-.095),.893*s*sin(a-.095)).setLength(lower);
    } else throw Error("Unknown atlas isolation "+kind);
    const elbow=sh.clone().add(u), hand=elbow.clone().add(v);
    if(kind!=="calf"){
      // Orient the grip and the dumbbell together in the wrist frame.
      const x=v.clone().normalize();
      const axis=kind==="raise"?V(-s,0,.24):kind==="curl"?V(-.39*s*(1-p),0,1):V(-.24*s*(1-p),0,1);
      const z=axis.addScaledVector(x,-axis.dot(x)).normalize();
      const q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,z.clone().cross(x),z));
      grips.push({hand,q,s});
    }
    return {hand,elbow};
  }
  function rotateFrom(first,center,q){
    for(let m=first;m<j;m++){
      pool[m].position.sub(center).applyQuaternion(q).add(center);
      pool[m].quaternion.premultiply(q);
    }
  }
  function palm(hand,s){
    if(kind==="calf")return restingHand(hand,s);
    const i=j;
    coverGrip(hand,s,false);
    rotateFrom(i,hand,grips.find(g=>g.s===s).q);
  }
  function equipment(){
    for(const {hand,q} of grips){
      const i=j;
      gymParts.dumbbell(hand);
      rotateFrom(i,hand,q);
    }
  }
  return {A,K,H,D,footAngle,arm,palm,equipment,headDir:V(0,1,0),headAngle:.097};
}

// Forearm, palm, metal weights and dynamometer share the same rotating wrist frame.
function atlasPose(kind,p,o={}) {
 const train=kind==='meter',chair=kind==='chair'||train,base=atlasExtra('calf',0);
 if(chair){
   base.H=V(-.5,1.217,0);base.K=V(.497,1.217,0);base.A=V(.549,.219,0);
   base.D=V(-.51,2.507,0);base.headAngle=.055;
 }
 const {H,D,K,A}=base,hands={},elbows={},rot={},ax={};
 function arm(sh,s){
   const a=train?(.17453+1.570796*p):.26+2.065*p;
   const u=V(train?.046:.07+.041*p,-1,s*(chair?.351:.335)).setLength(.755);
   const elbow=sh.clone().add(u),v=V(sin(a),-cos(a),.049*s).setLength(.715);
   const hand=elbow.clone().add(v);
   const x=v.clone().normalize(),z=V(-s*(train?0:.173)*(1-p),0,1);
   z.addScaledVector(x,-z.dot(x)).normalize();
   hands[s]=hand;elbows[s]=elbow;ax[s]=x;
   rot[s]=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,z.clone().cross(x),z));
   return {hand,elbow};
 }
 function rotate(i,v,q){
  for(;i<j;i++){pool[i].position.sub(v).applyQuaternion(q).add(v);pool[i].quaternion.premultiply(q)}
 }
 function palm(hand,s){const i=j;coverGrip(hand,s,false);rotate(i,hand,rot[s]);}
 function equipment(){
   for(const s of [-1,1]){
    if(kind==='weight'||(kind==='mix'&&s===1)){
      const first=j;gymParts.dumbbell(hands[s]);rotate(first,hands[s],rot[s])
    }
   }
   if(!chair)return;
   const iron=graphite,steel=graphite+1,gold=graphite+2,mat=graphite+3;
   const cube=(x,y,z,w,h,d,m=iron)=>obj(pad,V(x,y,z),w,h,d,m);
   const bearing=(x,y,z,r,d,m=steel)=>{obj(cyl,V(x,y,z),r,d,r,m).rotation.x=pi/2};
   cube(-.27,.859,0,1.046,.166,1.06,mat);cube(-.28,.71,0,.858,.128,.66);
   cube(-.861,1.78,0,.187,1.632,.98,mat);cube(-.983,1.71,0,.11,1.62,.59);
   cube(-.885,2.81,0,.15,.562,.659,mat);
   for(const z of [-.39,.39]){
     cube(-.32,.072,z,1.422,.144,.185);
     for(let x of [-.676,.088])cube(x,.39,z,.123,.56,.136,steel);
   }
   if(!train)return;
   for(const s of [-1,1]){
     const h=hands[s],a=elbows[s],z=s*1.018;
     cube(a.x-.235,.101,z,1.046,.183,.286);
     cube(a.x-.297,a.y*.5,z,.18,a.y,.205);
     cube(a.x-.146,a.y,z,.577,.306,.215);
     bearing(a.x,a.y,z,.22,.236,mat);bearing(a.x,a.y,z+s*.14,.192,.041,iron);
     const v=a.clone().lerp(h,.52).setZ(z+s*.16);
     const beam=cube(v.x,v.y,v.z,.718,.085,.065,steel);beam.rotation.z=Math.atan2(h.y-a.y,h.x-a.x);
     bearing(a.x,a.y,z+s*.21,.143,.08,iron);
     bearing(a.x,a.y,z+s*.255,.116,.02,gold);
     bearing(a.x,a.y,z+s*.27,.088,.023,mat);
     bearing(a.x,a.y,z+s*.286,.035,.041,steel);
     bearing(h.x,h.y,s*.93,.029,.51,steel);
     bearing(h.x,h.y,s*1.19,.061,.062,gold);
   }
 }
 return {...base,arm,palm,equipment,hands,elbows}
}

function atlasMuscle({H,D,b,k,a,d,el,anatomy,add,weight}){
 const {kind,p,pose,o}=atlasConfig.current;
 if(kind==="raise")return;
 const {humerus,inside,flex,radius}=anatomy;
 const lat=humerus.clone().cross(inside).normalize();if(lat.z<0)lat.negate();
 const head=D.clone().add(V(0,.592,0));
 const point=t=>d.clone().lerp(el,t).addScaledVector(inside,.095+.027*flex).addScaledVector(lat,.063);
 const belly=point(.545-.05*flex);
 atlasConfig.current.markers={el,d,head,h:pose.hands[1],other:pose.hands[-1],b:belly,bb:V(belly.x,belly.y,-belly.z),p50:point(.5),p60:point(.60),p70:point(.7),wrist:el.clone().lerp(pose.hands[1],.83),hinge:V(el.x,el.y,1.30),knob:V(pose.hands[1].x,pose.hands[1].y,1.19)};
 weight(o.active??1);
 for(const s of [1,-1]){
   const n=inside.clone().multiplyScalar(.861).addScaledVector(lat,.509*s).normalize();
   const center=d.clone().lerp(el,.556-.06*flex+.014*s).addScaledVector(n,.08+.024*flex);
   add(center,humerus.clone().addScaledVector(lat,-s*.089),n,.307-.073*flex+.01*s,.069+.014*flex,.061+.017*flex,.54+.4*p,s*.114,.091,'arm');
 }
}

const atlasConfig={current:null};
function atlasScene(kind,p,o={}){
 const {x=540,y=960,scale=220,angle=.4,tilt=.045,center=kind==='pull'?[0,3.01]:kind==='push'?[0,1.1]:kind==='burpee'?[0,2.965]:[0,2.13],opacity=1,highlight="both"}=o;
 selectMale("kinetic");muscleStyle=opacity?"xray":"off";xrayOpacity=opacity;time=p*2;window.audit=[];
 let pose=null,ref,anchor; hideEquipment=kind!=='squat';
 if(['calf','raise','press'].includes(kind))pose=atlasExtra(kind,p);else pose=atlasPose(kind,p,o);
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
 const anchors=Object.fromEntries(Object.entries(atlasConfig.current.markers||{}).map(([key,v])=>[key,project(v)]));
 atlasConfig.current=null;
 return {anchors,plate:pose?.B?project(pose.B.clone().setZ(1.52)):null,bar:pose?.B?project(pose.B):null,hip:project(ref.H),knee:project(ref.K),shoulder:project(ref.D),floor:project(V()),ground:project(V(pose?.A.x??0,0,0)),audit:window.audit};
}
