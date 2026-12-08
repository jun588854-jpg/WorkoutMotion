const ice = "#86deff",
  muted = "#bcb9b4",
  dark = "#060609",
  easeOut = (x) => 1 - (1 - cl(x)) ** 4;
function kinetic(s, y, size, col, p, x = 540, delay = 0.042, dx = 0) {
  let chars = Array.from(s),
    step = Math.min(size * 1.015, 918 / chars.length);
  chars.forEach((a, i) => {
    let l = p - i * delay;
    if (l < 0) return;
    let k = easeOut(l / 0.32),
      pop = 1 + 0.085 * sin(pi * cl(l / 0.33));
    c.save();
    c.globalAlpha *= cl(l * 10);
    c.translate(
      x + step * (i - (chars.length - 1) / 2) + (1 - k) * dx,
      y + (1 - k) * size * 0.54,
    );
    c.scale(pop, pop);
    label(a, 0, 0, Math.min(size, step * 1.02), col);
    c.restore();
  });
}
function strip(s, y, size, p, col = G) {
  let a = easeOut(p / 0.47);
  c.save();
  c.beginPath();
  c.rect(540 - 522 * a, y - size * 1.22, 1044 * a, size * 1.48);
  c.clip();
  label(s, 540, y, size, col, 931);
  c.restore();
}
function backdrop(y = 910) {
  c.fillStyle = dark;
  c.fillRect(0, 0, 1080, 1920);
  halo(530, y, 799, "#23242e85");
}
function src(s) {
  label(s, 540, 1770, 32, "#aca9a5");
}
function sweep(y, w = 900) {
  let g = c.createLinearGradient(0, y - 90, 0, y);
  g.addColorStop(0, "#ffc36200");
  g.addColorStop(1, "#ffc36242");
  c.fillStyle = g;
  c.fillRect(540 - w / 2, y - 90, w, 90);
  rule(540 - w / 2, y, 540 + w / 2, y, G, 3);
}
