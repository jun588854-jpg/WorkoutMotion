// Swivel chair, casters, worktop, laptop, drink. Reusable meshes in the host's world units.
const shapeCache5 = new Map();
const upholstery5 = shade42(
    ".075,.142,.213",
    ".46,.68,.88",
    "k+=.022*noise(floor(U*204.));",
  ),
  rim5 = shade42(".05,.073,.098", ".38,.48,.57"),
  dark5 = shade42(".024,.033,.045", ".22,.26,.34"),
  alu5 = shade42(".172,.216,.274", ".59,.72,.84"),
  timber5 = shade42(
    ".244,.153,.079",
    ".56,.42,.28",
    "k+=.015*sin(P.x*21.+P.z*82.);",
  ),
  strip5 = shade42(".16,.47,.59", ".41,.91,.97"),
  chrome5 = shade42(".485,.505,.521", ".881,.916,.925"),
  blueScreen5 = shade42(
    ".056,.19,.31",
    ".33,.61,.71",
    "k+=vec3(.049,.11,.138);",
  );
function cushion5(x, y, z, w, h, d, r, mat, a = 0) {
  const key = [w, h, d, r].join(":");
  let g = shapeCache5.get(key);
  if (!g) {
    g = new T.BoxGeometry(w, h, d, 16, 16, 16);
    const A = g.attributes.position;
    for (let idx = 0; idx < A.count; idx++) {
      const v = V().fromBufferAttribute(A, idx);
      const u = v
        .clone()
        .clamp(
          V(-w / 2 + r, -h / 2 + r, -d / 2 + r),
          V(w / 2 - r, h / 2 - r, d / 2 - r),
        );
      v.sub(u).setLength(r).add(u);
      A.setXYZ(idx, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    shapeCache5.set(key, g);
  }
  const ob = obj(g, V(x, y, z), 1, 1, 1);
  ob.material = mat;
  ob.rotation.z = a;
  return ob;
}
function officeSeat5(t, drop, away, exit) {
  const dx = -0.26 * away - 1.13 * exit * exit;
  const pt = (x, y, z) => V(dx + x, y, z);
  const steel = (x, y, z, x2, y2, z2, r, m) =>
    pipe42(pt(x, y, z), pt(x2, y2, z2), r, m);
  const blk = (x, y, z, w, h, d, r, m, a) =>
    cushion5(x + dx, y, z, w, h, d, r, m, a);
  // Hydraulic hub and five caster legs.
  for (let a = 0.27; a < 2 * pi; a += pi * 0.4) {
    let x = 0.202 + 0.726 * cos(a),
      z = 0.726 * sin(a);
    steel(0.202, 0.36, 0, x, 0.2, z, 0.046, alu5);
    steel(x, 0.245, z, x, 0.096, z, 0.028, chrome5);
    for (const k of [-1, 1])
      steel(x, 0.094, z + 0.017 * k, x, 0.094, z + 0.059 * k, 0.094, dark5);
    steel(x, 0.094, z - 0.06, x, 0.094, z + 0.06, 0.039, alu5);
  }
  steel(0.202, 0.233, 0, 0.202, 0.638, 0, 0.111, rim5);
  steel(0.202, 0.609, 0, 0.202, 0.978, 0, 0.069, chrome5);
  blk(0.194, 0.909, 0, 0.89, 0.17, 1.25, 0.08, rim5);
  blk(0.218, 1.004, 0, 1.12, 0.172, 1.328, 0.085, upholstery5);
  // Backrest and neck rest recline in tandem.
  const sl = 0.312 + 0.163 * drop;
  function spine(u, v, z = 0) {
    return pt(
      -0.288 + u * cos(sl) - v * sin(sl),
      1.046 + u * sin(sl) + v * cos(sl),
      z,
    );
  }
  function pad(u, v, z, w, h, d, r, m) {
    const a = spine(u, v, z);
    return cushion5(a.x, a.y, a.z, w, h, d, r, m, sl);
  }
  pad(-0.076, 0.835, 0, 0.134, 1.79, 1.153, 0.066, rim5);
  pad(0.012, 0.85, 0, 0.142, 1.673, 1.1, 0.07, upholstery5);
  pad(-0.09, 1.84, 0, 0.078, 0.415, 0.28, 0.03, alu5);
  pad(0.011, 2.041, 0, 0.205, 0.38, 0.834, 0.098, upholstery5);
  pad(0.027, 0.37, 0, 0.257, 0.361, 1.052, 0.114, upholstery5);
  for (const k of [-1, 1]) {
    pipe42(
      spine(-0.03, 0.12, k * 0.573),
      spine(-0.03, 1.65, k * 0.573),
      0.014,
      strip5,
    );
    steel(0.191, 0.93, 0.58 * k, 0.187, 1.41, 0.683 * k, 0.04, alu5);
    steel(0.187, 1.38, 0.683 * k, 0.187, 1.535, 0.683 * k, 0.056, rim5);
    blk(0.116, 1.536, 0.683 * k, 0.78, 0.098, 0.16, 0.047, dark5);
  }
  // Desk and laptop, visible in profile, with a mug at the far side.
  const hop = 0.86 * exit;
  function table(x, y, z, w, h, d, r, m, ang) {
    return cushion5(x + hop, y, z, w, h, d, r, m, ang);
  }
  table(1.92, 1.728, 0.16, 1.372, 0.111, 2.42, 0.044, timber5);
  table(1.92, 1.645, 0.16, 1.309, 0.056, 2.381, 0.024, rim5);
  for (const k of [-1, 1]) {
    table(2.222, 0.831, 0.146 + 0.997 * k, 0.145, 1.61, 0.109, 0.022, alu5);
    table(2.046, 0.065, 0.146 + 0.997 * k, 0.933, 0.129, 0.149, 0.041, rim5);
  }
  table(1.756, 1.818, 0.023, 0.888, 0.063, 1.287, 0.03, alu5);
  table(1.882, 1.854, 0.023, 0.452, 0.018, 1.216, 0.008, dark5);
  table(1.46, 1.852, 0.023, 0.191, 0.008, 0.446, 0.003, chrome5);
  table(2.255, 2.247, 0.023, 0.06, 0.866, 1.288, 0.028, alu5, -0.217);
  table(2.221, 2.247, 0.023, 0.021, 0.812, 1.216, 0.01, blueScreen5, -0.217);
  table(2.202, 2.573, 0.023, 0.012, 0.028, 1.182, 0.004, strip5, -0.217);
  pipe42(
    V(1.712 + hop, 1.794, 0.963),
    V(1.712 + hop, 2.165, 0.963),
    0.154,
    chrome5,
  );
  pipe42(
    V(1.712 + hop, 2.165, 0.963),
    V(1.712 + hop, 2.171, 0.963),
    0.128,
    timber5,
  );
  for (let i = 0; i < 10; i++) {
    const at = (v) =>
      V(1.595 + hop - 0.131 * sin(v * pi), 1.978 + 0.11 * cos(v * pi), 0.963);
    pipe42(at(i / 10), at((i + 1) / 10), 0.022, chrome5);
  }
}
