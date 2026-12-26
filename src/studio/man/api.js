const durations = new Map(catalog.map((x) => [x.id, x.duration]));
let closed = false;
function draw(id, progress, opts = {}) {
  if (closed) throw Error("Studio disposed");
  if (!durations.has(id) || !Number.isFinite(progress))
    throw RangeError("Invalid motion: " + id);
  const u = cl(progress),
    seconds = u * durations.get(id),
    rep = 0.5 - 0.5 * cos(2 * PI * u);
  T = seconds;
  c.clearRect(0, 0, W, H);
  c.save();
  try {
    switch (id) {
      case "scene/office":
        return rooms(c, "work", seconds);
      case "scene/flight":
        return opening4(seconds / B);
      case "scene/sleep":
        return sleep7(seconds);
      case "scene/alarm":
        return rooms(c, "bedCue", seconds);
      case "scene/pressure":
        return rooms(c, "sport", min(seconds, 2.8999));
      case "scene/relief":
        return rooms(c, "sport", min(2.9 + seconds, 6.1999));
      case "scene/sprint":
        return rooms(c, "sport", 6.2 + seconds);
      case "scene/depart":
        return afterWork8(6.94 + seconds / B);
    }
    const {
      x = 540,
      y = id === "face"
        ? 935
        : id === "sit" || id === "eat" || id === "push"
          ? 1390
          : 1510,
      scale = id === "face"
        ? 1.76
        : id === "bag" || id === "cape"
          ? 1.39
          : 1.55,
      ...params
    } = opts;
    const mode = { stretch: "awake", cape: "champ", bag: "champ" }[id] || id;
    const o = {
      press: rep,
      slump: id === "sit" ? e(u) : 0,
      stretch: id === "stretch" ? rep : 0,
      drive10: u,
      champion: id === "cape" ? e(u, 0, 0.68) : 0,
      depart: id === "bag",
      ...params,
    };
    hero(c, x, y, scale, mode, seconds, id === "sit" ? 1 - u : 1, o);
  } finally {
    c.restore();
  }
}
return {
  draw,
  dispose() {
    if (!closed) {
      closed = true;
      coreApi.dispose();
      gl.forceContextLoss();
    }
  },
};
