let c = out.getContext("2d"),
  T = 0,
  bad = [],
  X = 498,
  B = 5 / 11,
  W = 1080,
  H = 1920;
// All time values in seconds. Cuts and cue positions in beats of the master.
const { PI, sin, cos, pow, floor, min, max, abs, sqrt, atan2, round } = Math,
  tau = 2 * PI,
  cl = (x, l = 0, r = 1) => min(r, max(l, x)),
  e = (x, a = 0, b = 1) => {
    x = cl((x - a) / (b - a));
    return x * x * (3 - 2 * x);
  },
  outq = (x) => 1 - pow(1 - cl(x), 4),
  pop = (x) => {
    x = cl(x) - 1;
    return 1 + 2.5 * x * x * x + 1.5 * x * x;
  },
  ler = (a, b, k) => a + (b - a) * k,
  rand = (i) => (((sin(i * 425.7 + 422) * 19373.121) % 1) + 1) % 1;
const gold = "#ffcf6b",
  iv = "#fff9ec",
  cyan = "#7cebff",
  ink = "#08101e",
  white = "#fff",
  deep = "#030914",
  steel = "#9cb9cf";
function G(x, y, r, s, fn, h = s) {
  c.save();
  c.translate(x, y);
  if (r) c.rotate(r);
  c.scale(s, h);
  fn();
  c.restore();
}
function fade(a, fn) {
  if (a <= 0) return;
  c.save();
  c.globalAlpha *= min(1, a);
  fn();
  c.restore();
}
function stops(g, cs) {
  cs.forEach((v, i) => g.addColorStop(i / (cs.length - 1), v));
  return g;
}
function lin(x, y, u, v, ...cs) {
  return stops(c.createLinearGradient(x, y, u, v), cs);
}
function V(y, v, ...cs) {
  return lin(0, y, 0, v, ...cs);
}
function rad(x, y, r, ...cs) {
  return stops(c.createRadialGradient(x, y, 0, x, y, r), cs);
}
function finish(f, s, l = 2) {
  if (f) {
    c.fillStyle = f;
    c.fill();
  }
  if (s) {
    c.lineWidth = l;
    c.strokeStyle = s;
    c.stroke();
  }
}
function R(x, y, w, h, f, r = 0, s = null, l = 2) {
  if (!r && !s) {
    c.fillStyle = f;
    c.fillRect(x, y, w, h);
    return;
  }
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  finish(f, s, l);
}
function P(arr, f, s, l) {
  c.beginPath();
  c.moveTo(arr[0], arr[1]);
  for (let i = 2; i < arr.length; i += 2) c.lineTo(arr[i], arr[i + 1]);
  finish(f, s, l);
}
function D(path, f, s, l = 2) {
  const p = new Path2D(path);
  if (f) {
    c.fillStyle = f;
    c.fill(p);
  }
  if (s) {
    c.strokeStyle = s;
    c.lineWidth = l;
    c.stroke(p);
  }
}
function O(x, y, w, h, f, s = null, l = 2, a = 0) {
  if (w <= 0 || h <= 0) return;
  c.beginPath();
  c.ellipse(x, y, w, h, a, 0, tau);
  finish(f, s, l);
}
function ring(x, y, r, a, b, f, l = 2) {
  c.beginPath();
  c.arc(x, y, r, a, b);
  finish(null, f, l);
}
function glow(x, y, w, h, col, a = 1) {
  fade(a, () =>
    G(
      x,
      y,
      0,
      1,
      () => R(-w, -w, 2 * w, 2 * w, rad(0, 0, w, col, col.slice(0, 7) + "00")),
      h / w,
    ),
  );
}
function star(x, y, r, col = iv, ang = 0) {
  G(x, y, ang, r, () =>
    P(
      [
        0, -1, 0.125, -0.12, 0.78, 0, 0.12, 0.12, 0, 1, -0.12, 0.12, -0.78, 0,
        -0.12, -0.12,
      ],
      col,
    ),
  );
}
const milk = "#fffdf7",
  honey = "#ffda81";
function type(
  txt,
  x,
  y,
  size,
  f = milk,
  weight = 740,
  font = "Hans",
  w = 900,
  style = 0,
  align = "center",
  track = null,
) {
  c.save();
  c.translate(x, y);
  let din = font === "Num";
  weight = din ? Math.min(weight, 700) : weight > 805 ? 760 : weight;
  c.textAlign = align;
  c.textBaseline = "alphabetic";
  c.font = weight + " " + size + "px " + font + ',"Microsoft YaHei",sans-serif';
  c.letterSpacing =
    size * (track ?? (din ? -0.018 : size > 50 ? 0.037 : 0.027)) + "px";
  const met = c.measureText(txt),
    sc = Math.min(1, w / Math.max(met.width, 1)),
    offset = (met.actualBoundingBoxAscent - met.actualBoundingBoxDescent) * 0.5;
  c.scale(sc, sc);
  c.fillStyle = f;
  c.fillText(txt, 0, offset);
  c.restore();
  return sc * met.width;
}
function num(txt, x, y, size, f = milk, w = 860) {
  return type(txt, x, y, size, f, 685, "Num", w);
}
function warm(y, h = 94) {
  return honey;
}
function label52(a, x, y, maxw = 736, px = 41, color = "#e9cf96") {
  const len = type(
    a,
    x,
    y,
    px,
    color,
    590,
    "Hans",
    maxw - 150,
    0,
    "center",
    0.122,
  );
  for (let q of [-1, 1]) {
    let start = x + q * (len / 2 + 22);
    P(
      [start, y, start + q * 61, y],
      null,
      lin(start, y, start + q * 61, y, "#e0bb708e", "#e0bb7000"),
      1.8,
    );
  }
}
function motes(t = T, n = 88, color = gold, a = 1) {
  fade(a, () => {
    for (let i = 0; i < n; i++) {
      let k = rand(3 * i),
        y = 1440 - ((rand(i) * 980 + t * (16 + 45 * k)) % 980),
        x = rand(i + 90) * 1100 + sin(t + i) * 23;
      fade(0.32 + 0.24 * sin(t * 2 + i), () =>
        O(x, y, 1 + k * 2, 1 + k * 2, color),
      );
    }
  });
}
function wash(g = "#193a5c", k = "#070c19", x = X, y = 915) {
  R(0, 0, W, H, rad(x, y, 868, g, k, deep));
}
function vign() {
  R(0, 0, W, 625, V(0, 625, "#020817", "#040b16d7", "#06102000"));
  R(0, 1220, W, 700, V(1220, 1920, "#040a1400", "#050b17eb", "#020711"));
}
function hall(t, hot = false) {
  wash(hot ? "#693917" : "#173858", hot ? "#181121" : "#081321");
  const col = hot ? "#ffb94e" : "#94dafa";
  for (let i = -4; i <= 4; i++) {
    let x = 540 + 236 * i;
    P(
      [
        x,
        0,
        540 + (x - 540) * 0.75,
        820,
        540 + (x - 540) * 0.75,
        1180,
        x,
        1580,
      ],
      null,
      col + "1b",
      3,
    );
    P(
      [
        x + 10,
        0,
        554 + (x - 540) * 0.75,
        820,
        554 + (x - 540) * 0.75,
        1180,
        x + 10,
        1580,
      ],
      null,
      "#0003",
      7,
    );
  }
  for (let i = -2; i <= 2; i += 4) {
    let x = 510 + i * 210;
    G(x, 213, (i / 2) * 0.32, 1, () =>
      P(
        [-24, 0, 24, 0, 300, 1240, -300, 1240],
        V(0, 1240, col + "35", col + "00"),
      ),
    );
  }
  R(0, 1148, W, 500, V(1148, 1648, "#03091429", "#0a0e1b", "#050a12"));
  for (let i = -8; i <= 8; i++)
    P([500 + i * 50, 1148, 500 + i * 243, 1510], null, col + "21", 2);
  for (let i = 0; i < 8; i++) {
    let y = 1148 + pow(i / 7, 1.97) * 368;
    R(0, y, 1080, 1.5, col + "22");
  }
  motes(t, 62, col);
  vign();
}
function deck(x, y, w, t, hot = false) {
  let co = hot ? "#ffba4e" : "#71dcff";
  glow(x, y, w * 1.54, 135, co + "48");
  O(x, y + 30, w, 61, "#030615");
  R(
    x - w,
    y,
    w * 2,
    27,
    lin(x - w, y, x + w, y, "#162d43", "#050917", "#2b3e50"),
  );
  O(x, y + 19, w, 61, null, co, 4);
  O(
    x,
    y,
    w,
    65,
    V(y - 60, y + 65, "#030714", "#202938", "#08111d"),
    co + "9c",
    3,
  );
  for (let r of [0.95, 0.81, 0.64]) O(x, y, w * r, 62 * r, null, co + "78", 2);
  for (let j = 0; j < 64; j++) {
    let a = (j * PI) / 32 + t * 0.45;
    P(
      [
        x + w * 0.84 * cos(a),
        y + 52 * sin(a),
        x + w * 0.91 * cos(a),
        y + 57 * sin(a),
      ],
      null,
      j % 4 === 0 ? co : co + "45",
      5,
    );
  }
  O(x, y, w * 0.44, 28, "#02030a91");
}
function when(t, arr) {
  for (let i = 2; i < arr.length; i += 2)
    if (t < arr[i])
      return ler(
        arr[i - 1],
        arr[i + 1],
        cl((t - arr[i - 2]) / (arr[i] - arr[i - 2])),
      );
  return arr[arr.length - 1];
}
function streak(t, xx = X, y = 865, sc = 1, clr = gold) {
  if (t < 0 || t > 0.91) return;
  fade(1 - e(t, 0.05, 0.9), () =>
    G(xx, y, 0, sc, () => {
      glow(0, 0, 535, 470, clr + "7c");
      for (let i = 0; i < 49; i++) {
        let a = rand(i + 200) * tau,
          r = 45 + outq(t / 0.96) * (100 + rand(i) * 480),
          l = rand(i + 60) * 155 * (1 - t);
        P(
          [r * cos(a), r * sin(a), (r + l) * cos(a), (r + l) * sin(a)],
          null,
          clr + "b6",
          1 + (i % 4),
        );
      }
    }),
  );
}

function cell4(x, y, f, s = 1, red = false) {
  const col = red ? "#ff946b" : "#ffda84";
  G(x, y, 0, s, () => {
    R(-102, -30, 194, 60, "#060e17ee", 14, "#d4dee9", 4);
    R(97, -11, 8, 22, "#d4dee9", 3);
    for (let j = 0; j < 10; j++) {
      let on = cl(f * 10 - j);
      R(-92 + j * 17.7, -20, 14, 40, "#455361", 4);
      if (on > 0.03) R(-92 + j * 17.7, -20, 14 * on, 40, col, 3);
    }
    glow(-92 + 175 * f, 0, 77, 44, col + "41");
  });
}
