const tubes = new Map();
function sweep5(id, pts, sizes, m, flat = 1) {
  const N = 36,
    K = 24;
  let g = tubes.get(id);
  if (!g) {
    g = new T.BufferGeometry();
    let ix = [];
    for (let i = 0; i < N; i++)
      for (let z = 0; z < K; z++) {
        let a = i * K + z,
          b = i * K + ((z + 1) % K);
        ix.push(a, b, a + K, b, b + K, a + K);
      }
    g.setIndex(ix);
    g.setAttribute(
      "position",
      new T.BufferAttribute(new Float32Array((N + 1) * K * 3), 3),
    );
    tubes.set(id, g);
  }
  let curve = new T.CatmullRomCurve3(pts, false, "catmullrom", 0.45);
  let n = curve.getTangent(0),
    right = n
      .clone()
      .cross(Math.abs(n.z) < 0.87 ? V(0, 0, 1) : V(0, 1, 0))
      .normalize();
  let xyz = g.attributes.position;
  for (let i = 0; i <= N; i++) {
    let f = i / N,
      v = curve.getPoint(f),
      d = curve.getTangent(f);
    right.addScaledVector(d, -d.dot(right)).normalize();
    let side = d.clone().cross(right);
    let p = f * (pts.length - 1),
      a = Math.min(pts.length - 2, Math.floor(p)),
      u = p - a;
    let y = (k) => sizes[Math.min(sizes.length - 1, Math.max(0, k + a))],
      r =
        y(0) +
        (y(1) - y(0)) * u * u * (3 - 2 * u) +
        0.5 * u * (1 - u) * ((1 - u) * (y(1) - y(-1)) - u * (y(2) - y(0)));
    for (let k = 0; k < K; k++) {
      let A = (k * tau) / K,
        x = cos(A) * r,
        z = sin(A) * r * flat;
      xyz.setXYZ(
        i * K + k,
        v.x + right.x * x + side.x * z,
        v.y + right.y * x + side.y * z,
        v.z + right.z * x + side.z * z,
      );
    }
  }
  xyz.needsUpdate = true;
  g.computeVertexNormals();
  g.computeBoundingSphere();
  obj(g, V(), 1, 1, 1, m);
}
function limb5(id, a, b, h, isLeg = false) {
  let q = (v) => a.clone().lerp(b, v),
    w = (v) => b.clone().lerp(h, v);
  let P = [
    q(-0.18),
    q(-0.135),
    q(-0.04),
    q(0.11),
    q(0.27),
    q(0.49),
    q(0.71),
    q(0.88),
    b,
    w(0.14),
    w(0.29),
    w(0.48),
    w(0.67),
    w(0.89),
    w(1.03),
    w(1.07),
  ];
  let rr = isLeg
    ? [
        0.002, 0.057, 0.089, 0.098, 0.101, 0.095, 0.079, 0.067, 0.064, 0.066,
        0.069, 0.063, 0.051, 0.042, 0.039, 0.003,
      ]
    : [
        0.001, 0.044, 0.068, 0.073, 0.064, 0.06, 0.053, 0.046, 0.045, 0.047,
        0.051, 0.048, 0.04, 0.033, 0.03, 0.002,
      ];
  sweep5(id, P, rr, isLeg ? 6 : 0, isLeg ? 0.94 : 0.96);
}
function hand5(h, e, sgn, pressing, pinch) {
  let f = h.clone().sub(e).normalize(),
    side = V(0, 0, sgn);
  side.addScaledVector(f, -f.dot(side)).normalize();
  let n = side.clone().cross(f).normalize().multiplyScalar(sgn);
  if (pressing) {
    ball(add(h, 0, -0.016, 0), 0.041, 0.036, 0.047);
    for (let i = -1.5; i <= 1.51; i++) {
      let z = 0.021 * i;
      sweep5(
        "kn" + sgn + i,
        [
          add(h, 0.016, -0.034, z),
          add(h, 0.031, -0.009, z),
          add(h, 0.026, 0.017, z),
          add(h, 0.003, 0.028, z),
          add(h, -0.019, 0.019, z),
          add(h, -0.023, 0.002, z),
        ],
        [0.008, 0.013, 0.012, 0.011, 0.011, 0.004],
        0,
      );
    }
    seg(
      add(h, -0.029, -0.02, -sgn * 0.037),
      add(h, -0.026, 0.01, -sgn * 0.014),
      0.015,
    );
  } else {
    let pt = (x, y, z) =>
      h
        .clone()
        .addScaledVector(f, x)
        .addScaledVector(n, y)
        .addScaledVector(side, z);
    seg(pt(-0.026, 0, 0), pt(0.029, 0, 0), 0.035, 0.036);
    for (let i = -1.5; i < 2; i++) {
      let z = i * 0.016,
        len = 0.06 - 0.005 * Math.abs(i);
      sweep5(
        "finger" + sgn + i,
        [
          pt(0.009, 0.001, z),
          pt(0.032, 0, z),
          pt(len - 0.008, -0.008, z),
          pt(len, pinch ? -0.017 : -0.026, z),
          pt(len - 0.006, pinch ? -0.021 : -0.033, z),
        ],
        [0.01, 0.0105, 0.009, 0.008, 0.002],
        0,
      );
    }
    seg(pt(-0.003, -0.006, -0.022), pt(0.033, -0.033, -0.016), 0.013);
    seg(pt(0.033, -0.033, -0.016), pt(0.053, -0.034, -0.009), 0.011);
  }
}
function pony5(tie, bench, tail, mode, u) {
  let swing = 0.026 * sin(3.3 * t) + 0.026 * (mode === "eat" ? u : 0);
  let path = bench
    ? [
        tie,
        add(tie, -0.035, 0.027, 0.025),
        add(tie, -0.097, 0.055, 0.092),
        add(tie, -0.148, 0.039, 0.162),
        add(tie, -0.196, -0.032, 0.183),
        add(tie, -0.222, -0.096, 0.205),
      ]
    : [
        tie,
        add(tie, -0.055, 0.036, 0.004),
        add(tie, -0.112, 0.012, 0.01),
        add(tie, -0.138 + swing * 0.3, -0.082, 0.019),
        add(tie, -0.112 + swing, -0.212, 0.026),
        add(tie, -0.154 + swing * 1.4, -0.323, 0.036),
      ];
  sweep5("hair", path, [0.036, 0.049, 0.063, 0.062, 0.041, 0.001], 8, 0.87);
  for (let s of [-1, 1]) {
    let strand = path.map((p, i) =>
      add(p, (i === 5 ? 0.045 : 0.003) * s, -i * 0.004, 0.037 * s),
    );
    sweep5("lock" + s, strand, [0.007, 0.018, 0.024, 0.019, 0.015, 0.001], 8);
  }
}
let pack5;
function wrapper5(h, e) {
  if (!pack5) {
    let tex = new T.CanvasTexture(sachet);
    tex.colorSpace = T.SRGBColorSpace;
    let id =
      M.push(
        new T.MeshBasicMaterial({
          map: tex,
          side: T.DoubleSide,
          alphaTest: 0.45,
        }),
      ) - 1;
    pack5 = [new T.PlaneGeometry(1, 1), id];
  }
  let d = h.clone().sub(e).normalize();
  let mid = h
    .clone()
    .addScaledVector(d, 0.052)
    .add(V(0.018, 0.037, -0.028));
  let o = obj(pack5[0], mid, 0.132, 0.152, 1, pack5[1]);
  o.rotation.order = "YXZ";
  o.rotation.y = 0.98 + 0.17 * sin(t * 2);
  o.rotation.z = 0.12 * sin(t * 2);
}
