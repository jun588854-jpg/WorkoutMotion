const tau = 2 * pi,
  Y = V(0, 1, 0),
  add = (v, x, y, z) => v.clone().add(V(x, y, z)),
  off = (v, z) => add(v, 0, 0, z);
let t = 0,
  audit = 0,
  contacts = [];
for (let [color, r] of [
  [0x63578f, 0.68],
  [0x494953, 0.57],
  [0x2b2d37, 0.84],
  [0xf0a04b, 0.37],
  [0x242431, 0.49],
  [0xb9a4ff, 0.6],
  [0x45dca5, 0.31],
  [0x36353e, 0.5],
  [0xdaeffc, 0.27],
  [0x874331, 0.91],
])
  M.push(new T.MeshStandardMaterial({ color, roughness: r }));
S.add(new T.HemisphereLight(0xfffbf3, 0xc6b7c9, 1.93));
for (let [x, y, z, k] of [
  [-2, 5, 3, 1.7],
  [2, 3, -4, 2.2],
]) {
  let l = new T.DirectionalLight(0xffefd9, k);
  l.position.set(x, y, z);
  S.add(l);
}
function start() {
  contacts = [];
  j = 0;
  M[1].uniforms.tick.value = t;
}
function rod(a, b, r, k = 2) {
  return seg(a, b, r, r, k, cyl, 0);
}
function block(p, x, y, z, k = 2) {
  return obj(box, p, x, y, z, k);
}
function join(a, b, l, m, p) {
  let v = b.clone().sub(a),
    d = v.length(),
    n = v.normalize(),
    h = (l * l - m * m + d * d) / (2 * d);
  p.addScaledVector(n, -p.dot(n)).normalize();
  audit = Math.max(audit, d - l - m);
  return a
    .clone()
    .addScaledVector(n, h)
    .addScaledVector(p, Math.sqrt(Math.max(0, l * l - h * h)));
}
function loft(rows) {
  let ps = [],
    idx = [];
  for (let [i, [y, x, z, dx = 0]] of rows.entries())
    for (let k = 0; k < 48; k++) {
      let a = (k * pi) / 24;
      ps.push(dx + x * cos(a), y, z * sin(a));
      let b = i * 48 + k,
        d = i * 48 + ((k + 1) % 48);
      if (i) idx.push(b - 48, b, d, d, d - 48, b - 48);
    }
  let g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(ps, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
let waist = loft([
  [-0.06, 0.07, 0.09],
  [0.035, 0.095, 0.132],
  [0.123, 0.091, 0.117],
  [0.185, 0.091, 0.113],
  [0.234, 0.093, 0.117],
  [0.32, 0.108, 0.135],
  [0.44, 0.088, 0.111],
]);
let top77 = loft([
  [0.222, 0.09, 0.115],
  [0.225, 0.102, 0.124],
  [0.263, 0.106, 0.13],
  [0.305, 0.116, 0.143, 0.007],
  [0.365, 0.135, 0.16, 0.016],
  [0.402, 0.132, 0.17, 0.013],
  [0.455, 0.103, 0.171],
  [0.488, 0.09, 0.156],
  [0.517, 0.075, 0.118],
  [0.535, 0.053, 0.068],
]);
let tights = loft([
  [-0.103, 0.052, 0.103],
  [-0.081, 0.098, 0.136, -0.012],
  [-0.05, 0.124, 0.161, -0.013],
  [-0.012, 0.136, 0.178, -0.014],
  [0.021, 0.134, 0.176, -0.011],
  [0.057, 0.124, 0.164, -0.009],
  [0.092, 0.113, 0.148, -0.004],
  [0.118, 0.102, 0.135],
  [0.15, 0.098, 0.127],
  [0.151, 0.09, 0.117],
]);
let belt = loft([
  [0.112, 0.105, 0.14],
  [0.118, 0.105, 0.139],
  [0.148, 0.1, 0.129],
  [0.152, 0.097, 0.128],
]);
let hem = loft([
  [0.227, 0.105, 0.127],
  [0.231, 0.106, 0.128],
  [0.245, 0.107, 0.13],
  [0.248, 0.105, 0.13],
]);
let haircap = sculpt((x, y, z) => [
  x * 0.985 - 0.095,
  y * 0.69 + 0.39 + 0.265 * x,
  z * 1.03,
]);
function girl(mode, u, glow = 0) {
  let bench = mode === "press",
    eat = mode === "eat",
    mir = mode === "mirror",
    sit = eat || mode === "hold" || mode === "point",
    breath = 0.006 * sin(4 * t);
  let H = bench ? V(0.228, 0.574, 0) : V(0, sit ? 0.577 : 0.903 + breath, 0),
    angle = bench
      ? pi / 2 - 0.044
      : sit
        ? -0.09 + 0.026 * sin(t * 2.65)
        : -0.055 + 0.049 * sin(t * 2);
  let L = (x, y, z = 0) =>
    add(H, x * cos(angle) - y * sin(angle), x * sin(angle) + y * cos(angle), z);
  let D = L(0, 0.477),
    head = L(bench ? 0.063 : 0.012, 0.713),
    nod =
      mode === "point"
        ? -0.24 - 0.09 * u
        : eat
          ? -0.13 + 0.25 * u + 0.116 * sin(t * 7) * u
          : mir
            ? -0.28 + 0.33 * u
            : 0;
  for (let [g, k] of [
    [waist, 0],
    [top77, 4],
    ...(mir ? [] : [[tights, 6]]),
    [belt, 11],
    [hem, 9],
  ])
    obj(g, H, 1, 1, 1, k).rotation.z = angle;
  if (mir)
    pelvis(
      H,
      V(0.026, 0.495, 0),
      D.clone().sub(H).normalize(),
      0,
      0,
      false,
      true,
    );
  seg(D, head, 0.055, 0.053);
  let rz = angle + nod;
  function Q(x, y, z = 0) {
    return add(head, x * cos(rz) - y * sin(rz), x * sin(rz) + y * cos(rz), z);
  }
  obj(skull, head, 0.122, 0.15, 0.118).rotation.z = rz;
  obj(haircap, head, 0.127, 0.154, 0.122, 8).rotation.z = rz;
  let tie = Q(bench ? -0.073 : -0.117, 0.099),
    tail = bench
      ? add(tie, -0.13, 0.096, 0.172)
      : add(tie, -0.081 - 0.031 * sin(t * 3), -0.28, 0.027);
  ball(tie, 0.05, 0.052, 0.053, 4);
  // Combed arcs converge at the tie and follow the head's local tilt.
  for (const s of [-1, 1]) {
    for (const i of [0, 1, 2]) {
      const k = i * 0.012;
      sweep5(
        "temple" + s + i,
        [
          Q(0.086, 0.073 + k, 0.071 * s),
          Q(0.038, 0.066 + k, (0.113 - 0.005 * i) * s),
          Q(-0.027, 0.052 + k, (0.122 - 0.004 * i) * s),
          Q(-0.086, 0.05 + k, (0.1 - 0.004 * i) * s),
          tie,
        ],
        [0.002, 0.009, 0.012, 0.013, 0.007],
        8,
      );
    }
  }
  pony5(tie, bench, tail, mode, u);
  let B = bench ? V(-0.149 - 0.101 * u, 0.845 + 0.338 * u, 0) : null;
  for (let s of [-1, 1]) {
    let hip = off(H, 0.085 * s),
      knee = bench
        ? V(0.61, 0.486, 0.197 * s)
        : sit
          ? V(0.406, 0.492, 0.152 * s)
          : V(0.026, 0.495, 0.114 * s),
      foot = bench
        ? V(0.693, 0.101, 0.218 * s)
        : sit
          ? V(0.442, 0.101, 0.171 * s)
          : V(0.003, 0.101, 0.137 * s);
    contacts.push([add(foot, 0.055, -0.1, 0), 0.162, 0.064]);
    limb5("leg" + s, hip, knee, foot, true);
    seg(foot, add(foot, 0, 0.078, 0), 0.046, 0.046, 5, cyl, 0);
    for (let b of [0.059, 0.071])
      rod(add(foot, 0, b, 0), add(foot, 0, b + 0.005, 0), 0.047, 4);
    trainers(foot, 0.108, s, 9);
    let sh = off(D, 0.15 * s),
      h = bench
        ? off(B, 0.317 * s)
        : mir
          ? L(
              0.096 + 0.035 * u,
              0.048 + 0.113 * u + (s > 0 ? 0.023 * sin(3 * t) : -0.065),
              0.18 * s,
            )
          : sit
            ? V(0.322, 0.625, 0.166 * s)
            : L(0.13, -0.066, 0.217 * s);
    if (eat && s === 1)
      h = V(0.38, 0.65, 0.163).lerp(Q(0.191, -0.067, 0.02), u);
    if (mode === "hold" && s === 1)
      h = V(0.36 - 0.03 * u, 0.735 + 0.148 * u + 0.012 * sin(4 * t), 0.18);
    if (mode === "hold" && s < 0)
      h = V(0.352, 0.603 + 0.016 * sin(t * 3), -0.14);
    if (mode === "point")
      h =
        s < 0
          ? V(0.31, 0.758, -0.082)
          : V(0.36, 0.739, 0.117).lerp(V(0.347, 0.847, -0.008), u);
    let elbow = join(
      sh,
      h,
      0.316,
      0.305,
      bench ? V(0.49, -0.64, 0.86 * s) : V(-0.68, -1, 0.44 * s),
    );
    limb5("arm" + s, sh, elbow, h);
    if (bench) {
      pressAnatomy(L, sh, elbow, h, s, u, glow);
      wrapBand(elbow, h, 0.765, 0.903, 0.037, 8);
      wrapBand(elbow, h, 0.798, 0.825, 0.038, 9);
    }
    if (mode === "point") grip6(h, elbow, s, u);
    else hand5(h, elbow, s, bench, eat || mode === "hold");
    if (mode === "hold" && s === 1) wrapper5(h, elbow);
    if (eat && s === 1)
      return h
        .clone()
        .addScaledVector(h.clone().sub(elbow).normalize(), 0.053)
        .add(V(-0.021, -0.01, 0));
    if (mode === "hold" && s === 1) return add(h, 0.013, 0.043, -0.062);
  }
  return B;
}
function bench77(sit = false, rack = true) {
  let x = sit ? -0.39 : -0.129;
  block(V(x, 0.427, 0), 1.145, 0.091, 0.315, 2);
  block(V(x, 0.368, 0), 1.085, 0.043, 0.245, 11);
  for (let i of [-1, 1]) {
    let a = x + 0.405 * i;
    for (let l = -4; l <= 4; l++)
      contacts.push([V(a, 0.001, 0.06 * l), 0.115, 0.069]);
    block(V(a, 0.192, 0), 0.071, 0.341, 0.082);
    block(V(a, 0.039, 0), 0.125, 0.071, 0.522);
    for (let s of [-1, 1])
      block(V(a, 0.036, 0.24 * s), 0.133, 0.072, 0.062, 11);
  }
  if (!sit && rack)
    for (let s of [-1, 1]) {
      let z = 0.478 * s;
      for (let l = -5; l <= 5; l++)
        contacts.push([V(-0.42 + 0.056 * l, 0, z), 0.106, 0.068]);
      block(V(-0.54, 0.66, z), 0.061, 1.27, 0.063, 11);
      block(V(-0.42, 0.032, z), 0.604, 0.064, 0.117);
      block(V(-0.47, 1.116, z), 0.149, 0.037, 0.065);
      block(V(-0.408, 1.141, z), 0.032, 0.079, 0.065);
      for (let i = 0; i < 10; i++)
        rod(
          V(-0.54, 0.51 + i * 0.071, z - 0.034),
          V(-0.54, 0.51 + i * 0.071, z + 0.034),
          0.012,
          2,
        );
      block(V(-0.262, 0.789, z), 0.55, 0.037, 0.045, 11);
      block(V(-0.262, 0.812, z), 0.55, 0.009, 0.049, 2);
    }
}
function bar(B) {
  rod(off(B, -0.995), off(B, 0.995), 0.017, 3);
  for (let s of [-1, 1]) {
    let z = (d) => off(B, d * s);
    rod(z(0.573), z(1.01), 0.034, 3);
    for (let [d, r, w, k] of [
      [0.588, 0.056, 0.049, 2],
      [0.667, 0.192, 0.099, 2],
      [0.726, 0.18, 0.023, 11],
      [0.755, 0.064, 0.041, 3],
      [0.785, 0.05, 0.022, 4],
    ])
      seg(z(d - w / 2), z(d + w / 2), r, r, k, plate, 0);
    for (let d of [0.738, 0.741]) {
      let q = obj(rimgeo, z(d), 0.151, 0.151, 0.151, 7);
      q.rotation.y = 0;
    }
  }
}
const rimgeo = new T.TorusGeometry(1, 0.026, 8, 64);
function draw(center, az, tilt, scale, x = 540, y = 990, shadow = 1) {
  for (let i = j; i < pool.length; i++) pool[i].visible = false;
  C.position.copy(center).add(V(8 * sin(az), 8 * tilt, 8 * cos(az)));
  C.lookAt(center);
  C.updateMatrixWorld();
  let f = scale * 3;
  C.left = C.bottom = -1.5;
  C.right = C.top = 1.5;
  C.updateProjectionMatrix();
  let proj = (v) => {
    let a = v.clone().project(C);
    return [x + (a.x * f) / 2, y - (a.y * f) / 2];
  };
  if (shadow) {
    let [a, b] = proj(V(0, 0.012, 0));
    stage(a, b, Math.min(scale * 1.14, 710), Math.max(0.149, tilt * 0.86));
    c.save();
    c.translate(a, b);
    c.scale(1, 0.16);
    halo(0, 0, 0.97 * scale, "#2515229a");
    halo(0, 0, 0.63 * scale, "#1715238a");
    c.restore();
  }
  for (let [pos, w, h] of contacts) {
    let [a, b] = proj(pos);
    c.save();
    c.translate(a, b + 1);
    c.rotate(Math.atan2(sin(az) * tilt, cos(az)));
    c.scale(1, Math.max(0.115, (h / w) * Math.max(0.46, tilt)));
    halo(0, 0, scale * w * 1.55, "#20152690");
    halo(0, 0, scale * w, "#170f1dc4");
    c.restore();
  }
  R.render(S, C);
  c.save();
  c.shadowColor = "#d3dbff99";
  c.shadowBlur = 8;
  c.drawImage(R.domElement, x - f / 2, y - f / 2, f, f);
  c.restore();
  return proj;
}
