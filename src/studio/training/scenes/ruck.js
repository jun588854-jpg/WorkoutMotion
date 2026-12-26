// A foot rolls onto and off a level plane. The contact point,
 // rather than the ankle origin, follows the constant belt velocity.
function atlasPose(kind,p,o){
 const sole=gaitFeet(),stride=3.59,cycle=p*pi*2,roll=cos(cycle+.19);
 const L1=.9968,L2=.998,B0=.799,alpha=0;
 // One unit spans 41 cm. 68.5 mm peak-to-peak rise is relative to the floor.
 const Hx=-.025+.012*sin(2*cycle-.37);
 const H=V(Hx,2.025+o.bob,0);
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
   return {A,footAngle:pitch+alpha}
 }
 const near=foot(p),far=foot((p+.5)%1);
 function knee(leg,side){
   const v=leg.A.clone().sub(H),d=v.length(),r=(L1*L1+d*d-L2*L2)/(2*d);
   leg.K=H.clone().addScaledVector(v,r/d).addScaledVector(V(-v.y,v.x), Math.sqrt(Math.max(0,L1*L1-r*r))/d);
   leg.toe=leg.A.clone().setZ(.348*side).add(V(.5,-.13,0).applyAxisAngle(V(0,0,1),leg.footAngle))
 }
 knee(near,1);knee(far,-1);
 const angle=.185;
 const D=H.clone().add(V(1.29*sin(angle),1.29*cos(angle)));
 const headDir=V(.238+.028*cos(cycle*2),1,0).normalize(),head=D.clone().addScaledVector(headDir,.592);
 const marks={H,D,head,k:near.K.clone().setZ(.287),a:near.A.clone().setZ(.348),toe:near.toe,farToe:far.toe,farK:far.K.clone().setZ(-.287),farA:far.A.clone().setZ(-.348)};
 // Locate the actual sole–floor contacts on the same foot mesh that is drawn.
 function support(leg,z){
   const points=studioBody.foot.attributes.position;
   let x=0,y=Infinity;
   const a=leg.footAngle,cs=cos(a),sn=sin(a);
   for(let i=0;i<points.count;i++){
     const tx=points.getX(i)*1.12,ty=points.getY(i)-.21665;
     const h=ty*cs+tx*sn;
     if(h<y){x=tx*cs-ty*sn;y=h}
   }
   return V(leg.A.x+x,Math.max(0,leg.A.y+y),z)
 }
 marks.nearSupport=support(near,.348);
 marks.farSupport=support(far,-.348);
 const hands={},shoulders={},pelvis={},axis=V(0,1,0);
 for(const s of [1,-1]){
   shoulders[s]=D.clone().add(V(0,0,shoulderSpan()*s).applyAxisAngle(axis,-.086*roll));
   pelvis[s]=H.clone().add(V(0,0,s*hipSpan()).applyAxisAngle(axis,.10*roll));
   marks[s>0?'rightD':'leftD']=shoulders[s];
 }
 function arm(d,s){
   d.copy(shoulders[s]);
   const f=s*roll;
   let elbow=d.clone().add(V(sin(-.245-.284*f),-cos(-.245-.284*f),s*.158).setLength(.755));
   let hand=elbow.clone().add(V(sin(.44-.295*f),-cos(.44-.295*f),s*.018).setLength(.715));
   marks[s>0?'el':'farEl']=elbow;marks[s>0?'wrist':'farWrist']=hand;
   return hands[s]={hand,elbow}
 }
 function palm(hand,s,el){
  if(s>0)secondSide(H,D,far,head,hands[-1]);
  {
   const first=j;restingHand(hand,s);
   const dir=hand.clone().sub(el).normalize();
   const orient=new T.Quaternion().setFromUnitVectors(V(0,-1,0),dir);
   for(let i=first;i<j;i++){pool[i].position.sub(hand).applyQuaternion(orient).add(hand);pool[i].quaternion.premultiply(orient)}
   return;
  }
 }
 const footQuat=s=>new T.Quaternion().setFromAxisAngle(V(0,0,1),s>0?near.footAngle:far.footAngle);
 return {...near,farLeg:far,H,D,arm,palm,headDir,headAngle:-.084,marks,shoulders,pelvis,footQuat}
}

// Local frame is +Y up, +X direction of travel, +Z near (subject's right side).
const atlasConfig={current:null};
function packMaterial(rgb,kind=0,shine=.25,opacity=1){
 const mat=new T.ShaderMaterial({
   transparent:opacity<1,depthWrite:opacity===1,
   uniforms:{base:{value:new T.Color(rgb)},kind:{value:kind},glint:{value:shine},alpha:{value:opacity}},
   vertexShader:`varying vec3 N,X;
      void main(){N=normalMatrix*normal;X=position;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec3 N,X;uniform vec3 base; uniform float kind,glint,alpha;
     void main(){
       vec3 n=normalize(N);
       float a=max(0.,dot(n,normalize(vec3(-.48,.83,.36))));
       float b=max(0.,dot(n,normalize(vec3(.86,.24,.16))));
       float rim=pow(max(0.,1.-abs(n.z)),2.6);
       float al=alpha;
       vec3 shade=base*vec3(.69,.77,.88);
       shade+=base*(vec3(.91,.97,1.)*a+vec3(.86,.61,.32)*b);
       shade+=vec3(.45,.52,.63)*(.75+.24*n.y)*rim;
       if(kind==1.){
         float f=.062*(sin(499.*(X.y+X.x+X.z))+sin(485.*(X.y-X.x-X.z)));
         shade*=1.+f;
       }else if(kind==2.){
         shade+=vec3(.7,.81,.93)*pow(a,8.)*glint;
         shade+=vec3(.97,.8,.59)*pow(b,7.)*.49;
       }else if(kind==3.){
         shade=base*(.68+.27*a+.11*b)+.24*rim;
       }else if(kind==4.){
         al=alpha+.51*rim;
         shade+=vec3(.57,.69,.77)*pow(a,6.);
       }
       shade+=glint*vec3(.56,.69,.80)*pow(max(0.,dot(n,normalize(vec3(-.56,.45,.74)))),28.);
       gl_FragColor=vec4(shade,al);
     }`
 });
 return mat;
}
const cargoMats=[
 packMaterial(0x1a202a,1,.17),packMaterial(0x0b1018,1,.11),packMaterial(0x07090f,0,.115),
 packMaterial(0x747678,2,.77),packMaterial(0x343946,2,.553),packMaterial(0x494b55,0,.845),packMaterial(0x12161d,0,.63),
 packMaterial(0xaebed7,4,.55,.16),
 packMaterial(0xecad3c,3,.39),packMaterial(0x32b4d9,3,.34),
 packMaterial(0xaa7c39,1,.34),packMaterial(0x267796,1,.43),packMaterial(0xcdb283,2,.59),
 packMaterial(0xffd85a,3,.64),packMaterial(0x78dbff,3,.73),
 packMaterial(0x282b35,1,.30),packMaterial(0x222429,0,.17),
 packMaterial(0x0c0b0c,0,.037),packMaterial(0x956c31,2,.51),packMaterial(0x326378,2,.41)
];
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

const packMeshCache=new Map();
function strapCurve(id,points,width){
 if(packMeshCache.has(id))return packMeshCache.get(id);
 const path=new T.CatmullRomCurve3(points),verts=[],idx=[],N=44,L=12;
 for(let i=0;i<=N;i++){
   let u=i/N,tangent=path.getTangent(u),outward=V(-tangent.y,tangent.x,0).normalize(),
    sideways=V().crossVectors(tangent,outward).normalize();
   for(let k=0;k<L;k++){
     const a=k*pi*2/L,o=path.getPoint(u);
     o.addScaledVector(outward,.034*Math.sign(cos(a))*Math.pow(Math.abs(cos(a)),.59))
       .addScaledVector(sideways,width*Math.sign(sin(a))*Math.pow(Math.abs(sin(a)),.34));
     verts.push(o.x,o.y,o.z);
     if(i>0){const p=i*L+k,q=i*L+(k+1)%L;idx.push(p-L,q-L,q,p-L,q,p);}
   }
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(idx);g.computeVertexNormals();packMeshCache.set(id,g);return g;
}
function gear(o,pose){
 const {blue=false,slide=0,unlock=blue?0:1,loading=0,opening=0,solo=false}=o;
 const m=pose.marks;
 const b=+blue,accent=8+b,cloth=10+b,shine=13+b,metal=18+b;
 const start=j;
 const P=(x,y,z=0)=>V(x,y,z);
 const bar=(u,v,r,k,w=r)=>{const a=seg(u,v,r,w,0,cyl,0);a.material=cargoMats[k];return a};
 const box46=(x,y,z,l,h,w,r,k,theta=0)=>{
   const a=obj(roundedBox(l,h,w,r),P(x,y,z),1,1,1);a.material=cargoMats[k];a.rotation.z=theta;return a
 };
 const cord=(x,y,z,X,Y,Z,r,k)=>bar(P(x,y,z),P(X,Y,Z),r,k);
 const tie=(g,c)=>{let a=obj(g,V(),1,1,1);a.material=cargoMats[c]};
 const H=pose.H;
 // Shoulder harness and padding stay bolted to the frame, irrespective of slide.
 for(let s of [-1,1]){
   let z=s*.23;
   for(let [y,w] of [[.18,.344],[.58,.38],[.992,.51],[1.188,.56]]){
     box46(-.389+w*.34,y,z,w,.241,.248,.064,1);
     box46(-.386+w*.35,y+.04,z,w,.046,.265,.02,0)
   }
   box46(-.209,.816,z,.34,1.106,.191,.081,1,-.172);
   const points=[[-.36,1.34,.233],[-.218,1.429,.24],[.104,1.478,.245],[.274,1.46,.256],[.403,1.31,.237],[.493,1.096,.249],[.425,.852,.304],[.304,.635,.368],[.137,.481,.425],[-.126,.364,.442],[-.389,.237,.369]].map(([x,y,z])=>P(x,y,z*s));
   tie(strapCurve('strap'+s,points,.093),0);
   let seam=points.map((v,i)=>v.clone().add(P(i<3?0:i<7?.018:0,i<4?.024:0,.080*s)));
   tie(strapCurve('trim'+s,seam,.012),cloth);
   box46(.438,.805,.307*s,.10,.102,.212,.023,4,-.42);
   box46(.465,.817,.307*s,.068,.048,.118,.021,accent,-.42);
 }
 box46(-.035,.154,0,.764,.145,.925,.072,0);
 box46(.349,.154,0,.11,.139,.257,.037,4);
 box46(.409,.154,0,.023,.071,.165,.008,metal);
 box46(-.354,.829,0,.103,1.574,.893,.05,0);
 for(let y of [.14,1.543])box46(-.417,y,0,.176,.101,1.034,.044,4);
 for(let z of [-.276,0,.276])box46(-.414,.823,z,.092,1.36,.066,.026,1);
 // Two polished linear guides with upper/lower pulley, cords and sliding collars.
 for(let s of [-1,1]){
   let z=.486*s;
   cord(-.455,.148,z,-.455,1.539,z,.033,3);
   for(let y of [.128,1.556]){
     box46(-.488,y,z,.251,.126,.124,.025,4);
     cord(-.558,y,z,-.558,y,z+.085*s,.065,2);
     cord(-.558,y,z+.08*s,-.558,y,z+.093*s,.045,metal);
     cord(-.558,y,z+.094*s,-.558,y,z+.101*s,.018,3);
   }
   // A routed elastic cord, anchored at the top, wrapping both pulleys.
   let z1=z+.037*s;
   cord(-.645,1.575,z1,-.625,.125,z1,.017,accent);
   cord(-.497,.125,z1,-.509,1.54,z1,.017,accent);
   for(let y of [.126,1.554]){
      let r=.064,sgn=y>1?1:-1;
      for(let k=0;k<9;k++){
       const t=k*pi/9,u=(k+1)*pi/9;
       cord(-.559+r*cos(t),y+sgn*r*sin(t),z1,-.559+r*cos(u),y+sgn*r*sin(u),z1,.017,accent)
      }
   }
   let z2=z+.055*s;
   cord(-.623,1.552,z2,-.623,.44+slide,z2,.019,shine);
   for(let y of [.437+slide,1.191+slide]){
      box46(-.569,y,z,.31,.127,.098,.026,4);
      cord(-.455,y-.087,z,-.455,y+.087,z,.064,2);
      for(let k of [-1,1])cord(-.455,y+.053*k,z,-.455,y+.07*k,z,.068,3);
      box46(-.578,y,z+.042*s,.184,.045,.018,.007,accent)
   }
 }
 // Rigid moving load plate. Two rounded crossbars protect the shell.
 let h=.814+slide,drop=h+loading;
 box46(-.667,h,0,.09,1.152,.946,.037,4);
 box46(-.97,h-.548,0,.66,.089,.85,.04,4);
 for(let s of [-1,1])box46(-.68,h,.444*s,.157,1.051,.071,.028,0);
 // Inserted dense load, rounded chunks, recessed handle.
 for(let i=-1;i<=1;i++){
   let yy=drop+i*.285;
   box46(-.974,yy,0,.489,.277,.789,.047,5);
   box46(-.974,yy,.393,.387,.136,.014,.006,4);
   box46(-1.22,yy,0,.018,.136,.648,.008,4);
   for(let z of [-.28,.28])box46(-1.238,yy,z,.033,.088,.096,.015,metal);
 }
 for(let z of [-.178,.178])cord(-.98,drop+.403,z,-.98,drop+.554,z,.031,4);
 cord(-.98,drop+.544,-.19,-.98,drop+.544,.19,.037,2);
 // Fabric and shell, with a translucent window for the laboratory demonstration.
 const out=-1.264-.049*opening;
 const shell=o.window?7:15;
 box46(-.975,h,0,.622,1.059,.89,.118,shell);
 if(!o.window){
   box46(-1.219,h-.04,0,.262,.809,.768,.112,0);
   box46(-1.331,h-.059,0,.102,.602,.619,.05,15);
   for(let z of [-.214,.214])box46(-1.378,h-.087,z,.026,.524,.054,.012,1)
   box46(-1.376,h+.182,0,.034,.029,.536,.011,metal);
   box46(-1.406,h+.162,.178,.033,.117,.035,.015,3,.19);
   for(let s of [-1,1]){
     box46(-.994,h-.159,.414*s,.408,.643,.104,.051,0);
     box46(-1,h-.168,.457*s,.336,.532,.038,.018,15);
     for(let i=0;i<6;i++)box46(-1+i*.049-.125,h-.26,.478*s,.021,.254,.013,.006,6,.29)
   }
 }
 for(let s of [1,-1]){
   let z=.448*s;
   for(let y of [h-.341,h+.286]){
      box46(-.983,y,z,.552,.069,.053,.023,cloth);
      box46(-.864,y,z+s*.025,.127,.097,.049,.014,2);
      box46(-.864,y,z+s*.051,.073,.04,.011,.004,3);
   }
   box46(-1.169,h,z,.052,1.002,.046,.018,1);
   box46(-1.172,h,z+.012*s,.019,.94,.047,.009,accent);
   if(!o.window){
     box46(-1.283,h,.335*s,.083,.812,.085,.032,1);
     box46(-1.323,h,.338*s,.027,.757,.033,.013,accent)
   }
 }
 // Weather cap which lifts with the load during insertion.
 let top=h+.493+.61*opening+loading;
 box46(-.985,top,0,.671,.18,.94,.078,0);
 box46(-.985,top-.042,0,.68,.034,.951,.016,cloth);
 box46(-.985,top-.039,0,.685,.017,.953,.008,shine);
 for(let z of [-.148,.148])cord(-.976,top+.056,z,-.976,top+.163,z,.027,1);
 cord(-.976,top+.16,-.163,-.976,top+.16,.163,.031,0);
 for(let s of [1,-1])box46(-.964,top+.076,.326*s,.458,.045,.104,.022,0);
 box46(-.98,h-.492,0,.632,.128,.929,.062,1);
 box46(-.98,h-.486,0,.641,.046,.931,.02,4);
 for(let x of [-.784,-1.153])box46(x,h-.604,0,.112,.049,.674,.023,2);
 // Lock lever rotates on a pin in the frame. The locking tongue retracts on release.
 const lever=.10+1.155*unlock,ox=-.462,oy=.845;
 box46(-.42,oy,.508,.113,.307,.168,.047,4);
 box46(-.555+.085*unlock,.763,.528,.257,.082,.082,.024,3);
 cord(ox,oy,.53,ox,oy,.622,.093,2);
 const x1=ox-.192*cos(lever),y1=oy+.192*sin(lever);
 box46((x1+ox)/2,(y1+oy)/2,.624,.291,.108,.067,.021,accent,-lever);
 cord(ox,oy,.628,ox,oy,.666,.059,4);
 cord(ox,oy,.666,ox,oy,.671,.03,3);
 box46(x1,y1,.629,.069,.14,.076,.024,cloth,-lever);
 // A moving target embedded at the side panel centre.
 cord(-.972,h,.47,-.972,h,.493,.117,2);
 cord(-.972,h,.493,-.972,h,.507,.086,metal);
 cord(-.972,h,.507,-.972,h,.51,.046,shine);
 for(let k=start;k<j;k++)pool[k].position.add(H);
 const world=(x,y,z)=>P(x,y,z).add(H);
 m.payload=world(-.972,h,.51);m.lock=world(x1,y1,.65);m.rod=world(-.455,1.35,.493);
 m.pulley=world(-.559,1.59,.539);m.base=world(-.349,.138,.514);
 m.carriage=world(-.681,h+.301,.467);m.bolt=world(-.456,.859,.666);
 m.top=world(-1,top+.184,.06);m.mass=world(-1.226,drop,.236);
 m.band=world(-.646,1.052,.538);m.caseEdge=world(-1.323,h,.339);
 m.pressure=world(-.259,1.492,.42);
 m.lowPad=world(-.259,.172,.42);
 m.frame=world(-.417,1.553,.489);m.bottom=world(-.972,h-.599,.323);
}
function atlasScene(kind,p,o={}){
 const {x=540,y=960,scale=220,angle=-.35,tilt=.045,center=[0,2.13],opacity=0}=o;
 selectMale("kinetic");muscleStyle="off";xrayOpacity=0;time=p*2;window.audit=[];hideEquipment=true;
 const pose=o.solo?{H:V(),marks:{}}:atlasPose(kind,p,o);
 atlasConfig.current={kind,p,pose,o,markers:pose.marks};
 if(o.solo)j=0;
 else body(false,0,5,time,pose.arm,pose);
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
