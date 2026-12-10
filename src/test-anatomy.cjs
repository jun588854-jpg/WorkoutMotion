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
        path.resolve(process.env.BENCH_DIR || "out/library", "anatomy.html"),
      ).href,
    );
    assert.deepEqual(errors, []);

    const result = await page.evaluate(() => {
      play(false);
      const values = [];
      // A frozen shot should not change when the next pose rebuilds the hip mesh.
      let frozen, first;
      for (const [motion, highlight] of [
        ["squat", "glutes"],
        ["squat", "inner"],
        ["thrust", "glutes"],
      ]) {
        for (const phase of [0, 0.25, 0.5, 0.75, 1]) {
          wm.actor({ motion, phase, highlight, equipmentVisible: false });
          const hip = wm
            .snapshot()
            .children.find((o) => o.geometry.userData.poseDependent).geometry;
          const coords = hip.attributes.position.array,
            idx = hip.index.array;
          if (!frozen) {
            frozen = coords;
            first = coords.slice();
          }
          if (hip.drawRange.count < 6000) throw Error("Missing pelvic surface");
          for (let i = 0; i < hip.drawRange.count; i += 3) {
            for (let j = 0; j < 3; j++) {
              const a = idx[i + j] * 3,
                b = idx[i + ((j + 1) % 3)] * 3;
              const length = Math.hypot(
                coords[a] - coords[b],
                coords[a + 1] - coords[b + 1],
                coords[a + 2] - coords[b + 2],
              );
              if (!Number.isFinite(length) || length > 0.055)
                throw Error(
                  "Unexpected mesh edge " + [motion, highlight, phase, length],
                );
            }
          }
        }
      }
      if (!first.every((v, i) => v === frozen[i]))
        throw Error("Previous frame mutated");
      for (const tab of $("motion").children) {
        tab.click();
        for (const group of $("groups").children) {
          group.click();
          const colors = [];
          for (const mode of $("style").children) {
            mode.click();
            tick = 0.36;
            paint();
            const data = ctx.getImageData(0, 0, 1080, 1080).data;
            let count = 0;
            for (let i = 0; i < data.length; i += 16)
              if (data[i] > 135 && data[i] > data[i + 2] * 1.8) count++;
            colors.push(count);
          }
          values.push([target, ...colors]);
        }
      }
      $("full").click();
      paint();
      $("near").click();
      $("angle").value = -110;
      $("angle").dispatchEvent(new Event("input"));
      paint();
      $("progress").value = 750;
      $("progress").dispatchEvent(new Event("input"));
      paint();
      let url;
      const click = HTMLAnchorElement.prototype.click;
      HTMLAnchorElement.prototype.click = function () {
        url = this.href;
      };
      $("save").click();
      HTMLAnchorElement.prototype.click = click;
      return {
        values,
        angle: $("deg").value,
        tick,
        paused: !playing,
        png: url.startsWith("data:image/png;base64,") && url.length > 10000,
      };
    });
    assert.equal(result.values.length, 10);
    for (const [name, fiber, solid, off] of result.values) {
      assert.ok(
        fiber > off + 40 && solid > off + 40,
        JSON.stringify({ name, fiber, solid, off }),
      );
    }
    assert.equal(result.angle, "-110°");
    assert.equal(result.tick, 0.75);
    assert.ok(result.paused && result.png);
    assert.deepEqual(errors, []);
    console.log("Muscle studio OK, 10 presets x 3 styles, camera, scrub, PNG");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
