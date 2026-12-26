// Symmetric breaststroke rig in local body coordinates. +y is forward,
// +x faces into the water and z measures lateral displacement.
const swMetal=(a,b)=>new T.ShaderMaterial({
 vertexShader:'varying vec3 N;void main(){N=normalMatrix*normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 N; uniform vec3 a,b; void main(){vec3 n=normalize(N);float l=dot(n,normalize(vec3(-.44,.74,.59)));float v=pow(1.-abs(n.z),2.1);gl_FragColor=vec4(mix(a,b,.24+.41*l+.35*v)+.34*pow(max(l,0.),16.),1.);}',
 uniforms:{a:{value:new T.Vector3(...a)},b:{value:new T.Vector3(...b)}}});
const lens48=swMetal([.015,.079,.13],[.43,.79,.95]), band48=swMetal([.25,.109,.023],[1.,.83,.36]);
const pose48=(v)=>V(...v);
function swPoint(v,a,b,q){
 return v.clone().addScaledVector(a,b).add(q||V())
}
function swPellet(g,a,b,w,h,up,mat){
 const v=b.clone().sub(a),o=obj(g,a.clone().lerp(b,.5),w,v.length()*.5,h);
 const y=v.normalize(),z=up.clone().cross(y).normalize(),x=y.clone().cross(z);
 o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));
 if(mat)o.material=mat;
 return o;
}
function swimFoot(a,k,s,q){
 const v=q.foot.clone();v.z*=s;
 const to=n=>swPoint(a,v,n);
 const up=V(1,-.01,-s*.37);
 swPellet(geo,to(-.114),to(.366),.106,.115,up);
 swPellet(geo,to(.146),to(.490),.067,.132,up);
 q.mark['toe'+s]=to(.489);
 q.mark['ankle'+s]=a;q.mark['knee'+s]=k;
}
function swimPalm(w,el,s,q){
 const fw=q.digit.clone();fw.z*=s;
 const u=V(1,0,.17*s),lat=u.clone().cross(fw).normalize().multiplyScalar(s);
 const p=(a,b=0)=>swPoint(w,fw,a).addScaledVector(lat,b);
 swPellet(geo,p(-.067),p(.235),.063,.109,u);
 for(let i=0;i<4;i++){
   const x=(i-1.5)*.047;
   swPellet(geo,p(.136,x),p([.354,.374,.35,.32][i],x*1.15),.027,.0265,u);
 }
 swPellet(geo,p(.032,-.052),p(.221,-.127),.042,.035,u);
 q.mark['elbow'+s]=el;q.mark['hand'+s]=w;q.mark['tip'+s]=p(.374,-.024);
}
// Smooth wrist path, thumb direction, trunk angle and joint flexion at
// glide, catch, insweep, recovery, heels up, whip kick and streamline.
const swimKeys=[
 [0, .034,1.418,.142,   .01,1,-.12,   .00,.005,.014,.019,-.035,.01, .07,.018],
 [.085, .105,1.39,.74, .11,.88,.55,   .015,.01,.02,.03,-.02,.015,.11,.017],
 [.180, .36,1.06,1.29, .42,.38,.66,  .076,.016,.04,.04,.02,.04,.135,.032],
 [.250, .762,.50,1.31, .78,-.25,.32, .19,.031,.07,.055,.105,.07,.18,.035],
 [.322, .912,.06,.794, .63,-.14,-.6, .35,.086,.16,.101,.34,.093,.32,.12],
 [.390, .719,.20,.262, .03,.43,-.72, .41,.213,.25,.22,.79,.14,.31,.28],
 [.451, .507,.612,.152, -.03,.87,-.19, .273,.358,.386,.375,1.19,.163,.32,.52],
 [.525, .254,1.219,.164, -.19,.93,-.02, .068,.482,.501,.474,1.41,.225,.54,1.34],
 [.580, .156,1.398,.151, -.04,1,-.10, .002,.455,.511,.416,1.12,.46,.35,1.39],
 [.662, .062,1.416,.144, .015,1,-.11, -.028,.237,.36,.24,.482,.531,.16,.89],
 [.754, .034,1.418,.142, .01,1,-.12, -.019,.043,.075,.041,.063,.157,.09,.24],
 [.830, .034,1.418,.142, .01,1,-.12, -.004,.01,.025,.019,-.025,.026,.07,.023],
 [1, .034,1.418,.142, .01,1,-.12, .00,.005,.014,.019,-.035,.01,.07,.018]
];
function key48(p){
 const a=swimKeys,i=Math.min(a.length-2,Math.max(0,a.filter(k=>k[0]<=p).length-1));
 const u=cl((p-a[i][0])/(a[i+1][0]-a[i][0])),u2=u*u,u3=u2*u;
 return a[i].map((x,j)=>{
 const y=a[i+1][j],v=a[Math.max(0,i-1)][j],w=a[Math.min(i+2,a.length-1)][j];
 return x+(y-x)*u2*(3-2*u)+.5*(y-v)*(u3-2*u2+u)+.5*(w-x)*(u3-u2)
 })
}
function swimmer({phase=0,turn=0,pitch=0,push=0,view=6.32,focus=[0,.29,0]}={}){
 selectMale('kinetic');muscleStyle='off';hideEquipment=true;time=phase;window.audit=[];
 const [_,wx,wy,wz,dx,dy,dz,breathe,hipBend,wide,ankleWidth,heel,outside,footRise,footTurn]=key48(phase);
 const H=V(),D=V(-1.29*sin(breathe),1.29*cos(breathe),0);
 const roll=breathe*1.82+.026;
 const head=D.clone().addScaledVector(V(-sin(roll),cos(roll),0),.599);
 const legTh=hipBend+push*.89;
 const K=V(sin(legTh),-cos(legTh),wide+push*.212).normalize().add(V(0,0,.208));
 const h=heel+push*.89;
 const A=V(-sin(h),-cos(h),outside).normalize().multiplyScalar(1.03).add(K);
 A.z=Math.max(.177,A.z);
 const mark={H,D,head};
 const q={H,D,head,roll,K,A,mark,
   digit:V(dx,dy,dz).normalize(),
   foot:V(footRise+push*.83,-cos(footTurn)*(1-push)-.035,sin(footTurn)+push*.105).normalize()};
 function arm(d,s){
   const target=V(wx,wy,wz*s).applyAxisAngle(V(0,0,1),breathe*.38);
   target.z-=d.z;
   const dir=target.clone().normalize(),dist=Math.min(1.464,target.length());
   const bend=V(-.18-.52*cl((wx-.24)*2),-.13-.66*cl(wx),s*.93);
   bend.addScaledVector(dir,-dir.dot(bend)).normalize();
   const l=.755,m=.715,b=(l*l-m*m+dist*dist)/(2*dist);
   const elbow=d.clone().addScaledVector(dir,b).addScaledVector(bend,Math.sqrt(l*l-b*b));
   return {elbow,hand:d.clone().addScaledVector(dir,dist)};
 }
 body(false,0,5,time,arm,q);
 const cap=p=>head.clone().add(p.applyAxisAngle(V(0,0,1),roll));
 // Curved goggle strap, smoked lenses and nose bridge on the faceless head.
 const bandPt=a=>cap(V(.321*cos(a)+.011* cos(a),.041-.053*cos(a),.318*sin(a)));
 for(let i=0;i<44;i++){
   const a=2*pi*i/44;
   const m=seg(bandPt(a),bandPt(a+pi/22),.018,.018,0,cyl,0);
   m.material=band48
 }
 for(let s of [-1,1]){
  let v=ball(cap(V(.301,-.019,.121*s)),.063,.092,.126,2);
  v.quaternion.setFromEuler(new T.Euler(0,-.47*s,roll,'ZXY'));
  const g=ball(cap(V(.341,-.019,.141*s)),.049,.074,.113,3);
  g.quaternion.copy(v.quaternion);g.material=lens48
 }
 for(let i=j;i<pool.length;i++)pool[i].visible=false;
 const aim=V(...focus);C.up.set(0,1,0);
 C.position.copy(aim).add(V(-cos(turn)*cos(pitch),sin(pitch),sin(turn)*cos(pitch)).multiplyScalar(13));
 C.zoom=6/view;C.updateProjectionMatrix();C.lookAt(aim);C.updateMatrixWorld();
 R.render(S,C);
 const project=v=>{let p=v.clone().project(C);return [p.x*.5,-p.y*.5]};
 const data=Object.fromEntries(Object.entries(mark).map(([k,v])=>[k,project(v)]));
 if(window.audit.some(([l,m])=>abs48(l-.755)>.001||abs48(m-.715)>.001))throw Error('forearm length');
 hideEquipment=false;
 return {image:R.domElement,marks:data}
}
const abs48=Math.abs;
