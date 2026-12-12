// A local frame per segment keeps relief attached to the moving bone. Signed
// offsets are applied before the contact gap is cut, never to the final mesh.
function kineticAnatomy(
  { H, D, b, k, a, d, el, hand },
  spine,
  front,
  up,
  rear,
) {
  const humerus = el.clone().sub(d).normalize(),
    radius = hand.clone().sub(el).normalize();
  const thigh = k.clone().sub(b).normalize(),
    shin = a.clone().sub(k).normalize();
  const kneeFront = V(-thigh.y, thigh.x, 0).normalize();
  const planar = (v, axis) => v.clone().addScaledVector(axis, -v.dot(axis));
  const flex = cl((1 - humerus.dot(radius)) * 0.59);
  const kneeBend = cl((1 - thigh.dot(shin)) * 0.61);
  const hipBend = cl((1 + spine.dot(thigh)) * 0.61);
  const reach = cl(0.5 + humerus.dot(front) * 0.65);
  const curl = planar(radius, humerus);
  // Blend to a stable anterior when the elbow straightens or crosses zero.
  const anterior = V(-humerus.y, humerus.x, 0).normalize();
  const inside = anterior
    .clone()
    .lerp(curl.clone().normalize(), ease((flex - 0.025) / 0.24) * 0.88)
    .normalize();
  const fore = planar(humerus.clone().negate(), radius);
  const foreFront = V(-radius.y, radius.x, 0)
    .normalize()
    .lerp(fore.normalize(), ease((flex - 0.008) / 0.17))
    .normalize();
  const gauss = (x, r) => Math.exp((-x * x) / (r * r));
  const ramp = (x, a, b) => {
    const t = cl((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  const form = (t, x, t0, x0, w, h) => gauss(t - t0, w) * gauss(x - x0, h);
  function frame(p, end, axis, n, fn) {
    const lateral = axis.clone().cross(n).normalize(),
      inv = 1 / p.distanceTo(end);
    return (x, y, z) => {
      x -= p.x;
      y -= p.y;
      z -= p.z;
      const t = (x * axis.x + y * axis.y + z * axis.z) * inv;
      const f = x * n.x + y * n.y + z * n.z,
        side = x * lateral.x + y * lateral.y + z * lateral.z;
      return fn(t, f, side, x, y, z);
    };
  }
  // Chest and scapular planes slide in opposite directions as the arms reach.
  const trunk = frame(H, D, spine, front, (t, f, z) => {
    if (t < 0.08 || t > 1.13) return 0;
    z = Math.abs(z);
    const center = 0.22 - 0.04 * reach;
    const chest =
      (0.055 + 0.014 * reach) *
        form(t, z, 0.79 + 0.075 * z, center, 0.13, 0.19) -
      0.013 * form(t, z, 0.675 + 0.046 * z, 0.2, 0.036, 0.17) -
      0.014 * form(t, z, 0.793, 0, 0.14, 0.046) -
      0.009 * form(t, z, 0.91 + 0.09 * z, 0.175, 0.042, 0.16);
    const abs =
      0.018 * form(t, z, 0.554, 0.099, 0.068, 0.084) +
      0.017 * form(t, z, 0.423, 0.095, 0.065, 0.079) +
      0.012 * form(t, z, 0.29, 0.09, 0.079, 0.083) -
      0.008 * form(t, z, 0.44, 0, 0.25, 0.039);
    const oblique =
      0.013 * form(t, z, 0.394 + 0.37 * (z - 0.23), 0.235, 0.16, 0.084);
    const scap =
      (0.048 - 0.018 * reach) *
        form(t, z, 0.79 + 0.07 * reach, 0.17 + 0.118 * reach, 0.168, 0.135) -
      0.024 * form(t, z, 0.72, 0, 0.288, 0.064) +
      0.022 * form(t, z, 0.439, 0.079, 0.216, 0.067);
    const lat =
      (0.028 + 0.013 * reach) *
      form(t, z, 0.681, 0.188 + 0.45 * (t - 0.422), 0.19, 0.119);
    const trap = 0.021 * form(t, z, 1.004 - 0.19 * z, 0.126, 0.119, 0.103);
    return (
      (f > 0 ? chest + abs + oblique : scap + trap) *
        ramp(Math.abs(f), 0, 0.204) +
      lat * (1 - ramp(f, 0.0, 0.18))
    );
  });
  const arm = frame(d, el, humerus, inside, (t, f, side, x, y, z) => {
    // A broad cap overlaps the root of the upper arm. The biceps peaks
    // nearer the shoulder in flexion and softens towards the elbow tendon.
    const cap = 0.025 * gauss(t - 0.128, 0.202) * ramp(z, -0.15, 0.13);
    const flexor =
      (0.014 + 0.04 * flex) *
        gauss(t - (0.596 - 0.09 * flex), 0.212 - 0.048 * flex) -
      0.009 * gauss(t - 0.81, 0.086) * flex;
    const extensor = (0.014 + 0.016 * (1 - flex)) * gauss(t - 0.433, 0.233);
    const groove =
      -0.011 * gauss(t - 0.334 - 0.22 * z, 0.078) * ramp(z, -0.08, 0.129);
    return (
      cap +
      groove +
      flexor * ramp(f, 0.008, 0.147) +
      extensor * ramp(-f, 0, 0.145) +
      0.006 * form(t, side, 0.657, 0.1, 0.151, 0.065)
    );
  });
  const forearm = frame(el, hand, radius, foreFront, (t, f, s) => {
    return (
      0.016 * gauss(t - 0.272, 0.163) * (0.24 + 0.76 * ramp(f, -0.08, 0.111)) +
      0.009 * form(t, s, 0.437, 0.07, 0.222, 0.052) -
      0.007 * gauss(t - 0.7, 0.143)
    );
  });
  const upperLeg = frame(b, k, thigh, kneeFront, (t, f, s, x, y, z) => {
    const h = x * up.x + y * up.y,
      depth = x * rear.x + y * rear.y;
    const glute =
      (0.026 + 0.012 * (1 - hipBend)) *
      form(
        h,
        z,
        0.017 - 0.029 * hipBend,
        0.018,
        0.186 + 0.071 * hipBend,
        0.201,
      ) *
      ramp(depth, 0.02, 0.231);
    const sweep =
      0.016 * form(h, z, 0.049, 0.153, 0.171, 0.104) * ramp(depth, -0.14, 0.08);
    const frontLoad = 1 - 0.52 * kneeBend;
    const quad =
      frontLoad *
      (0.023 * form(t, s, 0.484, 0.005, 0.262, 0.096) +
        0.021 * form(t, s, 0.735, -0.093, 0.118, 0.067)) *
      ramp(f, 0.01, 0.17);
    const outer =
      (0.016 + 0.012 * frontLoad) *
      form(t, f, 0.529, 0.062, 0.254, 0.114) *
      ramp(s, 0.039, 0.17);
    const ham =
      (0.018 + 0.008 * kneeBend) *
      form(t, s, 0.49, 0.045, 0.235, 0.112) *
      ramp(-f, 0.019, 0.168);
    return (
      glute +
      sweep +
      quad +
      outer +
      ham +
      0.011 * gauss(t - 0.978, 0.1) * ramp(f, 0.054, 0.137)
    );
  });
  const lowerLeg = frame(
    k,
    a,
    shin,
    V(-shin.y, shin.x, 0).normalize(),
    (t, f, s) => {
      const heads =
        0.021 * form(t, s, 0.314, -0.047, 0.154, 0.081) +
        0.014 * form(t, s, 0.375, 0.072, 0.183, 0.068);
      return (
        heads * ramp(-f, 0.006, 0.122) +
        0.008 * form(t, s, 0.426, 0.05, 0.271, 0.067) * ramp(f, 0, 0.109) -
        0.007 * gauss(t - 0.769, 0.117)
      );
    },
  );
  return {
    trunk,
    arm,
    forearm,
    upperLeg,
    lowerLeg,
    flex,
    kneeBend,
    hipBend,
    inside,
    thigh,
    kneeFront,
    humerus,
    radius,
  };
}
