// Scale sections of the continuous surface around the same articulated skeleton.
function shape51(trunk, leg, arm) {
  const widths = [0.292, 0.303, 0.273, 0.312, 0.365, 0.365, 0.33, 0.136, 0.117];
  const depth = [0.2, 0.214, 0.195, 0.224, 0.278, 0.244, 0.194, 0.126, 0.106];
  trunk.forEach((v, i) => {
    v.r = depth[i];
    v.w = widths[i];
  });
  arm.forEach((v, i) => {
    let f = i < 2 ? 0.88 : i <= 6 ? 0.819 : 0.865;
    v.r *= f;
    v.w *= f;
  });
  leg.forEach((v, i) => {
    v.w *= i < 6 ? 1.04 : 0.939;
    v.r *= i < 6 ? 1.022 : 0.947;
  });
}
function upperMuscles51({ H, D, b, k, d, el, up, rear, anatomy, add }) {
  const U = anatomy.humerus.clone().normalize(),
    side = V(0, 0, 1),
    long = D.clone().sub(H).normalize(),
    F = V(long.y, -long.x, 0),
    B = F.clone().negate(),
    n = side.clone().addScaledVector(U, -side.dot(U)).normalize();
  const q = current51.rep || 0;
  add(
    d.clone().lerp(el, 0.155).addScaledVector(n, 0.036),
    U,
    n,
    0.262,
    0.145,
    0.16,
    0.9,
    0.022,
    0.21,
    "arm",
  );
  add(
    d.clone().lerp(el, 0.488).addScaledVector(F, 0.046),
    U,
    F,
    0.245,
    0.095,
    0.106,
    0.66 + 0.26 * q,
    0.019,
    -0.12,
    "arm",
  );
  add(
    d.clone().lerp(el, 0.473).addScaledVector(B, 0.039),
    U,
    B,
    0.259,
    0.107,
    0.125,
    0.71,
    0.02,
    0.1,
    "arm",
  );
  add(
    D.clone()
      .add(V(0, -0.045, 0.19))
      .addScaledVector(B, 0.115),
    V(0.04, -0.5, 1),
    B,
    0.27,
    0.129,
    0.127,
    0.82,
    0.04,
    0.24,
    "back",
  );
  add(
    D.clone()
      .add(V(0, -0.35, 0.186))
      .addScaledVector(B, 0.096),
    V(0, 1, 0.4),
    B,
    0.36,
    0.147,
    0.168,
    0.87,
    -0.039,
    0.22,
    "back",
  );
  add(
    D.clone()
      .add(V(0, -0.188, 0.169))
      .addScaledVector(F, 0.132),
    V(0, 0.16, 1),
    F,
    0.203,
    0.13,
    0.109,
    0.65,
    0.02,
    0.12,
    "back",
  );
}
function step51(s) {
  const q = current51.walk,
    u = sin(q) * s,
    flex = Math.max(0, cos(q) * s);
  return [u * 0.332 + flex * 0.32, -0.59 * flex, -u * 0.35];
}
function rigid51(a, b, s, H, arm, K) {
  const [th, kn, sw] = step51(s);
  function move(q, x) {
    const r = new T.Quaternion().setFromAxisAngle(V(0, 0, 1), x);
    for (let i = a; i < b; i++) {
      const m = pool[i];
      m.position.sub(q).applyQuaternion(r).add(q);
      m.quaternion.premultiply(r);
    }
  }
  if (arm) move(H, sw);
  else {
    move(K, kn);
    move(H, th);
  }
}
function stride51(P, N, L, count, H, D, K) {
  for (let i = 0; i < count; i++) {
    let x = P.getX(i),
      y = P.getY(i),
      z = P.getZ(i),
      nx = N.getX(i),
      ny = N.getY(i),
      [th, kn, sw] = step51(z > 0 ? 1 : -1);
    const rot = (q, ang) => {
      const ca = cos(ang),
        sa = sin(ang),
        dx = x - q.x,
        dy = y - q.y;
      x = q.x + ca * dx - sa * dy;
      y = q.y + sa * dx + ca * dy;
      let v = nx;
      nx = ca * nx - sa * ny;
      ny = sa * v + ca * ny;
    };
    const arm =
      ease((D.y + 0.06 - y) / 0.35) *
      ease((y - H.y + 0.432) / 0.116) *
      ease(
        (Math.abs(z) - 0.424 + 0.132 * ease((y - H.y - 0.14) / 0.88)) / 0.066,
      );
    const leg =
      (1 - arm) *
      ease((H.y + 0.028 - y) / 0.394) *
      ease((Math.abs(z) - 0.022) / 0.082);
    if (arm > 0) rot(D, sw * arm);
    if (leg > 0) {
      rot(K, kn * ease((K.y + 0.098 - y) / 0.21));
      rot(H, th * leg);
    }
    P.setXYZ(i, x, y, z);
    N.setXYZ(i, nx, ny, N.getZ(i));
  }
}
// Profile of the seated abdomen. The surface stays continuous across
// the waistband. Only a small lateral area compresses under the fingertips.
function sculptRoll51({
  field,
  low,
  step,
  nx,
  ny,
  nz,
  mid,
  slab,
  H,
  spine,
  front,
  smoothMin,
}) {
  const q = current51.pinch,
    far = [];
  const x0 = Math.max(1, Math.floor((H.x - low.x - 0.13) / step)),
    x1 = Math.min(nx - 1, Math.ceil((H.x - low.x + 0.6) / step)),
    y0 = Math.max(1, Math.floor((H.y - low.y - 0.035) / step)),
    y1 = Math.min(ny - 1, Math.ceil((H.y - low.y + 1.0) / step));
  const g = (x) => Math.exp(-x * x);
  for (let iz = mid; iz < nz; iz++) {
    const z = low.z + iz * step;
    if (z > 0.42) break;

    for (let iy = y0; iy < y1; iy++)
      for (let ix = x0; ix < x1; ix++) {
        const x = low.x + ix * step - H.x,
          y = low.y + iy * step - H.y,
          h = x * spine.x + y * spine.y,
          f = x * front.x + y * front.y;
        if (h < 0.115 || h > 0.93 || f < -0.165 || f > 0.545) continue;
        const k = ix + iy * nx + iz * slab;
        const theta = Math.atan2(z, Math.max(f, 0.0001)),
          s = Math.sin(theta);
        let wide = 0.292 + 0.026 * g((h - 0.457) / 0.196);
        let frontR =
          0.222 +
          0.066 * g((h - 0.448) / 0.214) +
          0.009 * g((h - 0.374) / 0.065);
        let radial = Math.sqrt((f / frontR) ** 2 + (z / wide) ** 2);
        const band = 0.352 + 0.033 * s * s,
          roll = 0.468 + 0.013 * s * s + 0.005 * q;
        const side = ease((theta - 0.055) / 0.39);
        let deform =
          0.01 * g((h - roll) / 0.109) - 0.019 * g((h - band) / 0.024);
        const passive = deform,
          pressure = g((theta - 0.754) / 0.398) * side * q;
        deform +=
          pressure *
          (0.04 * g((h - roll - 0.016 + 0.012 * s * s) / 0.041) -
            0.03 * g((h - 0.532) / 0.037) -
            0.027 * g((h - 0.449) / 0.032));
        deform -= 0.008 * g(theta / 0.11) * g((h - 0.566) / 0.025);
        let sd = (radial - 1) * 0.295 - deform;
        if (h > 0.28 && h < 0.7 && f > 0.066 && z > 0.014) {
          // Finger contact depresses the surface and the displaced tissue
          // softens into the adjacent uncompressed area.
          const near =
            current51.reach > 0 ? ease((current51.reach - 0.8) / 0.2) : 0;
          const th = 0.526 + 0.09 * (1 - q),
            tf = 0.222 + 0.013 * (1 - q),
            tz = 0.164 + 0.016 * (1 - q);
          const ih = 0.464 - 0.054 * (1 - q),
            iff = 0.254 + 0.016 * (1 - q),
            izc = 0.178 + 0.02 * (1 - q);
          const thumb = Math.sqrt(
            (h - th) ** 2 + ((f - tf) / 1.38) ** 2 + ((z - tz) / 1.12) ** 2,
          );
          const index = Math.sqrt(
            (h - ih) ** 2 + ((f - iff) / 1.27) ** 2 + ((z - izc) / 1.61) ** 2,
          );
          const touched = -smoothMin(
            -sd,
            Math.min(thumb - 0.009, index - 0.006),
            0.048,
          );
          sd += near * (touched - sd);
        }
        const falloff =
          ease((h - 0.137) / 0.218) *
          ease((0.832 - h) / 0.183) *
          ease((f + 0.04) / 0.184);
        const blend = field[k] + falloff * (sd - field[k]);
        const mirror = (nz - 1 - iz) * slab + iy * nx + ix;
        if (z > 0.001 && h < 0.78 && h > 0.24 && f > 0 && falloff > 0)
          far.push(
            mirror,
            falloff *
              ((radial - 1) * 0.295 - passive - sd) *
              ease((z - 0.015) / 0.079),
          );
        field[k] = field[mirror] = blend;
      }
  }
  return () => {
    for (let i = 0; i < far.length; i += 2) field[far[i]] += far[i + 1];
  };
}
