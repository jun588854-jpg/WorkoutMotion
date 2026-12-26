// Right and left half surfaces share the same pelvis and spinal axis.
let walkOtherHalf;
const walkingHalfShaders=new WeakMap();
function walkHalf(mesh,side){
 const m=mesh.material;
 if(!walkingHalfShaders.has(m)){
   const shader=new T.ShaderMaterial({uniforms:m.uniforms,vertexShader:m.vertexShader,
     fragmentShader:m.fragmentShader.replace('void main(){','void main(){if(worldPoint.z'+(side>0?'<':'>=')+'0.) discard;')});
   walkingHalfShaders.set(m,shader);
 }
 mesh.material=walkingHalfShaders.get(m);
}


// The shaded body is bilaterally symmetric by default. For asymmetric gaits
// the second field supplies an independent hip chain and grounded shoe.
function secondSide(H,D,leg,head,far){
 const m=pool[j-1];if(!m?.geometry.userData.continuousBody)return;
 const main=atlasConfig.current,mirror=v=>v.clone().setZ(-v.z);
 try{
   atlasConfig.current={...main,far:true};
   walkOtherHalf??=createContinuousBody();
   walkOtherHalf({H,D,K:leg.K,A:leg.A,b:main.pose.pelvis?mirror(main.pose.pelvis[-1]):H.clone().setZ(hipSpan()),
    k:leg.K.clone().setZ(.287),a:leg.A.clone().setZ(.348),d:main.pose.shoulders?mirror(main.pose.shoulders[-1]):D.clone().setZ(shoulderSpan()),
    el:mirror(far.elbow),hand:mirror(far.hand),head},main.pose.hikeBoot?2:5);
   walkHalf(m,1);walkHalf(pool[j-1],-1)
 }finally{atlasConfig.current=main}
}
