// Bedside choreography on the kinetic archive rig. Coordinates relative to the seated pelvis.
const lit7 = new T.MeshBasicMaterial({ color: 0xd4faff }),
  cyan7 = new T.MeshBasicMaterial({ color: 0x40baff });
function renderBed7(ctx, x, y, scale, t, good) {
  if (t >= 75 / 11) return morning8(ctx, x, y, scale, t, good);
  t = bedclock8(t);
  selectMale("kinetic");
  window.audit = [];
  time = t;
  hideEquipment = true;
  muscleStyle = "off";
  xrayOpacity = 0;
  j = 0;
  const E = (a, b) => {
    const q = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return q * q * (3 - 2 * q);
  };
  const off = good ? 1.86 : 5.39,
    light = 1 - E(off, off + 0.13),
    put = E(off + 0.05, off + (good ? 0.82 : 0.56)),
    hold = 1 - E(off + 0.54, off + 0.95);
  const lie = good
    ? E(2.67, 3.62)
    : 0.31 * E(1.51, 4.42) + 0.69 * E(5.69, 6.59);
  const tryUp = good ? 0 : E(7.35, 7.91) - E(7.91, 8.57);
  const up = good ? E(7.3, 8.32) : E(8.8, 10.38);
  const stretch = good ? 0 : 0;
  const rest = lie * (1 - up),
    tired = (good ? 0 : 1) * up;
  const lean =
    -0.355 -
    0.935 * rest +
    0.32 * tryUp +
    up * (good ? 0.354 : 0.66) -
    stretch * 0.127 +
    0.012 * sin(t * 3.3);
  const nod =
    0.255 -
    1.277 * rest +
    0.61 * tryUp -
    up * (good ? 0.26 : -0.58) -
    0.569 * stretch +
    0.048 * sin(t * 4.81) +
    0.103 * tired * sin(3.13 * t) +
    0.19 * put * (1 - lie) * (1 - up);
  const H = V(0, 1.24, 0),
    D = H.clone().add(
      V(1.29 * sin(lean), 1.29 * cos(lean) + 0.012 * sin(t * 3.3), 0),
    );
  const K = H.clone().add(V(0.998, 0.07, 0)),
    A = H.clone().add(V(1.992, -0.044, 0)),
    headDir = V(sin(nod), cos(nod), 0);
  const head = D.clone().addScaledVector(headDir, 0.592),
    p = { H, K, D, A, head, headDir, headAngle: -nod - 0.01, footAngle: 1.44 };
  const scroll = Math.pow(0.5 + 0.5 * sin(7.34 * t + 1.34 * sin(t * 3.7)), 3);
  const ph = H.clone()
    .add(
      V(
        0.707 - 0.91 * rest + 0.05 * sin(2.73 * t),
        1.28 + 0.048 * sin(t * 3.21),
        -0.034,
      ),
    )
    .lerp(H.clone().add(V(0.55, 0.125, -0.58)), put);
  const rot = id42()
    .setFromAxisAngle(Z42, -0.263 + 0.93 * put + 0.028 * sin(3.4 * t))
    .multiply(id42().setFromAxisAngle(Y42, 0.925));
  const P = (a, b, c) => V(a, b, c).applyQuaternion(rot).add(ph);
  let far;
  p.arm = (d, s) => {
    let aim = H.clone().add(
      V(
        0.696 + 0.167 * up - 0.658 * rest,
        0.284 - 0.049 * up - 0.152 * rest,
        s * (0.605 - 0.187 * up),
      ),
    );
    if (good && up > 0)
      aim.lerp(H.clone().add(V(1.1, 0.51 + 0.43 * sin(up * pi), s * 0.51)), up);
    if (hold > 0)
      aim.lerp(
        s < 0
          ? P(0.057, -0.296, -0.06)
          : P(-0.263, -0.245 + 0.132 * scroll, 0.18),
        hold,
      );
    let [elbow, hand] = aim42(d, aim, V(-0.52, -0.91, 0.47 * s));
    if (stretch > 0) {
      const lift = stretch,
        r = 0.193 + 2.462 * lift;
      const u = V(
        0.33 * sin(pi * lift) + 0.01,
        -cos(r),
        s * sin(r),
      ).normalize();
      const v = V(
        0.65 * (1 - lift) + 0.038 + 0.64 * sin(pi * lift),
        sin(lift * 1.73),
        s * (-0.295 + 0.55 * sin(pi * lift) + 0.36 * lift),
      ).normalize();
      const q = ease(lift / 0.29);
      const f = hand.sub(elbow).normalize().lerp(v, q).setLength(0.715);
      elbow.sub(d).normalize().lerp(u, q).setLength(0.755).add(d);
      hand = elbow.clone().add(f);
    }
    let a = { elbow, hand, d };
    if (s < 0) far = a;
    return a;
  };
  p.palm = (w, s, el) => {
    if (s === 1) back52(p, far);
    const q = id42().setFromUnitVectors(Y42, w.clone().sub(el).normalize());
    if (hold > 0)
      q.slerp(
        s < 0
          ? rot.clone().multiply(id42().setFromAxisAngle(Y42, pi))
          : id42().setFromUnitVectors(
              Y42,
              P(-0.02, -0.027 + 0.15 * scroll, 0.011)
                .sub(w)
                .normalize(),
            ),
        hold,
      );
    setGrip42(
      w,
      q,
      s,
      0.22 + 0.473 * hold * (s < 0 ? 1 : 0) - 0.17 * stretch,
      false,
    );
  };
  body(false, 0, 5, t, p.arm, p);
  if (put < 0.998) {
    const k = j;
    cushion5(0, 0, 0, 0.053, 0.588, 0.302, 0.025, alu5);
    cushion5(-0.03, 0, 0, 0.015, 0.56, 0.28, 0.007, light > 0.4 ? lit7 : dark5);
    if (light > 0.4) {
      const s = 0.087 * scroll;
      cushion5(-0.042, 0.073 + s, 0, 0.01, 0.162, 0.239, 0.004, cyan7);
      for (let i = 0; i < 3; i++)
        cushion5(
          -0.042,
          -0.089 + s - i * 0.048,
          0,
          0.01,
          0.019,
          0.21 - 0.02 * i,
          0.004,
          strip5,
        );
    }
    move42(k, ph, rot);
  }
  for (let i = j; i < pool.length; i++) pool[i].visible = false;
  const span = 5.46,
    aim = H.clone().add(V(0, 1.16, 0));
  C.position.copy(aim).add(V(0.29, 0.111, 0.957).multiplyScalar(14));
  C.zoom = 6 / span;
  C.updateProjectionMatrix();
  C.lookAt(aim);
  C.updateMatrixWorld();
  R.render(S, C);
  const unit = 132 * scale,
    N = unit * span,
    ax = H.clone().project(C);
  const dx = x + scale * rest * 75 - N * (0.5 + ax.x * 0.5),
    dy = y - N * (0.5 - ax.y * 0.5);
  ctx.drawImage(R.domElement, dx, dy, N, N);
  token52 = "";
  if (light > 0) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (const [v, r, k] of [
      [ph, 78, 0.42],
      [head, 99, 0.22],
    ]) {
      const pos = v.clone().project(C),
        cx = dx + N * (0.5 + pos.x * 0.5),
        cy = dy + N * (0.5 - pos.y * 0.5),
        rad = r * scale;
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
      glow.addColorStop(
        0,
        "rgba(47,175,255," + light * k * (0.83 + 0.17 * scroll) + ")",
      );
      glow.addColorStop(1, "rgba(38,137,255,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
    }
    ctx.restore();
  }
}

// Same continuous body rig. The ankles are solved against the bed and floor first.
function morning8(c, x, y, scale, t, good) {
  selectMale("kinetic");
  window.audit = [];
  time = t;
  hideEquipment = true;
  muscleStyle = "off";
  xrayOpacity = 0;
  j = 0;
  const E = (a, b) => {
    const q = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return q * q * (3 - 2 * q);
  };
  const rise = good ? E(6.823, 7.346) : 0,
    stretch = good ? E(7.23, 8.16) - E(8.68, 9.88) : 0;
  const start = (23 * 5) / 11,
    w = ((t - start) * pi * 11) / 5,
    run = 0;
  const kick = 0;
  const finish = good ? E(9.51, 10.19) : 0;
  const weary = good ? 0 : E(6.83, 7.91),
    rub = good ? 0 : E(7.62, 8.52) - E(9.48, 10.29);
  const hold = good ? 0 : E(10.39, 11.05) - E(13.31, 14.17);
  const doze = good ? 0 : 0.62 * (E(8.68, 9.1) - E(9.1, 9.56)) + E(9.62, 10.48);
  const bend = good
    ? 0.58 * (1 - rise) +
      0.224 * sin(pi * rise) -
      0.108 * stretch +
      0.103 * run -
      0.035 * finish
    : -0.43 + 0.74 * weary + 0.318 * doze + 0.058 * sin(2.91 * t);
  const nod = good
    ? 0.382 * (1 - rise) - 0.455 * stretch + 0.068 * run - 0.11 * finish
    : -0.24 + 1.062 * weary + 0.497 * doze + 0.075 * sin(t * 4.9);
  const H = V(
    -0.968 * (1 - (good ? E(6.77, 7.26) : 0)),
    1.239 + 0.963 * rise + run * (-0.105 + 0.082 * kick * kick),
    0,
  );
  const D = H.clone().add(
    V(sin(bend), cos(bend), 0).setLength(
      1.29 + 0.012 * sin(t * 3.83) + 0.016 * finish,
    ),
  );
  const headDir = V(sin(nod), cos(nod), 0),
    head = D.clone().addScaledVector(headDir, 0.592);
  function leg(s) {
    let k = Math.max(0, s * kick);
    k = k * k * (2 - k);
    const foot = -0.27 * k,
      A = V(0.083 * k + 0.009 * s, ankleHeight52(foot) + 0.823 * k, 0);
    const d = A.clone().sub(H),
      mid = H.clone().lerp(A, 0.5);
    const K = mid.addScaledVector(
      V(-d.y, d.x, 0).normalize(),
      Math.sqrt(Math.max(0.0008, 0.9942 ** 2 - d.lengthSq() * 0.25)),
    );
    return { K, A, foot };
  }
  const a = leg(1),
    b = leg(-1),
    p = {
      H,
      D,
      K: a.K,
      A: a.A,
      Kneg: b.K,
      Aneg: b.A,
      head,
      headDir,
      headAngle: -nod - 0.01,
      footAngle: a.foot,
      footAngleNeg: b.foot,
    };
  let far;
  function arm(d, s) {
    let target = H.clone().add(V(0.788, 0.294, s * 0.375)),
      pole = V(-0.43, -0.92, s * 0.57);
    if (!good) {
      const rubX = 0.036 * sin(t * 17),
        rubY = 0.055 * cos(t * 17);
      if (s > 0) {
        target.lerp(H.clone().add(V(-0.292, 0.075, 0.502)), 1 - weary);
        target.lerp(
          head.clone().add(V(0.314 + rubX, -0.117 + rubY, 0.257)),
          rub,
        );
        target.lerp(head.clone().add(V(0.403, -0.112, 0.178)), hold);
        pole.lerp(V(0.32, -1, 0.4), Math.max(rub, hold));
      } else target.lerp(H.clone().add(V(-0.29, 0.018, -0.533)), 1 - weary);
    }
    let [elbow, hand] = aim42(d, target, pole);
    if (good) {
      let h = stretch,
        phi = 0.221 + 2.409 * h;
      const u = V(
        -0.053 + 0.289 * sin(h * pi),
        -cos(phi),
        s * sin(phi),
      ).normalize();
      const f = V(
        0.221 + 0.457 * sin(pi * h),
        -cos(0.03 + 2.96 * h),
        s * (0.073 + 0.752 * sin(pi * h)),
      ).normalize();
      const swing = -0.21 - 0.84 * s * kick;
      u.lerp(V(sin(swing), -cos(swing), s * 0.227).normalize(), run);
      f.lerp(
        V(sin(swing + 1.58), -cos(swing + 1.58), -0.162 * s).normalize(),
        run,
      );
      u.lerp(V(-0.315, -0.902, s * 0.344).normalize(), finish);
      f.lerp(V(0.355, -0.786, -0.377 * s).normalize(), finish);
      const q = rise;
      const lower = hand.sub(elbow).normalize().lerp(f, q).setLength(0.715);
      elbow.sub(d).normalize().lerp(u, q).setLength(0.755).add(d);
      hand = elbow.clone().add(lower);
    }
    let now = { elbow, hand, d };
    if (s < 0) far = now;
    return now;
  }
  p.arm = arm;
  p.palm = (w, s, el) => {
    if (s === 1) back52(p, far);
    const q = id42().setFromUnitVectors(Y42, w.clone().sub(el).normalize());
    if (!good)
      q.slerp(
        id42().setFromUnitVectors(Y42, V(0.972, -0.18, -s * 0.082).normalize()),
        0.87 * weary,
      );
    if (s > 0 && !good) {
      q.slerp(
        id42().setFromUnitVectors(Y42, V(0.05, 0.81, -0.58).normalize()),
        rub,
      );
      q.slerp(
        id42().setFromUnitVectors(Y42, V(-0.09, 0.795, -0.598).normalize()),
        hold,
      );
    }
    setGrip42(
      w,
      q,
      s,
      good
        ? 0.288 + 0.671 * run - 0.207 * stretch + 0.337 * finish
        : 0.325 + 0.679 * rub * (s > 0 ? 1 : 0) - 0.18 * hold,
      false,
    );
  };
  body(false, 0, 2, t, p.arm, p);
  for (let i = j; i < pool.length; i++) pool[i].visible = false;
  const span = 5.93,
    aim = V(0, 2.535, 0),
    yaw = 0.806;
  C.position.copy(aim).add(V(sin(yaw), 0.057, cos(yaw)).multiplyScalar(14));
  C.zoom = 6 / span;
  C.updateProjectionMatrix();
  C.lookAt(aim);
  C.updateMatrixWorld();
  R.render(S, C);
  const unit = 149 * scale,
    N = unit * span,
    ax = V(0, 0, 0).project(C);
  const dx = x - N * (0.5 + ax.x * 0.5),
    dy = y - N * (0.5 - ax.y * 0.5);
  for (let sign of [-1, 1]) {
    const foot = V(0.209, 0, sign * 0.348).project(C),
      cx = dx + N * (0.5 + foot.x * 0.5),
      cy = dy + N * (0.5 - foot.y * 0.5);
    c.save();
    c.translate(cx, cy);
    c.scale(1, 0.198);
    c.globalAlpha *= 0.93 - 0.77 * Math.max(0, kick * sign);
    const shadow = c.createRadialGradient(0, 0, 0, 0, 0, 79);
    shadow.addColorStop(0, "#040710");
    shadow.addColorStop(0.46, "#080815ac");
    shadow.addColorStop(1, "#00000000");
    c.fillStyle = shadow;
    c.fillRect(-80, -80, 160, 160);
    c.restore();
  }
  c.drawImage(R.domElement, dx, dy, N, N);
  token52 = "";
}
