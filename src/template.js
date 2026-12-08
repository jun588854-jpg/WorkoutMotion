function pair(t) {
  const u = 0.5 + 0.48 * cos(t * 2.74);
  view(
    0,
    u,
    788 - 41 * u,
    170 + 30 * u,
    0.92 + 0.065 * sin(t * 1.4),
    0,
    0.08,
    0.055,
    387,
  );
  view(1, 1 - u, 1450, 205, 0.31 + 0.048 * cos(t * 1.3), 0, 0, 0.071, 514);
}
function draw(t) {
  time = t;
  backdrop();
  let p = t,
    sc = episode.scenes.at(-1);
  for (const item of episode.scenes) {
    sc = item;
    if (p < item.seconds) break;
    p -= item.seconds;
  }
  const { type, seconds, lines, highlight } = sc,
    q = cl(p / seconds),
    u = 0.5 + 0.48 * cos((p * pi * 2 * (sc.reps || 1)) / seconds);
  if (type === "duo") pair(t);
  if (["squat", "thrust"].includes(type)) {
    let h = type === "thrust";
    view(
      h,
      h ? 1 - u : u,
      993,
      h ? 207 : 222,
      h ? 0.42 - 0.15 * ease(q) : 0.72 + 0.33 * ease(q),
      { both: 1, quads: 2, inner: 3 }[highlight] || 0,
      0.14,
      0.08,
    );
  }
  if (type === "groups") {
    sc.groups.forEach(([name, count], i) => {
      let x = i ? 790 : 290,
        col = i ? ice : G,
        cols = Math.ceil(Math.sqrt(count)),
        step = Math.min(75, 391 / cols);
      for (let k = 0; k < count; k++) {
        let z = easeOut((p - 0.012 * k) / 0.68);
        let px = mix(540, x + ((k % cols) - (cols - 1) / 2) * step, z),
          py = mix(900, 666 + Math.floor(k / cols) * step * 1.32, z);
        dot(px, py, step * 0.21, col);
        rule(px, py + step * 0.28, px, py + step * 0.79, col, step * 0.4);
      }
      label(name, x, 1330, 65, col, 420);
      label(count + " 人", x, 1450, 83, W);
    });
  }
  if (type === "reveal") {
    for (let j = 0; j < 4; j++) {
      let k = cl((p - 0.12 * j) / 1.4);
      c.strokeStyle = "rgba(255,185,85," + (1 - k) * 0.77 + ")";
      c.lineWidth = 4;
      c.beginPath();
      c.arc(540, 933, 960 * k, 0, 2 * pi);
      c.stroke();
    }
    kinetic(lines[0], 856, 97, W, p);
    strip(lines[1], 1047, 150, p - 0.14);
  } else {
    kinetic(lines[0], 234, Math.min(92, 899 / lines[0].length), W, p);
    strip(lines[1], 380, 107, p - 0.16);
  }
  if (type === "credits") {
    view(0, 0.77 + 0.2 * cos(t * 1.4), 825, 169, 0.85, 0, 0.15);
    rule(112, 1200, 968, 1200, "#695437", 2);
    sc.notes.forEach((s, i) =>
      label(s, 540, 1320 + i * 104, i < 2 ? 54 : 41, i < 2 ? W : muted, 905),
    );
  }
  if (t > episode.duration - 0.45) {
    c.fillStyle =
      "rgba(0,0,0," + cl((t - episode.duration + 0.45) / 0.45) + ")";
    c.fillRect(0, 0, 1080, 1920);
  }
}
