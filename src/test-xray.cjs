const fs = require("node:fs"),
  path = require("node:path"),
  { pathToFileURL } = require("node:url"),
  assert = require("node:assert/strict");

(async () => {
  const pp = await import("puppeteer-core");
  const browser = await pp.launch({
    executablePath:
      process.env.CHROME_PATH ||
      [
        "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
        "C:/Program Files/Google/Chrome/Application/chrome.exe",
        "/usr/bin/google-chrome",
        "/usr/bin/chromium",
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
      ].find(fs.existsSync),
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const page = await browser.newPage(),
      errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(
      pathToFileURL(
        path.resolve(process.env.BENCH_DIR || "out/library", "gym.html"),
      ).href,
    );
    await page.evaluate(() => {
      play(false);
      const options = { character: "kinetic", style: "xray", shadow: false };
      function snapshot(count, label) {
        const mesh = wm
          .snapshot()
          .children.find((m) => m.geometry.userData.continuousBody);
        const u = mesh?.material.uniforms;
        if (u?.bellyCount.value !== count)
          throw Error(label + ": expected " + count + " muscle volumes");
        return u;
      }
      // Compare identical poses with and without x-ray, excluding motion and
      // equipment. The two heads should light up without tinting the legs.
      const pixels = () =>
        film.getContext("2d").getImageData(0, 420, 1080, 1080).data;
      function arm(kind, phase) {
        const label = kind + " at " + phase;
        wm.clear();
        wm.gym(kind, { ...options, phase });
        const u = snapshot(2, label),
          lit = pixels();
        wm.clear();
        wm.gym(kind, { ...options, phase, style: "off" });
        snapshot(0, label + " off");
        const base = pixels();
        let area = 0;
        for (let i = 0; i < lit.length; i += 4) {
          if (lit[i] - base[i] <= 20) continue;
          if (i >= lit.length / 2)
            throw Error(label + ": leaked into lower body");
          area++;
        }
        if (area < 500 || area > 25000)
          throw Error(label + ": lit pixels " + area);
        return { u, area };
      }
      const start = arm("dumbbell", 0),
        end = arm("dumbbell", 1);
      if (Math.abs(start.area - end.area) < 500)
        throw Error("Missing change in visible biceps between curl endpoints");
      for (const key of [
        "bellyCenter",
        "bellyLength",
        "bellyWidth",
        "bellyFace",
        "bellyMask",
        "neighbours",
      ])
        if (start.u[key].value.some((v, i) => v === end.u[key].value[i]))
          throw Error("Shared snapshot vectors: " + key);
      const press = arm("cable", 1);
      // Each basis vector encodes the reciprocal radius. Its w component
      // carries shading parameters and must not affect the measured length.
      const radius = ({ x, y, z }) => 1 / Math.hypot(x, y, z);
      for (const i of [0, 1]) {
        if (!(
          radius(end.u.bellyLength.value[i]) <
            radius(start.u.bellyLength.value[i]) &&
          radius(end.u.bellyWidth.value[i]) >
            radius(start.u.bellyWidth.value[i])
        ))
          throw Error("Biceps head did not shorten and widen: " + i);
        if (!(
          end.u.bellyFace.value[i].x > 0 && press.u.bellyFace.value[i].x < 0
        ))
          throw Error("Curl and pushdown must target opposite sides");
      }
      for (const [highlight, count] of [
        ["glutes", 1],
        ["quads", 3],
        ["both", 4],
      ]) {
        wm.actor({ ...options, motion: "squat", highlight, phase: 1 });
        snapshot(count, highlight);
      }
      wm.clear();
      wm.gym("ez", { ...options, opacityUnderSkin: 0 });
      const hidden = pixels();
      wm.clear();
      wm.gym("ez", { ...options, style: "off" });
      const gray = pixels();
      if (hidden.some((v, i) => v !== gray[i]))
        throw Error("Hidden muscles changed the silhouette");
      wm.actor({ ...options, motion: "stand" });
      snapshot(0, "stand");
      // The row starts with three quadriceps heads. The back and arms
      // overlap with the leg drive, then take over together at the finish.
      for (const [phase, legs, arms, back] of [
        [0, 3, 0, 0],
        [0.57, 3, 2, 1],
        [1, 0, 2, 1],
      ]) {
        wm.gym("rower", { ...options, phase });
        const count = legs + arms + back;
        const masks = snapshot(count, "row at " + phase).bellyMask.value.slice(
          0,
          count,
        );
        const lit = (axis) =>
          masks.filter((v) => v[axis] > 0 && v.w > 0).length;
        if (lit("x") !== legs || lit("y") !== arms || lit("z") !== back)
          throw Error("Wrong muscles in row at " + phase);
      }
      // The legacy character keys stay valid, but all use the current rig.
      for (const character of [
        undefined, "sport", "classic", "athletic", "figure",
        "continuous", "rounded", "sculpted", "kinetic",
      ]) {
        wm.gym("dumbbell", { character });
        snapshot(2, "default gym view: " + character);
        wm.actor({ character, motion: "squat", highlight: "both", phase: 1 });
        snapshot(4, "default actor view: " + character);
      }
      wm.gym("dumbbell", { perform: false });
      if (wm.snapshot().children.some((m) => m.geometry.userData.continuousBody))
        throw Error("Unexpected actor in equipment-only mode");
      wm.actor();
      snapshot(1, "actor after equipment-only mode");
    });
    assert.deepEqual(errors, []);
    console.log(
      "X-ray OK: contraction, muscle selection, local shading and snapshot isolation",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
