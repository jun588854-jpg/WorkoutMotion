let comparison, fruit, jarMat6;
function ring6(x, y, r, k, w = 3, f = 1) {
  c.beginPath();
  c.arc(x, y, r, -pi / 2, -pi / 2 + tau * f);
  c.strokeStyle = k;
  c.lineWidth = w;
  c.stroke();
}
function wet6(p) {
  let a = ease((p - 0.61) / 0.47);
  if (!a) return;
  c.save();
  c.globalAlpha = a;
  c.translate(773, 982 - 65 * a);
  c.scale(0.55 + 0.45 * a, 0.55 + 0.45 * a);
  line(-277, -128, -145, -84, "#ffdb92ae", 3);
  dot(-277, -128, 6, gold);
  halo(0, 0, 251, "#ffa44342");
  dot(0, 0, 162, "#241f20");
  ring6(0, 0, 162, gold, 3);
  c.save();
  c.beginPath();
  c.arc(0, 0, 158, 0, tau);
  c.clip();
  let f = ease((p - 1.03) / 0.76);
  for (let i = 0; i < 946; i++) {
    let k = i % 6,
      r = Math.sqrt((i * 0.712137) % 1),
      ang = i * 2.39996;
    let x = mix(
      155 * r * cos(ang),
      [0, 83, -86, 53, -36, -56][k] + r * cos(ang) * (k === 0 ? 56 : 32),
      f,
    );
    let y = mix(
      155 * r * sin(ang),
      [20, -54, -51, 105, -111, 99][k] + r * sin(ang) * (k === 0 ? 45 : 27),
      f,
    );
    let sz = 1.3 + 2.2 * (sin(i) * 0.5 + 0.5) + 3.7 * f;
    dot(
      x,
      y,
      sz,
      ["#cabcab", "#fff6dd", "#f6efdf", "#e6d3b3", "#fefcf1"][i % 5],
    );
  }
  c.restore();
  txt("受潮结块", 0, 219, 47, gold, 353, 720);
  c.restore();
}
function open6(p) {
  let q = ease((p - 0.91) / 0.68);
  food(p, 0);
  if (q > 0) {
    c.save();
    c.globalAlpha = q;
    c.fillStyle = "#060508eb";
    c.fillRect(0, 0, 1080, 1920);
    let w = 128 + 164 * q,
      h = (w * sachet.height) / sachet.width,
      y = 1001 - 144 * q;
    let tip = out((p - 1.48) / 0.44);
    c.save();
    c.globalAlpha *= 1 - ease((p - 2.58) / 0.47);
    c.translate(641 - 101 * q, y - 99 * ease((p - 2.58) / 0.47));
    c.rotate(0.11 - 0.18 * q);
    for (let k = 0; k < 2; k++) {
      c.save();
      if (k) {
        c.translate(236 * tip, -124 * tip);
        c.rotate(0.49 * tip);
        c.globalAlpha *= 1 - tip;
      }
      c.beginPath();
      c.rect(
        -w / 2 - 2,
        k ? -h / 2 - 2 : -h * 0.3,
        w + 4,
        k ? 0.2 * h + 2 : 0.81 * h,
      );
      c.clip();
      put(sachet, 0, 0, w);
      c.restore();
    }
    c.restore();
    for (let i of [-1, 1]) {
      let r = out((p - 1.7 - 0.084 * i) / 0.95);
      if (r <= 0) continue;
      let x = 540 + i * 171 * r,
        y = 746 + 413 * r - 264 * sin(pi * r);
      halo(x, y, r * 205, "#ffb6543a");
      put(candy, x, y, 30 + r * 154, 0.38 * i * r);
    }
    c.restore();
  }
  titles("随身补充", "独立小包装", "独立小包，撕开就能吃", p);
}
function beef6(p) {
  gym();
  let a = ease(p / 0.62),
    q = out((p - 0.3) / 0.72);
  for (let i of [-1, 1]) {
    let x = mix(540 + i * 171, 247 + i * 87, a),
      y = mix(1159, 930 + 26 * i, a);
    halo(x, y, 209, "#f5932836");
    put(candy, x, y, 184 + 28 * a, i * 0.38 + 0.057 * sin(p * 2));
  }
  stage(787, 1127, 237, 0.23);
  put(
    comparison,
    796 + 426 * (1 - q),
    938 - 39 * sin(pi * q),
    447,
    -0.072 * (1 - q),
  );
  txt("与", 511, 943, 114, gold, 117, 770, p - 0.4);
  txt("2 颗软糖", 248, 1230, 62, W, 415, 830, p - 0.21);
  txt("对比图", 783, 1230, 62, W, 445, 830, p - 0.5);
  titles("两颗软糖", "同屏对比", "图示仅展示排版与动效", p);
}
function blend6(p) {
  gym();
  halo(540, 920, 580, "#9865243c");
  stage(540, 1342, 455, 0.215);
  let q = ease((p - 0.22) / 1.14);
  for (let i = 0; i < 64; i++) {
    let ang = (tau * i) / 64 + 0.22 * p,
      r = 228 + 117 * sin(i * 1.2) + 18 * cos(p * 2 + i);
    dot(
      540 + cos(ang) * r,
      899 + sin(ang) * r,
      1.3 + (i % 4) * 0.83,
      "#ffcd837c",
    );
  }
  put(candy, 540, 842 + sin(p * 2) * 13, 265 + 30 * (1 - q), -0.11 + 0.096 * p);
  for (let [i, s] of ["锌", "B 族", "维生素 D"].entries()) {
    let f = out((p - 0.21 - i * 0.16) / 0.69);
    if (!f) continue;
    let x = 540 + (i - 1) * 303 * f,
      y = 842 + 351 * f + sin(t * 3 + i) * 6,
      r = 101 * f;
    c.save();
    c.globalAlpha = f;
    line(540 + (i - 1) * 98, 957, x, y, "#ffdb926a", 3);
    halo(x, y, 157, "#ffbf5c45");
    dot(x, y, r, "#251d19");
    ring6(x, y, r, gold, 3, f);
    txt(s, x, y + 2, i === 2 ? 38 : 53, W, 175, 780);
    c.restore();
  }
  titles("成分示意", "配方拆解", "三种成分依次展开", p);
  txt("复配", 540, 593, 53, W, 300, 700, p - 0.14);
}
function point6(p) {
  gym();
  start();
  bench77(true);
  let q = ease((p - 0.22) / 0.68);
  girl("point", q);
  let pr = draw(
    V(0.142, 1.027, 0),
    1.2,
    0.093,
    1002 + 57 * ease(p / 3),
    476,
    1012,
  );
  let [x, y] = pr(target6);
  let f = out((p - 0.63) / 0.63);
  if (f > 0) {
    let X = 821,
      Y = 752;
    c.save();
    c.globalAlpha = f;
    ring6(x, y, 20, gold, 3);
    line(
      x + 14,
      y - 15,
      mix(x + 14, X - 91, f),
      mix(y - 15, Y + 91, f),
      "#ffce79cf",
      3,
    );
    c.translate(X, Y);
    c.scale(f, f);
    halo(0, 0, 230, "#ffd17332");
    dot(0, 0, 147, "#201931");
    c.save();
    c.beginPath();
    c.arc(0, 0, 140, 0, tau);
    c.clip();
    c.drawImage(jar, 767, 1144, 285, 282, -145, -145, 290, 290);
    c.restore();
    ring6(0, 0, 144, gold, 4);
    c.restore();
  }
  titles("看瓶身", "标签放大", "跟随手指查看瓶身标识", p);
}
const J6 = V(0.328, 0.916, -0.087),
  target6 = add(J6, 0.033, -0.042, -0.043);
function grip6(h, e, s, u) {
  if (s < 0) {
    if (!jarMat6) {
      let tx = new T.CanvasTexture(jar);
      tx.colorSpace = T.SRGBColorSpace;
      jarMat6 = [
        new T.PlaneGeometry(1, 1),
        M.push(
          new T.MeshBasicMaterial({
            map: tx,
            alphaTest: 0.4,
            side: T.DoubleSide,
          }),
        ) - 1,
      ];
    }
    let m = obj(jarMat6[0], J6, 0.151, 0.275, 1, jarMat6[1]);
    m.rotation.y = 1.2;
    hand5(h, e, s, false, false);
  } else {
    let tip = V(0.392, 0.777, 0.067).lerp(add(target6, 0.011, 0, 0.012), u);
    ball(h, 0.035, 0.033, 0.035);
    let mid = h.clone().lerp(tip, 0.53);
    sweep5(
      "index",
      [
        add(h, 0, 0.001, 0),
        add(mid, 0.009, 0.009, 0),
        tip,
        add(tip, 0, 0.001, -0.003),
      ],
      [0.014, 0.011, 0.009, 0.001],
      0,
    );
    for (let j = 0; j < 3; j++)
      seg(
        add(h, 0.015, -0.023 + 0.013 * j, 0.012),
        add(h, 0.033, -0.021 + 0.012 * j, -0.026),
        0.011,
      );
    seg(add(h, 0.02, 0.025, 0), add(h, 0.042, 0.008, -0.012), 0.013);
  }
}
function taste6(p) {
  food(p, 2);
  let f = out((p - 0.18) / 0.75);
  if (f) {
    c.save();
    c.globalAlpha = f;
    halo(805, 1240, 244, "#b1d75e30");
    put(fruit, 821 + 248 * (1 - f), 1260 - 14 * sin(p * 2), 322, -0.05);
    c.restore();
  }
  titles("嚼着吃", "口味示意", "独立小包，方便携带", p);
}
