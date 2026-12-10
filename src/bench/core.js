const T = THREE,
  V = (...a) => new T.Vector3(...a),
  R = new T.WebGLRenderer({
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
  }),
  S = new T.Scene(),
  C = new T.OrthographicCamera(-3, 3, 3, -3, 0.1, 100),
  c = film.getContext("2d"),
  pi = Math.PI,
  cos = Math.cos,
  sin = Math.sin,
  mix = (a, b, u) => a + (b - a) * u,
  cl = (x) => Math.min(1, Math.max(0, x)),
  ease = (x) => 0.5 - 0.5 * cos(pi * cl(x)),
  G = "#ffc362",
  W = "#fffaf4";
R.setSize(1616, 1616);
function sculpt(fn) {
  let g = new T.SphereGeometry(1, 48, 36),
    a = g.attributes.position;
  for (let i = 0; i < a.count; i++) {
    let x = a.getX(i),
      y = a.getY(i),
      z = a.getZ(i);
    a.setXYZ(i, ...fn(x, y, z));
  }
  g.computeVertexNormals();
  return g;
}
let skull = sculpt((x, y, z) => [
    x * (1 + 0.135 * y) + 0.1 * (1 - y),
    y,
    z * (1 + 0.115 * y),
  ]),
  shoe = sculpt((x, y, z) => [
    x,
    Math.max(-0.65, y * (1 - 0.51 * x) - 0.18 * x),
    z,
  ]),
  calf = sculpt((x, y, z) => [x * (1 + 0.22 * y), y, z * (1 + 0.22 * y)]),
  plate = new T.LatheGeometry(
    [
      [0.16, -0.5],
      [0.94, -0.5],
      [1, -0.37],
      [1, 0.37],
      [0.94, 0.5],
      [0.16, 0.5],
      [0.16, -0.5],
    ].map(([r, y]) => new T.Vector2(r, y)),
    64,
  );
let geo = new T.SphereGeometry(1, 40, 32),
  cyl = new T.CylinderGeometry(1, 1, 1, 48),
  box = new T.BoxGeometry(),
  pool = [],
  j = 0;
function mat(v) {
  return new T.ShaderMaterial({
    uniforms: { kind: { value: v }, tick: { value: 0 } },
    vertexShader: `varying vec3 N,P;void main(){N=normalMatrix*normal;P=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 N,P;uniform float kind,tick;void main(){vec3 n=normalize(N);float rim=pow(1.-abs(n.z),2.4);float l=max(0.,dot(n,normalize(vec3(-.45,.85,.24))));vec3 k=vec3(.099,.101,.118)+vec3(.22,.23,.26)*l*l+vec3(.82,.84,.91)*rim*(.65+.35*n.y)+.053*pow(max(n.x,0.),4.);k=vec3(.103,.113,.142)+vec3(.25,.27,.32)*pow(max(0.,dot(n,normalize(vec3(-.52,.84,.45)))),2.)+vec3(.54,.60,.71)*rim*(.69+.31*n.y)+vec3(.22,.17,.105)*pow(max(0.,dot(n,normalize(vec3(.88,.48,.11)))),4.);if(kind==1.){float a=P.y-.65*P.x*P.x-.22*P.z*P.z;float stripe=pow(.5+.5*cos(a*22.+.6*sin(tick*4.)),5.);k=mix(vec3(.34,.155,.07),vec3(1.,.52,.12),.5+.41*cos(a*3.+1.1+.16*sin(tick*3.)))+stripe*vec3(.56,.49,.31)+rim*.35;}if(kind==2.)k=vec3(.117+.18*l+.25*rim+.11*pow(l,12.));if(kind==22.){k=vec3(.122+.18*l+.25*rim+.11*pow(l,12.));float r=length(P.xz);k*=vec3(.86,.89,.97);if(abs(P.y)>.48){k+=.095*(1.-smoothstep(.0,.008,abs(r-.83)));k+=.19*(1.-smoothstep(.0,.015,abs(r-.38)));k+=vec3(.45,.29,.105)*(1.-smoothstep(.009,.017,abs(r-.894)));}}if(kind==3.)k=vec3(.49+.31*l+.17*rim+.105*sin(8.*n.y));gl_FragColor=vec4(k,1.);}`,
  });
}
let M = [0, 1, 2, 3].map(mat);
function obj(g, p, x, y, z, k = 0) {
  let o = pool[j++];
  if (!o) {
    o = new T.Mesh(g, M[k]);
    S.add(o);
    pool.push(o);
  }
  o.visible = true;
  o.geometry = g;
  o.material = g===plate&&k===2 ? plateFinish : M[k];
  o.position.copy(p);
  o.scale.set(x, y, z);
  o.quaternion.identity();
  return o;
}
function ball(p, x, y, z, k) {
  return obj(geo, p, x, y, z, k);
}
function seg(a, b, r, w = r, k = 0, g = geo, ext = 0.65) {
  let o = obj(
    g,
    a.clone().lerp(b, 0.5),
    r,
    a.distanceTo(b) / (g === cyl || g === plate ? 1 : 2) + r * ext,
    w,
    k,
  );
  o.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
  return o;
}
