const atlasConfig={current:null};
const wristBand=[0xffcf62,0x59e3ff].map(color=>new T.MeshBasicMaterial({color}));
function detail(pose,o){
 const mat=wristBand[+!!o.blue];
 for(const s of [-1,1]){
  const wrist=pose.marks[s>0?'wrist':'farWrist'];
  const elbow=pose.marks[s>0?'el':'farEl'];
  if(elbow){
   seg(wrist.clone().lerp(elbow,.11),wrist.clone().lerp(elbow,.211),.108,.108,0,cyl,0).material=mat;
  }
 }
}
function atlasScene(kind,p,o={}){
 const {x=540,y=960,scale=220,angle=.35,tilt=.045,center=[0,2.13],opacity=0}=o;
 selectMale("kinetic");muscleStyle=opacity?"xray":"off";xrayOpacity=opacity;time=p*2;window.audit=[];
 hideEquipment=true;
 const pose=atlasPose(kind,p,o);
 atlasConfig.current={kind,p,pose,o,markers:pose.marks};
 const ref=body(false,0,5,time,pose.arm,pose);
 detail(pose,o);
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
 return {anchors,hip:project(ref.H),knee:project(pose.marks.k),shoulder:project(ref.D),floor:project(V()),ground:project(V(pose.A.x,0,.348)),audit:window.audit};
}
