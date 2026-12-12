// Call after loading Three.js, rig, equipment and effects. All dimensions are scene units.
function equipment(
  kind,
  { angle = 1.04, tilt = 0.18, x = 540, y = 914, scale = 245 } = {},
) {
  selectMale("sport");
  j = 0;
  const center = kind === "bench" ? V(-1.5, 0.574, 0) : V(0, 0, 0);
  if (kind === "barbell") bar(center);
  else if (kind === "bench") bench();
  else if (kind === "plate")
    seg(V(0, 0, -0.0725), V(0, 0, 0.0725), 0.345, 0.345, 2, plate, 0);
  else throw Error("Unknown equipment: " + kind);
  pool.slice(j).forEach((o) => (o.visible = false));
  C.position.copy(center).add(V(14 * sin(angle), 14 * tilt, 14 * cos(angle)));
  C.lookAt(center);
  C.updateMatrixWorld();
  R.render(S, C);
  c.drawImage(R.domElement, x - scale * 3, y - scale * 3, scale * 6, scale * 6);
}
function relaxedArms(sh, s) {
  const elbow = sh
    .clone()
    .add(
      V(-0.052, -Math.sqrt(0.755 ** 2 - 0.052 ** 2 - 0.165 ** 2), s * 0.165),
    );
  const hand = elbow
    .clone()
    .add(V(0.14, -Math.sqrt(0.715 ** 2 - 0.14 ** 2 - 0.048 ** 2), s * 0.048));
  return { elbow, hand };
}
function actor({
  motion = "squat",
  phase = 0.85,
  angle = 0.91,
  equipmentVisible = true,
  character = "sport",
  style = character === "kinetic" ? "xray" : "fiber",
  opacityUnderSkin = 1,
  highlight = "glutes",
  x = 540,
  y = 960,
  scale = 214,
  tilt = 0.08,
  focus = 0,
  seconds = 0,
} = {}) {
  if (!["squat", "thrust", "stand"].includes(motion))
    throw Error("Unknown motion");
  const standing = motion === "stand";
  hideEquipment = standing || !equipmentVisible;
  selectMale(character);
  xrayOpacity = cl(opacityUnderSkin);
  muscleStyle = standing ? "off" : style;
  time = seconds;
  window.audit = [];
  return view(
    motion === "thrust",
    standing ? 0 : cl(phase),
    y,
    scale,
    angle,
    standing
      ? 5
      : ({ glutes: 0, both: 1, quads: 2, inner: 3, hamstrings: 4 }[highlight] ??
          0),
    focus,
    tilt,
    x,
    standing ? relaxedArms : null,
  );
}
function rings(p, x = 540, y = 960) {
  for (let i = 0; i < 4; i++) {
    let z = cl((p - 0.12 * i) / 1.4);
    c.strokeStyle = "rgba(255,185,85," + (1 - z) * 0.77 + ")";
    c.lineWidth = 4;
    c.beginPath();
    c.arc(x, y, 960 * z, 0, 2 * pi);
    c.stroke();
  }
}
// A snapshot of the most recently drawn object. Each copy has independent shader uniforms.
function snapshot() {
  const group = new T.Group(),
    materials = new Map();
  for (const item of pool.slice(0, j)) {
    const mesh = item.clone();
    if (item.geometry.userData.poseDependent)
      mesh.geometry = item.geometry.clone();
    if (!materials.has(item.material)) {
      const copy = item.material.clone();
      // Three copies the uniform array but shares its vectors. Poses retained
      // in a snapshot must not move when the next frame updates the renderer.
      for (const u of Object.values(copy.uniforms || {})) {
        if (Array.isArray(u.value) && u.value[0]?.isVector4) {
          u.value = u.value.map((v) => v.clone());
        }
      }
      materials.set(item.material, copy);
    }
    mesh.material = materials.get(item.material);
    group.add(mesh);
  }
  return group;
}
