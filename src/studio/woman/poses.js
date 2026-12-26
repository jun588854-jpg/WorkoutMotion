// X faces the desk, Y up, Z across the hips. The feet are fixed.
function atlasPose(kind, p, o) {
  if (kind === "sip") {
    // Narrow tilt for the offset drinking spout, keeping the wrist below the lid.
    o.tiltCup = 0.042 + 0.294 * o.tiltCup;
    o.nod = 0.18 + 0.032 * o.raise - 0.083 * ease((o.tiltCup - 0.38) / 0.18);
  }
  const sit = kind === "sit",
    office = kind === "office",
    down = sit || office || kind === "sofa" || kind === "type";
  const tuck = office ? Math.max(0, Math.min(1, (o.tug || 0) / 1.18)) : 0;
  if (office) o.pinch = tuck;
  const rest = down ? (o.rest ?? ease((p - 0.76) / 0.24)) : 0,
    squatting = kind === "squat",
    heavy = kind === "weight";
  const shin = 0.061 + 0.314 * p - 0.326 * rest,
    kneeX = sin(shin);
  const A = V(0, 0.21665, 0),
    K = V(kneeX, A.y + cos(shin), 0);
  const phi = 0.076 + 1.336 * p + 0.064 * rest;
  const H = K.clone().add(V(-sin(phi), cos(phi), 0));
  const lean =
    0.032 + 0.564 * p - 0.516 * rest + (o.lean || 0) + 0.006 * cos(o.t * 3.5);
  const spine = V(sin(lean), cos(lean), 0),
    front = V(spine.y, -spine.x, 0);
  const at = (u, v, w = 0) =>
    H.clone().addScaledVector(spine, u).addScaledVector(front, v).setZ(w);
  const D = at(1.276, 0),
    headAngle = -0.05 - 0.189 * p - (o.nod || 0),
    headDir = V(-sin(headAngle), cos(headAngle), 0),
    hands = {};
  function arm(sh, s) {
    if (kind === "sip" && s > 0) {
      const raise = o.raise,
        tilt = o.tiltCup;
      const lip = D.clone()
        .addScaledVector(headDir, 0.565)
        .add(V(0.296, -0.123, 0.008).applyAxisAngle(V(0, 0, 1), headAngle));
      const tip = at(1.575, 0.784, 0.234).lerp(lip, raise);
      const stroll = V(
        0.076 * sin(Math.PI * raise),
        0.035 * sin(Math.PI * raise),
        0,
      );
      const dc = V(0.044, -0.833, 0).applyAxisAngle(V(0, 0, 1), tilt);
      const palm = tip.add(dc).add(stroll);
      hands.center = palm.clone();
      const hand = palm
        .clone()
        .add(V(-0.098, -0.072, 0.168).applyAxisAngle(V(0, 0, 1), tilt));
      const d = hand.clone().sub(sh),
        h = d.length(),
        dir = d.normalize(),
        n = V(-0.65, -1, 0.63);
      n.addScaledVector(dir, -n.dot(dir)).normalize();
      let l = (0.755 ** 2 - 0.715 ** 2 + h * h) / (2 * h);
      const elbow = sh
        .clone()
        .addScaledVector(dir, l)
        .addScaledVector(n, Math.sqrt(Math.max(0, 0.755 ** 2 - l * l)));
      hands[s] = hand;
      return { elbow, hand };
    }
    if (["sip", "idle", "train", "sofa", "walk", "type"].includes(kind)) {
      let u = V(-0.104, -1, 0.229 * s),
        v = V(0.26, -1, 0.051 * s);
      if (kind === "train") {
        const q = o.rep,
          ang = 0.162 + 1.169 * q;
        u = V(0.094 + 0.111 * q, -cos(ang), s * sin(ang));
        v = V(0.45, -cos(ang + 0.284), s * sin(ang + 0.284));
      }
      if (kind === "walk") {
        u = V(-0.173, -1, s * 0.247);
        v = V(0.51, -1, s * 0.114);
      }
      if (kind === "sofa") {
        u = V(0.298, -0.88, s * 0.438);
        v = V(0.979, -0.33, 0.026 * s);
      }
      if (kind === "type") {
        u = V(0.392, -0.992, 0.133 * s);
        v = V(1, 0.342 + 0.036 * cos(o.t * 18 + s * 1.8), -0.33 * s);
      }
      const elbow = sh.clone().add(u.setLength(0.755)),
        hand = elbow.clone().add(v.setLength(0.715));
      hands[s] = hand;
      return { elbow, hand };
    }
    let hand;
    if (heavy) hand = at(1.061, 0.555, 0.167 * s);
    else if (squatting) hand = at(1.079, 0.716, 0.148 * s);
    else if (office) {
      const reach = o.reach ?? 0;
      hand = sh
        .clone()
        .add(V(0.531, -1.256, 0.11 * s))
        .lerp(at(0.484 + 0.003 * tuck, 0.021 + 0.014 * tuck, 0.355 * s), reach);
    } else hand = sh.clone().add(V(1.281, -0.127, 0.188 * s));
    const v = hand.clone().sub(sh),
      dist = v.length(),
      dir = v.normalize();
    const n = V(-0.612, -1, s * (office ? 0.62 : 0.32));
    n.addScaledVector(dir, -n.dot(dir)).normalize();
    const along = (0.755 ** 2 - 0.715 ** 2 + dist * dist) / (2 * dist);
    const elbow = sh
      .clone()
      .addScaledVector(dir, along)
      .addScaledVector(n, Math.sqrt(Math.max(0, 0.755 ** 2 - along * along)));
    hands[s] = hand;
    return { elbow, hand };
  }
  function palm(w, s, el) {
    if (kind === "sip" && s > 0) {
      let d = (x, y, z) =>
        hands.center
          .clone()
          .add(V(x, y, z).applyAxisAngle(V(0, 0, 1), o.tiltCup));
      let palm = d(-0.035, -0.037, 0.151);
      ball(palm, 0.112, 0.113, 0.072);
      seg(w, palm, 0.079, 0.079);
      for (let i = 0; i < 4; i++) {
        let y = 0.068 - 0.05 * i;
        let a = d(-0.042, y, 0.17),
          b = d(0.071 - i * 0.009, y + 0.009, 0.138),
          cc = d(0.14 - i * 0.004, y + 0.02, 0.089),
          dd = d(0.157 - i * 0.006, y + 0.02, 0.024);
        seg(a, b, 0.026, 0.025);
        seg(b, cc, 0.026, 0.024);
        seg(cc, dd, 0.023, 0.024);
        ball(b, 0.026, 0.026, 0.026);
        ball(cc, 0.024, 0.024, 0.024);
      }
      seg(d(-0.079, -0.051, 0.132), d(-0.138, 0.051, 0.054), 0.043, 0.041);
      seg(d(-0.138, 0.051, 0.054), d(-0.142, 0.101, -0.052), 0.038, 0.037);
      wrapBand(w, el, 0.103, 0.179, 0.097, graphite + 3);
      wrapBand(w, el, 0.18, 0.21, 0.097, graphite + 2);
      return;
    }
    if (office) {
      hand51(w, el, s, tuck, spine, front, o.reach);
      wrapBand(w, el, 0.027, 0.158, 0.078, graphite + 3);
      wrapBand(w, el, 0.123, 0.142, 0.084, graphite + 2);
      return;
    }
    const start = j;
    if (kind === "train" || squatting || heavy) coverGrip(w, s, false);
    else restingHand(w, s);
    const ax = w.clone().sub(el).normalize();
    if (kind === "type") ax.set(1, -0.25, 0).normalize();
    const q = new T.Quaternion().setFromUnitVectors(V(0, -1, 0), ax);
    for (let k = start; k < j; k++) {
      const m = pool[k];
      m.position.sub(w).multiplyScalar(0.89).applyQuaternion(q).add(w);
      m.scale.multiplyScalar(0.89);
      m.quaternion.premultiply(q);
    }
    wrapBand(w, el, 0.096, 0.192, 0.091, graphite + 3);
    wrapBand(w, el, 0.184, 0.204, 0.093, graphite + 2);
    if (o.walk) rigid51(start, j, s, D, true);
  }
  function shoe(a, b, s) {
    if (o.walk) rigid51(a, b, s, H, false, K);
  }
  return {
    shoe,
    A,
    K,
    H,
    D,
    spine,
    front,
    at,
    arm,
    palm,
    headDir,
    headAngle,
    footAngle: 0,
    hands,
  };
}
