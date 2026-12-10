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
        path.resolve(process.env.BENCH_DIR || "out/library", "bench.html"),
      ).href,
    );
    assert.deepEqual(errors, []);
    const result = await page.evaluate(() => {
      const canvas = document.querySelector("canvas"),
        proof = document.createElement("canvas");
      proof.width = 1200;
      proof.height = 800;
      let ctx = proof.getContext("2d");
      for (let [i, x] of [
        6, 9, 21.6, 29.95, 35.5, 38.5, 1, 4, 14, 19, 24, 26.9, 32, 41, 44,
      ].entries()) {
        studio.frame(x);
        if (i < 6)
          ctx.drawImage(
            canvas,
            0,
            420,
            1080,
            1080,
            (i % 3) * 400,
            Math.floor(i / 3) * 400,
            400,
            400,
          );
      }
      let covers = [false, true].map((k) => studio.cover(k).length);
      studio.pose({ transparent: true });
      const alpha = canvas.getContext("2d").getImageData(0, 0, 1, 1).data[3];
      studio.replace("jar", proof);
      studio.frame(38.6);
      return {
        alpha,
        covers,
        reach: studio.reachError,
        img: proof.toDataURL("image/jpeg", 0.93).split(",")[1],
      };
    });
    assert.equal(result.alpha, 0);
    assert.ok(result.covers.every((n) => n > 10000));
    assert.ok(result.reach < 1e-5);
    assert.deepEqual(errors, []);
    fs.writeFileSync("out/bench.jpg", Buffer.from(result.img, "base64"));
    console.log("Bench studio OK");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
