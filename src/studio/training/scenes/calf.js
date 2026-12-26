function atlasPose(kind,p,o){
 if(kind==='squat')return null;
 if(kind.endsWith('Calf'))return calfPose21(kind,p,o);
 return atlasQuads(kind,p,o);
}
// Seated knee extension and bilateral leg press. Motion is driven by the
// two links of the leg and the knee angle, rather than by sliding the knee.
function atlasQuads(kind,p,o={}){
  const press=kind==="press"||kind==="legpress",q=cl(p);
  const a=press?pi/4:.872664626*cl(o.recline||0);
  const H=press?V(-.895,1.309,0):V(-.51,1.492,0);
  const n=V(cos(a),sin(a),0),up=V(-sin(a),cos(a),0);
  const at=(x,y,z=0)=>H.clone().addScaledVector(n,x).addScaledVector(up,y).setZ(z);
  const D=at(0,1.29);
  const f=Math.sqrt(1-.079**2),s=Math.sqrt(1-.061**2);
  const knee=pi*.5-q*(pi*.5-.068);
  // In sled coordinates the ankles stay one shin length below the hip.
  // This yields 90 degrees of hip flexion at the bottom and about 62 at
  // the top, without letting the foot slide on the tilting platform.
  const travel=Math.sqrt(f*f+2*f*s*cos(knee));
  const hip=press?Math.atan2(-s,travel)+Math.atan2(s*sin(knee),f+s*cos(knee)):0;
  const K=press?at(f*cos(hip),f*sin(hip)):H.clone().add(V(f,0,0));
  const along=V(cos(hip-knee),sin(hip-knee),0);
  const normal=V(-along.y,along.x,0);
  const A=press?at(travel,-s):K.clone().addScaledVector(along,s);
  const footAngle=press?a+.307+.416*q:pi*.5-knee-.083;
  const sole=V(cos(footAngle),sin(footAngle),0);
  const rear=V(sin(footAngle),-cos(footAngle),0);
  const deck=A.clone().addScaledVector(rear,.21665).addScaledVector(sole,.136);
  const roller=K.clone().addScaledVector(along,.738).addScaledVector(normal,.251);
  const load=press?at(travel+.537,-1.540):K.clone().addScaledVector(along,.628).addScaledVector(normal,.362);
  const handAt=z=>at(.152,.084,.697*z);
  function arm(sh,z){
    const hand=handAt(z),dir=hand.clone().sub(sh),dist=dir.length();dir.normalize();
    const bend=n.clone().negate().add(V(0,0,.47*z));
    bend.addScaledVector(dir,-bend.dot(dir)).normalize();
    const u=(.755**2-.715**2+dist*dist)/(2*dist);
    const elbow=sh.clone().addScaledVector(dir,u).addScaledVector(bend,Math.sqrt(.755**2-u*u));
    return {hand,elbow};
  }
  function equipment(){
    const iron=graphite,steel=graphite+1,brass=graphite+2,rubber=graphite+3;
    const block=(v,w,h,d,m=iron,t=0)=>{
      const b=obj(pad,v,w,h,d,m);b.rotation.z=t;return b;
    };
    const axle=(v,z,r,w,m=steel)=>{obj(cyl,V(v.x,v.y,z),r,w,r,m).rotation.x=pi/2};
    const zz=(v,z)=>v.clone().setZ(z);
    const link=(a,b,w,d,m=iron)=>{
      const u=b.clone().sub(a);
      block(a.clone().lerp(b,.5),u.length(),w,d,m).quaternion.setFromUnitVectors(V(1,0,0),u.normalize());
    };
    const cap=(v,z,sign,r)=>{
      axle(v,z,r,.035,iron);axle(v,z+sign*.021,r*.79,.014,brass);
      axle(v,z+sign*.032,r*.644,.013,rubber);axle(v,z+sign*.046,r*.304,.024,steel);
    };
    const foot=(x,width)=>{
      block(V(x,.087,0),.216,.128,width);
      for(const sign of [-1,1])block(V(x,.075,sign*(width/2-.073)),.254,.150,.18,rubber);
    };
    const weight=(v,z,r,sign)=>{
      const ring=(gap,k,d,m)=>axle(v,sign*(z+gap),r*k,d,m);
      ring(-.102,.39,.039,iron);ring(-.043,.965,.086,rubber);
      ring(.02,1,.078,iron);ring(.064,.952,.014,rubber);
      ring(.076,.846,.014,iron);ring(.086,.798,.012,rubber);
      ring(.095,.392,.019,iron);ring(.112,.317,.017,brass);
      ring(.123,.274,.011,rubber);ring(.169,.195,.084,steel);
      ring(.217,.163,.026,rubber);
    };
    // The backrest, head cushion and handles tilt about the hip for the
    // alternative knee extension condition; the seat never rotates.
    const backAngle=a+pi/2,backH=press?1.865:1.554;
    block(at(-.351,.766),backH,.198,.875,rubber,backAngle);
    block(at(-.486,.756),backH-.052,.095,.52,iron,backAngle);
    block(at(-.311,1.793),.605,.163,.678,rubber,backAngle);
    block(at(-.426,1.737),.59,.084,.41,iron,backAngle);
    const seat=H.clone().add(V(press?.113:.170,-.369,0));
    block(seat,press?.968:1.038,.197,.979,rubber,press?.063:.028);
    block(seat.clone().add(V(0,-.154,0)),.887,.118,.629,iron);
    const root=H.clone().add(V(-.231,-.535,0));
    const hinge=at(-.491,.079);
    link(root,hinge,.139,.185);link(hinge,at(-.495,.964),.132,.145);
    for(const sign of [-1,1]){
      cap(hinge,.328*sign,sign,.091);
      const h=handAt(sign);
      link(zz(seat.clone().add(V(0,-.122,0)),sign*.258),at(-.038,-.418,sign*.54),.099,.112);
      link(at(-.038,-.418,sign*.54),zz(h,sign*.54),.089,.101);
      axle(h,.689*sign,.05,.389,steel);axle(h,.696*sign,.060,.277,rubber);
      axle(h,.849*sign,.065,.028,brass);
    }
    if(!press){
      const left=V(-1.217,.174,0),right=V(.91,.174,0);
      foot(left.x,1.567);foot(right.x,1.567);
      link(left,right,.146,.258);
      link(V(-1.159,.184,0),root,.167,.186);
      link(V(-.461,.166,0),V(-.377,.964,0),.119,.158);
      link(V(.212,.181,-.308),V(-.114,.965,-.308),.129,.145);
      axle(V(-.497,.969,0),0,.062,1.225,steel);
      // The front roller stays in contact with the distal third of the shin.
      for(const sign of [-1,1]){
        const z=sign*.551;
        link(V(-.497,.969,z),V(.174,1.028,z),.119,.111);
        link(V(.108,1.028,z),zz(K,z),.134,.113);
        axle(K,sign*.605,.125,.151,rubber);
        const offset=K.clone().addScaledVector(along,.216).addScaledVector(normal,.183);
        link(zz(K,sign*.661),zz(offset,sign*.661),.107,.069);
        link(zz(offset,sign*.661),zz(roller,sign*.661),.104,.069);
        cap(K,sign*.697,sign,.125);
        axle(roller,sign*.312,.133,.528,rubber);axle(roller,sign*.582,.137,.025,iron);
        axle(roller,sign*.571,.139,.016,brass);cap(roller,sign*.696,sign,.083);
      }
      axle(roller,0,.041,1.382,steel);
      link(zz(K,-.703),zz(load,-.703),.083,.066);
      axle(load,-.833,.046,.298,steel);weight(load,.907,.238,-1);
    }else{
      const front=at(2.598,-1.678),right=V(front.x,.163,0),left=V(-2.135,.163,0);
      foot(left.x,1.64);foot(right.x,1.64);link(left,right,.138,.262);
      link(left,at(-.469,.843),.191,.173);
      link(root,V(-1.321,.153,0),.146,.183);
      link(V(-1.321,.153,0),V(-.569,.797,0),.118,.179);
      const carriage=travel+.435;
      const board=deck.clone().addScaledVector(rear,.091);
      block(board,.974,.157,1.193,iron,footAngle);
      block(deck.clone().addScaledVector(rear,.016),.939,.032,1.18,rubber,footAngle);
      for(const j of [-1,1]){
        block(board.clone().addScaledVector(sole,j*.432),.026,.166,1.207,brass,footAngle);
        const z=j*.317;
        const rail=(x,y,w,h,d,m)=>block(at(x,y,z),w,h,d,m,a);
        rail(1.483,-1.694,2.329,.122,.125,iron);
        rail(1.481,-1.617,2.269,.052,.082,steel);
        link(zz(front,z),zz(right,z),.143,.138);
        link(V(front.x-.853,.163,z),zz(front,z),.102,.117);
        link(V(-.488,.174,z),at(.504,-1.681,z),.126,.155);
        rail(2.61,-1.661,.121,.181,.158,rubber);
        rail(2.543,-1.661,.022,.188,.163,brass);
        rail(carriage,-1.536,.602,.122,.164,iron);
        rail(carriage,-1.447,.452,.056,.127,rubber);
        // A small trunnion just outside each ankle keeps the foot plate
        // flush with the sole while the sled advances on the guide rails.
        const z1=.574*j;
        const trunnion=zz(A,z1);
        const head=at(carriage,-1.516,z1);
        link(head,trunnion,.105,.079,iron);
        const brace=board.clone().addScaledVector(rear,.049);
        link(trunnion,zz(brace.clone().addScaledVector(sole,.113),z1),.086,.074,iron);
        link(trunnion,zz(brace.clone().addScaledVector(sole,-.257),z1),.087,.074,iron);
        link(head,at(carriage-.187,-1.506,z1),.105,.074,iron);
        link(at(carriage-.187,-1.506,z1),trunnion,.089,.074,iron);
        cap(A,z1+.05*j,j,.095);
        weight(load,.728,.284,j);
      }
      axle(load,0,.051,1.746,steel);
    }
  }
  return {A,K,H,D,arm,equipment,footAngle,deck,roller,load,headAngle:a*.78-.047,
    headDir:n.clone().multiplyScalar(.125).addScaledVector(up,.992).normalize(),
    palm(hand,z){coverGrip(hand,z,false)}
  };
}

// Matched heel-raise machines. Origin on the ground. The model faces +X.
// The shoe rolls on the front of the sole, then dorsiflexes around the step lip.
function calfPose21(kind,p,o={}){
  const sit=kind==='seatedCalf', rise=cl(p);
  const toe=.286, deck=.36, pitch=-.229+.754*rise;
  const footAngle=-pitch, sole=studioBody.foot.attributes.position;
  function support(a){
    const sx=1.12*sin(a),cy=cos(a);
    let h=0;
    for(let i=0;i<sole.count;i++)
      h=Math.max(h,sx*sole.getX(i)+cy*(.21665-sole.getY(i)));
    return h;
  }
  const A=pitch<=0
    ?V(toe*(1-cos(pitch))+.21665*sin(pitch),deck+toe*sin(pitch)+.21665*cos(pitch),0)
    :V(pitch*(support(0)+4*support(.5*pitch)+support(pitch))/6,deck+support(pitch),0);
  const shin=Math.sqrt(1-.061**2), femur=Math.sqrt(1-.079**2);
  let K,H,D;
  if(sit){
    // Keep the ischia on the bench. Solve the ankle-to-hip triangle so the
    // knee moves up while the thigh pitches relative to the fixed seat.
    H=V(-.937,1.622,0);
    const q=H.clone().sub(A),span=q.length();
    q.normalize();
    const along=(shin*shin-femur*femur+span*span)/(2*span);
    K=A.clone().addScaledVector(q,along)
      .addScaledVector(V(q.y,-q.x,0),Math.sqrt(shin*shin-along*along));
    D=H.clone().add(V(sin(.157)*1.29,cos(.157)*1.29,0));
  }else{
    // A nearly straight knee is held at a constant angle. The loaded yoke
    // translates vertically with the shoulder instead of bobbing forward.
    const bend=.056;
    const dx=sin(bend)*(shin-femur),dy=cos(bend)*(shin+femur);
    const a=Math.asin((.156-A.x)/Math.hypot(dx,dy))-Math.atan2(dx,dy);
    K=A.clone().add(V(shin*sin(a+bend),shin*cos(a+bend),0));
    H=K.clone().add(V(femur*sin(a-bend),femur*cos(a-bend),0));
    D=H.clone().add(V(sin(.082)*1.29,cos(.082)*1.29,0));
  }
  const pivot=V(1.51,1.895,0),lever=1.704;
  const target=K.clone().lerp(H,.237).add(V(0,.34,0));
  const padAxis=V(pivot.x-Math.sqrt(lever*lever-(target.y-pivot.y)**2),target.y,0);
  const bar=sit?padAxis.clone().add(V(.025,.136,0)):D.clone().add(V(.61,-.027,0));
  const handle=s=>bar.clone().setZ(s*(sit?.684:.635));
  const hands={},elbows={};
  function arm(sh,s){
    const hand=handle(s),line=hand.clone().sub(sh),span=line.length();
    line.normalize();
    const elbowDir=V(sit?-1:.015,-1,.32*s);
    elbowDir.addScaledVector(line,-elbowDir.dot(line)).normalize();
    const u=.755,v=.715,d=(u*u-v*v+span*span)/(2*span);
    const elbow=sh.clone().addScaledVector(line,d).addScaledVector(elbowDir,Math.sqrt(Math.max(0,u*u-d*d)));
    hands[s]=hand;elbows[s]=elbow;
    return {elbow,hand};
  }
  function equipment(){
    const iron=graphite,steel=graphite+1,brass=graphite+2,rubber=graphite+3;
    const block=(v,w,h,d,m=iron,t=0)=>{
      const b=obj(pad,v,w,h,d,m); b.rotation.z=t;return b;
    };
    const axle=(v,z,r,w,m=steel)=>{obj(cyl,V(v.x,v.y,z),r,w,r,m).rotation.x=pi/2;};
    const link=(a,b,w,d,m=iron)=>{
      const u=b.clone().sub(a);
      block(a.clone().lerp(b,.5),u.length(),w,d,m).quaternion.setFromUnitVectors(V(1,0,0),u.normalize());
    };
    const zz=(v,z)=>v.clone().setZ(z);
    function base(x,width){
      block(V(x,.085,0),.192,.122,width);
      for(const s of [-1,1])block(V(x,.072,(width*.5-.068)*s),.217,.144,.176,rubber);
    }
    function cap(v,z,s,r){
      axle(v,z,r,.042,iron);
      axle(v,z+.023*s,r*.805,.014,brass);
      axle(v,z+.034*s,r*.637,.014,rubber);
      axle(v,z+.047*s,r*.306,.023,steel);
    }
    function weight(v,z,rad){
      axle(v,0,.051,2*(z+.225),steel);
      for(const s of [-1,1]){
        const disk=(delta,r,width,m)=>axle(v,s*(z+delta),r*rad,width,m);
        disk(-.112,.39,.056,iron);
        disk(-.044,.967,.088,rubber);
        disk(.022,.995,.076,iron);
        disk(.063,.974,.016,rubber);
        disk(.072,.846,.012,iron);
        disk(.078,.813,.014,rubber);
        disk(.089,.384,.016,iron);
        disk(.100,.317,.014,brass);
        disk(.115,.275,.021,iron);
        disk(.209,.154,.044,rubber);
      }
    }
    // A short, non-slip platform supports only the forefoot.
    const rear=sit?-1.10:-.342,front=sit?1.57:1.355;
    base(rear,1.486);base(front,1.486);
    block(V((rear+front)/2,.10,0),front-rear,.126,.164);
    block(V(toe+.198,.213,0),.316,.196,.946);
    block(V(toe+.202,deck-.056,0),.404,.094,1.081,iron);
    block(V(toe+.201,deck-.018,0),.406,.036,1.111,rubber);
    block(V(toe+.003,deck-.051,0),.017,.028,1.054,brass);
    for(const s of [-1,1]){
      axle(bar,s*(sit?.681:.636),.05,.309,rubber);
      axle(bar,s*(sit?.842:.794),.055,.021,brass);
      axle(bar,s*(sit?.861:.813),.049,.021,iron);
    }
    if(sit){
      // Saddle, adjustable post and heel clearance under the lever.
      const seatX=H.x+.064;
      link(V(-1.046,.136,0),V(seatX,.819,0),.215,.237);
      block(V(seatX,.923,0),.151,.47,.173,steel);
      block(V(seatX,.823,0),.231,.086,.255,rubber);
      cap(V(seatX,.80,0),.137,1,.061);
      block(V(seatX,1.107,0),.683,.145,.521);
      block(V(seatX,1.248,0),.839,.186,.925,rubber,-.037);
      link(V(1.57,.119,0),pivot,.162,.298);
      link(V(.938,.143,0),V(1.545,.764,0),.107,.125);
      link(pivot,padAxis,.141,.145);
      // The plate horn follows the moving lever in front of both knees.
      const hub=pivot.clone().lerp(padAxis,.433);
      weight(hub,.261,.295);
      axle(pivot,0,.147,.427,iron);
      axle(padAxis,0,.058,1.043,steel);
      for(const s of [-1,1]){
        cap(pivot,s*.217,s,.124);
        axle(padAxis,.275*s,.147,.428,rubber);
        axle(padAxis,.497*s,.138,.028,iron);
        link(zz(padAxis,s*.524),zz(bar,s*.524),.082,.047);
        axle(bar,s*.621,.037,.236,steel);
      }
    }else{
      // Front guide rods and a moving, padded shoulder carriage.
      const load=V(1.319,D.y+.273,0), yoke=V(D.x-.012,D.y+.405,0);
      block(V(1.319,4.766,0),.206,.13,1.027,iron);
      for(const s of [-1,1]){
        const z=.395*s;
        block(V(1.319,.278,z),.204,.338,.211,iron);
        obj(cyl,V(1.319,2.549,z),.039,4.409,.039,steel);
        obj(cyl,V(1.319,load.y,z),.088,.526,.088,iron);
        obj(cyl,V(1.319,load.y+.234,z),.089,.027,.089,brass);
        obj(cyl,V(1.319,load.y-.23,z),.089,.026,.089,rubber);
        link(V(.943,.137,z),V(1.319,.437,z),.103,.112);
        block(V(yoke.x,yoke.y-.133,z),.473,.193,.358,rubber,.008);
        block(V(yoke.x,yoke.y-.015,z),.493,.089,.318,iron);
        link(zz(yoke,z),zz(load,z),.119,.144,iron);
        const above=zz(yoke,z).lerp(zz(load,z),.56);
        link(above,zz(bar,z),.082,.096);
        axle(bar,s*.49,.042,.313,steel);
      }
      weight(load,.621,.311);
    }
  }
  return {A,K,H,D,arm,footAngle,equipment,hands,elbows,headDir:V(.048,.999,0),headAngle:.068,
    palm(hand,s){coverGrip(hand,s,false);},
    deck:V(toe,deck,0),load:sit?pivot.clone().lerp(padAxis,.433):V(1.319,D.y+.273,0)};
}

// Tibial frame shared by moving muscle volumes and leader lines.
// Gastrocnemius heads bridge the knee. Soleus belly sits lower and deeper.
function calfMuscle21({H,D,b,k,a,d,el,up,rear,anatomy,add,zone,band,weight}){
 const st=atlasConfig.current,{kind,pose,o}=st;
 const p=cl(st.p);
 const shin=a.clone().sub(k).normalize(),post=V(shin.y,-shin.x,0).normalize(),side=post.clone().cross(shin).normalize();
 const at=(u,z,s=0)=>k.clone().lerp(a,u).addScaledVector(post,z).addScaledVector(side,s);

 const opp=v=>V(v.x,v.y,-v.z);
 const foot=pose.footAngle??0;
 const footAt=(x,y)=>a.clone().add(V(x*cos(foot)-y*sin(foot),x*sin(foot)+y*cos(foot),0));
 const bent=kind==='seatedCalf',u=p*.045+(bent?.018:0);
 const lat=at(.312-u,.096,.069),med=at(.36-u,.103,-.065);
 const sol=at(.527-p*.034,.067,.022), gast=at(.342-u,.145,.0);
 const origin= b.clone().lerp(k,.89).addScaledVector(post,.092);
 st.markers={lat,med,gast,sol,b:gast,load:pose.load,deck:pose.deck,knee:k.clone(),ankle:a.clone(),opp:opp(gast),otherK:opp(k),otherA:opp(a),origin,soleOrigin:at(.135,.069),
   hip:b.clone(),heel:footAt(-.094,-.164),toe:footAt(.41,-.19),achilles:at(.956,.144),gEnd:at(.614-p*.043,.111),sEnd:at(.806-p*.033,.096),soleFar:opp(sol)};
 const w=(name,v)=>weight((o.active??1)*(o.layers?.[name]??1)*v);
 const face=(s)=>post.clone().addScaledVector(side,s).normalize();
 const subtle=.76+.22*p;
 w('lat',1);add(lat,shin.clone().addScaledVector(side,-.035),face(.54),.249-p*.035-(bent?.023:0),.080+.007*p,.074+.005*p,subtle,.19,.26,"forearm");
 w('med',1);add(med,shin.clone().addScaledVector(side,.07),face(-.435),.294-p*.04-(bent?.025:0),.089+.008*p,.08+.007*p,subtle,-.21,.29,"forearm");
 w('sol',1);
 add(sol,shin,face(.09),.317-.042*p,.14+.009*p,.074+.007*p,subtle,.137,.47,"forearm");
}

function atlasMuscle({H,D,b,k,a,d,el,up,rear,anatomy,add,zone,band,weight}){
 const st=atlasConfig.current,{kind,p,pose,o}=st;
 if(kind.endsWith('Calf'))return calfMuscle21(arguments[0]);
 const {thigh,kneeFront}=anatomy,side=thigh.clone().cross(kneeFront).normalize();
 const dir=t=>kneeFront.clone().multiplyScalar(Math.cos(t)).addScaledVector(side,Math.sin(t));
 const locate=(f,t=0,h=.139)=>b.clone().lerp(k,f).addScaledVector(dir(t),h);
 const flexion=1-Math.min(1,Math.max(0,anatomy.kneeBend));
 st.markers={quad:locate(.488,.9),front:locate(.5,.14,.194),hip:b,knee:k,ankle:a};
 if(pose?.roller) Object.assign(st.markers,{roller:pose.roller,load:pose.load});
 if(o.path){
   st.markers.pin=pose.roller.clone().setZ(.744);
   st.markers.shoe=a;
   for(let n=0;n<=48;n++){
     const t=n/48*(pi*.5-.068)-pi*.5;
     st.markers['path'+n]=pose.K.clone().add(V(1.424*cos(t)-.345*sin(t),1.424*sin(t)+.345*cos(t),.744));
   }
 }
 for(const [len,along,theta,width,splay] of [[.368,.502,1.03,.115,-.1],[.273,.63,-.94,.084,.115],[.379,.464,.04,.086,0]]){
   weight((o.active??1)*(o.frontOnly&&Math.abs(theta)>.2?.1:1));
   add(locate(along+.032*(1-flexion),theta,.114),thigh.clone().addScaledVector(side,splay),dir(theta),
    len+.041*(1-flexion),width+.011*flexion,.084+.008*flexion,.65+.34*flexion,theta*.172,theta>.4?.36:.14);
 }
}
