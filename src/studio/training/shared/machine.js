const atlasConfig={current:null};
function atlasScene(kind,p,o={}){
 const {x=540,y=960,scale=220,angle=.4,tilt=.045,center=kind==='pull'?[0,3.01]:kind==='push'?[0,1.1]:kind==='burpee'?[0,2.965]:[0,2.13],opacity=1,highlight="both"}=o;
 selectMale("kinetic");muscleStyle=opacity?"xray":"off";xrayOpacity=opacity;time=p*2;window.audit=[];
 let pose=null,ref,anchor; hideEquipment=kind!=='squat';
 pose=atlasPose(kind,p,o);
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
