// Exercise bag follows the archive rig wrist in 3D. The handles lag the arm's acceleration.
const bagNylon8 = shade42(
    ".052,.135,.198",
    ".45,.68,.83",
    "k+=.037*noise(floor(U*136.0));",
  ),
  bagTape8 = shade42(".027,.037,.060", ".31,.45,.54"),
  bagGold8 = shade42(".817,.482,.132", "1.,.79,.37"),
  bagPale8 = shade42(".79,.83,.85", ".96,.99,.99");
function liftBag8(w, fore, o, t) {
  const j0 = j,
    grip = w.clone().addScaledVector(fore, 0.159);
  const r = o.flight || 0;
  const angle =
    (o.roll8 || 0) -
    r * (0.21 + 0.07 * sin(t * 7.6)) +
    0.056 * sin(t * 8.21) * (1 - r);
  const swing = 0.025 * sin(t * 7.3);
  const q = id42()
    .setFromAxisAngle(Z42, angle)
    .multiply(id42().setFromAxisAngle(Y42, -0.19 - 0.14 * r + swing));
  const line = (a, b, r0, m) => pipe42(V(...a), V(...b), r0, m);
  cushion5(0, -0.529, 0, 1.198, 0.52, 0.544, 0.115, bagNylon8);
  cushion5(0, -0.756, 0, 1.186, 0.093, 0.526, 0.042, bagTape8);
  for (let dir of [-1, 1]) {
    for (let s of [-1, 1]) {
      const x = dir * 0.309,
        z = 0.272 * s;
      cushion5(x, -0.533, z, 0.079, 0.406, 0.027, 0.01, bagTape8);
      line(
        [x + dir * 0.029, -0.741, z + s * 0.013],
        [x + dir * 0.029, -0.337, z + s * 0.013],
        0.0057,
        bagGold8,
      );
      cushion5(x, -0.35, z + s * 0.012, 0.094, 0.065, 0.027, 0.011, bagGold8);
      let old = [x, -0.344, z];
      for (let h = 1; h <= 12; h++) {
        const k = h / 12,
          f = k * k * (3 - 2 * k);
        const a = [
          x * (1 - f) + dir * 0.097 * f,
          -0.34 + 0.346 * sin(k * pi * 0.5),
          z * (1 - f) + 0.008 * s * f,
        ];
        line(old, a, 0.0185, bagTape8);
        old = a;
      }
    }
  }
  line([-0.115, 0.004, 0], [0.115, 0.004, 0], 0.041, bagTape8);
  line([-0.492, -0.261, 0.006], [0.492, -0.261, 0.006], 0.009, bagGold8);
  cushion5(0.41, -0.252, 0.049, 0.048, 0.018, 0.119, 0.008, bagGold8);
  for (let k = -1; k <= 1; k++)
    line(
      [k * 0.059 - 0.023, -0.561, 0.274],
      [k * 0.059 + 0.027, -0.484, 0.274],
      0.011,
      bagPale8,
    );
  move42(j0, grip, q);
}
