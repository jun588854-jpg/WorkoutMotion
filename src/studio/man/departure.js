// Match the desk at the cut, then follow the torso as it clears the skyline.
function afterWork8(b) {
  const flash = 1 - e(abs(b - 6.94), 0, 0.43);

  const t = b * B,
    cape = e(b, 6.95, 8.1),
    ready = e(b, 8.05, 8.78) * (1 - e(b, 8.78, 9.34)),
    fly = e(b, 8.77, 10.3),
    take = e(b, 8.79, 10.24),
    gone = pow(cl((b - 12.12) / 2.36), 2),
    x = 447 + 59 * fly + 1181 * gone + 12 * sin(b * 1.96) * fly,
    y = 900 + 46 * ready - 86 * take - 365 * gone + 12 * fly * sin(2 * b),
    roll = (1.15 + 0.036 * cos(t * 4)) * fly,
    speed = cl((b - 8.8) / 2.5),
    flow = 90 * (b - 6.94) + 0.57 * pow(max(b - 8.53, 0), 2) * 150;
  wash("#354e74", "#091423", 471, 852);
  glow(415, 977, 723, 667, "#e697496a", 0.46 + 0.54 * cape);
  // Evening windows from the office continue into the rooftop shot.
  let baseY = 1116 + 138 * fly + 220 * gone;
  fade(0.84, () => {
    for (let i = 0; i < 105; i++) {
      let px = 1080 - ((rand(i + 385) * 1180 + flow * 0.042) % 1180),
        py = 304 + rand(i + 917) * 733;
      O(px, py, 1.34, 1.34, rand(i + 248) > 0.54 ? "#c6e5ff75" : "#fff4cc94");
    }
  });
  for (let k = 0; k < 3; k++) {
    const w = 68 + 44 * k;
    for (let j = 0; j < 24; j++) {
      let i = j + k * 38,
        cx = w * 24 - ((j * w + flow * (0.25 + 0.38 * k)) % (w * 24)) - w,
        top = baseY + 133 * k - 302 * rand(i + 7.24) + 20 * sin(2 * i);
      if (cx > 1090 || cx < -w) continue;
      let wide = w * (0.57 + 0.403 * rand(i + 17));
      R(
        cx,
        top,
        wide,
        1083,
        V(top, top + 619, ["#1c3049", "#142236", "#0c1729"][k], "#040916"),
      );
      R(cx, top, wide, 2, "#9bd9ea55");
      if (i % 3 === 0) {
        R(cx + 6, top - 11, wide - 14, 11, "#172238");
        R(cx + 12, top - 60, 2, 49, "#122032");
        O(cx + 13, top - 61, 2.2, 2.2, "#ff9a5b");
      }
      for (let u = 0; u < 11; u++)
        for (let v = 0; v < 4; v++)
          if (rand(i * 138.9 + v * 48 + u * 0.66) > 0.5)
            R(
              cx + 6 + v * (wide - 8) * 0.25,
              top + u * 20 + 10,
              wide * 0.119,
              4,
              k === 0 ? "#ffdd9a68" : i % 4 ? "#96d9ff56" : "#ffc37c8a",
            );
    }
  }
  const ground = 1285 + 507 * take;
  R(
    0,
    ground - 52,
    1080,
    480,
    V(ground - 60, ground + 161, "#263345", "#07111f", "#040a11"),
  );
  R(0, ground - 52, 1080, 2, "#ffa74b79");
  fade(1 - take, () => {
    O(451, ground, 243, 24, "#02060bd9");
    glow(469, ground, 421, 68, "#ffa44473", cape);
    for (let k = 0; k < 3; k++)
      O(453, ground + 4, 281 + 66 * k, 30 + 9 * k, null, "#ffbd6574", 1.35);
  });
  // The bronze arc echoes the opening, driven by the shoulder movement.
  fade((0.48 + 0.52 * cape) * (1 - fly), () => {
    glow(446, 855, 502, 572, "#ff9a32aa");
    for (let k = 0; k < 3; k++) {
      let r = 256 + 35 * k + 74 * cape,
        a = b * 0.61 + k * 1.4;
      ring(451, 866, r, a, a + 4.45, "#ffb75581", 1.85);
      ring(451, 866, r - 7, a + 0.03, a + 0.79, "#ffe39f7d", 3.4);
    }
  });
  fade(fly * (1 - gone * 0.8), () => {
    glow(x - 80, y, 559, 275, "#ffc06368");
    for (let j = 0; j < 79; j++) {
      let h = rand(j * 17 + 982),
        xx = 1610 - ((rand(j + 789) * 2013 + flow * (1 + 1.55 * h)) % 2013),
        yy = 697 + rand(j + 234) * 800 - xx * 0.33,
        L = 47 + h * 162 + 130 * gone;
      P(
        [xx - L, yy + L * 0.33, xx, yy],
        null,
        lin(
          xx - L,
          yy + L * 0.33,
          xx,
          yy,
          "#ffca6700",
          j % 3 ? "#ffdfa68a" : "#b8ebff81",
        ),
        0.82 + 2.46 * h,
      );
    }
  });
  const flashout = 1 - e(abs(b - 9.1), 0, 0.67);
  fade(flashout, () => {
    glow(382, 1170, 661, 592, "#ffdb9394");
    for (let i = 0; i < 12; i++) {
      let a = rand(i * 5 + 29) * PI,
        l = rand(i + 8) * 429 + 386;
      P(
        [450, 1232, 450 + l * cos(a), 1232 - l * sin(a)],
        null,
        lin(
          450,
          1232,
          450 + l * cos(a),
          1232 - l * sin(a),
          "#ffcf7caa",
          "#ffdb7800",
        ),
        2.6,
      );
    }
  });
  const z =
    1.137 +
    0.11 * (1 - e(b, 6.94, 7.79)) -
    0.145 * fly +
    0.034 * sin(4 * t) * fly;
  G(x, y, roll, z, () =>
    hero(c, 0, 340, 1, "champ", t, 1, {
      depart: true,
      roll8: roll,
      champion: cape,
      angle: 0.73 + 0.18 * e(b, 6.93, 8.21) - 0.63 * fly,
      tilt: -0.068 - 0.067 * fly,
      flight: fly,
      squat: ready,
      office: false,
    }),
  );
  fade(flash, () => glow(524, 920, 948, 835, "#ffdb91b0"));
  motes(t + flow * 0.021, 66, "#ffd08f", 0.6);
}
