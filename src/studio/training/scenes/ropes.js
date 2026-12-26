let coolTint32=false;
const trim=[0xffbd50,0x50c5ee,0xf5edda,0x18202c].map(color=>new T.MeshBasicMaterial({color}));
function toneMesh(m,k){m.material=trim[k];return m}
function rod(a,b,r,m=3){return seg(a,b,r,r,m,cyl,0)}
function pinIK(d,end,pole){
 const v=end.clone().sub(d),m=v.length();v.normalize();
 const w=pole.clone().addScaledVector(v,-v.dot(pole)).normalize();
 const l=(.755**2-.715**2+m*m)/(2*m);
 if(l>.755)throw Error('arm target outside reach '+m);
 return {elbow:d.clone().addScaledVector(v,l).addScaledVector(w,Math.sqrt(.755**2-l*l)),hand:end}
}
function atlasScene(mode,q,o){
 selectMale("kinetic");window.audit=[];coolTint32=!!o.blue;time=o.seconds||0;
 const {angle=.5,tilt=.07,center=[0,2.2,0],span=5,scale=215,x,y}=o;
 const ph=2*pi*q;
 const u=.345-.052*cos(ph);
 const A=V(0,.21665,0),kneeAngle=.053+.526*u,thighAngle=.067+1.594*u;
 const K=A.clone().add(V(sin(kneeAngle),cos(kneeAngle),0).multiplyScalar(Math.sqrt(1-.061**2)));
 const H=K.clone().add(V(-sin(thighAngle),cos(thighAngle),0).multiplyScalar(Math.sqrt(1-.079**2)));
 const spine=.528+.063*cos(ph);
 const D=H.clone().add(V(sin(spine)*1.29,cos(spine)*1.29,0));
 const ha=.258;
 const pose={A,K,H,D,footAngle:0,headDir:V(sin(ha),cos(ha),0),headAngle:.087-ha*.68};
 const marks={A,K,H,D,head:D.clone().addScaledVector(pose.headDir,.592),foot:A.clone().setZ(.348),far:A.clone().setZ(-.348)};
 hideEquipment=true;muscleStyle='off';xrayOpacity=0;
 const arm=(d,s)=>{
    const wrist=d.clone().add(V(1.021+.047*cos(ph),-.435+.54*sin(ph),s*.181));
    marks['hand'+s]=wrist;
    return pinIK(d,wrist,V(-.646,-1,s*.679));
 };
 pose.palm=(v,s)=>coverGrip(v,s,false);
 body(false,u,5,time,arm,pose);
 {
   for(let s of [-1,1]){
      let a=marks['hand'+s],l=a.clone().add(V(.162,0,0));rod(a.clone().add(V(-.22,0,0)),l,.046,graphite+3);
      toneMesh(rod(l,l.clone().add(V(.044,0,0)),.05),0);
      let prev=l;
      for(let i=1;i<=62;i++){
        const k=i/62;
        let pt=V(l.x+4.36*k,.092+(l.y-.092)*(1-k)**3+.582*(1+sin(ph-14*k))*(1-k)*sin(k*pi),l.z*(1-.74*k));
        rod(prev,pt,.042,graphite+3);ball(pt,.042,.042,.042,graphite+3);
        if(i%6===0)toneMesh(rod(prev,prev.clone().lerp(pt,.25),.044),0);
        prev=pt
      }
   }
 }
 for(let i=j;i<pool.length;i++)pool[i].visible=false;
 const aim=V(...center);
 C.position.copy(aim).add(V(sin(angle)*14,14*tilt,cos(angle)*14));C.zoom=6/span;
 C.lookAt(aim);C.updateProjectionMatrix();C.updateMatrixWorld();R.render(S,C);
 const a=span*scale;
 c.drawImage(R.domElement,x-a*.5,y-a*.5,a,a);
 const project=v=>{let pt=v.clone().project(C);return [x+pt.x*a*.5,y-pt.y*a*.5]};
 return {anchors:Object.fromEntries(Object.entries(marks).map(([k,v])=>[k,project(v)])),floor:project(V()),audit:window.audit}
}
