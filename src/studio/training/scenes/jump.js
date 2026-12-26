// +X forward, +Y up, world scale 2.56 units/metre. Both shoes share a contact plane.
// Normalized clock. The toes leave the line at .5. The heels touch at .76.
function atlasPose(kind,p,o={}){
 const load=+!!o.load,units=2.56,dist=units*(load?2.23:2.06);
 const rad=pi/180;
 // Shin (from vertical), femur, trunk, upper arm, elbow flexion, foot angle.
 const keys=[
 [0,3,6,7,-9,17,0],
 [.128,1,4,3,77,15,0],
 [.223,13,36,29,7,19,0],
 [.332,29,81,52,-70,13,0],
 [.376,33,80,54,-48,19,0],
 [.42,38,58,49,2,39,0],
 [.462,41+load*2,10,46,59,32,-12],
 [.5,47+load*5,-41-load*5,43+load*4,119-load*7,11,-44],
 [.55,46,-7,28,127-load*6,12,-51],
 [.608,9,47,20,100,16,-27],
 [.683,-24-load*4,67+load*6,15,19-load*9,13,10],
 [.735,-23-load*8,63+load*5,19,-20-load*8,19,20],
 [.76,-9-load*14,65+load*6,22,-24-load*9,22,13],
 [.805,15,85,46,38,18,0],
 [.841,32,89,47,79,13,0],
 [.925,14,36,24,38,24,0],
 [1,3,7,9,-10,20,0]];
 function curve(t){
   let i=0;while(i<keys.length-2&&keys[i+1][0]<t)i++;
   const a=keys[Math.max(0,i-1)],b=keys[i],c=keys[i+1],d=keys[Math.min(keys.length-1,i+2)],h=c[0]-b[0],u=cl((t-b[0])/h);
   return b.map((v,k)=>{
     let lo=(c[k]-a[k])*h/(c[0]-a[0]),hi=(d[k]-b[k])*h/(d[0]-b[0]);
     if((c[k]-v)*(v-a[k])<=0)lo=0;if((d[k]-c[k])*(c[k]-v)<=0)hi=0;
     return (mix(v,c[k],u*u*(3-2*u))+u*(1-u)*((1-u)*lo-u*hi))*rad
   }).slice(1)
 }
 const step=(a,v,l)=>a.clone().add(V(l*sin(v),l*cos(v),0));
 function rig(t,landing){
   const [shin,thigh,lean,upper,elbow,footAngle]=curve(t);
   const foot=V(0,0,1),toe=V(.538,-.169,0),heel=V(-.171,-.197,0);
   let A=landing?V(dist,0,0).sub(heel.applyAxisAngle(foot,footAngle)):V().sub(toe.applyAxisAngle(foot,footAngle));
   A.y=Math.max(.21665,A.y);
   const K=step(A,shin,.997),H=step(K,-thigh,1.002),D=step(H,lean,1.29);
   const angle=lean*.51-.038,headDir=V(sin(angle),cos(angle),0);
   const el=step(D,pi-upper,.74),hand=step(el,pi-upper-elbow,.703);
   const com=H.clone().multiplyScalar(.47).addScaledVector(K,.135).addScaledVector(A,.062)
     .addScaledVector(D,.24).addScaledVector(headDir,.047).addScaledVector(el,.061).addScaledVector(hand,.032);
   return {A,K,H,D,hand,el,headDir,headAngle:-angle+.104,footAngle,com,fore:upper+elbow}
 }
 const r=rig(p,p>=.76);
 if(p>.5&&p<.76){
   // The mass centre has uniform horizontal velocity and parabolic height.
   const take=rig(.5,false),land=rig(.76,true),a=(p-.5)/.26;
   const target=take.com.clone().lerp(land.com,a);
   target.y+=(load?3.61:3.93)*a*(1-a);
   const delta=target.sub(r.com);
   for(const key of ['A','K','H','D','hand','el','com'])r[key].add(delta);
 }
 const {A,K,H,D,headDir,headAngle,footAngle}=r;
 function arm(sh,s){return {hand:r.hand.clone().setZ(s*.723),elbow:r.el.clone().setZ(s*.625)}}
 function palm(hand,s){
   if(!load){
     const start=j;restingHand(hand,s);
     const rot=new T.Quaternion().setFromAxisAngle(V(0,0,1),r.fore);
     for(let n=start;n<j;n++){pool[n].position.sub(hand).applyQuaternion(rot).add(hand);pool[n].quaternion.premultiply(rot)}
     return
   }
   const h=hand.clone();coverGrip(h,s,false);
   const at=d=>h.clone().add(V(0,0,d));
   seg(at(-.282),at(.282),.038,.038,3,cyl,0);
   for(const sign of [-1,1]){
     const disc=(a,b,r,k=2,g=plate)=>seg(at(a*sign),at(b*sign),r,r,k,g,0);
     disc(.131,.166,.102,3,cyl);disc(.164,.286,.214);disc(.202,.229,.219,1,cyl);
     disc(.285,.302,.162,2,cyl);disc(.301,.314,.104,1,cyl);disc(.314,.33,.056,3,cyl)
   }
 }
 return {A,K,H,D,arm,palm,footAngle,headDir,headAngle,com:r.com,hand:r.hand,dist}
}

// Recruitment highlights are illustrative, not EMG data.
function atlasMuscle({b,k,a,add,weight}){
 const {o,p}=atlasConfig.current;
 if(!o.tension)return;
 weight(cl(o.tension));
 const axis=k.clone().sub(b).normalize(),face=V(-axis.y,axis.x,0),outside=V(0,0,1);
 for(const t of [-.76,.14,1.02]){
   const dir=face.clone().multiplyScalar(cos(t)).addScaledVector(outside,sin(t));
   const belly=b.clone().lerp(k,.52+.028*t).addScaledVector(dir,.122);
   add(belly,axis,dir,.382,.088,.104,.91,.09,.22)
 }
 const shin=a.clone().sub(k).normalize(),back=V(shin.y,-shin.x,0);
 add(k.clone().lerp(a,.364).addScaledVector(back,.095),shin,back,.255,.098,.111,.91,.05,.26);
}

const atlasConfig={current:null};
function atlasScene(kind,p,o={}){
 const {x,y,scale,angle=0,tilt=.016,center=[0,2.13,0],opacity=1,span=5.85}=o;
 selectMale("kinetic");muscleStyle=opacity?"xray":"off";xrayOpacity=opacity;window.audit=[];
 hideEquipment=true;
 const pose=atlasPose(kind,p,o);
 atlasConfig.current={kind,p,pose,o};
 body(false,0,5,p*2,pose.arm,pose);
 hideEquipment=false;
 for(let i=j;i<pool.length;i++)pool[i].visible=false;
 const aim=V(...center);
 if(o.track)aim.x=pose.com.x;
 C.position.copy(aim).add(V(sin(angle)*14,14*tilt,cos(angle)*14));
 C.zoom=6/span;C.updateProjectionMatrix();C.lookAt(aim);C.updateMatrixWorld();R.render(S,C);
 const size=span*scale;
 c.drawImage(R.domElement,x-size/2,y-size/2,size,size);
 const project=v=>{let pt=v.clone().project(C);return [x+pt.x*size*.5,y-pt.y*size*.5]};
 const hand=s=>project(pose.hand.clone().setZ(s*.723));
 atlasConfig.current=null;
 return {hip:project(pose.H),knee:project(pose.K),shoulder:project(pose.D),com:project(pose.com),
         hands:[hand(1),hand(-1)],floor:project(V()),heel:project(V(pose.dist,0,0)),audit:window.audit};
}
