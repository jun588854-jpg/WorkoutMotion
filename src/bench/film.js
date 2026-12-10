const canvas = (w, h) =>
  Object.assign(document.createElement("canvas"), { width: w, height: h });
const out = (x) => 1 - (1 - cl(x)) ** 3,
  gold = "#ffd163",
  mint = "#84ffd1";
function halo(x, y, r, col) {
  let g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col);
  g.addColorStop(1, "transparent");
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}
function line(x, y, X, Y, col, w = 3) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(X, Y);
  c.strokeStyle = col;
  c.lineWidth = w;
  c.stroke();
}
function dot(x, y, r, k) {
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fillStyle = k;
  c.fill();
}
function txt(s, x, y, size, col = W, w = 942, weight = 880, p = 1) {
  if (p <= 0) return;
  c.save();
  c.globalAlpha *= cl(p / 0.22);
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = weight + " " + size + "px Microsoft YaHei, PingFang SC, sans-serif";
  c.fillStyle = col;
  c.shadowColor = "#120d2599";
  c.shadowBlur = 15;
  c.shadowOffsetY = 4;
  c.fillText(s, x, y + 38 * (1 - out(p / 0.47)), w);
  c.restore();
}
function fade(y, end, k) {
  let g = c.createLinearGradient(0, y, 0, end);
  g.addColorStop(0, "rgba(3,3,6," + k + ")");
  g.addColorStop(0.62, "rgba(3,3,6," + k * 0.64 + ")");
  g.addColorStop(1, "rgba(3,3,6,0)");
  c.fillStyle = g;
  c.fillRect(0, y, 1080, end - y);
}
function titles(tag, title, sub, p, col = gold) {
  fade(0, 573, 0.95);
  fade(1920, 1315, 0.96);
  let a = out(p / 0.44);
  line(540 - 276 * a, 207, 540 - 175 * a, 207, gold, 3);
  line(540 + 175 * a, 207, 540 + 276 * a, 207, gold, 3);
  txt(tag, 540, 207, 55, W, 333, 690, p + 0.03);
  txt(title, 540, 352, 105, col, 948, 920, p - 0.063);
  txt(sub, 540, 1559, 69, W, 934, 790, p - 0.23);
}
let jar, sachet, candy;
function gym(s = 1, d = 0) {
  c.fillStyle = "#040405";
  c.fillRect(0, 0, 1080, 1920);
  halo(529 + d, 984, 775, "#1e1d257e");
  halo(454 + 37 * sin(t * 0.63), 934, 593, "#39333735");
  if (t >= 25.05 && t < 27.53) stage(540, 1320, 525, 0.212);
}
function stage(x, y, r, tilt) {
  c.save();
  c.translate(x, y);
  c.scale(1, tilt);
  halo(0, 0, r * 1.57, "#8166546b");
  halo(0, 0, r * 0.85, "#d79a5461");
  for (let i = 0; i < 4; i++) {
    let radius = (0.57 + 0.207 * i) * r;
    c.beginPath();
    c.arc(0, 0, radius, 0, tau);
    c.lineWidth = 2.35;
    c.strokeStyle = ["#ebc49032", "#ffd5a51e", "#f9cc9a18", "#f9cc9a0e"][i];
    c.stroke();
  }
  c.restore();
}
function put(img, x, y, w, a = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  let h = (w * img.height) / img.width;
  c.shadowColor = "#21152164";
  c.shadowBlur = w * 0.085;
  c.shadowOffsetY = w * 0.047;
  c.drawImage(img, -w / 2, -h / 2, w, h);
  c.restore();
}
function press(u, ang, sc, tilt, lit = 1) {
  start();
  bench77();
  let b = girl("press", u, lit);
  bar(b);
  let pr = draw(V(0.015, 0.663, 0), ang, tilt, sc, 567, 1010);
  if ((t >= 7.44 && t < 11.25) || (t >= 20.26 && t < 25.05)) {
    let last = t > 20,
      dt = last ? t - 20.26 : t - 7.44;
    let [x, y] = pr(off(b, 1.012));
    let A = pr(V(-0.158, 0.875, 1.012)),
      B = pr(V(-0.245, 1.167, 1.012));
    let done = last && dt > 3.43;
    c.save();
    c.globalAlpha = ease((dt - 0.35) / 0.45) * 0.91;
    let color = done ? mint : gold;
    c.lineCap = "round";
    let X = Math.min(988, Math.max(809, x + 108));
    line(X, A[1], X, B[1], "#eeeeff43", 5);
    line(X, A[1], X, y, color, 6);
    for (let yy of [A[1], B[1]]) line(X - 11, yy, X + 11, yy, "#f6f3e4ac", 3);
    c.shadowColor = color;
    c.shadowBlur = 19;
    dot(X, y, 9, color);
    c.globalAlpha *= 0.52;
    line(x + 19, y, X - 15, y, color, 2);
    c.restore();
  }
  return pr;
}
function mirror(p) {
  gym(1.18);
  c.save();
  c.beginPath();
  c.roundRect(460, 454, 525, 1027, 166);
  c.clip();
  gym(1.36, -92);
  start();
  girl("mirror", ease(p / 2));
  draw(V(0, 0.903, 0), 1.19, 0.053, 492, 729, 965);
  c.fillStyle = "#d3e1ff11";
  c.fillRect(400, 0, 700, 1920);
  c.restore();
  c.beginPath();
  c.roundRect(460, 454, 525, 1027, 166);
  c.strokeStyle = "#acabb6";
  c.lineWidth = 6;
  c.stroke();
  start();
  girl("mirror", ease(p / 2));
  draw(V(0, 1, 0), -0.89, 0.08, 754, 307, 1115);
  titles("第 1 天", "五分钟后", "嗯，和刚才一模一样", p);
}
function sparks(x, y, p) {
  let u = out(p / 0.64);
  if (p < 0 || p > 0.66) return;
  c.save();
  c.globalAlpha = 1 - u;
  for (let i = 0; i < 38; i++) {
    let a = i * 2.4,
      r = 50 + u * (370 + (i % 7) * 45);
    line(
      x + r * cos(a),
      y + r * sin(a),
      x + (r + 53) * cos(a),
      y + (r + 53) * sin(a),
      i % 2 ? mint : gold,
      5,
    );
  }
  halo(x, y, 696, "#ffe2a891");
  c.restore();
}
function food(p, which) {
  gym(1.37);
  start();
  bench77(true);
  let eat = which === 2,
    u = eat
      ? ease((p - 0.23) / 1.04) * (1 - ease((p - 1.65) / 1.15))
      : ease(p / 1.66);
  let h = girl(eat ? "eat" : "hold", u),
    k = eat ? 925 : 774;
  let project = draw(
    V(0.09, eat ? 1.135 : 1.016, 0),
    0.67 + 0.16 * sin(0.9 * p) + 0.55 * ease((p - 2.94) / 2),
    0.096,
    k + 135 * ease((p - 3.04) / 3),
    502,
    992,
  );
  let [x, y] = project(h);
  if (eat) {
    if (p < 1.24) put(candy, x, y, 45 * (1 - ease((p - 1.06) / 0.18)), -0.2);
    if (p > 1.23) {
      let a = ease((p - 1.23) / 0.46) * (1 - ease((p - 2.24) / 0.53));
      c.save();
      c.globalAlpha = a;
      for (let i = 0; i < 3; i++) {
        let a = -0.85 + i * 0.49;
        line(
          710 + 38 * cos(a),
          735 + 38 * sin(a),
          710 + 79 * cos(a),
          735 + 79 * sin(a),
          gold,
          9,
        );
      }
      c.restore();
    }
  }

  if (t > 27) {
    let [jx, jy] = project(V(-0.345, 0.606, 0.106));
    put(jar, jx, jy, 109);
  }
}
function pour(p) {
  gym(1.12);
  c.fillStyle = "#08080908";
  c.fillRect(0, 0, 1080, 1920);
  c.save();
  c.translate(540, 1322);
  c.scale(1, 0.14);
  halo(0, 0, 464, "#120d2699");
  c.restore();
  let g = c.createLinearGradient(339, 0, 741, 0);
  ["#463e52", "#888497", "#d4d6de", "#8e8493", "#4e4359"].forEach((v, i) =>
    g.addColorStop(i / 4, v),
  );
  c.beginPath();
  c.moveTo(352, 830);
  c.lineTo(389, 1290);
  c.quadraticCurveTo(540, 1352, 691, 1290);
  c.lineTo(728, 830);
  c.fillStyle = g;
  c.fill();
  function oval(x, y, w, h, col) {
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, tau);
    c.fillStyle = col;
    c.fill();
  }
  oval(540, 830, 188, 46, "#d4cdd8");
  oval(540, 830, 175, 38, "#302b3c");
  for (let i = 0; i < 6; i++)
    line(
      390,
      937 + 48 * i,
      432 + (i % 2 ? 0 : 22),
      937 + 48 * i,
      "#fff9ebc9",
      4,
    );
  let a = ease(p / 0.87) * (1 - ease((p - 2.22) / 0.67));
  c.save();
  c.translate(596, 615);
  c.rotate(-0.84 * a);
  c.fillStyle = "#f6eddc";
  c.beginPath();
  c.roundRect(0, -50, 414, 36, 14);
  c.fill();
  c.fillStyle = "#f8f0de";
  c.beginPath();
  c.roundRect(-94, -67, 200, 115, 32);
  c.fill();
  oval(6, -65, 100, 24, "#d5bc9d");
  oval(6, -64, 91, 19, "#fffcee");
  c.restore();
  for (let i = 0; i < 160; i++) {
    let f = (p * 1.6 + i * 0.618) % 1;
    if (p < 0.44 + f * 0.59 || p > 2.2 + f * 0.58) continue;
    let x = 496 + sin(i * 45) * 47 + 27 * f,
      y = 625 + 211 * f * f;
    dot(x, y, i % 27 === 0 ? 14 : 2 + (i % 4), "#fff8ed");
  }
  wet6(p);
  titles("日常补充", "每天都得冲泡吗？", "粉剂受潮，还可能结块", p);
}
function frame(sec) {
  t = sec;
  c.fillStyle = "#050507";
  c.fillRect(0, 0, 1080, 1920);
  if (t < 3.02) {
    gym(1.02);
    press(
      0.52 + 0.46 * cos(t * 2.97),
      -0.49 + 0.36 * ease(t / 3.47),
      565,
      0.51,
    );
    fade(992, 410, 0.56);
    fade(992, 1554, 0.56);
    txt("练卧推", 540, 860, 146, W, 942, 930, t + 0.19);
    txt("能多推一次吗？", 540, 1036, 151, gold, 960, 930, t - 0.12);
  } else if (t < 4.95) {
    food((t - 3.02) * 1.36, 2);
    titles("第 1 天", "满怀期待", "吃完就去照镜子", t - 3.02);
  } else if (t < 7.44) mirror(t - 4.95);
  else if (t < 11.25) {
    let p = t - 7.44;
    gym();
    press(
      0.949 -
        0.845 * ease(p / 0.84) +
        0.806 * ease((p - 0.84) / 1.04) -
        0.806 * ease((p - 1.94) / 0.74) +
        0.397 * ease((p - 2.69) / 0.71) +
        0.046 * ease((p - 3.44) / 0.32),
      -0.82 + 0.56 * ease(p / 3.81),
      527 + 38 * ease(p / 3.81),
      0.42 + 0.12 * ease(p / 3.81),
    );
    titles("第 7 天", "卧推的最后两次", "推到一半，速度慢了下来", p);
  } else if (t < 16.59) {
    let p = t - 11.25;
    micro84(p + 3.39);
    titles("第 20 天", "肌肉内部示意", "每一次发力，都需要能量", p);
    let f = out((p - 0.62) / 2.4);
    c.save();
    c.globalAlpha = ease((p - 0.48) / 0.42);
    for (let i = 0; i < 28; i++) {
      let x = 164 + i * 27.8;
      line(
        x,
        1371,
        x,
        1371 - (i % 7 === 6 ? 49 : 28),
        i < 28 * f ? gold : "#ffffff44",
        10,
      );
    }
    c.restore();
    txt("粒子与光效为动画示意", 540, 1670, 49, gold, 943, 640, p - 1.46);
  } else if (t < 20.26) {
    let p = t - 16.59;
    gym(1.16);
    let q = ease((p - 1.48) / 2.15);
    press(
      0.95 - 0.86 * ease(p / 2.67),
      -0.59 + 0.61 * q,
      545 + 310 * q,
      0.46 - 0.35 * q,
    );
    titles("第 30 天", "还是那个重量", "最后两次，能自己完成吗？", p);
  } else if (t < 25.05) {
    let p = t - 20.26;
    gym();
    let q = out(p / 0.89),
      u =
        0.09 +
        0.86 * ease(p / 0.96) -
        0.86 * ease((p - 1.32) / 0.95) +
        0.86 * ease((p - 2.36) / 1.12);
    let pr = press(u, 0.02 - 0.58 * q, 855 - 312 * q, 0.11 + 0.37 * q);
    sparks(409, 943, p);
    sparks(540, 887, p - 3.44);
    if (p > 3.48) {
      let f = out((p - 3.48) / 0.43);
      c.save();
      c.globalAlpha = f;
      c.shadowColor = mint;
      c.shadowBlur = 24;
      c.lineCap = "round";
      line(494, 1662, 521, 1687, mint, 11);
      line(521, 1687, 521 + 64 * f, 1687 - 63 * f, mint, 11);
      c.restore();
    }

    if (p < 3.44)
      titles(
        "第 30 天",
        p < 1.94 ? "倒数第二次" : "还差最后一次",
        "稳住，慢慢推起来",
        p,
        gold,
      );
    else titles("第 30 天", "完成！", "这次，她自己推起来了", p - 3.04, mint);
  } else if (t < 27.53) pour(t - 25.05);
  else if (t < 30.58) open6(t - 27.53);
  else if (t < 33.63) beef6(t - 30.58);
  else if (t < 36.68) blend6(t - 33.63);
  else if (t < 39.73) point6(t - 36.68);
  else if (t < 42.78) taste6(t - 39.73);
  else {
    gym();
    txt("训练日记", 540, 768, 108, gold);
    txt("记录重量、次数和动作质量", 540, 978, 65);
    txt("动画示意，个人表现因人而异", 540, 1244, 46);
  }
  for (let k of [
    3.02, 4.95, 7.44, 11.25, 16.59, 25.05, 27.53, 33.63, 36.68, 39.73, 42.78,
  ]) {
    let d = t - k;
    if (Math.abs(d) > 0.18) continue;
    c.save();
    c.globalAlpha =
      (1 - ease(Math.abs(d) / 0.18)) *
      (k === 30.58 || k === 16.59 ? 0.34 : 0.61);
    c.fillStyle = k === 30.58 || k === 16.59 ? "#ffedd0" : "#050507";
    c.fillRect(0, 0, 1080, 1920);
    c.restore();
  }
  if ((t > 10.89 && t < 11.61) || (t > 16.23 && t < 16.95)) {
    let d = t < 12 ? t - 11.25 : t - 16.59,
      z = cl((d + 0.36) / 0.72);
    c.save();
    c.globalAlpha = sin(pi * z);
    for (let i = 0; i < 3; i++) {
      let r = 15 + z * z * 1290 + 31 * i;
      c.beginPath();
      c.arc(540, 987, r, 0, tau);
      c.strokeStyle = i ? "#ffb553aa" : "#ffefd4";
      c.shadowColor = gold;
      c.shadowBlur = 25;
      c.lineWidth = i ? 4 : 11;
      c.stroke();
    }
    c.restore();
  }
  if (t > 45.84) {
    c.fillStyle = "rgba(0,0,0," + ease((t - 45.84) / 0.36) + ")";
    c.fillRect(0, 0, 1080, 1920);
  }
}

function easeOut(q) {
  return out(q);
}
