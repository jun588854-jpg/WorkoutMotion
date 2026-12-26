// anthropometry follows WorkoutMotion. +X faces wall, +Y up, +Z right.
const X42 = V(1, 0, 0),
  Y42 = V(0, 1, 0),
  Z42 = V(0, 0, 1),
  id42 = () => new T.Quaternion();
function shade42(base, edge, fx = "", alpha = "1.", order = 0) {
  const m = new T.ShaderMaterial({
    vertexShader: `varying vec3 N,P,U;void main(){P=position;U=(modelMatrix*vec4(position,1.)).xyz;N=normalMatrix*normal;gl_Position=projectionMatrix*viewMatrix*vec4(U,1.);}`,
    fragmentShader: `varying vec3 N,P,U;
 float noise(vec3 p){return fract(sin(dot(p,vec3(41.213,12.982,71.59)))*13527.22);}
 void main(){
 vec3 n=normalize(N),base=vec3(${base}),edge=vec3(${edge});
 float key=max(0.,dot(n,normalize(vec3(-.56,.79,.55)))),rim=1.-abs(n.z);
 float warm=max(0.,dot(n,normalize(vec3(.83,.49,.03))));
 vec3 k=base*(.72+1.22*key*key+.21*warm)+vec3(.075,.087,.13)*pow(key,9.);
 k+=edge*pow(rim,2.55)*(.745+.255*n.y)+vec3(.22,.141,.062)*warm*warm*warm;
 ${fx}
 gl_FragColor=vec4(k,${alpha});}`,
    transparent: !!order,
    depthWrite: !order,
  });
  return m;
}
const carbon42 = shade42(".166,.172,.214", ".747,.807,.951"),
  soft42 = shade42(".111,.119,.15", ".593,.644,.72"),
  metal42 = shade42(
    ".265,.282,.317",
    ".81,.88,.99",
    "k+=.065*pow(.5+.5*sin(n.y*14.),4.);",
  ),
  ink42 = shade42(".048,.055,.071", ".193,.213,.259"),
  chalk42 = shade42(
    ".275,.281,.297",
    ".74,.789,.865",
    "k+=.097*noise(floor(P*174.));",
  ),
  wood42 = shade42(
    ".68,.421,.21",
    ".926,.781,.54",
    "k*=.929+.069*sin(87.*P.y+2.33*sin(3.*P.z)+4.8*sin(P.x*3.21))+.044*noise(floor(P*191.));",
  ),
  holds42 = [".95,.498,.09", ".094,.42,.505", ".263,.251,.288"].map((b) =>
    shade42(b, ".766,.726,.599", "k*=.864+.208*noise(floor(P*175.));"),
  ),
  colors42 = [0x76e2f3, 0xffc94f].map(
    (color) => new T.MeshBasicMaterial({ color }),
  ),
  straps42 = [".111,.476,.579", ".736,.425,.05"].map((b) =>
    shade42(b, ".76,.77,.79"),
  ),
  glass42 = shade42(
    ".094,.186,.271",
    ".312,.736,.94",
    "k+=vec3(.08,.12,.12);",
    ".155+.62*rim*rim",
    1,
  ),
  old42 = shade42(".38,.36,.29", ".62,.64,.619"),
  rope42 = shade42(
    ".68,.344,.073",
    ".921,.69,.356",
    "k*=.865+.135*sin(82.*P.y+atan(P.x,P.z)*6.);",
  ),
  bone42 = shade42(".288,.332,.388", ".52,.562,.685"),
  held42 = sectionMesh([
    [-0.16, 0.002, 0.003],
    [-0.1, 0.179, 0.321],
    [-0.049, 0.225, 0.398],
    [0.056, 0.237, 0.409],
    [0.175, 0.216, 0.377],
    [0.21, 0.154, 0.282],
    [0.253, 0.066, 0.114],
    [0.266, 0.004, 0.005],
  ]),
  palm42 = sectionMesh([
    [-0.051, 0.001, 0.001],
    [-0.03, 0.053, 0.055],
    [0.018, 0.064, 0.073],
    [0.105, 0.06, 0.112],
    [0.17, 0.048, 0.118],
    [0.201, 0.028, 0.095],
    [0.22, 0.002, 0.002],
  ]),
  fore42 = sectionMesh([
    [0, 0.001, 0.001],
    [0.07, 0.044, 0.018],
    [0.161, 0.068, 0.021],
    [0.33, 0.069, 0.021],
    [0.435, 0.059, 0.021],
    [0.61, 0.024, 0.012],
    [0.72, 0.008, 0.007],
    [0.752, 0.001, 0.001],
  ]);
const pipe42 = (a, b, r, m) => {
    const v = seg(a, b, r, r, 0, cyl, 0);
    v.material = m;
    return v;
  },
  cube42 = (p, w, h, d, m) => {
    const v = obj(box, p, w, h, d);
    v.material = m;
    return v;
  },
  bead42 = (p, w, h, d, m) => {
    const v = ball(p, w, h, d);
    v.material = m;
    return v;
  },
  boneLink42 = (a, b, r, m) => {
    const v = seg(a, b, r, r, 0, geo, 0.95);
    v.material = m;
    return v;
  };
function aim42(base, tip, pole, l = 0.755, m = 0.715) {
  let v = tip.clone().sub(base),
    len = Math.min(l + m - 0.0001, Math.max(0.104, v.length())),
    k = (l * l + len * len - m * m) / (2 * len);
  v.normalize();
  pole.addScaledVector(v, -pole.dot(v)).normalize();
  return [
    base
      .clone()
      .addScaledVector(v, k)
      .addScaledVector(pole, Math.sqrt(Math.max(0, l * l - k * k))),
    base.clone().addScaledVector(v, len),
  ];
}
function move42(start, p, q) {
  for (let i = start; i < j; i++) {
    let m = pool[i];
    m.position.applyQuaternion(q).add(p);
    m.quaternion.premultiply(q);
  }
}
function setGrip42(F, Q, side, curl, coating, xray = false) {
  // Wrist, palm, a two-bone thumb and four phalangeal chains.
  const idx = j,
    mat = xray ? glass42 : carbon42,
    p = obj(palm42, V(), 1, 1, 1);
  p.material = mat;
  const web = bead42(V(0.028, 0.076, -0.059 * side), 0.046, 0.078, 0.055, mat);
  web.rotation.x = -0.13 * side;
  let tip;
  for (let k = 0; k < 4; k++) {
    let delta = (k - 1.5) * 0.053 * side,
      at = V(0.006, 0.17 - (k === 3 ? 0.011 : 0), delta),
      s = [0.975, 1, 0.969, 0.828][k];
    const tendonStart = V(0.018, -0.014, delta * 0.465);
    if (xray) pipe42(tendonStart, at, 0.0065, old42);
    for (let h = 0; h < 3; h++) {
      let a = [0.082, 0.158, 0.256][h] + curl * [0.48, 1.246, 1.86][h],
        kt = [0.093, 0.069, 0.051][h] * s,
        next = at
          .clone()
          .add(
            V(
              sin(a) * kt,
              cos(a) * kt,
              delta * (0.106 - 0.033 * h) * (1 - curl * 0.85),
            ),
          );
      let rad = [0.028, 0.025, 0.022][h] * (k === 3 ? 0.94 : 1);
      const m = coating && h === 2 ? chalk42 : mat;
      boneLink42(at, next, rad * 1.033, m);
      bead42(h === 2 ? next : at, rad * 0.94, rad * 0.94, rad * 0.94, m);
      if (xray) pipe42(at, next, 0.0076, old42);
      at = next;
    }
    if (k === 1) tip = at;
  }
  let a = V(0.026, 0.067, -0.076 * side),
    b = V(0.065, 0.131, -0.145 * side),
    d = V(0.099 + curl * 0.028, 0.198, -0.136 * side);
  boneLink42(a, b, 0.04, mat);
  boneLink42(b, d, 0.031, mat);
  bead42(b, 0.034, 0.033, 0.036, mat);
  move42(idx, F, Q);
  return tip.applyQuaternion(Q).add(F);
}
const shorts42 = sectionMesh([
  [-0.199, 0.068, 0.137],
  [-0.171, 0.18, 0.325],
  [-0.119, 0.232, 0.383],
  [-0.005, 0.283, 0.405],
  [0.102, 0.269, 0.378],
  [0.176, 0.234, 0.336],
  [0.213, 0.218, 0.313],
  [0.247, 0.156, 0.192],
  [0.254, 0.02, 0.015],
]);
const pants42 = sectionMesh([
  [0.579, 0.007, 0.007],
  [0.609, 0.224, 0.223],
  [0.789, 0.233, 0.236],
  [0.926, 0.222, 0.213],
  [1.018, 0.186, 0.197],
  [1.118, 0.084, 0.134],
  [1.158, 0.008, 0.024],
]);
const cloth42 = shade42(
  ".121,.126,.163",
  ".447,.487,.565",
  "k*=.939+.053*noise(floor(P*162.));",
);
const thigh42 = shade42(
  ".118,.124,.16",
  ".498,.52,.573",
  "k*=.926+.062*noise(floor(P*168.));k=mix(k,vec3(.768,.493,.13),.577*(1.-smoothstep(.004,.011,abs(P.y-.654))));",
);
