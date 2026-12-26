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
    assert.deepEqual(errors, []);

    const result = await page.evaluate(() => {
      play(false);
      if ($("character")) throw Error("Unexpected model switch");
      const checks = [];
      for (const key of keys) {
        for (const active of items[key][6] ? [false, true] : [false]) {
          show(key, active);
          for (const u of [0, 0.23, 0.5]) {
            clock = u;
            paint(true);
            const pixels = ctx.getImageData(0, 0, 1080, 1080).data;
            let size = 0,
              edge = 0;
            for (let i = 3; i < pixels.length; i += 16)
              if (pixels[i] > 150) {
                size++;
                let x = (i >> 2) % 1080,
                  y = Math.floor(i / 4320);
                if (x < 2 || x > 1076 || y < 2 || y > 1076) edge++;
              }
            if (size < 100 || edge > 0)
              throw Error(JSON.stringify({ key, active, u, size, edge }));
            if (active) {
              if (window.audit.length !== 2)
                throw Error("Incomplete body: " + key);
              for (const [a, b] of window.audit)
                if (!(
                  Math.abs(a - 0.755) < 0.00001 && Math.abs(b - 0.715) < 0.00001
                ))
                  throw Error("Arm length " + key);
            }
            if (pixels[3] !== 0) throw Error("Background was not transparent");
          }
          checks.push([key, active]);
        }
      }
      for (const filter of $("types").children) {
        filter.click();
        if (
          ![...$("grid").children].some(
            (b) => !b.hidden && b.classList.contains("active"),
          )
        )
          throw Error("No selection");
      }
      show("rower");
      $("solo").click();
      if (perform) throw Error("Cannot isolate rower");
      $("demo").click();
      $("progress").value = 390;
      $("progress").dispatchEvent(new Event("input"));
      paint();
      const original = HTMLAnchorElement.prototype.click;
      let png;
      HTMLAnchorElement.prototype.click = function () {
        png = this.href;
      };
      $("save").click();
      HTMLAnchorElement.prototype.click = original;
      if (
        !perform ||
        running ||
        !png?.startsWith("data:image/png;base64,") ||
        png.length < 4000
      )
        throw Error("Playback or PNG export");
      return checks.length;
    });
    assert.equal(result, 27);
    assert.deepEqual(errors, []);
    console.log(
      "Gym OK: 21 models, 6 demonstrations, transparent export and filters",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
