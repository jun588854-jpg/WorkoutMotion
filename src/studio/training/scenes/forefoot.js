// Distance convention: the 4.3-unit avatar represents an adult of about 172 cm.
// Smooth sock-like IP foot with an articulated forefoot and a raised arch.
// The contact patch, ankle and ruler all use the same geometry.
const cm45=.025,rig45={};
function feet45(){
 if(rig45.sol)return rig45;
 const segments=[
 [-.191,.116,.116,.001],[-.183,.078,.164,.065],[-.16,.034,.211,.104],[-.124,.009,.244,.126],[-.077,0,.267,.133],[-.019,0,.29,.138],[.046,.0005,.294,.134],[.096,.004,.27,.127],[.171,.014,.204,.12],[.234,.012,.168,.13],[.315,.001,.152,.145],[.356,0,.141,.146],[.397,0,.131,.145],[.447,.002,.12,.129],[.495,.011,.107,.103],[.529,.028,.093,.077],[.545,.044,.079,.046],[.55,.062,.062,.001]];
 const [bottom,top,width]=[1,2,3].map(i=>new T.CatmullRomCurve3(segments.map(row=>V(row[0],row[i],0)),false,'catmullrom',.44));
 const rings=137,sides=64,ps=[],index=[],r=[];
 for(let i=0;i<rings;i++){
   const t=i/(rings-1),{x,y}=bottom.getPoint(t),hi=top.getPoint(t).y,w=width.getPoint(t).y;
   const lo=Math.max(y,0);
   r.push({x,y:lo-.21665});
   for(let k=0;k<sides;k++){
    const b=k/sides*2*pi,sy=cos(b),cy=sin(b),v=sy<0?-Math.pow(-sy,.61):sy;
    const h=mix(lo,hi,.5+.5*v),sw=w*(1-.083*sy);
    ps.push(x,h-.21665,-sw*cy);
    const a=i*sides+k,d=i*sides+(k+1)%sides;
    if(i>0)index.push(a-sides,a,d,d,d-sides,a-sides)
   }
 }
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(ps,3));geometry.setIndex(index);
 const soles=[geometry,geometry.clone()];
 const materials=[0,1].map(side=>new T.ShaderMaterial({
  uniforms:{accent:{value:V(1,.65,.19)},back:{value:side===0?.68:1}},
  vertexShader:`varying vec3 N,P,B;void main(){N=normalMatrix*normal;P=position;B=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 N,P,B;uniform vec3 accent;uniform float back;
  void main(){
    vec3 n=normalize(N);
    float rim=pow(1.-abs(n.z),2.6);
    float key=max(0.,dot(n,normalize(vec3(.58,.88,.31))));
    vec3 shade=vec3(.093,.103,.128)+vec3(.159,.165,.185)*key*key+vec3(.55,.58,.66)*rim*(.56+.34*n.y);
    float h=P.y+.21665;
    float knit=0.005*sin(P.x*712.)*sin(P.y*575.);
    float graphite=smoothstep(.001,.035,B.y);
    float gloss=(1.-smoothstep(.003,.0065,abs(h-.032-.005*sin(13.*P.x))))*(1.-smoothstep(.39,.5,P.x));
    float taper=smoothstep(-.189,-.149,P.x)*(1.-smoothstep(.17,.34,P.x));
    shade*=mix(.5,1.,graphite);
    shade+=knit*vec3(.52,.54,.7);
    shade+=accent*(gloss*taper*.21+pow(max(0.,dot(n,normalize(vec3(-.87,-.3,.29)))),3.)*.072);
    gl_FragColor=vec4(shade*back,1.);
  }`
 }));
 // Flexion rotates the toe pad back towards the belt on toe-off.
 const bend=(x,angle)=>{
    let u=cl((x-.275)/.122);return Math.min(.66,Math.max(0,-angle-.057))*(u*u*(3-2*u));
 };
 const rel=(x,y,a)=>{
    const k=bend(x,a),dx=x-.34,dy=y+.20665;
    const u=.34+dx*cos(k)-dy*sin(k),v=-.20665+dx*sin(k)+dy*cos(k);
    return [u*cos(a)-v*sin(a),u*sin(a)+v*cos(a)]
 };
 const support=a=>{
   let j=0,h=-99;for(let i=0;i<rings;i++){
    let y=-rel(r[i].x,r[i].y,a)[1];if(y>h+.000001){j=i;h=y}
   }
   return [h,j]
 };
 const edge=320,dh=.0025,h=new Float64Array(960),dx=new Float64Array(960);
 // Integrate the no-slip constraint at the active support point, including toe flex.
 for(let i=0;i<h.length;i++){
   const a=(i-edge)*dh;
   let [b,id]=support(a);h[i]=b;
   if(i){
      const f=r[id],X=t=>rel(f.x,f.y,t)[0];
      dx[i]=dx[i-1]+X(a-dh)-X(a);
   }
 }
 const sol=a=>{
   let j=cl((a/dh+edge)/(h.length-1.00001))*(h.length-1.00001),i=j|0;
   return [mix(h[i],h[i+1],j-i),mix(dx[i],dx[i+1],j-i)-dx[edge]];
 };
 // Calibrate on the actual bottom surface of the heel (not the ankle centre).
 const heelClear=a=>sol(a)[0]+rel(-.077,-.21665,a)[1];
 let lo=0,hi=.2;for(let i=0;i<32;i++){const mid=(lo+hi)*.5;if(heelClear(-mid)<cm45)lo=mid;else hi=mid}
 function paint(s,A,o,leg){
   const angle=leg.footAngle,idx=s<0?0:1,g=soles[idx],p=g.attributes.position;
   for(let i=0;i<p.count;i++){
    const x=ps[i*3],y=ps[i*3+1],k=bend(x,angle),dx=x-.34,dy=y+.20665;
    p.setXYZ(i,.34+dx*cos(k)-dy*sin(k),-.20665+dx*sin(k)+dy*cos(k),ps[i*3+2])
   }
   p.needsUpdate=true;g.computeVertexNormals();
   const m=obj(g,A,1,1,1);m.rotation.z=angle;m.material=materials[idx];m.userData.isShoe=true;
   materials[idx].uniforms.accent.value.copy(o.blue?V(.33,.84,1):V(1,.65,.19));
 }
 return Object.assign(rig45,{sol,rel,paint,low:-hi});
}

// Orthographic heel and forefoot markers come from the exact pose used by the renderer.
// Gaits differ in stance duration, swing path and cadence. Both sides share belt speed.
function atlasPose(kind,p,o){
 const {blue,run,phase}=o,gear=feet45(),len=run?5.38:3.81/(blue?1:1.076);
 const step=run?.357:.63,td=blue?(run?.204:.205):gear.low,dip=blue?0:gear.low;
 const first=run?.685:blue?.851:.735;
 const cycle=p*2*pi,roll=cos(cycle+.12);
 const L1=.995,L2=.996;
 const hx=-.012+.021*sin(2*cycle-.37);
 const H=V(hx,run?2.022-.129*cos(2*cycle-2.07):2.077-.066*cos(2*cycle-.62),0);
 if(!blue)H.y+=run?.011:.021;
 const transition=(u,a,b)=>ease((u-a)/(b-a));
 const blend=(a,b,s,t,v,h)=>a+(b-a)*v*v*(3-2*v)+v*(1-v)*h*((1-v)*s-v*t);
 function foot(u){
   const peak=run?-1.06:-.854;
   let x=first-len*u,h=0,pitch=mix(td,dip,transition(u,0,run?.103:.109));
   pitch=mix(pitch,peak,transition(u,step*(run?.496:.576),step));
   if(u>step){
     let v=(u-step)/(1-step);
     x=blend(first-len*step,first,-len,-len,v,1-step);
     if(run)x-=.2*sin(v*pi)**2*(.8+2.39*cos(v*pi));
     pitch=peak-(run?.318:.16)*transition(v,0,.19);
     pitch=mix(pitch,td,transition(v,.19,run?.881:.872));
     h=(run?.679:.165)*sin(v*pi)*(.85+(run?.67:.39)*cos(v*pi));
   }
   const [bh,delta]=gear.sol(pitch);
   const A=V(x+delta,bh+h,0);
   const maxH=A.y+Math.sqrt(Math.max(0,(L1+L2-.011)**2-(A.x-hx)**2));
   H.y=.5*(H.y+maxH-Math.hypot(H.y-maxH,.026));
   return {A,footAngle:pitch,h,u}
 }
 const near=foot(p),far=foot((p+.5)%1);
 const marks={};
 function knee(leg,side){
   const v=leg.A.clone().sub(H),d=v.length(),r=(L1*L1+d*d-L2*L2)/(2*d);
   leg.K=H.clone().addScaledVector(v,r/d).addScaledVector(V(-v.y,v.x), Math.sqrt(Math.max(0,L1*L1-r*r))/d);
   const tag=side<0?'far':'';
   const pt=(x,y=0)=>leg.A.clone().add(V(...gear.rel(x,y-.21665,leg.footAngle))).setZ(.348*side);
   const at=(key,p)=>marks[tag+key]=p;
   at('K',leg.K.clone().setZ(.287*side));at('A',leg.A.clone().setZ(.348*side));
   at('toe',pt(.493,.017)); at('ball',pt(.39)); at('heel',pt(-.077));
   at('arch',pt(.142,.018)); at('floor',marks[tag+'heel'].clone().setY(0));
   const fraction=cl(leg.u/step),cop=blue?-.077+.54*transition(fraction,0,.88):.348+.129*transition(fraction,.53,.983);
   at('cop',pt(cop).setY(0));at('m',leg.K.clone().lerp(leg.A,.372).setZ(side*.349));
   at('shadow',V(leg.A.x+.181,leg.h,.348*side));
   leg.toe=marks[tag+'toe']
 }
 knee(near,1);knee(far,-1);
 const angle=(run?.188:.047)+.014*sin(2*cycle);
 const D=H.clone().add(V(1.29*sin(angle),1.29*cos(angle)));
 const headDir=V((run?.159:.124)+.018*cos(cycle*2),1,0).normalize(),head=D.clone().addScaledVector(headDir,.592);
 Object.assign(marks,{H,D,head});
 const hands={},shoulders={},pelvis={},axis=V(0,1,0);
 for(const s of [1,-1]){
   shoulders[s]=D.clone().add(V(0,0,shoulderSpan()*s).applyAxisAngle(axis,-(run?.184:.124)*roll));
   pelvis[s]=H.clone().add(V(0,0,s*hipSpan()).applyAxisAngle(axis,.102*roll));
 }
 function arm(d,s){
   d.copy(shoulders[s]);const f=s*roll;
   let q=run?-.379-.644*f:-.148-.385*f,k=run?1.239-.543*f:.314-.383*f;
   let elbow=d.clone().add(V(sin(q),-cos(q),s*.128).setLength(.755));
   let hand=elbow.clone().add(V(sin(k),-cos(k),s*(run?-.142:.046)).setLength(.715));
   marks[s>0?'el':'farEl']=elbow;marks[s>0?'wrist':'farWrist']=hand;
   return hands[s]={hand,elbow}
 }
 function palm(hand,s,el){
  if(s>0)secondSide(H,D,far,head,hands[-1]);
  const first=j;
  if(!run)restingHand(hand,s);
  else{
    const at=(x,y,z)=>hand.clone().add(V(x,y,s*z));
    ball(at(.014,-.075,0),.106,.124,.082);
    for(let i=0;i<4;i++){let x=.079-i*.045;
      seg(at(x,-.114,-.003),at(x,-.179,-.039),.033,.029);
      seg(at(x,-.179,-.039),at(x,-.157,-.096),.029,.027)
    }
    seg(at(.087,-.038,.004),at(.089,-.111,-.074),.034,.036)
  }
  const dir=hand.clone().sub(el).normalize();
  const orient=new T.Quaternion().setFromUnitVectors(V(0,-1,0),dir);
  for(let i=first;i<j;i++){pool[i].position.sub(hand).applyQuaternion(orient).add(hand);pool[i].quaternion.premultiply(orient)}
 }
 return {...near,farLeg:far,H,D,arm,palm,headDir,headAngle:.047,marks,shoulders,pelvis};
}

const atlasConfig={current:null};
const glows=[0xffc54e,0x54dffc].map(color=>new T.MeshBasicMaterial({color}));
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

 if(!o.macro&&!o.mask){
   block(V(.045,-.132,0),3.25,.239,1.286,.108,2);
   block(V(.045,-.039,0),3.208,.074,1.271,.036,0);
   for(let side of [-1,1]){
    const at=(x,y,z=.689)=>V(x,y,z*side);
    block(at(.045,-.126),3.306,.202,.118,.046,1);
    block(at(.045,-.062,.748),3.021,.012,.01,.004,accent);
    for(let x of [-1.452,1.531]){
      bar(at(x,-.139,.749),at(x,-.139,.762),.066,2);
      bar(at(x,-.139,.76),at(x,-.139,.769),.042,3);
      bar(at(x,-.139,.767),at(x,-.139,.775),.017,2);
      block(at(x,-.249,.62),.29,.096,.208,.033,0)
    }
   }
   // The upper surface travels at the speed common to both treadmill trials.
   for(let k=0;k<13;k++){
     let p=-1.452+((.244*k-o.meters+31.72)%3.172);if(p>1.534)continue;
     bar(V(p,-.005,-.637),V(p,-.005,.637),.008,1)
   }
 }
 if(o.macro)return;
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

 for(let side of [-1,1]){
    bar(headAt(.285,-.127,.214*side),headAt(.285,-.127,.241*side),.071,0);
    bar(headAt(.285,-.127,.239*side),headAt(.285,-.127,.247*side),.052,3);
    bar(headAt(.285,-.127,.246*side),headAt(.285,-.127,.25*side),.035,accent)
 }
 if(!o.mask)return;
 // Breathing line and bayonet connector. Keep the distal end off the frame edge.
 let p=pose.marks.valve,forward=V(1,-.352,0).normalize();
 const anchor=p.clone().addScaledVector(forward,.008+.364*(1-o.plug));
 const a=anchor.clone().addScaledVector(forward,.115);
 bar(anchor,a,.081,0);
 bar(anchor,anchor.clone().addScaledVector(forward,.039),.094,3);
 bar(a.clone().addScaledVector(forward,-.038),a,.087,accent);
 const curve=new T.CubicBezierCurve3(a,a.clone().addScaledVector(forward,.56),headAt(1.027,1.145,.023),headAt(1.193,1.914,.03));
 for(let i=0;i<91;i++){
    let u=i/91,v=(i+1)/91;const p=curve.getPoint(u),q=curve.getPoint(v);
    const direction=q.clone().sub(p).normalize();bar(p.clone().addScaledVector(direction,-.006),q.clone().addScaledVector(direction,.006),.061,1);
    bar(p.clone().lerp(q,.122),q.clone().lerp(p,.229),.066,i<4?7:6);
    if(i===4||i===17||i===35)bar(p,q,.067,accent)
 }
}
function atlasScene(kind,p,o={}){
 const {x=540,y=960,scale=220,angle=.35,tilt=.045,center=[0,2.13],opacity=0}=o;
 selectMale("kinetic");muscleStyle="off";xrayOpacity=0;time=p*2;window.audit=[];
 hideEquipment=true;
 const pose=atlasPose(kind,p,o);
 atlasConfig.current={kind,p,pose,o,markers:pose.marks};
 const ref=body(false,0,5,time,pose.arm,pose);
 if(o.macro){
   // One leg isolated for the stance replay. Draw only the near half.
   for(let i=0;i<j;i++){
     const m=pool[i];
     if(m.geometry.userData.continuousBody){
       if(m.material.fragmentShader.includes('worldPoint.z>=0.'))m.visible=false;
     }else if(m.position.z<0)m.visible=false;
   }
 }
 gear(o,pose);hideEquipment=false;
 for(let i=j;i<pool.length;i++)pool[i].visible=false;
 let aim=V(...center);if(o.mask)aim=pose.marks.head.clone().add(V(.24,-.34,0));if(o.macro)aim=V(pose.A.x+.161,.526,.348);C.position.copy(aim).add(V(sin(angle)*14,14*tilt,cos(angle)*14));
 C.zoom=6/o.span;C.updateProjectionMatrix();C.lookAt(aim);C.updateMatrixWorld();R.render(S,C);
 const size=o.span*scale;
 c.drawImage(R.domElement,x-size/2,y-size/2,size,size);
 const project=v=>{let pt=v.clone().project(C);return [x+pt.x*size*.5,y-pt.y*size*.5]};
 const anchors=Object.fromEntries(Object.entries(pose.marks).map(([key,v])=>[key,project(v)]));
 atlasConfig.current=null;
 return {anchors,floor:project(V()),audit:window.audit};
}
