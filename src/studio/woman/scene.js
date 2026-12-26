let current51;
function atlasScene(kind, p, o = {}) {
  const { x, y, angle, scale, span, tilt, center } = o;
  selectMale("kinetic");
  muscleStyle = o.hot > 0 ? "xray" : "off";
  xrayOpacity = o.hot || 0;
  time = o.t;
  hideEquipment = true;
  current51 = o;
  const pose = atlasPose(kind, p, o);
  body(false, p, 1, time, pose.arm, pose);
  hideEquipment = false;
  stage51(pose, kind, o);
  const { H, D, K, A, at } = pose;
  const feet = V(0, 0, 0);
  const head = D.clone().addScaledVector(pose.headDir, 0.565);
  const mp = {
    sole: feet,
    chair: V(-0.937, 0.983, 0),
    foot: V(0.114, 0.02, 0.349),
    heel: V(-0.079, 0.051, 0.343),
    H,
    D,
    K,
    A,
    head,
    glute: H.clone().add(V(-0.15, -0.029, 0.393)),
    quad: H.clone()
      .lerp(K, 0.54)
      .add(V(0.036, 0.108, 0.434)),
    knee: K.clone().setZ(0.368),
    ankle: A.clone().setZ(0.342),
    hand: pose.hands[1],
  };
  if (kind === "office" && o.reach > 0)
    mp.hand = mp.hand
      .clone()
      .lerp(at(0.473 + 0.009 * o.pinch, 0.233, 0.165), o.reach);
  mp.waist = at(0.46, 0.174, 0.249);
  mp.shoulder = D.clone().setZ(0.419);
  mp.sh2 = D.clone().setZ(-0.419);
  for (let i = j; i < pool.length; i++) pool[i].visible = false;
  const aim = typeof center === "string" ? mp[center].clone() : V(...center);
  C.position.copy(aim).add(V(sin(angle) * 14, 14 * tilt, cos(angle) * 14));
  C.zoom = 6 / span;
  C.updateProjectionMatrix();
  C.lookAt(aim);
  C.updateMatrixWorld();
  const size = span * scale;
  R.render(S, C);
  c.drawImage(R.domElement, x - size / 2, y - size / 2, size, size);
  const project = (v) => {
    const pt = v.clone().project(C);
    return [x + pt.x * size * 0.5, y - pt.y * size * 0.5];
  };
  const anchors = Object.fromEntries(
    Object.entries(mp).map(([key, v]) => [key, project(v)]),
  );
  return { anchors };
}
