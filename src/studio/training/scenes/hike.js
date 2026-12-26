// Articulated 3D motion. Planar distances in femur lengths. The sole rolls
// against a belt plane rotated by atan(-grade), pelvis remains gravitationally vertical.
function atlasPose(kind,p,o){
 const down=kind===0||kind===4, walk=down||kind===1, squat=kind===3;
 const slope=down?-Math.atan(.28):0, stride=3.8, sole=gaitFeet(), axis=V(0,0,1);
 const L1=Math.sqrt(1-(hipSpan()-.287)**2),L2=Math.sqrt(1-.061**2);
 const wrap=x=>x-Math.floor(x);
 const w=(u,a,b)=>ease((u-a)/(b-a));
 function curve(u,kn){
   let k=0;while(k<kn.length-2&&u>kn[k+1][0])k++;
   const [a,x,m]=kn[k],[b,y,n]=kn[k+1],h=b-a,t=cl((u-a)/h);
   return mix(x,y,t*t*(3-2*t))+h*t*(1-t)*(m*(1-t)-n*t);
 }
 function target(t){
   const start=down?.753:.811, off=.594;
   const r=down?.385:.267,ext=down?.655:.801;
   let x=start-stride*t,y=0,theta=r*(1-w(t,.0,.106))-ext*w(t,.392,off);
   if(t>off){
     x=curve(t,[[off,start-stride*off,-stride],[.664,-1.60,0],[.815,-.12,11.5],[.958,start+.079,0],[1,start,-stride]]);
     y=curve(t,[[off,0,.98],[.71,.245,0],[.923,.123,-.91],[1,0,-1.19]]);
     theta=curve(t,[[off,-ext,0],[.693,-ext-.16,0],[.881,r*.58,4.23],[.971,r+.027,0],[1,r,-.64]])
   }
   const [bottom,roll]=sole(theta);
   const A=V(x+roll,y+bottom,0).applyAxisAngle(axis,slope);
   return {A,footAngle:slope+theta,clearance:y};
 }
 const near=walk?target(p):{A:V(0,sole(0)[0],0),footAngle:0};
 const left=walk?target(wrap(p+.5)):{A:near.A.clone(),footAngle:0};
 const H=V(),squad=squat?p:0;
 const phase=2*pi*p,alt=cos(phase+.37);
 if(walk){
   const progress=wrap(p*2);
   H.y=down?curve(progress,[[0,1.809,.076],[.115,1.864,.61],[.532,2.082,0],[.88,1.837,-.52],[1,1.809,.076]])
     :2.065-.083*cos(2*pi*(progress-.06));
   // Leg reach constraint in the world frame. Smooth the knee at full extension.
   for(const a of [near,left]){
     const cap=a.A.y+Math.sqrt(Math.max(0,(L1+L2-.008)**2-a.A.x**2));
     H.y=.5*(H.y+cap-Math.hypot(H.y-cap,.018))
   }
 }else{
   const shin=.047+.424*squad,femur=.058+1.046*squad;
   H.copy(near.A).add(V(L2*sin(shin)-L1*sin(femur),L2*cos(shin)+L1*cos(femur),0));
 }
 function leg(a,s){
   const v=a.A.clone().sub(H),len=v.length(),dist=(L1*L1+len*len-L2*L2)/(2*len);
   a.K=H.clone().addScaledVector(v,dist/len).addScaledVector(V(-v.y,v.x,0),Math.sqrt(Math.max(0,L1*L1-dist*dist))/len);
   a.toe=a.A.clone().add(V(.502,-.155,0).applyAxisAngle(axis,a.footAngle)).setZ(s*.348);
   if(Math.abs(a.K.distanceTo(a.A)-L2)>.0001)throw Error('leg length error');
 }
 leg(near,1);leg(left,-1);
 const yaw=walk?-.152*alt:0,spin=walk?.038*alt:0;
 const lean=walk?(down?.062:.12)+.025*cos(2*phase+.8):.055+.445*squad;
 const D=H.clone().add(V(1.29*sin(lean),1.29*cos(lean),0));
 const headAngle=(walk?(down?.027:.083):.075-.204*squad)+(walk?.018*sin(phase*2):0);
 const headDir=V(.143+.5*lean,1,0).normalize(),head=D.clone().addScaledVector(headDir,.592);
 const marks={H,D,head,k:near.K.clone().setZ(.287),a:near.A.clone().setZ(.348),toe:near.toe,
   farToe:left.toe,farK:left.K.clone().setZ(-.287),farA:left.A.clone().setZ(-.348),quad:H.clone().lerp(near.K,.45).setZ(.307),
   thigh:H.clone().lerp(near.K,.58).setZ(.365),
   farQuad:H.clone().lerp(left.K,.47).setZ(-.356),root:V(),slope:V(1,-.28),unit:V(1,0),side:V(0,0,1)};
 const hands={},shoulders={},pelvis={},up=V(0,1,0);
 for(const s of [1,-1]){
   shoulders[s]=D.clone().add(V(0,0,shoulderSpan()*s).applyAxisAngle(up,yaw));
   pelvis[s]=H.clone().add(V(0,0,hipSpan()*s).applyAxisAngle(up,spin));
 }
 function arm(d,s){
   d.copy(shoulders[s]);
   const swing=s*alt;
   let elbow,hand;
   if(squat){
     const front=V(cos(lean),-sin(lean),0),vertical=V(sin(lean),cos(lean),0);
     elbow=d.clone().add(front.clone().multiplyScalar(.668).addScaledVector(vertical,-.394+s*.079).add(V(0,0,.027*s)).setLength(.755));
     hand=elbow.clone().add(front.clone().multiplyScalar(-.258).addScaledVector(vertical,.226+s*.079).add(V(0,0,-.55*s)).setLength(.715));
   }else{
     const a=walk?-.198-.466*swing:-.136;
     const b=walk?.33-.494*swing:.154;
     elbow=d.clone().add(V(sin(a),-cos(a),s*.116).setLength(.755));
     hand=elbow.clone().add(V(sin(b),-cos(b),s*(-.094+.111*swing)).setLength(.715));
   }
   marks[s>0?'el':'farEl']=elbow;
   marks[s>0?'wrist':'farWrist']=hand;
   return hands[s]={elbow,hand};
 }
 function palm(hand,s,el){
   if(s>0)secondSide(H,D,left,head,hands[-1]);
   let start=j;restingHand(hand,s);
   const f=hand.clone().sub(el).normalize();
   const q=new T.Quaternion().setFromUnitVectors(V(0,-1,0),f);
   for(let idx=start;idx<j;idx++){
     pool[idx].position.sub(hand).applyQuaternion(q).add(hand);pool[idx].quaternion.premultiply(q);
   }
 }
 const footQuat=s=>new T.Quaternion().setFromAxisAngle(axis,s>0?near.footAngle:left.footAngle);
 return {...near,farLeg:left,H,D,arm,palm,headDir,headAngle,marks,lean,shoulders,pelvis,footQuat,walk};
}

const atlasConfig={current:null};
const vx41= `varying vec3 N,loc;void main(){N=normalMatrix*normal;loc=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
function weave(color,rough=.24,shoe=false){
 return new T.ShaderMaterial({ uniforms:{color:{value:new T.Vector3(...color)},rough:{value:rough}}, vertexShader:vx41,fragmentShader:
 `varying vec3 N,loc;uniform vec3 color;uniform float rough;
 void main(){
   vec3 n=normalize(N);
   vec3 L=normalize(vec3(-.46,.83,.512));
   float d=.31+.62*max(dot(n,L),0.)+.31*max(dot(n,normalize(vec3(.81,.32,.34))),0.);
   float spec=pow(max(dot(n,normalize(L+vec3(.0,.0,1.))),0.),12.);
   float rim=pow(1.-abs(n.z),2.45);
   vec3 dye=color;
   if(${shoe?'true':'false'}){
     if(loc.y<.066 + .012*cos(loc.x*16.))dye=vec3(.31,.292,.245);
     if(loc.y<.027) dye=vec3(.088,.08,.076)*(.6+.6*step(.2,fract(loc.x*27.)));
     if(loc.y>.077 && loc.y<.134 + loc.x*.2 && loc.x<.111 && loc.x>-.14)dye=vec3(.102,.111,.12);
     if(abs(loc.y-.138-.77*loc.x)<.009&&loc.x>-.084&&loc.x<.055) dye=vec3(.81,.492,.115);
   }
   float textile=.984+.016*sin(411.*loc.x)*cos(411.*loc.y);
   gl_FragColor=vec4(dye*textile*d+vec3(.93,.94,1.)*(.18*spec+.61*rim)*rough,1.);
 }`})
}
const carbon=weave([.082,.088,.104],.48), webbing=weave([.116,.125,.134]), bronze=weave([.592,.291,.057],.57), ochre=weave([.364,.185,.046],.42),
 light=weave([.914,.689,.314],.81),alum=weave([.321,.336,.371],.97), boot=weave([.233,.171,.104],.64,true);
const cache41=new Map();
function rbox(w,h,d,r){
 let key=[w,h,d,r].join('/');
 if(cache41.has(key))return cache41.get(key);
 const geo=new T.BoxGeometry(w,h,d,16,18,16),pos=geo.attributes.position,normal=geo.attributes.normal;
 for(let n=0;n<pos.count;n++){
  let v=V().fromBufferAttribute(pos,n);
  const core=v.clone().clamp(V(-w/2+r,-h/2+r,-d/2+r),V(w/2-r,h/2-r,d/2-r));
  const dir=v.sub(core).normalize();
  core.addScaledVector(dir,r);pos.setXYZ(n,...core.toArray());normal.setXYZ(n,...dir.toArray());
 }
 cache41.set(key,geo);return geo;
}
function trekPack(pose){
 const up=pose.D.clone().sub(pose.H).normalize(),fore=V(up.y,-up.x,0);
 const pt=(x,y,z)=>pose.H.clone().addScaledVector(fore,x).addScaledVector(up,y).add(V(0,0,z));
 const added=j;
 const panel=(x,y,z,w,h,d,r,mat)=>{
  let mesh=obj(rbox(w,h,d,r),pt(x,y,z),1,1,1);
  mesh.material=mat;mesh.rotation.z=-pose.lean;return mesh;
 }
 const pipe=(p,q,r,material)=>{const m=seg(pt(...p),pt(...q),r,r,0,cyl,.17);m.material=material;return m};
 panel(-.503,.856,0,.542,1.397,.804,.203,carbon);
 panel(-.621,.818,0,.47,1.242,.831,.176,ochre);
 panel(-.855,.755,0,.204,.852,.652,.101,bronze);
 panel(-.945,.785,0,.03,.47,.079,.014,webbing);
 panel(-.957,.83,0,.03,.123,.05,.01,light);
 panel(-.594,1.378,0,.689,.402,.845,.15,bronze);
 panel(-.598,.304,0,.608,.296,.837,.13,carbon);
 for(const z of [-1,1]){
   for(const v of [.476,1.186]) {
     panel(-.604,v,z*.42,.483,.068,.054,.022,webbing);
     panel(-.771,v,z*.443,.083,.095,.026,.012,alum);
   }
   panel(-.592,.801,z*.411,.355,.546,.092,.046,webbing);
   panel(-.602,.804,z*.45,.271,.446,.037,.017,ochre);
   panel(-.602,.941,z*.475,.271,.039,.026,.012,light);
   panel(-.602,.696,z*.478,.244,.102,.028,.01,carbon);
   panel(-.597,1.27,z*.407,.417,.03,.02,.01,light);
   panel(-.59,1.499,z*.401,.398,.026,.027,.011,carbon);
   panel(-.604,.433,z*.4,.078,.456,.03,.012,webbing);
   let last=null;
   for(const [x,y,d] of [[-.56,1.354,.28],[-.249,1.444,.293],[-.111,1.476,.286],[.045,1.482,.306],[.188,1.407,.319],[.271,1.251,.318],[.304,1.078,.334],[.238,.751,.381],[.055,.581,.398],[-.289,.536,.363],[-.481,.51,.342]]){
     const p=[x,y,d*z];if(last)pipe(last,p,.045,webbing);last=p;
   }
   panel(.288,1.053,z*.334,.104,.104,.113,.026,bronze);
 }
 pipe([.29,1.01,-.34],[.29,1.01,.34],.023,webbing);
 panel(.319,1.01,0,.034,.082,.132,.016,alum);
 pipe([-.633,1.575,-.552],[-.633,1.575,.552],.169,webbing);
 for(let s of [-1,1]){
   pipe([-.633,1.575,s*.551],[-.633,1.575,s*.563],.16,carbon);
   pipe([-.633,1.575,s*.563],[-.633,1.575,s*.572],.12,alum);
   pipe([-.633,1.575,s*.572],[-.633,1.575,s*.579],.081,webbing);
   pipe([-.633,1.575,s*.334],[-.633,1.575,s*.41],.179,bronze);
 }
}
function addHikes(pose){
 for(let id=0;id<j;id++)if(pool[id].geometry===studioBody.foot)pool[id].material=boot;
 for(const s of [1,-1]){
   const leg=s===1?pose:pose.farLeg;
   const pt=(u,v,w)=>V(u,v-.21665,w*s).applyQuaternion(pose.footQuat(s)).add(leg.A).add(V(0,0,s*.348));
   for(let i=0;i<4;i++){
     const x=.064+.05*i,y=.266-.022*i,z=.083+.003*i;
     for(let q of [-1,1])seg(pt(x,y,q*z),pt(x+.029,y-.01,-q*z),.011,.011,0,cyl,0).material=light;
   }
   const lp=u=>leg.A.clone().lerp(leg.K,u).setZ((.348-.061*u)*s);
   seg(lp(.008),lp(.118),.136,.136,0,cyl,0).material=webbing;
   seg(lp(.094),lp(.116),.138,.138,0,cyl,0).material=bronze;
 }
}
function atlasScene(kind,p,o={}){
 const {x=540,y=960,scale=220,angle=.22,tilt=.04,center=[0,2.03],opacity=0}=o;
 selectMale("kinetic");muscleStyle=opacity?"xray":"off";xrayOpacity=opacity;time=p*2;window.audit=[];
 hideEquipment=true;
 const pose=atlasPose(kind,p,o);pose.hikeBoot=true;
 atlasConfig.current={kind,p,pose,o,markers:pose.marks};
 const ref=body(false,0,2,time,pose.arm,pose);
 if(kind!==3){addHikes(pose);if(kind!==2)trekPack(pose)}
 hideEquipment=false;
 for(let i=j;i<pool.length;i++)pool[i].visible=false;
 const aim=V(...center);
 C.position.copy(aim).add(V(sin(angle)*14,14*tilt,cos(angle)*14));
 C.zoom=6/(o.span||6);C.updateProjectionMatrix();C.lookAt(aim);C.updateMatrixWorld();R.render(S,C);
 const size=(o.span||6)*scale;
 c.drawImage(R.domElement,x-size/2,y-size/2,size,size);
 const project=v=>{let pt=v.clone().project(C);return [x+pt.x*size*.5,y-pt.y*size*.5]};
 const anchors=Object.fromEntries(Object.entries(pose.marks).map(([key,v])=>[key,project(v)]));
 atlasConfig.current=null;
 return anchors;
}
