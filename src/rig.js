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
    fragmentShader: `varying vec3 N,P;uniform float kind,tick;void main(){vec3 n=normalize(N);float rim=pow(1.-abs(n.z),2.4);float l=max(0.,dot(n,normalize(vec3(-.45,.85,.24))));vec3 k=vec3(.099,.101,.118)+vec3(.19,.20,.232)*l*l+vec3(.68,.69,.74)*rim*(.65+.35*n.y)+.053*pow(max(n.x,0.),4.);k=vec3(.103,.113,.142)+vec3(.25,.27,.32)*pow(max(0.,dot(n,normalize(vec3(-.52,.84,.45)))),2.)+vec3(.54,.60,.71)*rim*(.69+.31*n.y)+vec3(.22,.17,.105)*pow(max(0.,dot(n,normalize(vec3(.88,.48,.11)))),4.);if(kind==1.){float a=P.y-.65*P.x*P.x-.22*P.z*P.z;float stripe=pow(.5+.5*cos(a*22.+.6*sin(tick*4.)),5.);k=mix(vec3(.34,.155,.07),vec3(1.,.52,.12),.5+.41*cos(a*3.+1.1+.16*sin(tick*3.)))+stripe*vec3(.56,.49,.31)+rim*.35;}if(kind==2.)k=vec3(.095+.14*l+.2*rim+.11*pow(l,12.));if(kind==22.){k=vec3(.122+.18*l+.25*rim+.11*pow(l,12.));float r=length(P.xz);k*=vec3(.86,.89,.97);if(abs(P.y)>.48){k+=.095*(1.-smoothstep(.0,.008,abs(r-.83)));k+=.19*(1.-smoothstep(.0,.015,abs(r-.38)));k+=vec3(.45,.29,.105)*(1.-smoothstep(.009,.017,abs(r-.894)));}}if(kind==3.)k=vec3(.49+.31*l+.17*rim+.105*sin(8.*n.y));gl_FragColor=vec4(k,1.);}`,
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
  o.material = g === plate && k === 2 ? plateFinish : M[k];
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
function contourBone(g, a, b) {
  const v = b.clone().sub(a),
    o = obj(g, a, 1, v.length(), 1);
  o.quaternion.setFromUnitVectors(V(0, 1, 0), v.normalize());
}
function body(h, u, leg, t) {
  j = 0;
  M[1].uniforms.tick.value = t;
  let A = V(h ? 1.53 : 0, 0.21665, 0),
    K = V(sin(0.04 + 0.55 * u), 0.22 + cos(0.04 + 0.55 * u), 0),
    H = K.clone().add(V(-sin(0.07 + 1.59 * u), cos(0.07 + 1.59 * u), 0)),
    D = H.clone().add(
      V(1.29 * sin(0.085 + 0.625 * u), 1.29 * cos(0.085 + 0.625 * u), 0),
    );
  if (h) {
    D = V(-0.82, 1.295, 0);
    H = V(
      -0.82 + 1.32 * cos(0.05 + 0.51 * u),
      1.29 - 1.32 * sin(0.05 + 0.51 * u),
      0,
    );
    let v = A.clone().sub(H),
      m = H.clone().lerp(A, 0.5);
    K = m.add(
      V(-v.y, v.x, 0)
        .normalize()
        .multiplyScalar(Math.sqrt(1.03 ** 2 - v.lengthSq() / 4)),
    );
    bench();
  }
  let axis = D.clone().sub(H).normalize(),
    head = D.clone().addScaledVector(axis, 0.51);
  if (h) {
    head.y = 1.61 + 0.07 * u;
    head.x = -1.305;
  }
  const torso = obj(trunk, H, 1, H.distanceTo(D), 1);
  torso.quaternion.setFromUnitVectors(V(0, 1, 0), axis);
  obj(skull, head, 0.335, 0.396, 0.325).rotation.z = h ? 0.83 : 0.11;
  seg(D, head, 0.14, 0.15);
  pelvis(H, K, axis, leg, u, h);
  let B = h
    ? H.clone().add(V(0.018, 0.346, 0))
    : D.clone().add(V(-0.178, 0.095, 0));
  if (h && !hideEquipment)
    seg(V(B.x, B.y, -0.53), V(B.x, B.y, 0.53), 0.083, 0.083, 2, cyl, 0);
  for (let s of [-1, 1]) {
    let off = (v, z) => v.clone().add(V(0, 0, s * z)),
      a = off(A, h ? 0.32 : leg === 3 ? 0.52 : 0.255),
      k = off(K, h ? 0.32 : leg === 3 ? 0.53 : 0.267),
      b = off(H, leg === 3 ? 0.29 : 0.226),
      d = off(D, 0.413);
    contourBone(shinShape, a, k);
    contourBone(thighShape, k, b);
    ball(k, 0.148, 0.143, 0.143);
    trainers(a, 0.271, s, graphite + 2);
    wrapBand(a, k, 0.03, 0.184, 0.118, graphite);
    wrapBand(a, k, 0.15, 0.169, 0.12, graphite + 1);
    let hand = off(B, h ? 0.8 : 0.805),
      v = hand.clone().sub(d),
      dist = v.length(),
      unit = v.normalize(),
      bend = h ? V(0, -1, s * 0.56) : V(-0.62, -1, s * 0.06);
    bend.addScaledVector(unit, -bend.dot(unit)).normalize();
    let l = 0.755,
      m = 0.715,
      base = (l * l - m * m + dist * dist) / (2 * dist),
      el = d
        .clone()
        .addScaledVector(unit, base)
        .addScaledVector(bend, Math.sqrt(Math.max(0, l * l - base * base)));
    if (!window.audit) window.audit = [];
    window.audit.push([
      d.distanceTo(el),
      el.distanceTo(hand),
      a.y - 0.112 - 0.65 * 0.161,
      Math.abs(hand.x - B.x) + Math.abs(hand.y - B.y),
      h ? D.y - 0.147 - 1.148 : 0,
    ]);
    seg(D.clone().lerp(H, 0.092), d, 0.167, 0.168, 0, geo, 0.91);
    contourBone(upperArmShape, el, d);
    contourBone(lowerArmShape, hand, el);
    ball(el, 0.103, 0.106, 0.1);
    wrapBand(hand, el, 0.129, 0.267, 0.103, graphite + 3);
    wrapBand(hand, el, 0.222, 0.24, 0.105, graphite + 2);
    const grip = (x, y, z) => hand.clone().add(V(x, y, z * s));
    ball(grip(-0.021, 0, 0), 0.093, 0.091, 0.111);
    for (let i = 0; i < 4; i++) {
      const z = (i - 1.5) * 0.05;
      seg(grip(-0.04, 0.046, z), grip(0.043, 0.068, z), 0.031, 0.026);
      seg(grip(0.043, 0.068, z), grip(0.07, -0.023, z), 0.029, 0.024);
    }
    seg(grip(-0.054, -0.043, -0.08), grip(0.045, -0.055, -0.062), 0.039, 0.036);
    lowerAnatomy(b, k, s, leg, u);
  }
  if (!hideEquipment) {
    bar(B);
    let shaft = pool[j - 11];
    if (
      shaft.scale.y < 3.49 ||
      Math.abs(shaft.position.x - B.x) > 1e-6 ||
      Math.abs(shaft.position.y - B.y) > 1e-6
    )
      throw Error("shaft");
    for (let m of pool.slice(j - 10, j)) {
      if (
        Math.abs(m.position.z) + m.scale.y * 0.5 >
          shaft.scale.y * 0.5 + 0.00001 ||
        Math.abs(m.position.x - B.x) + Math.abs(m.position.y - B.y) > 1e-6
      )
        throw Error("hub");
    }
  }
  pool.slice(j).forEach((o) => (o.visible = false));
  return { H, D, K, B };
}
function label(s, x, y, size, col = W, max = 930) {
  c.fillStyle = col;
  c.font = "900 " + size + 'px "Noto Sans SC","Microsoft YaHei"';
  c.textAlign = "center";
  c.fillText(s, x, y, max);
  c.strokeStyle = col;
  c.lineWidth = size * 0.018;
  c.strokeText(s, x, y, max);
}
function halo(x, y, r, color) {
  let g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, "transparent");
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}
function view(
  h,
  u,
  y,
  scale,
  angle,
  leg = 0,
  focus = 0,
  tilt = 0.085,
  x = 540,
) {
  let { H, D, K, B } = body(h, u, leg, time),
    center = V(h ? -0.12 : 0.02, h ? 1.06 : 1.93, 0);
  center.lerp(leg ? H.clone().lerp(K, 0.45) : H, focus);
  C.position.copy(center).add(V(sin(angle) * 14, tilt * 14, cos(angle) * 14));
  C.lookAt(center);
  C.updateMatrixWorld();
  R.render(S, C);
  let size = scale * 6,
    proj = (p) => {
      let v = p.clone().project(C);
      return [x + (v.x * size) / 2, y - (v.y * size) / 2];
    },
    floor = proj(V(center.x, 0, center.z))[1];
  c.save();
  c.translate(x, floor);
  c.scale(1, 0.234);
  halo(0, 0, scale * 2.87, "#806b5599");
  for (let l = 1; l <= 4; l++) {
    c.strokeStyle = "#e5c8a421";
    c.lineWidth = 2;
    c.beginPath();
    c.arc(0, 0, scale * (0.78 + l * 0.54), 0, 7);
    c.stroke();
  }
  halo(h ? scale * 1.6 : 0, 0, scale * 0.73, "#000000eb");
  c.restore();
  c.drawImage(R.domElement, x - size / 2, y - size / 2, size, size);
  let [gx, gy] = proj(H);
  c.save();
  c.globalCompositeOperation = "lighter";
  if (muscleStyle !== "off" && leg < 2) halo(gx, gy, scale * 0.56, "#ff801528");
  c.restore();
  return [H, K, D, B].map(proj);
}
let time = 0;

function rule(x, y, X, Y, col, l = 3) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(X, Y);
  c.strokeStyle = col;
  c.lineWidth = l;
  c.stroke();
}
function dot(x, y, r, k) {
  c.beginPath();
  c.arc(x, y, r, 0, pi * 2);
  c.fillStyle = k;
  c.fill();
}
