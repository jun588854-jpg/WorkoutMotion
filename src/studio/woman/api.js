// Progress is normalized so a caller can retime a clip without a running clock.
const womanDurations = new Map(
  womanCatalog.map((item) => [item.id, item.duration]),
);
let disposedWoman = false;
function drawWoman(id, progress, options = {}) {
  if (disposedWoman) throw Error("This instance has been disposed");
  if (!womanDurations.has(id)) throw RangeError("Unknown motion: " + id);
  if (!Number.isFinite(progress)) throw TypeError("Expected finite progress");
  const u = cl(progress),
    rep = 0.5 - 0.5 * cos(2 * pi * u);
  let kind = id,
    p = 0;
  const o = {
    x: 540,
    y: 960,
    angle: 0.51,
    scale: 280,
    span: 5.3,
    tilt: 0.055,
    center: [0, 2.32, 0],
    t: u * womanDurations.get(id),
    hot: 0,
  };
  switch (id) {
    case "stand":
    case "shirt":
      kind = "idle";
      o.tee = id === "shirt";
      o.upper = true;
      o.angle = 1.02;
      break;
    case "walk":
      o.angle = 0.23;
      o.walk = u * 2 * pi + 0.01;
      break;
    case "sit":
    case "rise":
      kind = "sit";
      p = ease(id === "rise" ? 1 - u : u);
      o.chair = true;
      o.angle = 0.34;
      o.center = [-0.24, 2.32, 0];
      break;
    case "type":
      p = 1;
      Object.assign(o, {
        chair: true,
        office: true,
        lean: 0.258,
        nod: 0.125 + 0.059 * sin(o.t * 6),
        center: [-0.27, 1.8, 0],
        angle: -0.21,
        scale: 228,
        tilt: 0.166,
      });
      break;
    case "waist":
      p = 1;
      kind = "office";
      Object.assign(o, {
        chair: true,
        reach: ease(u / 0.26) * ease((1 - u) / 0.26),
        tug: 0.92 * ease((u - 0.26) / 0.18) * ease((0.74 - u) / 0.18),
        nod: 0.14 + 0.29 * rep,
        center: [-0.51, 1.8, 0],
        angle: 0.37,
        tilt: 0.117,
      });
      break;
    case "sofa":
      p = 1;
      Object.assign(o, {
        lean: -0.19,
        nod: 0.07,
        center: [-0.95, 1.8, 0],
        angle: 1.1,
        scale: 211,
        tilt: 0.14,
      });
      break;
    case "sip": {
      const lift = ease(u / 0.34) * ease((1 - u) / 0.34);
      Object.assign(o, {
        angle: -0.157,
        tilt: 0.035,
        raise: lift,
        tiltCup:
          0.054 +
          1.09 * lift +
          0.626 * ease((u - 0.34) / 0.18) * ease((0.72 - u) / 0.18),
      });
      break;
    }
    case "squat":
    case "goblet":
      kind = id === "goblet" ? "weight" : "squat";
      p = 0.88 * rep;
      break;
    case "raise":
      kind = "train";
      Object.assign(o, {
        angle: -1.36,
        rep,
        scale: 182,
        upper: true,
        hot: 0.67 + 0.31 * rep,
      });
      break;
  }
  Object.assign(o, options);
  c.save();
  try {
    c.resetTransform();
    sharedRig.clear();
    return atlasScene(kind, p, o);
  } finally {
    c.restore();
  }
}
function disposeWoman() {
  if (disposedWoman) return;
  disposedWoman = true;
  for (const g of [bagStrap, tee51, sleeve51]) g.dispose();
  for (const b of Object.values(handBuffers51)) b.g.dispose();
  handMaterial51.dispose();
  sharedRig.dispose();
}
