const world = new T.Scene(),
  eye = new T.PerspectiveCamera(55, 9 / 16, 0.045, 68);
const optic = new T.WebGLRenderer({
  alpha: false,
  antialias: true,
  preserveDrawingBuffer: true,
});
optic.setSize(900, 1600);
optic.setClearColor(0x080409);
let seed = 68184;
function random84() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
const U84 = { clock: { value: 0 }, aqua: { value: 0 } };
const tissue = new T.ShaderMaterial({
  uniforms: U84,
  vertexShader: `
varying vec3 n,p;varying vec2 v;
void main(){v=uv;n=normalMatrix*normal;vec4 q=modelViewMatrix*vec4(position,1.);p=q.xyz;gl_Position=projectionMatrix*q;}`,
  fragmentShader: `
varying vec3 n,p;varying vec2 v;uniform float clock,aqua;
void main(){
 vec3 N=normalize(n),V=normalize(-p),L=normalize(vec3(.35,.92,.22));
 float r=pow(1.-abs(dot(N,V)),2.3);
 float a=v.x*2250.+1.2*sin(v.y*70.+v.x*20.);
 float b=v.y*6.283185;
 float str=.72+.15*cos(a)+.07*cos(a*2.01)+.06*sin(4.*a);
 float stripe=pow(.5+.5*sin(b*31.+sin(a*.024)),6.);
 float dif=.28+.62*max(0.,dot(L,N))+.15*N.x;
 float l=pow(max(0.,dot(normalize(L+V),N)),22.);
 float wave=pow(.5+.5*cos(31.*v.x+clock*2.8),11.);
 vec3 warm=vec3(.69,.164,.103),cool=vec3(.41,.131,.174);
 vec3 sh=mix(warm,cool,aqua)*str*(dif+.2*stripe);
 sh+=mix(vec3(1.,.35,.09),vec3(.36,.62,.91),aqua)*(.35*r+.34*wave*(.38+stripe)+.26*l);
 sh+=vec3(.63,.36,.23)*l*str;
 gl_FragColor=vec4(mix(vec3(.038,.016,.032),sh,exp(-length(p)*.068)),1.);
}`,
});
function path84(z) {
  return V(0.65 * sin(z * 0.31), 0.49 * cos(z * 0.28), z);
}
for (let i = 0; i < 26; i++) {
  let pts = [],
    angle = (tau * (i % 13)) / 13 + (i >= 13 ? 0.213 : 0),
    rr = i < 13 ? 2.32 + random84() * 0.51 : 3.64;
  for (let j = 0; j < 43; j++) {
    let z = 10 - j * 1.45,
      a = angle + 0.052 * z + 0.07 * sin(i + z * 0.36),
      r = rr + 0.16 * cos(z * 0.54 + i * 3);
    pts.push(path84(z).add(V(r * cos(a), r * sin(a), 0)));
  }
  let g = new T.TubeGeometry(
    new T.CatmullRomCurve3(pts),
    192,
    0.44 + random84() * 0.29,
    22,
    false,
  );
  world.add(new T.Mesh(g, tissue));
}
const speckMat = new T.ShaderMaterial({
  uniforms: U84,
  vertexShader: `
varying vec3 n,p;varying float f;
void main(){n=normalMatrix*mat3(instanceMatrix)*normal;vec4 q=modelViewMatrix*instanceMatrix*vec4(position,1.);p=q.xyz;f=fract(instanceMatrix[3].x*34.);gl_Position=projectionMatrix*q;}`,
  fragmentShader: `
varying vec3 n,p;varying float f;uniform float aqua;
void main(){
vec3 N=normalize(n),V=normalize(-p);
float edge=pow(1.-abs(dot(N,V)),1.6);
float spec=pow(max(dot(normalize(vec3(-.38,.6,.83)),N),0.),20.);
float b=.16+.57*pow(max(.0,dot(N,normalize(vec3(.26,-.82,.43)))),2.)+.95*edge;
vec3 col=mix(vec3(1.52,.82,.18),vec3(.19,.77,1.19),aqua);
vec3 z=col*(b+.23*(1.-aqua))+vec3(1.,.99,.91)*(spec+.27*edge);
gl_FragColor=vec4(mix(vec3(.06,.02,.03),z,exp(-length(p)*.043)),1.);
}`,
});
const swarm = new T.InstancedMesh(
    new T.SphereGeometry(1, 18, 14),
    speckMat,
    468,
  ),
  node84 = new T.Object3D();
world.add(swarm);
swarm.frustumCulled = false;
const loc84 = Array.from({ length: 468 }, (_, i) => [
  random84() * tau,
  random84(),
  random84(),
  random84() ** 3,
  0.6 + random84(),
]);
function micro84(t) {
  let p = t - 3.38,
    wet = ease((t - 10.61) / 1.07),
    fly = 1.09 * p + 4.9 * easeOut(p / 1.35) + 3.96 * ease((p - 6.59) / 1.6);
  U84.clock.value = p;
  U84.aqua.value = wet;
  let z = 4 - fly,
    cam = path84(z),
    aim = path84(z - 3.4);
  cam.x += 0.8 * sin(p * 0.83);
  cam.y += 0.54 * cos(p * 0.97);
  aim.x += 1.1 * cos(p * 0.72);
  aim.y += 0.87 * sin(p * 0.72);
  eye.position.copy(cam);
  eye.lookAt(aim);
  eye.rotateZ(0.25 * sin(p * 0.68) + 0.12 * p);
  eye.updateMatrixWorld();
  let halos = [];
  for (let i = 0; i < loc84.length; i++) {
    let [a, d, h, w, s] = loc84[i],
      b = a + 0.18 * p + 0.055 * sin(1.2 * p + i),
      tZ = z - ((h * 25 + 300 - fly * (0.67 + s * 0.22)) % 25) + 0.38;
    let r = 0.32 + 1.57 * d + 0.12 * sin(p * 1.3 + i),
      pos = path84(tZ).add(V(r * cos(b), r * sin(b), 0));
    let sz =
      (0.014 + w * 0.083) * (1 + 0.42 * wet) * cl((z - tZ - 0.13) / 0.54);
    node84.position.copy(pos);
    node84.scale.set(sz, sz * (1 + wet * 0.12), sz);
    node84.updateMatrix();
    swarm.setMatrixAt(i, node84.matrix);
    if (w > 0.12 && sz > 0.01) {
      let v = pos.clone().project(eye);
      if (v.z < 1 && v.z > 0 && Math.abs(v.x) < 1.15 && Math.abs(v.y) < 1.18) {
        let rad = (sz * 1810) / pos.distanceTo(cam);
        halos.push([(1 + v.x) * 540, (1 - v.y) * 960, rad]);
      }
    }
  }
  swarm.instanceMatrix.needsUpdate = true;
  optic.render(world, eye);
  c.drawImage(optic.domElement, 0, 0, 1080, 1920);
  c.save();
  c.globalCompositeOperation = "lighter";
  for (let [x, y, r] of halos)
    halo(x, y, r * 2.5, wet > 0.5 ? "#3aaaff44" : "#ff982560");
  c.restore();
}
