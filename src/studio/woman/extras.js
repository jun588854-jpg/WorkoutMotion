function steel51(rgb) {
  const shader = mat(0);
  shader.fragmentShader = shader.fragmentShader.replace(
    "gl_FragColor=",
    "k=vec3(" +
      rgb +
      ")*(.58+.43*l)+vec3(.35,.37,.4)*rim+.042*pow(l,8.);gl_FragColor=",
  );
  return M.push(shader) - 1;
}
const g51 = graphite,
  k51 = graphite + 3,
  h51 = graphite + 2,
  tan51 = steel51(".36,.282,.218"),
  oak51 = steel51(".55,.409,.266"),
  screen51 = steel51(".31,.45,.567"),
  bag51 = steel51(".255,.267,.354"),
  hair51 = steel51(".093,.084,.112"),
  fibre51 = steel51(".157,.137,.159");
const curve51 = (arr, r) =>
  new T.TubeGeometry(
    new T.CatmullRomCurve3(arr.map((a) => V(...a))),
    28,
    r,
    10,
    false,
  );
const bagStrap = curve51(
  [
    [-0.281, 0, 0],
    [-0.201, 0.258, 0],
    [0.025, 0.317, 0],
    [0.218, 0.205, 0],
    [0.27, 0, 0],
  ],
  0.027,
);
const cube51 = (x, y, z, w, h, d, k = g51) => obj(pad, V(x, y, z), w, h, d, k);
const tee51 = sectionMesh([
  [-0.176, 0.36, 0.531, 0.005],
  [-0.137, 0.354, 0.531, 0.005],
  [0.26, 0.303, 0.487, 0.006],
  [0.665, 0.325, 0.457, 0.022],
  [0.941, 0.349, 0.471, 0.028],
  [1.21, 0.295, 0.505, 0.005],
  [1.399, 0.235, 0.478],
  [1.451, 0.196, 0.253],
  [1.469, 0.173, 0.139],
]);
const sleeve51 = sectionMesh([
  [-0.446, 0.204, 0.214],
  [-0.392, 0.203, 0.21],
  [-0.055, 0.206, 0.192],
  [0.057, 0.171, 0.182],
  [0.079, 0.109, 0.114],
  [0.093, 0.022, 0.022],
]);
const ivory51 = steel51(".568,.516,.50"),
  cushion51 = steel51(".333,.23,.203");

// Plain sports flask. The origin stays on the palm through the lift and tilt.
function stage51(pose, kind, o) {
  if (kind === "sip") {
    const section = (r, length, x, y, material) => {
      const point = pose.hands.center
        .clone()
        .add(V(x, y, 0).applyAxisAngle(V(0, 0, 1), o.tiltCup));
      obj(cyl, point, r, length, r, material).rotation.z = o.tiltCup;
    };
    section(0.144, 0.704, 0, 0.165, screen51);
    section(0.153, 0.102, 0, 0.568, g51);
    section(0.154, 0.025, 0, 0.528, h51);
    section(0.038, 0.22, -0.044, 0.723, g51);
  }
  const { H, D, headDir, headAngle, at } = pose;
  const head = D.clone().addScaledVector(headDir, 0.565);
  const hairAt = (x, y, z = 0) =>
    head.clone().add(V(x, y, z).applyAxisAngle(V(0, 0, 1), headAngle));
  ball(hairAt(-0.089, 0.096), 0.31, 0.318, 0.323, hair51).rotation.z =
    headAngle + 0.22;
  const bun = hairAt(-0.319, 0.347);
  seg(hairAt(-0.258, 0.27), bun, 0.142, 0.14, h51, cyl, 0);
  ball(bun, 0.184, 0.17, 0.18, hair51);
  for (let i = -2; i <= 2; i++) {
    const h = hairAt(-0.324 + i * 0.049, 0.355 + i * 0.045, 0.021);
    ball(
      h,
      0.069,
      0.144 - 0.015 * i * i,
      0.168 - 0.012 * i * i,
      fibre51,
    ).rotation.z = -0.81;
  }
  if (o.chair) {
    const x = -0.938,
      ht = 0.984;
    cube51(x, ht - 0.082, 0, 1.096, 0.164, 1.196, g51);
    cube51(x, ht - 0.182, 0, 1.044, 0.044, 1.148, tan51);
    cube51(x - 0.579, 1.768, 0, 0.123, 0.924, 1.164, g51).rotation.z = 0.116;
    cube51(x - 0.599, 1.986, 0, 0.126, 0.016, 1.165, tan51).rotation.z = 0.116;
    for (const s of [-1, 1]) {
      const z = s * 0.479;
      seg(
        V(x - 0.445, 0.71, z),
        V(x - 0.58, 1.95, z),
        0.043,
        0.043,
        tan51,
        cyl,
        0.0,
      );
      for (const m of [-1, 1]) {
        const b = V(x + 0.471 * m, 0.043, z * 1.062),
          top = V(x + 0.401 * m, ht - 0.172, z);
        seg(b, top, 0.051, 0.051, tan51, cyl, 0);
        seg(
          b.clone().setY(0.005),
          b.clone().setY(0.081),
          0.053,
          0.053,
          k51,
          cyl,
          0,
        );
      }
    }
  }
  if (kind === "weight") {
    const w = at(0.888, 0.59);
    obj(cyl, w, 0.045, 0.399, 0.045, g51).rotation.z = -Math.atan2(
      pose.spine.x,
      pose.spine.y,
    );
    for (const s of [-1, 1]) {
      const rot = -Math.atan2(pose.spine.x, pose.spine.y);
      obj(
        plate,
        w.clone().addScaledVector(pose.spine, 0.175 * s),
        0.194,
        0.147,
        0.194,
        2,
      ).rotation.z = rot;
      obj(
        cyl,
        w.clone().addScaledVector(pose.spine, 0.248 * s),
        0.163,
        0.012,
        0.163,
        g51,
      ).rotation.z = rot;
      obj(
        cyl,
        w.clone().addScaledVector(pose.spine, 0.257 * s),
        0.064,
        0.01,
        0.064,
        h51,
      ).rotation.z = rot;
    }
  }
  if (o.tee) {
    const rz = -Math.atan2(pose.spine.x, pose.spine.y);
    obj(tee51, H, 1, 1, 1, ivory51).rotation.z = rz;
    for (let s of [-1, 1]) {
      const m = obj(sleeve51, D.clone().setZ(s * 0.414), 1, 1, 1, ivory51);
      m.rotation.order = "ZXY";
      m.rotation.z = -0.103;
      m.rotation.x = -s * 0.231;
    }
  }
  if (kind === "sofa") {
    cube51(-1.177, 0.531, 0, 1.874, 0.664, 3.39, cushion51);
    cube51(-2.099, 1.421, 0, 0.411, 1.893, 3.28, cushion51).rotation.z = 0.249;
    for (let i of [-1, 0, 1]) {
      cube51(-1.082, 0.831, i * 1.106, 1.603, 0.292, 1.11, tan51);
      cube51(-1.848, 1.699, i * 1.106, 0.346, 1.625, 1.115, tan51).rotation.z =
        0.28;
    }
    for (let s of [-1, 1]) {
      cube51(-1.039, 1.025, s * 1.808, 1.926, 0.965, 0.322, cushion51);
      for (let i of [-1, 1])
        cube51(-1.133 + i * 0.741, 0.126, s * 1.534, 0.143, 0.236, 0.143, k51);
    }
  }
  if (kind === "train") {
    for (const s of [-1, 1]) {
      const w = pose.hands[s],
        dir = V(0.895, 0, -s * 0.22).normalize(),
        r = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), dir);
      const a = (geo, l, size, len, m) =>
        obj(
          geo,
          w.clone().addScaledVector(dir, l),
          size,
          len,
          size,
          m,
        ).quaternion.copy(r);
      a(cyl, 0, 0.041, 0.585, g51);
      for (let m of [-1, 1]) {
        a(plate, 0.213 * m, 0.153, 0.132, 2);
        a(cyl, 0.282 * m, 0.127, 0.011, g51);
        a(cyl, 0.292 * m, 0.058, 0.017, h51);
      }
    }
  }
  if (!o.office) return;
  const x = kind === "type" ? 0.746 : 1.001,
    z = -0.358;
  cube51(x, 1.899, z, 1.411, 0.107, 2.189, tan51);
  cube51(x, 1.933, z, 1.427, 0.066, 2.201, oak51);
  for (let s of [-1, 1])
    for (let m of [-1, 1])
      cube51(x + 0.543 * s, 0.929, z + 0.948 * m, 0.075, 1.856, 0.076, k51);
  const lx = x - 0.109,
    lz = z + 0.105;
  cube51(lx, 1.993, lz, 0.739, 0.044, 1.011, g51);
  for (let i = 0; i < 5; i++)
    for (let a = -5; a <= 5; a++)
      cube51(
        lx + 0.23 - 0.068 * i,
        2.018,
        lz + 0.081 * a,
        0.054,
        0.01,
        0.067,
        k51,
      );
  cube51(lx + 0.442, 2.321, lz, 0.039, 0.682, 1.004, g51).rotation.z = -0.259;
  cube51(lx + 0.416, 2.327, lz, 0.019, 0.631, 0.944, screen51).rotation.z =
    -0.259;
  for (let w = 0; w < 6; w++)
    cube51(
      lx + 0.43 - 0.043 * w * 0.256,
      2.44 - 0.043 * w,
      lz,
      0.012,
      0.014,
      w === 0 ? 0.614 : 0.441,
      k51,
    );
  obj(cyl, V(1.107, 2.18, 0.504), 0.117, 0.433, 0.117, g51);
  obj(cyl, V(1.107, 2.393, 0.504), 0.122, 0.037, 0.122, h51);
  obj(cyl, V(1.107, 2.424, 0.504), 0.116, 0.044, 0.116, k51);
  const bx = -1.706,
    bz = 0.778;
  cube51(bx, 0.313, bz, 0.93, 0.611, 0.488, bag51);
  cube51(bx, 0.295, bz + 0.219, 0.765, 0.372, 0.12, g51);
  cube51(bx, 0.441, bz + 0.285, 0.695, 0.015, 0.014, h51);
  cube51(bx + 0.235, 0.409, bz + 0.302, 0.034, 0.079, 0.029, h51);
  for (let s of [-1, 1]) {
    obj(bagStrap, V(bx, 0.571, bz + s * 0.167), 1, 1, 1, k51);
    cube51(bx + s * 0.27, 0.48, bz + 0.24, 0.051, 0.249, 0.028, k51);
  }
}
