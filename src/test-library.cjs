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
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(
      pathToFileURL(require("path").resolve("out/library/index.html")).href,
    );
    const result = await page.evaluate(() => {
      play(false);
      if ($("character") || document.querySelector('a[href="compare.html"]'))
        throw Error("Outdated model selector or comparison page");
      if (!document.querySelector('a[href="studio.html"]'))
        throw Error("Missing studio link");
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
        const bodies = group.children.filter(
          (m) => m.geometry.userData.continuousBody,
        );
        const isActor = ["stand", "squat", "thrust"].includes(k);
        if (bodies.length !== Number(isActor))
          throw Error("Unexpected number of characters for " + k);
        if (isActor && k !== "stand" &&
            !bodies[0].material.uniforms.bellyCount.value)
          throw Error("Missing x-ray overlay for " + k);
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
    if (errors.length) throw Error(errors.join("\n"));
    fs.writeFileSync(
      "out/library/test.jpg",
      Buffer.from(result.pop().jpg.split(",")[1], "base64"),
    );
    console.log("6 models x 6 modes OK");
  } finally {
    await browser.close();
  }
})();
