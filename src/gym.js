// Equipment studio. Values use the same scale as the original squat rig.
const inventory = {
  dumbbell: ["六角哑铃", "自由重量", 1.09, 0, 1.25, "哑铃弯举", "肱二头肌"],
  kettle: [
    "壶铃",
    "自由重量",
    0.66,
    0.48,
    1.25,
    "高脚杯深蹲",
    "臀肌与股四头肌",
  ],
  ez: ["曲杆杠铃", "自由重量", 1.1, 0, 3.32, "曲杆弯举", "肱二头肌"],
  trap: ["六角杠铃杆", "自由重量", 1.07, 0.22, 3.95],
  barbell: ["直杆杠铃", "自由重量", 1.13, 0, 3.95],
  plate: ["杠铃片", "自由重量", 0.48, 0, 0.92],
  rack: ["深蹲架", "力量器械", 0.83, 2.32, 5.85, "架内深蹲", "臀肌与股四头肌"],
  cable: [
    "高位滑轮训练器",
    "力量器械",
    0.67,
    2.35,
    5.45,
    "绳索直杆下压",
    "肱三头肌",
  ],
  incline: ["可调训练凳", "力量器械", 0.58, 1.25, 3.96, "调节靠背"],
  bench: ["平板训练凳", "力量器械", 0.56, 0.574, 2.56],
  tree: ["杠铃片收纳架", "力量器械", 0.78, 1.24, 3.44],
  cycle: ["动感单车", "有氧训练", 0.48, 1.49, 3.95, "飞轮与曲柄"],
  rower: [
    "风阻划船机",
    "有氧训练",
    0.44,
    0.87,
    5.44,
    "划船机划桨",
    "大腿前侧与上臂",
  ],
  treadmill: ["跑步机", "有氧训练", 0.67, 1.56, 5.12, "跑带循环"],
  wheel: ["健腹轮", "小器械", 0.84, 0.37, 1.49],
  bars: ["俯卧撑支架", "小器械", 0.66, 0.26, 2.14],
  boxJump: ["跳箱", "小器械", 0.69, 0.62, 2.38],
  ball: ["药球", "小器械", 0.47, 0.48, 1.26],
  roller: ["泡沫轴", "小器械", 0.81, 0.27, 1.9],
  step: ["有氧踏板", "小器械", 1.03, 0.23, 2.94],
  rope: ["跳绳", "小器械", 0.25, 0.06, 3.43],
};
const gymParts = (() => {
  const gold = graphite + 2,
    steel = 3,
    iron = graphite,
    rubber = graphite + 3,
    silver = graphite + 1,
    black = 2;
  const signs = [-1, 1];
  function keep(g) {
    studioMeshes.add(g);
    return g;
  }
  const ring = keep(new T.TorusGeometry(1, 0.024, 10, 72)),
    tube = keep(new T.TorusGeometry(1, 0.088, 12, 72));
  const hex = keep(
    new T.LatheGeometry(
      [
        [0, -0.5],
        [0.83, -0.5],
        [1, -0.35],
        [1, 0.35],
        [0.83, 0.5],
        [0, 0.5],
      ].map((p) => new T.Vector2(...p)),
      6,
    ).toNonIndexed(),
  );
  hex.computeVertexNormals();
  const bell = keep(
    sectionMesh([
      [-0.32, 0.01, 0.01],
      [-0.318, 0.215, 0.215],
      [-0.25, 0.291, 0.291],
      [-0.06, 0.345, 0.345],
      [0.092, 0.322, 0.322],
      [0.225, 0.252, 0.252],
      [0.283, 0.143, 0.143],
      [0.296, 0.002, 0.002],
    ]),
  );
  function block(p, x, y, z, k = iron, angle = 0, round = true) {
    let q = obj(round ? pad : box, p, x, y, z, k);
    q.rotation.z = angle;
    return q;
  }
  const rod = (a, b, r, k = iron, g = cyl) => seg(a, b, r, r, k, g, 0);
  function axle(p, r, w, k = iron, g = cyl) {
    return rod(V(p.x, p.y, p.z - w / 2), V(p.x, p.y, p.z + w / 2), r, k, g);
  }
  function rim(p, r, k = gold, thick = false) {
    return obj(thick ? tube : ring, p, r, r, r, k);
  }
  function beam(a, b, w, d, k = iron) {
    const v = b.clone().sub(a);
    const q = block(a.clone().lerp(b, 0.5), v.length(), w, d, k);
    q.quaternion.setFromUnitVectors(V(1, 0, 0), v.normalize());
    return q;
  }
  function pipe(pts, r, k = iron) {
    pts.forEach((p, i) => {
      if (i) rod(pts[i - 1], p, r, k);
      ball(p, r, r, r, k);
    });
  }
  function curve(pts, r, k, N = 24) {
    pipe(new T.CatmullRomCurve3(pts).getPoints(N), r, k);
  }
  function foot(x, z, w) {
    block(V(x, 0.085, z), 0.17, 0.14, w, iron);
    for (const s of signs)
      block(V(x, 0.078, z + s * (w / 2 - 0.044)), 0.214, 0.156, 0.14, rubber);
  }
  function badge(p, r, s = 1) {
    axle(p, r, 0.018, rubber);
    rim(V(p.x, p.y, p.z + s * 0.011), r * 0.87, gold);
    for (const a of [-1, 0, 1])
      block(
        V(p.x + a * r * 0.25, p.y, p.z + s * 0.014),
        r * 0.125,
        r * (a === 0 ? 0.82 : 0.51),
        0.009,
        gold,
        -0.25,
        false,
      );
  }
  function dumbbell(p) {
    const z = (d) => V(p.x, p.y, p.z + d);
    axle(p, 0.048, 0.856, steel);
    for (let i = -5; i <= 5; i++) axle(z(0.03 * i), 0.049, 0.009, silver);
    for (const s of signs) {
      axle(z(0.209 * s), 0.069, 0.068, iron);
      axle(z(0.224 * s), 0.071, 0.019, gold);
      axle(z(0.335 * s), 0.201, 0.205, iron, hex).scale.y = 0.205;
      axle(z(0.344 * s), 0.203, 0.095, rubber, hex).scale.y = 0.095;
      badge(z(0.441 * s), 0.118, s);
    }
  }
  function kettle(p) {
    obj(bell, p, 1, 1, 1, iron);
    const q = (y, z) => V(p.x, p.y + y, p.z + z);
    curve(
      [
        q(0.147, -0.212),
        q(0.39, -0.252),
        q(0.523, -0.181),
        q(0.548, 0),
        q(0.523, 0.181),
        q(0.39, 0.252),
        q(0.147, 0.212),
      ],
      0.051,
      rubber,
      28,
    );
    for (const s of signs)
      rod(q(0.239, 0.227 * s), q(0.278, 0.237 * s), 0.056, gold);
    const label = V(p.x + 0.33, p.y - 0.025, p.z);
    rod(label, V(p.x + 0.347, p.y - 0.025, p.z), 0.115, black);
    const bevel = rim(V(p.x + 0.348, p.y - 0.025, p.z), 0.101, gold);
    bevel.rotation.y = pi / 2;
    for (const i of [-1, 0, 1])
      block(
        V(p.x + 0.351, p.y - 0.03, p.z + 0.031 * i),
        0.014,
        i ? 0.063 : 0.108,
        0.016,
        gold,
      );
  }
  function ends(p, base) {
    for (const s of signs) {
      const q = (n) => V(p.x, p.y, p.z + s * (base + n));
      axle(q(0.214), 0.056, 0.471, steel);
      axle(q(0.054), 0.098, 0.08, iron);
      axle(q(0.18), 0.303, 0.144, rubber, plate);
      axle(q(0.276), 0.295, 0.055, iron, plate);
      rim(q(0.307), 0.238);
      axle(q(0.326), 0.101, 0.057, silver);
      axle(q(0.361), 0.075, 0.021, gold);
    }
  }
  function ez(p) {
    const q = (z, y) => V(p.x, p.y + y, p.z + z);
    pipe(
      [
        q(-1.09, 0),
        q(-0.79, 0),
        q(-0.43, 0.106),
        q(-0.216, 0),
        q(0.216, 0),
        q(0.43, 0.106),
        q(0.79, 0),
        q(1.09, 0),
      ],
      0.045,
      steel,
    );
    for (const s of signs) {
      rod(q(0.468 * s, 0.095), q(0.756 * s, 0.01), 0.049, iron);
      axle(q(0.919 * s, 0), 0.046, 0.042, gold);
    }
    ends(p, 1.045);
  }
  function trap() {
    for (const s of signs) {
      pipe(
        [
          V(0, 0.31, 1.19 * s),
          V(0.61, 0.31, 0.59 * s),
          V(0.61, 0.31, -0.59 * s),
          V(0, 0.31, -1.19 * s),
        ],
        0.052,
        iron,
      );
      const q = (x, y) => V(x, y, 0.59 * s);
      pipe(
        [q(-0.38, 0.31), q(-0.22, 0.565), q(0.22, 0.565), q(0.38, 0.31)],
        0.042,
        steel,
      );
      rod(q(-0.167, 0.565), q(0.167, 0.565), 0.05, rubber);
    }
    ends(V(0, 0.31, 0), 1.16);
  }
  function rack() {
    for (const s of signs) {
      const z = s * 1.107;
      block(V(0, 0.087, z), 2.4, 0.166, 0.196);
      for (const x of [-0.847, 0.847]) {
        block(V(x, 2.33, z), 0.151, 4.56, 0.158, iron, 0, false);
        block(V(x, 0.106, z), 0.385, 0.199, 0.257, rubber);
        block(V(x, 4.579, z), 0.162, 0.098, 0.168, gold);
        for (let i = 0; i < 17; i++)
          axle(V(x, 0.72 + 0.21 * i, z), 0.027, 0.165, rubber);
        beam(V(x, 0.56, z), V(0.58 * x, 0.145, z), 0.095, 0.115);
      }
      block(V(0, 4.39, z), 1.82, 0.168, 0.175);
      block(V(0, 1.965, z), 1.74, 0.135, 0.114, rubber);
      block(V(0, 2.03, z), 1.74, 0.022, 0.12, gold);
      block(V(0.69, 3.474, z), 0.31, 0.084, 0.161, gold);
      block(V(0.556, 3.51, z), 0.063, 0.14, 0.161, iron);
    }
    block(V(-0.847, 4.38, 0), 0.171, 0.195, 2.33);
    axle(V(0.847, 4.36, 0), 0.052, 2.21, steel);
    for (const s of signs)
      axle(V(0.847, 4.36, s * 0.702), 0.067, 0.529, rubber);
  }
  function cable(handle, start) {
    const top = V(1.03, 4.355, 0),
      tower = V(1.84, 4.355, 0);
    const travel = handle.distanceTo(top) - start.distanceTo(top);
    foot(1.84, 0, 1.36);
    for (const s of signs) {
      block(V(1.365, 0.084, s * 0.56), 1.54, 0.163, 0.185);
      block(V(1.97, 2.28, s * 0.53), 0.26, 4.45, 0.159);
      rod(V(1.84, 0.19, s * 0.247), V(1.84, 4.21, s * 0.247), 0.029, steel);
      block(V(1.495, 4.41, s * 0.115), 1.19, 0.204, 0.093);
    }
    block(V(1.89, 4.441, 0), 0.409, 0.226, 1.226);
    for (let i = 0; i < 12; i++) {
      const y = 0.268 + i * 0.12 + (i >= 5 ? travel : 0);
      block(V(1.84, y, 0), 0.414, 0.106, 0.86, i === 5 ? iron : rubber);
      block(V(1.626, y, 0), 0.021, 0.048, 0.185, i === 5 ? gold : iron);
    }
    for (const q of [top, tower]) {
      axle(q, 0.145, 0.159, rubber);
      axle(q, 0.047, 0.351, gold);
    }
    const link = V(1.84, 1.667 + travel, 0);
    rod(link, tower, 0.018, silver);
    rod(top, tower, 0.017, silver);
    rod(top, handle, 0.018, silver);
    ball(handle, 0.063, 0.063, 0.063, iron);
    axle(handle, 0.041, 1.37, steel);
    for (const s of signs) {
      axle(V(handle.x, handle.y, s * 0.496), 0.054, 0.333, rubber);
      axle(V(handle.x, handle.y, s * 0.67), 0.062, 0.047, gold);
    }
  }
  function incline(u) {
    foot(-1.1, 0, 1.17);
    foot(1.17, 0, 1.05);
    beam(V(-1.1, 0.131, 0), V(1.17, 0.131, 0), 0.144, 0.19);
    beam(V(-0.27, 0.17, 0), V(0.44, 0.93, 0), 0.151, 0.183);
    beam(V(1.17, 0.166, 0), V(0.794, 0.91, 0), 0.135, 0.164);
    const theta = 0.09 + 1.08 * u;
    const q = (t, dy = 0) =>
      V(
        0.34 - t * cos(theta) + dy * sin(theta),
        0.939 + t * sin(theta) + dy * cos(theta),
        0,
      );
    block(q(0.928, 0.126), 1.803, 0.203, 0.753, rubber, -theta);
    beam(q(0), q(1.688), 0.129, 0.146);
    axle(q(0), 0.119, 0.42, gold);
    block(V(0.836, 1.04, 0), 0.83, 0.22, 0.765, rubber, -0.085);
    beam(q(1.19), V(-1.12 + 0.69 * u, 0.198, 0), 0.1, 0.113, silver);
    for (let i = 0; i < 7; i++)
      block(V(-1.193 + 0.123 * i, 0.245, 0), 0.045, 0.112, 0.23, gold);
  }
  function tree() {
    foot(0, 0, 1.57);
    block(V(0, 0.08, 0), 1.87, 0.154, 0.184);
    for (const s of signs) {
      beam(V(0.796 * s, 0.12, 0), V(0.062 * s, 2.34, 0), 0.14, 0.207);
      for (let i = 0; i < 3; i++) {
        const y = 0.56 + 0.695 * i,
          x = s * (0.651 - 0.22 * i),
          r = 0.351 - i * 0.066;
        axle(V(x, y, 0.315 * s), 0.052, 0.837, steel);
        for (let j = 0; j < 3 - i; j++)
          axle(V(x, y, s * (0.23 + 0.143 * j)), r, 0.135, iron, plate);
        axle(V(x, y, 0.725 * s), 0.056, 0.042, gold);
      }
    }
  }

  function rotor(p, r, w, a) {
    axle(p, r, w, rubber);
    for (let s of signs) {
      const q = V(p.x, p.y, p.z + s * (w / 2 + 0.009));
      rim(q, r * 0.879, gold);
      rim(q, r * 0.719, iron, true);
      for (let i = 0; i < 8; i++) {
        const b = a + (i * pi) / 4;
        beam(
          q,
          V(q.x + 0.711 * r * cos(b), q.y + 0.711 * r * sin(b), q.z),
          0.051,
          0.038,
          iron,
        );
      }
      axle(q, r * 0.23, 0.075, silver);
      axle(q, r * 0.136, 0.084, rubber);
    }
  }
  function cycle(a) {
    const front = V(0.988, 0.956, 0),
      hub = V(-0.185, 0.787, 0),
      seat = V(-0.82, 2.39, 0),
      handle = V(1.08, 2.692, 0);
    foot(-1.23, 0, 1.34);
    foot(1.19, 0, 1.34);
    block(V(0, 0.213, 0), 2.48, 0.146, 0.179);
    beam(V(-1.23, 0.209, 0), V(0.924, 1.845, 0), 0.185, 0.18);
    beam(V(-0.01, 0.213, 0), seat, 0.141, 0.143, silver);
    beam(V(-0.01, 0.213, 0), V(-0.614, 1.857, 0), 0.231, 0.235);
    beam(V(0.811, 0.222, 0), handle, 0.127, 0.149, steel);
    rotor(front, 0.705, 0.202, -2 * a);
    for (const s of signs) {
      beam(V(1.193, 0.159, s * 0.19), V(0.952, 1.952, s * 0.19), 0.129, 0.107);
      beam(
        V(hub.x, hub.y, 0.23 * s),
        V(front.x, front.y, 0.23 * s),
        0.186,
        0.062,
        rubber,
      );
      const pedal = V(
        hub.x + 0.42 * cos(a) * s,
        hub.y + 0.42 * sin(a) * s,
        s * 0.335,
      );
      beam(V(hub.x, hub.y, s * 0.335), pedal, 0.068, 0.075, silver);
      block(V(pedal.x, pedal.y, s * 0.473), 0.322, 0.069, 0.303, rubber);
      block(V(pedal.x, pedal.y, s * 0.626), 0.142, 0.035, 0.014, gold);
      const q = (x, y) => V(x, y, 0.473 * s);
      pipe(
        [q(0.62, 2.57), q(1.075, 2.69), q(1.19, 2.945), q(0.949, 2.948)],
        0.065,
        rubber,
      );
    }
    axle(hub, 0.236, 0.606, iron);
    axle(hub, 0.077, 0.741, gold);
    axle(handle, 0.063, 1.03, iron);
    block(V(1.033, 2.88, 0), 0.283, 0.058, 0.396, rubber, 0.77);
    block(seat, 0.69, 0.149, 0.465, rubber, -0.035);
    ball(V(-0.534, 2.39, 0), 0.225, 0.07, 0.12, rubber);
    axle(V(-0.593, 1.829, 0), 0.06, 0.314, gold);
  }
  function rower(u, grip = null, spin = u) {
    foot(-1.912, 0, 1.02);
    foot(1.821, 0, 1.446);
    block(V(-0.44, 0.456, 0), 3.651, 0.146, 0.201, silver);
    block(V(-1.912, 0.261, 0), 0.137, 0.321, 0.162);
    const x = -0.294 - 1.046 * u;
    block(V(x, 0.583, 0), 0.498, 0.136, 0.342);
    block(V(x, 0.711, 0), 0.576, 0.157, 0.741, rubber);
    for (const s of signs) {
      axle(V(x, 0.519, s * 0.18), 0.096, 0.073, gold);
      block(V(0.848, 0.642, 0.348 * s), 0.663, 0.107, 0.303, rubber, 1.074);
      block(V(0.86, 0.668, 0.348 * s), 0.119, 0.127, 0.34, gold, 1.074);
      beam(V(1.129, 0.41, s * 0.273), V(1.81, 1.072, s * 0.273), 0.117, 0.086);
    }
    beam(V(1.821, 0.12, 0), V(1.81, 1.064, 0), 0.183, 0.185);
    rotor(V(1.81, 1.064, 0), 0.634, 0.439, spin * 2 * pi);
    beam(V(1.794, 1.141, 0), V(1.88, 2.112, 0), 0.083, 0.108);
    block(V(1.88, 2.112, 0), 0.307, 0.076, 0.417, rubber, 1.14);
    const h = grip || V(1.27 - 2.22 * u, 1.729 + 0.134 * u, 0);
    rod(V(1.715, 1.528, 0), h, 0.019, silver);
    axle(h, 0.048, 1.069, rubber);
    axle(h, 0.066, 0.125, gold);
  }
  function treadmill(a) {
    block(V(0, 0.276, 0), 4.049, 0.34, 1.756, iron);
    block(V(0, 0.459, 0), 3.88, 0.075, 1.41, rubber);
    for (let i = 0; i < 16; i++)
      block(
        V(1.879 - 0.239 * (i + a), 0.498, 0),
        0.012,
        0.008,
        1.385,
        iron,
        0,
        false,
      );
    for (const s of signs) {
      const z = s * 0.81;
      block(V(0, 0.47, z), 4.04, 0.1, 0.205, black);
      for (const x of [-1.713, 1.71])
        block(V(x, 0.076, z), 0.324, 0.151, 0.198, rubber);
      beam(V(1.65, 0.48, z), V(0.985, 2.722, z), 0.168, 0.144);
      pipe(
        [V(0.16, 2.173, z), V(1.084, 2.173, z), V(1.095, 2.56, z)],
        0.071,
        rubber,
      );
      rod(V(0.31, 2.173, z), V(0.62, 2.173, z), 0.076, silver);
      block(V(-1.62, 0.491, z + s * 0.111), 0.571, 0.038, 0.012, gold);
    }
    block(V(1.068, 2.731, 0), 0.758, 0.151, 1.798, iron, 0.82);
    block(V(1.001, 2.802, 0), 0.583, 0.035, 1.238, rubber, 0.82);
    for (let i = 0; i < 12; i++) {
      const v = 0.063 + 0.144 * (0.5 + 0.5 * sin(i * 1.91 + a * 2 * pi));
      block(
        V(0.846 + 0.343 * v, 2.685 + 0.366 * v, 0.074 * i - 0.41),
        v,
        0.02,
        0.039,
        i < 8 ? gold : silver,
        0.82,
      );
    }
    block(V(1.761, 0.541, 0), 0.46, 0.221, 1.499, rubber, -0.13);
  }
  function small(k) {
    if (k === "wheel") {
      const p = V(0, 0.37, 0);
      axle(p, 0.053, 1.341, steel);
      for (let s of signs) {
        const q = V(0, 0.37, s * 0.088);
        rim(q, 0.339, rubber, true);
        rim(q, 0.291, gold);
        for (let j = 0; j < 7; j++)
          beam(
            q,
            V(
              0.32 * cos((2 * pi * j) / 7),
              0.37 + 0.32 * sin((2 * pi * j) / 7),
              q.z,
            ),
            0.057,
            0.113,
            iron,
          );
        axle(q, 0.121, 0.183, iron);
        axle(V(0, 0.37, 0.472 * s), 0.074, 0.411, rubber);
        for (let j = 0; j < 8; j++)
          axle(V(0, 0.37, s * (0.311 + 0.046 * j)), 0.078, 0.013, iron);
        axle(V(0, 0.37, 0.676 * s), 0.076, 0.021, gold);
      }
    }
    if (k === "bars")
      for (let s of signs) {
        const q = (x, y) => V(x, y, s * 0.561);
        pipe(
          [q(-0.45, 0.072), q(-0.295, 0.406), q(0.295, 0.406), q(0.45, 0.072)],
          0.052,
          silver,
        );
        rod(q(-0.267, 0.406), q(0.267, 0.406), 0.082, rubber);
        for (let x of [-0.45, 0.45]) {
          axle(q(x, 0.073), 0.072, 0.471, iron);
          axle(q(x, 0.073), 0.076, 0.083, gold);
        }
      }
    if (k === "ball") {
      ball(V(0, 0.483, 0), 0.483, 0.483, 0.483, iron);
      for (let a of [0, pi / 3, (2 * pi) / 3]) {
        const m = rim(V(0, 0.483, 0), 0.481, rubber);
        m.rotation.y = a;
      }
      for (const s of signs) badge(V(0, 0.483, 0.477 * s), 0.118, s);
    }
    if (k === "roller") {
      axle(V(0, 0.264, 0), 0.248, 1.577, rubber, plate);
      for (let j = 0; j < 13; j++)
        axle(V(0, 0.264, (j - 6) * 0.12), 0.263, 0.069, iron, plate);
      for (const s of signs) {
        rim(V(0, 0.264, s * 0.789), 0.205, gold);
        axle(V(0, 0.264, s * 0.793), 0.174, 0.015, rubber);
        axle(V(0, 0.264, s * 0.806), 0.125, 0.012, black);
      }
    }
    if (k === "boxJump") {
      block(V(0, 0.609, 0), 1.301, 1.214, 1.537, iron);
      block(V(0, 1.192, 0), 1.31, 0.071, 1.55, rubber);
      for (let s of signs) {
        block(V(0, 0.928, s * 0.773), 0.476, 0.118, 0.015, rubber);
        block(V(0, 0.173, s * 0.775), 1.19, 0.031, 0.012, gold);
        badge(V(0, 0.578, s * 0.777), 0.189, s);
      }
    }
    if (k === "step") {
      for (let s of signs) {
        for (let i = 0; i < 2; i++)
          block(
            V(0, 0.078 + 0.132 * i, 0.922 * s),
            0.926,
            0.15,
            0.459,
            i ? iron : rubber,
          );
      }
      block(V(0, 0.334, 0), 1.017, 0.167, 2.475, iron);
      block(V(0, 0.422, 0), 0.965, 0.054, 2.389, rubber);
      for (const s of signs)
        block(V(0, 0.451, s * 0.958), 0.833, 0.012, 0.046, gold);
      for (let n = -8; n <= 8; n++)
        block(V(0, 0.451, 0.095 * n), 0.817, 0.011, 0.025, iron);
    }
    if (k === "rope") {
      for (let s of signs) {
        const q = (x) => V(x, 0.072, s * 0.277);
        rod(q(0.47), q(1.277), 0.069, rubber);
        rod(q(0.407), q(0.564), 0.053, steel);
        rod(q(1.159), q(1.222), 0.071, gold);
      }
      curve(
        [
          V(0.407, 0.072, 0.277),
          V(0.1, 0.03, 0.48),
          V(-0.5, 0.027, 0.95),
          V(-1.15, 0.027, 0.45),
          V(-1.1, 0.034, -0.44),
          V(-0.23, 0.027, -0.97),
          V(0.253, 0.037, -0.52),
          V(0.407, 0.072, -0.277),
        ],
        0.021,
        gold,
        66,
      );
    }
  }
  return {
    dumbbell,
    kettle,
    ez,
    trap,
    rack,
    cable,
    incline,
    tree,
    cycle,
    rower,
    treadmill,
    small,
  };
})();

// Work in world coordinates so both hands, the handle and cable share anchors.
function gym(
  kind,
  {
    phase = 0.32,
    angle,
    tilt = 0.17,
    perform = true,
    character = "sport",
    style = character === "kinetic" ? "xray" : "fiber",
    opacityUnderSkin = 1,
    zoom = 1,
    x = 540,
    y = 960,
    shadow = true,
  } = {},
) {
  if (!Object.hasOwn(inventory, kind)) throw Error("Unknown model: " + kind);
  const [, , az, height, span, move, muscle] = inventory[kind],
    p = cl(phase),
    u = ease(p);
  const demo = !!muscle && perform,
    hook = demo && kind !== "rack",
    squat = kind === "rack" || kind === "kettle";
  let center = V(0, height, 0),
    extent = span,
    ground = 0;
  const parts = gymParts;
  j = 0;
  time = p * 3;
  selectMale(demo ? character : "sport");
  xrayOpacity = cl(opacityUnderSkin);
  muscleStyle = style;
  window.audit = [];
  const hands = [];
  const rowing = kind === "rower",
    drive = ease(p / 0.72),
    swing = ease((p - 0.28) / 0.59),
    pull = ease((p - 0.52) / 0.48);
  if (demo) {
    center =
      kind === "cable"
        ? V(0.705, 2.246, 0)
        : kind === "rack"
          ? V(0, 2.308, 0)
          : V(0, 2.035, 0);
    extent = kind === "cable" || kind === "rack" ? 5.27 : 4.91;
    hideEquipment = hook;
    let seated = null;
    if (rowing) {
      center = V(0.079, 1.676, 0);
      extent = 5.63;
      const footAngle = 1.074,
        A = V(
          0.848 - 0.268 * sin(footAngle) - 0.1 * cos(footAngle),
          0.642 + 0.268 * cos(footAngle) - 0.1 * sin(footAngle),
          0,
        );
      const H = V(-0.294 - 1.046 * drive, 1.039, 0),
        v = A.clone().sub(H);
      const K = H.clone()
        .lerp(A, 0.5)
        .addScaledVector(
          V(-v.y, v.x, 0).normalize(),
          Math.sqrt(1 - 0.061 ** 2 - v.lengthSq() / 4),
        );
      const lean = 0.245 - 0.49 * swing,
        D = H.clone().add(V(1.29 * sin(lean), 1.29 * cos(lean), 0));
      seated = { A, K, H, D, footAngle };
    }
    const arm = (sh, s) => {
      let elbow, hand, band;
      if (kind === "kettle" || rowing) {
        hand = rowing
          ? sh
              .clone()
              .add(
                V(
                  1.356 - 0.773 * pull,
                  -0.48 + 0.103 * pull,
                  s * (0.372 - shoulderSpan()),
                ),
              )
          : sh.clone().add(V(0.585, 0.081, s * (0.159 - shoulderSpan())));
        const axis = hand.clone().sub(sh),
          d = axis.length();
        axis.normalize();
        const down = rowing ? V(-0.66, -1, s * 0.19) : V(-0.19, -1, s * 0.177);
        down.addScaledVector(axis, -down.dot(axis)).normalize();
        const along = (0.755 ** 2 - 0.715 ** 2 + d * d) / (2 * d);
        elbow = sh
          .clone()
          .addScaledVector(axis, along)
          .addScaledVector(down, Math.sqrt(0.755 ** 2 - along ** 2));
      } else {
        const press = kind === "cable",
          wide = kind === "dumbbell" ? 0.715 : kind === "ez" ? 0.603 : 0.493;
        const out = (wide - shoulderSpan()) * s,
          dx = press ? 0.19 : 0.157 + 0.066 * u;
        elbow = sh
          .clone()
          .add(V(dx, -Math.sqrt(0.755 ** 2 - out * out - dx * dx), out));
        const a = press ? 1.78 - 1.631 * u : 0.33 + 2.05 * u;
        hand = elbow.clone().add(V(0.715 * sin(a), -0.715 * cos(a), 0));
        const along = elbow.clone().sub(sh).normalize(),
          forward = V(-along.y, along.x, 0)
            .normalize()
            .multiplyScalar(press ? -1 : 1);
        const pt = (f, off) =>
          sh
            .clone()
            .lerp(elbow, f)
            .addScaledVector(forward, off)
            .add(V(0, 0, s * 0.042));
        if (classicMale) band = { normal: forward, flex: u, extensor: press };
        else
          muscleBelly(
            "gym" + s,
            pt(0.129 + 0.079 * u, 0.06),
            pt(0.92 - 0.047 * u, 0.078),
            forward,
            0.111,
            0.106,
            true,
            u,
            press ? -0.51 : 0.4,
          );
      }
      if (rowing) {
        const pt = (f) =>
          sh
            .clone()
            .lerp(elbow, f)
            .add(V(0.088, 0, 0.049 * s));
        if (classicMale) band = { normal: V(1, 0, 0), flex: pull, rowPhase: p };
        else
          muscleBelly(
            "row" + s,
            pt(0.22),
            pt(0.89),
            V(1, 0, 0),
            0.1,
            0.099,
            true,
            pull,
            0.33,
          );
      }
      hands.push(hand);
      return { hand, elbow, band };
    };
    const pose = body(
      false,
      rowing ? 1 - drive : squat ? u * 0.946 : 0,
      rowing ? 2 : squat ? 1 : 5,
      time,
      hook ? arm : null,
      seated,
    );
    if (hook) {
      const grip = hands[0].clone().lerp(hands[1], 0.5);
      if (rowing) parts.rower(drive, grip, p);
      if (kind === "dumbbell") hands.forEach(parts.dumbbell);
      if (kind === "kettle") parts.kettle(grip.add(V(0, -0.528, 0)));
      if (kind === "ez") parts.ez(grip.add(V(0, -0.055, 0)));
      if (kind === "cable") {
        const shoulder = pose.D.clone().add(V(0, 0, shoulderSpan()));
        const start = V(
          shoulder.x + 0.19 + 0.715 * sin(1.78),
          shoulder.y -
            Math.sqrt(0.755 ** 2 - 0.19 ** 2 - (0.493 - shoulderSpan()) ** 2) -
            0.715 * cos(1.78),
          0,
        );
        parts.cable(grip, start);
      }
    } else parts.rack();
    hideEquipment = false;
  } else {
    switch (kind) {
      case "barbell":
        bar(V());
        ground = -0.345;
        break;
      case "plate":
        seg(V(0, 0, -0.0725), V(0, 0, 0.0725), 0.345, 0.345, 2, plate, 0);
        ground = -0.345;
        break;
      case "bench":
        bench();
        center.x = -1.5;
        break;
      case "dumbbell":
        parts.dumbbell(V());
        ground = -0.201;
        break;
      case "kettle":
        parts.kettle(V(0, 0.321, 0));
        break;
      case "ez":
        parts.ez(V());
        ground = -0.303;
        break;
      case "trap":
        parts.trap();
        break;
      case "rack":
        parts.rack();
        bar(V(0.678, 3.574, 0));
        break;
      case "cable":
        parts.cable(V(0.77, 2.97 - 0.824 * u, 0), V(0.77, 2.97, 0));
        center.x = 1.44;
        break;
      case "tree":
        parts.tree();
        break;
      case "incline":
        parts.incline(u);
        center.y = 0.68 + 0.743 * u;
        break;
      case "cycle":
        parts.cycle(p * pi * 2);
        break;
      case "rower":
        parts.rower(u);
        break;
      case "treadmill":
        parts.treadmill(p);
        break;
      default:
        parts.small(kind);
    }
  }
  for (let i = j; i < pool.length; i++) pool[i].visible = false;
  const phi =
    angle ??
    (demo && kind === "cable"
      ? -0.48
      : demo && kind === "rack"
        ? 1.16
        : demo && rowing
          ? 0.31
          : demo
            ? 0.63
            : az);
  C.position.copy(center).add(V(14 * sin(phi), 14 * tilt, 14 * cos(phi)));
  C.lookAt(center);
  C.updateMatrixWorld();
  const size = 1080 * zoom;
  C.left = C.bottom = -extent / 2;
  C.right = C.top = extent / 2;
  C.updateProjectionMatrix();
  R.render(S, C);
  if (shadow) {
    const floor = V(center.x, ground, 0).project(C);
    c.save();
    c.translate(x, y - (floor.y * size) / 2);
    c.scale(1, Math.max(0.085, Math.abs(tilt) * 0.77));
    halo(0, 0, size * 0.42, "#a774374a");
    halo(0, 0, size * 0.27, "#050507e6");
    for (const r of [0.34, 0.43]) {
      c.beginPath();
      c.arc(0, 0, r * size, 0, 2 * pi);
      c.strokeStyle = "#cfa36c40";
      c.lineWidth = 1.7;
      c.stroke();
    }
    c.restore();
  }
  c.drawImage(R.domElement, x - size / 2, y - size / 2, size, size);
  C.left = C.bottom = -3;
  C.right = C.top = 3;
  C.updateProjectionMatrix();
  return { hands, meshes: j };
}
