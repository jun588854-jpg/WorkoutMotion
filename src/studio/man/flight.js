// Six beats of transformation followed by a continuous six-beat launch.
function opening4(b) {
  const t = b * B,
    up = e(b, 2.65, 3.51),
    bright = e(b, 2.53, 3.52),
    q = e(b, 3.94, 4.97);
  const office = b < 3.51,
    drop = e(b, -0.16, 1.15),
    prep = e(b, 2.19, 2.96),
    exit = e(b, 2.5, 3.3);
  const rear = e(b, 6.05, 6.64) * (1 - e(b, 6.64, 7.25)),
    fly = e(b, 6.51, 7.91);
  const leave = cl((b - 8.87) / 2.22),
    dolly = leave * leave,
    wind = fly * (1 + 3 * dolly);
  const x =
    524 +
    16 * drop * (1 - up) -
    97 * up +
    130 * fly -
    45 * fly * (b - 8) -
    740 * dolly;
  const y =
    786 +
    112 * up +
    34 * rear -
    46 * fly +
    28 * fly * sin(b * 2.07) -
    340 * dolly;
  const size =
    1.147 +
    (0.307 + 0.045 * drop) * (1 - up) +
    0.012 * sin(b * 1.57) +
    0.08 * rear -
    0.184 * fly +
    1.62 * dolly;
  const roll = -fly * (1.16 + 0.08 * e(b, 8, 9.28) - 0.11 * leave);
  const warm = e(b, 3.64, 4.39);
  // Distant banks of towers moving at two depths.
  wash("#39536c", "#101929", X, 917);
  fade(bright, () => wash("#6faabe", "#163249", X, 883));
  fade(warm, () => wash("#e1a04e", "#473129", 480, 998));
  glow(511, 1048, 770, 431, "#ffc46563", warm);
  const flow = 95 * pow(max(0, b - 6.83), 1.58) + 420 * dolly;
  for (let k = 0; k < 2; k++) {
    const stride = k ? 124 : 78;
    for (let i = 0; i < 20; i++) {
      let key = 156 * k + i,
        r = rand(key + 48),
        l = ((stride * i + flow * (k ? 0.8 : 0.35)) % (stride * 20)) - stride;
      let base =
        1156 +
        63 * k -
        (k ? 226 : 285) * r +
        48 * cos(key) +
        70 * fly +
        flow * 0.081;
      let width = stride * (0.58 + 0.4 * rand(key + 241));
      R(l, base, width, 720, k ? "#0b1423" : "#1320337a");
      R(l + 4, base - 11, width * 0.43, 13, k ? "#0c1624" : "#1c243084");
      if (i % 4 === 3)
        P([l + 17, base, l + 17, base - 56], null, "#152338bb", 3);
      for (let j = 0; j < 10; j++)
        for (let h = 0; h < 3; h++)
          if (rand(i + 53 * h + 8 * j) < 0.51)
            R(
              l + 9 + width * h * 0.265,
              base + 11 + j * 21,
              width * 0.139,
              3,
              warm ? "#ffcd8665" : "#8dccfd44",
            );
    }
  }
  let ground = 1287 + max(0, b - 6.64) * 204;
  if (ground < 1920) {
    R(
      0,
      ground - 58,
      1080,
      1410,
      V(ground - 59, ground + 136, "#101c2a", "#20252d", "#030910"),
    );
    P(
      [0, ground - 58, 1080, ground - 58],
      null,
      warm ? "#ffb34e6b" : "#addaff4d",
      3,
    );
    glow(447, ground, 515, 70, "#a9dfff41", up * (1 - fly));
    glow(447, ground, 490, 74, "#ffcc723c", q * (1 - fly));
    O(443, ground + 3, 233, 23, "#0007");
    for (let j = 0; j < 3; j++)
      O(
        470,
        ground + 6,
        275 + j * 88,
        25 + j * 12,
        null,
        warm ? "#efaa4e5b" : "#abdaff45",
        1.65,
      );
  }
  // Continuous halo accelerates exactly as the shoulders lift and the cape unfurls.
  let lum = bright * (1 - fly);
  fade(lum, () => {
    const cx = 475,
      cy = 868;
    glow(cx, cy, 423, 524, warm ? "#ffb146d8" : "#9de5ffff", 0.7);
    for (let j = 0; j < 39; j++) {
      let a = (j * tau) / 39 + 0.055 * t,
        p = rand(j + 205),
        l = 181 + 538 * p;
      G(cx, cy, a, 1, () =>
        P(
          [100, -1, l, 5 + p * 13, l, -3 - p * 20],
          lin(100, 0, l, 0, warm ? "#ffd69e26" : "#a7eaff20", "#ffffff00"),
        ),
      );
    }
    for (let j = 0; j < 2; j++) {
      let f = cl((b - (j === 0 ? 2.82 : 3.8)) / 1.6),
        r = 70 + 620 * (1 - (1 - f) ** 2);
      fade(1 - f, () => {
        ring(cx, cy, r, 0, tau, j ? "#fff2ba" : "#bbf4ff", 6 - 4 * f);
        ring(cx, cy, r * 0.97, 0, tau, "#fff6cd85", 1.8);
      });
    }
    ring(cx, cy, 322, -3.8, 1.02, warm ? "#ffdb8159" : "#c1efff5c", 2);
    ring(cx, cy, 342, -3.59, 0.6, warm ? "#ffd98667" : "#d2faff71", 1.8);
  });
  motes(
    t + (0.2 * flow) / 70,
    117,
    warm ? "#ffcc7a" : "#a8dfff",
    0.5 + 0.45 * bright,
  );
  fade(fly, () => {
    glow(x - 47, y, 581, 274, "#ffde9288");
    for (let i = 0; i < 86; i++) {
      const u =
        ((rand(i + 739) * 1620 + flow * (1 + rand(i + 146) * 1.72)) % 1620) -
        352;
      const v = 332 + rand(i + 294) * 904 + 0.24 * u,
        L = 42 + rand(i + 144) * 242 + 190 * dolly;
      P(
        [u, v, u + L, v + L * 0.24],
        null,
        lin(
          u,
          v,
          u + L,
          v + L * 0.24,
          i % 2 ? "#ffeb9f85" : "#ffe8a13a",
          "#ffd88700",
        ),
        0.9 + rand(i) * 2.9,
      );
    }
  });
  // Camera tracks the centre of the torso. The bones articulate in 3D during bank.
  G(x, y, roll, size, () =>
    hero(c, 0, 340, 1, "champ", t, up, {
      angle:
        2.604 +
        0.067 * drop * (1 - up) -
        0.724 * up +
        0.164 * q +
        0.72 * fly -
        0.19 * leave,
      tilt: 0.03 - 0.1 * up - 0.068 * fly,
      champion: q,
      flight: fly,
      squat: rear,
      office,
      drop,
      prep,
      exit,
    }),
  );
  fade((1 - e(b, 3.84, 4.11)) * (1 - e(b, 2.24, 2.61) + e(b, 2.87, 3.3)), () =>
    cell4(
      b < 2.7 ? 325 : 716,
      b < 2.7 ? 738 : 680,
      0.15 + 0.85 * e(b, 2.62, 3.52),
      0.811 + 0.124 * up,
      b < 3.02,
    ),
  );
  fade(e(b, 0.18, 0.46) * (1 - e(b, 2.18, 2.52)), () =>
    G(359, 583 - 10 * drop, 0, 0.78 + 0.22 * pop((b - 0.18) / 0.49), () => {
      c.shadowColor = "#05080a77";
      c.shadowBlur = 27;
      c.shadowOffsetY = 8;
      R(-109, -65, 220, 130, "#fffaf1", 48);
      c.shadowColor = "transparent";
      c.shadowOffsetY = 0;
      c.shadowBlur = 0;
      D("M70 20 Q97 54 155 39 Q133 76 52 59Z", "#fffaf1");
      type("累…", 0, 0, 73, "#13202b", 674, "Hans", 177, 0, "center", 0.035);
    }),
  );
  for (let j of [3, 4, 7.2]) {
    const f = 1 - e(abs(b - j), 0, 0.46);
    fade(f, () =>
      glow(
        456,
        j > 7 ? 1133 : 851,
        556,
        541,
        j === 3 ? "#dff9ff64" : "#ffe7ae72",
      ),
    );
  }
  if (q > 0.001 && fly < 1)
    fade(q * (1 - fly), () => {
      const u = cl((b - 4.24) / 1.39);
      glow(425, 1280, 457, 77, "#ffd87330");
      const px = 326 + u * 168;
      glow(px, 701, 64, 64, "#ffd36d47", sin(PI * u));
    });
}
// The close silk runs at the leading edge of the camera and clears into the meal.
function fabric4(b) {
  const g = cl((b - 10.345) / 1.65);
  if (g <= 0 || g >= 1) return;
  let leading = 1300 - 3310 * g,
    trailing = leading + 1760;
  const point = (u, v) => {
    let h = v / 1920,
      warp =
        340 * (0.46 - h) +
        65 * sin(h * 6.1 + u * 1.84 + g * 5) +
        28 * sin(h * 10.4 + g * 3.5 - u * 6);
    return (
      ler(leading, trailing, u) + warp + 53 * sin(u * 7.3 - g * 6.48 + h * 3)
    );
  };
  const cs = [
    "#602108",
    "#8f2d06",
    "#ec6f19",
    "#ffc162",
    "#de5e10",
    "#6f1f04",
    "#4f1204",
    "#ae3907",
    "#ee6b13",
    "#ff972c",
    "#d54b0a",
    "#6b1a05",
    "#4b1204",
    "#ae3805",
    "#ea6914",
    "#fa9130",
    "#7b2306",
    "#4c1002",
  ];
  let n = 480;
  for (let j = 0; j < n; j++) {
    const y = (H * j) / n,
      h = H / n + 1,
      u = point(0, y),
      w = point(1, y) - u;
    const l = lin(u, y, u + w, y);
    for (let k = 0; k < cs.length; k++) {
      let a = k / (cs.length - 1);
      l.addColorStop(
        cl(
          a +
            sin(a * PI) *
              (0.035 * sin(5 * a + y / 280 - g * 7) +
                0.04 * cos(y / 430 + a * 6 + g * 8)),
        ),
        cs[k],
      );
    }
    R(u - 1, y, w + 2, h, l);
  }
  for (let u of [0.002, 0.011, 0.978, 0.988, 0.998]) {
    let pts = [];
    for (let i = -1; i <= 174; i++) {
      let yy = (i * H) / 173;
      pts.push(point(u, yy), yy);
    }
    P(
      pts,
      null,
      V(0, H, "#bd5c18", "#ffe599", "#e89229", "#ffe496", "#a5420c"),
      u === 0.002 || u === 0.998 ? 12 : 3.5,
    );
  }
}
