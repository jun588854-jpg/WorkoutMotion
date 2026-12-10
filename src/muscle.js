// Surface illustration, not an EMG estimate. Resting contours and lit fibres
// share the same mesh. The joint angle drives both shortening and colour.
let hideEquipment = false;
let muscleStyle = "fiber",
  pressTarget = "all";
const muscleMaterials = new Map();
const bellyShape = sculpt((x, y, z) => [
  x * (1 - 0.22 * y),
  y,
  z * (1 - 0.16 * y),
]);
studioMeshes.add(bellyShape);
function muscleBelly(
  key,
  origin,
  end,
  normal,
  width,
  depth,
  active,
  shortening,
  fan = 0,
) {
  let id = muscleMaterials.get(key);
  if (id === undefined) {
    const shader = new T.ShaderMaterial({
      uniforms: {
        lit: { value: 0 },
        flex: { value: 0 },
        fan: { value: 0 },
        detail: { value: 1 },
      },
      vertexShader: `varying vec3 P,N;
    void main(){P=position;N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 P,N;
    uniform float lit,flex,fan,detail;
    void main(){
      vec3 n=normalize(N);float edge=pow(1.-abs(n.z),2.2);
      float l=max(0.,dot(n,normalize(vec3(-.47,.74,.46))));
      float y=P.y;
      float angle=atan(P.x,P.z);
      float thread=angle*22.+(fan*4.2+.6)*y+1.28*sin(2.6*y+angle)+.36*sin(angle*6.+y*3.);
      float aa=1.-smoothstep(.65,2.4,fwidth(thread));
      float strands=pow(.5+.5*cos(thread),4.)*aa;
      float fine=pow(.5+.5*cos(thread*3.),2.)*(1.-smoothstep(.24,1.,fwidth(thread)));
      float tendon=smoothstep(.63,1.,abs(y));
      float light=.084+.46*l+.26*flex+.045*n.z;
      vec3 heat=mix(vec3(.41,.068,.025),vec3(1.,.44,.032),light);
      heat+=vec3(.28,.22,.11)*l*l+.27*edge;
      heat+=detail*(vec3(.40,.30,.127)*strands+.135*fine)*(.52+.48*flex);
      heat*=1.-detail*(.13+.19*(1.-flex))*aa*pow(.5-.5*cos(thread),4.);
      heat+=detail*vec3(.18,.106,.038)*exp(-18.*pow(abs(y+.52-flex),2.));
      heat=mix(heat,vec3(1.,.83,.48),tendon*.73);
      vec3 rest=vec3(.106,.115,.144)+vec3(.24,.265,.31)*l*l+vec3(.44,.49,.59)*edge;
      gl_FragColor=vec4(mix(rest,heat,lit),1.);
    }`,
    });
    id = M.push(shader) - 1;
    muscleMaterials.set(key, id);
  }
  let q = M[id].uniforms;
  q.lit.value = active && muscleStyle !== "off" ? 1 : 0;
  q.flex.value = cl(shortening);
  q.fan.value = fan;
  q.detail.value = muscleStyle === "fiber" ? 1 : 0;
  const axis = end.clone().sub(origin).normalize(),
    across = axis.clone().cross(normal).normalize(),
    up = across.clone().cross(axis);
  const o = obj(
    bellyShape,
    origin.clone().lerp(end, 0.5),
    width * (0.96 + 0.07 * shortening),
    origin.distanceTo(end) * 0.5,
    depth * (0.92 + 0.14 * shortening),
    id,
  );
  o.quaternion.setFromRotationMatrix(
    new T.Matrix4().makeBasis(across, axis, up),
  );
}
function lowerAnatomy(hip, knee, s, zone, phase) {
  const axis = knee.clone().sub(hip).normalize(),
    lateral = V(0, 0, s),
    front = V(-axis.y, axis.x, 0).normalize();
  const point = (u, d, z) =>
    hip
      .clone()
      .lerp(knee, u)
      .addScaledVector(front, d)
      .addScaledVector(lateral, z);

  const quadOn = zone === 1 || zone === 2;
  const flex = 1 - phase;
  // Three visible quadriceps heads taper towards the knee.
  muscleBelly(
    "outer" + s,
    point(0.07, 0.022, 0.144),
    point(0.869, 0.072, 0.126),
    lateral,
    0.144,
    0.099,
    quadOn,
    flex,
    -0.9,
  );
  muscleBelly(
    "mid" + s,
    point(0.071, 0.166, 0.001),
    point(0.92, 0.132, 0.008),
    front,
    0.118,
    0.111,
    quadOn,
    flex,
    0.07,
  );
  muscleBelly(
    "innerQuad" + s,
    point(0.32, 0.136, -0.108),
    point(0.936, 0.102, -0.089),
    front,
    0.101,
    0.091,
    quadOn,
    flex,
    0.65,
  );
  if (zone === 4) {
    muscleBelly(
      "hamOuter" + s,
      point(0.085, -0.137, 0.051),
      point(0.955, -0.091, 0.078),
      front.clone().negate(),
      0.106,
      0.101,
      true,
      flex,
      -0.35,
    );
    muscleBelly(
      "hamInner" + s,
      point(0.084, -0.14, -0.056),
      point(0.956, -0.097, -0.082),
      front.clone().negate(),
      0.095,
      0.091,
      true,
      flex,
      0.34,
    );
  }
  if (zone === 3)
    muscleBelly(
      "adductor" + s,
      point(0.01, 0.018, -0.108),
      point(0.745, 0.016, -0.113),
      lateral.clone().negate(),
      0.155,
      0.12,
      true,
      flex,
      0.82,
    );
}
function pressAnatomy(L, sh, elbow, h, s, u, glow) {
  const axis = elbow.clone().sub(sh).normalize();
  const back = elbow.clone().sub(h).normalize();
  back.addScaledVector(axis, -back.dot(axis)).normalize();
  const active = (k) =>
    glow > 0 && (pressTarget === "all" || pressTarget === k);
  const arm = (v, w, z = 0) =>
    sh
      .clone()
      .lerp(elbow, v)
      .addScaledVector(back, w)
      .add(V(0, 0, z * s));
  const chest = (x, y, z) => L(x, y, z * s);
  const attach = arm(0.19, 0.001);
  muscleBelly(
    "pec" + s,
    chest(0.15, 0.385, 0.006),
    attach,
    V(0, 1, 0),
    0.085,
    0.048,
    active("chest"),
    u,
    0.98,
  );
  muscleBelly(
    "clavicle" + s,
    chest(0.115, 0.465, 0.012),
    arm(0.125, 0.004),
    V(0, 1, 0),
    0.044,
    0.042,
    active("chest"),
    u,
    0.38,
  );
  muscleBelly(
    "delt" + s,
    chest(0.067, 0.49, 0.123),
    arm(0.39, 0.002, 0.012),
    V(0, 0.68, s),
    0.067,
    0.069,
    active("shoulder"),
    u,
    0.75,
  );
  muscleBelly(
    "triceps" + s,
    arm(0.135, 0.029, 0.009),
    arm(0.952, 0.029, 0.004),
    back,
    0.05,
    0.042,
    active("triceps"),
    u,
    -0.57,
  );
  muscleBelly(
    "lateralTri" + s,
    arm(0.19, 0.012, 0.048),
    arm(0.89, 0.02, 0.033),
    V(0, 0, s),
    0.038,
    0.034,
    active("triceps"),
    u,
    0.53,
  );
}
