// Lab animation. The athlete's loaded forearm turns about a fixed preacher-bench elbow.
const barAngle=u=>Math.PI*(-43+106*u)/180;
const socket=()=>V(-.405+.755/Math.SQRT2,2.59-.755/Math.SQRT2,0);
function weightPos(u){
 let a=barAngle(u);return socket().add(V(.715*cos(a),.715*sin(a),0))
}
function atlasPose(kind,p,o={}) {
 const hands={},elbows={},su=shoulderSpan();
 const H=V(-.65,1.327,0),D=V(-.405,2.59,0),K=V(.341,1.217,0),A=V(.39,.21665,0);
 function arm(sh,s){
   let elbow=socket().setZ(sh.z),hand=weightPos(p).setZ(sh.z);
   if(s<0){elbow=V(-.55,1.864,-.698);hand=V(.074,1.501,-.65)}
   hands[s]=hand;elbows[s]=elbow;return {hand,elbow}
 }
 function palm(hand,s){
   if(s<0){let i=j;restingHand(hand,s);let q=new T.Quaternion().setFromAxisAngle(V(0,0,1),1.035);
    for(;i<j;i++){pool[i].position.sub(hand).applyQuaternion(q).add(hand);pool[i].quaternion.premultiply(q)}return}
   secondSide(H,D,{K,A},D.clone().add(V(.236,.972,0).multiplyScalar(.592)),{elbow:elbows[-1],hand:hands[-1]});
   const i=j;coverGrip(hand,s,false);let q=new T.Quaternion().setFromAxisAngle(V(0,0,1),barAngle(p));
   for(let n=i;n<j;n++){pool[n].position.sub(hand).applyQuaternion(q).add(hand);pool[n].quaternion.premultiply(q)}
 }
 function equipment(){
   gymParts.dumbbell(hands[1]);
   const iron=graphite,steel=graphite+1,gold=graphite+2,mat=graphite+3;
   const cube=(x,y,z,w,h,d,m=iron)=>obj(pad,V(x,y,z),w,h,d,m);
   cube(-.635,.99,0,.976,.171,1.025,mat);cube(-.687,.87,0,.735,.074,.833);
   cube(-.671,.497,0,.185,.793,.195,steel);
   cube(-.69,.119,0,1.09,.138,.172);
   for(let x of [-1.12,-.175])cube(x,.073,0,.201,.14,1.42);
   cube(-.17,.867,0,.162,1.4,.132);
   cube(-.17,1.606,0,.12,.42,.105,steel);
   for(let i=0;i<3;i++)ball(V(-.17,.96+i*.13,.062),.024,.024,.024,mat);
   cube(-.154,1.80,.379,.12,.135,.838,iron);
   cube(-.154,1.94,su,.123,.316,.15,steel);
   cube(-.232,2.095,su,.634,.095,.49,iron).rotation.z=-pi/4;
   cube(-.183,2.151,su,.805,.169,.608,mat).rotation.z=-pi/4;
   cube(-.188,2.142,su,.773,.021,.615,gold).rotation.z=-pi/4;
   obj(cyl,V(-.151,1.914,su+.094),.059,.062,.059,gold).rotation.x=pi/2;
 }
 return {A,H,D,K,headDir:V(.236,.972,0),headAngle:.463,footAngle:0,arm,palm,hands,elbows,equipment}
}

function atlasMuscle({H,D,b,k,a,d,el,anatomy,add,weight}){
 const {kind,p,pose,o}=atlasConfig.current;
 const {humerus,inside,flex,radius}=anatomy;
 const lat=humerus.clone().cross(inside).normalize();if(lat.z<0&&kind!=="flex")lat.negate();
 const head=D.clone().add(V(0,.592,0));
 const point=t=>d.clone().lerp(el,t).addScaledVector(inside,.095+.027*flex).addScaledVector(lat,kind==="flex"?-.032:.052);
 const belly=point(.545-.05*flex);
 atlasConfig.current.markers={el,d,head,h:pose.hands[1],other:pose.hands[-1],b:belly,bb:V(belly.x,belly.y,-belly.z),p50:point(.5),p60:point(.60),p70:point(.7),wrist:el.clone().lerp(pose.hands[1],.83),hinge:V(el.x,el.y,1.30),knob:V(pose.hands[1].x,pose.hands[1].y,1.19)};
 weight(atlasConfig.current.far?0:o.active??1);
 for(const s of [1,-1]){
   const n=inside.clone().multiplyScalar(.861).addScaledVector(lat,.509*s).normalize();
   const swell=o.swell||0;const center=d.clone().lerp(el,.556-.06*flex+.014*s).addScaledVector(n,.08+.024*flex+swell*.37);
   add(center,humerus.clone().addScaledVector(lat,-s*.089),n,.307-.073*flex+.01*s,.069+.014*flex+swell*.52,.061+.017*flex+swell*.53,.54+.4*p,s*.114,.091,'arm');
 }
}
