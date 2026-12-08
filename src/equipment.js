function bar(b) {
  let p = (z) => V(b.x, b.y, z);
  seg(p(-1.75), p(1.75), 0.053, 0.053, 3, cyl, 0);
  for (let s of [-1, 1]) {
    for (let [z, r, h, k] of [
      [1.305, 0.093, 0.105, 3],
      [1.42, 0.345, 0.145, 2],
      [1.51, 0.337, 0.065, 2],
      [1.556, 0.106, 0.054, 3],
      [1.64, 0.07, 0.21, 3],
    ])
      seg(
        p(s * z - h / 2),
        p(s * z + h / 2),
        r,
        r,
        k,
        k === 2 ? plate : cyl,
        0,
      );
  }
}
let pad = new T.BoxGeometry(1, 1, 1, 32, 12, 20);
{
  let a = pad.attributes.position;
  for (let i = 0; i < a.count; i++) {
    let v = V(a.getX(i) * 1.72, a.getY(i) * 0.21, a.getZ(i) * 1.16),
      b = v.clone().clamp(V(-0.795, -0.04, -0.515), V(0.795, 0.04, 0.515));
    v.sub(b).setLength(0.065).add(b);
    a.setXYZ(i, v.x / 1.72, v.y / 0.21, v.z / 1.16);
  }
  pad.computeVertexNormals();
}
function bench() {
  obj(pad, V(-1.5, 1.043, 0), 1.63, 0.21, 0.87, 2);
  for (let x of [-2.05, -0.9]) {
    obj(box, V(x, 0.504, 0), 0.16, 1.01, 0.16, 2);
    obj(box, V(x, 0.067, 0), 0.27, 0.13, 1.17, 2);
  }
}
