// A single person, two independent extensions. "left" is screen-left when
// looking at the participant. 0 = 90 degrees of flexion, 1 = full extension.
function atlasPose(kind,p,o={}){
 const H=V(0,1.55,0),D=V(-.223,2.82,0);
 const K=V(.997,H.y,0),headDir=V(.056,.99843,0);
 const hands={},elbows={},legs={};
 for(const s of [1,-1]){
   const u=cl((s>0?o.left:o.right)??p),pitch=u*.5*pi;
   const lift=V(sin(pitch),-cos(pitch),0),forward=V(cos(pitch),sin(pitch),0);
   const load=cl((s>0?o.blue:o.gold)??ease(u*8));
   const A=K.clone().addScaledVector(lift,.998);
   const at=(r,h=0,z=.335)=>K.clone().addScaledVector(lift,r).addScaledVector(forward,h).setZ(s*z);
   legs[s]={s,u,pitch,lift,forward,load,K,A,at,
     knee:K.clone().setZ(s*.287),ankle:A.clone().setZ(s*.348),hub:at(0,0,.894),pad:at(.756,.227)};
 }
 const footQuat=s=>new T.Quaternion().setFromAxisAngle(V(0,0,1),legs[s].pitch-.086);
 function arm(sh,s){
   const hand=V(.218,H.y+.062,.687*s),dir=hand.clone().sub(sh),l=dir.length();
   dir.normalize();const v=V(-1,-.37,.285*s);v.addScaledVector(dir,-v.dot(dir)).normalize();
   const d=(.755**2-.715**2+l*l)/(2*l);
   const elbow=sh.clone().addScaledVector(dir,d).addScaledVector(v,Math.sqrt(Math.max(0,.755**2-d*d)));
   hands[s]=hand;elbows[s]=elbow;return {hand,elbow}
 }
 function palm(h,s){
   if(s>0)secondSide(H,D,legs[-1],D.clone().addScaledVector(headDir,.592),{elbow:elbows[-1],hand:hands[-1]});
   coverGrip(h,s,false);
 }
 function equipment(){leg24Machine(H,legs,o)}
 return {A:legs[1].A,K,H,D,arm,palm,footAngle:0,footQuat,headDir,headAngle:-.116,farLeg:legs[-1],legs,equipment}
}

// Stylised dual dynamometer. The lever arms rotate independently about
// the projected knee centres. Distances follow the IP character's scale.
const machine24Parts=(()=>{
 const finish=(color,spec,edge)=>{
   const m=new T.ShaderMaterial({
    vertexShader:'varying vec3 N;void main(){N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 N;void main(){
       vec3 n=normalize(N);
       float top=dot(n,normalize(vec3(-.42, .83,.46)));
       float reflected=pow(1.-abs(n.z),2.25);
       float reflection=exp(-pow(abs(n.y-.32)*11.,2.))*.28+exp(-pow(abs(n.y+.56)*21.,2.))*.15;
       float fill=pow(max(0.,dot(n,normalize(vec3(.92,.24,.16)))),6.);
       vec3 paint=vec3(${color})*(.58+.61*max(0.,top)+.08*n.y);
       vec3 rim=vec3(.79,.87,1.)*reflected*${edge}*(.75+.25*n.y);
       vec3 gloss=vec3(.94,.96,1.)*${spec}*pow(max(0.,dot(n,normalize(vec3(-.27,.72,.61)))),14.);
       gl_FragColor=vec4(paint+rim+gloss+vec3(.805,.889,1.)*reflection*${spec}+vec3(.84,.66,.43)*fill*${spec}*.67,1.);
    }`
   });M.push(m);return M.length-1
 };
 const steel=finish([.418,.444,.483],.338,.374),
 iron=finish([.201,.217,.263],.123,.224),
 pan=finish([.103,.107,.127],.053,.164),
 padMat=finish([.142,.14,.151],.073,.217),
 edge=finish([.285,.263,.222],.145,.138),
 pin=finish([.774,.603,.334],.296,.164),
 ice=finish([.313,.847,.977],.179,.115),
 amber=finish([1.,.755,.263],.18,.108);
 const barrel=sectionMesh([[-.5,.005,.005],[-.5,.866,.866],[-.487,.971,.971],[-.46,1,1],[.46,1,1],[.487,.971,.971],[.5,.866,.866],[.5,.005,.005]],'y');
 const hex=new T.CylinderGeometry(1,1,1,6),ring=new T.TorusGeometry(1,.057,8,56);
 [hex,ring].forEach(g=>studioMeshes.add(g));
 return {steel,iron,pan,padMat,edge,pin,ice,amber,barrel,hex,ring};
})();
function leg24Machine(H,legs,o={}){
 const {steel,iron,pan,padMat,edge,pin,ice,amber,barrel,hex,ring}=machine24Parts;
 const part=(p,w,h,d,m=iron,a=0)=>{const l=obj(pad,p,w,h,d,m);l.rotation.z=a;return l};
 const beam=(a,b,h,d,m=iron)=>{
   const line=b.clone().sub(a), l=part(a.clone().lerp(b,.5),line.length(),h,d,m);
   l.quaternion.setFromUnitVectors(V(1,0,0),line.normalize());return l;
 };
 const axle=(p,r,w,m,g=cyl)=>{const l=obj(g,p,r,w,r,m);l.rotation.x=pi/2;return l};
 const rim=(p,r,m)=>obj(ring,p,r,r,r,m);
 const bolt=(p,r,s)=>{axle(p,r,.022,pan);axle(p.clone().add(V(0,0,s*.016)),r*.75,.017,steel,hex)};
 const post=(p,r,h,m)=>obj(cyl,p,r,h,r,m);
 // H-shaped base and the central telescoping column.
 for(const x of [-.64,1.045]){
  part(V(x,.109,0),.214,.137,1.863);
  for(const s of [1,-1]){
   part(V(x,.085,.878*s),.246,.163,.209,pan);
   part(V(x,.116,.966*s),.205,.061,.034,iron);
   part(V(x,.11,.763*s),.218,.14,.027,edge);
  }
 }
 part(V(.192,.163,0),1.86,.161,.214,iron);
 part(V(.13,.241,0),.526,.112,.483,iron);
 post(V(.13,.51,0),.174,.489,iron);post(V(.13,.686,0),.185,.054,pan);
 post(V(.13,.75,0),.181,.038,edge);post(V(.13,.893,0),.121,.269,steel);
 post(V(.13,1.034,0),.167,.071,pan);
 for(let i=0;i<3;i++)axle(V(.13,.828+i*.057,.121),.013,.008,pan);
 axle(V(.13,.65,.189),.033,.151,steel);axle(V(.13,.65,.274),.051,.037,pin);
 part(V(.15,1.097,0),.92,.105,.677);
 beam(V(-.64,.165,0),V(-.319,1.122,0),.172,.234);
 part(V(.19,1.155,0),1.09,.088,.971,pan);
 part(V(.19,1.207,0),1.082,.018,.973,edge);
 part(V(.195,1.257,0),1.113,.196,1.033,padMat);
 const lean=Math.atan2(.223,1.27);
 beam(V(-.352,1.124,0),V(-.702,3.027,0),.122,.316);
 part(V(-.549,2.191,0),.103,1.784,.777,iron,lean);
 part(V(-.451,2.205,0),.183,1.802,.924,padMat,lean);
 part(V(-.617,3.135,0),.208,.212,.648,padMat,lean);
 for(const s of [1,-1]){
   const leg=legs[s],at=leg.at,accent=leg.load>.04?(s===1&&!o.allGold?ice:amber):edge;
   const pt=(x,y,z)=>V(x,y,z*s);
   // Seat hinge and grips. Padding is aligned to the four fingers.
   axle(pt(-.334,1.15,.369),.102,.089,iron);bolt(pt(-.334,1.15,.418),.049,s);
   part(pt(.15,1.102,.465),.169,.102,.38,iron);
   beam(pt(.144,1.09,.58),pt(.218,1.612,.58),.091,.088);
   axle(pt(.218,1.612,.678),.037,.366,steel);
   axle(pt(.218,1.612,.699),.053,.289,pan);
   axle(pt(.218,1.612,.843),.057,.019,pin);axle(pt(.218,1.612,.864),.055,.019,iron);
   // The drive housing stays stationary outside the path of the shin.
   const z=.786;
   part(pt(.968,.587,z),.152,.854,.125,iron);
   part(pt(.968,.997,z),.166,.095,.14,pan);
   part(pt(.968,1.209,z),.09,.351,.086,steel);
   beam(pt(.976,.243,z),pt(.585,.937,z),.096,.109);
   beam(pt(.586,.93,z),pt(.953,1.42,z),.138,.11);
   part(pt(.593,.949,.612),.148,.138,.445,iron);
   part(pt(.558,1.017,.429),.16,.124,.135);
   bolt(pt(.6,.954,.843),.037,s);
   axle(at(0,0,z),.187,.169,iron,barrel);
   axle(at(0,0,.871),.156,.026,pan);
   rim(at(0,0,.889),.134,accent);
   axle(at(0,0,.893),.103,.032,steel);
   axle(at(0,0,.913),.076,.023,iron);
   bolt(at(0,0,.928),.04,s);
   // A short-radius crank, an adjustable square tube, and an independent cuff.
   axle(at(0,0,.64),.124,.138,pan);
   axle(at(0,0,.63),.135,.048,iron);
   beam(at(0,0,.625),at(.23,.227,.625),.114,.099,iron);
   beam(at(.214,.227,.625),at(.485,.227,.625),.104,.096,iron);
   beam(at(.427,.227,.625),at(.758,.227,.625),.056,.057,steel);
   axle(at(.223,.227,.625),.071,.113,iron);bolt(at(.223,.227,.685),.032,s);
   part(at(.472,.227,.625),.039,.117,.116,pan,leg.pitch-pi/2);
   axle(at(.407,.227,.694),.032,.048,pin);
   axle(at(.756,.227,.421),.045,.544,steel);
   axle(at(.756,.227,.335),.119,.421,padMat,barrel);
   for(const t of [.152,.521])axle(at(.756,.227,t),.12,.025,accent);
   axle(at(.756,.227,.628),.082,.117,iron);bolt(at(.756,.227,.692),.042,s);
   // U-shaped restraint behind each lower shin. A flush black strap wraps
   // around the calf to the padded front support.
   const cuff=at(.756,0,.334);
   const band=obj(cyl,cuff,.124,.12,.121,pan);band.rotation.z=leg.pitch;
   for(const t of [.22,.447])part(at(.756,.095,t),.048,.121,.225,pan,leg.pitch+pi/2);
   part(at(.756,.074,.465),.083,.095,.026,steel,leg.pitch);
   part(at(.756,.074,.481),.048,.063,.019,pan,leg.pitch);
 }
}

// The superficial bellies converge on the patella. The fourth head lies
// underneath the rectus femoris. Colours identify the tested side only.
function atlasMuscle({b,k,add,weight}){
 const st=atlasConfig.current,leg=st.pose.legs[st.far?-1:1];
 if(!leg.load)return;
 const axis=k.clone().sub(b).normalize(),up=V(0,1,0),side=axis.clone().cross(up).normalize();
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
 const {x=540,y=960,scale=252,angle=1.18,tilt=.24,center=[.43,1.9,0],opacity=1,span=4.5}=o;
 selectMale("kinetic");muscleStyle=opacity?"xray":"off";xrayOpacity=opacity;window.audit=[];
 hideEquipment=true;
 const pose=atlasPose(kind,p,o),markers={};
 for(const [s,name] of [[1,'left'],[-1,'right']]){
   const leg=pose.legs[s];
   markers[name+'Quad']=V(.514,pose.H.y+.202,s*.26);
   markers[name+'Knee']=leg.knee;
   markers[name+'Ankle']=leg.ankle;
   markers[name+'Hub']=leg.hub;
   markers[name+'Pad']=leg.pad;
   markers[name+'Tip']=leg.at(.756,.227,.74);
   markers[name+'Heel']=leg.at(1.19,-.08,.348);
   markers[name+'Toe']=leg.at(1.194,.386,.348);
   markers[name+'Hip']=pose.H.clone().setZ(s*hipSpan());
 }
 atlasConfig.current={kind,p,pose,o,markers};
 body(false,0,5,p*2,pose.arm,pose);
 if(!o.clean)pose.equipment();
 hideEquipment=false;
 for(let i=j;i<pool.length;i++)pool[i].visible=false;
 const aim=V(...center);
 C.position.copy(aim).add(V(sin(angle)*14,14*tilt,cos(angle)*14));
 C.zoom=6/span;C.updateProjectionMatrix();C.lookAt(aim);C.updateMatrixWorld();R.render(S,C);
 const size=span*scale;
 c.drawImage(R.domElement,x-size/2,y-size/2,size,size);
 const project=v=>{let pt=v.clone().project(C);return [x+pt.x*size*.5,y-pt.y*size*.5]};
 const anchors=Object.fromEntries(Object.entries(markers).map(([key,v])=>[key,project(v)]));
 atlasConfig.current=null;
 return {anchors,hip:project(pose.H),knee:project(pose.K),shoulder:project(pose.D),floor:project(V()),ground:project(V(.43,0,0)),audit:window.audit};
}
