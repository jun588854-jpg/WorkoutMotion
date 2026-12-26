// Unilateral movement: the working humerus stays fixed for each exercise.
// +x is forward, +y up and +z toward the near arm.
function atlasPose(kind,p,o){
  const shoulderAngle=kind===2?p*pi:kind===0?pi:0;
  const flex=kind===2?.87:(1-p)*pi/2;
  const A=V(0,.21665,0),K=V(.116,.21665+Math.sqrt(1-.116**2-.061**2),0);
  const H=K.clone().add(V(-.177,Math.sqrt(1-.177**2-(hipSpan()-.287)**2),0));
  const D=H.clone().add(V(.047,1.289,0)),headDir=V(.081,1,0).normalize(),headAngle=.021;
  const head=D.clone().addScaledVector(headDir,.592);
  const shoulders={},pelvis={},limbs={},marks={H,D,head,k:K.clone().setZ(.287),a:A.clone().setZ(.348),farA:A.clone().setZ(-.348)};
  const uv=a=>V(sin(a),-cos(a),0);
  const radial=a=>V(-cos(a),-sin(a),0);
  const rear=radial(shoulderAngle),up=uv(shoulderAngle),fore=uv(shoulderAngle+flex);
  const side=V(0,0,1);
  for(const s of [-1,1]){
    pelvis[s]=H.clone().setZ(hipSpan()*s);
    shoulders[s]=D.clone().setZ(shoulderSpan()*s);
  }
  function arm(d,s){
    d.copy(shoulders[s]);
    if(s===1){
      const elbow=d.clone().addScaledVector(up,.755),hand=elbow.clone().addScaledVector(fore,.715);
      const grip=hand.clone().addScaledVector(fore,.102);
      const back=(u,v,z)=>d.clone().lerp(elbow,u).addScaledVector(rear,v).addScaledVector(side,z);
      Object.assign(marks,{shoulder:d,elbow,wrist:hand,grip,focus:back(.512,.085,.06),tip:back(.94,.073,.027),
        insertion:back(1.015,.066,.008),origin:D.clone().add(V(-.117,-.082,.356)),ridge:back(.116,.151,.029),
        start:elbow.clone().addScaledVector(uv(shoulderAngle+pi/2),.817),finish:elbow.clone().addScaledVector(up,.817)});
      for(let n=0;n<=36;n++)marks['arc'+n]=elbow.clone().addScaledVector(uv(shoulderAngle+pi*.5*n/36),.746);
      return limbs[s]={elbow,hand};
    }
    // Spare hand rests on the iliac crest.
    let hand=H.clone().add(V(.125,.126,-.451)),toward=hand.clone().sub(d),dist=toward.length();toward.normalize();
    let v=V(-.65,0,-.41);v.addScaledVector(toward,-v.dot(toward)).normalize();
    const a=(.755**2-.715**2+dist*dist)/(2*dist);
    const elbow=d.clone().addScaledVector(toward,a).addScaledVector(v,Math.sqrt(.755**2-a*a));
    marks.spare=hand;return limbs[s]={elbow,hand}
  }
  function palm(wrist,s,el){
    if(s<0){
      const first=j;restingHand(wrist,s);
      const q=new T.Quaternion().setFromUnitVectors(V(0,-1,0),wrist.clone().sub(el).normalize());
      for(let i=first;i<j;i++){pool[i].position.sub(wrist).applyQuaternion(q).add(wrist);pool[i].quaternion.premultiply(q)}
      return
    }
    secondSide(H,D,{K,A},head,limbs[-1]);
    const u=fore,n=radial(shoulderAngle+flex);
    const pt=(x,y,z)=>wrist.clone().addScaledVector(u,x).addScaledVector(n,y).addScaledVector(side,z);
    const m=ball(pt(.064,.029,0),.077,.118,.097);
    m.quaternion.setFromUnitVectors(V(0,1,0),u);
    for(let q=0;q<4;q++){
      const z=(q-1.5)*.049,sz=Math.abs(q-1.45)*.007;
      const a=pt(.092,.059,z),b=pt(.167-sz,.044,z),v=pt(.176-sz,-.025,z),w=pt(.122,-.052,z);
      seg(a,b,.027,.027);seg(b,v,.027,.027);seg(v,w,.023,.023)
    }
    seg(pt(.031,.003,-.062),pt(.066,-.072,-.078),.038,.036);
    seg(pt(.066,-.072,-.078),pt(.129,-.082,-.014),.034,.03);
  }
  return {H,D,K,A,arm,palm,headDir,headAngle,shoulders,pelvis,marks,up,rear,fore,shoulderAngle,flex,footAngle:0}
}

// Three distinct fascicle envelopes in the upper arm. The triceps lies
// posterior to the humerus; the long head spans shoulder AND elbow.
function atlasMuscle({d,el,add,weight}){
 const st=atlasConfig.current;
 if(st.far||!st.o.lit)return;
 const {rear,shoulderAngle,up,flex}=st.pose;
 const lifted=(1-cos(shoulderAngle))*.5,stretch=flex/(.5*pi);
 const safe=st.o.isolate;
 function belly(ang,offset,mid,len,width,depth,fan,sweep,intensity){
   const normal=rear.clone().multiplyScalar(cos(ang)).add(V(0,0,sin(ang)));
   const pos=d.clone().lerp(el,mid).addScaledVector(normal,offset);
   weight(intensity);
   add(pos,up,normal,len,width,depth,.94,sweep,fan,'arm');
 }
 const long=.254+.045*lifted+.018*stretch;
 belly(.32,.079,.508-.046*lifted,long,.086-.011*lifted,.086-.01*stretch,.41,-.18,1);
 belly(1.119,.085,.481,.212+.033*stretch,.062,.064,.45,.25,safe?.125:.95);
 belly(.717,.072,.735,.128+.014*stretch,.056,.058,.33,-.12,safe?.135:.88);
}

// The spoke follows cable travel. A low rear exit and high front exit take
// the line to the free weights via a fixed sheave. Plate count is illustrative.
const sleeveColors=[0xffbd52,0x65d8f1].map(color=>new T.MeshBasicMaterial({color}));
const ropeSkin=new T.MeshBasicMaterial({color:0xd9d5cb});
function station(pose,k,p,o){
 const {marks,D}=pose,{grip,start}=marks,t=k?1:-1;
 const z=.477, exitX=t*1.185, exitY=k?4.6:.385;
 const exit=V(exitX,exitY,z),line=exit.clone().sub(grip).normalize();
 function rod(a,b,r,kind=0){return seg(a,b,r,r,graphite+kind,cyl,.04)}
 function casePart(x,y,z,w,h,d,i=3){return obj(pad,V(x,y,z),w,h,d,graphite+i)}
 function light(m){m.material=sleeveColors[k];return m}
 const eye=grip.clone().addScaledVector(line,.24);
 rod(grip.clone().setZ(z-.178),grip.clone().setZ(z+.178),.037,3);
 for(const s of [-1,1]){
   const end=grip.clone().setZ(z+s*.164);
   rod(end,grip.clone().setZ(z+s*.19),.046,1);
   rod(end,eye,.0165,1)
 }
 ball(eye,.034,.034,.034,graphite+1);
 const clip=grip.clone().addScaledVector(line,.298);
 light(rod(eye,clip,.022));
 const length=exit.distanceTo(grip),travel=Math.max(0,length-start.distanceTo(exit));
 // Cable meets the rim of the exit pulley tangentially.
 const foot=exit.clone().addScaledVector(V(-line.y,line.x,0),.114);
 marks.cableTop=clip;marks.cableBase=foot;
 rod(clip,foot,.0094,1).material=ropeSkin;
 const stop=clip.clone().lerp(foot,.087);
 ball(stop,.042,.042,.042,graphite+1);
 if(o.cableOnly){
   if(!o.zoom){
    casePart(exitX,exitY,z-.147,.29,.296,.185,3);
    const pl=V(exitX,exitY,z);
    rod(pl.clone().setZ(z-.064),pl.clone().setZ(z+.075),.131,3);
    light(rod(pl.clone().setZ(z+.08),pl.clone().setZ(z+.102),.052,0));
    casePart(exitX,exitY+(k?.19:-.19),z-.127,.193,.339,.16,3)
   }
   return;
 }
 const sx=t*1.68,top=4.626;
 function wheel(x,y,r,roll=0){
   const at=(a,b)=>V(x+a*r,y+b*r,z);
   function disc(j,rad,dep,material){
     const c=at(0,0);c.z+=j;
     return rod(c.clone().setZ(c.z-dep/2),c.clone().setZ(c.z+dep/2),rad,material);
   }
   disc(0,r,.072,0);disc(.031,r*.833,.032,3);
   for(let a=0;a<3;a++){
     const theta=a*2*pi/3+roll;
     rod(at(0,0).setZ(z+.058),at(.705*cos(theta),.705*sin(theta)).setZ(z+.058),.012,0)
   }
   light(disc(.06,r*.267,.041,0));disc(.09,r*.117,.024,1);
 }
 const column=sx+t*.328;
 casePart(column,2.415,z-.116,.149,4.72,.19);
 casePart(sx,.091,z,1.116,.179,.689);
 casePart(sx,4.762,z,.872,.155,.426);
 casePart(sx,2.457,z-.207,.54,4.46,.066);
 for(const side of [-1,1]){
   const a=sx+side*.176;
   rod(V(a,.153,z),V(a,4.712,z),.023,1);
   casePart(a,.185,z,.101,.135,.14);
   casePart(a,4.641,z,.097,.134,.128);
 }
 for(let i=0;i<21;i++){
   const y=.48+.194*i;ball(V(column,y,z-.011),.025,.025,.009,graphite+3)
 }
 if(!k){
    rod(V(exitX+.114,.385,z),V(exitX+.114,top,z),.011,1);
    rod(V(exitX,top+.109,z),V(sx,top+.109,z),.01,1);
    wheel(exitX,top,.12,travel/.113)
 }else{
    rod(V(exitX,exitY+.113,z),V(sx,top+.113,z),.01,1)
 }
 casePart(exitX+.095*t,exitY,z-.123,.398,.19,.123,0);
 wheel(exitX,exitY,.123,-travel/.114);
 wheel(sx,top,.114,travel/.114);
 const count=k?6:4,base=.282,step=.134,N=10;
 const high=base+step*(N-1)+travel;
 rod(V(sx,high,z),V(sx,top,z),.016,1);
 for(let i=0;i<N;i++){
    const selected=i>=N-count,yy=base+i*step+(selected?travel:0);
    casePart(sx,yy,z,.574,.126,.403,selected?0:3);
    casePart(sx,yy-.003,z+.194,.51,.089,.03,3);
    if(selected)light(casePart(sx,yy,z+.212,.392,.048,.012,0));
    else casePart(sx,yy,z+.212,.392,.023,.011,0);
    if(i===N-count){
      light(rod(V(sx,yy,z+.217),V(sx,yy,z+.294),.029));
      ball(V(sx,yy,z+.311),.052,.052,.044,graphite+1)
    }
 }
 marks.block=V(sx,high-(count-1)*step*.5,z+.204);
 marks.low=V(sx,high-(count-1)*step-.06,z+.205);
 marks.high=V(sx,high+.06,z+.205);
 marks.stack=V(sx,1.39,z);
 marks.spool=exit;
}

const atlasConfig={current:null};
function atlasScene(kind,p,o={}){
 const {x=540,y=960,scale=220,angle=.35,tilt=.045,center=[0,2.13],opacity=0}=o;
 selectMale("kinetic");muscleStyle=opacity?"xray":"off";xrayOpacity=opacity;time=p*2;window.audit=[];
 hideEquipment=true;
 const pose=atlasPose(kind,p,o);
 atlasConfig.current={kind,p,pose,o,markers:pose.marks};
 const ref=body(false,0,5,time,pose.arm,pose);
 if(!o.bare) station(pose,kind,p,o);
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
