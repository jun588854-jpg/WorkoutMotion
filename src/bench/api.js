film.width = 1080;
film.height = 1920;
function sample(w, h, color, name) {
  const a = canvas(w, h),
    g = a.getContext("2d");
  g.fillStyle = color;
  g.beginPath();
  g.roundRect(0, 0, w, h, Math.min(w, h) * 0.17);
  g.fill();
  g.fillStyle = "#21192c";
  g.font = "bold " + w * 0.21 + "px sans-serif";
  g.textAlign = "center";
  g.fillText(name, w / 2, h * 0.56, w * 0.88);
  return a;
}
jar = sample(1069, 1948, "#f5eee5", "DEMO");
const g = jar.getContext("2d");
g.fillStyle = "#8667ba";
g.fillRect(0, 288, 1069, 363);
g.fillRect(0, 1144, 1069, 282);
g.fillStyle = "white";
g.font = "bold 112px sans-serif";
g.fillText("A", 910, 1320);
sachet = sample(469, 530, "#e2d0ff", "DEMO");
candy = sample(320, 320, "#ffbe63", "A");
comparison = sample(500, 320, "#b7a5e8", "B");
fruit = sample(320, 320, "#90e5be", "C");
const assets = { jar, sachet, candy, comparison, fruit };
function replace(key, image) {
  if (!Object.hasOwn(assets, key)) throw Error("Unknown slot");
  const a = assets[key],
    g = a.getContext("2d");
  g.clearRect(0, 0, a.width, a.height);
  g.drawImage(image, 0, 0, a.width, a.height);
  for (const m of M) if (m.map?.image === a) m.map.needsUpdate = true;
}
function pose({
  lift = 0.82,
  angle = -0.5,
  zoom = 520,
  equipmentVisible = true,
  highlight = true,
  style = "fiber",
  target = "all",
  tilt = 0.46,
  focus = 0,
  transparent = false,
} = {}) {
  t = 0;
  c.clearRect(0, 0, 1080, 1920);
  if (!transparent) gym();
  start();
  bench77(false, equipmentVisible);
  muscleStyle = style;
  pressTarget = target;
  const pos = girl("press", cl(lift), highlight ? 1 : 0);
  if (equipmentVisible) bar(pos);
  muscleStyle = "fiber";
  pressTarget = "all";
  draw(
    V(0.015, 0.663, 0).lerp(V(-0.166, 0.747, 0.113), focus),
    angle,
    tilt,
    zoom,
    552,
    1010,
    !transparent,
  );
}
return {
  frame,
  pose,
  replace,
  cover,
  duration: 46.2,
  get reachError() {
    return audit;
  },
};
