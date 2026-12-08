const img4 = new Image(),
  img5 = new Image();
img4.src = "fig4.jpg";
img5.src = "fig5.jpg";
function scanner(p) {
  for (let j = 0; j < 3; j++) {
    let a = easeOut((p - 0.17 * j) / 0.54),
      y = 583 + 305 * j;
    for (let i = 0; i < 2; i++) {
      let x = 100 + i * 484;
      c.save();
      c.globalAlpha = a;
      c.beginPath();
      c.rect(x, y, 396, 262 * a);
      c.clip();
      c.drawImage(
        img5,
        i ? 855 : 635,
        [25, 180, 347][j],
        207,
        [119, 131, 130][j],
        x,
        y,
        396,
        253,
      );
      c.restore();
    }
    label(["上", "中", "下"][j], 540, y + 139, 39, G);
  }
}
function chart(p) {
  let z = easeOut(p / 0.62);
  for (let i = 0; i < 3; i++) {
    let y = 649 + i * 255;
    label(["上部", "中部", "下部"][i], 146, y + 57, 44, muted);
    rule(249, y + 86, 944, y + 86, "#66646a", 2);
    let vals = [
      [-0.5, -5.8, 4.1],
      [-0.5, -4, 2.6],
      [-1.6, -6.1, 2],
    ][i];
    let [a, l, h] = vals,
      X = (v) => 633 + 55 * v;
    let m = easeOut((p - i * 0.16) / 0.6);
    rule(X(l * m), y + 86, X(h * m), y + 86, G, 6);
    for (let v of [l, h]) rule(X(v * m), y + 71, X(v * m), y + 101, G, 4);
    dot(X(a * m), y + 86, 15, G);
    label(a.toFixed(1), X(a * m), y + 44, 44, W);
  }
  rule(633, 584, 633, 1365, "#fffbef99", 2);
  label("0", 633, 570, 38, W);
  label("臀推组更多", 328, 1420, 40, ice);
  label("深蹲组更多", 841, 1420, 40, G);
}
function draw(t) {
  time = t;
  backdrop();
  let cuts = [
      0, 2.9, 5, 8, 9.8, 12.15, 14.85, 17.72, 20.43, 23.94, 27.66, 30.55, 33.37,
      36.45, 39.46, 42.27, 46.21,
    ],
    n = cuts.findIndex((x) => x > t) - 1,
    p = t - cuts[n],
    q = p / (cuts[n + 1] - cuts[n]),
    r = ease(q),
    u = 0.5 + 0.49 * cos(t * 2.74);
  let duo = () => {
    view(
      0,
      u,
      788 - 41 * u,
      170 + 30 * u,
      0.922 + 0.066 * sin(t * 1.4),
      0,
      0.08,
      0.055,
      387,
    );
    view(1, 1 - u, 1450, 205, 0.31 + 0.048 * cos(t * 1.3), 0, 0, 0.071, 514);
  };
  let heading = (a, b) => {
    kinetic(a, 229, 84, W, p, 540, 0.031);
    strip(b, 372, 108, p - 0.21);
  };
  if (n === 0) {
    duo();
    label(episode.title[0], 540, 182, 105, W);
    kinetic(episode.title[1], 320, 128, G, p + 0.08);
    if (p > 2.37) {
      let m = easeOut((p - 2.37) / 0.53);
      rule(0, 1142, 1080 * m, 1142, G, 3);
      halo(1080 * m, 1142, 99, "#ffcd6899");
    }
  }
  if (n === 1) {
    let pts = view(0, 0.84, 931, 275 + 62 * r, 0.83 + 0.25 * r, 0, 0.95);
    heading("先做两种动作", "各做 10 次");
    let [x, y] = pts[0];
    for (let i = 0; i < 3; i++) {
      let xx = x - 103 + i * 6,
        yy = y - 46 + 40 * i;
      dot(xx, yy, 13, W);
      dot(xx, yy, 7, "#25252a");
      let a = easeOut((p - i * 0.1) / 0.49);
      rule(xx, yy, xx - 175 * a, yy + 107 * a, ice, 3);
    }
    kinetic("贴上电极，记录臀肌信号", 1589, 64, W, p - 0.4, 540, 0.027);
  }
  if (n === 2) {
    heading("哪个动作的", "平均肌电更强？");
    let k = cl(p / 1.79);
    for (let i = 0; i < 6; i++)
      rule(98, 630 + 116 * i, 982, 630 + 116 * i, "#343439", 2);
    c.save();
    c.beginPath();
    c.rect(98, 565, 884 * k, 690);
    c.clip();
    c.filter = "invert(1)";
    c.globalCompositeOperation = "screen";
    c.drawImage(img4, 670, 400, 152, 186, 98, 585, 884, 640);
    c.restore();
    rule(98 + 884 * k, 575, 98 + 884 * k, 1225, G, 3);
    label("深蹲", 312, 1350, 54, W);
    label("臀推", 775, 1350, 54, "#fff565");
    if (p > 1.62) kinetic("臀推更强", 1556, 108, G, p - 1.62);
    src("单人肌电示例  ·  Plotkin 等，图 4C（反色）");
  }
  if (n === 3) {
    view(1, 1 - r, 880, 217, 0.43 - 0.19 * r);
    kinetic("信号更强", 274, 119, W, p);
    kinetic("就长得更多吗？", 1520, 105, G, p - 0.33, 540, 0.045, -68);
  }
  if (n === 4) {
    heading("随机分组训练", "34 人完成实验");
    for (let i = 0; i < 34; i++) {
      let side = i < 16 ? 0 : 1,
        j = i < 16 ? i : i - 16,
        a = easeOut((p - 0.015 * i) / 0.75),
        x = mix(
          190 + (i % 7) * 117,
          side ? 665 + (j % 5) * 69 : 145 + (j % 4) * 83,
          a,
        ),
        y = mix(
          635 + Math.floor(i / 7) * 137,
          730 + Math.floor(j / (side ? 5 : 4)) * 119,
          a,
        ),
        k = side ? ice : G;
      dot(x, y, 19, k);
      c.fillStyle = k;
      c.beginPath();
      c.roundRect(x - 22, y + 25, 44, 56, 17);
      c.fill();
    }
    if (p > 0.59) {
      kinetic("深蹲组", 1384, 65, G, p - 0.59, 273);
      kinetic("臀推组", 1384, 65, ice, p - 0.59, 803);
      strip("16 人             18 人", 1528, 85, p - 0.77, W);
    }
  }
  if (n === 5) {
    duo();
    heading("两组练相同的组数", "连续 9 周");
    for (let i = 0; i < 9; i++) {
      let x = 154 + 96 * i;
      let a = cl((q * 10 - i) * 3);
      rule(x - 34, 1740, x + 34, 1740, "#39393e", 11);
      rule(x - 34, 1740, x - 34 + 68 * a, 1740, G, 11);
    }
    label("只练深蹲", 841, 789, 48, G);
    label("只练臀推", 222, 1243, 48, ice);
  }
  if (n === 6) {
    heading("用磁共振对比", "臀大肌三个部位");
    label("训练前", 301, 519, 58, W);
    label("训练后", 781, 519, 58, G);
    scanner(p);
    if (p < 2.4) sweep(558 + q * 1080);
    src("论文中的个例影像  ·  Plotkin 等，图 5E");
  }
  if (n === 7) {
    let k = cl(p / 2.4);
    c.save();
    c.translate(540, 942);
    c.scale(1 + 0.31 * k, 1 + 0.31 * k);
    c.translate(-540, -942);
    scanner(1);
    c.restore();
    c.fillStyle = "rgba(0,0,0," + (0.55 + 0.44 * ease((p - 1.42) / 0.9)) + ")";
    c.fillRect(0, 0, 1080, 1920);
    kinetic("肌电更强的臀推", 809, 88, W, p);
    kinetic("赢了吗？", 1075, 171, G, p - 0.45);
    let w = 449 * (1 - ease((p - 1.32) / 1.22));
    rule(540 - w, 1202, 540 + w, 1202, G, 4);
    halo(540, 1202, 55 + 160 * (1 - w / 449), "#ffb33988");
  }
  if (n === 8) {
    let z = easeOut(p / 0.62);
    c.save();
    c.translate(540, 900);
    for (let i = 0; i < 80; i++) {
      let ang = i * 2.4,
        rr = (80 + ((i * 127) % 790)) * z;
      c.globalAlpha = (1 - cl(p / 1.35)) * 0.83;
      rule(
        cos(ang) * rr,
        sin(ang) * rr,
        cos(ang) * (rr + 18 + (i % 17)),
        sin(ang) * (rr + 18 + (i % 17)),
        G,
        2 + (i % 3),
      );
    }
    c.restore();
    halo(540, 900, 660, "#fb9c271c");
    let off = 380 * (1 - z);
    c.save();
    c.globalAlpha = z;
    view(0, 0.79 + 0.16 * cos(p * 2), 758, 176, 0.84, 0, 0.22, 0.07, 419 - off);
    view(1, 0.32 - 0.21 * cos(p * 2), 1348, 189, 0.33, 0, 0, 0.068, 550 + off);
    c.restore();
    let intro = easeOut((p - 0.62) / 0.69);
    c.save();
    c.globalAlpha = 1 - intro;
    c.fillStyle = dark;
    c.fillRect(0, 0, 1080, 1920);
    c.restore();
    for (let h = 0; h < 3; h++) {
      let rad = cl((p - h * 0.11) / 0.83) * 875;
      c.save();
      c.globalAlpha = (1 - cl(p / 0.99)) * 0.65;
      c.strokeStyle = G;
      c.lineWidth = 2 + 3 * (1 - rad / 875);
      c.beginPath();
      c.arc(540, 929, rad, 0, 2 * pi);
      c.stroke();
      c.restore();
    }
    c.save();
    c.translate(540, mix(938, 373, intro));
    let factor = 1.0 + 0.47 * (1 - intro) + 0.48 * Math.exp(-12 * p);
    c.scale(factor, factor);
    label("两组臀肌", 0, -157, 82, W);
    label("增长相近", 0, 0, 135, G);
    c.restore();
    c.save();
    c.globalAlpha = intro;
    c.save();
    c.translate(550, 1073);
    let h = 1 + 1.25 * Math.exp(-6 * p);
    c.scale(h, h);
    label("≈", 55, 0, 156, G);
    c.restore();
    c.restore();
    strip("肌电更强，臀肌却没多长", 1733, 59, p - 0.84, W);
  }
  if (n === 9) {
    heading("看两组增长差值", "没看出谁明显领先");
    chart(p);
    label("臀大肌横截面积变化之差（cm²）", 540, 1559, 46, W);
    label("深蹲组减臀推组  ·  横线为 95% 置信区间", 540, 1643, 40, muted);
    src("按 Plotkin 等研究结果绘制  ·  图 5");
  }
  if (n === 10 || n === 11) {
    let inner = n === 11;
    view(
      0,
      0.62 + 0.16 * cos(pi * q),
      931,
      341,
      inner ? 1.21 + 0.48 * r : 0.78 + 0.42 * r,
      inner ? 3 : 2,
      1,
      0.13,
    );
    let g = c.createLinearGradient(0, 340, 0, 558);
    g.addColorStop(0, dark);
    g.addColorStop(1, "#06060900");
    c.fillStyle = g;
    c.fillRect(0, 0, 1080, 560);
    heading(
      inner ? "还有大腿内侧" : "差别出在大腿前侧",
      inner ? "内收肌群" : "股四头肌",
    );
    let gg = c.createLinearGradient(0, 1260, 0, 1420);
    gg.addColorStop(0, "#06060900");
    gg.addColorStop(1, dark);
    c.fillStyle = gg;
    c.fillRect(0, 1260, 1080, 660);
    label("深蹲组比臀推组多增长", 540, 1468, 62, W);
    label(
      "+" +
        ((inner ? 2.5 : 3.6) * easeOut((p - 0.19) / 0.91)).toFixed(1) +
        " cm²",
      540,
      1640,
      139,
      G,
    );
    label("肌肉横截面积", 540, 1739, 43, muted);
  }
  if (n === 12 || n === 13) {
    let h = n === 13;
    view(
      h,
      h ? 1 - u : u,
      975,
      h ? 207 : 223,
      h ? 0.43 - 0.15 * r : 0.72 + 0.33 * r,
      h ? 0 : 1,
      0.14,
      0.08,
    );
    kinetic(h ? "更想集中练臀？" : "想臀腿一起练？", 276, 97, W, p);
    strip(h ? "可以选臀推" : "可以选深蹲", 1600, 122, p - 0.36);
  }
  if (n >= 14) {
    let age = t - 39.46,
      enter = easeOut(age / 0.38);
    backdrop(628);
    c.save();
    c.globalAlpha = enter;
    c.translate(0, 26 * (1 - enter));
    view(
      0,
      0.74 + 0.19 * cos(age * 1.52),
      546,
      135,
      0.88 + 0.09 * sin(age * 0.72),
      0,
      0.17,
      0.06,
      270,
    );
    function line(s, x, y, z, k = W, width = 900) {
      c.save();
      c.fillStyle = k;
      c.font = "bold " + z + 'px "Noto Sans SC","Microsoft YaHei"';
      c.textAlign = "left";
      c.fillText(s, x, y, width);
      c.restore();
    }
    line("研究说明", 537, 352, 81, G, 438);
    line("34 名训练新手", 540, 474, 57, W, 440);
    line("完成 9 周训练", 540, 559, 57, W, 440);
    line("两组臀肌增长相近", 540, 678, 50, G, 445);
    rule(100, 847, 980, 847, "#64533e", 2);
    line("动画怎么看", 100, 969, 63, G);
    line("动画夸张了肌肉轮廓，", 100, 1079, 48, W, 880);
    line("用金色标出主要发力部位。", 100, 1160, 48, W);
    line("亮度不代表发力大小或增肌幅度。", 100, 1241, 48, W);
    rule(100, 1330, 980, 1330, "#64533e", 2);
    line("研究来源", 100, 1434, 51, G);
    line(
      "Plotkin 等  ·  Frontiers in Physiology  ·  2023",
      100,
      1516,
      40,
      W,
      883,
    );
    line("DOI  10.3389/fphys.2023.1279170", 100, 1586, 39, muted);
    line(
      "图 4C 肌电波形经裁切、反色，图 5E 磁共振图经裁切",
      100,
      1683,
      35,
      muted,
      885,
    );
    line("原图许可  CC BY 4.0", 100, 1741, 35, muted);
    c.restore();
  }
  if (n === 8 || n === 10) {
    c.fillStyle =
      "rgba(255,226,169," + (n === 8 ? 0.74 : 0.21) * Math.exp(-14 * p) + ")";
    c.fillRect(0, 0, 1080, 1920);
  }
  if (t > 45.65) {
    c.fillStyle = "rgba(0,0,0," + cl((t - 45.65) * 2) + ")";
    c.fillRect(0, 0, 1080, 1920);
  }
}
draw(0);
