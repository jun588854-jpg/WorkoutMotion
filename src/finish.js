const plateFinish = mat(22);
// Shared studio materials and sculpted cross-sections. All geometry is immutable.
const studioMeshes = new Set();
function sectionMesh(rows, axis = "y") {
  const points = [],
    ids = [],
    sides = 48;
  const curve = new T.CatmullRomCurve3(
    rows.map(([height, width, depth]) => V(width, height, depth)),
    false,
    "catmullrom",
    0.36,
  );
  const steps = (rows.length - 1) * 4;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps,
      p = curve.getPoint(u),
      v = u * (rows.length - 1),
      a = Math.min(rows.length - 2, Math.floor(v)),
      d = mix(rows[a][3] || 0, rows[a + 1][3] || 0, v - a);
    for (let k = 0; k < sides; k++) {
      const rad = (k * 2 * pi) / sides,
        r = Math.max(0.0001, p.x) * cos(rad) + d,
        z = Math.max(0.0001, p.z) * sin(rad);
      if (axis === "x") points.push(p.y, r, -z);
      else points.push(r, p.y, z);
      let b = i * sides + k,
        e = i * sides + ((k + 1) % sides);
      if (i) ids.push(b - sides, b, e, e, e - sides, b - sides);
    }
  }
  const geom = new T.BufferGeometry();
  geom.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  geom.setIndex(ids);
  geom.computeVertexNormals();
  studioMeshes.add(geom);
  return geom;
}
const graphite = M.length;
for (const color of [
  [0.19, 0.21, 0.27],
  [0.54, 0.58, 0.66],
  [0.89, 0.61, 0.25],
  [0.105, 0.115, 0.15],
  [0.48, 0.38, 0.69],
]) {
  const shader = mat(0);
  shader.fragmentShader = shader.fragmentShader.replace(
    "gl_FragColor=",
    `k=vec3(${color.join(",")})*(.65+.55*l)+vec3(.35,.39,.49)*rim+.08*pow(l,9.);gl_FragColor=`,
  );
  M.push(shader);
}
const soleShape = sectionMesh(
  [
    [-0.86, 0.01, 0.01, 0.18],
    [-0.83, 0.12, 0.34, 0.13],
    [-0.66, 0.148, 0.465, 0.148],
    [-0.22, 0.14, 0.45, 0.14],
    [0.18, 0.096, 0.41, 0.096],
    [0.66, 0.105, 0.485, 0.105],
    [1.08, 0.106, 0.431, 0.127],
    [1.32, 0.078, 0.275, 0.185],
    [1.41, 0.01, 0.005, 0.255],
  ],
  "x",
);
const upperShape = sectionMesh(
  [
    [-0.835, 0.008, 0.01, 0.46],
    [-0.78, 0.32, 0.345, 0.49],
    [-0.56, 0.441, 0.439, 0.592],
    [-0.23, 0.43, 0.447, 0.612],
    [0.09, 0.438, 0.441, 0.62],
    [0.38, 0.348, 0.424, 0.512],
    [0.76, 0.271, 0.464, 0.411],
    [1.08, 0.217, 0.409, 0.383],
    [1.29, 0.123, 0.259, 0.337],
    [1.36, 0.001, 0.001, 0.314],
  ],
  "x",
);
function trainers(ankle, size, s, accent) {
  const pt = (x, y, z = 0) =>
    V(ankle.x + x * size, y * size, ankle.z + z * size * s);
  obj(soleShape, pt(0, 0), size, size, size, graphite + 1);
  obj(upperShape, pt(0, 0), size, size, size, graphite);
  for (let i = 0; i < 3; i++) {
    let x = 0.15 + 0.134 * i,
      y = 1.023 - i * 0.102;
    seg(
      pt(x - 0.041, y, -0.219),
      pt(x + 0.038, y - 0.052, 0.219),
      0.026 * size,
      0.026 * size,
      graphite + 1,
      cyl,
      0,
    );
  }
  for (let side of [-1, 1]) {
    seg(
      pt(-0.57, 0.43, 0.423 * side),
      pt(-0.13, 0.636, 0.427 * side),
      0.032 * size,
      0.019 * size,
      accent,
    );
    seg(
      pt(-0.13, 0.635, 0.427 * side),
      pt(0.047, 0.512, 0.438 * side),
      0.032 * size,
      0.019 * size,
      accent,
    );
  }
}
function wrapBand(a, b, start, end, r, k) {
  seg(a.clone().lerp(b, start), a.clone().lerp(b, end), r, r, k, cyl, 0);
}
