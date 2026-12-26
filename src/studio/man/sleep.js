// Parallel bedrooms. Both windows share the same sky, sunrise and wake-up time.
function sleep7(seconds) {
  const t = bedclock8(seconds),
    wide = seconds >= 75 / 11;
  const blue = e(t, 0.67, 2.58) * (1 - e(t, 5.95, 7.58)),
    am = e(t, 5.92, 7.48);
  const sunup = e(t, 6.12, 8.12),
    warmth = 1 - blue,
    hi = blue > 0.55 ? "#92cfff" : "#ffdfac";
  function color(a, b, v = blue) {
    let n = parseInt(a, 16),
      m = parseInt(b, 16);
    return (
      "#" +
      [16, 8, 0]
        .map((s) =>
          round(ler((n >> s) & 255, (m >> s) & 255, v))
            .toString(16)
            .padStart(2, "0"),
        )
        .join("")
    );
  }
  const light = color("ffe3b0", "8eceff"),
    tint = color("ed9457", "519cdb");
  const sky1 = color(color("61759b", "67add6", am).slice(1), "040f2d"),
    sky2 = color(color("fda27e", "ffc38a", am).slice(1), "143364"),
    sky3 = color("ffe7ae", "7199c2");
  const d = e(t, 0, 1.75),
    sx = t < 5 ? 187 + 108 * d : 268 - 88 * sunup,
    sy = t < 5 ? 568 + 223 * d : 785 - 212 * sunup - 12 * e(t, 8, 14.54);
  const mx = 350 - 148 * e(t, 1.55, 6.45),
    my = 767 - 205 * e(t, 1.45, 2.9) + 213 * e(t, 5.44, 6.76);
  R(
    0,
    0,
    W,
    H,
    V(197, 1480, "#070c17", "#111b2a", "#151c2c", "#091322", "#050919"),
  );
  for (const good of [false, true]) {
    c.save();
    c.beginPath();
    c.rect(good ? 502 : 0, 0, good ? 578 : 502, H);
    c.clip();
    c.translate(good ? 481 : 0, 0);
    const sleep =
      (good ? e(t, 2.69, 3.62) : e(t, 5.61, 6.57)) *
      (1 - (good ? e(t, 7.41, 8.58) : e(t, 8.88, 10.38)));
    glow(250, 696, 588, 595, tint + "72");
    // Recessed casement and a backlit horizon.
    R(48, 444, 406, 464, "#0a1423", 8, light + "2f", 2);
    R(58, 454, 386, 444, V(454, 866, sky1, sky2, sky3));
    c.save();
    c.beginPath();
    c.rect(58, 454, 386, 444);
    c.clip();
    fade(blue, () => {
      for (let i = 0; i < 64; i++) {
        let x = 63 + 376 * rand(i),
          y = 458 + 213 * rand(i + 191),
          r = 0.5 + 1.16 * rand(i + 341);
        fade(0.69 + 0.28 * sin(3 * t + i), () => {
          O(x, y, r, r, "#e0f8ff");
          if (i % 10 === 0) star(x, y, r * 3.2, "#ceecff");
        });
      }
    });
    fade(warmth, () => {
      glow(sx, sy, 238, 223, "#ffb3369f");
      glow(sx, sy, 115, 115, "#fff2a7d8");
      O(sx, sy, 43, 43, V(sy - 43, sy + 43, "#fffeec", "#fff5a3"));
      for (let i = 0; i < 12; i++) {
        let x = ((rand(i + 941) * 465 + t * (4 + (i % 4))) % 548) - 12,
          y = 498 + rand(i + 43) * 190;
        glow(x, y, 80 + 68 * rand(i + 90), 2 + 7 * rand(i + 934), "#fff8dc77");
      }
    });
    fade(blue, () => {
      glow(mx, my, 133, 126, "#b8e7ff7f");
      glow(mx, my, 68, 68, "#b6ecffbf");
      c.save();
      c.translate(mx, my);
      c.rotate(0.42);
      D("M 3 -39 A 39 39 0 1 0 38 10 A 34 34 0 0 1 3 -39 Z", "#f2fcff");
      c.restore();
    });
    for (let k = 0; k < 3; k++) {
      let a = [50, 904];
      for (let i = 0; i <= 90; i++)
        a.push(
          50 + i * 4.5,
          689 +
            k * 37 +
            21 * sin(i * 0.09 + 4 * k) +
            9 * sin(i * 0.234 + 3 * k) +
            4 * rand(i + k * 43) +
            6 * sin(i * 0.43 + k),
        );
      P(
        a.concat([460, 905]),
        [
          color("d08471", "22466d"),
          color("956378", "18334f"),
          color("5e526a", "14263e"),
        ][k],
      );
    }
    for (let k = 0; k < 2; k++)
      for (let i = 0; i < 22; i++) {
        let n = i + k * 32,
          w = 13 + 22 * rand(n + 45),
          x = 51 + i * 20,
          y = 779 + 43 * k - 83 * rand(n + 98);
        let b = k ? color("292e42", "0b172c") : color("574963", "112339");
        R(x, y, w, 900 - y, b);
        R(x, y, 3, 900 - y, light + "19");
        if (i % 3 === 0) {
          R(x + w * 0.23, y - 7, w * 0.5, 7, b);
          R(x + w * 0.53, y - 19, 1.5, 19, b);
        }
        fade(0.12 + 0.87 * blue, () => {
          for (let j = 0; j < 8; j++)
            for (let l = 0; l < 3; l++)
              if (rand(n * 211 + 5 * j + l) > 0.69)
                R(
                  x + 5 + l * 7,
                  y + 7 + j * 10,
                  3.7,
                  4.6,
                  j % 3 === 1 ? "#ffe8ae" : "#ffb967",
                );
        });
      }
    R(58, 782, 386, 116, V(782, 898, "#0a112000", "#070e1c99"));
    c.restore();
    for (let x of [62, 422]) {
      R(x, 454, 9, 442, "#1a283b");
      R(x + 8, 454, 1.6, 442, light + "7b");
    }
    R(45, 883, 415, 14, V(883, 897, light + "9a", "#1d2739", "#111927"));
    // Folded drapes, lit on the inner edge.
    for (let side of [0, 1])
      G(
        side ? 507 : -8,
        430,
        0,
        side ? -1 : 1,
        () => {
          for (let i = 0; i < 6; i++) {
            let w = 126 - i * 17;
            D(
              "M " +
                (w - 32) +
                " 2 L " +
                w +
                " 2 Q " +
                (w - 5) +
                " 175 " +
                (w - 42) +
                " 335 L " +
                (w - 21) +
                " 632 L " +
                (w - 110) +
                " 632 Z",
              lin(
                w - 69,
                375,
                w,
                373,
                "#080f1e",
                "#1a2638",
                i === 0 ? color("99664f", "416385") : "#283649",
              ),
              i === 0 ? light + "80" : "#52627740",
              1.6,
            );
          }
        },
        1,
      );
    if (wide) {
      morningFloor8(good, seconds);
      c.restore();
      continue;
    }
    // Bedside ledge, headboard and pillow.
    R(
      0,
      910,
      152,
      230,
      V(910, 1061, "#4b3e40", "#121b29"),
      13,
      light + "45",
      2,
    );
    R(0, 945, 151, 9, light + "6e", 3);
    R(0, 957, 166, 121, "#111b2a", 7);
    R(
      12,
      947,
      133,
      12,
      lin(12, 947, 145, 947, "#151729", "#6b5144", "#261f28"),
      4,
    );
    R(
      18,
      983,
      625,
      213,
      V(983, 1196, "#28384a", "#162337", "#0a1526"),
      24,
      light + "48",
      2,
    );
    R(
      22,
      1074,
      599,
      121,
      V(1074, 1195, "#7f8b99", "#303f55", "#16202f"),
      30,
      light + "5e",
      2,
    );
    R(23, 1165, 590, 164, V(1165, 1329, "#132035", "#060e1c"), 8);
    G(124, 1064, -0.139, 1, () => {
      D(
        "M-92 -35 Q-84 -67 -29 -59 Q47 -56 103 -22 Q131 -6 113 22 Q119 34 87 29 Q22 27 -84 25 Q-103 26 -90 9 Q-95 -14 -92 -35Z",
        V(-58, 34, color("ffebd3", "b3d8f3"), "#768598", "#293a53"),
        light + "97",
        2,
      );
      D("M-92 -9 Q-65 -24 -28 -8 T110 6", null, "#ecf2ff4e", 1.4);
    });
    glow(245, 1055, 202, 59, "#060812b8");
    fade(0.23 * warmth, () =>
      P(
        [101, 467, 411, 467, 534, 1183, 235, 1183],
        V(467, 1183, "#ffebb900", "#ffcf88b9", "#fa9a2f00"),
      ),
    );
    nightActor7(c, 262, 1090, 1, seconds, good);
    // Coverlet follows the shoulders down and rises slightly with breathing.
    const lift = good ? e(t, 7.38, 8.56) : 0;
    let bx = 206 - 69 * sleep + 157 * lift,
      by =
        1027 -
        10 * sleep +
        2.1 * sin(t * 3.3) -
        78 * sin(lift * PI) +
        15 * lift;
    G(bx, by, 0, 1, () => {
      c.save();
      const edge = new Path2D(
        "M-5 20 Q-7 -4 17 -6 Q64 -22 101 -10 Q130 -22 201 -4 Q241 -11 283 -1 Q324 3 482 -7 L499 221 L-52 221 Q-50 128 -15 71 Z",
      );
      c.fillStyle = V(
        -16,
        195,
        color("bdafa6", "7d98b5"),
        "#45546a",
        "#1a2b43",
        "#122137",
        "#0d1728",
      );
      c.fill(edge);
      c.clip(edge);
      for (let i = 0; i < 8; i++) {
        let f = 5 + i * 64,
          a = i % 2 ? -0.2 : 0.4;
        G(f, 16, 0, 1, () =>
          D(
            "M-7 0 Q-6 65 -35 187 L17 187 Q 0 88 29 0 Z",
            lin(-21, 66, 18, 75, "#e0efff00", "#27334a83", "#f4f8ff12"),
          ),
        );
      }
      D("M-8 29 Q119 -8 210 20 T460 16", null, "#16273c8c", 4);
      D("M-8 31 Q119 -6 210 22 T460 18", null, "#dfedff61", 2);
      c.strokeStyle = light + "9a";
      c.lineWidth = 5;
      c.stroke(edge);
      c.restore();
    });
    c.save();
    c.globalCompositeOperation = "screen";
    glow(233, 839, 293, 288, light + "22");
    glow(368, 970, 212, 319, tint + "1b");
    c.restore();
    if (!good)
      fade(e(t, 7.4, 9.9), () =>
        R(
          0,
          800,
          521,
          431,
          V(800, 1231, "#12365a00", "#20396742", "#09132521"),
        ),
      );
    c.restore();
  }
  R(
    496,
    390,
    9,
    929,
    V(390, 1319, "#07111b00", "#06111d", "#020713", "#07111b00"),
  );
  R(500, 487, 1.4, 685, V(487, 1172, "#fff5df00", "#fff5df97", "#fff5df00"));
  if (!wide)
    R(0, 1110, W, 810, V(1110, 1393, "#050c1800", "#050c18cf", "#050b15"));
  else R(0, 1248, W, 672, V(1248, 1365, "#050c1800", "#050b15"));
  R(0, 0, W, 453, V(0, 453, "#030914", "#040b16", "#060d1900"));
  if (wide) return;
  const elapsed = when(seconds, [
    0,
    19 * 60,
    2.3,
    23 * 60,
    2.86,
    23 * 60,
    4.4,
    26 * 60,
    4.68,
    26 * 60,
    65 / 11,
    31 * 60,
    14.55,
    31 * 60,
  ]);
  const mins = round(elapsed / 5) * 5,
    h = String(floor(mins / 60) % 24).padStart(2, "0"),
    m = String(mins % 60).padStart(2, "0");
  const ringTime = t - 7.27,
    ringing = e(ringTime, -0.01, 0.04) * (1 - e(ringTime, 0.44, 1.14));
  const clr = color("ffe0ad", "b9edff");
  G(501, 1229, 0.045 * sin(ringTime * 49) * ringing, 1 + 0.07 * ringing, () => {
    glow(0, -3, 213, 73, clr + "29");
    num(h + ":" + m, 0, 0, 86, clr, 263);
    fade(ringing, () => {
      for (let s of [-1, 1])
        G(s * 122, 0, 0, s, () => {
          for (let i = 0; i < 3; i++)
            ring(0, 0, 25 + i * 15, -0.71, 0.71, "#ffcd72", 5);
        });
    });
  });
}

// Wider master after the alarm. Bed and shoe contacts share a fixed floor.
function morningFloor8(good, t) {
  const amber = good ? "#ffcc85" : "#c7dcff";
  R(-35, 905, 683, 310, V(905, 1215, "#2a2e3b", "#1d2638", "#0d1728"));
  for (let i = 0; i < 7; i++) R(i * 90, 905, 1.6, 228, "#8398ac21");
  R(0, 1118, 645, 9, "#080f1d");
  R(
    0,
    1127,
    646,
    352,
    V(1127, 1479, "#262738", "#383647", "#121928", "#07111f"),
  );
  for (let i = -6; i <= 6; i++)
    P([237 + i * 58, 1128, 253 + i * 225, 1387], null, "#080e1b73", 1.5);
  for (let i = 0; i < 8; i++) R(0, 1127 + 4 * i * i, 660, 1.4, "#ffeccc16");
  P(
    [90, 882, 386, 882, 618, 1271, 327, 1271],
    V(882, 1271, amber + "16", amber + "3f", amber + "05"),
  );
  P(
    [232, 1128, 369, 1128, 555, 1261, 371, 1261],
    V(1128, 1261, amber + "32", amber + "09"),
  );
  glow(253, 1162, 322, 103, amber + "22");
  glow(97, 1230, 213, 34, "#050a12d4");
  R(-30, 1106, 215, 117, V(1106, 1223, "#36475d", "#172337", "#111926"), 8);
  R(13, 1219, 17, 15, "#0e121b", 2);
  R(142, 1219, 17, 15, "#0e121b", 2);
  R(
    -42,
    1095,
    good ? 243 : 263,
    60,
    V(1095, 1155, "#ced6dc", "#a8b2c0", "#586779"),
    14,
  );
  D(
    "M-44 1048 Q-10 1055 14 1059 Q35 1055 68 1060 Q97 1071 111 1073 Q147 1076 162 1093 Q132 1123 138 1192 Q82 1180 47 1189 Q13 1196 -44 1186Z",
    V(1053, 1193, "#a8b4c7", "#43546b", "#152338"),
    amber + "61",
    2,
  );
  for (let i = 0; i < 6; i++)
    P([i * 23, 1066 + i * 2, i * 23 - 14, 1186], null, "#34425450", 6);
  glow(161, 1092, 102, 15, good ? "#13203483" : "#0b1121d9");
  if (!good)
    R(-40, 412, 636, 883, V(412, 1295, "#112c4b0a", "#122d5494", "#122e505e"));
  glow(241, 869, 235, 306, good ? "#febc643d" : "#acc8ff14");
  nightActor7(c, good ? 268 : 288, 1247, 1, t, good);
  c.save();
  c.globalCompositeOperation = "screen";
  glow(116, 729, 175, 374, good ? "#ffe5b136" : "#cee9ff17");
  glow(404, 796, 203, 369, good ? "#ffbe752b" : "#a0c9ff11");
  c.restore();
}
