// Right-handed, +X forward, Y vertical. Distances in WorkoutMotion units.
const metalWeight52 = new T.CylinderGeometry(
  1,
  1,
  1,
  10,
  1,
  false,
  Math.PI / 10,
);
const deepShadow52 = new T.MeshBasicMaterial({ color: 0x212025 });
const gripGold52 = shade42(
  ".58,.328,.073",
  ".94,.67,.245",
  "k+=.163*pow(.5+.5*sin(n.y*11.),6.);",
);
const endFace52 = shade42(
  ".097,.105,.12",
  ".557,.617,.72",
  "k+=.081*pow(.5+.5*sin(n.x*19.),4.);",
);
function weights52(center, axis) {
  function disc(offset, radius, width, material, mesh = cyl) {
    const p = center.clone().addScaledVector(axis, offset);
    const o = obj(mesh, p, radius, width, radius);
    o.quaternion.setFromUnitVectors(Y42, axis);
    o.material = material;
  }
  disc(0, 0.043, 0.68, metal42);
  for (const sign of [-1, 1]) {
    disc(sign * 0.161, 0.06, 0.036, metal42);
    disc(sign * 0.182, 0.084, 0.032, gripGold52);
    disc(sign * 0.283, 0.223, 0.185, endFace52, metalWeight52);
    disc(sign * 0.23, 0.228, 0.019, metal42, metalWeight52);
    disc(sign * 0.347, 0.228, 0.024, gripGold52, metalWeight52);
    disc(sign * 0.378, 0.164, 0.015, metal42);
    disc(sign * 0.389, 0.146, 0.013, ink42);
    disc(sign * 0.396, 0.094, 0.012, gripGold52);
    disc(sign * 0.405, 0.063, 0.015, metal42, metalWeight52);
    disc(sign * 0.414, 0.034, 0.01, endFace52);
  }
}

// Use the actual shoe mesh to keep the lowest point on the floor during stance.
let footprint52;
function ankleHeight52(angle) {
  if (!footprint52) {
    footprint52 = [];
    if (
      typeof studioBody !== "undefined" &&
      studioBody.foot?.attributes?.position
    ) {
      const pos = studioBody.foot.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        if (pos.getY(i) < 0.24)
          footprint52.push([pos.getX(i) * 1.12, pos.getY(i) - 0.21665]);
      }
    } else
      footprint52 = [
        [-0.102, -0.21665],
        [0.485, -0.21665],
        [0.538, -0.197],
        [0.549, -0.16],
      ];
  }
  const sa = Math.sin(angle),
    ca = Math.cos(angle);
  let height = 0;
  for (const [x, y] of footprint52)
    height = Math.max(height, -(x * sa + y * ca));
  return height;
}
function move52(mode, t, m = 1, o = {}) {
  const { sin, cos, sqrt, min, max, PI } = Math;
  const drive = o.drive10 || 0;
  const running = mode === "run",
    cycle = running ? 0.7 : 1.65;
  const wrap = (q) => q - Math.floor(q),
    phase = wrap(t / cycle),
    w = 2 * PI * phase;
  const ease = (q) => {
    q = min(1, max(0, q));
    return q * q * (3 - 2 * q);
  };
  const effort = 0.5 - 0.5 * cos(w),
    fatigue = 1 - min(1, max(0, m));
  // One torso bob for each contact, low in midstance and high when airborne.
  const rise = running ? -0.098 * cos(2 * (w - 1.08)) : 0.009 * effort;
  const H = V(running ? 0 : -0.023, running ? 2.045 + rise : 2.192 + rise, 0);
  const lean = running
    ? 0.151 + 0.058 * drive + 0.022 * sin(2 * w - 0.91)
    : 0.047 - 0.082 * effort;
  const tilt = running ? 0.024 * sin(w - 0.94) : 0.006 * sin(w);
  const D = H.clone().add(V(sin(lean), cos(lean), tilt).setLength(1.29));
  const nod = running
    ? 0.136 - 0.052 * drive + 0.023 * sin(2 * w - 1.44)
    : 0.082 + 0.076 * effort;
  const headDir = V(sin(nod), cos(nod), -0.6 * tilt).normalize();
  const head = D.clone().addScaledVector(headDir, 0.592);
  const headAngle = running
    ? -0.105 + 0.073 * drive - 0.066 * fatigue + 0.019 * sin(2 * w - 1.14)
    : -0.049 - 0.152 * effort - 0.034 * fatigue;
  function interp(q, knots) {
    // Cubic Hermite tangents are derivatives in strides, shared at every key.
    for (let i = 1; i < knots.length; i++) {
      const [a, x, v] = knots[i - 1],
        [b, y, u] = knots[i];
      if (q <= b) {
        const z = (q - a) / (b - a);
        return (
          x +
          (y - x) * z * z * (3 - 2 * z) +
          (b - a) * z * (1 - z) * ((1 - z) * v - z * u)
        );
      }
    }
    return knots[knots.length - 1][1];
  }
  function leg(s) {
    const p = wrap(phase + (s < 0 ? 0.5 : 0));
    let x = 0,
      angle = 0,
      clear = 0;
    if (running) {
      const release = 0.36,
        stride = 4.69,
        plant = 0.468;
      angle = interp(p, [
        [0, 0.114, 0],
        [0.095, 0, 0],
        [0.206, 0, 0],
        [release, -0.686, -4.3],
        [0.525, -1.189, 0],
        [0.674, -0.959, 3.7],
        [0.816, -0.33, 5.2],
        [0.934, 0.071, 1.3],
        [1, 0.114, 0],
      ]);
      // The foot rolls from heel to toes before lift-off. Translate the ankle
      // about that physical pivot, rather than letting the toe slide through it.
      const pivot = (a) =>
        (a > 0 ? -0.103 : 0.501) * (1 - cos(a)) - 0.21665 * sin(a);
      const end = plant - release * stride + pivot(-0.686);
      if (p <= release) x = plant - p * stride + pivot(angle);
      else {
        const velocity =
          -stride - 4.3 * (0.501 * sin(-0.686) - 0.21665 * cos(-0.686));
        x = interp(p, [
          [release, end, velocity],
          [0.464, -1.167, 0],
          [0.601, -0.923, 3.74],
          [0.734, -0.206, 6.74],
          [0.83, 0.41, 5.08],
          [0.918, 0.657, 0],
          [1, plant + pivot(0.114), -stride],
        ]);
        clear = interp(p, [
          [release, 0, 0],
          [0.47, 0.323, 4.5],
          [0.637, 0.819, 0],
          [0.738, 0.643, -3.24],
          [0.841, 0.313, -3.42],
          [0.939, 0.064, -1.65],
          [1, 0, 0],
        ]);
      }
    }
    const ankle = V(x, ankleHeight52(angle) + clear, 0);
    const hip = typeof hipSpan === "function" ? hipSpan() : 0.208;
    const kz = running ? 0.224 : 0.287,
      az = running ? 0.202 : 0.348;
    const a2 = 1 - (kz - hip) ** 2,
      b2 = 1 - (az - kz) ** 2;
    const dx = ankle.x - H.x,
      dy = ankle.y - H.y;
    const length = Math.hypot(dx, dy),
      along = (a2 - b2 + length * length) / (2 * length);
    const bend = sqrt(max(0, a2 - along * along));
    const knee = V(
      H.x + (along * dx - bend * dy) / length,
      H.y + (along * dy + bend * dx) / length,
      0,
    );
    // Parent applies stock body() side offsets to these centered vectors.
    ankle.z = s * (az - 0.348);
    knee.z = s * (kz - 0.287);
    return { A: ankle, K: knee, footAngle: angle };
  }
  const plus = leg(1),
    minus = leg(-1);
  function arm(d, s) {
    let upper, fore;
    if (running) {
      const turn = w + (s < 0 ? PI : 0);
      // Elbow tracks opposite the ipsilateral knee with slight hand lag.
      const swing =
        -0.288 - 0.019 * drive - (0.69 + 0.299 * drive) * cos(turn + 0.421);
      const reach = swing + 1.684 + 0.075 * drive + 0.129 * cos(turn + 0.953);
      upper = V(sin(swing), -cos(swing), s * (0.152 + 0.025 * sin(turn)));
      fore = V(
        sin(reach),
        -cos(reach),
        s * (-0.217 + 0.224 * cos(turn + 0.515)),
      );
    } else {
      // Supinated standing curls, elbows tucked and neither joint hyperextended.
      const u = 0.036 + 0.219 * effort,
        v = 0.264 + 2.267 * effort;
      upper = V(sin(u), -cos(u), s * (0.221 - 0.027 * effort));
      fore = V(sin(v), -cos(v), s * (0.177 - 0.049 * effort));
    }
    const elbow = d.clone().add(upper.setLength(0.755));
    const hand = elbow.clone().add(fore.setLength(0.715));
    return { d, elbow, hand };
  }
  function palm(hand, s, elbow) {
    const axis = hand.clone().sub(elbow).normalize();
    const inner = running
      ? V(0, 0, -s)
      : V(
          Math.cos(0.62 * (1 - effort)) * -axis.y,
          Math.cos(0.62 * (1 - effort)) * axis.x,
          -s * Math.sin(0.62 * (1 - effort)),
        );
    inner.addScaledVector(axis, -inner.dot(axis)).normalize();
    const span = inner.clone().cross(axis).normalize();
    const q = new T.Quaternion().setFromRotationMatrix(
      new T.Matrix4().makeBasis(inner, axis, span),
    );
    if (running && s === 1) {
      // Cap the interior where the two opposing thigh meshes part at mid-stride.
      const socket = H.clone().lerp(minus.K, 0.158);
      socket.z = -0.192;
      bead42(socket, 0.217, 0.235, 0.119, deepShadow52);
    }
    setGrip42(hand, q, s, running ? 0.89 : 1, false);
    if (!running) {
      const center = hand
        .clone()
        .addScaledVector(axis, 0.186)
        .addScaledVector(inner, 0.109);
      weights52(center, span);
    }
  }
  return {
    H,
    D,
    ...plus,
    head,
    headAngle,
    headDir,
    arm,
    palm,
    Kneg: minus.K,
    Aneg: minus.A,
    footAngleNeg: minus.footAngle,
  };
}
