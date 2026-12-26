const fs = require("node:fs"),
  path = require("node:path"),
  { pathToFileURL } = require("node:url");
(async () => {
  const { launch } = await import("puppeteer-core");
  const dir = path.resolve(process.env.WM_DIR || "out/library");
  const executablePath =
    process.env.CHROME_PATH ||
    [
      "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
      "C:/Program Files/Google/Chrome/Application/chrome.exe",
      "/usr/bin/google-chrome",
      "/usr/bin/chromium",
      "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    ].find(fs.existsSync);
  const browser = await launch({
    executablePath,
    args: [
      "--enable-unsafe-swiftshader",
      "--disable-gpu-watchdog",
      "--ignore-gpu-blocklist",
    ],
  });
  try {
    const page = await browser.newPage(),
      errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (e) => {
      if (e.type() === "error") errors.push(e.text().slice(0, 190));
    });
    await page.goto(
      pathToFileURL(path.join(dir, "studio.html")).href + "?test",
    );
    const result = await page.evaluate((subset) => {
      const make = (w, h) => {
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        return c;
      };
      const target = make(1080, 1920),
        api = createWorkoutStudio(THREE, target);
      const entries = api.list.filter((a) => !subset || a.id.match(subset));
      const cols = Math.min(entries.length, 9),
        rows = Math.ceil(entries.length / cols);
      const sheet = make(cols * 144, rows * 228),
        ctx = sheet.getContext("2d", { willReadFrequently: true });
      const errors = [];
      ctx.fillStyle = "#10151c";
      ctx.fillRect(0, 0, sheet.width, sheet.height);
      for (const [i, a] of entries.entries()) {
        const x = (i % cols) * 144,
          y = Math.floor(i / cols) * 228;
        try {
          const t =
            a.id === "scene/sprint"
              ? 0.82
              : a.id === "scene/depart"
                ? 0.32
                : 0.43;
          const canvas = api.draw(a.id, t);
          ctx.drawImage(canvas, x + 11, y, 122, 216);
          const pixels = ctx.getImageData(x + 11, y, 122, 216).data;
          let count = 0;
          for (let j = 0; j < pixels.length; j += 4)
            if (pixels[j] + pixels[j + 1] + pixels[j + 2] > 140) count++;
          if (count < 23) throw Error("blank frame " + count);
          ctx.fillStyle = "#eee1cf";
          ctx.font = "12px Microsoft YaHei";
          ctx.textAlign = "center";
          ctx.fillText(a.label, x + 72, y + 214, 142);
        } catch (e) {
          errors.push([a.id, e.stack.split("\n").slice(0, 4).join("\n")]);
        }
      }
      api.dispose();
      api.dispose();
      return {
        errors,
        count: entries.length,
        sheet: sheet.toDataURL("image/jpeg", 0.91).split(",")[1],
      };
    }, process.env.WM_FILTER || "");
    fs.mkdirSync("out", { recursive: true });
    fs.writeFileSync(
      "out/studio-check.jpg",
      Buffer.from(result.sheet, "base64"),
    );
    errors.push(...result.errors);
    console.log(result.count, "assets checked,", errors.length, "errors");
    if (!result.count || errors.length) {
      console.error(errors.slice(0, 9));
      process.exitCode = 1;
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
