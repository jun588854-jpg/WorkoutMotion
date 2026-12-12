const fs = require("fs"),
  { pathToFileURL } = require("url");
(async () => {
  const p = await import("puppeteer-core");
  const exe =
    process.env.CHROME_PATH ||
    [
      "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
      "C:/Program Files/Google/Chrome/Application/chrome.exe",
      "/usr/bin/google-chrome",
      "/usr/bin/chromium",
      "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    ].find(fs.existsSync);
  const browser = await p.launch({
    executablePath: exe,
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const page = await browser.newPage();
    page.on("pageerror", (e) => console.error(e));
    await page.goto(
      pathToFileURL(require("path").resolve("out/library/index.html")).href,
    );
    const result = await page.evaluate(() => {
      play(false);
      const output = document.createElement("canvas");
      output.width = 200 * Object.keys(names).length;
      output.height = 355;
      return Object.keys(names).map((k, i) => {
        select(k);
        $("pose").value = k === "squat" ? 93 : 5;
        for (const f of $("effect").options) {
          $("effect").value = f.value;
          paint(true);
        }
        $("effect").value = "none";
        paint();
        const group = wm.snapshot();
        if (!group.children.length) throw Error(k);
        output.getContext("2d").drawImage(canvas, 200 * i, 0, 200, 355);
        return {
          k,
          meshes: group.children.length,
          jpg:
            i === Object.keys(names).length - 1
              ? output.toDataURL("image/jpeg", 0.94)
              : undefined,
        };
      });
    });
    fs.writeFileSync(
      "out/library/test.jpg",
      Buffer.from(result.pop().jpg.split(",")[1], "base64"),
    );
    console.log("6 models x 6 modes OK");
  } finally {
    await browser.close();
  }
})();
