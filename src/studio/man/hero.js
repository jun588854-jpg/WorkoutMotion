// Same kinetic geometry, skin shader, head and lighting as the album.
// Separate motion for the second half of the body, based on ep 49's rig.
const mirror52 = (v) => v.clone().setZ(-v.z),
  other52 = createContinuousBody(),
  masks52 = new WeakMap();
function half52(mesh, s) {
  const m = mesh.material;
  if (!masks52.has(m)) {
    const fs = m.fragmentShader.replace(
      "void main(){",
      "void main(){if(worldPoint.z" +
        (s > 0 ? "<-.006" : ">=.006") +
        ")discard;",
    );
    masks52.set(
      m,
      new T.ShaderMaterial({
        uniforms: m.uniforms,
        vertexShader: m.vertexShader,
        fragmentShader: fs,
      }),
    );
  }
  mesh.material = masks52.get(m);
}
function back52(p, far) {
  const { H, D, head } = p,
    K = p.Kneg || p.K,
    A = p.Aneg || p.A,
    front = pool[j - 1];
  other52(
    {
      H,
      D,
      K,
      A,
      b: H.clone().setZ(hipSpan()),
      k: mirror52(K.clone().add(V(0, 0, -0.287))),
      a: mirror52(A.clone().add(V(0, 0, -0.348))),
      d: mirror52(far.d),
      el: mirror52(far.elbow),
      hand: mirror52(far.hand),
      head,
    },
    p.Kneg ? 2 : 5,
  );
  half52(front, 1);
  half52(pool[j - 1], -1);
}
const noodle52 = shade42(".82,.624,.32", ".94,.92,.77"),
  handle52 = shade42(".42,.21,.09", ".68,.51,.4");
function host52(mode, t, m, o) {
  const down = o.slump || 0,
    push = mode === "push",
    eat = mode === "eat",
    sit = mode === "sit" || eat || push,
    bed = mode === "sleep",
    face = mode === "face";
  const power52 =
    mode === "champ" ? Math.max(0, Math.min(1, o.champion || 0)) : 0;
  const fly = mode === "champ" ? o.flight || 0 : 0,
    gather = mode === "champ" ? o.squat || 0 : 0;
  const stretch52 = Math.max(0, Math.min(1, o.stretch || 0));
  const bite = (t % 2.3) / 2.3,
    q = eat
      ? ease((bite - 0.03) / 0.43) * (1 - ease((bite - 0.615) / 0.332))
      : 0;
  const b = 0.011 * sin(t * 2.87),
    rise = 1 - m,
    lean = push
      ? 0.16
      : eat
        ? 0.22 + 0.134 * q + 0.21 * down
        : sit
          ? 0.163 + 0.315 * down + 0.064 * rise
          : bed
            ? 0.12
            : 0.022 +
              0.265 * rise +
              b -
              0.086 * stretch52 -
              0.071 * power52 +
              0.178 * fly +
              0.22 * gather +
              (mode === "champ" ? 0.185 * rise : 0);
  const nod = push
    ? 0.34
    : eat
      ? 0.57 - 0.249 * q + 0.32 * down
      : sit
        ? 0.26 + 0.49 * down
        : bed
          ? 0.18
          : 0.024 +
            0.829 * rise -
            0.256 * stretch52 -
            0.191 * power52 -
            0.68 * fly +
            0.23 * gather;
  const H = V(0, sit ? 1.255 : 2.205, 0),
    D = H.clone().add(V(1.291 * sin(lean), 1.29 * cos(lean) + b, 0)),
    K = V(sit ? 0.989 : 0.028, 1.213, 0),
    A = V(sit ? 0.978 : 0, 0.21665, 0);
  if (power52 > 0) {
    K.z += 0.117 * power52;
    A.z += 0.235 * power52;
    K.y -= 0.015 * power52;
    H.y -= 0.025 * power52;
    D.y -= 0.025 * power52;
  }
  const Kfar = mirror52(K),
    Afar = mirror52(A);
  if (gather > 0 || fly > 0) {
    H.y -= 0.235 * gather;
    D.y -= 0.235 * gather;
    for (const sign of [-1, 1]) {
      const hipK = sign > 0 ? K : Kfar,
        ankle = sign > 0 ? A : Afar;
      const a = 0.48 * gather + fly * (sign > 0 ? 0.62 : 0.035),
        b = -0.48 * gather - fly * (sign > 0 ? 0.99 : 0.235);
      hipK.x = 0.028 + sin(a);
      hipK.y = H.y - 0.99 * cos(a);
      ankle.x = hipK.x - 0.028 + sin(b);
      ankle.y = hipK.y - 0.99835 * cos(b);
      hipK.z *= 1 - 0.6 * fly;
      ankle.z *= 1 - 0.78 * fly;
    }
  }
  const office = mode === "champ" && !!o.office;
  const drop = office ? o.drop : 0,
    prep = office ? o.prep : 0;
  let headTilt = nod;
  if (office) {
    const recline = (-0.245 - 0.205 * drop + 0.026 * sin(4 * t)) * (1 - prep);
    const flex = recline + 0.435 * prep * (1 - m) + 0.022 * m + b;
    headTilt =
      (-0.29 - 0.435 * drop + 0.061 * sin(6 * t)) * (1 - prep) +
      0.255 * prep * (1 - m) +
      0.024 * m;
    H.x = 0.104 * prep * (1 - m);
    H.y = 1.257 + 0.948 * m;
    A.x = 1.296 * (1 - prep) + 0.807 * prep * (1 - m);
    const v = A.clone().sub(H),
      d = v.length();
    K.copy(H)
      .lerp(A, 0.5)
      .addScaledVector(
        V(-v.y, v.x, 0).normalize(),
        Math.sqrt(Math.max(0.0007, 0.9942 ** 2 - (d / 2) ** 2)),
      );
    D.copy(H).add(V(1.291 * sin(flex), 1.29 * cos(flex) + b, 0));
  }
  const headDir = V(
      sin(headTilt),
      cos(headTilt),
      bed ? 0.17 : 0.028 * sin(t * 1.2),
    ).normalize(),
    headAngle = -headTilt - 0.01;
  const head = D.clone().addScaledVector(headDir, 0.592);
  const mouth = head
    .clone()
    .add(V(0.259, -0.153, 0.025).applyAxisAngle(Z42, headAngle));
  const hands = {};
  let food;
  function arm(d, s) {
    let target,
      pole = V(-0.27, -1, s * 0.37);
    if (push && s < 0) {
      target = V(0.972, 2.098 - 0.34 * o.press, -1.41);
      pole = V(-0.22, -0.78, -0.59);
    } else if (eat && s === 1) {
      let middle = V(1.076, 1.955, 0.24).lerp(mouth, q);
      middle.x += 0.113 * sin(q * pi);
      middle.y += 0.145 * sin(q * pi);
      target = middle
        .clone()
        .add(V(-0.169 + 0.16 * q, 0.227 - 0.336 * q, 0.469));
      food = middle;
      pole = V(-0.52, -1, 0.63);
    } else if (sit) {
      const a = sin(t * 10.5 + s * 5) * 0.024;
      target = eat
        ? V(0.99, 1.64, -0.606)
        : push
          ? V(0.68, 1.6, 0.701)
          : V(
              0.977 + 0.25 * down + 0.041 * sin(t * 4 + s),
              1.641 + a * (1 - down),
              s * 0.414,
            );
    } else if (bed) {
      target = V(0.927, 3.235, s * 0.712);
      pole = V(0.26, -1, s * 0.31);
    } else {
      if (mode === "champ") {
        if (office) {
          const a = 0.173 + 0.12 * drop - 0.134 * prep - 0.25 * m;
          const elbow = d
            .clone()
            .add(V(a, -0.73, s * (0.177 + 0.044 * (1 - m))).setLength(0.755));
          const h = 0.093 + 0.158 * (1 - drop) + 0.245 * prep + 0.946 * m;
          const hand = elbow
            .clone()
            .add(V(cos(h), -sin(h), s * (0.031 - 0.065 * m)).setLength(0.715));
          return (hands[s] = { elbow, hand, d });
        }
        if (o.depart && s === 1) {
          const speed = o.flight || 0,
            swing = 0.038 * sin(t * 7.22);
          const elbow = d
            .clone()
            .add(
              V(
                0.032 + speed * 0.765 + swing,
                -0.716 + 0.313 * speed,
                0.29 + 0.044 * speed,
              ).setLength(0.755),
            );
          const hand = elbow
            .clone()
            .add(
              V(
                0.594 + 0.043 * speed,
                -0.344 + 0.41 * speed + 0.06 * sin(t * 5.5),
                0.082,
              ).setLength(0.715),
            );
          return (hands[s] = { elbow, hand, d });
        }
        if (fly > 0) {
          if (o.depart) {
            const f = ease(fly / 0.98),
              a = 0.053 + 2.985 * f;
            const elbow = d
              .clone()
              .add(
                V(0.04 + sin(a), -cos(a), -0.26 + 0.21 * f).setLength(0.755),
              );
            const hand = elbow
              .clone()
              .add(
                V(0.07 + sin(a + 0.45 * (1 - f)), -cos(a), -0.03).setLength(
                  0.715,
                ),
              );
            return (hands[s] = { elbow, hand, d });
          }
          const nearside = s === -1,
            phi = nearside ? -0.42 + 3.41 * fly : -0.42 + 0.93 * fly;
          const psi = nearside ? 0.858 + 2.38 * fly : 0.858 + 1.44 * fly;
          const elbow = d
            .clone()
            .add(
              V(
                sin(phi),
                -cos(phi),
                s * (1.302 * (1 - fly) + 0.112 * fly),
              ).setLength(0.755),
            );
          const hand = elbow
            .clone()
            .add(
              V(
                sin(psi),
                -cos(psi),
                -s * (0.817 * (1 - fly) + 0.135 * fly),
              ).setLength(0.715),
            );
          return (hands[s] = { elbow, hand, d });
        }
        const elbow = d
          .clone()
          .add(
            V(
              0.19 * rise - 0.08 - 0.18 * power52,
              -0.729 + 0.265 * power52,
              s * (0.15 + 0.46 * power52),
            ).setLength(0.755),
          );
        const hand = elbow
          .clone()
          .add(
            V(
              0.22 + 0.15 * power52,
              -0.71 + 0.39 * power52,
              -s * (0.009 + 0.4 * power52),
            ).setLength(0.715),
          );
        return (hands[s] = { elbow, hand, d });
      }
      if (mode === "awake") {
        const h = stretch52,
          raise = 0.22 + 2.39 * h;
        const elbow = d
          .clone()
          .add(
            V(
              -0.08 + 0.41 * rise + 0.93 * sin(pi * h),
              -cos(raise),
              s * sin(raise),
            ).setLength(0.755),
          );
        const wristArc = 0.03 + 2.83 * h + 0.82 * sin(pi * h);
        const hand = elbow
          .clone()
          .add(
            V(
              0.19 + 0.24 * rise + 1.26 * sin(pi * h),
              -cos(wristArc),
              s * sin(wristArc),
            ).setLength(0.715),
          );
        return (hands[s] = { elbow, hand, d });
      }
      const elbow = d
        .clone()
        .add(
          V(-0.093 + 0.4 * rise, -0.721, s * (0.168 + 0.054 * m)).setLength(
            0.755,
          ),
        );
      const hand = elbow
        .clone()
        .add(V(0.13 + 0.14 * m, -0.713, -s * 0.006).setLength(0.715));
      return (hands[s] = { elbow, hand, d });
    }
    let [elbow, hand] = aim42(d, target, pole);
    return (hands[s] = { elbow, hand, d });
  }
  function palm(hand, s, el) {
    if (push && s < 0) {
      const Q = id42()
        .setFromAxisAngle(Z42, -2.82)
        .multiply(id42().setFromAxisAngle(Y42, 1.4));
      setGrip42(hand, Q, s, 0.23, false);
      return;
    }
    if (eat && s > 0) {
      const Q = id42().setFromUnitVectors(Y42, V(0.35, 0.09, -1).normalize());
      setGrip42(hand, Q, s, 0.92, false);
      let mid = hand.clone().add(V(0.06, 0.07, -0.142));
      for (const k of [-1, 1]) {
        const a = food.clone().add(V(k * 0.015, 0, 0.002)),
          b = a
            .clone()
            .lerp(mid, 1.75)
            .add(V(k * 0.046, 0.064, 0));
        pipe42(a, b, 0.014, handle52);
        pipe42(
          a.clone().lerp(b, 0.893),
          a.clone().lerp(b, 0.943),
          0.015,
          colors42[1],
        );
      }
      if (bite < 0.604 && q > 0.01) {
        for (let k = -1; k <= 1; k++) {
          let start = food.clone().add(V(0.011 * k, 0.008, 0.013 * k));
          for (let l = 1; l <= 8; l++) {
            let end = food
              .clone()
              .add(
                V(
                  0.014 * k + 0.018 * sin(t * 9 + l * 0.86 + k),
                  -0.044 * l * (1.11 - 0.714 * q),
                  0.024 * k + 0.018 * cos(k + l * 0.73),
                ),
              );
            pipe42(start, end, 0.013, noodle52);
            start = end;
          }
        }
      }
      return;
    }
    if (mode === "champ") {
      const f = hand.clone().sub(el).normalize(),
        q = id42().setFromUnitVectors(Y42, f);
      if (office)
        q.premultiply(id42().setFromAxisAngle(Z42, -0.76 * (1 - prep)));
      setGrip42(hand, q, s, o.depart ? 1 : 0.32 + 0.68 * power52, false);
      if (o.depart && s === 1) liftBag8(hand, f, o, t);
      if (power52 > 0.02) {
        const a = hand.clone().addScaledVector(f, -0.069);
        pipe42(
          a,
          a.clone().addScaledVector(f, 0.086 * power52),
          0.114,
          champGold,
        );
        pipe42(
          a.clone().addScaledVector(f, -0.054),
          a.clone().addScaledVector(f, -0.034),
          0.117,
          champGold,
        );
      }
      return;
    }
    if (mode === "awake") {
      const q = id42().setFromUnitVectors(
        Y42,
        hand.clone().sub(el).normalize(),
      );
      setGrip42(hand, q, s, 0.39 - 0.34 * stretch52, false);
      return;
    }
    if (sit || bed) {
      let Q = id42()
        .setFromAxisAngle(Z42, -1.71)
        .multiply(id42().setFromAxisAngle(Y42, s * 0.164));
      setGrip42(hand, Q, s, 0.198, false);
    } else restingHand(hand, s);
  }
  return {
    H,
    D,
    K,
    A,
    ...(power52 > 0
      ? { Kneg: Kfar, Aneg: Afar, footAngleNeg: -1.04 * fly }
      : {}),
    head,
    headAngle,
    headDir,
    arm,
    palm,
    footAngle: -0.92 * fly,
  };
}
const champGold = shade42(
  ".97,.58,.148",
  "1.,.92,.73",
  "k+=vec3(.45,.35,.26)*pow(max(n.y,.0),3.);",
);
const cape52 = new T.PlaneGeometry(1, 1, 66, 44);
const silk52 = new T.ShaderMaterial({
  side: T.DoubleSide,
  vertexShader: `
 varying vec2 q; varying vec3 n;
 void main(){q=uv;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `varying vec2 q; varying vec3 n;
 void main(){
 vec3 N=normalize(n); if(!gl_FrontFacing)N=-N;
 float diff=max(0.,dot(N,normalize(vec3(.3,.86,.49))));
 float a=.55*diff+.45*abs(N.x);
 vec3 base=mix(vec3(.34,.065,.016),vec3(.94,.338,.036),q.y*.54+.46*q.x);
 vec3 col=base*(.65+.99*diff)+vec3(.64,.44,.098)*a*a+vec3(.72,.41,.12)*pow(1.-abs(N.z),4.);
 if(min(q.x,1.-q.x)<.013||q.y<.012||abs(q.y-.039)<.004)col=vec3(1.,.74,.29)*(.68+diff*.6);
 gl_FragColor=vec4(col,1.);}`,
});
function mantle52(p, t, q, fly = 0) {
  const geom = cape52,
    attr = geom.attributes.position;
  for (let k = 0; k < attr.count; k++) {
    const w = geom.attributes.uv.getX(k) * 2 - 1,
      v = 1 - geom.attributes.uv.getY(k),
      l = v * q,
      h = 0.74 - 0.55 * w;
    const f =
      sin(w * 9.81 - 2.43 * l + 0.51 * sin(t * 5.2 - l * 5)) +
      sin(16 * w + 1.7 * l - 4 * t) * 0.35;
    const z = w * (0.48 + 0.87 * l) - 0.98 * l * l;
    const x =
      -0.16 -
      l * (1.22 - 0.51 * w) +
      (0.058 + 0.098 * l) * f +
      0.24 * l * l * sin(7 * l - 5 * t + w * 2.8);
    const y =
      0.035 -
      l * (2.37 + 0.69 * w) +
      0.17 * l * l * cos(t * 5 - 5 * l + w * 3.1) +
      0.058 * l * f;
    const flutter = sin(l * 9 - t * 9 + w * 2.4);
    const xf =
      -0.16 -
      l * (0.73 - 0.25 * w) +
      (0.07 + 0.157 * l) * f +
      0.3 * l * flutter;
    const yf = 0.035 - l * (3.38 + 0.26 * w) + 0.157 * l * flutter;
    const zf = w * (0.48 + 1.03 * l) - 0.33 * l * l + 0.19 * l * flutter;
    attr.setXYZ(
      k,
      p.D.x + x + (xf - x) * fly,
      p.D.y + y + (yf - y) * fly,
      z + (zf - z) * fly,
    );
  }
  attr.needsUpdate = true;
  geom.computeVertexNormals();
  geom.computeBoundingSphere();
  obj(geom, V(), 1, 1, 1).material = silk52;
  for (let sign of [-1, 1]) {
    let a = V(p.D.x + 0.146, p.D.y - 0.008, sign * 0.408);
    bead42(a, 0.072 * q, 0.057 * q, 0.068 * q, champGold);
  }
}
const raster52 = document.createElement("canvas"),
  pixels52 = R.domElement.width;
raster52.width = raster52.height = pixels52;
const brush52 = raster52.getContext("2d");
let token52 = "",
  last52;
function render52(ctx, x, y, scale, mode, t, m = 0, o = {}) {
  if (scale <= 0.001) return;
  if (mode === "bedside7") return renderBed7(ctx, x, y, scale, t, o.good);
  const oldToken = [mode, t, m, o.press].join("/");
  if (o.armOnly && token52 === oldToken) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x + 134 * scale, y - 326 * scale, 184 * scale, 243 * scale);
    ctx.clip();
    ctx.drawImage(raster52, ...last52);
    ctx.restore();
    return;
  }
  selectMale("kinetic");
  window.audit = [];
  time = t;
  hideEquipment = true;
  muscleStyle = "off";
  xrayOpacity = 0;
  j = 0;
  let run = mode === "run",
    lift = mode === "lift",
    push = mode === "push",
    eat = mode === "eat",
    sit = mode === "sit" || eat || push,
    sleep = mode === "sleep",
    face = mode === "face";
  let p =
    (run || lift) && typeof move52 === "function"
      ? move52(mode, t, m, o)
      : host52(mode, t, m, o);
  if ((run || lift) && !o.clean) {
    muscleStyle = "xray";
    xrayOpacity = lift ? 0.91 : 0.81;
  }
  let far,
    fun = p.arm,
    hand = p.palm,
    paired = sit || run || !!o.flight || !!o.depart;
  p.arm = (d, s) => {
    let a = fun(d, s);
    if (lift && !o.clean)
      a.band = { flex: 0.63 - 0.37 * cos((t * 2 * pi) / 1.65) };
    if (s === -1) far = { ...a, d };
    return a;
  };
  p.palm = (w, s, el) => {
    if (s === 1 && paired) back52(p, far);
    hand(w, s, el);
  };
  body(false, 0, run ? 2 : 5, t, p.arm, p);
  const chairStart5 = j;
  if (o.office && o.exit < 1) officeSeat5(t, o.drop, o.prep, o.exit);
  if (mode === "champ" && o.champion > 0.005)
    mantle52(p, t, o.champion, o.flight || 0);
  for (let i = j; i < pool.length; i++) pool[i].visible = false;
  let a =
    o.angle ??
    (run
      ? 0.137
      : lift
        ? 1.162
        : push
          ? 1.46
          : sleep
            ? 0.663
            : eat
              ? 1.18
              : sit
                ? 0.994
                : face
                  ? 0.75 + 1.1 * m
                  : 1.274 + 0.103 * sin(t * 0.77) + (o.turn || 0));
  let tilt = o.tilt ?? (sit ? 0.108 : run ? 0.039 : 0.034);
  let aim =
    sleep || face
      ? p.head.clone().add(V(0, face ? -0.193 : -0.746, 0))
      : V(sit ? 0.478 : 0, sit ? 1.791 : 2.296, 0);
  let span = sleep
    ? 2.99
    : face
      ? 2.15
      : sit
        ? 4.17
        : run
          ? 5.56
          : lift
            ? 5.51
            : mode === "awake"
              ? 6.48
              : mode === "champ"
                ? 7.27
                : 5.021;
  C.position.copy(aim).add(V(sin(a) * 14, tilt * 14, cos(a) * 14));
  C.zoom = 6 / span;
  C.updateProjectionMatrix();
  C.lookAt(aim);
  C.updateMatrixWorld();
  brush52.clearRect(0, 0, pixels52, pixels52);
  brush52.save();
  if (o.office && o.exit > 0 && o.exit < 1) {
    // Separate full-depth passes keep the arm/desk occlusion correct as the room clears.
    for (let k = chairStart5; k < j; k++) pool[k].visible = false;
    R.render(S, C);
    brush52.drawImage(R.domElement, 0, 0);
    for (let k = chairStart5; k < j; k++) pool[k].visible = true;
    brush52.globalAlpha = 1 - o.exit;
  }
  R.render(S, C);
  brush52.drawImage(R.domElement, 0, 0);
  brush52.restore();
  let unit = (sleep || face ? 246 : sit ? 144 : 148) * scale,
    N = unit * span;
  let ax = (sleep || face ? p.head : V(sit ? 0.478 : 0, 0, 0))
    .clone()
    .project(C);
  let dest = [x - N * (0.5 + ax.x * 0.5), y - N * (0.5 - ax.y * 0.5), N, N];
  if (run && o.onChest) {
    const heart = p.H.clone()
      .lerp(p.D, 0.795)
      .add(V(0.121, 0, 0.028))
      .project(C);
    o.onChest(x + (heart.x - ax.x) * N * 0.5, y - (heart.y - ax.y) * N * 0.5);
  }
  ctx.drawImage(raster52, ...dest);
  token52 = oldToken;
  last52 = dest;
}
