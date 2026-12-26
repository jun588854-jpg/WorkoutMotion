// Local Y is up, X is forward, Z runs from shoulder to shoulder.
const pressFX=new T.Vector4();
const enamel=[0xffb934,0x50d4ef,0xfbf0d4,0x131825,0x27303b].map(color=>new T.MeshBasicMaterial({color}));
const enamelled=(o,k)=>{o.material=enamel[k];return o};
const rod=(a,b,r,m=3)=>seg(a,b,r,r,m,cyl,0);
function pressGrip(at,side,k,volume=1){
 coverGrip(at,side,false);
 const loc=z=>at.clone().add(V(0,0,z));
 const link=(a,b,r,m)=>rod(loc(a),loc(b),r,m);
 link(-.29,.29,.043,3);
 for(const s of [-1,1]){
   const put=(a,b,r,m)=>link(s*a,s*b,r,m);
   const rad=.224*volume;
   put(.119,.178,.062,graphite+1);
   for(let i=0;i<2;i++){
     const z=.17+.091*i;
     seg(loc(s*z),loc(s*(z+.089)),rad,rad,2,plate,0);
     put(z+.042,z+.048,rad+.001,graphite+3);
   }
   put(.31,.355,.088,graphite+3);
   enamelled(put(.351,.355,rad*.82),k);
   put(.355,.36,rad*.776,graphite+3);
   put(.36,.365,rad*.543,2);
   put(.365,.375,.063,3);
   put(.375,.379,.052,graphite+3);
   enamelled(put(.379,.38,.024),k)
 }
}
function seat33(H,k){
 const u=pi*5/12,up=V(cos(u),-sin(u),0),back=V(-sin(u),-cos(u),0);
 const loc=(a,b,z=0)=>H.clone().add(V(a,b,z));
 const along=(h,w,z=0)=>loc(0,0,z).addScaledVector(up,-h).addScaledVector(back,w);
 const bar=(p,q,r,b,m=graphite+3)=>{
    const dir=q.clone().sub(p);
    const mesh=obj(pad,p.clone().lerp(q,.5),dir.length(),r,b,m);
    mesh.quaternion.setFromUnitVectors(V(1,0,0),dir.normalize());
    return mesh
 };
 for(const x of [-.856,.588]){
   const v=loc(x,0,0);v.y=.078;
   obj(pad,v,.223,.131,1.095,graphite+3);
   for(let s of [-1,1]){obj(pad,v.clone().setZ(.529*s),.248,.155,.142,2);enamelled(obj(pad,v.clone().setZ(.486*s),.251,.157,.017),k)}
 }
 bar(loc(-.88,-1.053),loc(.628,-1.053),.14,.177);
 bar(loc(.57,-1.04),loc(.361,-.389),.143,.188,graphite);
 bar(loc(-.606,-1.061),loc(-.312,-.35),.163,.177,graphite);
 bar(loc(-.344,-.43),loc(.563,-.43),.102,.191,graphite+3);
 bar(along(-.271,.508),along(1.416,.508),.112,.222,graphite);
 bar(loc(-.866,-1.087),along(.645,.529),.084,.133,graphite);
 rod(along(-.276,.49,-.167),along(-.276,.49,.167),.104,graphite+3);
 for(let s of [-1,1]){
  rod(along(-.276,.49,.16*s),along(-.276,.49,.193*s),.061,3);
  enamelled(rod(along(-.276,.49,.193*s),along(-.276,.49,.20*s),.032),k)
 }
 obj(pad,loc(.128,-.315),1.067,.185,.794,2);
 obj(pad,loc(.128,-.389),1.054,.04,.775,graphite+3);
 bar(along(-.205,.362),along(1.724,.362),.20,.742,2);
 bar(along(-.183,.446),along(1.704,.446),.047,.73,graphite+3);
 for(let s of [-1,1]){
   enamelled(rod(along(1.425,.372,.369*s),along(1.565,.372,.369*s),.008),k);
 }
}
function sensor33(p,n,k,fac){
 const l=(a,b,r,m)=>rod(p.clone().addScaledVector(n,a),p.clone().addScaledVector(n,b),r*fac,m);
 enamelled(l(-.025,.004,.053),2);
 l(.004,.008,.04,3);l(.008,.016,.03,graphite+3);enamelled(l(.016,.021,.017),k)
}
function atlasScene(mode,q,o){
 selectMale("kinetic");window.audit=[];time=0;
 const {angle=1.12,tilt=.07,center=[0,2.2,0],span=5,scale=215,x,y,focus='root',zone=0,blue=false,weight=1,electrode=0,opacity=1}=o;
 const sit=mode==='seat',press=mode==='press'||sit,ph=2*pi*q;
 const A=V(sit?.983:0,.21665,0),K=V(sit?.983:.045,1.211,0),H=V(sit?0:-.024,sit?1.206:2.199,0);
 const theta=sit?-pi/12:-.036;
 const D=H.clone().add(V(1.29*sin(theta),1.29*cos(theta)+(press?.038*q:.011*cos(ph)),0));
 const headDir=V(.008,1,0), head=D.clone().addScaledVector(headDir,.592);
 const pose={A,K,H,D,footAngle:0,kSpan:.386,headDir,headAngle:.099};
 const marks={root:V(),A,K,H,D,head,foot:A.clone().setZ(.425),far:A.clone().setZ(-.425)};
 const col=blue?1:0;
 pressFX.set(zone,opacity,+blue,press?q:.56);
 hideEquipment=true;muscleStyle='off';xrayOpacity=0;
 function arm(d,s){
   const suffix=s>0?'':'Far';
   let el,wrist;
   if(press){
      // Solve the two lengths in the frontal plane, letting the hands
      // travel over the elbows and converge just above the shoulders.
      const h=.012+(Math.sqrt(1.47**2-.082**2)-.012-.00016)*q;
      const w=.532*(1-q)+.082*q+.317*sin(pi*q);
      const r=Math.hypot(w,h),a=(.755**2-.715**2+r*r)/(2*r),b=Math.sqrt(Math.max(0,.755**2-a*a));
      el=d.clone().add(V(0,(h*a-w*b)/r,s*(w*a+h*b)/r));
      wrist=d.clone().add(V(0,h,w*s));
   }else{
      const t=.235+(mode==='study'?.13:.04)+.034*sin(ph);
      el=d.clone().add(V(.023,-Math.sqrt(.755**2-.023**2-t**2),s*t));
      wrist=el.clone().add(V(.182,-Math.sqrt(.715**2-.182**2-.082**2),s*.082));
   }
   marks['elbow'+suffix]=el;marks['hand'+suffix]=wrist;marks['shoulder'+suffix]=d;
   const u=el.clone().sub(d).normalize(),side=V(0,u.z*s,-u.y*s).normalize();
   const top=d.clone().addScaledVector(u,.094);
   for(let i=1;i<=3;i++){
     const a=i===1?0:i===2?-.921:.921;
     const norm=side.clone().multiplyScalar(cos(a)).add(V(sin(a),0,0));
     const p=top.clone().addScaledVector(norm,.184);
     marks['cap'+i+suffix]=p;
     if(electrode>0&&s===1&&i===1){
       for(let z of [-1,1]){
         const t=p.clone().addScaledVector(u,.062*z).addScaledVector(norm,.039-.003*z+.12*(1-electrode));
         sensor33(t,norm,col,electrode);
         marks['snap'+(z===1?'A':'B')]=t.clone().addScaledVector(norm,.023)
       }
     }
   }
   return {elbow:el,hand:wrist}
 }
 pose.palm=(v,s)=>press?pressGrip(v,s,col,weight):restingHand(v,s);
 body(false,.012,5,0,arm,pose);
 if(sit)seat33(H,col);
 for(let i=j;i<pool.length;i++)pool[i].visible=false;
 const aim=marks[focus].clone().add(V(...center));
 C.position.copy(aim).add(V(sin(angle)*14,14*tilt,cos(angle)*14));C.zoom=6/span;
 C.lookAt(aim);C.updateProjectionMatrix();C.updateMatrixWorld();R.render(S,C);
 const a=span*scale;
 c.drawImage(R.domElement,x-a*.5,y-a*.5,a,a);
 const project=v=>{let pt=v.clone().project(C);return [x+pt.x*a*.5,y-pt.y*a*.5]};
 return {anchors:Object.fromEntries(Object.entries(marks).map(([k,v])=>[k,project(v)])),floor:project(V()),audit:window.audit}
}
